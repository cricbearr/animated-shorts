// TRANSITION EXAMPLES composition (own entry point, index.ts; the main Root is untouched): the four approved moves in a row, 4 s each.
import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { Captions } from "../../shared/Captions";
import { Stage, useOnce } from "../../shared/render/Stage";
import { LEN, NAMES, WORDS } from "./takes";
import { transWorld } from "./world";
const Transitions: React.FC = () => { const w = useOnce(() => transWorld(), "transition examples"); return <AbsoluteFill>{w ? <Stage world={w} /> : null}<Captions words={WORDS} /></AbsoluteFill>; };
export const Root: React.FC = () => <Composition id="Transitions" component={Transitions} fps={30} width={1080} height={1920} durationInFrames={NAMES.length * LEN} />;
