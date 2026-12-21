// chibi-asr in a worker, for the demo in the chibi-asr post. It loads the npm package as a reader's own page would.
// In: {type: "load"}, {type: "port", port} (the microphone's 16 kHz samples), {type: "start"}, {type: "stop"},
// {type: "audio", samples} (a whole clip at 16 kHz). Out: progress, loaded, level, partial, full, final, error.

// The npm package as jsDelivr serves it, file by file, so that its modules find their .wasm files beside them. The
// package fetches the model file from Hugging Face at the revision its catalog names.
import { load } from "https://cdn.jsdelivr.net/npm/chibi-runtime@0.3.0/js/asr.mjs";
import { resolve } from "https://cdn.jsdelivr.net/npm/chibi-runtime@0.3.0/js/index.mjs";

const RATE = 16000;
// A caption is written every 0.64 s of speech, which is the chunk the model was trained to read while streaming.
const PARTIAL_EVERY = 0.64 * RATE;
// How far the samples handled may lag the clock before a caption is skipped.
const LATE = 0.25;
const LONGEST = 20 * RATE;

let recognizer = null;
let parts = null;
let length = 0;
let sincePartial = 0;
let startedAt = 0;

function int16(chunks, total) {
  const out = new Int16Array(total);
  let at = 0;
  for (const chunk of chunks) {
    for (let i = 0; i < chunk.length; i++) out[at + i] = Math.max(-32768, Math.min(32767, Math.round(chunk[i] * 32767)));
    at += chunk.length;
  }
  return out;
}

async function loadModel() {
  const started = performance.now();
  const bytes = resolve("chibi-asr").file.size;
  recognizer = await load("chibi-asr", { progress: (fraction) => postMessage({ type: "progress", fraction, bytes }) });
  // The first recognition is slower: the browser compiles the busy code fully only once it has run.
  recognizer.recognize(new Int16Array(RATE / 2));
  postMessage({ type: "loaded", ms: performance.now() - started });
}

function recognize(samples) {
  const started = performance.now();
  const result = JSON.parse(recognizer.recognize(samples));
  postMessage({ type: "final", text: result.sel || result.ctc || "", kana: result.kana || "", ms: performance.now() - started,
                seconds: samples.length / RATE, samples }, [samples.buffer]);
}

function stop() {
  const clip = int16(parts ?? [], length);
  parts = null;
  if (clip.length > 0) recognize(clip);
  else postMessage({ type: "final", text: "", kana: "", ms: 0, seconds: 0, samples: clip }, [clip.buffer]);
}

function feed(samples) {
  if (!parts) return;
  if (length === 0) startedAt = performance.now() - (samples.length / RATE) * 1000;
  parts.push(samples);
  length += samples.length;
  sincePartial += samples.length;
  let peak = 0;
  for (const v of samples) peak = Math.max(peak, Math.abs(v));
  postMessage({ type: "level", peak, seconds: length / RATE });
  if (length >= LONGEST) {
    postMessage({ type: "full" });
    return;
  }
  if (sincePartial < PARTIAL_EVERY) return;
  // A caption is written over the whole recording so far, so it takes longer as the recording grows. On a slow device
  // the samples would then queue without end; a caption waits while the samples handled lag the clock.
  if ((performance.now() - startedAt) / 1000 - length / RATE > LATE) return;
  sincePartial = 0;
  postMessage({ type: "partial", text: JSON.parse(recognizer.stream(int16(parts, length))).ctc || "" });
}

onmessage = async ({ data }) => {
  try {
    if (data.type === "load") await loadModel();
    else if (data.type === "port") data.port.onmessage = ({ data: samples }) => feed(samples);
    else if (data.type === "start") [parts, length, sincePartial] = [[], 0, 0];
    else if (data.type === "stop") stop();
    else if (data.type === "audio") recognize(data.samples);
  } catch (error) {
    postMessage({ type: "error", message: String(error?.message ?? error) });
  }
};
