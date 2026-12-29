// SHEEP DAM short: the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { SHEEPDAM_FRAMES, sheepdamWorld } from "./world";
export { SHEEPDAM_FRAMES };

export const SheepdamShort: React.FC = () => {
  const w = useOnce(() => sheepdamWorld(), "sheepdam (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} />
    </AbsoluteFill>
  );
};
