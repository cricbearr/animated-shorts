import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { CowsShort, COWS_FRAMES } from "./videos/cows/Cows";

// One <Composition> per short. Copy src/videos/bridge to src/videos/<name> and register it here.
export const Root: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CowSpiesShort" component={CowsShort} durationInFrames={COWS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
