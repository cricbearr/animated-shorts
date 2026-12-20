// VisualBench: an isolated look benchmark (no voice, captions or story). Renders the same 5 shots, cameras, sun and
// character timing in two looks:
//   VisualBenchNew  stylized PBR world (env light, roughness/metal/sheen, AO, real window light, haze), no world ink,
//                   lit 2D character cards with real cast shadows, restrained lens blur on mediums, calm grade
//   VisualBenchOld  the CURRENT pipeline on the same scene: two-tone Lambert, world ink, day preset, blob shadows,
//                   wetphone grade (old/ holds verbatim copies of wetphone's shade/cardshade/ink/lensblur/grade/lights)
// Post chains (same order as the shorts, the AO pass takes the ink pass's place in the new one):
//   new: AO -> lens blur pre + main -> bloom -> NEUTRAL tone map -> grade      old: ink -> lens -> bloom -> tone -> grade
// Review overrides (inputProps): { "bench": { "expo": 1.1, "env": 1.2, "ao": 0.85, "debug": "ao" } }
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "./old/ink";
import { LensBlur } from "./old/lensblur";
import { GradeEffect, GRADES, GradeParams } from "./old/grade";
import { AOPass } from "./aopass";
import { paintAll, Look, Tex } from "./materials";
import { buildScene, animateScene, SceneRefs } from "./scene";
import { Lighting } from "./light";
import { Carpenter } from "./actor";
import { TOTAL, shotAt, camAt, dofAt, FPS } from "./story";

export const VISUALBENCH_FRAMES = TOTAL;

/** the new look's grade: a gentle S that keeps the shadows the lighting made, no tint, near-neutral saturation */
const GRADE_NEW: GradeParams = { ky: [0, 0.105, 0.3, 0.615, 0.85, 0.955, 1], sat: [0.97, 1.02, 1.0], tintS: [0, 0], tintM: [0, 0], tintH: [0, 0], vig: [0.06, 0.55] };

type Over = { expo?: number; env?: number; ao?: number; debug?: "ao" };
const over = (): Over => (getInputProps() as { bench?: Over }).bench ?? {};

const makeBloom = (intensity: number) => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

class World {
  root = new THREE.Group();
  refs: SceneRefs; light: Lighting; actor: Carpenter;
  constructor(public look: Look, T: Tex) {
    this.refs = buildScene(look, T);
    this.root.add(this.refs.root);
    this.light = new Lighting(look, this.root);
    this.actor = new Carpenter(look, this.root);
    if (look === "old") noInkFallback(this.root);
  }
}

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC<{ look: Look; T: Tex }> = ({ look, T }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const world = useMemo(() => { const w = new World(look, T); w.light.prepare(gl); return w; }, [look, T, gl]);
  const o = useMemo(over, []);
  const fx = useMemo(() => ({
    ink: look === "old" ? new InkPass(scene, cam) : null,
    ao: look === "new" ? new AOPass(scene, cam) : null,
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(look === "new" ? 0.45 : 0.5),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(look === "new" ? GRADE_NEW : GRADES.day, 1),
  }), [look, scene, cam]);
  useEffect(() => () => { if (fx.ink) InkPass.prototype.dispose.call(fx.ink); if (fx.ao) AOPass.prototype.dispose.call(fx.ao); }, [fx]);
  if (fx.ao) { fx.ao.strength = o.ao ?? 0.85; fx.ao.debug = o.debug === "ao" ? 1 : 0; }
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      {fx.ink ? <primitive object={fx.ink} dispose={null} /> : null}
      {fx.ao ? <primitive object={fx.ao} dispose={null} /> : null}
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);

  // camera
  const s = shotAt(f), c = camAt(s.id, f);
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll ?? 0);
  cam.fov = c.fov; cam.near = 0.02; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  cam.layers.enable(3);
  // light, character, moving bits
  world.light.apply(scene, s.id, cam, o);
  world.actor.update(f, cam);
  animateScene(world.refs, f / FPS);
  // lens: the new look allows restrained blur on medium shots; the old look keeps today's rule (macro / close-ups only)
  const d = dofAt(f);
  cam.getWorldDirection(fwd); fpt.set(...d.focus);
  fx.lens.focus = Math.max(0.2, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = look === "new" ? d.cInf : s.id === 3 ? d.cInf : 0;
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

/** paints every texture set once, before the first frame (a few seconds of CPU work in the page) */
const useTex = () => {
  const [T, setT] = useState<Tex | null>(null);
  const [h] = useState(() => delayRender("visualbench textures", { timeoutInMilliseconds: 170000 }));
  useEffect(() => { const id = setTimeout(() => { setT(paintAll()); continueRender(h); }, 0); return () => clearTimeout(id); }, [h]);
  return T;
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const Bench: React.FC<{ look: Look }> = ({ look }) => {
  const T = useTex();
  if (!T) return null;
  return (
    <AbsoluteFill style={{ background: "#dbe7f2" }}>
      <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
        gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 52, near: 0.02, far: 1500 }}>
        <Inner look={look} T={T} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const VisualBenchNew: React.FC = () => <Bench look="new" />;
export const VisualBenchOld: React.FC = () => <Bench look="old" />;
