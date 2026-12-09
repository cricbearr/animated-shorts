// Acting test clip for the shared character rig: see scene.ts. Render (on the owner's Mac, from video/):
//   npx remotion render src/index.ts ActingTest out/actingtest/acting_test.mp4 --concurrency=1 \
//     --browser-executable "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --scale 0.5
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { drawActingTest, ACTINGTEST_FRAMES } from "./scene";

export { ACTINGTEST_FRAMES };

export const ActingTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext("2d");
    if (g) drawActingTest(g, frame, width, height);
  }, [frame, width, height]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#f3d3a4" }}>
      <canvas ref={ref} width={width} height={height} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
