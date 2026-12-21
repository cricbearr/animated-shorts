// WetphoneRelit: the PUBLISHED wet-phone short's world, shots, cast and captions, shown through the shared stylized
// renderer (regression test of shared/render against an existing short, visual overhaul 2026-12-20). Nothing in
// videos/wetphone/ is changed or re-exported differently: this file imports it and adapts it at run time
// (shared/render/relight.ts). Compare with the untouched `WetphoneShort` composition.
// Ambient light per shot: the shared preset that matches the short's light name (day -> day, night / lamp -> night,
// cold -> overcast, golden / evening -> golden), the kitchen at the preset's interior level.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { World, loadKit } from "../wetphone/world";
import { Kit } from "../wetphone/build";
import { layersAt, dofAt, lightAt, placeOf, TOTAL, Light } from "../wetphone/story";
import { Captions } from "../../shared/Captions";
import { WORDS } from "../wetphone/captions";
import { Stage, StageWorld, useOnce } from "../../shared/render/Stage";
import { PRESETS, makeSkyEnv, V3 } from "../../shared/render/lighting";
import { setCardLight } from "../../shared/actor/cardlit";
import { relight } from "../../shared/render/relight";

export const WETPHONERELIT_FRAMES = TOTAL;
const PRESET_OF: Record<Light, keyof typeof PRESETS> = { day: "day", golden: "golden", evening: "golden", night: "night", lamp: "night", cold: "overcast" };

const relitWorld = (kit: Kit, slot: number): StageWorld => {
  const w = new World(kit), envs = new Map<string, THREE.Texture>();
  let gl: THREE.WebGLRenderer | null = null;
  return {
    root: w.root,
    // each crossfade mounts a fresh canvas (new GL context): maps built in an older context are unusable there
    prepare: (g) => { if (g !== gl) { envs.clear(); gl = g; } },
    frame: (f, cam, scene) => {
      const ls = layersAt(f), l = ls[slot] ?? ls[0];
      const target = w.update(l.id, f, cam, scene);
      relight(w.root);
      const name = PRESET_OF[lightAt(l.id, f)], P = PRESETS[name], inside = placeOf(l.id) === "KITCHEN";
      if (gl && !envs.has(name)) envs.set(name, makeSkyEnv(gl, P, [0.5, 0.6, -0.5] as V3));
      scene.environment = envs.get(name) ?? null;
      // night: the published short's night is a blue moonlit kitchen; at 0.7 of the env the warm lamps won and it went
      // brown and dark (Phase 4 run: 118 vs the published 134 at 30-36 s), so night takes the full blue env, lifted
      const night = name === "night", inK = inside ? (night ? 1.0 : 0.7) : 1, nightK = night ? 1.2 : 1;
      scene.environmentIntensity = (inside ? P.env.in : P.env.out) * inK * (inside ? P.expo.in : P.expo.out) * nightK;
      const c = P.card; setCardLight(inside ? { amb: c.ambIn, sun: c.sunIn, ground: c.groundIn } : { amb: c.ambOut, sun: c.sunOut, ground: c.groundOut });
      const d = dofAt(f);
      return { dof: { cInf: d.cInf, focus: d.focus ? d.focus(f) : [target.x, target.y, target.z] } };
    },
  };
};

export const WetphoneRelit: React.FC = () => {
  const f = useCurrentFrame();
  const kit = useOnce(loadKit, "wetphone relit kit");
  const worlds = useMemo(() => (kit ? [relitWorld(kit, 0), relitWorld(kit, 1)] : null), [kit]);
  if (!worlds) return null;
  return (
    <AbsoluteFill style={{ background: "#e8e0c8" }}>
      {layersAt(f).map((l, i) => <Stage key={i ? "over" : "base"} world={worlds[i]} alpha={l.alpha} background="#e8e0c8" />)}
      <Captions words={WORDS} style={{ accent: ["inside"] }} />
    </AbsoluteFill>
  );
};
