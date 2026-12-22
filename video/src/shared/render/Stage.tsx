// Stage: the stylized renderer's canvas and post chain for any short (visual overhaul 2026-12-20).
//   world AO (layer 0 only; cards, sky, beams never get halos) -> lens blur pre + main -> bloom (only real highlights:
//   sun, lamps, the bright sky in a window) -> NEUTRAL tone map -> grade. No world ink: characters keep their own
//   outlines. Every pixel-sized parameter is set at 1080 x 1920 and scales with the output.
// A short provides a StageWorld: its root object, an optional prepare(gl) (PMREMs) and frame(f, cam, scene), which
// poses everything for frame f (camera included) and returns the lens settings. Captions go in `overlay`.
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame, useRemotionEnvironment } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, type EffectComposer as Composer } from "postprocessing";
import { AOPass } from "./aopass";
import { LensBlur } from "./lensblur";
import { GradeEffect, GradeParams } from "./grade";
import { OVERLAY } from "./layers";
import { statsFrame } from "./stats";
import { DECAL_DEBUG } from "../actor/card";

export type V3 = [number, number, number];
export type StageFrame = { dof?: { cInf: number; focus: V3 }; grade?: GradeParams };
export type StageWorld = { root: THREE.Object3D; prepare?: (gl: THREE.WebGLRenderer) => void; frame: (f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => StageFrame;
  /** optional motion blur (shared/render/direct.ts `moments`): the moments frame f is drawn at and averaged over. Left out, or one moment = the normal single draw */
  moments?: (f: number) => number[] };

/** the stylized grade: a gentle S that keeps the shadows the light made, no tint, near-neutral saturation */
export const GRADE_STYLIZED: GradeParams = { ky: [0, 0.105, 0.315, 0.635, 0.855, 0.93, 0.985], sat: [0.97, 1.02, 1.0], tintS: [0, 0], tintM: [0, 0], tintH: [0, 0], vig: [0.06, 0.55] };

/** review overrides from inputProps: { "stage": { "ao": 0.85, "debug": "ao", "bloom": 0.3, "blur": false } } (blur: motion blur off, for a fast draft) */
type StageOver = { ao?: number; debug?: "ao" | "contact"; bloom?: number; blur?: boolean }; // "contact": see actor/card.ts
const stageOver = (): StageOver => (getInputProps() as { stage?: StageOver }).stage ?? {};

const makeBloom = (intensity: number) => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity, luminanceThreshold: 1.25, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.55 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();
type Average = React.RefObject<HTMLCanvasElement | null>;
/** averages the pictures the GL canvas shows, in exact integers, onto the 2D canvas that lies over it */
const averager = () => {
  const read = document.createElement("canvas"), g = read.getContext("2d", { willReadFrequently: true })!; let sum = new Uint32Array(0), n = 0;
  return {
    start: (w: number, h: number) => { if (read.width !== w || read.height !== h) { read.width = w; read.height = h; } if (sum.length !== w * h * 4) sum = new Uint32Array(w * h * 4); else sum.fill(0); n = 0; },
    add: (src: HTMLCanvasElement) => { g.globalCompositeOperation = "copy"; g.drawImage(src, 0, 0); const d = g.getImageData(0, 0, read.width, read.height).data; for (let i = 0; i < d.length; i++) sum[i] += d[i]; n++; },
    show: (to: HTMLCanvasElement) => { to.width = read.width; to.height = read.height; const c = to.getContext("2d")!, im = c.createImageData(read.width, read.height), d = im.data; for (let i = 0; i < d.length; i++) d[i] = Math.round(sum[i] / n); c.putImageData(im, 0, 0); to.style.visibility = "visible"; },
  };
};
const Inner: React.FC<{ world: StageWorld; at?: number; average: Average }> = ({ world, at, average }) => {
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
  const composer = useRef<Composer>(null), avg = useRef<ReturnType<typeof averager> | null>(null);
  const post = useMemo(() => (
    <EffectComposer ref={composer} multisampling={4}>
      <primitive object={fx.ao} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);
  cam.layers.enable(OVERLAY);
  const pose = (t: number) => {
    const r = world.frame(t, cam, scene);
    const d = r.dof ?? { cInf: 0, focus: [0, 0, 0] as V3 };
    cam.getWorldDirection(fwd); fpt.set(...d.focus);
    fx.lens.focus = Math.max(0.2, fpt.sub(cam.position).dot(fwd)); fx.lens.cInf = d.cInf;
    if (r.grade) fx.grade.set(r.grade);
  };
  // motion blur: only in a render, only for worlds that ask for it, only on frames with more than one moment
  const { isRendering } = useRemotionEnvironment(), times = isRendering && world.moments && o.blur !== false ? world.moments(f) : null, many = times && times.length > 1 ? times : null;
  pose(many ? many[0] : f);
  useFrame((_, dt) => { // runs after the composer has drawn the first moment (it draws at priority 1), inside the same frame
    const out = average.current; if (!out) return;
    if (!many || !composer.current) { out.style.visibility = "hidden"; return; }
    const a = (avg.current ??= averager()), el = gl.domElement; a.start(el.width, el.height); a.add(el);
    const clear = gl.autoClear; gl.autoClear = true; // as <EffectComposer> does around its own draw
    for (const t of many.slice(1)) { pose(t); composer.current.render(dt); a.add(el); }
    gl.autoClear = clear;
    a.show(out);
  }, world.moments ? 2 : 0);
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
/** one full-frame canvas; `alpha` for crossfades (stack two Stages), `at` to pin a frame (covers) */
export const Stage: React.FC<{ world: StageWorld; alpha?: number; at?: number; background?: string }> = ({ world, alpha = 1, at, background = "#dbe7f2" }) => {
  const average = useRef<HTMLCanvasElement>(null);
  return (
  <AbsoluteFill style={{ opacity: alpha, background }}>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 52, near: 0.02, far: 1500 }}>
      <Inner world={world} at={at} average={average} />
    </ThreeCanvas>
    {world.moments ? <canvas ref={average} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", visibility: "hidden" }} /> : null}
  </AbsoluteFill>
  );
};

/** build something once before the first frame (texture painting, kit loading), holding the render until it's ready */
export const useOnce = <T,>(make: () => T | Promise<T>, label: string): T | null => {
  const [v, setV] = useState<T | null>(null);
  const [h] = useState(() => delayRender(label, { timeoutInMilliseconds: 170000 }));
  useEffect(() => { const id = setTimeout(async () => { setV(await make()); continueRender(h); }, 0); return () => clearTimeout(id); }, [h]); // eslint-disable-line react-hooks/exhaustive-deps
  return v;
};
