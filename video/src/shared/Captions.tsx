// Burned-in word captions (the reference format: one word at a time, white heavy sans, black outline, hard swap,
// centred at ~70 % of the height, below the characters' faces and chests). Every short shows them.
// 2026-12-13 (RETENTION.md 4f / 5): y 0.64 -> 0.70 and stroke 12 -> 16, measured on the reference's burglar short.
// Data: `video/src/videos/<name>/captions.ts`, generated from shorts/<name>/voice/words.json by
//   python3 video/scripts/make_captions.py <name>
// Font: Montserrat (OFL, video/public/fonts/), loaded once with delayRender so no frame renders with a fallback font.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/** [text, startSec, endSec]; text may hold 1-3 words (the generator merges tiny words and split tokens). */
export type CaptionWord = [string, number, number];

const FAMILY = "CaptionMontserrat";
let fontPromise: Promise<void> | null = null;
const loadFont = () => {
  if (!fontPromise) {
    const face = new FontFace(FAMILY, `url(${staticFile("fonts/Montserrat-VF.ttf")})`, { weight: "100 900" });
    fontPromise = face.load().then((f) => { (document.fonts as any).add(f); });
  }
  return fontPromise;
};

export type CaptionStyle = {
  /** vertical centre of the word, fraction of the frame height */
  y: number;
  /** font size in px at 1080 wide */
  size: number;
  /** outline width in px at 1080 wide */
  stroke: number;
  /** words that should flash yellow (lower-case, no punctuation) -- use sparingly: numbers and the punch word */
  accent: string[];
  /** hide a word this long after it ends if the next word is late (s) */
  hold: number;
};
const DEFAULT: CaptionStyle = { y: 0.70, size: 92, stroke: 16, accent: [], hold: 0.35 };

const clean = (t: string) => t.toLowerCase().replace(/[^a-z0-9']/g, "");

export const Captions: React.FC<{ words: CaptionWord[]; style?: Partial<CaptionStyle> }> = ({ words, style }) => {
  const f = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const [handle] = useState(() => delayRender("caption font"));
  useEffect(() => { loadFont().then(() => continueRender(handle)).catch(() => continueRender(handle)); }, [handle]);
  // test stills can switch captions off: --props '{"captions":false}'
  if ((getInputProps() as { captions?: boolean }).captions === false || !words.length) return null;
  const s = { ...DEFAULT, ...(style ?? {}) };
  const t = f / fps;
  // the active word: last one that has started; shown until the next starts (or end + hold if the next is late)
  let i = -1;
  for (let k = 0; k < words.length; k++) { if (words[k][1] <= t + 1e-6) i = k; else break; }
  if (i < 0) return null;
  const [text, , end] = words[i];
  const next = words[i + 1];
  const off = next ? t >= next[1] : false;
  if (off || t > end + s.hold) return null;
  const k = width / 1080;
  const accent = s.accent.includes(clean(text));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{
        position: "absolute", left: 40 * k, right: 40 * k, top: `${s.y * 100}%`, transform: "translateY(-50%)",
        textAlign: "center", fontFamily: `${FAMILY}, sans-serif`, fontWeight: 800, fontSize: s.size * k,
        lineHeight: 1.05, color: accent ? "#ffe14a" : "#ffffff", letterSpacing: 0.5 * k,
        WebkitTextStroke: `${s.stroke * k}px #000000`, paintOrder: "stroke fill",
        textShadow: `0 ${4 * k}px ${10 * k}px rgba(0,0,0,0.35)`,
      }}>{text}</div>
    </AbsoluteFill>
  );
};
