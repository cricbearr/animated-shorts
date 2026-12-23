// WHISPER short: the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { WHISPER_FRAMES, whisperWorld } from "./world";
export { WHISPER_FRAMES };

export const WhisperShort: React.FC = () => {
  const w = useOnce(() => whisperWorld(), "whisper (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} style={{ accent: ["next.", "barbershop,"] }} />
    </AbsoluteFill>
  );
};
