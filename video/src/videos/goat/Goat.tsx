// "How to Win an Argument You Already Lost" (Roshan Tales, short 4): the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { GOAT_FRAMES, goatWorld } from "./world";
export { GOAT_FRAMES };
export const GoatShort: React.FC = () => {
  const w = useOnce(goatWorld, "goat (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} />
    </AbsoluteFill>
  );
};
