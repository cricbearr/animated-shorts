import { QUEUE_END, SCENE, TOTAL, TOWN_Y, WALK0, at, slopeY, walkerAt } from "../src/videos/whisper/story";
import { arriveOf, plan, startOf, uncover } from "../src/shared/render/direct";
const p = plan(SCENE); console.log(TOTAL, (TOTAL / 30).toFixed(1)); SCENE.shots.forEach((s, i) => { const r = p.rows[i]; console.log(`${i + 1}. ${s.id} f${startOf(s)}->${arriveOf(s)} | ${r.at}s ${r.seconds}s | ${r.size} | ${r.gets_there} | ${r.hold}`); }); console.log(p.notes.join("\n"));
const qy = slopeY(QUEUE_END[2]); void TOWN_Y; console.log(uncover(SCENE, { by: walkerAt, half: 0.36, h: 1.95, spot: [QUEUE_END[0], qy + 1.2, QUEUE_END[2]], spotHalf: 0.24, a: WALK0 + 4, b: at(20) - 1 }), "line 19 starts", at(19), "ends", at(20));
