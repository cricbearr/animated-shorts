// "How to Find Your Way Home in Fog" (Roshan Tales, short 3): the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { SPEECH } from "./story";
import { DOLPHINS_FRAMES, dolphinsWorld } from "./world";
export { DOLPHINS_FRAMES };
/** the last word leaves before the fog has closed, so that the loop starts on a clean picture */
const SHOWN = WORDS.map((w, i) => (i === WORDS.length - 1 ? ([w[0], w[1], 63.12] as (typeof WORDS)[number]) : w));

export const DolphinsShort: React.FC = () => {
  const f = useCurrentFrame();
  const w = useOnce(() => dolphinsWorld(), "dolphins (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      {/* in the last shot the words stand lower, so that BEST MAN on his sash can be read */}
      <Captions words={SHOWN} style={{ y: f >= SPEECH ? 0.84 : 0.7 }} />
    </AbsoluteFill>
  );
};
