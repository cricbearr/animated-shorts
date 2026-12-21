// SOUPBARS short: the shared stylized renderer + burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { soupWorld, SOUPBARS_FRAMES } from "./world";
export { SOUPBARS_FRAMES };

export const SoupbarsShort: React.FC = () => {
  const w = useOnce(soupWorld, "soupbars (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} style={{ accent: ["flakes"] }} />
    </AbsoluteFill>
  );
};
