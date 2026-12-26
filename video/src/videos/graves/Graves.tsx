// GRAVES short: the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { GRAVES_FRAMES, gravesWorld } from "./world";
export { GRAVES_FRAMES };

export const GravesShort: React.FC = () => {
  const w = useOnce(() => gravesWorld(), "graves (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} />
    </AbsoluteFill>
  );
};
