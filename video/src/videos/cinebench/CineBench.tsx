// CINEBENCH compositions. BenchNow = the published soup short, frames 262-606, from its own code. BenchDirected = the same words,
// sound, set, light and characters under one continuous camera. It uses the shared
// direction layer, and its fast turns get motion blur from Stage in any normal render.
import React from "react";
import { AbsoluteFill, Composition, Sequence, useCurrentFrame } from "remotion";
import { Stage, StageWorld, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "../soupbars/captions";
import { soupWorld } from "../soupbars/world";
import { directedWorld } from "./world";
import { A, B } from "./takes";

const Bench: React.FC<{ make: () => Promise<StageWorld>; label: string }> = ({ make, label }) => {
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
export const Root: React.FC = () => (
  <>
    <Composition id="BenchNow" component={BenchNow} durationInFrames={B - A} fps={30} width={1080} height={1920} />
    <Composition id="BenchDirected" component={BenchDirected} durationInFrames={B - A} fps={30} width={1080} height={1920} />
  </>
);
