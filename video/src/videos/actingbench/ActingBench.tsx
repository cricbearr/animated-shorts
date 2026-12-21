// CHARACTER ACTING BENCH composition: the world (world.ts), the dialogue clip under tests 3+4, and the labels.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { benchWorld } from "./world";
import { TOTAL, SEGS, SEGS_FOCUS, TOTAL_FOCUS, SEGS_WALKVAL, TOTAL_WALKVAL, Seg, segIn } from "./story";

export const ACTINGBENCH_FRAMES = TOTAL;
export const ACTINGFOCUS_FRAMES = TOTAL_FOCUS;
export const WALKVAL_FRAMES = TOTAL_WALKVAL;

const Label: React.FC<{ list: Seg[] }> = ({ list }) => {
  const f = useCurrentFrame(), s = segIn(list)(f);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 90, fontFamily: "Montserrat, Helvetica, Arial, sans-serif" }}>
      <div style={{ background: "rgba(0,0,0,0.62)", color: "white", padding: "18px 34px", borderRadius: 18, textAlign: "center", maxWidth: 980 }}>
        <div style={{ fontSize: 44, fontWeight: 800 }}>{s.title}</div>
        <div style={{ fontSize: 38, fontWeight: 800, marginTop: 8, color: s.old && s.id !== "loop" ? "#ff8a7a" : "#8dff9a" }}>{s.id === "loop" ? s.oldLabel : s.old ? s.oldLabel ?? "CURRENT RIG" : "PROPOSED"}</div>
      </div>
    </AbsoluteFill>
  );
};

const Bench: React.FC<{ list: Seg[]; label: string }> = ({ list, label }) => {
  const world = useOnce(() => benchWorld(list), label);
  const talks = list.filter((s) => s.id === "talk");
  return (
    <AbsoluteFill>
      {world ? <Stage world={world} /> : null}
      {talks.map((s) => <Sequence key={s.a} from={s.a} durationInFrames={s.b - s.a}><Audio src={staticFile("actingbench/dialogue.wav")} /></Sequence>)}
      <Label list={list} />
    </AbsoluteFill>
  );
};
export const CharacterActingBench: React.FC = () => <Bench list={SEGS} label="character acting bench" />;
/** the focused follow-up to v2: overhead reach within the proportions, the rope with it, orientation-aware feet, rear poses */
export const CharacterActingFocus: React.FC = () => <Bench list={SEGS_FOCUS} label="character acting focus" />;
/** curved-walk validation: one loop through every orientation at walking pace, then the other way round slowly */
export const CharacterWalkValidation: React.FC = () => <Bench list={SEGS_WALKVAL} label="curved walk validation" />;
