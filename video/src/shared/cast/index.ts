// THE LEADERS: eight invented, recurring characters on the shared rig (skill/CAST.md). Nobody here is a real person. Import only who the short needs:
//   import { castFront, castSide } from "../../shared/cast/kit"; import { KING } from "../../shared/cast/king";
//   draw: (p) => castFront(p, KING, { turn: 1, expr: "worry", gesture: { name: "shrug", k } })
import { KING } from "./king"; import { CHANCELLOR } from "./chancellor"; import { GENERAL } from "./general"; import { PRIME_MINISTER } from "./primeminister";
import { QUEEN } from "./queen"; import { EMPEROR } from "./emperor"; import { DUCHESS } from "./duchess"; import { PRESIDENT } from "./president";
export { KING, CHANCELLOR, GENERAL, PRIME_MINISTER, QUEEN, EMPEROR, DUCHESS, PRESIDENT };
export const CAST = [KING, CHANCELLOR, GENERAL, PRIME_MINISTER, QUEEN, EMPEROR, DUCHESS, PRESIDENT];
export { castFront, castSide, dressed, CAST_STRIDE } from "./kit";
export type { CastChar } from "./kit";
