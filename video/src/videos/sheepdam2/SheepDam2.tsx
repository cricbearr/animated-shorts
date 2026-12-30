// SHEEP DAM short, second opening (a test: only frames 0-124 differ from `sheepdam`, see shorts/sheepdam2/SCRIPT.md): the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { SHEEPDAM_FRAMES, sheepdamWorld } from "./world";
export const SHEEPDAM2_FRAMES = SHEEPDAM_FRAMES;

export const Sheepdam2Short: React.FC = () => {
  const w = useOnce(() => sheepdamWorld(), "sheepdam2 (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} />
    </AbsoluteFill>
  );
};
