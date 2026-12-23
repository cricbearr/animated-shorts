// "Why Nobody Entered This House": the shot plan (skill/DIRECTING.md), timed to the owner's joined voice take (2026-12-23). Plan stage.
import { LENS } from "../../shared/framing";
import { Exposure, Scene, V3, camera, shutter } from "../../shared/render/direct";
import { TOTAL, WORDS } from "./beats";

/** the frame word n (0 = the first) of a script line starts on */
export const at = (line: number, n = 0) => { const w = WORDS.filter((x) => x.line === line); return w[Math.min(n, w.length - 1)].f; };
export { TOTAL };

// ---- outside: a bald hill with one crooked house. The front faces south (+z); the path runs down the slope to the town ----
export const DOOR: V3 = [0, 0, -3], WINDOW: V3 = [-1.75, 1.5, -2.95], HOLE: V3 = [0.24, 0.27, -2.93], POLE: V3 = [1.02, 1.45, -2.72], SIGN: V3 = [0, 2.78, -2.86];
export const TOWN_Y = -4.1, slopeY = (z: number) => (z < 3.5 ? 0 : z > 14.5 ? TOWN_Y : (-(z - 3.5) * 4.1) / 11);
export const FLAME_OUT: V3 = [0.46, 0.98, -1.5];
// ---- inside: the old barbershop ----
const CHAIR_Z = -0.35;
export const ROOM = 40, CHAIR: V3 = [ROOM, 0, CHAIR_Z], GIRL_IN: V3 = [ROOM - 0.85, 0, 0.75], FLAME_IN: V3 = [ROOM - 0.52, 0.86, 1.08], CURTAIN: V3 = [ROOM + 1.75, 1.45, -1.72], DOG_IN: V3 = [ROOM - 0.2, 0.46, -1.28], PARROT: V3 = [ROOM + 0.05, 1.34, -0.42], SHADOW: V3 = [ROOM + 0.2, 2.05, -1.84], SCISSORS: V3 = [ROOM + 0.98, 1.02, -1.62], LEVER: V3 = [ROOM + 0.5, 0.17, CHAIR_Z + 0.1];
/** in the dark the thing sits up behind her */
export const EYES_IN: V3 = [ROOM - 0.45, 1.62, -0.3];

// ---- what happens when (revision 2) ----
/** shot 4: the mayor poses, turns and goes in; the door shuts behind him; it bursts open and he runs at the lens and stops there */
export const MAYOR_T = { turn: at(4, 6) - 6, shut: at(4, 8) - 6, burst: at(4, 10), stop: at(4, 11) + 4, feel: at(4, 14), sad: at(4, 17) };
/** shot 20: he has his back to us; the head comes round on "fat green parrot", then the comb, then the line */
export const BIRD_T = { turn: at(15, 6), front: at(15, 7), comb: at(15, 8) - 4 };
/** shot 24: the girl shoves the nailed door open; the vine that grew over the boards goes with it, off the sign, then off the pole, which spins */
export const VINE_T = { shove: at(17) + 2, sign: at(17) + 9, pole: at(17) + 16, clear: at(17) + 24 };

// ---- the foreground reveal: a man with hair to his knees strolls past and uncovers the queue ----
export const PACE = 0.052, WALK0 = at(18), QUEUE_END: V3 = [3.9, 0, 12.6], WALK_Z = 14.0;
export const walkerAt = (f: number): V3 => [0.15 + PACE * (f - WALK0), slopeY(WALK_Z), WALK_Z];
const FREE = WALK0 + 46, EASE = 20, slide = (f: number) => { const u = Math.max(0, Math.min(1, (f - FREE) / EASE)); return PACE * (Math.min(f, FREE) - WALK0 + EASE * (u - u * u * u + u ** 4 / 2)); };
/** the middle of a flame whose wick is at p */
const heart = (p: V3): V3 => [p[0], p[1] + 0.018, p[2]];
const N = LENS.normal, W = LENS.wide;

export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, shots: [
  { id: "hill", who: "two frightened neighbours under the house", why: "Who is afraid, and of what, in one picture: two faces, hair down to their knees, and the crooked house above them.", on: [0, 2.2, -3], size: 11, az: 2, el: -9, at: [0, 0.04], lens: N, creep: 0.12 },
  { id: "window", who: "the dark window, then two eyes", why: "Past the neighbours to the window that whispers. Then hold: black glass, until two eyes open on \"You're next\".", join: { f: at(1, 7), n: 44 }, on: WINDOW, size: 2.3, az: -4, el: 1, at: [0, 0.08], lens: N, blur: 2 },
  { id: "door", who: "the front door", why: "Twenty years in one look: a vine has grown over the door, the sign and a pole nobody recognises any more.", join: { cut: at(3) }, on: [0.1, 1.62, -2.9], size: 4.9, az: -7, el: 1, at: [0, 0.05], lens: N, creep: 0.12 },
  { id: "mayor", who: "the mayor", why: "One still frame, in and out: he poses, marches in and the door shuts. Then he bursts out, runs right up to the lens and finds out what is missing.", join: { cut: at(4) }, on: [0.05, 1.22, -1.5], size: 3.0, az: 2, el: 1, at: [0, 0.06], lens: N, blur: 1 },
  { id: "nails", who: "two neighbours with hammers", why: "The town's answer to fear. Hammer blows on the words.", join: { cut: at(5) }, on: [0.05, 1.2, -2.3], size: 3.5, az: -6, el: 3, at: [0, 0.12], lens: N, blur: 1 },
  { id: "dark", who: "the empty hill, and KC", why: "Nobody goes near it. Only KC drinks his chai on the fence and doesn't care.", join: { cut: at(5, 7) }, on: [0.1, 1.45, -2.4], size: 6.6, az: -5, el: 2, at: [0, 0.04], lens: N, creep: 0.06 },
  { id: "dog", who: "the girl and her dog", why: "Meet the two we care about, at their height, in front of the one door we fear.", join: { cut: at(6) }, on: [0.1, 0.72, -0.9], size: 2.5, az: 8, el: 3, at: [0, 0.14], lens: N, blur: 2 },
  { id: "hole", who: "the hole in the boards", why: "Follow the dog down to the hole. He is gone, and we stay on the black hole: the longest quiet moment outside.", join: { f: at(6, 7) - 8, n: 26 }, on: [0.2, 0.42, -2.6], size: 1.55, az: 6, el: 5, at: [0, 0.04], lens: N, blur: 2 },
  { id: "candle", who: "the girl with the candle", why: "Her fear and her decision, lit by one small flame. The lens goes into that flame.", join: { cut: at(7) }, on: [0.18, 0.98, -1.6], size: 1.55, az: 0, el: 1, at: [0, 0.2], lens: N, blur: 3 },
  { id: "inside", who: "the girl inside", why: "Out of the same flame, on the other side of the boards: it is all the light she has.", on: [GIRL_IN[0] + 0.05, 1.0, GIRL_IN[2]], size: 1.75, az: 0, el: 1, at: [0, 0.18], lens: N, blur: 3,
    join: { cut: at(8) - 3, via: { kind: "through", out: 11, in: 14, from: { on: heart(FLAME_OUT), size: 0.034, az: 0 }, to: { on: heart(FLAME_IN), size: 0.034, az: 0 } } } },
  { id: "shears", who: "a shadow on the wall", why: "Cut to what she sees: two huge blades that open and close on every snip. (It is a beak.)", join: { cut: at(8, 4) }, on: SHADOW, size: 3.4, az: -4, el: -3, at: [0, 0.02], lens: N },
  { id: "chair", who: "the empty chair", why: "Dead still, so the only thing that moves is the chair.", join: { cut: at(9) }, on: [CHAIR[0], 1.0, CHAIR[2]], size: 2.9, az: 10, el: 4, at: [0, 0.06], lens: N, blur: 2 },
  { id: "sit", who: "the girl, and two eyes behind her", why: "She hears it, we see it: the eyes open over her shoulder. We know, she doesn't.", join: { cut: at(10) }, on: [GIRL_IN[0] + 0.12, 1.12, GIRL_IN[2]], size: 1.5, az: 0, el: -1, at: [0, 0.1], lens: N, blur: 1 },
  { id: "out", who: "her candle", why: "Down to the last bit of light, and it dies.", join: { f: at(11) - 8, n: 16 }, on: [FLAME_IN[0], FLAME_IN[1] - 0.05, FLAME_IN[2]], size: 0.62, az: 0, el: 3, at: [0, 0.04], lens: N, blur: 3 },
  { id: "eyes", who: "two pairs of eyes in the dark", why: "Nothing but eyes: hers wide, the others right above her. Dead still.", join: { cut: at(12) }, on: [GIRL_IN[0] + 0.12, 1.18, GIRL_IN[2]], size: 1.5, az: 0, el: -1, at: [0, 0.06], lens: N },
  { id: "neck", who: "the girl's neck, then her scream", why: "From the side, so we see the soft thing before she feels it. She turns and screams at us.", join: { cut: at(13) }, on: [GIRL_IN[0], 1.0, GIRL_IN[2]], size: 1.35, az: -14, el: 1, at: [0, 0.12], lens: N, blur: 3 },
  { id: "curtain", who: "the girl tearing the curtain down", why: "She throws herself at it and the lens goes with her. The moon comes in.", on: [CURTAIN[0] - 0.3, 1.3, CURTAIN[2]], size: 2.9, az: 8, el: 1, at: [0, 0.1], lens: N, blur: 2, join: { cut: at(13, 9) + 2, via: { kind: "whip", out: 7, in: 10, yaw: 58, pitch: 4 } } },
  { id: "room", who: "the whole room in moonlight", why: "Still a little scary: cut fur leads behind the chair, and a hunched black shape with yellow eyes sits on top of it. The dog is not there.", join: { cut: at(14) }, on: [ROOM + 0.02, 1.3, -0.9], size: 4.7, az: -2, el: 6, at: [0, 0.04], lens: W, creep: 0.08 },
  { id: "haircut", who: "the dog", why: "The lens follows the fur and looks round the chair: there he is, for the first time. Then hold on him.", join: { f: at(14, 4), n: 24 }, on: [DOG_IN[0], 0.86, DOG_IN[2]], size: 1.4, az: -36, el: 3, at: [0, 0.08], lens: N, blur: 3 },
  { id: "parrot", who: "the parrot", why: "The black shape is a fat bird with a towel. He turns only his head, looks at us like the last customer of a long day, and says the scary voice's line in his own.", join: { f: at(15) - 2, n: 26 }, on: [PARROT[0], PARROT[1] + 0.5, PARROT[2]], size: 1.35, az: 4, el: 1, at: [0, 0.06], lens: N, blur: 3 },
  { id: "chair2", who: "the pedal of the chair", why: "New: how it turned by itself. One claw comes down on the pedal and the heavy chair swings round, as it did in the dark.", join: { cut: at(16) }, on: [CHAIR[0] + 0.34, 0.56, CHAIR[2]], size: 1.8, az: 10, el: 5, at: [0, 0.04], lens: N, blur: 2 },
  { id: "mirrors", who: "his beak in the mirror", why: "New: what the giant blades were. The same picture as the shadow, but now we see the bird that makes it.", join: { cut: at(16, 2) }, on: [ROOM - 0.75, 1.78, -1.9], size: 1.5, az: 0, el: 0, at: [0, 0], lens: N, blur: 1 },
  { id: "scissors", who: "the scissors and what hangs next to them", why: "New: what happened to the mayor. The last strip of curtain slides off, and his top hat and the other half of his beard hang on the next hook.", join: { cut: at(16, 4) }, on: [SCISSORS[0] + 0.17, SCISSORS[1] + 0.36, SCISSORS[2]], size: 1.4, az: -3, el: 2, at: [0, 0.02], lens: N, blur: 2 },
  { id: "sign", who: "the front of the house", why: "New: what the place is. The frame of shot 3. The girl shoves the door open, the vine tears off with it, the pole spins free and the sign says BARBER. Then nothing moves but the pole.", join: { cut: at(17) }, on: [0.1, 1.62, -2.9], size: 4.9, az: -7, el: 1, at: [0, 0.05], lens: N },
  { id: "open", who: "the parrot in the window", why: "The window that whispered, with the culprit in it, still open for business.", join: { f: at(17, 7) + 5, n: 22 }, on: WINDOW, size: 2.0, az: -4, el: 1, at: [0, 0.06], lens: N, blur: 2 },
  { id: "street", who: "a man with hair to his knees", why: "The clue that was there from the first second, now walking right through the picture. The lens strolls along.", join: { cut: at(18) }, on: (f) => [0.6 + slide(f), TOWN_Y + 1.32, 12.45], size: 4.25, az: 0, el: 1, at: [0, 0.1], lens: N },
  { id: "queue", who: "the whole town, in line", why: "His hair uncovers the end of the queue, and the lens climbs with it up to the house nobody would go near.", pass: "the man's hair", join: { f: at(19) + 2, n: 34 }, on: [1.3, -1.35, 5.6], size: 7.6, az: 6, el: -9, at: [0, 0.02], lens: N },
  { id: "first", who: "the mayor in the chair", why: "Back to the man who ran: same chair, same beard, and now he pays for it.", join: { cut: at(20) }, on: [CHAIR[0], 1.12, CHAIR[2]], size: 2.25, az: -8, el: 2, at: [0, 0.14], lens: N, blur: 2 },
  { id: "line", who: "the next three in line", why: "Everyone hears it. The two neighbours from the first shot are next.", join: { cut: at(21) }, on: [0.12, 1.05, -0.6], size: 2.95, az: 5, el: 2, at: [0, 0.14], lens: N, blur: 2 },
  { id: "next", who: "the parrot in the window", why: "The frame of the first \"You're next\", in daylight. The eyelids go up, then he says it.", join: { cut: at(21, 5) }, on: WINDOW, size: 2.3, az: -4, el: 1, at: [0, 0.08], lens: N, blur: 2 },
  { id: "again", who: "the two neighbours, as in the first shot", why: "The word lands on them: same place, same frame, same frightened faces as frame 0. Only the light is different, so the end runs into \"Every night\".", join: { cut: at(21, 7) + 12 }, on: [0, 2.2, -3], size: 11, az: 2, el: -9, at: [0, 0.04], lens: N },
] };
export const camAt = (f: number) => camera(SCENE, f);
export const shutterAt = (f: number): Exposure[] => shutter(SCENE, f);
