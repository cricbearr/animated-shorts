// CHARACTER ACTING BENCH composition: the world (world.ts), the dialogue clip under tests 3+4, and the labels.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { benchWorld } from "./world";
import { TOTAL, SEGS, segAt, laneMoves } from "./story";

export const ACTINGBENCH_FRAMES = TOTAL;

const Label: React.FC = () => {
  const f = useCurrentFrame(), s = segAt(f), lf = f - s.a;
  const sub = s.id === "lane" && !s.old ? laneMoves(false).reduce((a, m) => (lf >= m.f0 - 10 ? m.label : a), laneMoves(false)[0].label) : "";
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 90, fontFamily: "Montserrat, Helvetica, Arial, sans-serif" }}>
      <div style={{ background: "rgba(0,0,0,0.62)", color: "white", padding: "18px 34px", borderRadius: 18, textAlign: "center", maxWidth: 960 }}>
        <div style={{ fontSize: 46, fontWeight: 800 }}>{s.title}</div>
        <div style={{ fontSize: 40, fontWeight: 800, marginTop: 8, color: s.old ? "#ff8a7a" : "#8dff9a" }}>{s.old ? "CURRENT RIG" : "PROPOSED"}</div>
        {sub ? <div style={{ fontSize: 32, marginTop: 8 }}>{sub}</div> : null}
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
