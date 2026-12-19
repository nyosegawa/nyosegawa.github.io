---
title: "Webアプリにすぐ組み込める小さな音声合成モデルを作りました！"
og_title: "Webアプリにすぐ組み込める\\n小さな音声合成モデルを\\n作りました！"
description: "ブラウザの中だけで動く450万パラメータの日本語の音声合成モデルchibi-ttsと、文字から読みとアクセントを決めるchibi-yomiを公開しました。使い方、しくみ、精度と速度、できないことをまとめます。"
date: 2026-12-19
tags: [TTS, 音声合成, G2P, アクセント, WebAssembly, chibi]
author: 逆瀬川ちゃん
---

こんにちは！[株式会社Simulacra](https://simulacra.jp)の逆瀬川ちゃん ([@gyakuse](https://x.com/gyakuse)) です！

この記事はSimulacraで公開していくchibiシリーズの1本目です。会社については<a href="/posts/simulacra/" target="_blank" rel="noopener noreferrer">会社をつくりました！！</a>に書きました。

今日はWebアプリにすぐ組み込める小さな日本語の音声合成モデルchibi-ttsと、テキストの読みとアクセントを決めるモデルchibi-yomiを作ったので、使い方やしくみをまとめていきたいと思います。

<!--more-->

## 試してみる

まずは声を聞いてみてください。「読み上げる」を押すと、このページの中でchibi-ttsが動いて読み上げます。

<link rel="stylesheet" href="/img/chibi-tts-and-chibi-yomi/demo.css?v=2">
<div id="chibi-demo" class="chibi-demo"><p>このデモはJavaScriptで動きます。</p></div>
<script type="module" src="/img/chibi-tts-and-chibi-yomi/demo.mjs?v=3"></script>

最初の1回だけ約10 MBのモデルをダウンロードします。入力したテキストはどこにも送りません。このデモはnpmの[chibi-runtime](https://www.npmjs.com/package/chibi-runtime)をそのまま読み込んでいて、同じことを自分のページでするためのコードは「使ってみる」に書きました。

## 背景

[animyu (アニミュ)](https://animyu.app/) というアプリを作っています（いま事前登録期間中なので、よかったら登録してもらえるとうれしいです！）。AIパートナーとチャットや通話で話しながら、予定の管理や調べものを任せられるアプリです。chibi-ttsはこのアニミュのデモで使いたくて作りました。

<div><a class="link-card" href="https://animyu.app/demo/" target="_blank" rel="noopener noreferrer"><span class="link-card-text"><span class="link-card-title"><strong>アニミュのデモ</strong></span><span class="link-card-desc">キャラクターと声で話せます。「この端末で」を選ぶと、聞く、考える、話すのすべてがブラウザの中で動きます。</span><span class="link-card-site"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm5.9 7.25h-2.42a12.6 12.6 0 0 0-.9-4.36 6.52 6.52 0 0 1 3.32 4.36ZM8 1.6c.5.6 1.7 2.4 1.97 5.65H6.03C6.3 4 7.5 2.2 8 1.6ZM1.5 8.75h2.42c.08 1.6.4 3.1.9 4.36A6.52 6.52 0 0 1 1.5 8.75Zm2.42-1.5H1.5a6.52 6.52 0 0 1 3.32-4.36c-.5 1.26-.82 2.76-.9 4.36ZM8 14.4c-.5-.6-1.7-2.4-1.97-5.65h3.94C9.7 12 8.5 13.8 8 14.4Zm2.58-1.29c.5-1.26.82-2.76.9-4.36h2.42a6.52 6.52 0 0 1-3.32 4.36Z"/></svg>animyu.app</span></span><span class="link-card-thumb"><img src="https://animyu.app/front/card.jpg" alt="" loading="lazy"></span></a></div>

デモの通話は「クラウドで」と「この端末で」から選べます。クラウドの通話にはGPUとAPIの費用がかかるので、長さと1日の回数に上限があります。上限に達した人も話せるように、音声認識と会話と音声合成のすべてをブラウザの中で動かす「この端末で」を用意しました。その音声合成がchibi-ttsです。

ブラウザの中で動かすには、ダウンロードが小さく、GPUがなくても会話に間に合う速度で声が出る必要がありました。

## 作ったもの

<https://github.com/simulacra-inc/chibi-tts>

chibi-ttsは日本語のテキストから24 kHzの音声を合成するモデルです。chibi-yomiはその前段でテキストの読みとアクセントを決めるモデルです。どちらもWebAssemblyとしてブラウザの中で動きます。入力したテキストはサーバーに送りません。

| | chibi-yomi | chibi-tts |
|---|---|---|
| 役割 | テキストから読みとアクセントを決める | 読みとアクセントから音声を合成する |
| パラメータ数 | 1,030万 | 450万 |
| ブラウザ用のファイル (int4) | 6.8 MB | 3.1 MB |
| ブラウザでの速度 | 1文あたり10.1ミリ秒 | RTFx 57〜61 |
| WebAssemblyのメモリ | 10.7 MB | 10.3 MB |

速度はApple M5のChromeを1スレッドで動かして計測した値です。RTFxは音声の長さを合成にかかった時間で割った値で、大きいほど速いことを表します。

- 初回のダウンロードは2つ合わせて約10 MBです。形態素解析の辞書は要りません
- 声はyamatoとmioの2つです。10〜30秒の録音があれば自分で声を追加できます
- 数字や英単語がまじった文も読めます (英単語には0.2 MBの辞書を使います)
- コードも重みもApache-2.0です

コードとモデルはこちらです。

| | GitHub | Hugging Face |
|---|---|---|
| chibi-tts | [simulacra-inc/chibi-tts](https://github.com/simulacra-inc/chibi-tts) | [simulacra-inc/chibi-tts](https://huggingface.co/simulacra-inc/chibi-tts) |
| chibi-yomi | [simulacra-inc/chibi-yomi](https://github.com/simulacra-inc/chibi-yomi) | [simulacra-inc/chibi-yomi](https://huggingface.co/simulacra-inc/chibi-yomi) |
| chibi-runtime (ブラウザ用のランタイム) | [simulacra-inc/chibi-runtime](https://github.com/simulacra-inc/chibi-runtime) | |

## 使ってみる

### Webページに組み込む

自分のページで使うときはnpmの[chibi-runtime](https://www.npmjs.com/package/chibi-runtime)をインストールします。

<https://github.com/simulacra-inc/chibi-runtime>

```sh
npm install chibi-runtime
```

```js
import { load } from "chibi-runtime/tts";

const speaker = await load("chibi-tts");
const { audio, sampleRate } = speaker.speak("今日はいい天気ですね。", { voice: "mio" });
```

`load`はモデルのファイルをHugging Faceからダウンロードしてブラウザのキャッシュに保存します。2回目からはダウンロードが発生しません。読みを決めるchibi-yomiも一緒に読み込まれます。ページが固まらないようにWeb Workerの中で動かすのがおすすめです。

### Pythonから使う

Pythonでは2つのパッケージをインストールして重みをダウンロードします。CPUで動きます。

```sh
pip install git+https://github.com/simulacra-inc/chibi-yomi git+https://github.com/simulacra-inc/chibi-tts
hf download simulacra-inc/chibi-tts model.safetensors config.json --local-dir chibi-tts
hf download simulacra-inc/chibi-yomi model.safetensors config.json words.tsv --local-dir chibi-yomi
```

```python
import soundfile
import chibi_tts
from chibi_tts.text import reader

model = chibi_tts.load("chibi-tts")
yomi = reader("chibi-yomi", "chibi-yomi/words.tsv")
wave, utterances = chibi_tts.speak(model, yomi, "今日はいい天気ですね。", "yamato")   # "mio" でもう1つの声
soundfile.write("hello.wav", wave.numpy(), 24000)
```

### 読みとアクセントだけを使う

chibi-yomiは単体でも使えます。

```python
import chibi_yomi

reader = chibi_yomi.load("chibi-yomi")
reader.set_dictionary(chibi_yomi.WORDS)
r = reader.read("変更をpushしました！")
print(r.tokens)    # ヘンコウヲ/プ'ッシュシマシタ
```

`'`はそのモーラの後でピッチが下がること (アクセント核) を表します。`/`はアクセント句の境界です。句の中に`'`がなければ平板型です。

英単語は辞書でカタカナに置き換えてから読みます。辞書には8,834語の単語と、thank youのように単語ごとに読むと不自然になる64個のフレーズが入っています。12kVのkVのように数字の直後にある単位は、辞書がなくても単位として読みます。辞書にない語やフレーズは`reader.add_word("review", "レビュー")`で追加できます。

### 声を追加する

1人の声の録音が10〜30秒あれば、その声を追加できます。リポジトリをcloneして次のコマンドを実行します。

```sh
uv run chibi-tts add-voice --voice me --reference me.wav --base base/ --work work/me \
    --yomi chibi-yomi-base --yomi-words words.tsv
```

chibi-ttsの教師モデルであるIrodori-TTSが録音の声で700文を読み上げ、その音声でモデルをfine-tuningします。Irodori-TTSを動かすために[speech.cpp](https://github.com/nyosegawa/speech.cpp)か[Modal](https://modal.com)のどちらかが必要です。Modalでは約18分、約1.2ドルでした。

GPUのないコンピュータでも追加できます。`--teacher irodori-cpu`を付けると、Irodori-TTSをCPUだけで動かす[irodori-cpu](https://github.com/nyosegawa/irodori-cpu)が700文を読み上げます。モデルのダウンロードもvoice fileの作成もirodori-cpuが行うので、speech.cppは要りません。

```sh
uv run chibi-tts add-voice --voice me --reference me.wav --base base/ --work work/me \
    --yomi chibi-yomi-base --yomi-words words.tsv --teacher irodori-cpu
```

`--teacher-precision int8`を付けると、AVX512_VNNIのあるCPUでは読み上げが約2.7倍速くなります。4 vCPUのAMD EPYCで試すと、fine-tuningの1,000ステップは約2時間、メモリは最大4.86 GiBでした。

できたモデルはchibi-runtimeの変換スクリプトでブラウザ用のファイルに変換できます。利用の許諾を得た声だけを使ってください。

## Open JTalkから続く読みとアクセントの処理

小さいTTSそのものは英語ではたくさん公開されています。[Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)や[Kitten TTS](https://github.com/KittenML/KittenTTS)や[tiny-voca](https://github.com/n4ze3m/tiny-voca)がそうです。どれも文字から発音を決める処理 (G2P) を辞書と規則に任せて、モデルは音素から音声を合成することだけを担当します。

日本語で同じことをするとG2Pのほうが重くなります。漢字の読みは文脈で変わりますし、アクセントまで決めないと箸と橋を言い分けられません。そのため形態素解析と大きな辞書が要ります。

日本語のTTSでこの処理を長く担ってきたのが[Open JTalk](https://open-jtalk.sourceforge.net/)です。いまの日本語TTSの多くは、その流れをくむライブラリで読みとアクセントを決めています。

| 名前 | 内容 |
|---|---|
| [Open JTalk](https://open-jtalk.sourceforge.net/) | 名古屋工業大学で開発された日本語TTS。形態素解析と辞書とアクセントの規則で読みを決めるテキスト解析部を持つ。最初の1.00は2009年12月、最新の1.11は2018年12月 |
| [pyopenjtalk](https://github.com/r9y9/pyopenjtalk) | Open JTalkのPythonラッパー。2018年に公開され、テキスト解析部がニューラルTTSのG2Pとして広く使われている |
| [pyopenjtalk-plus](https://github.com/tsukumijima/pyopenjtalk-plus) | 2024年に始まった、VOICEVOXなどのフォークで行われた改良を1つにまとめた派生版。辞書と、読みやアクセントを直す後処理が大きく改良されている |
| [Haqumei](https://github.com/o24s/haqumei) | 2025年に始まった、pyopenjtalk-plusのRustによる再実装。速く、WebAssemblyにもできる |

chibi-ttsも最初は、Rustで書かれていてWebAssemblyにしやすいHaqumeiをブラウザで動かしていました。1文の変換は1ミリ秒もかかりません。困ったのは大きさです。辞書が約104 MBあり、圧縮しても約14 MBでした。3 MBの音声モデルのためにその何倍もの辞書を配ることになります。

そこで読みとアクセントを決める部分も小さなモデルにしました。これがchibi-yomiです。学習にはHaqumeiが付けた読みとアクセントを使っているので、Open JTalkから積み上げられてきた辞書と規則の知識を小さなモデルに蒸留したものと言えます。

Open JTalkの系統のほかにも、さいきん公開されたものが2つあります。

| 名前 | 内容 |
|---|---|
| [Mecari](https://github.com/google/mecari) | 工藤拓さんとGleb Mazovetskiyさんによる、読みとアクセントを推定するライブラリ。辞書を内蔵して約25 MB。ブラウザで動く[デモ](https://google.github.io/mecari/)がある |
| [UniG2P](https://github.com/yh2237/unig2p) | 辞書を使わない16言語のG2Pモデル。8,890万パラメータで92 MB。日本語はMecariの出力から蒸留している |

Mecariは辞書を内蔵したまま約25 MBで、とても軽いです。chibi-yomiは日本語だけに絞ったぶんさらに小さく、6.8 MBです。精度はまだ同じ条件で比較していません。

## しくみ

![文からchibi-yomiを通って24 kHzの音声になるまで](/img/chibi-tts-and-chibi-yomi/tts-architecture.png)

テキストは次の順に音声になります。

1. chibi-yomiがテキストを、アクセント核とアクセント句の境界が入ったカタカナに変換します
2. そこから音素列と、音素ごとのピッチの高低 (0〜3の4段階) を作ります
3. chibi-ttsが音素ごとの継続長と、フレームごとのピッチとエネルギーを予測します
4. source-filter型のボコーダーが、そのピッチのパルス列とノイズをフィルターに通して波形にします

chibi-yomiは文字単位のTransformerエンコーダーにヘッドを2つ載せた形です。読みのヘッドはCTCでカタカナを出力します。アクセントのヘッドはモーラごとに「この後でピッチが下がるか」「アクセント句の境界があるか」を予測します。

chibi-ttsの構造は英語の小さなTTSであるtiny-vocaをもとにしています。日本語のために変えたのは入力です。英語のストレスアクセントの代わりにピッチの高低を入力に加え、「です」の「す」のような母音の無声化も扱えるようにしました。波形生成にニューラルボコーダーを使わないので450万パラメータに収まっています。

どちらも自己回帰モデルではありません。chibi-ttsは音素ごとに継続長を決めてから音声にするので、読み飛ばしも、テキストにない言葉の挿入も起きません。同じ文と同じseedなら毎回同じ音声になります。

### 学習データ

| モデル | データ | 学習 |
|---|---|---|
| chibi-yomi | 日本語版Wikipediaの約3,100万文で事前学習し、LLMが書いた文と読みでfine-tuning | H100 1台で約2.6時間と約9分 |
| chibi-tts | [Irodori-TTS v4.1-Small](https://huggingface.co/Aratako/Irodori-TTS-v4.1-Small)が2つの声で読んだ16,144本の音声 | L40S 1台で11万ステップ。最初の10万ステップが約3.8時間 |

chibi-yomiはWikipediaの文にHaqumeiが付けた読みとアクセントで漢字の読みを学習します。そのあと数字や英単語や話し言葉のようにHaqumeiが苦手な文をLLMが書いた読みで補います。略語や短い英単語は何度も見ないと読めるようにならなかったので、英単語を含む文は2回ずつ学習させています。アクセントはHaqumeiのものから学びます。

chibi-ttsは教師モデルのIrodori-TTSの合成音声から学習します。読ませる文はこのプロジェクトのためにLLMに書き下ろしてもらったもので、CC0で公開しています。2つの声はIrodori-TTSのVoice Designでテキストの説明から作りました。実在の人の声は使っていません。合成した音声は音素認識モデルにかけて、テキストどおりに発話できているものだけを学習に使いました。

## 精度と速度

### 読みとアクセント

chibi-yomiを辞書と規則で動くHaqumeiと比較しました。

| 評価データ | chibi-yomi | Haqumei 0.12.4 |
|---|---:|---:|
| 文の読み、JSUT (1,000文) | 83.5% | 85.3% |
| アクセント型、JSUTの句 | 85.6% | 85.7% |
| 漢字の読み、[JKYB](https://github.com/Parakeet-Inc/Joyo-Kanji-Yomi-Benchmark-Parakeet-Edition) (13,536文) | 97.4% | 99.3% |
| 数字 (335文) | 85.4% | 57.0% |
| 英単語 (316文) | 83.5% | 57.3% |

![chibi-yomiとHaqumeiの正解率](/img/chibi-tts-and-chibi-yomi/yomi-benchmarks.png)

一般的な文章の読みはHaqumeiに少し届きません。アクセントはほぼ同じで、数字と英単語は上回っています。6.8 MBのモデルが104 MBの辞書の代わりになっています。

ただし数字と英単語の評価データは、fine-tuningに使った合成データのうち学習に使わなかった文です。正解はLLMが書いた読みなので、同じLLMの読みから学んだchibi-yomiに有利な評価になっています。この2行は割り引いて見てください。英単語は読み方が1つに決まらないことがあるので、実際に使われている読みをLLMに挙げてもらい、どれかに合えば正解にしています。JSUTは人が付けた読みとアクセント ([jsut-label](https://github.com/sarulab-speech/jsut-label)) が正解で、JKYBは漢字ごとに許容される読みが正解です。

### 発音の正確さ

chibi-ttsは音素認識モデル ([japanese-hubert-base-phoneme-ctc-v4](https://huggingface.co/prj-beatrice/japanese-hubert-base-phoneme-ctc-v4)) で評価しました。学習に使っていない191文をchibi-ttsと教師モデルのIrodori-TTSの両方に読ませます。テキストを与えずに認識した音素をchibi-yomiの読みと比較して、音素誤り率を出します。

| 音素誤り率 | yamato | mio |
|---|---:|---:|
| chibi-tts | 0.43% | 0.73% |
| 教師モデル (Irodori-TTS v4.1-Small) | 0.67% | 1.29% |

![chibi-ttsと教師モデルの音素誤り率](/img/chibi-tts-and-chibi-yomi/tts-benchmarks.png)

chibi-ttsのほうが教師モデルより低くなっていますが、教師モデルより上手に話すという意味ではありません。chibi-ttsは渡された読みをそのまま音声にします。教師モデルは文を自分で読むので、読みの判断が違った分も誤りに数えられます。この表から言えるのは、450万パラメータでも渡された音素をほぼ取りこぼさずに発音できているということです。

声の自然さはこの指標では計測できません。ここは実際に聞いて確かめてみてください。

### ブラウザでの速度と大きさ

| | chibi-yomi | chibi-tts |
|---|---|---|
| 速度 | 1文あたり10.1ミリ秒 | RTFx 57.1 (yamato)、60.9 (mio) |
| 速度 (relaxed SIMDなし) | 1文あたり14.2ミリ秒 | RTFx 40.9 (yamato)、43.3 (mio) |
| WebAssemblyのメモリ | 10.7 MB | 10.3 MB |
| モデルのファイル (int4) | 6.8 MB | 3.1 MB |
| WebAssemblyのモジュール | 210 KB | 160 KB |

Apple M5のChromeを1スレッドで動かした値です。chibi-ttsのRTFxにはchibi-yomiが読みを決める時間も入っています。RTFx 57なら、5秒の音声を0.1秒弱で作れます。

GPUのないVMでも計測しました。Museのエージェントが使うVM (AMD EPYC 9D25、4 vCPU) でNode.js 24から1スレッドで動かすと、RTFx 10.8〜11.0 (yamato)、11.4〜11.6 (mio) でした。Apple M5のChromeの5分の1ほどですが、それでも10秒の音声を1秒弱で作れます。

重みはint4にしてあり、float32で18.2 MBあるchibi-ttsのファイルが3.1 MBになっています。実行中も重みをfloat32に戻さずに計算するのでメモリも小さく済みます。

## できないこと

- 出せるのは落ち着いた読み上げの声だけです。感情表現や、数秒の録音から声を再現するゼロショットの音声クローンはできません。それが必要なときのためにirodori-cpuを作っています (次の章)
- 教師モデルの合成音声から学習しているので、それより自然にはなりません
- 一般的な文章の漢字の読みは辞書を使うHaqumeiに少し届きません
- 「1/4」のような分数は読めません。分母を先に読む必要があり、文字の順に読みを出力するCTCに合わないためです
- スマートフォンでの速度はまだ計測していません

## 表現力が要るときはirodori-cpu

chibi-ttsは小ささを優先したので、感情を込めた声や、録音からその場で声を再現することはあきらめています。そちらはさいきん作っている[irodori-cpu](https://github.com/nyosegawa/irodori-cpu)が担当します。chibi-ttsの教師モデルでもあるIrodori-TTSを、GPUのないコンピュータで動かすためのランタイムです。

| | chibi-tts | irodori-cpu (v5-Small-MF) |
|---|---|---|
| 動く場所 | ブラウザ (WebAssembly) | LinuxとMacのCPU |
| モデルのファイル | 3.1 MB (chibi-yomiは6.8 MB) | 1.65 GB |
| MuseのVMでの速度 | RTFx 約11 (1スレッド) | RTFx 約3.4 (2スレッド) |
| メモリ | 約21 MB (chibi-yomiを含む) | 0.9 GiB |
| 声 | 2つ。追加には学習が要る | 数秒から数十秒の録音からその場で再現する |
| 話し方の指定 | できない | タグと指示でできる |

速度はどちらもAMD EPYC 9D25のVMでの値です。irodori-cpuの値は、READMEに載せている0.1.8での計測です。メモリは、chibi-ttsがWebAssemblyのメモリ、irodori-cpuがプロセス全体のピークです。

インストールはコマンド1つで、PythonもCUDAも要りません。

```sh
curl -fsSL https://raw.githubusercontent.com/nyosegawa/irodori-cpu/main/install.sh | sh
irodori-cpu voice me.wav me.voice.gguf
irodori-cpu say irodori-tts-v5-mf --voice me.voice.gguf --text "[笑い]明日の東京は晴れです。" -o out.wav
```

ブラウザで動かすにはモデルが大きすぎますが、サーバーのCPUや手元のパソコンならリアルタイムより十分速く動きます。Museのような、GPUのないVMを持つエージェントの中でも使えます。

chibi-ttsに声を追加するときにも、このirodori-cpuで教師モデルを動かせます。小さいモデルで足りるところはchibi-tts、表現力が要るところはirodori-cpu、という使い分けです。

## 作っていて分かったこと

- LLMが付けたアクセントは平板型に偏ります。LLMが平板型にした句は39.6%で、人が付けたラベルでは31.8%でした。読みはLLMから学びアクセントはHaqumeiから学ぶ形に分けると、聞き比べの結果も良くなりました
- 合成音声のフィルタリングにはASRより音素認識モデルが向いています。ASRは文として自然な書き起こしを出すので、教師モデルが「今日」をコンニチと読んでも見逃します
- 指標が良くなっても耳で聞くと悪くなることがあります。教師モデルの音声に合わせてアクセントのラベルを付け直すと数値は上がりましたが、文末に違和感が出たのでやめました

## まとめ

- chibi-ttsとchibi-yomiは合わせて約10 MBで、ブラウザの中だけで日本語を読み上げます。Apple M5のChromeでの速度はRTFx 57〜61です
- 読みとアクセントは辞書の代わりに1,030万パラメータのモデルが決めます。一般的な文章ではHaqumeiにほぼ並び、数字と英単語では上回りました
- 声は2つで、10〜30秒の録音から追加できます。GPUのないコンピュータでも追加できます。感情表現や音声クローンが要るときはirodori-cpuを使います

次回は同じくブラウザで動く音声認識モデルのchibi-asrについて書きます。

## Appendix: かんたんなTTSの歴史

chibi-ttsとchibi-yomiは、ある意味でOpen JTalkの後継です。そう言える理由を、TTSの歴史をざっと振り返りながら書いておきます。

| 時期 | 方式 | 代表的なもの | 特徴 |
|---|---|---|---|
| 1980年代 | フォルマント合成 | [Klattのシンセサイザー](https://doi.org/10.1121/1.383940) | 声の共鳴を規則で作る。軽いが機械的な声になる |
| 1990年代 | 波形接続 | [単位選択型の音声合成](https://doi.org/10.1109/ICASSP.1996.541110) | 録音を細かく切ってつなぐ。自然だが大量の録音が要る |
| 2000年代 | HMM音声合成 | HTS、Open JTalk | HMMがスペクトルとF0を予測し、フィルターで波形にする。小さいがこもった声になる |
| 2016年〜 | ニューラルTTS (自己回帰) | [WaveNet](https://arxiv.org/abs/1609.03499)、[Tacotron](https://arxiv.org/abs/1703.10135)、[Tacotron 2](https://arxiv.org/abs/1712.05884) | 波形やスペクトログラムをニューラルネットで作る。人に近い自然さだが遅い |
| 2019年〜 | ニューラルTTS (非自己回帰) | [FastSpeech](https://arxiv.org/abs/1905.09263)、[FastSpeech 2](https://arxiv.org/abs/2006.04558)、[HiFi-GAN](https://arxiv.org/abs/2010.05646)、[VITS](https://arxiv.org/abs/2106.06103) | 音素ごとの長さを先に決めて一度に作る。速い |
| 2023年〜 | 大規模な生成モデル | [VALL-E](https://arxiv.org/abs/2301.02111)、[StyleTTS 2](https://arxiv.org/abs/2306.07691)、Irodori-TTS | 数秒の録音から声をまねる。大きく、GPUが要る |
| 2025年〜 | 小さいモデルへの蒸留 | Kokoro-82M、tiny-voca | 大きなTTSの合成音声から小さいモデルを学習する。CPUやブラウザで動く |

HTSは名古屋工業大学のグループが2002年に公開したHMM音声合成のツールキットです。Open JTalkはそのHTSで作られた日本語のTTSです。Open JTalkはテキストを2段階で音声にします。まずテキスト解析部が形態素解析と辞書とアクセントの規則で読みとアクセントを決めます。次にHMMがメルケプストラムとF0を予測し、パルス列かホワイトノイズをMLSAフィルターに通して波形にします。

2016年からのニューラルTTSで、後段は使われなくなりました。ところがテキスト解析部はpyopenjtalkとして残り、ESPnetやVOICEVOXをはじめ多くの日本語ニューラルTTSのG2Pとして使われ続けています。日本語の読みとアクセントは、ニューラルネットに任せきるにはむずかしかったのです。

chibi-ttsとchibi-yomiを並べてみると、構成はOpen JTalkとよく似ています。

| | Open JTalk | chibi-yomiとchibi-tts |
|---|---|---|
| 読みとアクセント | 形態素解析と辞書と規則 | 文字を読むTransformer |
| 音響特徴量の予測 | HMMがメルケプストラムとF0を予測する | Transformerがケプストラムとピッチを予測する |
| 波形の生成 | パルス列かホワイトノイズをMLSAフィルターに通す | パルス列とノイズをそれぞれフィルターに通して加算する |
| 学習データ | 人の録音 | 教師モデルの合成音声 |

読みを決める部分と音声を合成する部分に分かれ、音声はパルス列とノイズをフィルターに通して作ります。違うのは、それぞれの中身がHMMと規則からTransformerに置き換わったことと、学習データが教師モデルの合成音声になったことです。20年前の軽い構成を、いまの学習方法で作り直したものと言えます。

## References

- chibiシリーズ
    - [simulacra-inc/chibi-tts](https://github.com/simulacra-inc/chibi-tts)
    - [simulacra-inc/chibi-yomi](https://github.com/simulacra-inc/chibi-yomi)
    - [simulacra-inc/chibi-runtime](https://github.com/simulacra-inc/chibi-runtime)
- もとにしたもの、学習に使ったもの
    - [tiny-voca](https://github.com/n4ze3m/tiny-voca): chibi-ttsのコードの出発点
    - [Irodori-TTS v4.1-Small](https://huggingface.co/Aratako/Irodori-TTS-v4.1-Small): 教師モデル
    - [irodori-cpu](https://github.com/nyosegawa/irodori-cpu): CPUだけでIrodori-TTSを動かすランタイム。声を追加するときに教師モデルを動かすのにも使える
    - [Irodori-TTS v5-Small-MF](https://huggingface.co/Aratako/Irodori-TTS-v5-Small-MF): irodori-cpuが動かすモデル
    - [Haqumei](https://github.com/o24s/haqumei): 学習データの読みとアクセント、評価の比較対象
    - [japanese-hubert-base-phoneme-ctc-v4](https://huggingface.co/prj-beatrice/japanese-hubert-base-phoneme-ctc-v4): 音声の検査と評価
    - [日本語版Wikipedia (wikimedia/wikipedia)](https://huggingface.co/datasets/wikimedia/wikipedia)
- 読みとアクセントの処理
    - [Open JTalk](https://open-jtalk.sourceforge.net/)
    - [pyopenjtalk](https://github.com/r9y9/pyopenjtalk)
    - [pyopenjtalk-plus](https://github.com/tsukumijima/pyopenjtalk-plus)
    - [jpreprocess](https://github.com/jpreprocess/jpreprocess)
    - [Mecari](https://github.com/google/mecari)
    - [UniG2P](https://github.com/yh2237/unig2p)
    - [HTS](https://hts.sp.nitech.ac.jp/)、[hts_engine API](https://hts-engine.sourceforge.net)
- 評価データ
    - [jsut-label](https://github.com/sarulab-speech/jsut-label)
    - [JKYB-Parakeet (常用漢字読みベンチマーク Parakeet Edition)](https://github.com/Parakeet-Inc/Joyo-Kanji-Yomi-Benchmark-Parakeet-Edition)
- Paper
    - [WaveNet: A Generative Model for Raw Audio (van den Oord et al., 2016)](https://arxiv.org/abs/1609.03499)
    - [Tacotron: Towards End-to-End Speech Synthesis (Wang et al., 2017)](https://arxiv.org/abs/1703.10135)
    - [Natural TTS Synthesis by Conditioning WaveNet on Mel Spectrogram Predictions (Shen et al., 2017)](https://arxiv.org/abs/1712.05884)
    - [FastSpeech: Fast, Robust and Controllable Text to Speech (Ren et al., 2019)](https://arxiv.org/abs/1905.09263)
    - [FastSpeech 2: Fast and High-Quality End-to-End Text to Speech (Ren et al., 2020)](https://arxiv.org/abs/2006.04558)
    - [HiFi-GAN: Generative Adversarial Networks for Efficient and High Fidelity Speech Synthesis (Kong et al., 2020)](https://arxiv.org/abs/2010.05646)
    - [Conditional Variational Autoencoder with Adversarial Learning for End-to-End Text-to-Speech (Kim et al., 2021)](https://arxiv.org/abs/2106.06103)
    - [Neural Codec Language Models are Zero-Shot Text to Speech Synthesizers (Wang et al., 2023)](https://arxiv.org/abs/2301.02111)
    - [StyleTTS 2 (Li et al., 2023)](https://arxiv.org/abs/2306.07691)
- 小さいTTS
    - [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)
    - [Kitten TTS](https://github.com/KittenML/KittenTTS)
