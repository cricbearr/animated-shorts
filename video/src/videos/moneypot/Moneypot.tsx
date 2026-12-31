// MONEYPOT short: the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { MONEYPOT_FRAMES, moneypotWorld } from "./world";
export { MONEYPOT_FRAMES };

export const MoneypotShort: React.FC = () => {
  const w = useOnce(() => moneypotWorld(), "moneypot (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} style={{ accent: ["shrinks."] }} />
    </AbsoluteFill>
  );
};
