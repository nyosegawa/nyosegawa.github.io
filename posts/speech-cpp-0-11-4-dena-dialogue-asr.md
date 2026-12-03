---
title: "speech.cpp 0.11.4 リリース: DeNAの音声対話向けASRモデル3つに対応"
description: "speech.cpp 0.11.4で、DeNAが音声対話向けに追加学習した日本語の音声認識モデル3つと、その元になったNVIDIAのNemotron 3.5 ASR Streamingに対応しました。相づちと雑音での元モデルとの比較と、asr-ja-benchで再計測した日本語の精度を紹介します。"
date: 2026-12-03
tags: [speech.cpp, 音声認識, ASR, 音声対話, ベンチマーク]
author: 逆瀬川ちゃん
---

こんにちは！逆瀬川ちゃん ([@gyakuse](https://x.com/gyakuse)) です！

今日は[speech.cpp](https://github.com/nyosegawa/speech.cpp)の0.11.4のリリースについて書いていきます。最大の変更はDeNAが音声対話向けに追加学習した日本語の音声認識モデル3つへの対応です。

<!--more-->

speech.cppは音声合成や音声認識、発話区間検出 (VAD) などのモデルをC++で動かすライブラリです ([以前の記事](https://nyosegawa.com/posts/speech-cpp/))。この記事では、0.11.0のあとの0.11.1から0.11.4までの4回のリリースを扱います。主な変更は次の4つです。

![0.11.0から変わったこと](/img/speech-cpp-0-11-4-dena-dialogue-asr/changes-overview.png)

- DeNAが音声対話向けに追加学習した3つのモデルに対応しました
    - `nemotron-3.5-asr-streaming-0.6b-ja-dialogue`
    - `parakeet-tdt_ctc-0.6b-ja-dialogue`
    - `haas-ja-v1.0-dialogue`
- 元になったNVIDIAの `nemotron-3.5-asr-streaming-0.6b` (28言語のストリーミングASR) にも対応しました
- 日本語の精度を[asr-ja-bench](https://huggingface.co/datasets/third-intelligence/asr-ja-bench)で再計測しました
- ブラウザで動くWebAssembly版の追加やリアルタイム文字起こしの確定の高速化など、細かな改善を加えました

この記事ではまずDeNAのモデルが何を改善したモデルなのかを説明し、元のモデルと比較した結果を紹介します。そのあとに再計測した日本語の精度とそのほかの変更を見ていきます。

## 音声対話のASRに求められること

DeNAのモデルの話に入る前に、音声対話で音声認識 (ASR) に求められる性能を整理しておきます。この点はDeNAの[記事](https://engineering.dena.com/blog/2026/11/asr-finetuning-voice-dialogue/)で丁寧に説明されているので、あわせて読んでみてください。

現在の音声対話システムの多くはカスケード型です。ユーザーの音声をASRでテキストに変換し、LLMが応答を生成し、音声合成 (TTS) がその応答を音声にして返します。

![カスケード型の音声対話とASRの役割](/img/speech-cpp-0-11-4-dena-dialogue-asr/cascade.png)

ASRはこのパイプラインの先頭にあるので、ASRの誤りはそのままLLMに伝わります。音声対話では通常の書き起こし精度に加えて次の3つが重要になります。

| 求められること | できないと起きること |
|---|---|
| 発話の終了後すぐに確定する | 応答が遅れて会話のテンポが崩れる |
| 「うん」「ええ」などの相づちを認識する | LLMはユーザーが何も言わなかったと判断する |
| 雑音のみの音声に対して何も出力しない | 誰も話していないのにAIが応答する |

ところが公開されているテストセットには、相づちや雑音のみの音声がほとんど含まれていません。一般的なベンチマークのCERが良くても、この3つが得意とは限らないということです。DeNAはこの点に着目して相づちと雑音の評価データを独自に作成し、3つのモデルを追加学習しています。

## DeNAの3つのモデル

DeNAが追加学習したのは次の3つです。いずれもFastConformerのエンコーダーを持つNVIDIA NeMoのモデルで、構造は変えずに重みだけを追加学習しています。そのため推論速度は元のモデルと変わりません。

| speech.cppでの名前 | 元のモデル | 追加学習で改善した点 |
|---|---|---|
| `nemotron-3.5-asr-streaming-0.6b-ja-dialogue` | NVIDIA Nemotron 3.5 ASR Streaming | 相づちの取りこぼしと通常の発話の精度 |
| `parakeet-tdt_ctc-0.6b-ja-dialogue` | NVIDIA parakeet-tdt_ctc-0.6b-ja | 雑音から存在しない文を出力する幻聴 (hallucination) |
| `haas-ja-v1.0-dialogue` | Third Intelligence Haas-ja-v1.0 | 幻聴と「ええ」「うーん」を「うん」と認識する傾向 |

DeNAの計測では次のように大きな改善が出ています。

| モデル | 指標 | 元のモデル | 追加学習後 |
|---|---|---|---|
| Nemotron | 相づちの読みCER | 54.8% | 17.3% |
| Parakeet-ja | 雑音のみの音声40本のうち文を出力した本数 | 38本 | 0本 |
| Haas | 雑音のみの音声40本のうち文を出力した本数 | 6本 | 0本 |

Parakeet-jaの38/40はなかなか衝撃的で、元のモデルはほとんどの雑音に対して何らかの文を出力していたことになります。学習の工夫 (損失の計算を発話の終わりから0.5秒で打ち切る、正解が空の雑音データを1割混ぜるなど) はDeNAの記事に詳しく書かれています。

speech.cppではこの3つを既存のFastConformerの実装で動かしています。前処理からデコードまでの各処理の出力をNeMoの出力と比較して検証しています。検証用の入力では、NeMoと同一の文字列を出力します。

## 元のモデルとの比較

ここまではDeNAの計測結果でしたが、手元でも比較してみました。Irodori-TTSで合成した相づちと言葉を含まない雑音を、speech.cpp 0.11.4で元のモデルとDeNA版のそれぞれに書き起こさせています。

### 相づち

Nemotronに短い相づちを1つずつ入力しました。

| 入力音声 | 元のモデル | DeNA版 |
|---|---|---|
| うん、うん | うん | うんうん。 |
| ええ | (出力なし) | ええ |
| うーん | うん | うーん。 |
| へえ | (出力なし) | へー。 |

元のモデルは「ええ」と「へえ」を出力せず、「うーん」を「うん」と認識しています。DeNA版は4つとも認識できました。

### 雑音

合成した4つの文を逆再生して重ね、ピンクノイズを加えた3.6秒の音声を入力しました。逆再生しているので言葉は1つも含まれていません。カフェのざわめきに近い音です。

| モデル | 元のモデル | DeNA版 |
|---|---|---|
| Parakeet-ja | 「姉さんの顔。」 | (出力なし) |
| Haas | 「どんなに積み上げたのか。」 | (出力なし) |

元のモデルは存在しない文をもっともらしく出力しています。音声対話でこれが起きると、誰も話していないのにAIが「姉さんの顔」に対して応答を始めてしまいます。DeNA版はどちらも何も出力しませんでした。

ただしこれは合成音声での数例にすぎないので、全体の傾向はDeNAの計測結果を参照してください。

## Nemotron 3.5 ASR Streaming

相づちを認識できるようになったNemotronはストリーミング型のモデルです。これまでspeech.cppが対応していた日本語のASRは、どれも発話全体をまとめて書き起こすモデルでした。Nemotron 3.5 ASR Streamingは音声が届くたびに新しい部分だけを計算するので、発話の途中から認識結果を出力できます。

![Nemotron 3.5 ASR Streamingのチャンクごとの認識](/img/speech-cpp-0-11-4-dena-dialogue-asr/streaming.png)

NeMoのcache-awareなストリーミングと同じく、音声をチャンクに区切って計算します。各フレーム (80 ms) はチャンクより前の4.48秒 (左コンテキスト) と同じチャンク内のフレームを参照します。チャンクが大きいほど先の音声まで参照できるので精度が上がり、小さいほど遅延が短くなります。

| モデル | 言語 | 選択できるチャンク | 既定値 |
|---|---|---|---|
| `nemotron-3.5-asr-streaming-0.6b` | 28言語 (32ロケール) | 80、160、320、560、1120 ms | 1120 ms |
| `nemotron-3.5-asr-streaming-0.6b-ja-dialogue` | 日本語 | 80、320、560、1120 ms | 560 ms |

speech.cppでは `chunk_size_ms` でチャンクサイズを指定できます。出力は同じチャンクサイズでのNeMoのストリーミング推論の出力と一致します。長い音声をまとめて渡すこともできます。処理時間は音声の長さに比例しますが、メモリ使用量は一定です。

```bash
speech asr nemotron-3.5-asr-streaming-0.6b-ja-dialogue reply.wav
speech asr nemotron-3.5-asr-streaming-0.6b-ja-dialogue --chunk-size-ms 320 reply.wav
speech asr nemotron-3.5-asr-streaming-0.6b --language en speech.wav
```

NVIDIAの元のモデルは `language` で言語を指定できます。`auto` を指定すると言語を自動で判定し、判定した言語を結果に含めます。DeNA版は日本語専用で、数字を漢数字 (二十四時間) で出力します。DeNAの記事によると、算用数字で学習するとストリーミング時に桁を誤りやすいため、あえて漢数字に統一しているそうです。算用数字が必要な場合は、認識結果を別途変換します。

Apple M5で計測した速度は次のとおりです。チャンクが小さいほど同じ音声を細かく分割して計算するため、処理は遅くなります。

| モデル | チャンク | p50の遅延 | RTFx |
|---|---|---|---|
| `nemotron-3.5-asr-streaming-0.6b` | 1120 ms | 0.150 s | 60 |
| `nemotron-3.5-asr-streaming-0.6b-ja-dialogue` | 560 ms | 0.220 s | 40 |

## asr-ja-benchによる日本語精度の再計測

モデルが増えたのにあわせて、日本語の精度の計測方法も変更しました。

これまでspeech.cppのドキュメントでは、Common Voice 8.0の日本語テストセットで精度を示していました。しかしこのテストセットは、23%の発話がCommon Voice 17のtrainにも含まれています。そのためHaas-ja-v1.0やDeNAのモデルのように新しいCommon Voiceで学習したモデルを公平に比較できません。

そこで[asr-ja-bench](https://huggingface.co/datasets/third-intelligence/asr-ja-bench) v1.1に切り替えました。Third Intelligenceが公開しているベンチマークで、5つの公開テストセットのラベル誤りを修正したものです。Haas-ja-v1.0のモデルカードもこのベンチマークで精度を報告しています。

| テストセット | 内容 | 発話数 |
|---|---|---|
| JSUT | 読み上げ | 5,000 |
| JVNV | 感情を込めた読み上げ | 1,375 |
| TEDxJP-10K | 講演 | 9,200 |
| FLEURS | 読み上げ | 650 |
| SpeechBSD | 対話 | 2,093 |

合計で18,318発話、23.4時間です。採点には[jacer](https://github.com/third-intelligence/jacer) 1.2.0を使い、Haas-ja-v1.0のカードと同じくテストセットごとのCERを音声の長さで重み付けして平均しています。jacerは表記揺れを許容するCER (flex) も算出できるので、表に並べて載せます。

| モデル (Q8_0) | CER | 表記揺れを許容したCER |
|---|---|---|
| `haas-ja-v1.0` | 6.13% | 3.85% |
| `parakeet-tdt_ctc-0.6b-ja-dialogue` | 6.59% | 3.86% |
| `haas-ja-v1.0-dialogue` | 6.71% | 4.54% |
| `nemotron-3.5-transcribe` (IQ4_NL) | 7.17% | 5.00% |
| `parakeet-tdt_ctc-0.6b-ja` | 7.23% | 3.93% |
| `qwen3-asr-1.7b` | 7.51% | 5.24% |
| `qwen3-asr-0.6b` | 9.69% | 7.45% |
| `nemotron-3.5-asr-streaming-0.6b-ja-dialogue` | 11.95% | 9.39% |
| `nemotron-3.5-asr-streaming-0.6b` | 11.99% | 9.83% |
| `reazonspeech-v2` | 12.76% | 8.58% |

Haas-ja-v1.0のカードに載っている値とも比較しました。カードではHaas-ja-v1.0が6.12%でparakeet-tdt_ctc-0.6b-jaが7.23%です。speech.cppではHaas-ja-v1.0がF16で6.12% (Q8_0で6.13%) でparakeet-tdt_ctc-0.6b-jaが7.23%なので、どちらも一致しました。Nemotron 3.5 Transcribe (F16) とQwen3-ASRもカードの値との差は0.1ポイント以内です。speech.cppでも公式実装と同等の精度が出ていると言えます。

### DeNA版は通常の発話でも改善したのか

次に気になるのはDeNA版が通常の発話でどうなったかです。3つのモデルで結果が分かれました。

| モデル | 元のモデル | DeNA版 |
|---|---|---|
| Parakeet-ja | 7.23% | 6.59% |
| Haas | 6.13% | 6.71% |
| Nemotron | 11.99% | 11.95% |

Parakeet-jaは改善し、Haasはやや悪化し、Nemotronはほぼ変わりません。テストセットごとに見ると、どのモデルもFLEURSとJVNVでは改善して講演のTEDxJP-10Kでは悪化しています (Appendixを参照してください)。

これは追加学習が音声対話の短い発話を対象にしているためだと考えています。DeNAの学習データには相づちや短い返答が多く、講演のような長い発話はあまり含まれていません。asr-ja-benchで多少悪化しても相づちと雑音で大きく改善しているなら、音声対話でDeNA版を選ぶ理由は十分にあります。用途に応じて使い分けるのがよさそうです。

## 使い方

既にインストールしている場合は `speech update` か、インストール時と同じコマンドで更新できます。

```bash
speech update
```

新しくインストールする場合は次のコマンドを実行します (WindowsではPowerShellで `install.ps1` を使います)。

```bash
curl -fsSL https://raw.githubusercontent.com/nyosegawa/speech.cpp/main/install.sh | sh
```

DeNAのモデルは名前で指定すると初回にQ8_0のファイル (0.66〜0.68 GB) をダウンロードします。音声対話ではDeNAも計測に使っていたSilero VADと組み合わせるのがおすすめです。

```bash
# ユーザーの返答を書き起こす
speech asr haas-ja-v1.0-dialogue --vad silero-vad reply.wav

# マイク入力をリアルタイムに書き起こす
speech asr nemotron-3.5-asr-streaming-0.6b-ja-dialogue --vad silero-vad --live

# OpenAI互換のAPIとして提供する (/v1/realtime ではserver_vadで発話を区切る)
speech serve haas-ja-v1.0-dialogue silero-vad
```

ほかのモデルと同じくC APIやワーカー (`speech worker`) からも利用できます。

## そのほかの変更

0.11.0以降のそのほかの変更は次のとおりです。

| バージョン | 変更 |
|---|---|
| 0.11.1 | WebAssembly版を追加しました。Silero VADをWebページ上で動かせます |
| 0.11.2 | リアルタイム文字起こしで無音が `silence_duration_ms` 続いた時点で即座に確定するようにしました |
| 0.11.3 | GPUで言語モデルの中間値が半精度の範囲を超えてオーバーフローする問題を修正しました |
| 0.11.4 | Linuxで利用可能なCPUとコンテナのCPU上限に合わせてスレッド数を決めるようにしました |

0.11.3の問題は、言語モデルのFFNのdown projectionへの入力がトークンによっては半精度の最大値 (65504) を超えることが原因でした。GPUの行列積はこの入力を半精度で扱うことがあるため、値がオーバーフローして出力がNaNになります。該当する行列積だけをfloat32で計算するように修正しています。

## まとめ

- speech.cpp 0.11.4で、DeNAの音声対話向けASRモデル3つとNVIDIAのNemotron 3.5 ASR Streamingに対応しました
- DeNA版は相づちを認識し、雑音に対して文を出力しません。音声対話のASRとして扱いやすくなっています
- 日本語の精度はasr-ja-benchで再計測しました。通常の発話ではDeNA版が改善するとは限らないので、用途に応じて選んでください

## Appendix

### asr-ja-benchのテストセットごとのCER

DeNA版と元のモデルをテストセットごとに比較した値です (Q8_0、CER)。

| モデル | JSUT | JVNV | TEDxJP-10K | FLEURS | SpeechBSD | 全体 |
|---|---|---|---|---|---|---|
| `parakeet-tdt_ctc-0.6b-ja` | 6.34% | 9.22% | 8.41% | 5.50% | 4.94% | 7.23% |
| `parakeet-tdt_ctc-0.6b-ja-dialogue` | 5.84% | 6.16% | 9.00% | 3.47% | 4.40% | 6.59% |
| `haas-ja-v1.0` | 5.32% | 4.56% | 8.36% | 3.68% | 5.43% | 6.13% |
| `haas-ja-v1.0-dialogue` | 5.25% | 4.90% | 9.90% | 3.35% | 5.86% | 6.71% |
| `nemotron-3.5-asr-streaming-0.6b` | 12.63% | 10.72% | 12.71% | 11.08% | 10.52% | 11.99% |
| `nemotron-3.5-asr-streaming-0.6b-ja-dialogue` | 12.49% | 10.13% | 13.47% | 10.70% | 9.33% | 11.95% |

DeNAはFLEURSのtrainも学習に使っているので、FLEURSでの改善には同じ分布のデータで学習した効果も含まれていると考えられます。

### Nemotron 3.5 ASR Streamingの移植

Nemotron 3.5 ASR StreamingはFastConformerのエンコーダーにcache-awareなストリーミングを組み込んだモデルです。既存のFastConformerの実装から変更した主な点は次のとおりです。

- サブサンプリングの畳み込みをcausalにしました。パディングは前に2で後ろに1です
- attentionの範囲をチャンク内と左コンテキスト4.48秒に限定しました。左コンテキストは層ごとにキャッシュして次のチャンクで使います
- depthwise convolutionもcausalにして、直前のフレームを層ごとにキャッシュします
- 言語はエンコーダーの各フレームに言語のone-hotベクトルを連結し、2層のMLPに通すことで条件付けします

これらの変更は、各処理の出力をNeMoから書き出したテンソルと比較して検証しています。CPUのF32では、全てのチャンクサイズでNeMoと同一のトークンと文字列を出力します。

## References

- [speech.cpp](https://github.com/nyosegawa/speech.cpp)
- [speech.cpp 0.11.4のリリース](https://github.com/nyosegawa/speech.cpp/releases/tag/v0.11.4)
- DeNA
    - [日本語 ASR を音声対話向けに追加学習して公開：相づちの取りこぼしと雑音での幻聴を減らす (DeNA Engineering)](https://engineering.dena.com/blog/2026/11/asr-finetuning-voice-dialogue/)
    - [dena-ai/nemotron-3.5-asr-streaming-0.6b-ja-dialogue](https://huggingface.co/dena-ai/nemotron-3.5-asr-streaming-0.6b-ja-dialogue)
    - [dena-ai/parakeet-tdt_ctc-0.6b-ja-dialogue](https://huggingface.co/dena-ai/parakeet-tdt_ctc-0.6b-ja-dialogue)
    - [dena-ai/Haas-ja-v1.0-dialogue](https://huggingface.co/dena-ai/Haas-ja-v1.0-dialogue)
- 元のモデル
    - [nvidia/nemotron-3.5-asr-streaming-0.6b](https://huggingface.co/nvidia/nemotron-3.5-asr-streaming-0.6b)
    - [nvidia/parakeet-tdt_ctc-0.6b-ja](https://huggingface.co/nvidia/parakeet-tdt_ctc-0.6b-ja)
    - [third-intelligence/Haas-ja-v1.0](https://huggingface.co/third-intelligence/Haas-ja-v1.0)
- ベンチマーク
    - [third-intelligence/asr-ja-bench](https://huggingface.co/datasets/third-intelligence/asr-ja-bench)
    - [speech-bench](https://github.com/nyosegawa/speech-bench)
- 変換したファイル
    - [sakasegawa/nemotron-3.5-asr-streaming-0.6b-ja-dialogue-GGUF](https://huggingface.co/sakasegawa/nemotron-3.5-asr-streaming-0.6b-ja-dialogue-GGUF)
    - [sakasegawa/parakeet-tdt_ctc-0.6b-ja-dialogue-GGUF](https://huggingface.co/sakasegawa/parakeet-tdt_ctc-0.6b-ja-dialogue-GGUF)
    - [sakasegawa/Haas-ja-v1.0-dialogue-GGUF](https://huggingface.co/sakasegawa/Haas-ja-v1.0-dialogue-GGUF)
    - [sakasegawa/nemotron-3.5-asr-streaming-0.6b-GGUF](https://huggingface.co/sakasegawa/nemotron-3.5-asr-streaming-0.6b-GGUF)
