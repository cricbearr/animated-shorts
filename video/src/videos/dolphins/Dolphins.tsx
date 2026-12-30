// "How to Find Your Way Home in Fog" (Roshan Tales, short 3): the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { DOLPHINS_FRAMES, dolphinsWorld } from "./world";
export { DOLPHINS_FRAMES };

export const DolphinsShort: React.FC = () => {
  const w = useOnce(() => dolphinsWorld(), "dolphins (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} />
    </AbsoluteFill>
  );
};
