---
title: "I Asked Japan's Weather Agency About Handling Forecasts in Our App, and Got a Very Thorough Answer"
og_title: "I Asked Japan's\\nWeather Agency About\\nForecasts in Our App"
description: "I sent the Japan Meteorological Agency annotated screenshots of our unreleased app and asked whether its weather display needs a forecasting license. Here is what they said about grouping icons, naming places and an AI character talking about the weather, and how we are fixing the app."
date: 2026-12-24
tags: [天気予報, 気象業務法, アプリ開発, LLM, アニミュ]
author: 逆瀬川ちゃん
lang: en
---

Hi there! This is Sakasegawa ([@gyakuse](https://x.com/gyakuse)) from [Simulacra Inc.](https://simulacra.jp)!

Today I'd like to write about the time I asked the Japan Meteorological Agency (JMA) how our app should handle weather forecasts.

<!--more-->

## Weather forecasts and licenses in Japan

On December 23, Kyodo News reported that [JMA had pointed out to Apple that its weather forecast service was suspected of violating the Meteorological Service Act](https://news.yahoo.co.jp/articles/fcb7444803691c485bc561479c3552619492bca7) (in Japanese). The report is based on people familiar with the matter, and says Apple is expected to obtain a license soon. It does not say which display or which processing was the problem.

In Japan, anyone other than JMA who provides weather forecasts as an ongoing service needs a license from the agency's Director-General. This is set by the Meteorological Service Act, and it applies to free services too.

On the other hand, you don't need a license just to pass on a forecast that JMA or a licensed operator has issued. JMA's [FAQ](https://www.jma.go.jp/jma/kishou/minkan/q_a_m.html) (in Japanese) says that explaining or reposting a forecast needs no license, because you are not publishing a prediction of your own.

It wasn't clear to us, though, whether this still covers turning the forecast into an icon, putting it next to the name of a city, or having an AI character say "looks like rain tomorrow." We had written to JMA about this a month earlier.

## The weather in Animyu

We are building an app called [Animyu](https://animyu.app/?utm_source=nyosegawa.com&utm_campaign=jma-weather-inquiry). You talk with an AI partner by chat or by call, and leave your plans and research to them.

<div><a class="link-card" href="https://animyu.app/?utm_source=nyosegawa.com&amp;utm_campaign=jma-weather-inquiry" target="_blank" rel="noopener noreferrer"><span class="link-card-text"><span class="link-card-title"><strong>animyu</strong></span><span class="link-card-desc">An app where you talk with an AI partner by chat or by call. Open for pre-registration.</span><span class="link-card-site"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm5.9 7.25h-2.42a12.6 12.6 0 0 0-.9-4.36 6.52 6.52 0 0 1 3.32 4.36ZM8 1.6c.5.6 1.7 2.4 1.97 5.65H6.03C6.3 4 7.5 2.2 8 1.6ZM1.5 8.75h2.42c.08 1.6.4 3.1.9 4.36A6.52 6.52 0 0 1 1.5 8.75Zm2.42-1.5H1.5a6.52 6.52 0 0 1 3.32-4.36c-.5 1.26-.82 2.76-.9 4.36ZM8 14.4c-.5-.6-1.7-2.4-1.97-5.65h3.94C9.7 12 8.5 13.8 8 14.4Zm2.58-1.29c.5-1.26.82-2.76.9-4.36h2.42a6.52 6.52 0 0 1-3.32 4.36Z"/></svg>animyu.app</span></span><span class="link-card-thumb"><img src="https://animyu.app/front/card.jpg" alt="" loading="lazy"></span></a></div>

It isn't a weather app, but the weather turns up all over it. The home screen shows the current weather and temperature, and when it rains, it rains outside the window too. The calendar shows the weather for each day. And your partner says things like "It's clear tonight."

Even after reading the public documents, though, I couldn't tell with confidence how the law treats these displays and conversations. In particular, I found nothing about an AI character talking about the weather in its own words.

So I decided to ask before the public release.

## The inquiry

JMA [takes questions about forecasting licenses by email](https://www.jma.go.jp/jma/kishou/minkan/kyoka.html) (in Japanese). The desk is the Information Utilization Promotion Division (情報利用推進課).

On November 23, I sent 11 questions and a 9-page PDF of annotated screenshots. Here are some of the actual pages, in Japanese.

![The page for the home screen. Numbers mark the current weather, the sky outside the window and the character's line, each with a note on what it is based on](/img/jma-weather-inquiry/before-home.png)

I numbered everything on the screen that shows the weather, and put the original JMA values beside it. I also wrote down what we don't do, such as "the name of the observation station and the time are not shown on the screen."

This is the page for the calendar.

![The page for the calendar. JMA's forecast is "cloudy, rain from early afternoon to evening", but the screen only says "cloudy"](/img/jma-weather-inquiry/before-week.png)

Number 2 shows a day when JMA's forecast is "cloudy, rain from early afternoon to evening" and the screen only says "cloudy" (くもり). JMA has more than 100 weather codes, so we had grouped them into six to fit a small screen.

![The page listing the data we fetch and the table that turns weather codes into six words](/img/jma-weather-inquiry/data-table.png)

I also put on one page which data we fetch, how often, and how we convert it.

The PDF also covered what the screens would look like if we switched to Google's Weather API, and a chat where the character answers with the forecast.

![The page for the chat. The user asks "What's the weather tomorrow?" and the character gives the forecast in its own words](/img/jma-weather-inquiry/before-chat.png)

## Waiting for the reply

Two days later I got a reply saying they had received it. When I asked how it was going in December, they told me they were going through the material as well, and that they would answer the first four questions that week.

The next day, answers to all 11 questions arrived. They were very thorough.

- Each question had its own conclusion and reason
- They had looked at the screens, and explained with a specific weather code
- They kept "needs a license" and "would be preferable" apart
- Where something wasn't allowed, they even wrote how to show it without a license

Thank you so much to everyone who worked on the answers!!

## The answers

Here are the answers, summarized in my own words.

They are about the displays we described in our material. A similar display in a different situation may be judged differently, so for your own app, please read JMA's documents and ask the desk if you need to.

### Showing the weather

| What I asked about | Summary of the answer |
|---|---|
| Turning a forecast into an icon without changing its meaning | A change of format, not processing |
| Grouping weather codes into six | Changes the meaning of the original forecast, so it needs a license |
| Showing an area's forecast as the weather of the city the user chose | Regarded as an original forecast. Without a license, show it as the forecast for the "Tokyo Region" (東京地方) |
| Showing a 3-hourly forecast as "the weather now" | Preferable to make clear it is a forecast issued earlier, so that it isn't taken for an observation |
| Showing a temperature observed by AMeDAS without place or time | Preferable to state the station and the time of observation |
| Changing the view outside the window to match the weather | A visual effect, not an original forecast |
| Showing the source when the weather is tapped | Can be considered one way to do it |

The answer was that releasing the display as it was would need a license, for two reasons: how we grouped the weather codes, and how we named the area.

On the weather codes, they gave the example of showing "cloudy, later rain" as "cloudy," and explained that this changes the meaning of the original forecast.

On the area, JMA's forecast is issued for an area as wide as the "Tokyo Region." Writing it as "the weather in Chiyoda City" means giving a forecast finer than the one JMA issued.

Making it rain outside the window was fine, since it is a visual effect.

### Using a third-party weather API

I also asked about getting a third party's forecast through an API, such as Google's Weather API.

| What I asked about | Summary of the answer |
|---|---|
| Showing the forecast from the API as it is | Redistribution, no license needed |
| Turning it directly into words or icons, or showing temperatures as whole numbers | Does not in itself make it an original forecast |
| Grouping the weather types into six | Contains our own interpretation, so a license is considered necessary |
| Showing the forecast for one representative point as the weather of the whole city | Changes the meaning of the forecast, so it needs a license |

The thinking is the same as for JMA's own data. For attribution, you follow the terms of the API and its data provider.

### An AI character talking about the weather

These are the answers about the character talking about the weather by chat or by call.

| What I asked about | Summary of the answer |
|---|---|
| Rephrasing the forecast in the character's words without changing its content | Within passing on a forecast, no license needed |
| A remark such as "Don't forget your umbrella" | A suggestion that uses the forecast, not an original forecast |
| Saying a time range from the forecast, such as "early afternoon to evening" | Fine when used as it is |
| Not naming the source during a conversation | Preferable that users can check the source somewhere in the app |

A character may say "Tomorrow will be cloudy, with a 60% chance of rain in the forecast." It may suggest an umbrella, too. If the weather we hand to the character has been grouped into six, though, the same problem as on the screen applies.

The thing to watch is warnings. In Japan, only JMA may issue weather warnings as a rule, and warning people that a serious disaster may happen could be regarded as issuing your own. LLMs sometimes exaggerate a forecast when they rephrase it, so this needs an instruction in the prompt.

### The JSON on JMA's website

I think many people have built something with the forecast JSON on JMA's website. They told me about that as well.

The JSON is made for convenience, to display the website, and is not intended for other uses. Its specification and terms of use are not published, and it may change without notice.

If you use it, plan for it to stop working suddenly.

## Changing the display

Based on the answers, we are rebuilding the display so that it doesn't change the meaning of the original forecast.

![The design we are building. The home screen names the area of the forecast, the observation station and the time. Tapping the weather opens the 3-hourly forecast and the source. The calendar uses the agency's own words](/img/en/jma-weather-inquiry/after.jpg)

First, we stopped grouping into six. JMA's website has a short phrase for every weather code, so we use those as they are.

| Weather code | JMA's forecast text | What we showed when I asked | What we will show |
|---|---|---|---|
| 111 | Clear, cloudy late at night | Mostly clear | Clear, cloudy later |
| 212 | Cloudy, rain from early afternoon to evening | Cloudy | Cloudy, occasional scattered showers later |
| 101 | Clear, sometimes cloudy | Mostly clear | Partly cloudy |

We drew more icons too, combining a cloud with an umbrella or the sun with a cloud.

The home screen will name the area of the forecast, and the station and time of the observed temperature. Tapping the weather opens the time the forecast was issued, the 3-hourly weather and the source.

Until now, we gave the character a single word such as "clear" or "rain." From now on we will give it JMA's forecast text as it is. With more to go on, it can say things like "Looks like it'll rain until dawn."

Please note that JMA has not reviewed this new design. We are making these changes on our own judgment, based on their answers.

## Tips for asking

For anyone stuck on something similar, here is what I'm glad I did.

- Read the [FAQ](https://www.jma.go.jp/jma/kishou/minkan/q_a_m.html) first (in Japanese). It was updated on December 17, and has an entry on suggesting umbrellas and clothes. That alone may well settle your question
- Put the original data values next to your screenshots. It makes clear what you changed and how
- Don't ask "is this screen okay?" as a whole. Split it into icons, place names, temperatures and the source, so the answer tells you what to fix
- Send it well before your release. JMA's page also says that questions about whether a license is needed can take time, because they have to be judged carefully. Ours took 17 days

Fukutoh Construction's post, [AIに「天気予報できるんか？」と聞いたら、気象庁と協議することになった件](https://www.fukutoh.co.jp/ai%E3%81%AB%E3%80%8C%E5%A4%A9%E6%B0%97%E4%BA%88%E5%A0%B1%E3%81%A7%E3%81%8D%E3%82%8B%E3%82%93%E3%81%8B%EF%BC%9F%E3%80%8D%E3%81%A8%E8%81%9E%E3%81%84%E3%81%9F%E3%82%89%E3%80%81%E6%B0%97%E8%B1%A1%E5%BA%81/) (in Japanese), is about consulting JMA before publishing a page that uses Google's Weather API. It helped me a lot.

## Summary

- Even if you compute no predictions, grouping the weather or attaching a finer place name can change the meaning of the forecast and require a license
- As long as the content of the forecast doesn't change, we were told an AI character may put it in its own words, and may suggest an umbrella
- When in doubt, put your screens next to the original data and ask before you release

Animyu is open for pre-registration. If you're interested, please sign up at [animyu.app](https://animyu.app/?utm_source=nyosegawa.com&utm_campaign=jma-weather-inquiry)!

## References

- Japan Meteorological Agency (in Japanese)
    - [FAQ on forecasting licenses](https://www.jma.go.jp/jma/kishou/minkan/q_a_m.html)
    - [The forecasting license system](https://www.jma.go.jp/jma/kishou/minkan/kyoka.html)
    - [About the JMA website (terms of use)](https://www.jma.go.jp/jma/kishou/info/coment.html)
    - [How the Act applies to foreign companies that provide forecasts (PDF)](https://www.jma.go.jp/jma/kishou/minkan/tekiyou.pdf)
- News
    - [アップル天気予報、無許可か　気象庁指摘で近く取得へ (Kyodo News, in Japanese)](https://news.yahoo.co.jp/articles/fcb7444803691c485bc561479c3552619492bca7)
- Weather API
    - [Weather API policies (Google Maps Platform)](https://developers.google.com/maps/documentation/weather/policies)
- Another company's inquiry
    - [AIに「天気予報できるんか？」と聞いたら、気象庁と協議することになった件 (Fukutoh Construction, in Japanese)](https://www.fukutoh.co.jp/ai%E3%81%AB%E3%80%8C%E5%A4%A9%E6%B0%97%E4%BA%88%E5%A0%B1%E3%81%A7%E3%81%8D%E3%82%8B%E3%82%93%E3%81%8B%EF%BC%9F%E3%80%8D%E3%81%A8%E8%81%9E%E3%81%84%E3%81%9F%E3%82%89%E3%80%81%E6%B0%97%E8%B1%A1%E5%BA%81/)
- Animyu
    - [animyu](https://animyu.app/?utm_source=nyosegawa.com&utm_campaign=jma-weather-inquiry)
    - [Call demo](https://animyu.app/demo/)
- Related post
    - [I Started a Company!!](/en/posts/simulacra/)
