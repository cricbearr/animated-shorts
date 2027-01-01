// BUTTERWINDOWS short: the shared stylized renderer, the shared direction layer and burned-in captions (world logic in world.ts).
import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import { Stage, useOnce } from "../../shared/render/Stage";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { BUTTERWINDOWS_FRAMES, butterwindowsWorld } from "./world";
export { BUTTERWINDOWS_FRAMES };

export const ButterwindowsShort: React.FC = () => {
  const w = useOnce(() => butterwindowsWorld(), "butterwindows (shared renderer)");
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      <Captions words={WORDS} style={{ accent: ["arrow."] }} />
    </AbsoluteFill>
  );
};

/** the cover: one still, text included. WIPE IT OFF! is his order from line 2 */
export const ButterwindowsCover: React.FC = () => {
  const w = useOnce(() => butterwindowsWorld(undefined, true), "butterwindows cover");
  const [font, setFont] = React.useState(false), [h] = React.useState(() => delayRender("cover font"));
  React.useEffect(() => { new FontFace("CoverMontserrat", `url(${staticFile("fonts/Montserrat-VF.ttf")})`, { weight: "100 900" }).load().then((f) => { (document.fonts as unknown as { add: (x: FontFace) => void }).add(f); setFont(true); continueRender(h); }); }, [h]);
  const row = (text: string, y: number, size: number, color: string) => <text x={540} y={y} fontSize={size} fill={color} stroke="#1a102c" strokeWidth={30} strokeLinejoin="round" paintOrder="stroke" textAnchor="middle" fontFamily="CoverMontserrat" fontWeight={900} letterSpacing={-3}>{text}</text>;
  return (
    <AbsoluteFill>
      {w ? <Stage world={w} /> : null}
      {font ? <svg width={1080} height={1920} style={{ position: "absolute", filter: "drop-shadow(8px 12px 10px rgba(0,0,0,0.5))" }}>{row("WIPE", 388, 196, "#ffffff")}{row("IT OFF!", 566, 196, "#ffd63d")}</svg> : null}
    </AbsoluteFill>
  );
};
