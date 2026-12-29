// A pen that only knows whole pixels, the MARQUEE letters, and three curiosities for the lower shelf.
import D from "./data.js";

export class Pen {
  constructor(w, h) {
    this.c = document.createElement("canvas"); this.c.width = w; this.c.height = h;
    this.x = this.c.getContext("2d"); this.w = w; this.h = h;
  }
  r(x, y, w, h, c) { this.x.fillStyle = c; this.x.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  veil(x, y, w, h, c) { this.x.fillStyle = c; this.x.fillRect(x, y, w, h); }
  disc(cx, cy, rad, c) { for (let y = -rad; y <= rad; y++) { const s = Math.round(Math.sqrt((rad + .4) ** 2 - y * y)); this.r(cx - s, cy + y, s * 2 + 1, 1, c); } }
  line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.r(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 1, 1, c); }
  dots(ch, put) {   // a MARQUEE letter's dots, capitals on rows 2..11
    const mark = ch === "Ä", g = D.glyphs[mark ? "A" : ch]; if (!g) return;
    for (const y in g) [...g[y]].forEach((p, x) => p === "#" && put(x, +y - 2));
    if (mark) for (const x of [2, 5]) put(x, -2);
  }
  text(t, x, y, c, { s = 1, adv = 7 } = {}) { [...t].forEach((ch, i) => this.dots(ch, (gx, gy) => this.r(x + (i * adv + gx - 1) * s, y + gy * s, s, s, c))); }
  // read from top to bottom, the letters' feet to the left
  down(t, x, y, c, { s = 1, adv = 8 } = {}) { if (c !== "#2a1a12") [...t].forEach((ch, i) => this.dots(ch, (gx, gy) => this.veil(x + (9 - gy) * s - 1, y + (i * adv + gx - 1) * s, s + 1, s + 1, "rgba(8,3,4,.5)")));   // pressed into the leather
    [...t].forEach((ch, i) => this.dots(ch, (gx, gy) => this.r(x + (9 - gy) * s, y + (i * adv + gx - 1) * s, s, s, c))); }
}
export const rnd = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);

export function bird(p, x, y) {   // 13 x 12, looking left
  const Y = "#ffcf1f", O = "#e08a00";
  p.r(x + 2, y, 5, 5, Y); p.r(x + 1, y + 1, 7, 3, Y); p.r(x + 3, y + 4, 7, 5, Y); p.r(x + 2, y + 5, 9, 3, Y); p.r(x + 9, y + 7, 4, 2, O); p.r(x + 6, y + 5, 4, 2, O);
  p.r(x - 1, y + 2, 2, 1, "#d9531e"); p.r(x + 3, y + 1, 1, 1, "#15130f"); p.r(x + 5, y + 9, 1, 3, "#a35a12"); p.r(x + 7, y + 9, 1, 3, "#a35a12");
}
const STRATA = { d: ["#d9a662", "#cf9853"], w: ["#8f7a4f", "#9c8658"], f: ["#5f6f63", "#6b7b6d"], a: ["#b3261b", "#b3261b"] };
function strata(p, x, y, w, h, wob = 0) {   // 500 years, the oldest at the foot; an eruption is never averaged away
  const rand = rnd(9), n = D.layers.length;
  for (let j = 0; j < h; j++) {
    const a = Math.floor(j / h * n), b = Math.floor((j + 1) / h * n), cut = D.layers.slice(a, b);
    const t = cut.includes("a") ? "a" : [..."fdw"].sort((q, r) => cut.split(r).length - cut.split(q).length)[0];
    const c = STRATA[t][j % 2], row = y + h - 1 - j;
    for (let i = 0; i < w; i++) { const dy = wob ? Math.round(Math.sin((x + i) / 9) * wob) : 0; p.r(x + i, row + dy, 1, 1 + (wob ? 1 : 0), c); }
    const bones = D.fossils.slice(a, b).reduce((s, v) => s + v, 0);
    for (let k = 0; k < Math.floor(bones / 5); k++) p.r(x + 2 + rand() * (w - 5), row, 2, 1, "#fff3d6");
  }
}

export function rock() {
    const p = new Pen(42, 100);
    strata(p, 0, 4, 42, 96, 1.6);
    const edge = [9, 7, 6, 4, 4, 3, 2, 2, 1, 1]; p.x.clearRect(0, 0, 42, 4);
    for (let y = 0; y < 100; y++) { const a = Math.max(0, (edge[y] ?? 0) + Math.round(Math.sin(y / 7) + Math.sin(y / 3))), b = Math.max(0, (edge[y] ?? 0) * 1.4 + Math.round(Math.cos(y / 8) * 1.4)); p.x.clearRect(0, y, a, 1); p.x.clearRect(42 - Math.round(b), y, Math.round(b), 1); }
    for (let t = 0; t < 17; t += .04) { const r = .7 + t * .72; p.r(21 + Math.cos(t) * r, 46 + Math.sin(t) * r, 2, 2, "#fff3d6"); }
    for (let t = 11; t < 17; t += .42) { const r = t * .72; p.line(21 + Math.cos(t) * (r - 3), 46 + Math.sin(t) * (r - 3), 21 + Math.cos(t) * r, 46 + Math.sin(t) * r, "#7c5b32"); }
    return p.c;
}
export function cage() {
    const p = new Pen(42, 84);
    const B = "#3f5a6b"; p.r(20, 0, 2, 6, B); p.r(18, 0, 6, 1, B);
    for (const a of [0, .33, .66, 1]) for (let t = -1; t <= 1; t += 2) for (let y = 0; y <= 20; y++) p.r(20.5 + t * a * 20 * Math.sqrt(1 - ((20 - y) / 20) ** 2), 5 + y, 1, 1, B);
    for (const a of [0, .33, .66, 1]) for (const t of [-1, 1]) p.r(20.5 + t * a * 20, 25, 1, 52, B);
    p.r(0, 25, 42, 1, B); p.r(0, 52, 42, 1, B); p.r(0, 76, 42, 8, "#8ed3ef"); p.r(0, 82, 42, 2, "#5a9fbb"); p.r(4, 50, 34, 2, "#b07a3a"); bird(p, 14, 38);
    return p.c;
}
export function boar() {
    const p = new Pen(66, 50);
    const G = "#2c6b4c", L = "#3f8a64", S = "#17402f", rand = rnd(3);
    for (let i = 0; i < 46; i++) { const x = 14 + i * .95, t = 5 + rand() * 9, c = ["#d8330f", "#ff6a1f", "#ffb02e"][i % 3]; for (let k = 0; k < t; k++) p.r(x + k * .5, 17 - k + Math.abs(i - 20) * .1, 2, 2, c); }
    for (let y = 0; y < 24; y++) { const e = Math.round(26 * Math.sqrt(1 - ((y - 12) / 12.5) ** 2)); p.r(38 - e, 14 + y, e * 2, 1, y < 3 ? L : y > 19 ? S : G); }
    for (let y = 0; y < 16; y++) p.r(3 + Math.max(0, 6 - y) * 1.4, 18 + y, 18, 1, y < 2 ? L : y > 13 ? S : G);
    p.r(0, 26, 6, 7, L); p.r(1, 28, 1, 2, S); p.r(3, 28, 1, 2, S); p.r(17, 11, 5, 8, S); p.r(18, 12, 2, 5, L); p.r(11, 22, 3, 3, "#ffe14a", true); p.r(12, 23, 1, 1, "#15130f"); p.r(5, 32, 2, 3, "#fff1d8");
    for (const x of [18, 26, 46, 54]) { p.r(x, 34, 6, 14, x % 4 ? G : S); p.r(x, 47, 6, 3, "#0f2d22"); }
    for (let i = 0; i < 7; i++) { p.r(30 + i * 4, 24, 2, 2, "#ee5a24"); p.r(32 + i * 4, 27, 2, 2, "#fff1d8"); } p.r(63, 20, 2, 7, S);
    return p.c;
}
