---
title: "Hacking Muse until I could have a voice call with it"
og_title: "Hacking Muse until\\nI could have\\na voice call with it"
description: "I released muse-talk, which lets you ask Muse, Meta's AI agent, for a space where you talk by voice with a character of your own. How to use it, how it works, and why the microphone did not work on my Mac."
date: 2026-12-22
tags: [Muse, 音声対話, irodori-cpu, chibi, Agent]
author: 逆瀬川ちゃん
lang: en
---

Hi! I'm Sakasegawa ([@gyakuse](https://x.com/gyakuse)) from [Simulacra, Inc.](https://simulacra.jp)

I recently released two small models that run in the browser: <a href="/posts/chibi-tts-and-chibi-yomi/" target="_blank" rel="noopener noreferrer">chibi-tts</a> for speech synthesis and <a href="/posts/chibi-asr/" target="_blank" rel="noopener noreferrer">chibi-asr</a> for speech recognition (both articles are in Japanese). Today I'd like to write about using them to talk by voice with Muse, which I've been using a lot lately.

<!--more-->

## What I made

<https://github.com/nyosegawa/muse-talk>

<video controls playsinline preload="metadata" poster="/img/muse-talk/poster.jpg" src="/img/muse-talk/muse-talk.mp4" style="width: 100%; border-radius: 12px;"></video>

The screens in the video are re-created, and the wait for replies is shortened. The voices were made with irodori-cpu.

[Muse](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/) is Meta's AI agent. It has a feature called spaces: ask for a small app of your own, and Muse builds it. muse-talk is a template and a set of instructions that let Muse build a space where you talk by voice with a character you like.

Speak to the character, and they think for a moment, then answer aloud, their expression changing with each sentence. They speak Japanese.

![The room changes with the time: day, evening and night](/img/muse-talk/phones.png)

Sakasegawa-chan comes along as a sample, but the character can be anyone you come up with.

## Why I made it

As I wrote <a href="/en/posts/simulacra/" target="_blank" rel="noopener noreferrer">when I started the company</a>, our goal is to let anyone have an AI partner. That is why we are building an app called [animyu](https://animyu.app/).

At the same time, I don't think the place you spend time with a partner has to be our app. If you already have an app you like, you would be happiest to find them there. So besides putting care into our own app, I want people to enjoy having a partner in other apps too.

That is the proper reason. There is another one: I've been using Muse a lot lately, and I wanted it to be nice to talk to.

Muse does have an official voice call feature. But I wanted to call with a voice I like, on a screen I like: a call where I can see the face of whoever I'm talking to, and where good news gets a happy face and a happy voice. So I decided to build it myself.

I already had <a href="https://github.com/nyosegawa/irodori-cpu" target="_blank" rel="noopener noreferrer">irodori-cpu</a>, a speech synthesizer that runs on Muse's VM, and chibi-asr had just become able to listen. With a mouth and ears in hand, all that was left was to connect them. (It was not all that was left.)

## Trying it

Ask Muse like this. If you have a picture of the character, attach it.

```text
https://github.com/nyosegawa/muse-talk を clone して(あれば pull して)、skills/muse-talk/SKILL.md に従って、わたしの話し相手のスペースを作って。
名前はハル。見た目はこの画像の子。明るくて少しおっちょこちょい。声は明るく若い女性の声で。
```

This asks Muse to clone the repository, follow its instructions, and make a space with a character: a name, the look in the attached picture, a personality, and a voice. It asks for a clone first because Muse sometimes read a slightly old, cached copy of the GitHub page. With a copy of its own, it always follows the latest instructions.

From there, Muse reads the instructions and goes on by itself.

1. It shows everything it is going to do, and asks whether to go ahead
2. It asks for what is missing, such as personality, way of talking, and what to call you
3. It draws ten faces and shows them to you
4. It lets you hear candidates for the voice and choose one
5. It puts the space together and checks that a reply arrives

The first time takes a while, since irodori-cpu's model is about 1.7 GB. Without a picture, describe the character and Muse will draw candidates. To skip all that, ask for the sample, Sakasegawa-chan.

You can also ask Muse for changes afterwards.

- "Make the background a seaside"
- "Redo the shy face"
- "Make the voice a little calmer"
- "Have them remember that my birthday is May 3"

It feels less like handing out an app than like teaching Muse how to make one. The space is yours, so hack it as much as you like.

## How it works

You only have to ask, but quite a lot goes on inside.

![From speaking to the character to hearing the reply](/img/en/muse-talk/flow.png)

| Role | What does it | Where it runs |
|---|---|---|
| Listening | chibi-asr | In the phone's browser |
| Thinking | Muse | Muse |
| Speaking | irodori-cpu | Muse's VM |
| Speaking when that is late | chibi-tts | The space's server side |

### Muse does the thinking

Muse itself writes the replies. It gets the character's profile, the recent conversation and what the character remembers, and answers as the character. No API key for another LLM is needed.

Each sentence of the reply comes with an emotion.

```json
{
  "segments": [
    { "emotion": "happy", "text": "おかえり！" },
    { "emotion": "troubled", "text": "今日はちょっと疲れちゃったんだね。" }
  ]
}
```

There are ten emotions, and the page switches the face to match. irodori-cpu is also told how to speak, such as "brightly and happily" or "sounding troubled", so the voice matches the face.

### The face is ten pictures

![The ten expressions](/img/muse-talk/faces.png)

There is no lip sync. The page has ten face icons with different expressions and switches between them sentence by sentence.

Something that moves like Live2D would be fun, of course, but I put being able to use anyone's own character first. Since only the expression changes from one base picture, Muse's image generation is all it takes. Only the area around the face is used, so there are no clothes or hands to go wrong.

Muse also decides where to crop. I thought about adding face detection, but Muse can look at images, so showing it the picture with a grid on top and asking "from where to where?" was far simpler.

### The voice is made on Muse's VM

Where to make the voice was the hardest part.

At first I meant to keep irodori-cpu running on the space's server side. But that side starts afresh for every call, so nothing can wait there with a model loaded, and loading it every time would make conversation impossible.

So I had Muse, having written the reply, make the voice as well. Muse has a VM of its own, and irodori-cpu can keep running there. Muse leaves the audio in the space's folder, and the page picks it up and plays it one sentence at a time.

In my environment, the text of a reply took about 2 to 5 seconds to arrive, and the first voice another 1 to 3 seconds. It doesn't come back as snappily as on a phone call, so the character shows a thinking face while you wait.

When the VM restarts, irodori-cpu stops too, so opening the space after a while starts getting the voice ready before you speak. If it still isn't in time, chibi-tts speaks instead. At 3 MB, it can be loaded on every call and still speak right away. I'm glad I made a small model.

## No voice calls on the Mac

So the mouth worked, but the ears ran into a problem.

In the Android Muse app, everything worked. Tap the microphone button and chibi-asr starts listening, then sends what you said once you finish speaking. It listens again after the reply, so the conversation just goes on. The first time, it downloads an 18 MB model.

In Chrome on a Mac, though, not even the dialog asking for the microphone appeared. This was the only error.

```text
SecurityError: Invalid security origin
```

It turned out that in Chrome the space is embedded in Muse's page as an iframe. A page inside an iframe can use the microphone only if the page around it allows that. However much I hack the space, I can't reach the page outside it, so there was nothing I could do.

On Android, it opens in a WebView rather than an iframe, and the microphone worked.

| Environment | Talking by voice | Talking by text | Hearing the reply |
|---|---|---|---|
| Android (Muse app) | Worked | Worked | Worked |
| Mac (Chrome) | Did not work | Worked | Worked |
| iPhone | Unknown | Unknown | Unknown |

So on a Mac you type, and the character answers aloud. Where the microphone can't be used, the button doesn't appear at all.

![The space on a Mac](/img/muse-talk/wide.png)

I haven't been able to try it on an iPhone, so I don't know! If you do, I'd love to hear on [X](https://x.com/gyakuse) whether the microphone button showed up.

## What it can't do

- You can't interrupt by voice. While the character speaks, the page stops listening so as not to pick up their voice. There is a button to stop them
- The character doesn't look things up or do tasks in the space. Ask, and they tell you to ask in Muse's chat
- The character remembers what you talked about in the space. What you said in Muse's chat doesn't reach them by itself
- You can't imitate another person's voice without their consent (a rule of Irodori-TTS)

## Other ways people hack Muse

muse-talk stays inside a space, but there are other ways to talk with Muse by voice. Here are some fun ones I found.

まめ_りんご has [put together](https://x.com/memuringo7544/status/2135207537620529448) ways to have a Muse on your PC move and talk. It speaks in real time with an Irodori-TTS voice, and a character on the screen blinks, breathes and moves its mouth. There is also a Live2D-style viewer where the character changes expression as it talks. You just hand the posts or articles to Muse, they say. If you want lip sync too, take a look (in Japanese).

あいろぐ has [changed the voice of Muse's own calls to Irodori-TTS v5](https://x.com/AILogDev/status/2132442941037903933). muse-talk builds a call inside a space, while this replaces the voice of the calls Muse already has. The text of a call's replies comes so fast that they thought it would work.

Muse can also come out of the screen. With the [Muse Gadgets SDK](https://github.com/meta/muse-gadget-sdk) from Meta, you can connect ESP32 boards and a Raspberry Pi to Muse. It supports [Stack-chan](https://github.com/meta/muse-gadget-sdk/blob/main/esp32/devices/m5stack-stackchan.md), a small desktop robot that tilts its head while thinking and nods while talking. It's adorable.

## Summary

- Just ask Muse, and you get a space where you talk by voice with a character you like
- chibi-asr listens, Muse thinks, and irodori-cpu speaks
- On Android you can talk by voice; on a Mac you type and listen

It's fun to have someone to talk to in an app you already use. In animyu and elsewhere, I want to keep adding places where you can be with your partner.

Do try it with a character you love!

## References

- [nyosegawa/muse-talk](https://github.com/nyosegawa/muse-talk)
- What it uses
    - [nyosegawa/irodori-cpu](https://github.com/nyosegawa/irodori-cpu)
    - [simulacra-inc/chibi-asr](https://github.com/simulacra-inc/chibi-asr)
    - [simulacra-inc/chibi-tts](https://github.com/simulacra-inc/chibi-tts)
    - [simulacra-inc/chibi-runtime](https://github.com/simulacra-inc/chibi-runtime)
    - [Aratako/Irodori-TTS](https://github.com/Aratako/Irodori-TTS)
- Muse
    - [Introducing Muse (Meta)](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/)
    - [Muse Gadgets SDK](https://github.com/meta/muse-gadget-sdk)
- Other ways people hack Muse (Japanese)
    - [Having Muse move and talk, by まめ_りんご](https://x.com/memuringo7544/status/2135207537620529448)
    - [Changing the voice of Muse's calls to Irodori-TTS v5, by あいろぐ](https://x.com/AILogDev/status/2132442941037903933)
- Related articles
    - [I started a company!!](/en/posts/simulacra/)
    - [chibi-tts and chibi-yomi (Japanese)](/posts/chibi-tts-and-chibi-yomi/)
    - [chibi-asr (Japanese)](/posts/chibi-asr/)
