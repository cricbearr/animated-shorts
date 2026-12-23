// LOOKBENCH (visual cohesion and cinematic stylisation, 2026-12-23): its own entry file, so production neither sees nor pays for it.
//   npx remotion render src/videos/lookbench/index.ts LookBench out/x.mp4 --props '{"look":"A"}'   looks: A production | B refined materials and light | C cinematic
import React from "react";
import { AbsoluteFill, Composition, getInputProps } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import type { Look } from "./looks";
import { FRAMES, lookWorld } from "./world";
const LookBench: React.FC = () => { const w = useOnce(() => lookWorld((getInputProps() as { look?: Look }).look ?? "A"), "lookbench"); return <AbsoluteFill>{w ? <Stage world={w} /> : null}</AbsoluteFill>; };
export const Root: React.FC = () => <Composition id="LookBench" component={LookBench} durationInFrames={FRAMES} fps={30} width={1080} height={1920} />;
