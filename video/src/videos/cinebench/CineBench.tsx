// CINEBENCH compositions. BenchNow = the published soup short, frames 262-606, from its own code. BenchDirected = the same words,
// sound, set, light and characters under one continuous camera. BenchSamples = the same, with every fast frame drawn at several moments:
// the Mac script averages them into true motion blur (captions stay sharp). Registered in this folder's index.ts, not in src/Root.tsx.
import React from "react";
import { AbsoluteFill, Composition, Freeze, Sequence, useCurrentFrame } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "../soupbars/captions";
import { soupWorld } from "../soupbars/world";
import { directedWorld } from "./world";
import { A, B, SAMPLES } from "./takes";

const Bench: React.FC<{ make: typeof directedWorld; label: string }> = ({ make, label }) => {
  const f = useCurrentFrame(), w = useOnce(() => make(), label);
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} at={f + A} /> : null}
      <Sequence from={-A}><Captions words={WORDS} /></Sequence>
    </AbsoluteFill>
  );
};
export const BenchNow: React.FC = () => <Bench make={soupWorld} label="cinebench now" />;
export const BenchDirected: React.FC = () => <Bench make={directedWorld} label="cinebench directed" />;
const COUNTS = Array.from({ length: B - A }, (_, i) => SAMPLES.filter((s) => s.f === A + i).length); // read by the Mac script
export const BenchSamples: React.FC<{ counts: number[] }> = () => {
  const s = SAMPLES[useCurrentFrame()], w = useOnce(() => directedWorld(), "cinebench samples");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} at={s.t} /> : null}
      <Freeze frame={s.f}><Captions words={WORDS} /></Freeze>
    </AbsoluteFill>
  );
};
export const Root: React.FC = () => (
  <>
    <Composition id="BenchNow" component={BenchNow} durationInFrames={B - A} fps={30} width={1080} height={1920} />
    <Composition id="BenchDirected" component={BenchDirected} durationInFrames={B - A} fps={30} width={1080} height={1920} />
    <Composition id="BenchSamples" component={BenchSamples} defaultProps={{ counts: COUNTS }} durationInFrames={SAMPLES.length} fps={30} width={1080} height={1920} />
  </>
);
