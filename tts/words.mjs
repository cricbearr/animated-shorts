// Word timings for the animation pipeline: voice.wav -> words.json  [{w, s, e}] (seconds).
// Usage: node words.mjs <voice.wav> <words.json>
// Downloads the Whisper model from Hugging Face on first run into ../models/ (not committed).
import { pipeline, env } from "@huggingface/transformers";
import fs from "node:fs";
env.cacheDir = new URL("../models/", import.meta.url).pathname;
// Run with NODE_USE_ENV_PROXY=1 in the cloud workspace so the model download uses the proxy.

const [wavPath, outPath] = process.argv.slice(2);
const readWav = (p) => {
  const b = fs.readFileSync(p);
  const ch = b.readUInt16LE(22), sr = b.readUInt32LE(24), bits = b.readUInt16LE(34);
  let off = 12;
  while (b.toString("ascii", off, off + 4) !== "data") off += 8 + b.readUInt32LE(off + 4);
  const len = b.readUInt32LE(off + 4), start = off + 8, n = len / (bits / 8) / ch;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (let c = 0; c < ch; c++) { const j = start + (i * ch + c) * (bits / 8); v += bits === 32 ? b.readFloatLE(j) : b.readInt16LE(j) / 32768; }
    out[i] = v / ch;
  }
  return { sr, out };
};
const resample = (x, from, to) => {
  if (from === to) return x;
  const r = from / to, y = new Float32Array(Math.floor(x.length / r));
  for (let i = 0; i < y.length; i++) y[i] = x[Math.floor(i * r)];
  return y;
};
const asr = await pipeline("automatic-speech-recognition", "onnx-community/whisper-base_timestamped", { dtype: "fp32" });
const { sr, out } = readWav(wavPath);
const r = await asr(resample(out, sr, 16000), { return_timestamps: "word", chunk_length_s: 30, stride_length_s: 5 });
const words = r.chunks.map((c) => ({ w: c.text.trim(), s: +c.timestamp[0].toFixed(3), e: +(c.timestamp[1] ?? c.timestamp[0]).toFixed(3) }));
fs.writeFileSync(outPath, JSON.stringify(words, null, 1));
console.log(`${words.length} words -> ${outPath}. Hand-check the timings: the video is timed to them.`);
