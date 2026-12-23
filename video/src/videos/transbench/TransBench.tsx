// TRANSBENCH compositions (own entry point, index.ts; the main Root is untouched): the same four pairs of moments, 4 s each, joined by our
// usual hard cut (TransCuts) and by the four techniques (TransJoins).
import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { Captions } from "../../shared/Captions";
import { Stage, useOnce } from "../../shared/render/Stage";
import { CLIPS, LEN, WORDS } from "./takes";
import { transWorld } from "./world";
const View: React.FC<{ cut: boolean }> = ({ cut }) => { const w = useOnce(() => transWorld(cut), "transition bench"); return <AbsoluteFill>{w ? <Stage world={w} /> : null}<Captions words={WORDS} /></AbsoluteFill>; };
const TransCuts: React.FC = () => <View cut />, TransJoins: React.FC = () => <View cut={false} />;
const C = { fps: 30, width: 1080, height: 1920, durationInFrames: CLIPS.length * LEN };
export const Root: React.FC = () => (<><Composition id="TransCuts" component={TransCuts} {...C} /><Composition id="TransJoins" component={TransJoins} {...C} /></>);
