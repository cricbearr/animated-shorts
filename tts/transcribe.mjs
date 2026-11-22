// Transcribe segment WAVs to check pronunciation. Usage: node transcribe.mjs <audioDir> <ids...>
import { pipeline, env } from "@huggingface/transformers";
import fs from "node:fs";
env.localModelPath = new URL("../models/", import.meta.url).pathname; // repo-root/models (not committed; see README)
env.allowRemoteModels = false;

const [dir, ...ids] = process.argv.slice(2);
const asr = await pipeline("automatic-speech-recognition", "whisper", { dtype: "q8" });

const readWav = (p) => {
  const b = fs.readFileSync(p);
  const sr = b.readUInt32LE(24), bits = b.readUInt16LE(34);
  let off = 12;
  while (b.toString("ascii", off, off + 4) !== "data") off += 8 + b.readUInt32LE(off + 4);
  const len = b.readUInt32LE(off + 4), start = off + 8;
  const n = len / (bits / 8);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = bits === 32 ? b.readFloatLE(start + i * 4) : b.readInt16LE(start + i * 2) / 32768;
  return { sr, out };
};
const resample = (x, from, to) => {
  if (from === to) return x;
  const r = from / to, y = new Float32Array(Math.floor(x.length / r));
  for (let i = 0; i < y.length; i++) y[i] = x[Math.floor(i * r)];
  return y;
};
for (const id of ids) {
  const { sr, out } = readWav(`${dir}/seg${String(id).padStart(2, "0")}.wav`);
  const r = await asr(resample(out, sr, 16000), { chunk_length_s: 30 });
  console.log("TX", id, r.text.trim());
}
