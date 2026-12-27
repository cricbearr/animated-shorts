// DONKEY short: the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { DONKEY_FRAMES, donkeyWorld } from "./world";
export { DONKEY_FRAMES };

export const DonkeyShort: React.FC = () => {
  const w = useOnce(() => donkeyWorld(), "donkey (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} />
    </AbsoluteFill>
  );
};
