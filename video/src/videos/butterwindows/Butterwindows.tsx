// BUTTERWINDOWS short: the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { BUTTERWINDOWS_FRAMES, butterwindowsWorld } from "./world";
export { BUTTERWINDOWS_FRAMES };

export const ButterwindowsShort: React.FC = () => {
  const w = useOnce(() => butterwindowsWorld(), "butterwindows (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} style={{ accent: ["arrow."] }} />
    </AbsoluteFill>
  );
};
