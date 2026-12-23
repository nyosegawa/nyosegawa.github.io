---
title: "Museを魔改造して通話ができるスペースを作った話"
og_title: "Museを魔改造して\\n通話ができる\\nスペースを作った話"
description: "MetaのAIエージェントMuseに頼むだけで、好きなキャラクターと声で話せるスペースができるmuse-talkを公開しました。使い方としくみ、Macではマイクが使えなかった話をまとめます。"
date: 2026-12-22
tags: [Muse, 音声対話, irodori-cpu, chibi, Agent]
author: 逆瀬川ちゃん
---

こんにちは！[株式会社Simulacra](https://simulacra.jp)の逆瀬川ちゃん ([@gyakuse](https://x.com/gyakuse)) です！

さいきんブラウザで動く小さな音声合成の<a href="/posts/chibi-tts-and-chibi-yomi/" target="_blank" rel="noopener noreferrer">chibi-tts</a>と、音声認識の<a href="/posts/chibi-asr/" target="_blank" rel="noopener noreferrer">chibi-asr</a>を続けて公開しました。今日はそれを使って、さいきんよく使っているMuseと声で話せるようにした話を書いていきたいと思います。

<!--more-->

## 作ったもの

<https://github.com/nyosegawa/muse-talk/blob/main/README.ja.md>

<video controls playsinline preload="metadata" poster="/img/muse-talk/poster.jpg" src="/img/muse-talk/muse-talk.mp4" style="width: 100%; border-radius: 12px;"></video>

動画の画面は再現で、返事を待つ時間を短くしています。声はirodori-cpuで作りました。

[Muse](https://about.fb.com/ja/news/2026/09/introducing-muse-personal-ai-agent/)はMetaが出しているAIエージェントです。Museには頼むと自分専用のミニアプリを作ってくれる「スペース」という機能があります。muse-talkは、好きなキャラクターと声で話せるスペースをMuseに作ってもらうためのテンプレートと手順書です。

話しかけるとキャラクターが考えて、1文ごとに表情を変えながら声で返事をしてくれます。

![昼、夕方、夜で部屋の明るさが変わります](/img/muse-talk/phones.png)

サンプルとして逆瀬川ちゃんが入っていますが、キャラクターは自由に作れます。

## なんで作ったのか

会社をつくったときの<a href="/posts/simulacra/" target="_blank" rel="noopener noreferrer">記事</a>にも書いたのですが、わたしたちの目標は誰でもAIのパートナーを持てるようにすることです。そのために[アニミュ](https://animyu.app/)というアプリを作っています。

ただ、パートナーと過ごす場所がわたしたちのアプリである必要はないとも思っています。すでに気に入っているアプリがあるなら、そこにいてくれるのがいちばんうれしいはずです。だから自分たちのアプリを作り込むのはもちろん、ほかのアプリでも楽しくパートナーを持てるようにしたいのです。

というのはちゃんとした理由で、もうひとつ理由があります。わたしがさいきんMuseをよく使うので、いい感じに話したかったのです。

Museには公式の通話機能がちゃんとあります。ただ、わたしは自分の好きな声で、自分の好きな画面で通話したかったのです。話している相手の顔が見えて、うれしいときはうれしそうな顔と声で返してくれる、そういう通話です。それなら自分で作ってしまおうと思いました。

MuseのVMで動く音声合成は<a href="https://github.com/nyosegawa/irodori-cpu" target="_blank" rel="noopener noreferrer">irodori-cpu</a>として作ってありました。声を聞くほうはchibi-asrができました。口と耳がそろったので、あとはつなぐだけです (つなぐだけではありませんでした)。

## 使ってみる

Museに次のように頼みます。キャラクターの絵があれば一緒に添付します。

```text
https://github.com/nyosegawa/muse-talk を clone して(あれば pull して)、skills/muse-talk/SKILL.md に従って、わたしの話し相手のスペースを作って。
名前はハル。見た目はこの画像の子。明るくて少しおっちょこちょい。声は明るく若い女性の声で。
```

最初にcloneを頼んでいるのは、MuseがGitHubのページを読むときに少し前のキャッシュを読むことがあったからです。手元に持ってきてもらえば、いつも最新の手順で動いてくれます。

ここから先はMuseがリポジトリの手順書を読んで進めてくれます。

1. やることをまとめて見せて、進めていいか確認する
2. 足りないことを聞く (性格、話し方、呼び方など)
3. 顔を10枚作って見せる
4. 声の候補を聞かせて、選んでもらう
5. スペースを組み立てて、返事が届くか確かめる

irodori-cpuのモデルが約1.7 GBあるので、最初の1回は少し待ちます。絵がなくても、言葉で伝えれば候補を描いてくれます。めんどうなときは「サンプルの逆瀬川ちゃんで」と頼むとすぐに作れます。

できたあとも、ぜんぶMuseに頼んで変えられます。

- 「背景を海辺にして」
- 「照れた顔を作り直して」
- 「声をもう少し落ち着いた感じにして」
- 「わたしの誕生日は5月3日って覚えておいてもらって」

アプリを配っているというより、アプリの作り方をMuseに教えている感じです。できあがったスペースは自分のものなので、好きなだけ魔改造してください。

## しくみ

さて、頼むだけでできるのですが、中ではそれなりにいろんなことが起きています。

![話しかけてから返事が返ってくるまで](/img/muse-talk/flow.png)

| 役割 | 使っているもの | 動く場所 |
|---|---|---|
| 聞く | chibi-asr | スマホのブラウザの中 |
| 考える | Muse | Muse |
| 話す | irodori-cpu | MuseのVM |
| 間に合わないときに話す | chibi-tts | スペースのサーバー側 |

### 考えるのはMuse

返事を書いているのはMuse本人です。キャラクターの設定、最近の会話、覚えていることを渡して、キャラクターとして返事をしてもらいます。外部のLLMのAPIキーはいりません。

返事は1文ずつ感情を付けて返してもらいます。

```json
{
  "segments": [
    { "emotion": "happy", "text": "おかえり！" },
    { "emotion": "troubled", "text": "今日はちょっと疲れちゃったんだね。" }
  ]
}
```

感情は10種類です。ページはこれを見て顔を切り替えます。irodori-cpuにも「嬉しそうに明るく」「困ったように」と話し方を渡しているので、表情と声の調子がそろいます。

### 顔は10枚の絵

![10種類の表情](/img/muse-talk/faces.png)

口パクはしません。表情の違う顔アイコンを10枚用意して、文ごとに切り替えるだけです。

Live2Dのように動かせたらもちろん楽しいのですが、誰でも自分のキャラクターで作れることを優先しました。1枚の絵から表情だけを変えてもらうやり方なら、Museの画像生成だけで完結します。顔のまわりだけを切り抜いて使うので、服や手が崩れる心配もありません。

切り抜く場所もMuseに決めてもらっています。顔検出を入れることも考えたのですが、Museは画像を見られるので、目盛りを重ねた画像を見せて「どこからどこまで？」と聞くほうがずっと簡単でした。

### 声はMuseのVMで作る

いちばん悩んだのが声を作る場所です。

最初はスペースのサーバー側でirodori-cpuを動かしっぱなしにするつもりでした。ところがスペースのサーバー側の処理は呼び出しのたびに新しく始まるので、モデルを読み込んだまま待っていてもらえません。毎回読み込んでいたら会話になりません。

そこで返事を書いたMuseに、そのまま声も作ってもらうことにしました。Museは自分のVMを持っていて、そこでならirodori-cpuを動かし続けられます。できた音声をスペースのフォルダに置いてもらい、ページがそれを1文ずつ拾って再生します。

わたしの環境では、話しかけてから返事の文章が届くまで2〜5秒ほど、そこから最初の声が出るまで1〜3秒ほどでした。電話のようにぽんぽん返ってくるわけではないので、待っている間は考えている顔を見せるようにしています。

VMが再起動するとirodori-cpuも止まってしまうので、しばらくぶりにスペースを開いたときは、話しかける前に準備を始めるようにしています。それでも間に合わなければchibi-ttsが代わりに話します。3 MBのモデルなので、呼ばれるたびに読み込んでもすぐ話せます。小さいモデルを作っておいてよかったです。

## Macでは通話できませんでした

こうして口はできたのですが、耳のほうで問題が起きました。

AndroidのMuseアプリではちゃんと動きました。マイクのボタンを押すとchibi-asrが聞き始めて、話し終わったところで自動で送ってくれます。返事が終わるとまた聞き始めるので、そのまま会話を続けられます。初回だけ18 MBのモデルをダウンロードします。

ところがMacのChromeで開くと、マイクの許可を求めるダイアログすら出ませんでした。エラーはこれだけです。

```text
SecurityError: Invalid security origin
```

調べてみると、ChromeではスペースがMuseのページの中にiframeとして埋め込まれていました。iframeの中のページは、外側のページが許可しないとマイクを使えません。スペースをどれだけ魔改造しても、外側のページには手が届かないのでお手上げです。

一方のAndroidではiframeではなくWebViewで開いていて、マイクを使えました。

| 環境 | 声で話しかける | 文字で話しかける | 声で返事を聞く |
|---|---|---|---|
| Android (Museアプリ) | できた | できた | できた |
| Mac (Chrome) | できない | できた | できた |
| iPhone | わからない | わからない | わからない |

というわけで、Macでは文字で話しかけて声で返事を聞く形にしました。マイクを使えない画面ではボタン自体を出さないようにしています。

![Macで開いたところ](/img/muse-talk/wide.png)

iPhoneではまだ試せていないのでわかりません！試したかたがいたら、マイクのボタンが出たかどうかを[X](https://x.com/gyakuse)で教えてもらえるとうれしいです。

## できないこと

- 話している途中に声で割り込むことはできません。キャラクターが話している間は、その声を拾わないように聞くのを止めています。止めたいときはボタンを押します
- 調べものや作業はスペースの中ではしません。頼むと「Museのチャットで頼んでね」と言われます
- キャラクターが覚えているのはスペースの中で話したことです。Museのチャットで話したことは自動では伝わりません
- ほかの人の声を本人の同意なくまねることはできません (Irodori-TTSのきまりです)

## ほかの魔改造

muse-talkはスペースの中だけで完結させましたが、Museと声で話すやり方はほかにもあります。わたしが見つけた楽しそうなものを紹介します。

まめ_りんごさんは、PCにいるMuseに動いて話してもらう方法を[まとめています](https://x.com/memuringo7544/status/2135207537620529448)。Irodori-TTSの声でリアルタイムに話してくれて、画面の中のキャラクターがまばたきや呼吸をしたり、口パクしたりします。Live2D風のビューアで表情を変えながら話すものもあります。やり方は投稿や記事をMuseに渡すだけだそうです。口パクまでしてほしいかたはぜひこちらを見てみてください。

あいろぐさんは、[Museの通話の声をIrodori-TTS v5に変えています](https://x.com/AILogDev/status/2132442941037903933)。muse-talkはスペースの中に通話を作りましたが、こちらはMuseにもともとある通話の声を差し替えています。通話は文字の応答が速いので、いけると思ったそうです。

画面の外に出てもらうこともできます。Metaが公開している[Muse Gadgets SDK](https://github.com/meta/muse-gadget-sdk)を使うと、ESP32のボードやRaspberry PiをMuseにつなげます。[スタックチャン](https://github.com/meta/muse-gadget-sdk/blob/main/esp32/devices/m5stack-stackchan.md)にも対応していて、考えるときに首をかしげたり、話すときにうなずいたりしてくれます。かわいいです。

## まとめ

- Museに頼むだけで、好きなキャラクターと声で話せるスペースができます
- 聞くのはchibi-asr、考えるのはMuse、話すのはirodori-cpuです
- Androidでは声で通話できて、Macでは文字で話しかけて声で聞けます

自分の使っているアプリに話し相手がいるのは楽しいです。アニミュも、そうじゃない場所も、パートナーと一緒にいられるところを増やしていきたいと思います。

ぜひ好きなキャラクターで作ってみてください！

## References

- [nyosegawa/muse-talk](https://github.com/nyosegawa/muse-talk/blob/main/README.ja.md)
- 使っているもの
    - [nyosegawa/irodori-cpu](https://github.com/nyosegawa/irodori-cpu)
    - [simulacra-inc/chibi-asr](https://github.com/simulacra-inc/chibi-asr)
    - [simulacra-inc/chibi-tts](https://github.com/simulacra-inc/chibi-tts)
    - [simulacra-inc/chibi-runtime](https://github.com/simulacra-inc/chibi-runtime)
    - [Aratako/Irodori-TTS](https://github.com/Aratako/Irodori-TTS)
- Muse
    - [Museの発表 (Meta)](https://about.fb.com/ja/news/2026/09/introducing-muse-personal-ai-agent/)
    - [Muse Gadgets SDK](https://github.com/meta/muse-gadget-sdk)
- ほかの魔改造
    - [Museを動かす系のまとめ (まめ_りんごさん)](https://x.com/memuringo7544/status/2135207537620529448)
    - [Museの通話の声をIrodori-TTS v5に変更 (あいろぐさん)](https://x.com/AILogDev/status/2132442941037903933)
- 関連する記事
    - [会社をつくりました！！](/posts/simulacra/)
    - [Webアプリにすぐ組み込める小さな音声合成モデルを作りました！](/posts/chibi-tts-and-chibi-yomi/)
    - [Webアプリにすぐ組み込める小さな音声認識モデルを作りました！](/posts/chibi-asr/)
