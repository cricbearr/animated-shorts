// PENGUINS short: the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { PENGUINS_FRAMES, penguinsWorld } from "./world";
export { PENGUINS_FRAMES };

export const PenguinsShort: React.FC = () => {
  const w = useOnce(() => penguinsWorld(), "penguins (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} />
    </AbsoluteFill>
  );
};
