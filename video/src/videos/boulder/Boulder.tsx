// BOULDER short: the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { BOULDER_FRAMES, boulderWorld } from "./world";
export { BOULDER_FRAMES };

export const BoulderShort: React.FC = () => {
  const w = useOnce(() => boulderWorld(), "boulder (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} style={{ accent: ["CRACK!"] }} />
    </AbsoluteFill>
  );
};
