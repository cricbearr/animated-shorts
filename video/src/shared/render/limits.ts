// Counts the transition moves of a WHOLE short, across all its scenes, and compares them with the guideline. The numbers are not written here: they are read from
// the ```limits block in skill/DIRECTING.md (readRules), so that page is the only place to change them. Run by scripts/check_transitions.mjs, by itself before every render.
// Since 2026-12-23 more moves than the guideline is a warning (owner's decision): what stops a render is a move without a stated reason, or one the check can't see.
import { Scene, moves as movesOf } from "./direct";

export const KINDS = ["through", "whip", "reveal", "match", "slide", "time"] as const;
export type Kind = (typeof KINDS)[number];
type Tag = "move" | "reveal" | "review";
export type Rules = { most: { move: number; reveal: number }; counts: Record<Kind, Tag[]> };
export type Found = { scene: string; shot: string; frame: number; kind: Kind; why: string };
/** error: the render stops. warning: look at it and decide, the render goes on */
export type Issue = { level: "error" | "warning"; text: string; at?: Found };

export const readRules = (md: string): Rules => {
  const block = md.match(/```limits\n([\s\S]*?)```/)?.[1]; if (!block) throw new Error("skill/DIRECTING.md has no ```limits block");
  const say = new Map<string, string>(); for (const l of block.split("\n").map((x) => x.trim()).filter(Boolean)) { const m = l.match(/^([a-z ]+): *(.+)$/); if (!m || say.has(m[1])) throw new Error(`skill/DIRECTING.md limits: can't read "${l}"`); say.set(m[1], m[2]); }
  const take = (k: string) => { const v = say.get(k); if (v === undefined) throw new Error(`skill/DIRECTING.md limits: "${k}" is missing`); say.delete(k); return v; }, num = (k: string) => { const v = take(k); if (!/^\d+$/.test(v)) throw new Error(`skill/DIRECTING.md limits: "${k}" must be a whole number`); return +v; };
  const tags = (k: string) => take(k).split(",").map((x) => x.trim()).map((x) => { if (!["move", "reveal", "review"].includes(x)) throw new Error(`skill/DIRECTING.md limits: "${k}: ${x}" is not move, reveal or review`); return x as Tag; });
  const rules: Rules = { most: { move: num("most moves"), reveal: num("most reveals") }, counts: { through: tags("through"), whip: tags("whip"), reveal: tags("reveal"), match: tags("match"), slide: tags("slide"), time: tags("time") } };
  if (say.size) throw new Error(`skill/DIRECTING.md limits: "${[...say.keys()][0]}" is not a rule the check knows`); return rules;
};

const clock = (f: number, fps = 30) => `${(f / fps).toFixed(1)} s`;
export const where = (m: Found) => `scene "${m.scene}", shot "${m.shot}", frame ${m.frame} (${clock(m.frame)}), ${m.kind}`;
/** every scene of one short, by name -> totals and issues. Plain cuts, glides, pushes and holds are not moves and never appear here */
export const validate = (scenes: Record<string, Scene>, rules: Rules) => {
  const found: Found[] = Object.entries(scenes).sort((x, y) => x[1].a - y[1].a).flatMap(([scene, s]) => movesOf(s).map((m) => ({ scene, ...m }))), issues: Issue[] = [], is = (t: Tag) => found.filter((m) => rules.counts[m.kind].includes(t));
  for (const [tag, name] of [["move", "transition moves"], ["reveal", "foreground reveals"]] as const) is(tag).slice(rules.most[tag]).forEach((at, i) => issues.push({ level: "warning", at, text: `this is number ${rules.most[tag] + i + 1} of the ${name}, over the guideline of ${rules.most[tag]}: fine if the story needs it. Its reason: "${at.why}"` }));
  for (const at of found) if (!at.why.trim()) issues.push({ level: "error", at, text: "this move has no stated reason: write what it does for the story in `why`, or make it a plain cut" });
  for (const at of is("review")) issues.push({ level: "warning", at, text: `review this ${at.kind}: keep it only if the script planned it. Its reason: "${at.why}"` });
  return { found, moves: is("move").length, reveals: is("reveal").length, issues };
};
