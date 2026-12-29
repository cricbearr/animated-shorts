// THE RECURRING CAST: eight independent characters on the shared rig (skill/CAST.md). Each one is its own file; import only who the short needs:
//   import { castFront, castSide } from "../../shared/cast/kit"; import { MODI } from "../../shared/cast/modi";
//   draw: (p) => castFront(p, MODI, { turn: 1, expr: "worry", gesture: { name: "shrug", k } })
import { MODI } from "./modi"; import { TRUMP } from "./trump"; import { PUTIN } from "./putin"; import { KIM } from "./kim";
import { XI } from "./xi"; import { NETANYAHU } from "./netanyahu"; import { MACRON } from "./macron"; import { MELONI } from "./meloni";
export { MODI, TRUMP, PUTIN, KIM, XI, NETANYAHU, MACRON, MELONI };
export const CAST = [MODI, TRUMP, PUTIN, KIM, XI, NETANYAHU, MACRON, MELONI];
export { castFront, castSide, dressed, CAST_STRIDE } from "./kit";
export type { CastChar } from "./kit";
