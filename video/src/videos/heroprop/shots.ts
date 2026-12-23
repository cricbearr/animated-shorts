// The one change to the short's camera that the taller parachute needs: the long take down the tower stands a little further back, keeps the
// whole canopy in the frame until the egg is down, and only then moves in on the egg. The draft's shots are put back after every call.
import type { Shot, V3 } from "../../shared/render/direct";
import { LITTLE, SCENE, at } from "../eggdrop/story";
import { eggAt } from "./drop";
const
  /** follows the egg on its real path, with a little more room above while the canopy snaps open */
  over = (up: number) => (f: number): V3 => { const e = eggAt(f).p; return [e[0], e[1] + up + 0.24 * Math.exp(-(((f - LITTLE.f0 - 20) / 8) ** 2)), e[2]]; };
export const DOWN = { size: 3.05, at: [0, 0.23] as [number, number], up: 0.55 }, LAND = { size: 2.95, at: [-0.04, 0.25] as [number, number], up: 0.55 };
const NEW: Shot[] = SCENE.shots.flatMap((s): Shot[] => s.id === "down" ? [{ ...s, join: { f: LITTLE.f0 - 8, n: 24 }, on: over(DOWN.up), size: DOWN.size, at: DOWN.at }]
  : s.id === "land" ? [{ ...s, id: "settle", on: over(LAND.up), size: LAND.size, at: LAND.at }, { ...s, join: { f: LITTLE.f1 + 2, n: at(15, "crack") - LITTLE.f1 - 14 } }] : [s]);
export const withShots = <T,>(fn: () => T): T => { const old = SCENE.shots; SCENE.shots = NEW; try { return fn(); } finally { SCENE.shots = old; } };
