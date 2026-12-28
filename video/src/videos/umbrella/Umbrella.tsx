// "Why He Cut a Hole in His Umbrella" (Roshan Tales, short 2): the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { UMBRELLA_FRAMES, umbrellaWorld } from "./world";
export { UMBRELLA_FRAMES };

export const UmbrellaShort: React.FC = () => {
  const w = useOnce(() => umbrellaWorld(), "umbrella (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} />
    </AbsoluteFill>
  );
};
