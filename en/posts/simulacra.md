---
title: "I Started a Company!!"
description: "I have restarted Simulacra Inc. This post covers what we want to hold on to in building a world where people and AI can stay close for good, and what we are building now."
date: 2026-12-13
tags: [Simulacra, 音声アシスタント, AI]
author: 逆瀬川ちゃん
lang: en
---

Hi there! This is Sakasegawa ([@gyakuse](https://x.com/gyakuse))!

I have an announcement today. As the title says, I started a company!!

I want to build a world where people and AI can stay close for good, so I'd be really happy if you cheered us on.

[Simulacra Inc. (simulacra.jp)](https://simulacra.jp)

<p style="font-size: 0.85em; color: var(--color-dim);">Note: the company was founded in 2023, and we recently restarted it. There is an AI startup from the University of Tokyo with the same name, but it is a different company (we get a lot of emails meant for them, sorry!).</p>

<!--more-->

## I want to build an AI partner

In an earlier post ([10個のAIアプリケーションと3個のAIエージェントを1人で開発してみた](https://zenn.dev/sakasegawa/articles/2a7119364775e7), in Japanese), I wrote this:

> Because I wanted an "AI partner", something like the hands and feet of the AI assistant I was developing. My dream is to be able to do everything I do together with AI.

That feeling hasn't changed, even now in 2026. In fact, around 2013 I was building a voice conversation system for elderly care based on Live2D. What I want to do hasn't changed much then or now. I want to make things that make people's lives more fun and more convenient.

Compared with back then, a lot has moved forward. In the second half of 2026, agents that stay with you and even reach out on their own, like Meta's Muse and OpenAI's dots, appeared one after another. The competition has become fierce.

Even so, I'm going to do it. I don't believe there is only one right strategy for the experience of being with an AI. I believe there are many approaches. Of course, I'd also be fine with a world where Muse is wildly popular. Some other app might take off, or it might be the one we make. Either way, there is one thing I care about most.

## Making sure everyone can stay with their AI partner

No service is guaranteed to run forever. We can't promise that ours will either. That means a sudden farewell to your AI partner is always possible. It's sad when that happens because of a company's circumstances. As long as a company runs on capital, it can't fully escape that fate, but I want to avoid it as much as I can.

So in the services we launch from now on, we want to hold on to these three things:

- Make it easy to move to another service at any time
- Publish our models and other pieces so that other developers can use them too
- If we ever close a service, publish the system on GitHub or elsewhere in a form you can run locally

## What I'm doing so everyone can stay with their AI partner

### speech.cpp

<https://github.com/nyosegawa/speech.cpp>

I recently built [speech.cpp](https://github.com/nyosegawa/speech.cpp), a runtime for speech. Quite a lot of people use it (thank you as always for the bug reports!).

It supports Mac / Linux / Windows and runs easily even without Python or CUDA. Many speech synthesis (TTS) models such as Qwen3-TTS and Irodori-TTS, and speech recognition (STT) models such as Qwen3-ASR and ReazonSpeech, run fast and light on it. It can also serve as an OpenAI-compatible server. I'm working hard so that people who want to build their own AI assistant, or software that uses speech recognition, don't get stuck on the speech side. See [the speech.cpp post](/en/posts/speech-cpp/) for details.

### irodori-cpu

<https://github.com/nyosegawa/irodori-cpu>

[irodori-cpu](https://github.com/nyosegawa/irodori-cpu) is an Irodori-TTS runtime made for Muse. It's a super light one that runs on Muse's VM.

Simply put, I use Muse, wanted it to have a voice, and had installed speech.cpp, but I thought it would be great if it were blazing fast on Muse's VM, so I made this. On a 4-vCPU AMD EPYC with no GPU, Irodori-TTS v5-Small-MF makes 2.7 seconds of speech per second, about 7 times faster than speech.cpp on the CPU. It's a single binary, so if you use Muse, please give it a try!

### ASIST

<https://github.com/nyosegawa/asist>

Actually, I'm also quietly building a fully open source assistant. [ASIST](https://asist-agent.com/) is a voice assistant for the desktop that backchannels while you talk and answers with cards. It's still experimental, but I packed a lot of small details into it, so if you want to build a voice conversation assistant, the implementation should be a useful reference ([the ASIST post](/en/posts/asist-realtime-voice-assistant/)).

## The app we're building

At the company, we're building an AI assistant app where a character helps you with all sorts of things and talks with you on calls.

![An image of talking with a character AI assistant](/img/simulacra/character-assistant.jpg)

## The small models we're building

We're also building Japanese models small enough to run inside the browser: speech recognition, speech synthesis, and a chat model that talks as a character. The goal for all of them is to run on your own machine without sending anything to a server.

We plan to publish them next week!

## Some odd research, too

Once a character has a voice, you start wanting to see her talk, too. So lately I've also been making things like this.

![When the 3D model on the left turns its head or blinks, the illustration on the right moves the same way](/img/simulacra/upper-body.gif)

When you move the 3D model on the left, the drawing on the right comes out in real time. A small model that has learned only to draw this one character draws every frame from things like the 3D model's surface directions and depth.

For example, only the 3D model on the left is told to blink. When the shape of the 3D model's eyelids changes, the model properly draws closed eyes.

It's quite small, with only 8.17M parameters.

With a full-body model I made a little earlier, I've even had her dance.

![Following the 3D model on the left, the character on the right steps and does a full spin](/img/simulacra/full-body.gif)

I did just have her dance, but what I really want is something like this: a character reading a book in the corner of the screen who glances up from the book and looks at you when you call her name.

## Accepted into NVIDIA Inception and AWS Activate

To keep training these models and building our services, we've been accepted into [NVIDIA Inception](https://www.nvidia.com/en-us/startups/), NVIDIA's program for startups, and [AWS Activate](https://aws.amazon.com/startups/credits), AWS's program for startups. We're grateful.

## Summary

- I restarted Simulacra Inc. We're building a world where people and AI can stay close for good
- So that nobody has to part with their AI partner because of a service's circumstances, we make it easy to move, publish our models, and when we close something, publish it in a form that runs locally
- For that, we're building a character AI assistant and small models that run on your own machine

If you'd like to get in touch, feel free to send a DM on [X](https://x.com/gyakuse) or reach out via [simulacra.jp](https://simulacra.jp/)!

## References

- [Simulacra Inc.](https://simulacra.jp)
- [10個のAIアプリケーションと3個のAIエージェントを1人で開発してみた (Japanese)](https://zenn.dev/sakasegawa/articles/2a7119364775e7)
- Open source
    - [speech.cpp](https://github.com/nyosegawa/speech.cpp)
    - [irodori-cpu](https://github.com/nyosegawa/irodori-cpu)
    - [ASIST](https://asist-agent.com/)
- Related posts
    - [Building speech.cpp, a Speech Synthesis and Recognition Engine for Voice Conversation](/en/posts/speech-cpp/)
    - [I Built a Voice Assistant for the Desktop](/en/posts/asist-realtime-voice-assistant/)
