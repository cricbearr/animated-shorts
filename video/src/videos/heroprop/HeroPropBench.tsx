// HEROPROPBENCH compositions (own entry point, index.ts; the main Root is untouched). PropStudio: each prop alone, draft against new.
// PropScene: frames of the production short with the new props; the draft's side of the comparison is EggdropShort itself.
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { EggdropShort, EGGDROP_FRAMES } from "../eggdrop/Eggdrop";
import { propScene } from "./scene";
import { STUDIO, labelAt, propStudio } from "./studio";
const tag = (t: string, side: "left" | "right" | "mid") => <div style={{ position: "absolute", top: 1560, left: side === "right" ? 540 : 0, width: side === "mid" ? 1080 : 540, textAlign: "center", font: "900 60px Montserrat, Arial Black, sans-serif", color: "#fff", WebkitTextStroke: "14px #1b1420", paintOrder: "stroke fill" }}>{t}</div>;
export const PropStudio: React.FC = () => { const f = useCurrentFrame(), w = useOnce(() => propStudio(), "hero prop studio"), { mode } = labelAt(f); return <AbsoluteFill>{w ? <Stage world={w} /> : null}{mode === "pair" ? <>{tag("DRAFT", "left")}{tag("NEW", "right")}</> : tag(mode === "old" ? "DRAFT" : "NEW", "mid")}</AbsoluteFill>; };
export const PropScene: React.FC = () => { const w = useOnce(() => propScene(), "hero props in the short"); return <AbsoluteFill>{w ? <Stage world={w} /> : null}</AbsoluteFill>; };
const C = { fps: 30, width: 1080, height: 1920 };
export const Root: React.FC = () => (<><Composition id="PropStudio" component={PropStudio} durationInFrames={STUDIO} {...C} /><Composition id="PropScene" component={PropScene} durationInFrames={EGGDROP_FRAMES} {...C} /><Composition id="DraftScene" component={EggdropShort} durationInFrames={EGGDROP_FRAMES} {...C} /></>);
