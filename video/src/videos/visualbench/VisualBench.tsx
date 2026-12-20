// VisualBench: the look benchmark and regression harness of the shared stylized renderer. Same 5 shots, cameras, sun
// and character timing in two looks:
//   VisualBenchNew  the SHARED renderer (shared/render: Stage post chain with AO, StageLight presets, PBR materials
//                   with anti-repetition; shared/build environment builders; shared/actor LitCard)
//   VisualBenchOld  the current shorts' pipeline on the same scene (old/ = verbatim wetphone copies; legacy.ts)
// Review overrides (inputProps): { "bench": { "preset": "golden", "expo": 1.1, "env": 1.2 }, "stage": { "ao": 0.85, "debug": "ao", "bloom": 0.3 } }
// `preset` previews an unverified lighting preset (golden / overcast / night) on the same shots.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { statsFrame } from "../../shared/render/stats";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "./old/ink";
import { LensBlur } from "./old/lensblur";
import { GradeEffect, GRADES } from "./old/grade";
import { Stage, StageWorld, useOnce } from "../../shared/render/Stage";
import { StageLight, PRESETS, ShotLight, Interior } from "../../shared/render/lighting";
import { paintAll, Tex } from "./mats";
import { buildScene, animateScene } from "./scene";
import { LegacyLight } from "./legacy";
import { Carpenter } from "./actor";
import { TOTAL, shotAt, camAt, dofAt, FPS, SUN, ROOM, WIN, DOOR, V3 } from "./story";

export const VISUALBENCH_FRAMES = TOTAL;
type Over = { expo?: number; env?: number; preset?: keyof typeof PRESETS };
const over = (): Over => (getInputProps() as { bench?: Over }).bench ?? {};

/** per shot: which place (interior 0 or outside) and the shadow frustum (centre, half size) */
const SHOT_LIGHT: Record<number, ShotLight> = {
  1: { place: 0, shadow: { c: [0, 1.6, -2], r: 5.6 } }, 2: { place: 0, shadow: { c: [-1.5, 1.4, -2], r: 3.8 } }, 3: { place: 0, shadow: { c: [-1.8, 1.0, -1.6], r: 2.4 } },
  4: { place: "out", shadow: { c: [6.2, 0, -0.8], r: 11 } }, 5: { place: "out", shadow: { c: [8.0, 0, 0.6], r: 13 } },
};
/** the workshop as light sees it: the window and the doorway, the sunlit floor patch, bounce from the patch */
const WORKSHOP: Interior = {
  box: { x0: ROOM.x0, x1: ROOM.x1, z0: ROOM.z0, z1: ROOM.z1, h: ROOM.h },
  openings: [{ wall: "x0", a: WIN.z0, b: WIN.z1, y0: WIN.y0, y1: WIN.y1, k: 3.0 }, { wall: "x1", a: DOOR.z0, b: DOOR.z1, y0: 0, y1: DOOR.h, k: 2.0, col: "#f2ead8" }],
  patches: [{ c: [-1.0, 0, -1.05], w: 1.7, d: 1.3, yaw: 0.35, k: 2.0 }], bounceAt: [-1.0, 0.35, -1.1],
};

// ---------------------------------------------------------------- new look: the shared Stage
const benchWorld = (T: Tex): StageWorld => {
  const o = over(), root = new THREE.Group(), refs = buildScene("new", T);
  root.add(refs.root);
  const light = new StageLight(root, PRESETS[o.preset ?? "day"], SUN, [WORKSHOP]), actor = new Carpenter("new", root);
  return {
    root,
    prepare: (gl) => light.prepare(gl),
    frame: (f, cam, scene) => {
      const s = shotAt(f), c = camAt(s.id, f);
      cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll ?? 0);
      cam.fov = c.fov; cam.near = 0.02; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const cl = light.apply(scene, cam, SHOT_LIGHT[s.id], o);
      actor.update(f, cam, light.sunDir, cl);
      animateScene(refs, f / FPS);
      return { dof: dofAt(f) };
    },
  };
};
export const VisualBenchNew: React.FC = () => {
  const world = useOnce(() => benchWorld(paintAll()), "visualbench (shared renderer)");
  return world ? <Stage world={world} /> : null;
};

// ---------------------------------------------------------------- old look: the current shorts' chain
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();
const OldInner: React.FC<{ T: Tex }> = ({ T }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  statsFrame(gl, scene, "old", f);
  const w = useMemo(() => {
    const root = new THREE.Group(), refs = buildScene("old", T); root.add(refs.root);
    const light = new LegacyLight(root, SUN), actor = new Carpenter("old", root);
    noInkFallback(root);
    return { root, refs, light, actor };
  }, [T]);
  const fx = useMemo(() => ({ ink: new InkPass(scene, cam), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }), bloom: makeBloom(), tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, 1) }), [scene, cam]);
  useEffect(() => () => InkPass.prototype.dispose.call(fx.ink), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} /><primitive object={fx.lens.pre} dispose={null} /><primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} /><primitive object={fx.tone} dispose={null} /><primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);
  const s = shotAt(f), c = camAt(s.id, f);
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll ?? 0);
  cam.fov = c.fov; cam.near = 0.02; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(3);
  w.light.apply(scene, cam, SHOT_LIGHT[s.id].shadow);
  w.actor.update(f, cam, SUN);
  animateScene(w.refs, f / FPS);
  // today's rule: lens blur on the macro / close-ups only
  const d = dofAt(f); cam.getWorldDirection(fwd); fpt.set(...(d.focus as V3));
  fx.lens.focus = Math.max(0.2, fpt.sub(cam.position).dot(fwd)); fx.lens.cInf = s.id === 3 ? d.cInf : 0;
  return (<><primitive object={w.root} dispose={null} />{post}</>);
};
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const VisualBenchOld: React.FC = () => {
  const T = useOnce(paintAll, "visualbench (old renderer)");
  if (!T) return null;
  return (
    <AbsoluteFill style={{ background: "#dbe7f2" }}>
      <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 52, near: 0.02, far: 1500 }}>
        <OldInner T={T} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
