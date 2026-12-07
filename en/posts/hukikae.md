---
title: "I Built hukikae, a Tool That Dubs an Entire Video"
description: "hukikae takes one video and returns a dubbed version in another language, with the script, casting, voices, mix and lip movements all made for it. Here is a Japanese dub of Tears of Steel, how each stage works, and what it cost in time and money."
date: 2026-12-07
tags: [hukikae, 吹替, Gemini, 音声合成, リップシンク]
author: 逆瀬川ちゃん
lang: en
---

Hi! This is Sakasegawa ([@gyakuse](https://x.com/gyakuse))!

I built hukikae, a tool that dubs an entire video into another language, and published it on GitHub!

<https://github.com/nyosegawa/hukikae>

Today I want to walk through how it works.

<!--more-->

## What I built

![hukikae](/img/hukikae/header.png)

[hukikae](https://github.com/nyosegawa/hukikae) takes a single video and hands back a dubbed version in another language. It does four things:

- Writes a dub script that fits the length and timing of every original line
- Picks a voice for each character that sounds close to the original actor, and has it read the lines
- Keeps the music and sound effects, and replaces only the dialogue
- Re-animates the mouths of the speakers on screen to match the new audio

By default it dubs into Japanese, and in the style of a Japanese theatrical dub of a Hollywood film: lively and a little over the top.

It's easiest to just watch it. This is the Blender Foundation open movie [Tears of Steel](https://mango.blender.org/) (12 minutes), dubbed into Japanese by hukikae.

<iframe
  width="100%"
  height="405"
  src="https://www.youtube.com/embed/7pD_xCHOnJA"
  title="Tears of Steel, Japanese dub (hukikae)"
  frameborder="0"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  allowfullscreen
></iframe>

[Watch on YouTube](https://www.youtube.com/watch?v=7pD_xCHOnJA)

Tears of Steel is released under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) ((CC) Blender Foundation | mango.blender.org). In this video the audio has been replaced with a Japanese dub and the speakers' mouths have been re-animated.

Using it is a single command:

```
uv run hukikae dub tears_of_steel.mp4 work/tos --remote
```

That produces `work/tos/output/dubbed_lipsync.mp4`. I run it from my laptop and send everything that needs a GPU to [Modal](https://modal.com). Tears of Steel took 56 minutes and about $4.8 (the breakdown is further down).

## Breaking down a dub

Making a dub involves quite a lot of work. Here are the steps a dubbing studio goes through, next to what hukikae does for each:

| Step | Dubbing studio | hukikae |
|---|---|---|
| Source | Receives the audio without dialogue (M&E) | Separates voices, music and effects |
| Script | A translator writes to the length of each line | Gemini watches the video and writes within a mora budget |
| Casting | Auditions voice actors | Candidate voices read the same lines and Gemini compares them with the original |
| Recording | Actors perform while watching the picture | Gemini TTS reads each line with an acting direction |
| Mix | Mixed to match the original level and space | Matches each speaker's level, the scene's reverb, and how far the music dips |
| Lips | (not usually done) | TBDub re-animates the mouths |

The important part is that none of these steps can start without knowing exactly when, who, and what was said. The script's timing, the original voice played during casting, where each line sits in the mix, the span of each lip-sync job: all of it comes from that. So the part of hukikae that took the most work isn't the translation at all. It's this timing.

![hukikae's stages](/img/en/hukikae/pipeline.png)

## Separating the voices from the music

What a dub really needs is the audio with the dialogue taken out. The industry calls it M&E (Music & Effects), and a real dub gets it from the distributor. All I have is the finished video, so the first job is to split it.

For that I use [Bandit v2](https://github.com/kwatcharasupat/bandit-v2), a model built to split film audio into dialogue, music and effects. There's a public checkpoint trained on [DnR v3](https://arxiv.org/abs/2407.07275), a dataset with dialogue in more than 30 languages.

Film audio doesn't split cleanly, though. Radio voices, shouting crowds, and lines spoken under loud music sometimes end up in the music or effects stem. If they stay there, you can faintly hear the original English behind the dub. So I run [Demucs](https://github.com/adefossez/demucs) (htdemucs) once more over the music and effects to pull out the voices hiding in them. Those voices become a hint in the timing step ("someone is speaking here too"), and the mix takes them out under the dub lines.

As an aside, Demucs on Apple's MPS returned loud clicks instead of voices. On a Mac it runs on the CPU (about two minutes for ten minutes of audio).

## When, who, and what

Now to get "when was what said" out of the dialogue stem. Here I combine two tools with very different strengths.

| | Good at | Bad at |
|---|---|---|
| Parakeet (speech recognition) | Precise time for every word | Overlapping voices, shouting, proper nouns |
| Gemini (watching the video) | Who said what and how, voices that are hard to hear | Precise times |

Parakeet ([parakeet-tdt-0.6b-v3](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3)) runs on my own [speech.cpp](https://github.com/nyosegawa/speech.cpp). Its word times are accurate, but it drops short replies said over another voice and voices buried in music. Gemini, on the other hand, watches the video and lists every line in order, including radio voices, off-screen voices and sighs, but its times are off by a few hundred milliseconds.

So the work is split: the words come from Gemini, and the times come from the audio. Gemini gets its own list of lines next to Parakeet's transcripts (of the dialogue stem, of the voices found in the music and effects, and of the original audio), and quotes the part of Parakeet's transcript that says each line. Even when the two write things differently (kanji versus kana, a misheard name), an LLM can match them by meaning, which is the nice part. The times of the quoted words become the line's times.

For the lines Parakeet missed, Gemini listens again to 30 seconds of audio at a time and says where each line is spoken. [Qwen3-ForcedAligner](https://huggingface.co/Qwen/Qwen3-ForcedAligner-0.6B-hf) then tightens those times to where the voice actually is.

At first I wrote rules that matched words by string similarity, but Thom turned into Tom, four turned into 4, and the rules kept piling up. Asking Gemini once, in one batch, gave shorter code and better results.

## Writing the script to fit

Once the times are known, so is how many seconds each line may take. Gemini watches the video and writes the script.

For Japanese, that length is given as a mora budget. A dub line can comfortably hold about 7.5 morae per second, so a two-second line means "write it in 15 morae or fewer". It counts morae because the number of kanji says nothing about how long a line takes to say (了解, "roger", is two characters but four morae). Gemini also writes the reading of each line in hiragana, and hukikae counts the morae again itself.

Along with the script, Gemini writes the characters' settings (how they refer to themselves, how they talk), the acoustics of each scene (outdoors, a small room, over the radio), and an acting direction for every line. The directions follow how loud the original is, so a line that was shouted gets a direction to shout.

And the part I cared about most: the Japanese script is written like a Japanese dub of a Hollywood film. The prompt says:

> 洋画の日本語吹替らしい言い回しにする(「やあ」「〜なんだ」「〜さ」「〜だぜ」「〜だろ？」のような吹替調の語尾や、大げさでテンポのよい言い回し)

(Roughly: "Use the phrasing of a Japanese dub of a foreign film: dub-style sentence endings and exaggerated, snappy delivery.")

A literal, subtitle-style translation read by TTS sounds surprisingly flat. A dub should be a little over the top.

Long videos are written in chapters of about five minutes, cut at a shot boundary with no voice within 0.6 seconds. Later chapters get the story so far and the known characters, so the way people talk and address each other stays the same to the end.

## Casting

With the script done, each character needs a voice. Gemini TTS has 115 voices for Japanese alone, each with a description of age and speaking style.

Casting works like a real audition. hukikae picks three candidates from the character's settings and has all three read the same lines. Gemini then hears them next to the original actor's voice (up to 12 seconds from the dialogue stem) and picks the best match. Its reasons are kept, so you can read them on the studio's cast screen.

![The cast screen](/img/en/hukikae/cast.jpg)

Voices already taken by another character are left out of the candidates, so two characters never share a voice. It's a small thing, but without it you get mysterious scenes where two people with the same voice talk to each other.

## Reading the lines and making them fit

Once the voices are set, Gemini TTS reads every line, along with the acting direction from the script and each character's base direction.

The first problem is that a reading can run longer than its slot. Those lines are tightened in this order:

1. Read it again with a direction to speak quickly, without pauses
2. If it's still more than 1.25 times the slot, have Gemini reword it shorter, keeping the core of the meaning
3. Finally, speed it up without changing the pitch (at most 1.6 times)

Whichever take fits shortest is used.

The second problem is misreadings. TTS occasionally misreads names and numbers, so each take is transcribed with Qwen3-ASR and compared with the script, and a take whose character error rate (CER) goes over 30% is read again. A take whose level against the original line is 8 dB or more off from the same speaker's other lines is also read again, with a direction to hold back or to project.

## Mixing

Now the lines go back at their original times, over the music and effects. Done carelessly, the dialogue floats on top of everything.

| What | How |
|---|---|
| Line level | Follows the original line's level, but stays within 6 dB of the median of the same speaker's lines within 30 seconds |
| Space | Reverb chosen from the scene acoustics in the script (none, light, medium, heavy) |
| Original voices left in the music and effects | The voices Demucs found are taken out, only during the original lines |
| Scenes where the original voice was buried in music | Music and effects are lowered to 6 dB under the dub line (by at most 12 dB) |
| Sighs and screams | Taken back from the original dialogue stem |
| Overall | Matched to the original's loudness, with a limiter at -1 dBFS |

I first lowered the music much more, but listening to it, the music pulled back too far and sounded unnatural. About 6 dB under, at most 12 dB, is where it sounded like a dub.

## Matching the lips

At this point the audio dub is finished. The last step re-animates the mouths of the speakers on screen.

First, hukikae decides whose mouth to move. [D-FINE](https://huggingface.co/ustc-community/dfine-small-coco) finds people, ByteTrack ([trackers](https://github.com/roboflow/trackers)) follows them through each shot, and [MediaPipe](https://github.com/google-ai-edge/mediapipe) gets the face landmarks and head pose. Gemini then sees a short clip and stills with the people labelled, and says who speaks each line.

The mouths are made with [TBDub](https://github.com/TaoLiveAIGC/TBDub), a production-oriented model built on [X-Dub](https://huggingface.co/KlingTeam/X-Dub): its video diffusion model is further trained for live action and distilled to run in a few steps ([paper](https://arxiv.org/abs/2609.06144)). I run the two-step Student model on up to four H100s on Modal.

Each face is cropped at 512x512 and 25 fps, sent with that person's dubbed audio, and pasted back into the original frames inside a feathered ellipse. Faces turned more than 60 degrees keep the original footage, because re-animating a mouth in profile tends to break more than it fixes.

One snag: the long-range MediaPipe face detector TBDub uses sometimes missed faces as large as the crops. hukikae patches TBDub to ask the short-range detector when the long-range one finds nothing.

## Fixing it in the studio

All of this runs automatically, but there are always scenes a person wants to look at and fix. For that I built a studio that runs in the browser.

![The review screen](/img/en/hukikae/review.jpg)

The picture, the original and dubbed waveforms, and the lines all sit on one timeline, and every line shows what was found on it (misread, sped up, running over a cut, too loud or too soft, a note from Gemini's review). Rewriting a line recounts its morae as you type, and Gemini can suggest three rewrites. "Update the audio" remakes only the takes and the mix of what changed.

Every edit in the studio is also a command:

```
uv run hukikae lines work/tos --check          # lines that need a look
uv run hukikae edit work/tos c01-034 --dub "信じろ。こいつがすべてを変えるんだ！"
uv run hukikae resume work/tos --until audio   # remake only what changed
```

The repository includes Agent Skills built on these commands, so you can also ask Claude Code or Codex to "go through the lines that need a look and fix them".

## Time and money

These are the numbers for dubbing Tears of Steel (12 minutes, 1920x800) with `--remote`, at December 2026 list prices.

| Item | Cost |
|---|---|
| Gemini | $3.43 |
| TBDub (H100) | about $1.1 |
| Separation (L40S) and tracking (T4) | about $0.3 |
| Total | about $4.8 |

The largest Gemini item is speaker assignment ($1.51), followed by the script ($0.75) and listening ($0.64). Speaker assignment grows with the number of shots. TTS took 137 calls and still came to only $0.05. TBDub's cost grows with how long the speakers face the camera.

The whole run took 56 minutes. Ten of them went to a single Gemini request in speaker assignment that never answered, waiting out its 600-second timeout.

## What it can't do yet

- Only English to Japanese has been checked properly. Other language pairs run to the end, but their line lengths and speech rates are estimates, and no native ear has listened to them yet
- Gemini TTS has a different number of voices per language. Chinese, Russian and a few others have only two, so characters share voices
- It doesn't dub songs
- It doesn't move the mouths of faces turned to the side

And of course, only dub video you have the rights to use.

## Wrap-up

- The heart of a dub isn't the translation but "when, who, and what". Taking the words from Gemini and the times from speech models gets you the best of both
- Chain the script, casting, retakes, mix and lips together, and a 12-minute short becomes a dub from a laptop in about an hour for about $4.8

## Appendix

### Picking up where it left off

Every stage writes its output atomically and is skipped when the output exists, so the same command resumes an interrupted run. When a line or a casting choice changes in the studio, `hukikae resume` remakes only what depends on it (TTS, the mix, the lip-sync jobs, the paste). Recasting a character remakes only that character's lines and lip-sync jobs.

### Licenses

hukikae itself is under the MIT License. The models and code it runs have their own licenses, listed under [License](https://github.com/nyosegawa/hukikae#license) in the README: the Bandit v2 checkpoint is CC BY-SA 4.0, Parakeet is CC BY 4.0, and TBDub and Qwen3-ASR are Apache-2.0.

## References

- [hukikae](https://github.com/nyosegawa/hukikae)
- [Tears of Steel](https://mango.blender.org/)
- Separation
    - [Bandit v2](https://github.com/kwatcharasupat/bandit-v2)
    - [A Generalized Bandsplit Neural Network for Cinematic Audio Source Separation](https://arxiv.org/abs/2309.02539)
    - [Remastering Divide and Remaster: A Cinematic Audio Source Separation Dataset with Multilingual Support](https://arxiv.org/abs/2407.07275)
    - [Demucs](https://github.com/adefossez/demucs)
- Speech recognition and timing
    - [speech.cpp](https://github.com/nyosegawa/speech.cpp)
    - [nvidia/parakeet-tdt-0.6b-v3](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3)
    - [Qwen/Qwen3-ASR-1.7B](https://huggingface.co/Qwen/Qwen3-ASR-1.7B)
    - [Qwen/Qwen3-ForcedAligner-0.6B](https://huggingface.co/Qwen/Qwen3-ForcedAligner-0.6B-hf)
- Tracking and lip sync
    - [D-FINE small (COCO)](https://huggingface.co/ustc-community/dfine-small-coco)
    - [roboflow/trackers](https://github.com/roboflow/trackers)
    - [MediaPipe](https://github.com/google-ai-edge/mediapipe)
    - [TBDub](https://github.com/TaoLiveAIGC/TBDub)
    - [TBDub: Production-Oriented Visual Dubbing](https://arxiv.org/abs/2609.06144)
    - [KlingTeam/X-Dub](https://huggingface.co/KlingTeam/X-Dub)
- Pricing
    - [Gemini API Pricing](https://ai.google.dev/gemini-api/docs/pricing)
    - [Modal Pricing](https://modal.com/pricing)
