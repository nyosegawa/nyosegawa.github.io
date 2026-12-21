---
title: "Webアプリにすぐ組み込める小さな音声認識モデルを作りました！"
og_title: "Webアプリにすぐ組み込める\\n小さな音声認識モデルを\\n作りました！"
description: "ブラウザの中だけで動く2,770万パラメータ、30 MBの日本語の音声認識モデルchibi-asrを公開しました。使い方、しくみ、精度と速度、できないことをまとめます。"
date: 2026-12-21
tags: [ASR, 音声認識, Conformer, CTC, WebAssembly, chibi]
author: 逆瀬川ちゃん
---

こんにちは！[株式会社Simulacra](https://simulacra.jp)の逆瀬川ちゃん ([@gyakuse](https://x.com/gyakuse)) です！

この記事はSimulacraで公開していくchibiシリーズの2本目です。前回は声を出す側の<a href="/posts/chibi-tts-and-chibi-yomi/" target="_blank" rel="noopener noreferrer">chibi-ttsとchibi-yomi</a>について書きました。

今日は声を聞く側、Webアプリにすぐ組み込める小さな日本語の音声認識モデルchibi-asrを作ったので、使い方やしくみをまとめていきたいと思います。

<!--more-->

## 試してみる

まずは話しかけてみてください。「マイクで話す」を押すと、このページの中でchibi-asrが動いて、話した言葉を文字にします。

<link rel="stylesheet" href="/img/chibi-tts-and-chibi-yomi/demo.css?v=2">
<link rel="stylesheet" href="/img/chibi-asr/demo.css?v=1">
<div id="chibi-demo" class="chibi-demo"><p>このデモはJavaScriptで動きます。</p></div>
<script type="module" src="/img/chibi-asr/demo.mjs?v=4"></script>

話している間は途中のテキストが薄い色で出て、言葉が途切れるたびにそこまでの発話が確定したテキストに変わります。「止める」を押すと読みも表示します。マイクを使いたくないときは「サンプルの音声で試す」を押すと、chibi-ttsで合成した音声を認識します。

最初の1回だけ30 MBのモデルをダウンロードします。音声はどこにも送りません。このデモはnpmの[chibi-runtime](https://www.npmjs.com/package/chibi-runtime)をそのまま読み込んでいて、同じことを自分のページでするためのコードは「使ってみる」に書きました。

## 背景

前回のchibi-ttsと同じく、chibi-asrも[animyu (アニミュ)](https://animyu.app/) のデモで使いたくて作りました。アニミュはAIパートナーとチャットや通話で話しながら、予定の管理や調べものを任せられるアプリです（いま事前登録期間中なので、よかったら登録してもらえるとうれしいです！）。

デモの通話で「この端末で」を選ぶと、音声認識と会話と音声合成のすべてがブラウザの中で動きます。話しかけた言葉を文字にして画面に出し、会話のモデルに渡しているのがchibi-asrで、返事を読み上げているのが前回のchibi-ttsです。

<div><a class="link-card" href="https://animyu.app/demo/" target="_blank" rel="noopener noreferrer"><span class="link-card-text"><span class="link-card-title"><strong>アニミュのデモ</strong></span><span class="link-card-desc">キャラクターと声で話せます。「この端末で」を選ぶと、chibi-asrが言葉を聞き取ります。</span><span class="link-card-site"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm5.9 7.25h-2.42a12.6 12.6 0 0 0-.9-4.36 6.52 6.52 0 0 1 3.32 4.36ZM8 1.6c.5.6 1.7 2.4 1.97 5.65H6.03C6.3 4 7.5 2.2 8 1.6ZM1.5 8.75h2.42c.08 1.6.4 3.1.9 4.36A6.52 6.52 0 0 1 1.5 8.75Zm2.42-1.5H1.5a6.52 6.52 0 0 1 3.32-4.36c-.5 1.26-.82 2.76-.9 4.36ZM8 14.4c-.5-.6-1.7-2.4-1.97-5.65h3.94C9.7 12 8.5 13.8 8 14.4Zm2.58-1.29c.5-1.26.82-2.76.9-4.36h2.42a6.52 6.52 0 0 1-3.32 4.36Z"/></svg>animyu.app</span></span><span class="link-card-thumb"><img src="https://animyu.app/front/card.jpg" alt="" loading="lazy"></span></a></div>

通話している間は音声認識がずっと動きます。サーバーのGPUで動かすと通話の長さだけ費用がかかるので、端末の中で動かせるとうれしいわけです。そのためには、ダウンロードが小さく、GPUがなくても会話に間に合う速度で認識できる必要がありました。

2026年3月に公開した[ひらがなASR](/posts/hiragana-asr/)は、ひらがなをCTCで出力するモデルでした。CTCは音声のフレームごとに文字を出力するので、音声にない文を作り出すことがありません。この性質は気に入っていたのですが、3.15億パラメータあってブラウザには大きすぎました。chibi-asrはその考え方を引き継いで、大きさを10分の1以下にし、読みだけでなく漢字かな交じりのテキストまで出力するようにしたものです。

## 作ったもの

<https://github.com/simulacra-inc/chibi-asr>

chibi-asrは16 kHzの音声を認識して、表示テキスト (漢字かな交じり文) と読み (カタカナ) を出力するモデルです。WebAssemblyとしてブラウザの中で動きます。音声はサーバーに送りません。

| 項目 | 値 |
|---|---|
| パラメータ数 | 2,770万 |
| ブラウザ用のファイル | 30.0 MB (int8)、18.0 MB (int4) |
| 文字誤り率 (asr-ja-bench v1.1) | 12.1% |
| ブラウザでの速度 | RTFx 29.7 |
| WebAssemblyのメモリ | 61.3 MB |

速度はApple M5のChromeを1スレッドで動かして計測した値です。RTFxは音声の長さを認識にかかった時間で割った値で、大きいほど速いことを表します。

- 話している間は0.64秒ごとに途中のテキストを出力します。話し終えたら発話全体を読み直して確定します
- 表示テキストと一緒に読みをカタカナで返します
- 事前学習モデルを使わずに一から学習しています。学習のコードも同じリポジトリにあります
- コードも重みもApache-2.0です

精度を先に書いておくと、15億パラメータのWhisper large-v3は同じベンチマークで7.0%なので、大きいモデルには届いていません。同じ2,000万パラメータ台のモデルの中では2番目です。

コードとモデルはこちらです。

| | GitHub | Hugging Face |
|---|---|---|
| chibi-asr | [simulacra-inc/chibi-asr](https://github.com/simulacra-inc/chibi-asr) | [simulacra-inc/chibi-asr](https://huggingface.co/simulacra-inc/chibi-asr) |
| chibi-runtime (ブラウザ用のランタイム) | [simulacra-inc/chibi-runtime](https://github.com/simulacra-inc/chibi-runtime) | |

## 使ってみる

### Webページに組み込む

自分のページで使うときはnpmの[chibi-runtime](https://www.npmjs.com/package/chibi-runtime)をインストールします。

<https://github.com/simulacra-inc/chibi-runtime>

```sh
npm install chibi-runtime
```

話し終えた発話を認識するには`recognize`を使います。

```js
import { load } from "chibi-runtime/asr";

const recognizer = await load("chibi-asr");                  // int8。"chibi-asr:int4" で小さいほう
const result = JSON.parse(recognizer.recognize(samples));    // samples: 16 kHzのInt16Array
console.log(result.sel, result.kana);                        // 表示テキストと読み
```

マイクの音声を認識するときは`listen`を使います。音声を届いた順に渡すと、話している途中のテキストを返します。言葉が0.6秒途切れるとそこで発話を区切り、その発話の確定したテキストを返します。

```js
const listener = recognizer.listen();

// マイクから音声が届くたびに呼びます。samplesは16 kHzのInt16Arrayで、長さは自由です
const { utterances, partial } = JSON.parse(listener.push(samples));
for (const u of utterances) console.log(u.text, u.kana);     // ここまでに確定した発話の表示テキストと読み
console.log(partial);                                        // 話している途中の発話のテキスト

// 録音を止めたら呼びます。話している途中だった発話がここで確定します
const rest = JSON.parse(listener.finish()).utterances;
```

発話を区切るのに別のモデルは使いません。音量で判定しています。

`load`はモデルのファイルをHugging Faceからダウンロードしてブラウザのキャッシュに保存します。2回目からはダウンロードが発生しません。ページが固まらないようにWeb Workerの中で動かすのがおすすめです。

### Pythonから使う

Pythonではパッケージをインストールして重みをダウンロードします。CPUで動きます。

```sh
pip install git+https://github.com/simulacra-inc/chibi-asr
hf download simulacra-inc/chibi-asr model.safetensors config.json --local-dir chibi-asr
```

```python
import chibi_asr

rec = chibi_asr.load("chibi-asr")
r = rec.recognize(samples)          # 16 kHzのfloatのサンプル (-1〜1)
print(r.text)                       # 表示テキスト
print(r.kana)                       # 読み。ポーズは _、文末が上がるときは ？
print(rec.stream(samples).ctc)      # 話している間に出す表示テキスト
```

`recognize`は音声の前後に0.5秒ずつ無音を追加してから認識します。発話の部分だけを切り出した音声では、無音がないと何も出力しないことがあるためです。

## しくみ

![16 kHzの音声がchibi-asrを通って読みと表示テキストになるまで](/img/chibi-asr/architecture.png)

音声は次の順にテキストになります。

1. 16 kHzの音声を、10ミリ秒ごとの80次元のlog-melスペクトログラムにします
2. 畳み込み2層で40ミリ秒ごとのフレームにします
3. 12層の[Conformer](https://arxiv.org/abs/2005.08100)エンコーダーに通します
4. エンコーダーの出力から、読みのCTC、表示テキストのCTC、6層のattention decoderの3つが出力を作ります

表示テキストの語彙は文字単位で4,646種類です。

### 話している間はCTC、話し終えたらリスコアリング

通話では、話している最中に途中のテキストがほしい場面と、話し終えてから正確なテキストがほしい場面の両方があります。chibi-asrは同じ重みで両方に対応します。学習のときにバッチの半分でattentionにチャンクのマスクをかけておき、使うときにマスクを切り替える方法です ([U2](https://arxiv.org/abs/2012.05481)と同じ考え方です)。

話している間は0.64秒ごとに表示テキストのCTCで出力します。CTCはフレームごとに文字を出力するだけなので速く動きます。

話し終えたら、発話全体をもう一度読んで次の手順で確定します。

1. デコーダーのビームサーチ (幅4) で候補を作ります
2. 表示テキストのCTCのgreedyの結果と、prefix beam searchの上位8個も候補に追加します
3. 候補ごとに「デコーダーの対数尤度 + 0.7 × CTCの対数確率 − 0.5 × 文字数」を計算して、いちばん高いものを選びます

デコーダーの出力をそのまま使わないのはハルシネーションが起きるからです。学習の途中のモデルでデコーダーだけの出力を評価すると、同じ語を繰り返し続けたり、学習データにあった『吾輩は猫である』の文をそのまま書き出したりしました。CTCは音声にない文に高い確率を付けないので、CTCのスコアと合わせて選ぶとこうした出力はほぼ選ばれなくなります。

### text injection

漢字の選び方は音声と書き起こしのペアだけでなく、音声とペアになっていないテキストからも学習しています。text injectionという方法で、[JOIST](https://arxiv.org/abs/2210.07353)にならいました。

- 学習のときだけ使う読みの入力層を用意します。読みを1文字あたり2〜4フレームに引き延ばして埋め込みます
- その出力をエンコーダーの上の4層に入力します。そこから先のCTCとデコーダーは音声のときと共有します
- テキストは日本語版Wikipediaの1,225万文で、読みは[Haqumei](https://github.com/o24s/haqumei)で付けます

text injectionを入れる前は、読みを漢字かな交じり文に変換する別のモデルをASRの後ろに置く形がいちばん高精度でした。ただしモデルが2つになり、合わせて5,400万パラメータになります。いまのchibi-asrは1つのモデルで、その半分の大きさです。読みの入力層は学習のときだけ使うので、公開する重みには入っていません。

### 学習データ

| データ | 使い方 |
|---|---|
| [ReazonSpeech v2](https://huggingface.co/datasets/reazon-research/reazonspeech) (約35,000時間) | 学習の音声。著作権法30条の4の範囲で使用し、再配布しない |
| [Whisper large-v3によるReazonSpeechの書き起こし](https://huggingface.co/datasets/japanese-asr/whisper_transcriptions.reazonspeech.all) | ReazonSpeechの字幕を選別するためだけに使う。正解には使わない |
| [Common Voice 17](https://commonvoice.mozilla.org/) 日本語 | 学習の音声。バッチの10% |
| 日本語版Wikipedia ([wikimedia/wikipedia](https://huggingface.co/datasets/wikimedia/wikipedia)) | text injection。1,225万文 |

学習はModalのH100 4台で40,000ステップです。

ReazonSpeechはテレビの音声と字幕のペアで、字幕は話した言葉そのままではありません。そこで同じ音声をWhisper large-v3で書き起こしたデータと字幕を比較し、食い違いが15%以下の字幕 (23,272時間) を選別して最後の10,000ステップに使いました。すべての字幕を使った場合より文字誤り率が0.3〜0.4ポイント良くなりました。

## 精度と速度

### 文字誤り率

評価には[asr-ja-bench](https://huggingface.co/datasets/third-intelligence/asr-ja-bench) v1.1を使いました。JSUT、JVNV、TEDxJP-10K、FLEURS、SpeechBSDの5つを合わせた18,318発話、23.4時間のベンチマークです。採点は[Haas-ja-v1.0のモデルカード](https://huggingface.co/third-intelligence/Haas-ja-v1.0)と同じ方法で、[jacer](https://github.com/third-intelligence/jacer) 1.2を使っています。平均は5つのセットを時間で重み付けした値です。

![asr-ja-bench v1.1での文字誤り率をモデルの大きさの順に並べたグラフ](/img/chibi-asr/benchmarks-accuracy.png)

同じ大きさのモデルと、大きいモデル2つを並べるとこうなります。比較したすべてのモデルの表はAppendixに置きました。

<style>table:has(td[style*="text-align:right"]) :is(td, th) { white-space: nowrap; }</style>

| モデル | パラメータ | 平均 | JSUT | JVNV | TEDxJP-10K | FLEURS | SpeechBSD |
|---|---:|---:|---:|---:|---:|---:|---:|
| [whisper-ja-22M](https://huggingface.co/efwkjn/whisper-ja-22M) | 21.8M | 15.5% | 13.7% | 8.3% | 19.3% | 18.4% | 14.8% |
| [moonshine-streaming-tiny-ja](https://huggingface.co/moonshine-ai/moonshine-streaming-tiny-ja) | 27.0M | 10.8% | 9.1% | 11.5% | 12.7% | 10.5% | 8.5% |
| [moonshine-tiny-ja](https://huggingface.co/moonshine-ai/moonshine-tiny-ja) | 27.1M | 15.5% | 10.5% | 14.9% | 22.1% | 12.7% | 11.0% |
| chibi-asr | 27.7M | 12.1% | 10.0% | 9.5% | 16.8% | 9.3% | 8.8% |
| [reazonspeech-k2-v2](https://huggingface.co/reazon-research/reazonspeech-k2-v2) | 159M | 7.4% | 6.3% | 8.2% | 8.7% | 7.2% | 5.4% |
| [whisper-large-v3](https://huggingface.co/openai/whisper-large-v3) | 1.55B | 7.0% | 6.9% | 5.8% | 8.9% | 5.1% | 5.1% |

2,000万パラメータ台の4つの中でいちばん良いのはmoonshine-streaming-tiny-jaの10.8%で、chibi-asrは12.1%で2番目です（かなしいけれど現実と向き合うのはだいじ）。moonshine-tiny-jaとwhisper-ja-22M (どちらも15.5%) は上回っています。

moonshine-streaming-tiny-jaと並べると、chibi-asrが勝っているのはJVNV (感情を込めた声) とFLEURS (Wikipediaの文の読み上げ) です。負けているのはJSUT、TEDxJP-10K、SpeechBSDで、とくにTEDxJP-10Kは16.8%と12.7%で4ポイントの差があります。講演の音声は言いよどみがあり、話す速度もばらばらで、専門用語も多いです。ここがchibi-asrのいちばん弱いところです。

Whisper large-v3 (7.0%) やreazonspeech-k2-v2 (7.4%) とは5ポイントほどの差があります。パラメータ数はそれぞれの56分の1と約6分の1です。字幕のように正確さが要る用途では大きいモデルを使うべきです。会話の相手が意図を取れればよい場面なら、30 MBでこの精度は使えると考えています。

### ブラウザでの速度と大きさ

| 項目 | 値 |
|---|---|
| 速度 | RTFx 29.7 |
| 速度 (relaxed SIMDなし) | RTFx 20.6 |
| WebAssemblyのメモリ | 61.3 MB |
| モデルのファイル (int8) | 30.0 MB |
| WebAssemblyのモジュール | 302 KB |

Apple M5のChromeを1スレッドで動かし、JSUTの500文を認識した値です。時間には前後0.5秒ずつの無音を読む分も入っています。RTFx 29.7なら、5秒の発話を0.2秒弱で認識できます。

int4の重み (18.0 MB) もあります。開発中にJSUTの500文で比較したときは、文字誤り率の差は0.2ポイントほどでした。ただしデコーダーがint8より遅くなるので、基本はint8を使います。

## できないこと

- 講演のように自由に話した音声が苦手です。TEDxJP-10Kの文字誤り率は16.8%です
- 英単語はアルファベットではなくカタカナで書くことが多いです。試した文ではpushがプッシュ、Zoomがズームになりました
- 15億パラメータのWhisper large-v3とは文字誤り率で5ポイントほどの差があります
- 発話の部分だけを切り出した音声では何も出力しないことがあります。TEDxJP-10Kでは9,200発話のうち819発話で空の出力になりました。`recognize`が前後に無音を追加するのはこのためです
- 言い終わる前に音声が切れると、`recognize`は最後の文を出力しないことがあります。chibi-ttsで合成した、2つの文が続く7.0秒の音声で、最後の0.4秒を切ると2つ目の文がまるごと出力されませんでした
- 学習に使った音声は20秒以下です。長い録音は`listen`で発話ごとに区切ってください。`listen`は発話が10秒を超えると0.2秒の途切れで区切り、15秒に達するとそこで区切ります
- とても小さい音 (RMSが−40 dBFS未満) では誤りが増えます。音量をそろえてから渡してください
- スマートフォンでは、話している途中のテキストがマイクに追いつかないことがありました。アニミュのデモでは話し終えたあとの認識だけを使っています

## 作っていて分かったこと

- 読みのCTCだけで学習したエンコーダーに、表示テキストのCTCやデコーダーを後から追加する形はうまくいきませんでした。3つを最初から同時に学習すると、表示テキストだけでなく読みの誤り率まで良くなりました
- 小さいモデルの限界を決めているのは漢字の選び方ではなく、音声から読みを認識する部分でした。エンコーダーの上の4層に正解の読みを入力すると、表示テキストの文字誤り率は3分の1ほどになります
- 学習が2回発散しました。原因はデコーダーのcross-attentionで、queryとkeyの重みが大きくなり続けていました。queryとkeyをLayerNormでそろえてから掛ける[QK-norm](https://arxiv.org/abs/2010.04245)の形にすると発散しなくなりました

## まとめ

- chibi-asrは2,770万パラメータ、30 MBの日本語の音声認識モデルで、ブラウザの中だけで動きます。Apple M5のChromeでの速度はRTFx 29.7です
- asr-ja-bench v1.1の文字誤り率は12.1%です。同じ大きさのモデルの中では2番目で、Whisper large-v3とは5ポイントほどの差があります
- 話している間はCTCで途中のテキストを出力し、話し終えたらデコーダーとCTCの候補をリスコアリングして確定します

chibi-asrが聞いて、chibi-ttsが話す通話は[アニミュのデモ](https://animyu.app/demo/)の「この端末で」で試せます。よかったら話しかけてみてください。

次回は同じくブラウザで動く、キャラクターとして会話する小さなLLMのchibi-llmについて書きます。

## Appendix: 比較したすべてのモデル

本文の表に載せなかったモデルも含めた結果です。どれもモデルカードに書かれた方法でデコードしました。flexは漢字で書いてもかなで書いても正解にする採点、kanaは読みどうしを比較する採点です。

| モデル | パラメータ | JSUT | JVNV | TEDxJP-10K | FLEURS | SpeechBSD | 平均 | 平均 (flex) | 平均 (kana) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| [whisper-ja-22M](https://huggingface.co/efwkjn/whisper-ja-22M)¹ | 21.8M | 13.7% | 8.3% | 19.3% | 18.4% | 14.8% | 15.5% | 13.3% | 8.5% |
| [moonshine-streaming-tiny-ja](https://huggingface.co/moonshine-ai/moonshine-streaming-tiny-ja) | 27.0M | 9.1% | 11.5% | 12.7% | 10.5% | 8.5% | 10.8% | 8.6% | 5.8% |
| [moonshine-tiny-ja](https://huggingface.co/moonshine-ai/moonshine-tiny-ja) | 27.1M | 10.5% | 14.9% | 22.1% | 12.7% | 11.0% | 15.5% | 12.4% | 9.0% |
| chibi-asr | 27.7M | 10.0% | 9.5% | 16.8% | 9.3% | 8.8% | 12.1% | 9.6% | 6.7% |
| chibi-asr、デコーダーだけ | 27.7M | 11.1% | 11.3% | 15.1% | 9.6% | 9.9% | 12.3% | 9.4% | 6.1% |
| [whisper-tiny](https://huggingface.co/openai/whisper-tiny)、言語はja² | 37.8M | 34.7% | 86.1% | 39.5% | 41.1% | 39.1% | 44.9% | 42.2% | 31.0% |
| [whisper-ja-51M](https://huggingface.co/efwkjn/whisper-ja-51M)¹ | 51.4M | 9.3% | 6.4% | 14.4% | 9.9% | 9.8% | 10.8% | 8.5% | 5.7% |
| [moonshine-base-ja](https://huggingface.co/moonshine-ai/moonshine-base-ja) | 61.5M | 9.6% | 17.8% | 20.2% | 10.5% | 14.7% | 15.2% | 11.3% | 8.7% |
| [whisper-base](https://huggingface.co/openai/whisper-base)、言語はja² | 72.6M | 24.0% | 66.4% | 25.3% | 25.1% | 19.4% | 30.0% | 27.5% | 19.2% |
| [japanese-wav2vec2-base-rs35kh](https://huggingface.co/reazon-research/japanese-wav2vec2-base-rs35kh) | 96.7M | 10.3% | 16.0% | 16.2% | 15.0% | 12.5% | 13.9% | 10.8% | 8.6% |
| [japanese-zipformer-base-k2-rs35kh](https://huggingface.co/reazon-research/japanese-zipformer-base-k2-rs35kh) | 98.2M | 9.6% | 9.6% | 12.5% | 10.7% | 9.1% | 10.7% | 8.3% | 8.1% |
| [japanese-hubert-base-k2-rs35kh](https://huggingface.co/reazon-research/japanese-hubert-base-k2-rs35kh) | 98.4M | 9.8% | 25.1% | 11.7% | 10.6% | 9.0% | 12.6% | 8.7% | 7.2% |
| [moonshine-streaming-small-ja](https://huggingface.co/moonshine-ai/moonshine-streaming-small-ja) | 112.9M | 7.8% | 8.8% | 10.2% | 7.4% | 10.1% | 9.0% | 6.9% | 4.8% |
| [kodama-ja-streaming-small](https://huggingface.co/ayousanz/kodama-ja-streaming-small)³ | 140.1M | 25.9% | 13.2% | 36.1% | 14.7% | 16.2% | 25.4% | 22.6% | 18.9% |
| [reazonspeech-k2-v2](https://huggingface.co/reazon-research/reazonspeech-k2-v2) | 159M | 6.3% | 8.2% | 8.7% | 7.2% | 5.4% | 7.4% | 4.4% | 3.3% |
| [whisper-small-ja](https://huggingface.co/vumichien/whisper-small-ja) | 241.7M | 17.1% | 24.3% | 24.0% | 16.6% | 14.7% | 20.2% | 17.2% | 12.6% |
| [whisper-large-v3](https://huggingface.co/openai/whisper-large-v3)、言語はja⁴ | 1.55B | 6.9% | 5.8% | 8.9% | 5.1% | 5.1% | 7.0% | 4.9% | 3.4% |

「chibi-asr」の行はデコーダーの候補とCTCの候補をリスコアリングして選んだテキストです。「デコーダーだけ」はデコーダーのビームサーチの1位をそのまま使った場合です。TEDxJP-10Kではデコーダーだけのほうが良い値になっています (15.1%)。リスコアリングの重みを読み上げの音声で決めたので、講演には合っていないのだと考えています。

1. whisper-ja-22Mとwhisper-ja-51Mのモデルカードは学習データを短くしか書いておらず、テストに使ったデータとしてTEDxJPと猿渡研究室のデータを挙げています
2. WhisperのtinyとbaseはJVNVの感情を込めた声で、1つの音をトークンの上限まで繰り返すことがよくありました
3. kodama-ja-streaming-smallはJSUTとTEDxJP-10Kで、途中で止まったり同じ文を繰り返したりすることがよくありました
4. Haas-ja-v1.0のモデルカードではwhisper-large-v3の平均は7.22%です。デコードの方法が違います

## References

- chibiシリーズ
    - [simulacra-inc/chibi-asr](https://github.com/simulacra-inc/chibi-asr)
    - [simulacra-inc/chibi-runtime](https://github.com/simulacra-inc/chibi-runtime)
    - [Webアプリにすぐ組み込める小さな音声合成モデルを作りました！](/posts/chibi-tts-and-chibi-yomi/)
    - [ひらがなASRを作った話](/posts/hiragana-asr/)
- Paper
    - [Conformer: Convolution-augmented Transformer for Speech Recognition (Gulati et al., 2020)](https://arxiv.org/abs/2005.08100)
    - [Unified Streaming and Non-streaming Two-pass End-to-end Model for Speech Recognition (Zhang et al., 2020)](https://arxiv.org/abs/2012.05481)
    - [JOIST: A Joint Speech and Text Streaming Model For ASR (Sainath et al., 2022)](https://arxiv.org/abs/2210.07353)
    - [Query-Key Normalization for Transformers (Henry et al., 2020)](https://arxiv.org/abs/2010.04245)
- 学習データ
    - [ReazonSpeech v2](https://huggingface.co/datasets/reazon-research/reazonspeech)
    - [japanese-asr/whisper_transcriptions.reazonspeech.all](https://huggingface.co/datasets/japanese-asr/whisper_transcriptions.reazonspeech.all)
    - [Common Voice](https://commonvoice.mozilla.org/)
    - [日本語版Wikipedia (wikimedia/wikipedia)](https://huggingface.co/datasets/wikimedia/wikipedia)
    - [Haqumei](https://github.com/o24s/haqumei)
- 評価
    - [asr-ja-bench](https://huggingface.co/datasets/third-intelligence/asr-ja-bench)
    - [jacer](https://github.com/third-intelligence/jacer)
    - [Haas-ja-v1.0](https://huggingface.co/third-intelligence/Haas-ja-v1.0)
    - [JSUT](https://sites.google.com/site/shinnosuketakamichi/publication/jsut)
    - [JVNV](https://sites.google.com/site/shinnosuketakamichi/research-topics/jvnv_corpus)
    - [TEDxJP-10K](https://github.com/laboroai/TEDxJP-10K)
    - [FLEURS](https://huggingface.co/datasets/google/fleurs)
    - [SpeechBSD](https://github.com/ku-nlp/speechBSD)
