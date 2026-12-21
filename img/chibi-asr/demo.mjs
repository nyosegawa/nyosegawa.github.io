// The demo in the chibi-asr post: the microphone, or a sample clip, written down in the page by chibi-asr. It follows the
// ASR tab of chibi-runtime's own page (web/asr.mjs): while recording, the streaming CTC shows the utterance so far, and
// where the speaker pauses recognize gives its rescored text and its reading. The model runs in demo.worker.mjs.

const SAMPLE = new URL("sample.wav", import.meta.url).href;
const RATE = 16000;
// The samples in one message from mic.worklet.js.
const CHUNK = 1024;
// How long the microphone stays open after "止める" is pressed.
const TAIL_MS = 400;
// How long a press waits to hear that the microphone is refused before it starts to fetch the model.
const REFUSAL_MS = 300;
// Changed with demo.worker.mjs and mic.worklet.js, so that a browser does not pair this file with older copies of them.
const VERSION = 3;

const MIC = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/></svg>`;

const TEMPLATE = `
<div class="cd-card">
  <div class="cd-heard" aria-live="polite">
    <p class="cd-heard-text"><span class="cd-placeholder">話した言葉がここに出ます</span><span class="cd-said"></span><span class="cd-saying"></span></p>
    <p class="cd-heard-kana"></p>
  </div>
  <div class="cd-strip">
    <div class="cd-idle" aria-hidden="true">
      <span class="cd-idle-play">${MIC}</span>
      <span class="cd-idle-wave"></span>
    </div>
    <div class="cd-loading" hidden>
      <span class="cd-spinner" aria-hidden="true"></span>
      <div class="cd-loading-body">
        <div class="cd-loading-line"><span class="cd-loading-label"></span><span class="cd-loading-count"></span></div>
        <div class="cd-bar" role="progressbar" aria-label="モデルの読み込み" aria-valuemin="0" aria-valuemax="100"><div class="cd-bar-fill"></div></div>
      </div>
    </div>
    <div class="cd-live" hidden>
      <span class="cd-rec" aria-hidden="true"></span>
      <canvas class="cd-level" aria-hidden="true"></canvas>
      <span class="cd-seconds">0.0 秒</span>
    </div>
    <div class="cd-clip" hidden>
      <button class="cd-icon cd-play" type="button" name="play" aria-label="再生する" title="再生する">
        <svg class="cd-when-paused" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z"/></svg>
        <svg class="cd-when-playing" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1.2"/><rect x="14" y="4.5" width="4" height="15" rx="1.2"/></svg>
      </button>
      <canvas class="cd-wave" aria-hidden="true"></canvas>
    </div>
    <dl class="cd-metrics"></dl>
  </div>
  <div class="cd-controls">
    <button class="cd-toggle" type="button" name="sample">サンプルの音声で試す</button>
    <div class="cd-end"><button class="cd-primary" type="button" name="record">マイクで話す</button></div>
  </div>
</div>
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
  samples.forEach((v, i) => view.setInt16(44 + 2 * i, v, true));
  return new Blob([view], { type: "audio/wav" });
}

/** A canvas sized to its box, cleared, and the width and height to draw in. */
function prepared(canvas) {
  const ratio = devicePixelRatio || 1;
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const g = canvas.getContext("2d");
  g.scale(ratio, ratio);
  g.fillStyle = getComputedStyle(canvas).color;
  return { g, width, height };
}

/** The peaks of a clip as bars 2 px wide, 3 px apart. `peaks` are 0 to 1, as many as there are bars or fewer. */
function drawBars(canvas, peaks, fromRight = false) {
  const { g, width, height } = prepared(canvas);
  const bars = Math.floor(width / 3);
  const shown = peaks.slice(-bars);
  const offset = fromRight ? bars - shown.length : 0;
  shown.forEach((peak, b) => {
    const h = Math.max(1.5, Math.min(1, peak) * height);
    g.fillRect((offset + b) * 3, (height - h) / 2, 2, h);
  });
}

function drawWave(canvas, samples) {
  const bars = Math.floor(canvas.getBoundingClientRect().width / 3);
  const step = samples.length / bars;
  drawBars(canvas, Array.from({ length: bars }, (_, b) => {
    let peak = 0;
    for (let i = Math.floor(b * step); i < (b + 1) * step; i++) peak = Math.max(peak, Math.abs(samples[i]));
    return peak / 32768;
  }));
}

/** Any audio file as 16 kHz mono 16-bit samples. */
async function decode(bytes) {
  const decoded = await new OfflineAudioContext(1, RATE, RATE).decodeAudioData(bytes);
  const offline = new OfflineAudioContext(1, Math.ceil(decoded.duration * RATE), RATE);
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start();
  const rendered = (await offline.startRendering()).getChannelData(0);
  return Int16Array.from(rendered, (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767))));
}

const milliseconds = (ms) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} 秒`);

function mount(root) {
  root.innerHTML = TEMPLATE;
  const $ = (selector) => root.querySelector(selector);
  const recordButton = $("[name=record]");
  const sampleButton = $("[name=sample]");
  const audio = $("audio");
  let worker = null;
  let loading = null;
  let loadMs = null;
  let last = null;
  let mic = null;
  let busy = false;
  let levels = [];
  // What is waiting for the worker's final text.
  let finished = null;

  const say = (message, error = false) => {
    $(".cd-status").textContent = message;
    $(".cd-status").classList.toggle("cd-error", error);
  };

  const show = () => {
    const rows = [
      ["読み込み", loadMs === null ? "–" : milliseconds(loadMs)],
      ["認識", last ? milliseconds(last.ms) : "–"],
      // Over the audio that was read: the quiet between utterances is not.
      ["RTFx", last && last.ms > 0 ? `${Math.round(last.heard * 1000 / last.ms)}` : "–", true],
      ["音声", last ? `${last.seconds.toFixed(1)} 秒` : "–"],
    ];
    $(".cd-metrics").replaceChildren(...rows.map(([name, value, key]) => {
      const row = document.createElement("div");
      row.append(Object.assign(document.createElement("dt"), { textContent: name }),
                 Object.assign(document.createElement("dd"), { textContent: value, className: key ? "cd-key" : "" }));
      return row;
    }));
  };

  /** Which row sits above the numbers: "idle" before the first clip, "loading", "live" while recording, or the "clip". */
  const stage = (name) => {
    for (const row of ["idle", "loading", "live", "clip"]) $(`.cd-${row}`).hidden = row !== name;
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

  /** The text heard: `said` is settled, `saying` may still change, and the reading comes with the final text. */
  const heard = (said, saying = "", kana = "") => {
    $(".cd-placeholder").hidden = Boolean(said || saying);
    $(".cd-said").textContent = said;
    $(".cd-saying").textContent = saying;
    $(".cd-heard-kana").textContent = kana;
  };

  const answer = ({ data }) => {
    if (data.type === "partial") {
      // `said` is the utterances that have ended. A caption ends in 。 only because the audio stops there for now.
      if (mic) heard(data.said, data.text.replace(/[。、！？!?]+$/u, ""));
    } else if (data.type === "full") {
      if (mic) stopMic();
    } else if (data.type === "final") {
      finished?.resolve(data);
    } else if (data.type === "error") {
      finished?.reject(new Error(data.message));
    }
  };

  /** The worker with the model in it, loaded on the first press: the package, its WebAssembly module and the model file. */
  const loaded = () => {
    loading ??= new Promise((resolve, reject) => {
      const megabytes = (bytes) => (bytes / 1e6).toFixed(1);
      meter("モデルを読み込んでいます");
      worker = new Worker(new URL(`demo.worker.mjs?v=${VERSION}`, import.meta.url), { type: "module" });
      const starting = ({ data }) => {
        if (data.type === "progress") {
          meter(data.fraction < 1 ? "ダウンロードしています" : "モデルを読み込んでいます", data.fraction,
                `${megabytes(data.fraction * data.bytes)} / ${megabytes(data.bytes)} MB`);
        } else if (data.type === "loaded") {
          loadMs = data.ms;
          worker.removeEventListener("message", starting);
          worker.addEventListener("message", answer);
          resolve(worker);
        } else if (data.type === "error") {
          reject(new Error(data.message));
        }
      };
      worker.addEventListener("message", starting);
      worker.addEventListener("error", (event) => reject(new Error(event.message || "the worker did not start")));
      worker.postMessage({ type: "load" });
    });
    // A load that failed is tried again on the next press.
    loading.catch(() => {
      worker?.terminate();
      [worker, loading] = [null, null];
    });
    return loading;
  };

  /** The worker's final text for what `send` gives it. */
  const written = (send) => new Promise((resolve, reject) => {
    finished = { resolve, reject };
    send();
  }).finally(() => { finished = null; });

  const settle = (result, samples) => {
    last = { ms: result.ms, seconds: result.seconds, heard: result.heard };
    heard(result.text || "(聞き取れませんでした)", "", result.kana);
    URL.revokeObjectURL(audio.src);
    audio.src = URL.createObjectURL(wave(samples, RATE));
    stage("clip");
    drawWave($(".cd-wave"), samples);
    show();
  };

  const idle = () => {
    busy = false;
    sampleButton.disabled = false;
    recordButton.disabled = false;
    recordButton.classList.remove("cd-busy", "cd-recording");
    recordButton.textContent = "マイクで話す";
  };

  const failed = (what, error) => {
    stage(last ? "clip" : "idle");
    say(error?.whole ? error.message : `${what}: ${error?.message ?? error}`, true);
  };

  /** What to tell a reader whose microphone the page did not get. */
  const refusal = (error) => Object.assign(new Error(
    "マイクを使えませんでした。Xなどのアプリの中で開いているときは、SafariやChromeで開き直してください。" +
    `ブラウザで開いているときは、このページにマイクを許可してください。「サンプルの音声で試す」はマイクなしで使えます (${error.message})`), { whole: true });

  const closeMic = () => {
    mic?.stream.getTracks().forEach((track) => track.stop());
    mic?.context.close();
    mic = null;
  };

  async function stopMic() {
    if (mic.stopping) return;
    mic.stopping = true;
    recordButton.disabled = true;
    recordButton.classList.remove("cd-recording");
    recordButton.classList.add("cd-busy");
    recordButton.textContent = "認識しています";
    // The end of the last word is still on its way from the microphone when the button is pressed.
    await new Promise((resolve) => setTimeout(resolve, TAIL_MS));
    closeMic();
    try {
      const result = await written(() => worker.postMessage({ type: "stop" }));
      if (result.samples.length) settle(result, result.samples);
      else stage(last ? "clip" : "idle");
      say("");
    } catch (error) {
      failed("認識できませんでした", error);
    } finally {
      idle();
    }
  }

  async function startMic() {
    if (busy) return;
    busy = true;
    sampleButton.disabled = true;
    recordButton.disabled = true;
    recordButton.classList.add("cd-busy");
    audio.pause();
    say("");
    // Made within the press, which is when a browser lets a context start; the microphone is asked for at once too.
    const context = new AudioContext({ sampleRate: RATE });
    let stream = null;
    try {
      const asking = navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      // An app's own browser refuses the microphone at once, without asking (X's on an iPhone, 2026-12-21). The model
      // is fetched only once that has not happened, so that a reader there does not wait for 30 MB to be told so.
      const refused = asking.then(() => null, (error) => error);
      const early = await Promise.race([refused, new Promise((resolve) => setTimeout(resolve, REFUSAL_MS, null))]);
      if (early) throw refusal(early);
      if (!worker) stage("loading");
      await loaded();
      try {
        stream = await asking;
      } catch (late) {
        throw refusal(late);
      }
      await context.audioWorklet.addModule(new URL(`mic.worklet.js?v=${VERSION}`, import.meta.url));
      const node = new AudioWorkletNode(context, "mic");
      node.port.onmessage = ({ data }) => {
        levels.push(data.peak);
        drawBars($(".cd-level"), levels, true);
        $(".cd-seconds").textContent = `${(levels.length * CHUNK / RATE).toFixed(1)} 秒`;
      };
      const pipe = new MessageChannel();
      node.port.postMessage({ port: pipe.port1 }, [pipe.port1]);
      worker.postMessage({ type: "port", port: pipe.port2 }, [pipe.port2]);
      worker.postMessage({ type: "start" });
      // The worklet runs only while connected to the output; a gain of 0 keeps the microphone out of the speakers.
      const silent = context.createGain();
      silent.gain.value = 0;
      context.createMediaStreamSource(stream).connect(node).connect(silent).connect(context.destination);
      await context.resume();
      mic = { stream, context };
      levels = [];
      heard("", "");
      stage("live");
      drawBars($(".cd-level"), levels, true);
      $(".cd-seconds").textContent = "0.0 秒";
      recordButton.disabled = false;
      recordButton.classList.remove("cd-busy");
      recordButton.classList.add("cd-recording");
      recordButton.textContent = "止める";
      say("話してください。60秒で自動的に止まります");
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop());
      context.close();
      failed(worker ? "録音を始められませんでした" : "モデルを読み込めませんでした", error);
      idle();
    }
  }

  async function trySample() {
    if (busy) return;
    busy = true;
    sampleButton.disabled = true;
    recordButton.disabled = true;
    audio.pause();
    say("");
    try {
      if (!worker) stage("loading");
      const [samples] = await Promise.all([fetch(SAMPLE).then((r) => r.arrayBuffer()).then(decode), loaded()]);
      const kept = samples.slice();
      const result = await written(() => worker.postMessage({ type: "audio", samples }, [samples.buffer]));
      settle(result, kept);
      // A browser may refuse to play where the load took longer than it counts the press for; the play button then starts it.
      audio.play().catch(() => {});
    } catch (error) {
      failed(worker ? "認識できませんでした" : "モデルを読み込めませんでした", error);
    } finally {
      idle();
    }
  }

  recordButton.addEventListener("click", () => (mic ? stopMic() : startMic()));
  sampleButton.addEventListener("click", trySample);
  $("[name=play]").addEventListener("click", () => (audio.paused ? audio.play() : audio.pause()));
  audio.addEventListener("play", () => $("[name=play]").classList.add("cd-playing"));
  audio.addEventListener("pause", () => $("[name=play]").classList.remove("cd-playing"));
  show();
}

mount(document.getElementById("chibi-demo"));
