---
title: "動画をまるごと吹き替えるhukikaeを作った話"
description: "動画を渡すと台本から声と口の動きまで作り直して別の言語の吹替版にするOSSのhukikaeを作りました。Tears of Steelを日本語吹替にした例と各工程の仕組み、かかった時間とお金をまとめます。"
date: 2026-12-07
tags: [hukikae, 吹替, Gemini, 音声合成, リップシンク]
author: 逆瀬川ちゃん
---

こんにちは！逆瀬川ちゃん ([@gyakuse](https://x.com/gyakuse)) です！

動画をまるごと別の言語に吹き替えるツール、hukikaeを作ってGitHubで公開しました！

<https://github.com/nyosegawa/hukikae>

きょうはその仕組みをまとめていきたいと思います。

<!--more-->

## 作ったもの

![hukikae](/img/hukikae/header.png)

[hukikae](https://github.com/nyosegawa/hukikae)は動画を1本渡すと別の言語の吹替版を作って返すツールです。やっていることは次の4つです。

- 元のセリフの長さとタイミングに合わせて吹替の台本を書く
- 登場人物ごとに元の俳優に近い声を選んで読ませる
- 音楽と効果音はそのまま残してセリフだけを差し替える
- 画面に映っている話し手の口の動きを新しい音声に合わせて作り直す

既定では日本語に吹き替えます。それも洋画の日本語吹替っぽいちょっと大げさなノリです。

まずは見てもらうのが早いと思います。Blender Foundationのオープンムービー[Tears of Steel](https://mango.blender.org/)(12分)をhukikaeで日本語吹替にしたものです。

<iframe
  width="100%"
  height="405"
  src="https://www.youtube.com/embed/7pD_xCHOnJA"
  title="Tears of Steel 日本語吹替版 (hukikae)"
  frameborder="0"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  allowfullscreen
></iframe>

[YouTubeで見る](https://www.youtube.com/watch?v=7pD_xCHOnJA)

Tears of Steelは[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)で公開されている作品です((CC) Blender Foundation | mango.blender.org)。この動画では音声を日本語吹替に差し替えて話し手の口の動きを作り直しています。

使い方はコマンド1行です。

```
uv run hukikae dub tears_of_steel.mp4 work/tos --remote
```

これで `work/tos/output/dubbed_lipsync.mp4` ができます。手元のノートPCから動かしてGPUが要る処理は[Modal](https://modal.com)に投げています。Tears of Steelでかかったのは56分と約$4.8でした(内訳は後半で見ます)。

## 吹替を分解する

さて、吹替を作るといってもやることはけっこう多いです。吹替のスタジオでやっている工程とhukikaeでそれに当たる処理を並べるとこうなります。

| 工程 | 吹替のスタジオ | hukikae |
|---|---|---|
| 素材 | セリフを抜いた音声(M&E)を受け取る | 声と音楽と効果音を分離する |
| 台本 | 翻訳者が尺に合わせて訳す | Geminiが映像を見てモーラ数の上限の中で書く |
| 配役 | オーディションで声優を選ぶ | 候補の声に同じセリフを読ませてGeminiが元の声と聞き比べる |
| 収録 | 声優が映像を見ながら演じる | Gemini TTSが演技の指示つきで読む |
| ミックス | 元の音量や響きに合わせて混ぜる | 話者ごとの音量と場面の響き、音楽の下げ方を合わせる |
| 口の動き | (普通はやらない) | TBDubで口元を作り直す |

ここで大事なのは、どの工程も「いつ誰が何を言ったか」が正確に分かっていないと始まらないことです。台本の尺も配役で聞かせる元の声も、ミックスで声を置く位置も口を作り直す区間も、全部この情報から決まります。なのでhukikaeでいちばん手間をかけたのは翻訳ではなくこの時刻合わせの部分です。

![hukikaeの工程](/img/hukikae/pipeline.png)

## 声と音楽を分ける

吹替の素材として欲しいのはセリフを抜いた音声です。業界ではM&E(Music & Effects)と呼ばれていて本物の吹替では配給元から届きます。手元にあるのはミックス済みの動画だけなので、まずはこれを分けます。

分離には[Bandit v2](https://github.com/kwatcharasupat/bandit-v2)を使っています。映画の音声を台詞と音楽と効果音の3つに分けるモデルで、30以上の言語のセリフを含むデータセット[DnR v3](https://arxiv.org/abs/2407.07275)で学習したチェックポイントが公開されています。

ただ映画の音声はきれいには分かれてくれません。無線越しの声や群衆の叫び、大きな音楽の下で話す声などは、Banditが音楽や効果音の側に入れてしまうことがあります。これが残ると吹替の後ろで元の英語がうっすら聞こえます。そこで音楽と効果音に[Demucs](https://github.com/adefossez/demucs)(htdemucs)をもう一度かけて、混ざった声を取り出しています。取り出した声は次の時刻合わせで声のある場所の手がかりに使い、ミックスでは吹替のセリフの下から抜きます。

ちなみにDemucsはAppleのMPSで動かすと声の代わりに大きなクリック音を返してきました。なのでMacではCPUで回しています(10分の音声で2分ほどです)。

## いつ誰が何を言ったか

さて、分けた台詞の音声からいつ何を言ったかを取り出します。ここは性格の違う2つのツールを組み合わせています。

| | 得意なこと | 苦手なこと |
|---|---|---|
| Parakeet(音声認識) | 単語ごとの正確な時刻 | 重なった声や叫び、固有名詞 |
| Gemini(動画を見る) | 誰が何をどう言ったか、聞き取りにくい声 | 正確な時刻 |

Parakeet([parakeet-tdt-0.6b-v3](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3))は自作の[speech.cpp](https://github.com/nyosegawa/speech.cpp)で動かしています。単語ごとの時刻は正確ですが、別の声に重なった短い返事や音楽に埋もれた声は落とします。一方Geminiは動画を見て無線の声や画面外の声、ため息まで含めて全部のセリフを順に挙げてくれますが、時刻は数百ミリ秒単位でずれます。

そこで言葉はGeminiから取り、時刻は音声から取るように分担させています。Geminiには自分が挙げたセリフとParakeetの書き起こしを並べて渡し、各セリフに当たる部分を書き起こしから引用してもらいます。書き起こしは台詞の音声と音楽や効果音に混ざった声、元の音声の3つから作っています。漢字とかなの違いや聞き間違えた固有名詞のように表記が違っても意味で対応が取れるのがLLMのいいところです。引用された単語の時刻がそのセリフの時刻になります。

Parakeetが拾えなかったセリフは30秒ずつ音声を聞かせ直して、どこで言っているかをGeminiに答えてもらいます。その答えを[Qwen3-ForcedAligner](https://huggingface.co/Qwen/Qwen3-ForcedAligner-0.6B-hf)で詰めて実際に声がある区間に合わせています。

ここは最初は文字列の近さで単語を対応付けるルールを書いていたのですが、ThomがTomになったりfourと4で揺れたりしてルールがどんどん増えていきました。まとめてGeminiに1回聞くほうがコードも短く結果もよかったです。

## 尺に合わせて台本を書く

時刻が決まれば各セリフに使える秒数(尺)が決まります。台本はGeminiに動画を見せて書いてもらいます。

日本語では尺をモーラ数の上限として渡しています。吹替で無理なく話せるのは1秒に7.5モーラくらいなので、2秒のセリフなら15モーラ以内で書くように指示します。モーラで数えるのは漢字の文字数では読む長さが分からないからです(了解は2文字ですが4モーラです)。Geminiには台本と一緒にひらがなの読みも書かせて、こちらでモーラを数え直しています。

台本と一緒に登場人物の設定(一人称や口調)と場面の響き(屋外や狭い部屋、無線越しなど)、セリフごとの演技の指示も書いてもらいます。演技の指示は元の音声の大きさを見て決めさせていて、元が叫んでいるところでは叫ぶ指示になります。

そして個人的にいちばんこだわったのが台本を洋画の吹替っぽく書かせるところです。プロンプトにはこう書いています。

> 洋画の日本語吹替らしい言い回しにする(「やあ」「〜なんだ」「〜さ」「〜だぜ」「〜だろ？」のような吹替調の語尾や、大げさでテンポのよい言い回し)

字幕のような直訳のままTTSに読ませると驚くほど平板になります。吹替は少し大げさなくらいがちょうどいいです。

長い動画は約5分ずつの章に分けて書きます。章の切れ目には前後0.6秒に声のないショットの切れ目を選んでいます。後の章にはそれまでのあらすじと登場人物を渡すので、口調や呼び方は最後まで揃います。

## 配役

台本ができたら登場人物ごとに声を決めます。Gemini TTSには日本語だけで115の声があり、それぞれに年齢や話し方の説明がついています。

配役は人間のオーディションと同じやり方にしました。人物の設定から候補を3つ選んで同じセリフを読ませます。それを元の俳優の声(分離した台詞の音声から最大12秒)と一緒にGeminiに聞かせて、いちばん合うものを選んでもらいます。選んだ理由も残るのでスタジオの配役の画面で読めます。

![配役の画面](/img/hukikae/cast.jpg)

ほかの人物がすでに使っている声は候補から外しているので、2人の人物が同じ声になることはありません。地味ですがこれがないと同じ声の2人が会話する謎の場面ができあがります。

## 読ませて尺に収める

声が決まったらGemini TTSで全部のセリフを読ませます。台本の演技の指示と人物ごとの基本の演じ方を一緒に渡しています。

困るのは読ませると尺からはみ出すことがある点です。はみ出したセリフは次の順で詰めています。

1. 速く間を空けずに読むように指示をつけて読み直す
2. それでも尺の1.25倍より長ければ、Geminiに意味の中心を残して短く言い換えてもらう
3. 最後に音程を変えずに速める(最大1.6倍)

この中でいちばん短く収まったテイクを使います。

もう1つ困るのが読み間違いです。TTSは固有名詞や数字をたまに読み間違えるので、読んだ音声をQwen3-ASRで書き起こして台本と比べ、文字の誤り率(CER)が30%を超えたら読み直させます。元のセリフとの音量差が同じ話者のほかのセリフより8dB以上ずれているテイクも、もっと抑えるかもっと張るように指示をつけて読み直させます。

## ミックス

さて、できたセリフを元の時刻に置いて音楽と効果音に混ぜます。ここを雑にやるとセリフだけが浮いて聞こえます。

| やること | どうしているか |
|---|---|
| セリフの音量 | 元のセリフの音量に合わせる。ただし同じ話者の前後30秒のセリフの中央値から6dB以内に収める |
| 響き | 台本に書かせた場面の響き(4段階)に合わせてリバーブをかける |
| 音楽と効果音に混ざった元の声 | Demucsで取り出した声を元のセリフの区間だけ抜く |
| 元の声が音楽に埋もれていた場面 | 音楽と効果音を吹替のセリフの6dB下まで下げる(下げるのは最大12dB) |
| ため息や叫び | 元の台詞の音声から戻す |
| 全体 | 元の動画のラウドネスに合わせて-1dBFSでリミッターをかける |

音楽を下げる量は最初はもっと大きくしていたのですが、実際に聞いてみると音楽が引っ込みすぎて不自然でした。6dB下で最大12dBくらいが吹替らしく聞こえるところでした。

## 口の動きを合わせる

ここまでで音声の吹替はできあがりです。最後に画面に映っている話し手の口の動きを作り直します。

まずは誰の口を動かすかを決めます。[D-FINE](https://huggingface.co/ustc-community/dfine-small-coco)で人を見つけてByteTrack([trackers](https://github.com/roboflow/trackers))でショットの中を追いかけ、[MediaPipe](https://github.com/google-ai-edge/mediapipe)で顔のランドマークと向きを取ります。そのうえで人物にラベルを付けた短いクリップと静止画をGeminiに見せて、各セリフを誰が話しているかを答えてもらいます。

口の動きは[TBDub](https://github.com/TaoLiveAIGC/TBDub)で作っています。[X-Dub](https://huggingface.co/KlingTeam/X-Dub)をもとに映像の拡散モデルを実写向けに追加学習し、少ないステップで動くように蒸留した制作向けのモデルです([論文](https://arxiv.org/abs/2609.06144))。2ステップで動くStudentモデルをModalのH100を最大4台使って回しています。

顔ごとに512x512と25fpsで切り出した映像とその人の吹替音声を渡して口元を作り直し、元の映像に楕円形のぼかしで貼り戻します。顔の向きが60度を超えている場面は元の映像のままにしています。横顔の口元を作り直すとかえって破綻しやすいからです。

ハマったところを1つ挙げると、TBDubが使っているMediaPipeの遠距離用の顔検出器が切り出した大きさの顔でも見落とすことがありました。見つからないときは近距離用の検出器に聞き直すパッチを当てて回しています。

## スタジオで直す

ここまで全部自動で進みますが、やっぱり人間が見て直したい場面は出てきます。そのためにブラウザで動くスタジオを作りました。

![確認と修正の画面](/img/hukikae/review.jpg)

映像と原音と吹替の波形、それにセリフが1つのタイムラインに並んでいて、セリフごとに見つかった問題が出ます。読み間違いや速めすぎ、カットをまたいでいるセリフ、音量のずれ、Geminiのレビューの指摘などです。セリフを書き直すとモーラ数がその場で数え直され、Geminiに言い換えを3つ出してもらうこともできます。「音声に反映」を押すと変わったセリフのテイクとミックスだけを作り直します。

スタジオでできる編集は全部コマンドにもなっています。

```
uv run hukikae lines work/tos --check          # 確認が必要なセリフ
uv run hukikae edit work/tos c01-034 --dub "信じろ。こいつがすべてを変えるんだ！"
uv run hukikae resume work/tos --until audio   # 変わったところだけ作り直す
```

リポジトリにはこれを使うAgent Skillsも入れているので、確認が必要なセリフの見直しをClaude CodeやCodexに頼むこともできます。

## かかった時間とお金

Tears of Steel(12分、1920x800)を `--remote` で吹き替えたときの数字です。価格は2026年12月の定価で計算しています。

| 項目 | 費用 |
|---|---|
| Gemini | $3.43 |
| TBDub(H100) | 約$1.1 |
| 分離(L40S)と追跡(T4) | 約$0.3 |
| 合計 | 約$4.8 |

Geminiの中でいちばん大きいのは話者の割り当て($1.51)で、台本($0.75)と聞き取り($0.64)が続きます。話者の割り当てはショットの数に比例して増えます。TTSは137回呼んでも$0.05でした。TBDubの費用は話し手がカメラの方を向いている時間に比例して増えます。

時間は全体で56分でした。そのうち10分は話者の割り当てでGeminiへのリクエストが1つ返ってこず、タイムアウトの600秒を待っていた時間です。

## まだできないこと

- しっかり確認したのは英語から日本語だけです。ほかの言語の組み合わせも最後まで動きますが、セリフの長さや話す速さは推定値でネイティブの耳ではまだ聞いていません
- Gemini TTSの声の数は言語によって違います。中国語やロシア語などは2つしかないので人物どうしで声を共有します
- 歌は吹き替えません
- 横を向いている顔の口は動かしません

あと当然ですが吹き替えていいのは使う権利を持っている動画だけです。

## まとめ

- 吹替でいちばん大事なのは翻訳よりもいつ誰が何を言ったかです。言葉はGeminiから取って時刻は音声モデルから取ると両方のいいところが使えます
- 台本から配役、読み直し、ミックス、口の動きまでつなぐと、12分の短編がノートPCから約1時間と約$4.8で吹替版になります

## Appendix

### 途中から作り直す

各工程は出力をアトミックに書き、出力があればスキップします。止まったら同じコマンドで続きから再開できます。スタジオでセリフや配役を変えたときは、`hukikae resume` がその変更に関係するTTSとミックス、リップシンクのジョブ、貼り戻しだけを作り直します。配役を変えるとその人物のセリフとリップシンクのジョブだけが作り直されます。

### ライセンス

hukikae自体はMIT Licenseです。動かしているモデルとコードにはそれぞれのライセンスがあり、READMEの[License](https://github.com/nyosegawa/hukikae#license)にまとめています。Bandit v2のチェックポイントはCC BY-SA 4.0でParakeetはCC BY 4.0、TBDubやQwen3-ASRはApache-2.0です。

## References

- [hukikae](https://github.com/nyosegawa/hukikae)
- [Tears of Steel](https://mango.blender.org/)
- 分離
    - [Bandit v2](https://github.com/kwatcharasupat/bandit-v2)
    - [A Generalized Bandsplit Neural Network for Cinematic Audio Source Separation](https://arxiv.org/abs/2309.02539)
    - [Remastering Divide and Remaster: A Cinematic Audio Source Separation Dataset with Multilingual Support](https://arxiv.org/abs/2407.07275)
    - [Demucs](https://github.com/adefossez/demucs)
- 音声認識と時刻合わせ
    - [speech.cpp](https://github.com/nyosegawa/speech.cpp)
    - [nvidia/parakeet-tdt-0.6b-v3](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3)
    - [Qwen/Qwen3-ASR-1.7B](https://huggingface.co/Qwen/Qwen3-ASR-1.7B)
    - [Qwen/Qwen3-ForcedAligner-0.6B](https://huggingface.co/Qwen/Qwen3-ForcedAligner-0.6B-hf)
- 追跡とリップシンク
    - [D-FINE small (COCO)](https://huggingface.co/ustc-community/dfine-small-coco)
    - [roboflow/trackers](https://github.com/roboflow/trackers)
    - [MediaPipe](https://github.com/google-ai-edge/mediapipe)
    - [TBDub](https://github.com/TaoLiveAIGC/TBDub)
    - [TBDub: Production-Oriented Visual Dubbing](https://arxiv.org/abs/2609.06144)
    - [KlingTeam/X-Dub](https://huggingface.co/KlingTeam/X-Dub)
- Pricing
    - [Gemini API Pricing](https://ai.google.dev/gemini-api/docs/pricing)
    - [Modal Pricing](https://modal.com/pricing)
