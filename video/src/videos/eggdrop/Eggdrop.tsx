// EGGDROP short: the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { eggWorld, EGGDROP_FRAMES } from "./world";
export { EGGDROP_FRAMES };

export const EggdropShort: React.FC = () => {
  const w = useOnce(() => eggWorld(), "eggdrop (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} style={{ accent: ["hole,", "straight"] }} />
    </AbsoluteFill>
  );
};
