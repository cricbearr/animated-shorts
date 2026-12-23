import { L, SCENE, SHOP, TOTAL, strollAt, word } from "../src/videos/noon/story";
import { arriveOf, plan, startOf, uncover } from "../src/shared/render/direct";
const p = plan(SCENE); console.log(L.join(" "), TOTAL, (TOTAL / 30).toFixed(1)); SCENE.shots.forEach((s, i) => { const r = p.rows[i]; console.log(`${i + 1}. ${s.id} f${startOf(s)}->${arriveOf(s)} | ${r.at}s ${r.seconds}s | ${r.size} | ${r.gets_there} | ${r.hold}`); }); console.log(p.notes.join("\n"));
console.log(uncover(SCENE, { by: strollAt, half: 0.3, h: 1.95, spot: [SHOP[0], 1.05, SHOP[2]], spotHalf: 0.24, a: L[10] + 16, b: L[11] - 1 }), "girl named at", word(10, 7), "ends", L[11]);
