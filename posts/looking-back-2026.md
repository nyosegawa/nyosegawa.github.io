---
title: "2026年のAIの進展のまとめと個人的な振り返り"
description: "Coding Agentの一般化やMuseの流行、ヒューマノイド、full-duplexの音声対話、12月の3Dとゲームの急増まで、2026年のAIの進展をまとめました。後半では自分が書いたものと作ったものを振り返ります。"
date: 2026-12-31
tags: [AI, Coding Agent, 音声対話, 振り返り, Essay]
author: 逆瀬川ちゃん
---

こんにちは！[株式会社Simulacra](https://simulacra.jp)の逆瀬川ちゃん ([@gyakuse](https://x.com/gyakuse)) です！

2026年も今日でおしまいです。今日は今年のAIの進展をまとめつつ、自分が書いたものや作ったものを振り返っていきたいと思います。

<!--more-->

前半では今年のAIの進展を、後半ではわたしの一年を書いています。

## 2026年のAI

### Coding Agentの一般化

<iframe style="width: 100%; aspect-ratio: 16 / 9; height: auto; border: 0; border-radius: 12px;" src="https://www.youtube.com/embed/HFM3se4lNiw" title="Introducing the Codex app (OpenAI)" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>

今年はCoding Agentを使うことがふつうになりました。[JetBrainsの調査](https://blog.jetbrains.com/research/2026/08/ai-coding-agent-adoption-2026/)では、仕事でClaude Codeを使う開発者は1月に18%でした。5月から7月の調査では39%になっています。

各社の競争も激しい一年でした。

- Codex: 2月に[デスクトップアプリ](https://openai.com/index/introducing-the-codex-app/)が出て7月にはChatGPTのデスクトップアプリに統合された
- Claude Code: 2月の[Claude Opus 4.6](https://www.anthropic.com/news/claude-opus-4-6)から12月の[Claude Opus 5.6](https://www.anthropic.com/news/claude-opus-5-6)まで新しいモデルが続いた
- Antigravity: 5月の[2.0](https://blog.google/innovation-and-ai/technology/developers-tools/google-io-2026-developer-highlights/)でIDEから独立したアプリになった
- Grok Build: Cursorが8月に[SpaceXに買収され](https://cursor.com/blog/joining-spacex)て11月30日に[この名前に](https://grok.com/news/cursor-is-now-grok-build)

使うひとも変わってきました。6月の時点で[Codexを毎週使うひとの約20%](https://openai.com/index/codex-for-knowledge-work/)は開発者以外です。

### 3Dとゲームとアプリの急増

<div class="x-post" data-id="2131470229683548483"><a href="https://x.com/sharifshameem/status/2131470229683548483">GPT-6.3 Astraがサンフランシスコの浴場をBlenderで再現した動画 (Xのポスト)</a></div>

年末にかけてはCoding Agentで作れるものがぐっと広がりました。とくに12月は11日に[GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra)、21日にClaude Opus 5.6が出て、3Dの作品やゲームをXでよく見かけるようになりました。

- [サンフランシスコの浴場](https://x.com/sharifshameem/status/2131470229683548483): 1966年に焼失した建物を図面と古い写真からBlenderで再現したもの
- [STRADA](https://x.com/LexnLin/status/2132279413462974506): Agentを48時間動かしつづけて作ったというブラウザの運転ゲーム
- [BLACKOUT DISTRICT](https://x.com/dummerspast39/status/2135111025188065743): 20体のサブエージェントで44分かけて作ったというFPS

どれもAgentがBlenderのPythonやThree.jsのコードを書いて作っています。描画した画面を自分で見ておかしなところを直しながら進めます。Three.jsのゲームはURLを開けばすぐ遊べるので、ひとに見せやすいのもよかったのだと思います。

アプリやOSSもたくさん生まれました。GitHubで12月1日から29日までに作られた公開リポジトリを数えてみると、去年の489万から1,013万に増えています (フォークを除く)。App Storeでも[上半期に公開された新しいアプリは前の年の約2倍](https://9to5mac.com/2026/07/20/report-app-store-added-nearly-as-many-new-apps-in-h1-2026-as-in-all-of-2025/)と推計されています。ただしダウンロード数は2%しか増えていません。OSSではPull Requestが届きすぎて[レビューが追いつかないところ](https://andrew.nerdnetworks.org/blog/2026/12/01/reviewing-the-ai-pr-deluge-late-2026/)も出てきました。レビューを閉じているOSSも増加しています。

### 汎用Agentの台頭

<div class="x-post" data-id="2104984504133918973"><a href="https://x.com/OpenAI/status/2104984504133918973">OpenAIがdotsを発表したときの動画 (Xのポスト)</a></div>

コードを書く以外の仕事も頼めるのなら、もっと身近なところで話しかけたくなります。1月の終わりに流行ったOpenClawはいつものチャットアプリから頼めるAgentでした。前に話したことを覚えていて向こうから連絡もしてきます。

ただ、自分のパソコンに入れて権限を渡すのはけっこうたいへんです。夏からは大きな会社がクラウドにAgent用のコンピューターを用意してくれるようになり、ずいぶん使いやすくなりました。

- 1月 [OpenClaw](https://openclaw.ai/blog/introducing-openclaw): チャットアプリから頼めるOSSのAgent
- 2月 [Hermes Agent](https://github.com/NousResearch/hermes-agent): 作業の手順をSkillとして自分で書き残すOSSのAgent
- 8月 [Grok Bot](https://x.ai/news/introducing-grok-bot): 役割の違うBotを何人も作って仕事を分担させられる
- 9月 [Muse](https://about.fb.com/news/2026/09/introducing-muse/): Metaの個人向けAgent
- 9月 [dots](https://openai.com/index/introducing-dots/): ChatGPTやSlackから話しかけられるOpenAIのAgent

### Museの流行

<div class="x-post" data-id="2119696581041832315"><a href="https://x.com/nisinoiwasi/status/2119696581041832315">Museで作ったキャラクターの箱庭 (Xのポスト)</a></div>

このなかで日本でめっちゃ流行ったのがMuseです。[10月23日に日本で使えるようになって](https://about.fb.com/ja/news/2026/10/muse-personal-ai-agent-launches-in-japan/)から12月22日まで1日を除いてApp Storeの無料ランキング1位だったと[Metaが発表しています](https://about.fb.com/ja/news/2026/12/meet-your-muse-and-new-connectors/)。

予定の管理や買い物に使われるほか、日本ではキャラクターと暮らすような使い方も広まりました。

- [箱庭](https://note.com/teporz/n/n3914b6984a03): 自分のキャラクターが庭を歩いたり料理したりするミニアプリをMuseに作ってもらう
- [ずんだもん](https://note.com/aaafrog/n/n5f7c8f5597db): MuseのVMにVOICEVOXを入れてずんだもんの声とアバターにする
- [好きな声](https://note.com/kagami_kami/n/nd282e8cced5e): MuseのVMでIrodori-TTSを動かして好きな声でしゃべってもらう

仕事を頼む相手としてだけでなく一緒にいる相手としても好かれていたのかなと思います。

### full-duplexの音声対話

<div class="x-post" data-id="2119266216040898635"><a href="https://x.com/ShizukuAILabs/status/2119266216040898635">Shizuku-Duplexのデモ動画 (Xのポスト)</a></div>

声で話すほうも進みました。いままでの音声対話はターン制 (turn-based) で、VADなどのターン検出が発話の終わりを判定してから応答を生成します。なので考えごとをして少し間があくと先に話しはじめてしまいますし、相槌を打つと割り込み (barge-in) とみなされて止まってしまうこともあります。今年流行ったfull-duplexのモデルは発話中も音声の入力を処理しつづけて、話すか待つかをモデル自身が判断します。

- 7月 [GPT-Live](https://openai.com/index/introducing-gpt-live/): ChatGPTの音声に採用された
- 11月 [Shizuku-Duplex](https://shizuku.ai/blog/1/): Shizuku AIが発表したAIキャラクター向けの日本語のモデルで、会話に合わせてLive2Dのモーションも選ぶ
- 11月 [Haru-4B](https://blog.higurashi.ai/melte/haru4b-ja/): higurashiが公開した日本語を含む多言語のモデルで、MacBookでも動く
- 12月 [Haru-122B-A10B-Preview](https://huggingface.co/higurashi-ai/Haru-122B-A10B-Preview): higurashiが続けて公開した1,220億パラメータのMoEモデル
- 12月 [Gemini Live Duplex 1](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/): Googleで初めてのfull-duplexで映像も扱える
- 12月 [LLM-jp-Live-v1](https://www.nii.ac.jp/news/release/2026/1225-2.html): 国立情報学研究所が公開した日本語のモデル

会話はfull-duplexのモデルが担当して、推論やツール呼び出しは裏で動く別のLLMに非同期で委譲する構成も広まっています。

### 音声合成の小型化

<div class="x-post" data-id="2137223815033999413"><a href="https://x.com/sizumita/status/2137223815033999413">awa-ttsのデモ動画 (Xのポスト)</a></div>

音声合成 (TTS) はどんどん小さくなりました。GPUのないパソコンやブラウザの中でも声を作れます。

- 1月 [Pocket TTS](https://github.com/kyutai-labs/pocket-tts): 約1億パラメータで、ノートPCのCPUでも実時間の約6倍の速さで動く
- 7月 [sanoTTS](https://github.com/Ampixa/sanoTTS): 約11万パラメータの声がブラウザやマイコンのESP32-S3で動き、12月には約9,000パラメータの声をQRコード1枚に収めた
- 10月 [Pocket TTSの小型版](https://kyutai.org/blog/2026-10-20-pocket-tts-small): 実験的なものは190万パラメータ
- 11月 [Kitten TTS 2の小型版](https://github.com/KittenML/KittenTTS): いちばん小さいPicoは1言語4 MB
- 12月 [Koyori-TTS Pico](https://github.com/yossy79/Koyori-TTS-Pico): 日本語の音響モデルが996バイトで、8ビットのArduinoやMSXにも移植された

年末には日本語のモデルをどこまで小さくできるか、いろんなひとが試していました。わたしが作ったchibi-ttsをもとにしたモデルもいろんな方が作っていて、とてもおもしろかったです。

ここまで小さいモデルは波形を直接生成するニューラルボコーダーを使いません。音響モデルは音素継続長とF0とスペクトル包絡などを予測するだけで、波形はソースフィルタ型のボコーダーが作ります。声帯の振動にあたるパルス列と息や摩擦の音にあたるノイズを音源にして、声道にあたるフィルタに通すという古典的な音声合成の方式です。残った音響モデルも知識蒸留や重み共有や量子化で小さくしています。

### 音声認識の小型化

<div class="x-post" data-id="2137949554876313742"><a href="https://x.com/durov/status/2137949554876313742">TinyASRを紹介したPavel Durovさんのポスト</a></div>

音声認識 (ASR) も手元で動く大きさになってきました。通話のあいだずっと動かすものなので、サーバーに頼らずに済むと費用がかかりません。声を外に送らなくてよいのもうれしいところです。

- 7月 [whisper-ja-22M](https://huggingface.co/efwkjn/whisper-ja-22M): 2,180万パラメータの日本語のモデル
- 8月 [moonshine-streaming-tiny-ja](https://huggingface.co/moonshine-ai/moonshine-streaming-tiny-ja): 2,700万パラメータのストリーミング音声認識モデル
- 12月 [Kanaria](https://zenn.dev/parakeet_tech/articles/7f823ba46b11a0): Parakeetが公開した2億6,200万パラメータの日本語のモデルで、CPUでの推論に絞って設計されている
- 12月 [TinyASR](https://huggingface.co/TelegramMessenger/TinyASR): Telegramが公開した75言語対応のモデルで、int4に量子化したZipformerが1つ約30〜38 MBでブラウザでも動く

音声合成ほど極端に小さくはなっていません。話者や話し方や雑音の違いに頑健でないといけませんし、日本語では同音異義語の漢字を選ぶための言語モデルの役割も必要になるからだと思います。[同じベンチマークで測ったとき](/posts/chibi-asr/)の文字誤り率は、15億パラメータのWhisper large-v3が7.0%で、2,000万パラメータ台のモデルは10.8%から15.5%でした。字幕を作るなら大きいモデルのほうがよいですが、会話の相手をしてもらうなら小さいモデルでも足りる場面が増えています。

### ヒューマノイドの台頭

<iframe style="width: 100%; aspect-ratio: 16 / 9; height: auto; border: 0; border-radius: 12px;" src="https://www.youtube.com/embed/icy5PYYiqi8" title="Atlas Doing End-to-End Work at HMGMA (Boston Dynamics)" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>

産業ではヒューマノイド (人型ロボット) が増えました。IDCの推計では[2026年上半期に世界で約2万5,000台](https://www.idc.com/resource-center/blog/%E5%8D%8A%E5%B9%B4%E5%87%BA%E8%B4%A7-2-5-%E4%B8%87%E5%8F%B0%EF%BC%8C%E5%90%8C%E6%AF%94%E5%A2%9E%E9%95%BF432-1%EF%BC%9A%E5%85%A8%E7%90%83%E4%BA%BA%E5%BD%A2%E6%9C%BA%E5%99%A8%E4%BA%BA%E5%95%86%E4%B8%9A/)が出荷され、前の年の同じ時期の5倍を超えています。

- 4月 [北京のハーフマラソン](https://www.cnn.co.jp/world/35246635.html): Honorのロボットが50分26秒で走り、人間の世界記録を上回った
- 5月 [羽田空港](https://group.gmo/news/article/10006/): JALグループとGMOが実証を始めた
- 12月 [Atlas](https://bostondynamics.com/blog/actions-and-agents-for-long-horizon-work/): Boston Dynamicsが工場で1週間試した結果を公開した

とはいえ出荷の約7割は研究や展示やデータ集めのためのものです。Atlasの試験でも作業の98%を終えられましたが、約20分に1回は人間が助けていて、速さは必要な水準の半分くらいでした。工場でふつうに働くのはもう少し先になりそうです。

## 書いたもの

ここからはわたしの一年です。

### Coding Agentの仕組み

![1月の記事に載せた、300行の小さなCoding Agentの処理の図](/img/looking-back-2026/simple-coding-agent.jpg)

年のはじめはCoding Agentがどうやって動いているのかを書いていました。

- 1月 [Coding Agentについてのまとめ](https://zenn.dev/sakasegawa/articles/af8ede2e4d7da4): 歴史から仕組みまで、知っていることを全部書き出したもの
- 2月 [ゼロから始めるContext Engineering](https://zenn.dev/sakasegawa/articles/65895201c59e44): Contextの組み立て方とキャッシュの話

### Coding Agentの使い方と開発

![3月ごろに使っていた自作ハーネスのスマホ画面](/img/recent-writing-and-development/agent-task.jpg)

仕組みがだいたいわかると次はどう使うかが気になってきます。2月の終わりには1日に90コミットくらいしていて、Agentが作った大量のものをどう扱うかで悩んでいました。

- 2月 [新しい時代の開発と組織について](/posts/development-and-organization-in-agent-era/): Agentと開発するときのチームの形を考えたもの
- 3月 [skill-creatorから学ぶSkill設計](/posts/skill-creator-and-orchestration-skill/): skill-creatorを読んでSkillの作り方をまとめたもの
- 3月 [skill-auditor](/posts/skill-auditor/): 増えすぎたSkillがちゃんと動いているかを調べるSkill
- 3月 [Harness Engineeringベストプラクティス](/posts/harness-engineering-best-practices-2026/): Agentが失敗しにくい環境の作り方
- 3月 [Coding Agent時代に、開発速度を遅くする](/posts/not-building-in-agent-era/): 作れるけれど作らないという選択について
- 3月 [開発ワークフローについてのまとめ](/posts/coding-agent-workflow-2026/): いろんなひとの開発の進め方を比較したもの
- 3月 [ドキュメントについて考えていること](/posts/docs-in-agent-era/): 古くなるドキュメントとどう付き合うか

そのあとモデルも公式のアプリもよくなったので、いまは自分で作ったハーネスをやめて公式のアプリを使っています。32個あったSkillもかなり減らしました。最初に考えていることを全部書き出してからAgentに渡すところだけは、1月からずっと同じです。

### 手書きメモのOCR

![わたしの手書きメモ](/img/japanese-handwriting-ocr-comparison/sample1.jpg)

わたしは手を動かしながら考えるのが好きです。でも字がきたないのであとで読み返すのがつらいのです。

- 3月 [日本語の手書きメモを書き起こせるOCRを探した話](/posts/japanese-handwriting-ocr-comparison/): 自分のメモ6枚を26個のモデルに読ませて比較したもの (5月まで追記)

5月の時点ではGemini 3.5 Flashがいちばんよく読んでくれました。

### AIで文章はどう変わったか

![Qiitaの記事で2025年までに増えた語と2026年に増えた語の推移](/img/qiita-writing-before-after-ai/word_waves.png)

Agentに手伝ってもらうようになってから文章がどう変わったのかも調べました。

- 9月 [Qiitaの7万記事を数えてみた話](/posts/qiita-writing-before-after-ai/): 2019年から2026年までの記事を比較して生成AIの前と後の違いを調べたもの

2026年の記事は生成AI以前と比較して地の文が約2倍に長くなり、太字は約3倍に増えていました。1文あたりの読点も0.63個から0.95個に増えています。

わたしも下書きはAgentに書いてもらっています。読んでへんだなと思ったところを直して、全部書き直すこともあります。

## 作ったもの

### chibiシリーズ

<div class="x-post" data-id="2134221182270575061"><a href="https://x.com/gyakuse/status/2134221182270575061">chibi-ttsを公開したときのポスト</a></div>

今年いちばんインパクトが大きかったのは12月に出したchibiシリーズかもしれません。ブラウザの中だけで動くとても小さな日本語の音声モデルです。

- [chibi-tts](/posts/chibi-tts-and-chibi-yomi/): 450万パラメータで3.1 MBの音声合成モデル
- [chibi-asr](/posts/chibi-asr/): 2,770万パラメータで30 MBの音声認識モデル

公開してから10日ちょっとのあいだにいろんなひとがいろんなところで動かしてくれました。

- [2010年のAndroid端末のIS01](https://github.com/shige0501/chibi-runtime-armv7)
- [スタックチャン](https://github.com/ochisamu/stackchan-offline-talk)
- [スクリーンリーダーのNVDA](https://github.com/nishimotz/chibi-tts-nvda)

chibi-ttsをもとにした新しいモデルも次々に出てきました。

- [mame-tts](https://github.com/shunmoridev/mame-tts): chibi-ttsから知識蒸留したモデルで、G2Pやランタイムも全部入れて約634 KB
- [kome-tts](https://github.com/satoru-net/kome-tts): chibi-ttsを教師にして、音響モデルをいちばん小さいもので15.8 KBにした
- [awa-tts](https://github.com/sizumita/awa-tts): chibi-ttsの音声を使ったモデルで、音響モデルが2,016バイト、実験版は252バイト
- [tsubu-tts](https://github.com/852wa/tsubu-tts): 漢字の読みにawa-ttsの辞書を使い、ささやき声に絞って声のデータを505バイトにした
- [mili-tts](https://github.com/kevinzhow/mili-tts): chibi-ttsの仕組みをもとにした中国語のモデル

G2Pやランタイムをサイズに含めるかどうかはモデルごとに違うので、数字だけでは比較できません。

chibi-ttsも先に公開されていた研究やモデルがあったから作れました。

- [Neural Homomorphic Vocoder](https://www.isca-archive.org/interspeech_2020/liu20_interspeech.html): パルス列とノイズを時変フィルタに通して波形を作る2020年の論文で、chibi-ttsのボコーダーの大本にあたる
- [tiny-voca](https://github.com/n4ze3m/tiny-voca): n4ze3mさんが作った450万パラメータの英語のモデルで、chibi-ttsの構造とコードはここから始まった
- [Irodori-TTS](https://huggingface.co/Aratako/Irodori-TTS-v4.1-Small): Aratakoさんが作った日本語のモデルで、chibi-ttsはこの音声から学習した

こうした研究やモデルを公開してくださったみなさんを尊敬しています。今度はchibi-ttsをもとに新しいモデルが生まれていて、とてもうれしいです。

### irodori-cpu

<div class="x-post" data-id="2134521095617491028"><a href="https://x.com/gyakuse/status/2134521095617491028">irodori-cpu v0.2.1を公開したときのポスト</a></div>

[irodori-cpu](https://github.com/nyosegawa/irodori-cpu)はGPUのない環境でIrodori-TTSを動かすためのランタイムです。わたしがMuseに声をつけたくて作りました。MuseにGitHubのURLを渡して頼むだけで使えるので、たくさんのMuseユーザーに使ってもらえました。

そのあとにはMuseと好きなキャラクターの声で通話できる[muse-talk](/posts/muse-talk/)も作っています。

### speech.cpp

![speech.cppのブラウザ画面。モデルと声を選んで日本語の文を読み上げています](/img/speech-cpp/page.png)

[speech.cpp](/posts/speech-cpp/)は音声合成や音声認識のいろんなモデルをMacとWindowsとLinuxで動かせるエンジンです。デスクトップ向けの音声対話アシスタントの[ASIST](/posts/asist-realtime-voice-assistant/)を作っていたときに待ち時間を短くしたくて作りはじめました。9月の終わりから12月までに48回リリースしています。バグ報告をくださったみなさま、いつもありがとうございます！

### ひらがなASR

<iframe style="width: 100%; aspect-ratio: 16 / 9; height: auto; border: 0; border-radius: 12px;" src="https://www.youtube.com/embed/2VU2mJ6XHTs" title="ひらがなASRのデモ" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>

その前の3月には[ひらがなASR](/posts/hiragana-asr/)を作っていました。音声をひらがなで書き起こすモデルです。精度は低いのですが、CTCはフレームごとに文字を出力するので、音声にない文を作り出すハルシネーションが起きません。ありがたいことに2本の論文で使ってもらえました。

- [東京大学とSakana AIの論文](https://arxiv.org/abs/2609.30924): 漢字の読みの候補をCTCの尤度でリスコアリングして、音声に合う読みを選ぶために使われた
- [SB Intuitionsの論文](https://arxiv.org/abs/2610.07575): 強化学習で音声合成の読みがよくなったかを、学習に使っていない独立したASRとして評価するために使われた

このモデルの考え方を引き継いで大きさを10分の1以下にしたのが12月のchibi-asrです。

### そのほかに作ったもの

<iframe style="width: 100%; aspect-ratio: 16 / 9; height: auto; border: 0; border-radius: 12px;" src="https://www.youtube.com/embed/7pD_xCHOnJA" title="hukikaeで日本語に吹き替えた動画" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>

ほかにも大量に作りました。まずは声や動画のものです。

- 2月 [miotts-cockpit](https://github.com/nyosegawa/miotts-cockpit): 自分のGPUサーバーで動かすMioTTSをブラウザから操作する管理画面
- 2月 [AudioInput](https://github.com/nyosegawa/audio-input): macOSのメニューバーに常駐する音声入力アプリ
- 9月 [ASIST](/posts/asist-realtime-voice-assistant/): 話しかけると声とカードで答えるMacとWindows向けのアシスタント
- 9月 [modernbert-ja-70m-aizuchi](https://github.com/nyosegawa/modernbert-ja-70m-aizuchi): どの相槌を打つかと発話が終わったかを判定する小さなモデル
- 12月 [hukikae](/posts/hukikae/): 動画をまるごと別の言語に吹き替えて口の動きも合わせるツール
- 12月 [koneko-cpu](https://github.com/nyosegawa/koneko-cpu): Kitten TTS 2をCPUで動かすランタイム

Coding Agentと一緒に使うものもたくさん作りました。

- 1月 [Simple Coding Agent](https://github.com/nyosegawa/simple-coding-agent): ターミナルを操作する小さなCoding Agent
- 2月 [agents-md-generator](/posts/agents-md-generator/): 空のリポジトリをcloneするとAGENTS.mdのひな形を作るシェルスクリプト
- 2月 [openclaw-defender](/posts/openclaw-defender/): チャットボットをプロンプトインジェクションから守るライブラリ
- 2月 [agent-task](https://github.com/nyosegawa/agent-task): 複数のCoding Agentのタスクを管理するCLI
- 2月 [spark-banana](/posts/spark-banana-introduction/): ブラウザで要素を選んで直し方を書くとCodexがコードを直すツール
- 3月 [unity-agent](https://github.com/nyosegawa/unity-agent): Coding AgentでUnityの開発をするための設定一式
- 3月 [ncli](/posts/notion-cli-for-coding-agent/): Coding AgentからNotionを読み書きするCLI
- 9月 [swipe-pick](https://github.com/nyosegawa/swipe-pick): デザイン案の画像をスマホでスワイプして選ぶSkill

モデルやハーネスを比較するためのものです。

- 2月 [agentic-bench](https://github.com/nyosegawa/agentic-bench): モデルの調査からGPUでの実行とレポートまでをClaude Codeに任せるフレームワーク
- 5月 [HarnessBench](/posts/harness-bench/): CodexやClaude Codeなどに同じバグを直させて比較するベンチマーク
- 12月 [jp-text-render-bench](/posts/japanese-text-rendering-benchmark/): 画像生成モデルが日本語の文字を正しく描けるかを測るベンチマーク

教育コンテンツや自分で使うためのアプリや遊びで作ったものもあります。

- 4月 [ゼロから作る日本語LLM](https://nyosegawa.com/series/study-llm/gpt-2/): GPT-2の推論と学習を図で見ながら学んで、最後に日本語のモデルを事前学習する教育コンテンツ ([コード](https://github.com/nyosegawa/gpt2-jp-from-scratch))
- 4月 [markdown-viewer](https://github.com/nyosegawa/markdown-viewer): Tauriで作った軽いMarkdownビューア
- 5月 [Memo](https://github.com/nyosegawa/memo): RustとTauriで作ったmacOSのメモアプリ
- 11月 [alarm](https://github.com/nyosegawa/alarm): Googleカレンダーの予定の前にアラームを鳴らすAndroidアプリ
- 12月 [Teikei Sans JP](https://nyosegawa.com/teikei-sans-jp/): AIが広まってから増えた言葉に赤い波線を引く日本語フォント

## 会社とアニミュ

<div class="x-post" data-id="2133866266515665313"><a href="https://x.com/gyakuse/status/2133866266515665313">アニミュの事前登録を始めたときのポスト</a></div>

12月に[会社をつくりました](/posts/simulacra/)！2023年に創業した株式会社Simulacraを再始動した形です。ひととAIがずっと仲良くしていける世界を作りたいと思っています。

いまは[アニミュ](https://animyu.app/)というアプリを作っています。AIのパートナーとチャットや通話で話しながら予定の管理や調べものを任せられるアプリです。12月18日に事前登録を始めました。

2013年ごろにも介護向けの音声対話システムを作っていました。ひらがなASRもspeech.cppもchibiシリーズも、AIと声で話したくて作ったものです。やりたいことはむかしからあんまり変わっていません。

## まとめ

- Coding Agentがふつうに使われるようになり、Museのような汎用Agentも広まりました
- 音声のモデルは聞きながら話せるようになって、ブラウザで動くくらい小さくなりました
- わたしはCoding Agentの記事をたくさん書いて小さな音声モデルを作って会社をつくりました

今年も読んでくれてありがとうございました。来年もよろしくお願いします。よいお年を！

<style>.x-post{max-width:550px;margin:1.5em auto;min-height:120px}</style>
<script>
(() => {
  const posts = document.querySelectorAll(".x-post");
  let widgets;
  const load = () => widgets ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://platform.twitter.com/widgets.js";
    s.onload = () => window.twttr.ready(resolve);
    s.onerror = reject;
    document.head.append(s);
  });
  const show = async (el) => {
    const twttr = await load();
    const box = document.createElement("div");
    el.append(box);
    const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    const made = await twttr.widgets.createTweet(el.dataset.id, box, { theme, lang: "ja", align: "center", conversation: "none", dnt: true });
    if (made) el.querySelector(":scope > a").remove();
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    show(e.target).catch(() => {});
  }), { rootMargin: "1200px" });
  posts.forEach((el) => io.observe(el));
})();
</script>

## References

- 関連する記事
    - [さいきんの文章の書き方や開発方法について](/posts/recent-writing-and-development/)
- 以前の振り返り
    - [DeepLearningについて、最近作ったもの、書いたもの、勉強したこと (2023年)](https://zenn.dev/sakasegawa/articles/47e99a6777c4ef)
    - [2024年生成AIの進歩まとめ](https://zenn.dev/sakasegawa/articles/eb27e30085174f)
    - [10個のAIアプリケーションと3個のAIエージェントを1人で開発してみた (2025年)](https://zenn.dev/sakasegawa/articles/2a7119364775e7)
    - [Coding Agentなどについて最近書いた/作ったもののまとめ (2026年3月)](https://zenn.dev/sakasegawa/articles/cc648c792823ea)
