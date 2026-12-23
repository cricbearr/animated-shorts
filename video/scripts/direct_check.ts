// Tests of the shared direction layer (shared/render/direct.ts): cuts, travel, still holds, selective blur, focus pulls, the plan's notes, transition moves.
//   npx esbuild scripts/direct_check.ts --bundle --platform=node --format=cjs --outfile=out/direct_check.cjs && node out/direct_check.cjs   (from video/)
import { Scene, Via, V3, arriveOf, camera, inFrame, moments, moves, plan, project, shotAt, shutter } from "../src/shared/render/direct";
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
const n = plan(S).notes.join("\n"); ok("the plan asks about a missing reason and a tight end", /bad: no reason/.test(n) && /bad: ends at 1.00/.test(n));
// ---- transition moves (2026-12-23) ----
const T = (via?: Via, soft = true): Scene => ({ a: 0, b: 120, soft, shots: [{ id: "a", who: "x", why: "one", on: [0, 1.5, 0], size: 2, az: 10, el: 0 }, { id: "b", who: "y", why: "two", on: [50, 9, 3], size: 2.4, az: -20, el: 5, join: { cut: 60, via } }] });
const CUTS = T(), through: Via = { kind: "through", out: 11, in: 14, from: { on: [0, 1, 0.2], size: 0.3 }, to: { on: [50, 8, 3], size: 0.3 } }, whip: Via = { kind: "whip", out: 7, in: 10, yaw: 60, pitch: 8 }, match: Via = { kind: "match", out: 12, in: 20, from: { on: [0, 1, 0], r: 2 }, to: { on: [50, 8, 3], r: 0.5 } };
for (const v of [through, whip, match]) { const M = T(v), f0 = 60 - v.out, f1 = 60 + v.in, near = (a: number[], b: number[]) => Math.hypot(...a.map((x, i) => x - b[i]));
  ok(`${v.kind}: both shots are exactly themselves before and after the move`, same(camera(M, f0), camera(CUTS, f0)) && near(camera(M, f1).pos, camera(CUTS, f1).pos) < 1e-9 && same(camera(M, 20), camera(CUTS, 20)) && same(camera(M, 110).look, camera(CUTS, 110).look) && arriveOf(M.shots[1]) === f1);
  ok(`${v.kind}: the place changes on the cut frame`, shotAt(M, 59).id === "a" && shotAt(M, 60).id === "b"); }
{ const M = T(through), a = camera(M, 60 - 1e-6), b = camera(M, 60), p = project(a, [0, 1, 0.2]), q = project(b, [50, 8, 3]); ok("through: the thing is in the middle and at the same distance on both sides of the join", Math.abs(p.x) + Math.abs(p.y) + Math.abs(q.x) + Math.abs(q.y) < 1e-3 && Math.abs(p.z - q.z) < 1e-3); }
{ const M = T(match), a = project(camera(M, 60 - 1e-6), [2, 1, 0]), b = project(camera(M, 60), [50.5, 8, 3]); ok("match: a big and a small circle get the same width, 92 % of the frame", Math.abs(a.x - 0.92) < 1e-3 && Math.abs(b.x - 0.92) < 1e-3); }
{ const M = T(whip), n = (S2: Scene, f: number) => moments(S2, f).length, span = (f: number) => { const m = moments(M, f); return m[m.length - 1] - m[0]; }; ok("whip: soft blur is sharp where it starts and lands, and never longer than a third of a frame", n(M, 53) === 1 && n(M, 69) === 1 && n(M, 59) > 10 && Math.max(...Array.from({ length: 20 }, (_, i) => span(50 + i))) <= 0.33); ok("through and plain cuts are never blurred", Array.from({ length: 120 }, (_, f) => f).every((f) => n(T(through), f) === 1 && n(CUTS, f) === 1)); }
{ const B = S.shots.find((x) => x.id === "whip")!, long = (s: Scene, f: number) => { const m = moments(s, f); return m[m.length - 1] - m[0]; }; ok("a whip inside one place keeps its old blur unless the scene asks for the soft one", !!B && long(S, 179) > 0.45 && long({ ...S, soft: true }, 179) <= 0.33); }
{ const m = moves(CUTS); ok("plain cuts, glides, pushes and holds are not moves", m.length === 0 && moves({ ...S, shots: S.shots.filter((x) => !(x.join && "ease" in x.join && x.join.ease === "whip") && !x.pass) }).length === 0); }
{ const M = T(whip), E = Array.from({ length: 120 }, (_, f) => shutter(M, f)), P = Array.from({ length: 120 }, (_, f) => moments(M, f)); ok(`shutter: a whip needs ${E.flat().length - 120} extra pictures instead of ${P.flat().length - 120}`, E.flat().length - 120 < (P.flat().length - 120) / 5);
  ok("shutter: the pictures share the open time without gaps or overlaps", E.every((e) => e.every((x, i) => !x.turn || !i || Math.hypot(...x.turn.from.look.map((v, k) => v - e[i - 1].turn!.to.look[k])) < 1e-9))); ok("shutter: frames without soft whip blur are drawn exactly as moments() says", E.every((e, f) => e[0].turn || (e.length === P[f].length && e.every((x, i) => x.t === P[f][i])))); ok("shutter: a scene with the old blur keeps every one of its pictures", Array.from({ length: S.b - S.a }, (_, i) => S.a + i).every((f) => shutter(S, f).every((x, i) => !x.turn && x.t === moments(S, f)[i])));
  const near: Scene = { ...M, shots: [M.shots[0], { ...M.shots[1], join: { f: 50, n: 14, ease: "whip" } }] }, q = shutter(near, 56); ok(`shutter: a turn that also travels gets more pictures, not a longer smear (${q.length})`, q.length === 40); }
process.exit(bad ? 1 : 0);
