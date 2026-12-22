// Motion blur by averaging: `counts[i]` consecutive pictures in `dir` become frame i in `out` (used by cinebench_mac.mjs).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
export const average = (dir, counts, out) => {
  const files = fs.readdirSync(dir).filter((x) => /\.(jpe?g|png)$/.test(x)).sort((a, b) => Number(a.match(/(\d+)\D*$/)[1]) - Number(b.match(/(\d+)\D*$/)[1]));
  const total = counts.reduce((a, b) => a + b, 0); if (files.length !== total) throw new Error(`${files.length} pictures for ${total} moments`);
  let at = 0;
  counts.forEach((n, i) => {
    const mine = files.slice(at, at + n).map((x) => path.join(dir, x)), to = path.join(out, `${String(i).padStart(5, "0")}.png`); at += n;
    const mix = n > 1 ? ["-filter_complex", `${mine.map((_, k) => `[${k}:v]format=gbrp[s${k}]`).join(";")};${mine.map((_, k) => `[s${k}]`).join("")}mix=inputs=${n},format=rgb24`] : [];
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...mine.flatMap((x) => ["-i", x]), ...mix, "-frames:v", "1", to], { stdio: ["ignore", "inherit", "inherit"] });
  });
};
