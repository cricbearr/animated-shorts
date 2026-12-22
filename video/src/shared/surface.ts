// Look v2 surface kit (RETENTION.md §4c; the original recipe is linked in skill/HISTORY.md): hand-painted surfaces with
// relief, drawn on canvases (no image files). Every painter first builds a HEIGHT field (pieces high, joints low,
// small noise), then a COLOUR map (4-6 tones picked per piece, a lit lip on the top-left, a shade lip on the bottom-right,
// soft dark joints, speckle) and a NORMAL map (Sobel of the height field). twoTone materials light with three's
// perturbed normal, so the relief catches the sun with no shader change.
// Use: lam(key, () => surf(planksRelief(...))) — `surf` spreads map + normalMap + normalScale into the material params.
import * as THREE from "three";

export type Surface = { map: THREE.CanvasTexture; normalMap: THREE.CanvasTexture; normalScale: THREE.Vector2 };
type Ctx = CanvasRenderingContext2D;
type R = () => number;

const rngOf = (seed: number): R => {
  let s = (Math.abs(Math.floor(seed)) * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
const hash = (key: string) => { let h = 7; for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 1000003; return h; };
const cache = new Map<string, Surface>();

const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const hexRgb = (hex: string): [number, number, number] => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
/** colour jitter: value +-dv (fraction), keeps hue */
export const jitter = (r: R, hex: string, dv = 0.07) => {
  const [a, b, c] = hexRgb(hex), k = 1 + (r() * 2 - 1) * dv;
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0");
  return `#${ch(a)}${ch(b)}${ch(c)}`;
};
const grey = (v: number) => { const k = Math.max(0, Math.min(255, Math.round(v))); return `rgb(${k},${k},${k})`; };

/** Sobel normal map from a height canvas (0..255 grey), wrap-around so the texture tiles */
const normalFrom = (hc: HTMLCanvasElement, strength: number) => {
  const w = hc.width, h = hc.height, src = hc.getContext("2d")!.getImageData(0, 0, w, h).data;
  const H = (x: number, y: number) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  const out = canvas(w, h), g = out.getContext("2d")!, im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y - 1) + 2 * H(x + 1, y) + H(x + 1, y + 1)) - (H(x - 1, y - 1) + 2 * H(x - 1, y) + H(x - 1, y + 1));
    const dy = (H(x - 1, y + 1) + 2 * H(x, y + 1) + H(x + 1, y + 1)) - (H(x - 1, y - 1) + 2 * H(x, y - 1) + H(x + 1, y - 1));
    let nx = -dx * strength, ny = dy * strength, nz = 1;
    const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L;
    const i = (y * w + x) * 4;
    d[i] = Math.round((nx * 0.5 + 0.5) * 255); d[i + 1] = Math.round((ny * 0.5 + 0.5) * 255); d[i + 2] = Math.round((nz * 0.5 + 0.5) * 255); d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return out;
};
const tex = (c: HTMLCanvasElement, srgb: boolean) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16;
  return t;
};
/** build (cached): paint(height ctx, colour ctx, rng) draws both canvases; then the normal map is derived */
const make = (key: string, w: number, h: number, strength: number, scale: number, paint: (hg: Ctx, cg: Ctx, r: R) => void): Surface => {
  let s = cache.get(key);
  if (s) return s;
  const hc = canvas(w, h), cc = canvas(w, h), hg = hc.getContext("2d")!, cg = cc.getContext("2d")!;
  hg.fillStyle = grey(128); hg.fillRect(0, 0, w, h);
  paint(hg, cg, rngOf(hash(key)));
  s = { map: tex(cc, true), normalMap: tex(normalFrom(hc, strength), false), normalScale: new THREE.Vector2(scale, scale) };
  cache.set(key, s);
  return s;
};
/** material params from a surface (spread into lam's make()) */
export const surf = (s: Surface, extra: THREE.MeshLambertMaterialParameters = {}): THREE.MeshLambertMaterialParameters =>
  ({ map: s.map, normalMap: s.normalMap, normalScale: s.normalScale, ...extra });
/** a clone of a surface with its own repeat (both maps) */
export const surfRep = (s: Surface, x: number, y: number): Surface => {
  const a = s.map.clone(), b = s.normalMap.clone();
  a.repeat.set(x, y); b.repeat.set(x, y); a.needsUpdate = b.needsUpdate = true;
  return { map: a, normalMap: b, normalScale: s.normalScale };
};

// ---------------- shared strokes ----------------
/** a raised piece: height plateau + bevel, colour fill + lit lip (top-left) + shade lip (bottom-right) */
const piece = (hg: Ctx, cg: Ctx, x: number, y: number, w: number, h: number, col: string, hv: number, bevel: number, lip = 0.28, shadeLip = 0.2) => {
  for (let k = 0; k < bevel; k++) { hg.fillStyle = grey(60 + ((hv - 60) * (k + 1)) / bevel); hg.fillRect(x + k, y + k, w - 2 * k, h - 2 * k); }
  cg.fillStyle = col; cg.fillRect(x, y, w, h);
  cg.fillStyle = `rgba(255,248,230,${lip})`; cg.fillRect(x, y, w, Math.max(2, bevel * 0.8)); cg.fillRect(x, y, Math.max(2, bevel * 0.6), h);
  cg.fillStyle = `rgba(20,12,24,${shadeLip})`; cg.fillRect(x, y + h - Math.max(2, bevel), w, Math.max(2, bevel)); cg.fillRect(x + w - Math.max(2, bevel * 0.7), y, Math.max(2, bevel * 0.7), h);
};
/** fine speckle in both maps */
const speckle = (hg: Ctx, cg: Ctx, r: R, w: number, h: number, n: number, dark = "rgba(40,25,20,0.10)", light = "rgba(255,250,235,0.08)", hAmp = 18, size = 3) => {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, s = 1 + r() * size, up = r() < 0.5;
    cg.fillStyle = up ? light : dark; cg.fillRect(x, y, s, s);
    hg.fillStyle = up ? `rgba(255,255,255,${hAmp / 255})` : `rgba(0,0,0,${hAmp / 255})`; hg.fillRect(x, y, s, s);
  }
};
/** soft blotches (stains, trowel marks) in colour only */
const blotches = (cg: Ctx, r: R, w: number, h: number, n: number, col: string, rmin: number, rmax: number) => {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rr = rmin + r() * (rmax - rmin);
    const gr = cg.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)");
    cg.fillStyle = gr;
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { cg.save(); cg.translate(ox, oy); cg.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); cg.restore(); }
  }
};

// ---------------- painters ----------------
/** wooden floor boards running along u: rows of boards of random length, grain lines, knots, dark joints.
 *  tex covers `rows` boards across; tile it so a board is ~0.14-0.2 m wide. */
export const planksRelief = (key: string, pal: string[], o: { size?: number; rows?: number; joint?: string } = {}) => {
  const S = o.size ?? 2048, rows = o.rows ?? 12, joint = o.joint ?? "#2a1a14";
  return make(key, S, S, 2.4, 1.0, (hg, cg, r) => {
    cg.fillStyle = joint; cg.fillRect(0, 0, S, S);
    hg.fillStyle = grey(40); hg.fillRect(0, 0, S, S);
    const rh = S / rows, gap = Math.max(4, Math.round(S / 400));
    for (let row = 0; row < rows; row++) {
      let x = -r() * S * 0.4;
      while (x < S) {
        const len = S * (0.28 + r() * 0.42), base = jitter(r, pal[Math.floor(r() * pal.length)], 0.08);
        const y0 = row * rh;
        // wrap: draw at x and x - S so the texture tiles along u
        for (const ox of [0, -S, S]) {
          const px = x + ox;
          if (px > S || px + len < 0) continue;
          piece(hg, cg, px + gap / 2, y0 + gap / 2, len - gap, rh - gap, base, 200 + r() * 20, Math.round(gap * 1.6), 0.22, 0.24);
        }
        // grain: long wavy lines along the board
        for (let k = 0; k < 9; k++) {
          const gy = y0 + gap + (rh - 2 * gap) * r(), amp = 2 + r() * 5, ph = r() * 6;
          cg.strokeStyle = r() < 0.5 ? "rgba(60,35,20,0.22)" : "rgba(255,235,200,0.12)"; cg.lineWidth = 1 + r() * 2.5;
          hg.strokeStyle = "rgba(0,0,0,0.10)"; hg.lineWidth = 2;
          for (const c of [cg, hg]) {
            c.beginPath();
            for (let t = 0; t <= 1.0001; t += 0.02) { const px = x + len * t, py = gy + amp * Math.sin(ph + t * 9); if (t === 0) c.moveTo(px, py); else c.lineTo(px, py); }
            c.stroke();
          }
        }
        // a knot now and then
        if (r() < 0.35) {
          const kx = x + len * (0.2 + 0.6 * r()), ky = y0 + rh * (0.3 + 0.4 * r()), kr = rh * (0.08 + 0.08 * r());
          cg.fillStyle = "rgba(70,40,22,0.55)"; cg.beginPath(); cg.ellipse(kx, ky, kr * 1.8, kr, 0, 0, Math.PI * 2); cg.fill();
          cg.strokeStyle = "rgba(70,40,22,0.25)"; cg.lineWidth = 2; cg.beginPath(); cg.ellipse(kx, ky, kr * 3, kr * 1.7, 0, 0, Math.PI * 2); cg.stroke();
          hg.fillStyle = "rgba(0,0,0,0.25)"; hg.beginPath(); hg.ellipse(kx, ky, kr * 1.8, kr, 0, 0, Math.PI * 2); hg.fill();
        }
        // nail heads at the board ends
        for (const nx of [x + gap * 4, x + len - gap * 5]) for (const ny of [y0 + rh * 0.3, y0 + rh * 0.7]) {
          cg.fillStyle = "rgba(40,30,30,0.6)"; cg.beginPath(); cg.arc(nx, ny, gap * 0.7, 0, Math.PI * 2); cg.fill();
        }
        x += len;
      }
    }
    speckle(hg, cg, r, S, S, 9000, "rgba(50,30,20,0.12)", "rgba(255,240,210,0.07)", 14, 3);
    blotches(cg, r, S, S, 10, "rgba(60,35,20,0.10)", S * 0.04, S * 0.12);
  });
};

/** plaster wall: trowel blotches, hairline cracks, fine sand speckle; optional painted vertical stripes (wallpaper) */
export const plasterWall = (key: string, base: string, o: { size?: number; stripe?: string; stripeW?: number; motif?: string } = {}) => {
  const S = o.size ?? 1024;
  return make(key, S, S, 2.0, 0.8, (hg, cg, r) => {
    cg.fillStyle = base; cg.fillRect(0, 0, S, S);
    if (o.stripe) {
      const sw = o.stripeW ?? S / 8;
      for (let x = 0; x < S; x += 2 * sw) {
        cg.fillStyle = o.stripe; cg.fillRect(x, 0, sw, S);
        hg.fillStyle = "rgba(255,255,255,0.06)"; hg.fillRect(x, 0, sw, S);
        cg.fillStyle = "rgba(255,250,235,0.18)"; cg.fillRect(x, 0, 3, S); cg.fillStyle = "rgba(30,20,30,0.12)"; cg.fillRect(x + sw - 3, 0, 3, S);
      }
    }
    if (o.motif) {
      // small embossed diamond motif in the plain bands
      const step = S / 8;
      for (let y = step / 2; y < S; y += step) for (let x = step * 1.5; x < S; x += step * 2) {
        cg.fillStyle = o.motif; hg.fillStyle = "rgba(255,255,255,0.18)";
        for (const c of [cg, hg]) { c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x + 9, y); c.lineTo(x, y + 14); c.lineTo(x - 9, y); c.closePath(); c.fill(); }
      }
    }
    // trowel blotches: big soft height bumps + matching tone change
    for (let i = 0; i < 70; i++) {
      const x = r() * S, y = r() * S, rr = S * (0.03 + r() * 0.09), up = r() < 0.5;
      const gh = hg.createRadialGradient(x, y, 0, x, y, rr); gh.addColorStop(0, up ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.16)"); gh.addColorStop(1, "rgba(128,128,128,0)");
      hg.fillStyle = gh; hg.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
      const gc = cg.createRadialGradient(x, y, 0, x, y, rr); gc.addColorStop(0, up ? "rgba(255,250,235,0.10)" : "rgba(60,40,40,0.09)"); gc.addColorStop(1, "rgba(0,0,0,0)");
      cg.fillStyle = gc; cg.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
    }
    // hairline cracks
    for (let i = 0; i < 6; i++) {
      let x = r() * S, y = r() * S;
      cg.strokeStyle = "rgba(60,40,40,0.35)"; cg.lineWidth = 1.5; hg.strokeStyle = "rgba(0,0,0,0.4)"; hg.lineWidth = 2;
      cg.beginPath(); hg.beginPath(); cg.moveTo(x, y); hg.moveTo(x, y);
      for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 40; y += 10 + r() * 24; cg.lineTo(x, y); hg.lineTo(x, y); }
      cg.stroke(); hg.stroke();
    }
    speckle(hg, cg, r, S, S, 14000, "rgba(60,40,40,0.08)", "rgba(255,255,245,0.08)", 12, 2);
  });
};

/** patchwork quilt: puffy squares (each a pillow in the height field), stitched seams, a print per square */
export const quiltRelief = (key: string, pal: string[], o: { size?: number; n?: number } = {}) => {
  const S = o.size ?? 1024, n = o.n ?? 4, c = S / n;
  return make(key, S, S, 3.0, 1.2, (hg, cg, r) => {
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = i * c, y = j * c, col = jitter(r, pal[(i + j * 3 + Math.floor(r() * 2)) % pal.length], 0.06);
      cg.fillStyle = col; cg.fillRect(x, y, c, c);
      // pillow: radial height
      const gh = hg.createRadialGradient(x + c / 2, y + c / 2, c * 0.05, x + c / 2, y + c / 2, c * 0.62);
      gh.addColorStop(0, grey(230)); gh.addColorStop(0.75, grey(150)); gh.addColorStop(1, grey(50));
      hg.fillStyle = gh; hg.fillRect(x, y, c, c);
      // a print: dots, stripes or tiny stars
      const kind = (i * 7 + j * 3) % 3;
      cg.fillStyle = "rgba(255,250,235,0.35)"; cg.strokeStyle = "rgba(255,250,235,0.3)"; cg.lineWidth = c * 0.03;
      if (kind === 0) for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) { cg.beginPath(); cg.arc(x + c * (0.1 + 0.2 * a), y + c * (0.1 + 0.2 * b), c * 0.03, 0, Math.PI * 2); cg.fill(); }
      else if (kind === 1) for (let a = 0; a < 6; a++) { cg.beginPath(); cg.moveTo(x, y + c * (a + 0.5) / 6); cg.lineTo(x + c, y + c * (a + 0.5) / 6); cg.stroke(); }
      else for (let a = 0; a < 4; a++) { const sx = x + c * (0.2 + 0.6 * r()), sy = y + c * (0.2 + 0.6 * r()); cg.beginPath(); for (let k = 0; k < 10; k++) { const ang = (k * Math.PI) / 5, rr = k % 2 ? c * 0.025 : c * 0.06; cg.lineTo(sx + rr * Math.sin(ang), sy - rr * Math.cos(ang)); } cg.fill(); }
      // shade the pillow edges in colour too
      const gc = cg.createRadialGradient(x + c * 0.42, y + c * 0.42, c * 0.1, x + c / 2, y + c / 2, c * 0.7);
      gc.addColorStop(0, "rgba(255,250,235,0.12)"); gc.addColorStop(0.7, "rgba(0,0,0,0)"); gc.addColorStop(1, "rgba(30,20,40,0.30)");
      cg.fillStyle = gc; cg.fillRect(x, y, c, c);
      // stitches along the seams
      cg.strokeStyle = "rgba(255,245,225,0.75)"; cg.lineWidth = c * 0.012; cg.setLineDash([c * 0.04, c * 0.03]);
      cg.strokeRect(x + c * 0.04, y + c * 0.04, c * 0.92, c * 0.92); cg.setLineDash([]);
    }
    speckle(hg, cg, r, S, S, 6000, "rgba(40,25,40,0.08)", "rgba(255,255,245,0.06)", 10, 2);
  });
};

/** woven rug: border bands, a diamond field, weave texture */
export const rugRelief = (key: string, field: string, border: string, accent: string, o: { size?: number } = {}) => {
  const S = o.size ?? 1024;
  return make(key, S, S, 1.6, 0.8, (hg, cg, r) => {
    cg.fillStyle = border; cg.fillRect(0, 0, S, S);
    const b = S * 0.09;
    cg.fillStyle = field; cg.fillRect(b, b, S - 2 * b, S - 2 * b);
    cg.strokeStyle = accent; cg.lineWidth = S * 0.018; cg.strokeRect(b * 0.5, b * 0.5, S - b, S - b);
    for (let k = 0; k < 3; k++) {
      const s = S * (0.12 + 0.12 * k);
      cg.strokeStyle = k % 2 ? accent : border; cg.lineWidth = S * 0.025;
      cg.beginPath(); cg.moveTo(S / 2, S / 2 - s); cg.lineTo(S / 2 + s * 0.75, S / 2); cg.lineTo(S / 2, S / 2 + s); cg.lineTo(S / 2 - s * 0.75, S / 2); cg.closePath(); cg.stroke();
    }
    // weave: tiny alternating ridges
    for (let y = 0; y < S; y += 6) for (let x = (y / 6) % 2 ? 0 : 6; x < S; x += 12) {
      hg.fillStyle = "rgba(255,255,255,0.10)"; hg.fillRect(x, y, 6, 4);
      cg.fillStyle = "rgba(255,250,235,0.05)"; cg.fillRect(x, y, 6, 2);
    }
    // fringe ends
    for (let x = 0; x < S; x += 10) { cg.fillStyle = "rgba(240,230,210,0.9)"; cg.fillRect(x, 0, 4, b * 0.18); cg.fillRect(x, S - b * 0.18, 4, b * 0.18); }
    speckle(hg, cg, r, S, S, 8000, "rgba(30,20,20,0.10)", "rgba(255,250,240,0.07)", 10, 2);
  });
};

/** painted wood for furniture: wide panels with grain, a lit edge and a dark joint every `panels` */
export const woodPanel = (key: string, base: string, o: { size?: number; panels?: number } = {}) =>
  planksRelief(key, [base, jitter(rngOf(hash(key) + 1), base, 0.08), jitter(rngOf(hash(key) + 2), base, 0.1)], { size: o.size ?? 1024, rows: o.panels ?? 4, joint: "#2a1a14" });

/** asphalt: dark chips, tar seams and patch repairs, a worn painted line can be added on top by the caller */
export const asphaltRelief = (key: string, o: { size?: number } = {}) => {
  const S = o.size ?? 2048;
  return make(key, S, S, 2.2, 1.0, (hg, cg, r) => {
    cg.fillStyle = "#5c5b62"; cg.fillRect(0, 0, S, S);
    blotches(cg, r, S, S, 30, "rgba(30,30,36,0.22)", S * 0.05, S * 0.18);
    blotches(cg, r, S, S, 20, "rgba(150,145,140,0.10)", S * 0.04, S * 0.14);
    // repaired patches
    for (let i = 0; i < 4; i++) {
      const x = r() * S, y = r() * S, w = S * (0.08 + r() * 0.12), h = S * (0.06 + r() * 0.1);
      cg.fillStyle = "rgba(40,40,46,0.55)"; cg.fillRect(x, y, w, h);
      hg.fillStyle = grey(150); hg.fillRect(x, y, w, h);
    }
    // chips: each a little raised stone with a lit top
    for (let i = 0; i < 26000; i++) {
      const x = r() * S, y = r() * S, s = 2 + r() * 5, v = 70 + r() * 90;
      cg.fillStyle = `rgb(${v},${v - 2},${v + 4})`; cg.fillRect(x, y, s, s);
      cg.fillStyle = "rgba(255,255,255,0.12)"; cg.fillRect(x, y, s, 1);
      hg.fillStyle = grey(150 + r() * 60); hg.fillRect(x, y, s, s);
    }
    // cracks
    for (let i = 0; i < 8; i++) {
      let x = r() * S, y = r() * S;
      cg.strokeStyle = "rgba(20,20,24,0.6)"; cg.lineWidth = 3; hg.strokeStyle = grey(30); hg.lineWidth = 4;
      cg.beginPath(); hg.beginPath(); cg.moveTo(x, y); hg.moveTo(x, y);
      for (let k = 0; k < 10; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; cg.lineTo(x, y); hg.lineTo(x, y); }
      cg.stroke(); hg.stroke();
    }
  });
};

/** paving slabs / kerb stones: rectangular slabs in a running bond, each its own tone, chipped corners */
export const pavingRelief = (key: string, pal: string[], o: { size?: number; cols?: number; rows?: number } = {}) => {
  const S = o.size ?? 2048, cols = o.cols ?? 4, rows = o.rows ?? 6;
  return make(key, S, S, 2.6, 1.0, (hg, cg, r) => {
    cg.fillStyle = "#6e6458"; cg.fillRect(0, 0, S, S);
    hg.fillStyle = grey(40); hg.fillRect(0, 0, S, S);
    const cw = S / cols, rh = S / rows, gap = 10;
    for (let j = 0; j < rows; j++) for (let i = -1; i < cols; i++) {
      const x = i * cw + (j % 2 ? cw / 2 : 0), y = j * rh, col = jitter(r, pal[Math.floor(r() * pal.length)], 0.07);
      piece(hg, cg, x + gap / 2, y + gap / 2, cw - gap, rh - gap, col, 190 + r() * 40, 14, 0.25, 0.22);
      // chipped corner
      if (r() < 0.4) { cg.fillStyle = "#6e6458"; cg.beginPath(); cg.moveTo(x + cw - gap, y + gap); cg.lineTo(x + cw - gap - 26, y + gap); cg.lineTo(x + cw - gap, y + gap + 22); cg.fill(); }
    }
    speckle(hg, cg, r, S, S, 20000, "rgba(40,30,30,0.12)", "rgba(255,250,240,0.10)", 16, 3);
    blotches(cg, r, S, S, 16, "rgba(60,50,40,0.12)", S * 0.03, S * 0.1);
  });
};

/** brick wall with relief: running bond, per-brick tone, recessed mortar */
export const brickRelief = (key: string, pal: string[], o: { size?: number; mortar?: string } = {}) => {
  const S = o.size ?? 1024, cols = 4, rows = 12;
  return make(key, S, S, 2.4, 1.0, (hg, cg, r) => {
    cg.fillStyle = o.mortar ?? "#cbbca6"; cg.fillRect(0, 0, S, S);
    hg.fillStyle = grey(50); hg.fillRect(0, 0, S, S);
    const cw = S / cols, rh = S / rows, gap = 7;
    for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) {
      const x = i * cw + (j % 2 ? cw / 2 : 0), y = j * rh;
      piece(hg, cg, x + gap / 2, y + gap / 2, cw - gap, rh - gap, jitter(r, pal[Math.floor(r() * pal.length)], 0.09), 200, 6, 0.22, 0.25);
    }
    speckle(hg, cg, r, S, S, 12000, "rgba(40,20,20,0.14)", "rgba(255,240,220,0.08)", 16, 2);
  });
};

/** sheet metal / painted steel: a few panels with rivets and a soft highlight band */
export const metalPlate = (key: string, base: string, o: { size?: number } = {}) => {
  const S = o.size ?? 512;
  return make(key, S, S, 2.0, 0.8, (hg, cg, r) => {
    cg.fillStyle = base; cg.fillRect(0, 0, S, S);
    const g = cg.createLinearGradient(0, 0, S, S); g.addColorStop(0.3, "rgba(255,255,255,0)"); g.addColorStop(0.45, "rgba(255,255,255,0.16)"); g.addColorStop(0.6, "rgba(255,255,255,0)");
    cg.fillStyle = g; cg.fillRect(0, 0, S, S);
    for (const y of [0, S / 2]) { cg.fillStyle = "rgba(20,20,30,0.35)"; cg.fillRect(0, y, S, 4); hg.fillStyle = grey(40); hg.fillRect(0, y, S, 4); }
    for (const y of [12, S / 2 + 12, S / 2 - 12, S - 12]) for (let x = 16; x < S; x += 48) {
      cg.fillStyle = "rgba(255,255,255,0.35)"; cg.beginPath(); cg.arc(x - 1, y - 1, 4, 0, Math.PI * 2); cg.fill();
      cg.fillStyle = "rgba(20,20,30,0.4)"; cg.beginPath(); cg.arc(x + 1, y + 1, 4, 0, Math.PI * 2); cg.fill();
      hg.fillStyle = grey(220); hg.beginPath(); hg.arc(x, y, 5, 0, Math.PI * 2); hg.fill();
    }
    speckle(hg, cg, r, S, S, 3000, "rgba(20,20,30,0.08)", "rgba(255,255,255,0.06)", 8, 2);
  });
};

/** fresh snow (2026-12-10, coldphone short): soft drifts (broad height swells), blue-grey hollows, bright crests,
 *  sparkle and a few footprints; tile it every ~3-4 m */
export const snowRelief = (key: string, o: { size?: number; prints?: boolean } = {}) => {
  const S = o.size ?? 1024;
  return make(key, S, S, 1.6, 0.9, (hg, cg, r) => {
    cg.fillStyle = "#eef3fa"; cg.fillRect(0, 0, S, S);
    // drifts: broad swells in the height field, cool hollows / warm crests in colour
    for (let i = 0; i < 38; i++) {
      const x = r() * S, y = r() * S, rr = S * (0.06 + r() * 0.16), up = r() < 0.55;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
        const gh = hg.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rr);
        gh.addColorStop(0, up ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.2)"); gh.addColorStop(1, "rgba(0,0,0,0)");
        hg.fillStyle = gh; hg.fillRect(x + ox - rr, y + oy - rr, 2 * rr, 2 * rr);
      }
    }
    blotches(cg, r, S, S, 26, "rgba(150,175,215,0.22)", S * 0.05, S * 0.15);
    blotches(cg, r, S, S, 18, "rgba(255,255,255,0.55)", S * 0.04, S * 0.12);
    // wind ripples
    for (let i = 0; i < 40; i++) {
      const x = r() * S, y = r() * S, l = S * (0.04 + r() * 0.08);
      cg.strokeStyle = "rgba(160,185,220,0.35)"; cg.lineWidth = 2; hg.strokeStyle = grey(110); hg.lineWidth = 3;
      for (const g of [cg, hg]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - l * 0.12, x + l, y); g.stroke(); }
    }
    if (o.prints !== false) for (let i = 0; i < 6; i++) { // a short trail of boot prints
      let x = r() * S, y = r() * S; const a = r() * Math.PI * 2;
      for (let k = 0; k < 5; k++) {
        const px = x + (k % 2 ? 1 : -1) * 14 * Math.cos(a + Math.PI / 2), py = y + (k % 2 ? 1 : -1) * 14 * Math.sin(a + Math.PI / 2);
        cg.fillStyle = "rgba(140,165,205,0.45)"; hg.fillStyle = grey(70);
        for (const g of [cg, hg]) { g.save(); g.translate(px, py); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 16, 8, 0, 0, 7); g.fill(); g.restore(); }
        x += 46 * Math.cos(a); y += 46 * Math.sin(a);
      }
    }
    speckle(hg, cg, r, S, S, 9000, "rgba(120,145,190,0.10)", "rgba(255,255,255,0.9)", 10, 2);
  });
};

/** frozen lake ice: deep teal-blue with milky frost streaks, white crack lines, skate scratches, wind-blown snow patches */
export const iceRelief = (key: string, o: { size?: number } = {}) => {
  const S = o.size ?? 2048;
  return make(key, S, S, 1.4, 0.8, (hg, cg, r) => {
    cg.fillStyle = "#86bfd8"; cg.fillRect(0, 0, S, S);
    blotches(cg, r, S, S, 30, "rgba(40,110,150,0.25)", S * 0.05, S * 0.2);
    blotches(cg, r, S, S, 24, "rgba(235,248,255,0.35)", S * 0.04, S * 0.14);
    // frost streaks (milky bands)
    for (let i = 0; i < 26; i++) {
      const y = r() * S, x = r() * S, l = S * (0.15 + r() * 0.3);
      cg.strokeStyle = "rgba(240,250,255,0.28)"; cg.lineWidth = 6 + r() * 14;
      cg.beginPath(); cg.moveTo(x, y); cg.lineTo(x + l, y + (r() - 0.5) * 60); cg.stroke();
    }
    // cracks: white, branching, recessed
    for (let i = 0; i < 14; i++) {
      let x = r() * S, y = r() * S;
      cg.strokeStyle = "rgba(255,255,255,0.85)"; cg.lineWidth = 2.5; hg.strokeStyle = grey(70); hg.lineWidth = 3;
      for (const g of [cg, hg]) { g.beginPath(); g.moveTo(x, y); }
      for (let k = 0; k < 9; k++) { x += (r() - 0.5) * 140; y += (r() - 0.5) * 140; cg.lineTo(x, y); hg.lineTo(x, y); }
      cg.stroke(); hg.stroke();
    }
    // skate scratches: long thin arcs
    for (let i = 0; i < 30; i++) {
      const x = r() * S, y = r() * S, rr = S * (0.1 + r() * 0.3), a0 = r() * 6.28;
      cg.strokeStyle = "rgba(255,255,255,0.4)"; cg.lineWidth = 1.5;
      cg.beginPath(); cg.arc(x, y, rr, a0, a0 + 0.5 + r() * 0.8); cg.stroke();
    }
    // snow patches drifted onto the ice
    for (let i = 0; i < 10; i++) {
      const x = r() * S, y = r() * S, rr = S * (0.02 + r() * 0.05);
      const gc = cg.createRadialGradient(x, y, 0, x, y, rr); gc.addColorStop(0, "rgba(248,252,255,0.95)"); gc.addColorStop(1, "rgba(248,252,255,0)");
      cg.fillStyle = gc; cg.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
      const gh = hg.createRadialGradient(x, y, 0, x, y, rr); gh.addColorStop(0, "rgba(255,255,255,0.3)"); gh.addColorStop(1, "rgba(255,255,255,0)");
      hg.fillStyle = gh; hg.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
    }
    speckle(hg, cg, r, S, S, 6000, "rgba(30,80,110,0.10)", "rgba(255,255,255,0.35)", 8, 2);
  });
};

// ---------------- added 2026-12-12 (sticks short, the reference detail study: RETENTION.md §4e) ----------------
/** polished marble tiles: soft veins that wander across each tile, per-tile tone, thin dark joints, an inlaid star of a
 *  second stone at every 4-tile crossing (pietra dura); tiles = tiles across the texture */
export const marbleRelief = (key: string, base: string, vein: string, inlay: string, o: { size?: number; tiles?: number } = {}) => {
  const S = o.size ?? 2048, n = o.tiles ?? 4;
  return make(key, S, S, 2.2, 0.7, (hg, cg, r) => {
    const t = S / n, gap = Math.max(4, Math.round(S / 380));
    cg.fillStyle = "#8a8070"; cg.fillRect(0, 0, S, S);
    hg.fillStyle = grey(50); hg.fillRect(0, 0, S, S);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = i * t, y = j * t;
      piece(hg, cg, x + gap / 2, y + gap / 2, t - gap, t - gap, jitter(r, base, 0.035), 200, Math.round(gap * 1.4), 0.16, 0.12);
      cg.save(); cg.beginPath(); cg.rect(x + gap / 2, y + gap / 2, t - gap, t - gap); cg.clip();
      for (let v = 0; v < 5; v++) { // veins: long wandering strokes, a soft halo + a sharp core
        let px = x + r() * t, py = y + r() * t, a = r() * Math.PI * 2;
        const pts: [number, number][] = [];
        for (let k = 0; k < 40; k++) { a += (r() - 0.5) * 0.6; px += Math.cos(a) * t * 0.04; py += Math.sin(a) * t * 0.04; pts.push([px, py]); }
        for (const [w, al] of [[t * 0.03, 0.06], [t * 0.008, 0.28], [t * 0.003, 0.45]] as const) {
          cg.strokeStyle = vein; cg.globalAlpha = al * (0.5 + r() * 0.5); cg.lineWidth = w; cg.lineCap = "round";
          cg.beginPath(); pts.forEach(([qx, qy], k) => (k ? cg.lineTo(qx, qy) : cg.moveTo(qx, qy))); cg.stroke();
        }
        cg.globalAlpha = 1;
      }
      cg.restore();
    }
    // an inlaid eight-point star of the second stone at the tile crossings (every second one)
    for (let j = 0; j <= n; j += 2) for (let i = 0; i <= n; i += 2) {
      const cx = (i * t) % S, cy = (j * t) % S, R1 = t * 0.22, R2 = t * 0.09;
      for (const [ox, oy] of [[0, 0], [S, 0], [0, S], [S, S]]) {
        const pts: [number, number][] = [];
        for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2 + Math.PI / 8, rr = k % 2 ? R2 : R1; pts.push([cx - ox + rr * Math.cos(a), cy - oy + rr * Math.sin(a)]); }
        for (const [g2, fill] of [[hg, grey(170)], [cg, inlay]] as const) { g2.fillStyle = fill; g2.beginPath(); pts.forEach(([qx, qy], k) => (k ? g2.lineTo(qx, qy) : g2.moveTo(qx, qy))); g2.closePath(); g2.fill(); }
        cg.strokeStyle = "rgba(40,30,20,0.6)"; cg.lineWidth = gap * 0.6; cg.beginPath(); pts.forEach(([qx, qy], k) => (k ? cg.lineTo(qx, qy) : cg.moveTo(qx, qy))); cg.closePath(); cg.stroke();
      }
    }
    speckle(hg, cg, r, S, S, 16000, "rgba(60,50,40,0.06)", "rgba(255,255,250,0.10)", 8, 2);
    // polish: a few soft bright streaks (the sheen reads as a reflective floor)
    blotches(cg, r, S, S, 10, "rgba(255,255,255,0.10)", S * 0.04, S * 0.12);
  });
};

/** a hand-knotted carpet with a medallion, a floral field, three borders and pile relief; the texture is ONE carpet
 *  (map it once, not tiled); w x h canvas px */
export const persianRug = (key: string, pal: { field: string; medal: string; border: string; accent: string; ink: string }, o: { w?: number; h?: number } = {}) => {
  const W = o.w ?? 1024, H = o.h ?? 2048;
  return make(key, W, H, 1.4, 0.7, (hg, cg, r) => {
    const fillE = (cx: number, cy: number, rx: number, ry: number, col: string, rot = 0) => { cg.fillStyle = col; cg.beginPath(); cg.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); cg.fill(); };
    cg.fillStyle = pal.border; cg.fillRect(0, 0, W, H);
    const b = W * 0.11;
    // borders: outer guard, main border with a running vine, inner guard
    cg.fillStyle = pal.ink; cg.fillRect(b * 0.12, b * 0.12, W - b * 0.24, H - b * 0.24);
    cg.fillStyle = pal.border; cg.fillRect(b * 0.2, b * 0.2, W - b * 0.4, H - b * 0.4);
    for (let s = 0; s < 2 * (W + H); s += b * 0.55) { // the vine: rosettes along the main border
      const p = s < W ? [s, b * 0.55] : s < W + H ? [W - b * 0.55, s - W] : s < 2 * W + H ? [W - (s - W - H), H - b * 0.55] : [b * 0.55, H - (s - 2 * W - H)];
      for (let k = 0; k < 6; k++) fillE(p[0] + Math.cos(k * 1.05) * b * 0.13, p[1] + Math.sin(k * 1.05) * b * 0.13, b * 0.07, b * 0.05, pal.accent, k * 1.05);
      fillE(p[0], p[1], b * 0.06, b * 0.06, pal.medal);
    }
    cg.fillStyle = pal.ink; cg.fillRect(b * 0.92, b * 0.92, W - b * 1.84, H - b * 1.84);
    cg.fillStyle = pal.field; cg.fillRect(b, b, W - 2 * b, H - 2 * b);
    // the field: a lattice of small flowers and leaves
    // (12-12 draft 3) a fine field: small sprigs on a tight offset lattice (the first, coarser one read as polka dots)
    for (let y = b * 1.2; y < H - b * 1.1; y += W * 0.036) for (let x = b * 1.2 + (Math.round(y / (W * 0.036)) % 2) * W * 0.019; x < W - b * 1.1; x += W * 0.038) {
      cg.globalAlpha = 0.75;
      fillE(x, y, W * 0.005, W * 0.01, pal.accent, 0.6); fillE(x, y, W * 0.005, W * 0.01, pal.accent, -0.6);
      fillE(x, y, W * 0.004, W * 0.004, pal.medal);
      cg.globalAlpha = 1;
    }
    // the medallion: a lobed lozenge with pendants, a centre rosette; corner quarter-medallions
    const cx = W / 2, cy = H / 2;
    const lobed = (rx: number, ry: number, col: string) => {
      cg.fillStyle = col; cg.beginPath();
      for (let k = 0; k <= 64; k++) { const a = (k / 64) * Math.PI * 2, lob = 1 + 0.07 * Math.cos(a * 16); const x = cx + Math.cos(a) * rx * lob, y = cy + Math.sin(a) * ry * lob * (1 - 0.25 * Math.cos(a) ** 2); k ? cg.lineTo(x, y) : cg.moveTo(x, y); }
      cg.closePath(); cg.fill();
    };
    lobed(W * 0.3, H * 0.2, pal.ink); lobed(W * 0.28, H * 0.185, pal.medal); lobed(W * 0.18, H * 0.11, pal.border); lobed(W * 0.1, H * 0.06, pal.accent);
    for (const s of [-1, 1]) { fillE(cx, cy + s * H * 0.235, W * 0.06, H * 0.03, pal.medal); fillE(cx, cy + s * H * 0.235, W * 0.03, H * 0.015, pal.accent); }
    for (let k = 0; k < 8; k++) fillE(cx + Math.cos(k * 0.785) * W * 0.05, cy + Math.sin(k * 0.785) * W * 0.05, W * 0.03, W * 0.015, pal.medal, k * 0.785);
    for (const [qx, qy] of [[b, b], [W - b, b], [b, H - b], [W - b, H - b]]) { cg.save(); cg.beginPath(); cg.rect(b, b, W - 2 * b, H - 2 * b); cg.clip(); fillE(qx, qy, W * 0.16, W * 0.16, pal.medal); fillE(qx, qy, W * 0.1, W * 0.1, pal.border); cg.restore(); }
    // pile: fine knots in the height map, a soft wear patch, the fringe at both ends
    for (let y = 0; y < H; y += 4) for (let x = (y / 4) % 2 ? 0 : 3; x < W; x += 6) { hg.fillStyle = "rgba(255,255,255,0.09)"; hg.fillRect(x, y, 3, 3); }
    blotches(cg, r, W, H, 6, "rgba(255,240,210,0.07)", W * 0.1, W * 0.3);
    for (let x = 0; x < W; x += 9) { cg.fillStyle = "rgba(242,232,210,0.95)"; cg.fillRect(x, 0, 4, b * 0.12); cg.fillRect(x, H - b * 0.12, 4, b * 0.12); }
    speckle(hg, cg, r, W, H, 9000, "rgba(30,20,20,0.10)", "rgba(255,250,240,0.06)", 10, 2);
  });
};

/** dressed stone in large ashlar blocks (palace walls, plinths): per-block tone, tooling marks, chipped arrises,
 *  recessed light mortar; cols x rows blocks per texture */
export const ashlarRelief = (key: string, pal: string[], o: { size?: number; cols?: number; rows?: number; mortar?: string } = {}) => {
  const S = o.size ?? 1024, cols = o.cols ?? 2, rows = o.rows ?? 4;
  return make(key, S, S, 2.4, 1.0, (hg, cg, r) => {
    cg.fillStyle = o.mortar ?? "#d8b090"; cg.fillRect(0, 0, S, S);
    hg.fillStyle = grey(50); hg.fillRect(0, 0, S, S);
    const cw = S / cols, rh = S / rows, gap = 8;
    for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) {
      const x = i * cw + (j % 2 ? cw / 2 : 0), y = j * rh, col = jitter(r, pal[Math.floor(r() * pal.length)], 0.08);
      piece(hg, cg, x + gap / 2, y + gap / 2, cw - gap, rh - gap, col, 200 + r() * 30, 10, 0.24, 0.24);
      for (let k = 0; k < 26; k++) { // tooling: short diagonal chisel strokes
        const tx = x + gap + r() * (cw - 2 * gap), ty = y + gap + r() * (rh - 2 * gap);
        cg.strokeStyle = r() < 0.5 ? "rgba(255,240,220,0.10)" : "rgba(60,30,20,0.10)"; cg.lineWidth = 2;
        cg.beginPath(); cg.moveTo(tx, ty); cg.lineTo(tx + 14, ty + 9); cg.stroke();
      }
      if (r() < 0.35) { cg.fillStyle = o.mortar ?? "#d8b090"; cg.beginPath(); cg.moveTo(x + cw - gap, y + gap); cg.lineTo(x + cw - gap - 20, y + gap); cg.lineTo(x + cw - gap, y + gap + 16); cg.fill(); }
    }
    speckle(hg, cg, r, S, S, 14000, "rgba(60,20,10,0.12)", "rgba(255,235,215,0.08)", 14, 2);
    blotches(cg, r, S, S, 12, "rgba(90,40,20,0.10)", S * 0.03, S * 0.1);
  });
};

/** a carved floral relief panel (blind-arch fill, plinth friezes): a vase of stylised flowers with leaves in raised
 *  relief on a flat ground; one panel per texture */
export const carvedPanel = (key: string, ground: string, raised: string, o: { w?: number; h?: number } = {}) => {
  const W = o.w ?? 512, H = o.h ?? 768;
  return make(key, W, H, 3.0, 1.0, (hg, cg, r) => {
    cg.fillStyle = ground; cg.fillRect(0, 0, W, H);
    const up = (draw: (g: Ctx) => void) => { for (const [g2, f] of [[hg, grey(205)], [cg, raised]] as const) { g2.fillStyle = f; g2.beginPath(); draw(g2); g2.fill(); } };
    const cx = W / 2;
    up((g) => { g.moveTo(cx - W * 0.16, H * 0.92); g.quadraticCurveTo(cx - W * 0.22, H * 0.78, cx - W * 0.08, H * 0.72); g.lineTo(cx + W * 0.08, H * 0.72); g.quadraticCurveTo(cx + W * 0.22, H * 0.78, cx + W * 0.16, H * 0.92); g.closePath(); });
    for (let k = 0; k < 7; k++) { // stems curling out of the vase, a flower on each, leaves along them
      const a = -Math.PI / 2 + (k - 3) * 0.32, L = H * (0.42 + 0.12 * Math.cos((k - 3) * 0.5));
      const ex = cx + Math.cos(a) * L * 0.75, ey = H * 0.72 + Math.sin(a) * L;
      cg.strokeStyle = raised; hg.strokeStyle = grey(190); for (const g2 of [hg, cg]) { g2.lineWidth = W * 0.018; g2.beginPath(); g2.moveTo(cx, H * 0.72); g2.quadraticCurveTo(cx + (ex - cx) * 0.2, (H * 0.72 + ey) / 2, ex, ey); g2.stroke(); }
      for (let p = 0; p < 6; p++) up((g) => g.ellipse(ex + Math.cos(p * 1.05) * W * 0.04, ey + Math.sin(p * 1.05) * W * 0.04, W * 0.035, W * 0.02, p * 1.05, 0, Math.PI * 2));
      for (let l = 1; l < 3; l++) { const lx = cx + (ex - cx) * l / 3, ly = H * 0.72 + (ey - H * 0.72) * l / 3; up((g) => g.ellipse(lx + W * 0.03, ly, W * 0.035, W * 0.014, 0.5 + k * 0.2, 0, Math.PI * 2)); }
    }
    speckle(hg, cg, r, W, H, 3000, "rgba(40,20,20,0.10)", "rgba(255,245,230,0.08)", 10, 2);
  });
};
