// CHARACTER ACTING BENCH composition: the world (world.ts), the dialogue clip under tests 3+4, and the labels.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { benchWorld } from "./world";
import { TOTAL, SEGS, segAt } from "./story";

export const ACTINGBENCH_FRAMES = TOTAL;

const Label: React.FC = () => {
  const f = useCurrentFrame(), s = segAt(f);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 90, fontFamily: "Montserrat, Helvetica, Arial, sans-serif" }}>
      <div style={{ background: "rgba(0,0,0,0.62)", color: "white", padding: "18px 34px", borderRadius: 18, textAlign: "center", maxWidth: 980 }}>
        <div style={{ fontSize: 44, fontWeight: 800 }}>{s.title}</div>
        <div style={{ fontSize: 38, fontWeight: 800, marginTop: 8, color: s.old ? "#ff8a7a" : "#8dff9a" }}>{s.old ? s.oldLabel ?? "CURRENT RIG" : "PROPOSED"}</div>
      </div>
    </AbsoluteFill>
  );
};

export const CharacterActingBench: React.FC = () => {
  const world = useOnce(benchWorld, "character acting bench");
  const talks = SEGS.filter((s) => s.id === "talk");
  return (
    <AbsoluteFill>
      {world ? <Stage world={world} /> : null}
      {talks.map((s) => <Sequence key={s.a} from={s.a} durationInFrames={s.b - s.a}><Audio src={staticFile("actingbench/dialogue.wav")} /></Sequence>)}
      <Label />
    </AbsoluteFill>
  );
};
