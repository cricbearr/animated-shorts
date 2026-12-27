// The look test on the shared Stage (world.ts has the scene): black arms, rim highlight, visible sunlight. Not a short.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { lookTestWorld, LOOKTEST_FRAMES } from "./world";

export { LOOKTEST_FRAMES };
export const LookTest: React.FC = () => { const world = useOnce(lookTestWorld, "look test"); return <AbsoluteFill>{world ? <Stage world={world} /> : null}</AbsoluteFill>; };
