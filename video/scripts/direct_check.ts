// Tests of the shared direction layer (shared/render/direct.ts): cuts, travel, still holds, selective blur, focus pulls, the plan's notes.
//   npx esbuild scripts/direct_check.ts --bundle --platform=node --format=cjs --outfile=out/direct_check.cjs && node out/direct_check.cjs   (from video/)
import { Scene, V3, camera, inFrame, moments, plan, project, shotAt } from "../src/shared/render/direct";
const S: Scene = { a: 0, b: 260, shots: [
  { id: "still", who: "x", why: "acting carries it", on: [0, 1.5, 0], size: 1.6, az: 0, el: 0 },
  { id: "reveal", who: "x", why: "reveal", on: [5, 1.5, 0], size: 3, az: 90, el: 10, join: { cut: 60 } },
  { id: "follow", who: "y", why: "follow", on: (f) => [5 + f * 0.01, 1.5, 0], size: 1.5, az: 40, el: 0, creep: 0.2, join: { f: 100, n: 30 }, pass: "a post" },
  { id: "whip", who: "x", why: "answer", on: [0, 1.5, 0], size: 1.5, az: -60, el: 0, join: { f: 170, n: 20, ease: "whip" } },
  { id: "bad", who: "y", why: "", on: [0, 1.5, 0], size: 1.0, az: 0, el: 0, join: { cut: 250 }, pass: "a jar" }],
  pulls: [{ f: 10, n: 10, on: () => [0, 1.5, 0.5] as V3, until: 30, back: 10 }] };
let bad = 0; const ok = (name: string, v: boolean) => { if (!v) bad++; console.log(v ? "ok  " : "FAIL", name); };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b), blurred = (a: number, b: number) => { let n = 0; for (let f = a; f < b; f++) if (moments(S, f).length > 1) n++; return n; };
ok("a shot without creep holds perfectly still", same(camera(S, 0).pos, camera(S, 59).pos) && same(camera(S, 0).look, camera(S, 59).look));
ok("a cut lands on its frame", !same(camera(S, 59.99).pos, camera(S, 60).pos) && shotAt(S, 59).id === "still" && shotAt(S, 60).id === "reveal");
ok("nothing moves before a travel starts", same(camera(S, 60), camera(S, 100)));
const step = (a: number, b: number, h: number) => { let m = 0; for (let f = a; f < b; f += h) m = Math.max(m, Math.hypot(...camera(S, f + h).pos.map((x, i) => x - camera(S, f).pos[i])) / h); return m; }; // metres per frame
ok(`a glide stays calm (${step(60, 170, 0.5).toFixed(2)} m a frame at most)`, step(60, 170, 0.5) < 0.15);
ok("a whip is fast but never jumps", Math.abs(step(170, 249, 0.02) / step(170, 249, 0.5) - 1) < 0.15); // a jump would look faster the closer you look
ok("no motion blur on holds, cuts, pushes and follows", blurred(0, 170) === 0 && blurred(190, 260) === 0);
ok(`motion blur on the fast middle of a whip (${blurred(170, 190)} of 20 frames)`, blurred(170, 190) >= 5 && blurred(170, 190) < 20);
const c = camera(S, 150), p = project(c, inFrame(c, 0.3, -0.4, 2)); ok("inFrame and project agree", Math.abs(p.x - 0.3) + Math.abs(p.y + 0.4) + Math.abs(p.z - 2) < 1e-6);
ok("a focus pull arrives and returns", Math.abs(camera(S, 25).focus[2] - 0.5) < 1e-6 && same(camera(S, 0).focus, camera(S, 45).focus));
const n = plan(S).notes.join("\n"); ok("the plan asks about a missing reason, a tight end and a second pass", /bad: no reason/.test(n) && /bad: ends at 1.00/.test(n) && /2 foreground passes/.test(n));
process.exit(bad ? 1 : 0);
