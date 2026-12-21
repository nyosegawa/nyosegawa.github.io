// Passes the microphone, in a 16 kHz AudioContext, to the MessagePort it is given, 1,024 samples (64 ms) at a time,
// and tells its own port the peak of each.
class Mic extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buffer = new Float32Array(1024);
    this.filled = 0;
    this.out = null;
    this.port.onmessage = ({ data }) => {
      if (data && data.port) this.out = data.port;
    };
  }

  process(inputs) {
    const channel = inputs[0] && inputs[0][0];
    if (!channel) return true;
    let i = 0;
    while (i < channel.length) {
      const take = Math.min(channel.length - i, this.buffer.length - this.filled);
      this.buffer.set(channel.subarray(i, i + take), this.filled);
      this.filled += take;
      i += take;
      if (this.filled === this.buffer.length) {
        if (this.out) {
          // The page draws the level from here, so that it keeps moving while the worker is busy recognizing.
          let peak = 0;
          for (const v of this.buffer) peak = Math.max(peak, Math.abs(v));
          this.port.postMessage({ peak });
          const copy = this.buffer.slice();
          this.out.postMessage(copy, [copy.buffer]);
        }
        this.filled = 0;
      }
    }
    return true;
  }
}

registerProcessor("mic", Mic);
