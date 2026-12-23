// RICHBENCH (visual quality benchmark, 2026-12-23): its own entry file, so production neither sees nor pays for it.
//   npx remotion render src/videos/richbench/index.ts RichBench out/x.mp4 --props '{"look":"now"}'   looks: now | dim | mat | new
import React from "react";
import { AbsoluteFill, Composition, getInputProps } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import type { Look } from "./looks";
import { FRAMES, richWorld } from "./world";
const RichBench: React.FC = () => { const w = useOnce(() => richWorld((getInputProps() as { look?: Look }).look ?? "now"), "richbench"); return <AbsoluteFill>{w ? <Stage world={w} /> : null}</AbsoluteFill>; };
export const Root: React.FC = () => <Composition id="RichBench" component={RichBench} durationInFrames={FRAMES} fps={30} width={1080} height={1920} />;
