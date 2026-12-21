// chibi-asr in a worker, for the demo in the chibi-asr post. It loads the npm package as a reader's own page would.
// In: {type: "load"}, {type: "port", port} (the microphone's 16 kHz samples), {type: "start"}, {type: "stop"},
// {type: "audio", samples} (a whole clip at 16 kHz). Out: progress, loaded, partial, full, final, error.

// The npm package, file by file, so that its modules find their .wasm files beside them. The package fetches the model
// file from Hugging Face at the revision its catalog names.
import { load } from "https://cdn.jsdelivr.net/npm/chibi-runtime@0.4.0/js/asr.mjs";
import { resolve } from "https://cdn.jsdelivr.net/npm/chibi-runtime@0.4.0/js/index.mjs";

const RATE = 16000;
const LONGEST = 60 * RATE;

let recognizer = null;
// The recording being heard: the Listener, every sample for the play button, and what the utterances so far gave.
let hearing = null;

const int16 = (samples) => Int16Array.from(samples, (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767))));

/** The texts of the utterances as one line: a space where one does not end in punctuation. */
const joined = (texts) => texts.reduce((all, text) => (all && !/[。！？!?]$/u.test(all) ? `${all} ${text}` : all + text), "");

async function loadModel() {
  const started = performance.now();
  const bytes = resolve("chibi-asr").file.size;
  recognizer = await load("chibi-asr", { progress: (fraction) => postMessage({ type: "progress", fraction, bytes }) });
  // The first recognition is slower: the browser compiles the busy code fully only once it has run.
  recognizer.recognize(new Int16Array(RATE / 2));
  postMessage({ type: "loaded", ms: performance.now() - started });
}

/** A whole clip as one utterance. */
function recognize(samples) {
  const started = performance.now();
  const result = JSON.parse(recognizer.recognize(samples));
  const seconds = samples.length / RATE;
  postMessage({ type: "final", text: result.sel || result.ctc || "", kana: result.kana || "", ms: performance.now() - started,
                seconds, heard: seconds, samples }, [samples.buffer]);
}

/** What the listener gave for a stretch of the recording: the utterances that ended in it, and the caption. */
function take({ utterances, partial }) {
  for (const utterance of utterances) {
    hearing.texts.push(utterance.text);
    hearing.kanas.push(utterance.kana);
    hearing.ms += utterance.ms;
    hearing.heard += utterance.end - utterance.start;
  }
  if (utterances.length === 0 && partial === hearing.partial) return;
  hearing.partial = partial;
  postMessage({ type: "partial", said: joined(hearing.texts), text: partial });
}

function start() {
  // The listener ends an utterance where the speaker pauses, and gives its final text there.
  hearing = { listener: recognizer.listen(), samples: [], received: 0, texts: [], kanas: [], ms: 0, heard: 0, partial: "" };
}

function feed(samples) {
  if (!hearing) return;
  const pcm = int16(samples);
  hearing.samples.push(pcm);
  hearing.received += pcm.length;
  take(JSON.parse(hearing.listener.push(pcm)));
  if (hearing.received >= LONGEST) postMessage({ type: "full" });
}

function stop() {
  if (!hearing) return;
  take(JSON.parse(hearing.listener.finish()));
  hearing.listener.free();
  const samples = new Int16Array(hearing.received);
  let at = 0;
  for (const pcm of hearing.samples) {
    samples.set(pcm, at);
    at += pcm.length;
  }
  postMessage({ type: "final", text: joined(hearing.texts), kana: hearing.kanas.join(" "), ms: hearing.ms, seconds: hearing.received / RATE,
                heard: hearing.heard, samples }, [samples.buffer]);
  hearing = null;
}

onmessage = async ({ data }) => {
  try {
    if (data.type === "load") await loadModel();
    else if (data.type === "port") data.port.onmessage = ({ data: samples }) => feed(samples);
    else if (data.type === "start") start();
    else if (data.type === "stop") stop();
    else if (data.type === "audio") recognize(data.samples);
  } catch (error) {
    postMessage({ type: "error", message: String(error?.message ?? error) });
  }
};
