// Stage: the stylized renderer's canvas and post chain for any short (visual overhaul 2026-12-20).
//   world AO (layer 0 only; cards, sky, beams never get halos) -> lens blur pre + main -> bloom (only real highlights:
//   sun, lamps, the bright sky in a window) -> NEUTRAL tone map -> grade. No world ink: characters keep their own
//   outlines. Every pixel-sized parameter is set at 1080 x 1920 and scales with the output.
// A short provides a StageWorld: its root object, an optional prepare(gl) (PMREMs) and frame(f, cam, scene), which
// poses everything for frame f (camera included) and returns the lens settings. Captions go in `overlay`.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { AOPass } from "./aopass";
import { LensBlur } from "./lensblur";
import { GradeEffect, GradeParams } from "./grade";
import { OVERLAY } from "./layers";
import { statsFrame } from "./stats";
import { DECAL_DEBUG } from "../actor/card";

export type V3 = [number, number, number];
export type StageFrame = { dof?: { cInf: number; focus: V3 }; grade?: GradeParams };
export type StageWorld = { root: THREE.Object3D; prepare?: (gl: THREE.WebGLRenderer) => void; frame: (f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => StageFrame };

/** the stylized grade: a gentle S that keeps the shadows the light made, no tint, near-neutral saturation */
export const GRADE_STYLIZED: GradeParams = { ky: [0, 0.105, 0.315, 0.635, 0.855, 0.93, 0.985], sat: [0.97, 1.02, 1.0], tintS: [0, 0], tintM: [0, 0], tintH: [0, 0], vig: [0.06, 0.55] };

/** review overrides from inputProps: { "stage": { "ao": 0.85, "debug": "ao", "bloom": 0.3 } } */
type StageOver = { ao?: number; debug?: "ao" | "contact"; bloom?: number }; // "contact": see actor/card.ts
const stageOver = (): StageOver => (getInputProps() as { stage?: StageOver }).stage ?? {};

const makeBloom = (intensity: number) => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity, luminanceThreshold: 1.25, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.55 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();
const Inner: React.FC<{ world: StageWorld; at?: number }> = ({ world, at }) => {
  const cur = useCurrentFrame(), f = at ?? cur;
  const { camera, scene, gl } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  useMemo(() => world.prepare?.(gl), [world, gl]);
  statsFrame(gl, scene, "stage", f);
  const o = useMemo(stageOver, []);
  const fx = useMemo(() => ({
    ao: new AOPass(scene, cam), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }), bloom: makeBloom(o.bloom ?? 0.25),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADE_STYLIZED, 1),
  }), [scene, cam, o]);
  useEffect(() => () => AOPass.prototype.dispose.call(fx.ao), [fx]);
  fx.ao.strength = o.ao ?? 0.85; fx.ao.debug = o.debug === "ao" ? 1 : 0; DECAL_DEBUG.value = o.debug === "contact" ? 1 : 0;
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ao} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);
  cam.layers.enable(OVERLAY);
  const r = world.frame(f, cam, scene);
  const d = r.dof ?? { cInf: 0, focus: [0, 0, 0] as V3 };
  cam.getWorldDirection(fwd); fpt.set(...d.focus);
  fx.lens.focus = Math.max(0.2, fpt.sub(cam.position).dot(fwd)); fx.lens.cInf = d.cInf;
  if (r.grade) fx.grade.set(r.grade);
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
/** one full-frame canvas; `alpha` for crossfades (stack two Stages), `at` to pin a frame (covers) */
export const Stage: React.FC<{ world: StageWorld; alpha?: number; at?: number; background?: string }> = ({ world, alpha = 1, at, background = "#dbe7f2" }) => (
  <AbsoluteFill style={{ opacity: alpha, background }}>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 52, near: 0.02, far: 1500 }}>
      <Inner world={world} at={at} />
    </ThreeCanvas>
  </AbsoluteFill>
);

/** build something once before the first frame (texture painting, kit loading), holding the render until it's ready */
export const useOnce = <T,>(make: () => T | Promise<T>, label: string): T | null => {
  const [v, setV] = useState<T | null>(null);
  const [h] = useState(() => delayRender(label, { timeoutInMilliseconds: 170000 }));
  useEffect(() => { const id = setTimeout(async () => { setV(await make()); continueRender(h); }, 0); return () => clearTimeout(id); }, [h]); // eslint-disable-line react-hooks/exhaustive-deps
  return v;
};
