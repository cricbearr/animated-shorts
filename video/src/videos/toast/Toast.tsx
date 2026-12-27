// "He Eats Breakfast on a 10-Foot Table" (Roshan Tales, pilot 1): the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { TOAST_FRAMES, toastWorld } from "./world";
export { TOAST_FRAMES };

export const ToastShort: React.FC = () => {
  const w = useOnce(() => toastWorld(), "toast (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} />
    </AbsoluteFill>
  );
};
