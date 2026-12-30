// "Eight World Leaders, One Dinner Bill" (Roshan Tales): the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { BILL_FRAMES, billWorld } from "./world";
export { BILL_FRAMES };
/** a leader's title is yellow when it is their turn */
const TITLES = ["king", "chancellor", "general", "prime", "minister", "queen", "emperor", "duchess", "president"];

export const BillShort: React.FC = () => {
  const w = useOnce(() => billWorld(), "bill (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} style={{ accent: TITLES }} />
    </AbsoluteFill>
  );
};
