// The demo in the chibi-tts post: a text read aloud in the page by chibi-tts, with chibi-yomi deciding the readings and
// the accents. It follows the TTS tab of chibi-runtime's own page (web/tts.mjs), and loads the npm package as a reader's
// own page would.

// The npm package as jsDelivr serves it, file by file, so that its modules find their .wasm files beside them.
const PACKAGE = "https://cdn.jsdelivr.net/npm/chibi-runtime@0.1.0";

// The model files the package's catalog names, kept beside this file and so served by the page's own host, where no
// CORS check applies. Left to itself the package fetches them from Hugging Face, which redirects to its CDN; the browser
// then sends "Origin: null", and only "Access-Control-Allow-Origin: *" (which the CDN sends) or "null" passes. A reader's
// browser extension rewrote that header to the page's origin, and the download failed. The package checks these copies
// against its catalog's sizes and SHA-256 as it does the Hub's files.
const MODELS = new URL("models", import.meta.url).href;

const EXAMPLES = [
  "はじめまして、これはブラウザの中で動く、小さな音声合成のモデルです。",
  "今日は何をしますか？ 一緒に散歩に行きませんか？",
  "雨が降ってきたので、飴を買いに行った。橋の端を、箸を持って歩く。",
  "2、3日で1500円の本が届きます。電話番号は03-1234-5678です。",
  "まもなく、二番線に電車がまいります。黄色い線の内側まで、お下がりください。",
];
const VOICES = ["mio", "yamato"];

const TEMPLATE = `
<div class="cd-card">
  <textarea class="cd-writing" name="text" spellcheck="false" maxlength="400" aria-label="読み上げるテキスト" placeholder="読み上げる日本語のテキスト"></textarea>
  <div class="cd-panel" hidden>
    <div class="cd-panel-head"><span>読みとアクセント</span><span>H 高い · L 低い · F 高く、次で下がる</span></div>
    <div class="cd-phonemes"></div>
  </div>
  <div class="cd-strip">
    <div class="cd-idle" aria-hidden="true">
      <span class="cd-idle-play"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z"/></svg></span>
      <span class="cd-idle-wave"></span>
    </div>
    <div class="cd-loading" hidden>
      <span class="cd-spinner" aria-hidden="true"></span>
      <div class="cd-loading-body">
        <div class="cd-loading-line"><span class="cd-loading-label"></span><span class="cd-loading-count"></span></div>
        <div class="cd-bar" role="progressbar" aria-label="モデルの読み込み" aria-valuemin="0" aria-valuemax="100"><div class="cd-bar-fill"></div></div>
      </div>
    </div>
    <div class="cd-clip" hidden>
      <button class="cd-icon cd-play" type="button" name="play" aria-label="再生する" title="再生する">
        <svg class="cd-when-paused" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z"/></svg>
        <svg class="cd-when-playing" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1.2"/><rect x="14" y="4.5" width="4" height="15" rx="1.2"/></svg>
      </button>
      <canvas class="cd-wave" aria-hidden="true"></canvas>
      <a class="cd-icon" data-name="download" download="chibi-tts.wav" aria-label="WAVで保存する" title="WAVで保存する">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>
      </a>
    </div>
    <dl class="cd-metrics"></dl>
    <button class="cd-toggle" type="button" name="phonemes" aria-expanded="false">読みを見る</button>
  </div>
  <div class="cd-controls">
    <div class="cd-seg" role="radiogroup" aria-label="声"></div>
    <label class="cd-speed">速度<input type="range" name="speed" min="0.7" max="1.4" step="0.05" value="1"><output>x1.00</output></label>
    <div class="cd-end"><button class="cd-primary" type="button" name="speak">読み上げる</button></div>
  </div>
</div>
<nav class="cd-chips" aria-label="例"><span class="cd-chips-label">例</span><div class="cd-chip-row"></div></nav>
<p class="cd-status" role="status"></p>
<audio hidden></audio>`;

/** 16-bit PCM WAVE. */
function wave(samples, rate) {
  const view = new DataView(new ArrayBuffer(44 + 2 * samples.length));
  const text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF"); view.setUint32(4, 36 + 2 * samples.length, true); text(8, "WAVE"); text(12, "fmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, rate, true);
  view.setUint32(28, 2 * rate, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, "data");
  view.setUint32(40, 2 * samples.length, true);
  samples.forEach((v, i) => view.setInt16(44 + 2 * i, Math.max(-32768, Math.min(32767, Math.round(v * 32767))), true));
  return new Blob([view], { type: "audio/wav" });
}

function drawWave(canvas, samples) {
  const ratio = devicePixelRatio || 1;
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const g = canvas.getContext("2d");
  g.scale(ratio, ratio);
  g.fillStyle = getComputedStyle(canvas).color;
  const bars = Math.floor(width / 3);
  const step = samples.length / bars;
  for (let b = 0; b < bars; b++) {
    let peak = 0;
    for (let i = Math.floor(b * step); i < (b + 1) * step; i++) peak = Math.max(peak, Math.abs(samples[i]));
    const h = Math.max(1.5, peak * height);
    g.fillRect(b * 3, (height - h) / 2, 2, h);
  }
}

const milliseconds = (ms) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} 秒`);

function mount(root) {
  root.innerHTML = TEMPLATE;
  const $ = (selector) => root.querySelector(selector);
  const text = $("[name=text]");
  const speakButton = $("[name=speak]");
  const speed = $("[name=speed]");
  const audio = $("audio");
  const panel = $(".cd-panel");
  const toggle = $("[name=phonemes]");
  let speaker = null;
  let loading = null;
  let loadMs = null;
  let last = null;
  let voice = VOICES[0];
  let busy = false;

  const say = (message, error = false) => {
    $(".cd-status").textContent = message;
    $(".cd-status").classList.toggle("cd-error", error);
  };

  const show = () => {
    const rows = [
      ["読み込み", loadMs === null ? "–" : milliseconds(loadMs)],
      ["合成", last ? milliseconds(last.ms) : "–"],
      ["RTFx", last ? `${Math.round(last.seconds * 1000 / last.ms)}` : "–", true],
      ["音声", last ? `${last.seconds.toFixed(1)} 秒` : "–"],
    ];
    $(".cd-metrics").replaceChildren(...rows.map(([name, value, key]) => {
      const row = document.createElement("div");
      const term = Object.assign(document.createElement("dt"), { textContent: name });
      const data = Object.assign(document.createElement("dd"), { textContent: value, className: key ? "cd-key" : "" });
      row.append(term, data);
      return row;
    }));
  };

  /** Which of the three rows above the numbers shows: "idle" before the first clip, "loading", or the "clip". */
  const stage = (name) => {
    for (const row of ["idle", "loading", "clip"]) $(`.cd-${row}`).hidden = row !== name;
  };

  /** The loading row: what is happening, how much has arrived, and the bar; `fraction` null while that is unknown. */
  const meter = (label, fraction = null, count = "") => {
    $(".cd-loading-label").textContent = label;
    $(".cd-loading-count").textContent = count;
    $(".cd-loading").classList.toggle("cd-unknown", fraction === null);
    $(".cd-bar-fill").style.width = fraction === null ? "" : `${(100 * fraction).toFixed(1)}%`;
    if (fraction === null) $(".cd-bar").removeAttribute("aria-valuenow");
    else $(".cd-bar").setAttribute("aria-valuenow", String(Math.round(100 * fraction)));
  };

  /** The Speaker, loaded on the first press: the package, its WebAssembly modules and the two model files. */
  const loaded = () => {
    loading ??= (async () => {
      const started = performance.now();
      meter("モデルを読み込んでいます");
      const [{ load }, { load: loadReader }, { resolve }] = await Promise.all(
        ["tts", "yomi", "index"].map((module) => import(`${PACKAGE}/js/${module}.mjs`)));
      // The two model files download at once; the bar shows the bytes of both. A file kept from an earlier visit
      // reports nothing, and the bar then stays as it started.
      const files = { voice: { size: resolve("chibi-tts").file.size, got: 0 }, reader: { size: resolve("chibi-yomi").file.size, got: 0 } };
      const total = files.voice.size + files.reader.size;
      const megabytes = (bytes) => (bytes / 1e6).toFixed(1);
      const progress = (file) => (fraction) => {
        // The blog's host sends the files gzipped, with the compressed length: the fraction, counted in the bytes as they
        // are unpacked, then ends a few percent above 1.
        file.got = Math.min(1, fraction) * file.size;
        const got = files.voice.got + files.reader.got;
        meter(got < total ? "ダウンロードしています" : "モデルを読み込んでいます", got / total, `${megabytes(got)} / ${megabytes(total)} MB`);
      };
      // tts.mjs's load reports the voice model's bytes only, so the reader is loaded here, to report its own; load
      // awaits it with the voice model.
      const reader = loadReader("chibi-yomi", { base: MODELS, progress: progress(files.reader) });
      const made = await load("chibi-tts", { base: MODELS, reader, progress: progress(files.voice) });
      loadMs = performance.now() - started;
      return made;
    })();
    // A load that failed is tried again on the next press.
    loading.catch(() => { loading = null; });
    return loading;
  };

  const speak = async () => {
    const sentence = text.value.trim();
    if (busy) return;
    if (!sentence) {
      say("テキストを入力してください", true);
      return;
    }
    busy = true;
    speakButton.disabled = true;
    speakButton.classList.add("cd-busy");
    say("");
    try {
      if (!speaker) {
        stage("loading");
        speaker = await loaded();
        meter("合成しています", 1);
      }
      // The synthesis runs on this thread, so the page is painted before it starts.
      await new Promise((resolve) => setTimeout(resolve, 30));
      const started = performance.now();
      const result = speaker.speak(sentence, { voice, speed: Number(speed.value) });
      last = { ms: performance.now() - started, seconds: result.audio.length / result.sampleRate };
      URL.revokeObjectURL(audio.src);
      audio.src = URL.createObjectURL(wave(result.audio, result.sampleRate));
      $("[data-name=download]").href = audio.src;
      stage("clip");
      drawWave($(".cd-wave"), result.audio);
      $(".cd-phonemes").replaceChildren(...result.phonemes.map(({ sentence: read, text: phones }) => {
        const item = document.createElement("div");
        item.append(Object.assign(document.createElement("div"), { className: "cd-sentence", textContent: read }),
                    Object.assign(document.createElement("div"), { className: "cd-phones", textContent: phones }));
        return item;
      }));
      show();
      // A browser may refuse to play where the load took longer than it counts the press for; the play button then starts it.
      audio.play().catch(() => {});
    } catch (error) {
      stage(last ? "clip" : "idle");
      say(`${speaker ? "合成" : "モデルの読み込みが"}できませんでした: ${error?.message ?? error}`, true);
    } finally {
      busy = false;
      speakButton.disabled = false;
      speakButton.classList.remove("cd-busy");
    }
  };

  text.value = EXAMPLES[0];
  $(".cd-seg").replaceChildren(...VOICES.map((name) => {
    const button = Object.assign(document.createElement("button"), { type: "button", textContent: name, className: name === voice ? "cd-on" : "" });
    button.setAttribute("role", "radio");
    button.setAttribute("aria-checked", String(name === voice));
    button.addEventListener("click", () => {
      voice = name;
      for (const other of $(".cd-seg").children) {
        other.classList.toggle("cd-on", other === button);
        other.setAttribute("aria-checked", String(other === button));
      }
    });
    return button;
  }));
  $(".cd-chip-row").replaceChildren(...EXAMPLES.map((example) => {
    const chip = Object.assign(document.createElement("button"), { type: "button", className: "cd-chip",
                                                                   textContent: example.slice(0, 14) + (example.length > 14 ? "…" : "") });
    chip.addEventListener("click", () => {
      text.value = example;
      speak();
    });
    return chip;
  }));
  speakButton.addEventListener("click", speak);
  text.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) speak();
  });
  speed.addEventListener("input", () => { $(".cd-speed output").textContent = `x${Number(speed.value).toFixed(2)}`; });
  toggle.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute("aria-expanded", String(!panel.hidden));
  });
  $("[name=play]").addEventListener("click", () => (audio.paused ? audio.play() : audio.pause()));
  audio.addEventListener("play", () => $("[name=play]").classList.add("cd-playing"));
  audio.addEventListener("pause", () => $("[name=play]").classList.remove("cd-playing"));
  show();
}

mount(document.getElementById("chibi-demo"));
