// THE RECURRING CAST: eight independent characters on the shared rig (skill/CAST.md). Each one is its own file; import only who the short needs:
//   import { castFront, castSide } from "../../shared/cast/kit"; import { ARVEN } from "../../shared/cast/arven";
//   draw: (p) => castFront(p, ARVEN, { turn: 1, expr: "worry", gesture: { name: "shrug", k } })
import { ARVEN } from "./arven"; import { DRAXEN } from "./draxen"; import { VAREK } from "./varek"; import { KORVEN } from "./korven";
import { SHENRO } from "./shenro"; import { BELVAR } from "./belvar"; import { MAELOR } from "./maelor"; import { ELVARA } from "./elvara";
export { ARVEN, DRAXEN, VAREK, KORVEN, SHENRO, BELVAR, MAELOR, ELVARA };
export const CAST = [ARVEN, DRAXEN, VAREK, KORVEN, SHENRO, BELVAR, MAELOR, ELVARA];
export { castFront, castSide, dressed, CAST_STRIDE } from "./kit";
export type { CastChar } from "./kit";
