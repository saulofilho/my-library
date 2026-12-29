// The paintbox: dithered ramps, rounded bodies lit from the upper left, shaded lettering, borders and metal corners.
import { Pen } from "./pen.js";

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + .5) / 16);
export const grain = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// v 0..1 picks a colour from a ramp, dark to light; between two colours the pixels are woven
export const tone = (ramp, v, x, y) => ramp[clamp(Math.floor(clamp(v) * (ramp.length - 1) + grain(x, y)), 0, ramp.length - 1)];
export function wash(p, x, y, w, h, ramp, f) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = f(i, j); if (v != null) p.r(x + i, y + j, 1, 1, tone(ramp, v, x + i, y + j)); } }
export function glow(p, cx, cy, r, c, k = 1) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y) / r; if (d < 1 && (1 - d) * k > grain(Math.round(cx + x), Math.round(cy + y))) p.r(cx + x, cy + y, 1, 1, c); } }
export function sprite(p, rows, map, x, y, flip) { rows.forEach((row, j) => [...row].forEach((ch, i) => map[ch] && p.r(x + (flip ? row.length - 1 - i : i), y + j, 1, 1, map[ch]))); }

// a body made of eggs [cx, cy, rx, ry, turn] and limbs [x0, y0, r0, x1, y1, r1], melted into one lit shape with one outline
export function body(p, parts, ramp, { line = "#0b0706", hi = 1, lo = 0, flat = false } = {}) {
  const box = [1e9, 1e9, -1e9, -1e9], grow = (x, y, r) => { box[0] = Math.min(box[0], x - r); box[1] = Math.min(box[1], y - r); box[2] = Math.max(box[2], x + r); box[3] = Math.max(box[3], y + r); };
  for (const q of parts) q.length > 5 ? (grow(q[0], q[1], q[2]), grow(q[3], q[4], q[5])) : grow(q[0], q[1], Math.max(q[2], q[3]));
  const X = Math.floor(box[0]) - 2, Y = Math.floor(box[1]) - 2, w = Math.ceil(box[2]) - X + 3, h = Math.ceil(box[3]) - Y + 3, on = new Uint8Array(w * h), sh = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = X + i, y = Y + j; let best = -1, nx = 0, ny = 0, nz = 1;
    for (const q of parts) {
      let u, v, r;
      if (q.length > 5) { const [a, b, r0, c, d, r1] = q, l = (c - a) ** 2 + (d - b) ** 2, t = l ? clamp(((x - a) * (c - a) + (y - b) * (d - b)) / l) : 0; r = r0 + (r1 - r0) * t; u = (x - a - (c - a) * t) / r; v = (y - b - (d - b) * t) / r; }
      else { const [a, b, rx, ry, t = 0] = q, co = Math.cos(t), si = Math.sin(t), s = ((x - a) * co + (y - b) * si) / rx, k = (-(x - a) * si + (y - b) * co) / ry; if (s * s + k * k >= 1) continue; u = s * co - k * si; v = s * si + k * co; r = Math.min(rx, ry); const e = Math.sqrt(1 - s * s - k * k); if (e * r > best) { best = e * r; nx = u; ny = v; nz = e; } continue; }
      const d = u * u + v * v; if (d < 1) { const e = Math.sqrt(1 - d); if (e * r > best) { best = e * r; nx = u; ny = v; nz = e; } }
    }
    if (best >= 0) { on[j * w + i] = 1; sh[j * w + i] = clamp((nx * -.52 + ny * -.62 + nz * .58 + .55) / 1.5); }
  }
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const n = j * w + i; if (on[n]) p.r(X + i, Y + j, 1, 1, flat ? ramp[0] : tone(ramp, lo + sh[n] * (hi - lo), X + i, Y + j)); else if (line && (on[n - 1] || on[n + 1] || on[n - w] || on[n + w])) p.r(X + i, Y + j, 1, 1, line); }
}
export function poly(p, pts, c) {   // c a colour, or (x, y) => colour
  const ys = pts.map((q) => q[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) { const xs = []; pts.forEach(([x0, y0], i) => { const [x1, y1] = pts[(i + 1) % pts.length]; if ((y0 <= y) !== (y1 <= y)) xs.push(x0 + (y - y0) / (y1 - y0) * (x1 - x0)); }); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) { const q = typeof c === "function" ? c(x, y) : c; if (q) p.r(x, y, 1, 1, q); }; }
}
export function stars(p, x, y, w, h, n, rand, c = ["#fff3cf", "#c9b2d8", "#7d6fa8"]) { for (let i = 0; i < n; i++) { const a = x + Math.floor(rand() * w), b = y + Math.floor(rand() * h); p.r(a, b, 1, 1, c[i % c.length]); if (i % 9 === 0) for (const [q, s] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) p.r(a + q, b + s, 1, 1, c[1]); } }
export function moon(p, cx, cy, r, ramp) { wash(p, cx - r, cy - r, r * 2 + 1, r * 2 + 1, ramp, (i, j) => { const x = i - r, y = j - r; if (x * x + y * y > r * r + r * .6) return null; const pit = [[-.3, -.2, .28], [.35, .1, .2], [-.05, .5, .22], [.2, -.55, .14]].some(([a, b, s]) => Math.hypot(x / r - a, y / r - b) < s); return .95 - (x + y) / r * .22 - (pit ? .28 : 0); }); }

// ---- lettering: MARQUEE cut large, its corners rounded, then lit like metal
const wide = (ch) => ch === "M" || ch === "W";
export const steps = (t, more = 0) => [...t].map((ch, i) => 7 + more + (wide(ch) || wide(t[i + 1]) ? 1 : 0));
export const length = (t, more = 0) => steps(t, more).reduce((a, b) => a + b, 0) - 1 - more;
function cut(t, big, more) {   // rows of 0 and 1; two rows of air above for the dots of an Ä
  const st = steps(t, more), w = length(t, more) + 3, g = Array.from({ length: 13 }, () => new Uint8Array(w)), q = new Pen(1, 1); let x = 0;
  [...t].forEach((ch, i) => { q.dots(ch, (a, b) => { if (g[b + 2]) g[b + 2][x + a] = 1; }); x += st[i]; });
  const at = (a, b) => g[b]?.[a] ?? 0, out = Array.from({ length: 26 }, () => new Uint8Array(big ? w * 2 : w + 1));
  for (let b = 0; b < 13; b++) for (let a = 0; a < w; a++) {
    if (!big) { if (at(a, b)) for (const d of [0, 1]) out[b * 2][a + d] = out[b * 2 + 1][a + d] = 1; continue; }
    const c = at(a, b), u = at(a, b - 1), l = at(a - 1, b), r = at(a + 1, b), d = at(a, b + 1), put = (i, j, v) => out[b * 2 + j][a * 2 + i] = v;
    put(0, 0, l === u && l !== d && u !== r ? u : c); put(1, 0, u === r && u !== l && r !== d ? r : c); put(0, 1, d === l && d !== r && l !== u ? l : c); put(1, 1, r === d && r !== u && d !== l ? r : c);
  }
  return out;
}
export function title(p, lines, m, y, max, ramp, line) {
  for (const t of lines) {
    const big = length(t) * 2 <= max, more = big ? 0 : Math.max(1, Math.min(3, Math.floor((max - length(t, 1) - 2) / (t.length * 2)) + 1)), g = cut(t, big, more), w = big ? length(t) * 2 : length(t, more) + 1, x = Math.round(m - w / 2) - (big ? 2 : 1), at = (a, b) => g[b]?.[a];
    if (t.includes("Ä")) y += 4;
    const each = (f) => g.forEach((row, b) => row.forEach((v, a) => v && f(x + a, y + b - 4, a, b)));
    each((a, b) => p.r(a - 1, b - 1, 3, 5, line)); each((a, b, i, j) => p.r(a, b, 1, 1, !at(i, j - 1) ? ramp.at(-1) : !at(i, j + 1) ? ramp[0] : tone(ramp, 1.02 - (j - 4) / 22, a, b)));
    y += 25;
  }
  return y - 2;
}

export function word(p, t, x, y, c) { cut(t, true, 0).forEach((row, b) => row.forEach((v, a) => v && p.r(x + a - 2, y + b - 4, 1, 1, c))); }

// ---- borders: a seven-pixel band of tiles. # gold, o pale, - dull
const TILE = {
  steps: ["........", "######..", "#oooo#..", "#o##o#--", "#oooo#..", "######..", "........"],
  vine: ["..oo............", ".o##o.......-...", "-.##.-.....---..", "#..#..#...#.-.#.", "..-...-#.#..#...", ".---....#..o##o.", "..-.........oo.."],
  teeth: ["########", "-######-", "..####..", "o..##..o", "oo....oo", "-oo..oo-", "--------"],
  twigs: [".#....-.", "..#..-..", "o..#...o", "###o####", "o...#..o", "..-..#..", ".-....#."],
  chain: ["..####......", ".#o..o#.....", "#o....o#.##.", "#.....#oooo#", "#o....o#.##.", ".#o..o#.....", "..####......"],
  leaf: ["......##..", "....##o#..", "..##oo#...", "##oo##....", ".####.--..", "...--..-..", "..-......."],
  deco: ["#.#.####", "#.#.#oo#", "#.#.#oo#", "#.#.####", "#.#..--.", "#.#.-..-", "#.#..--."],
  trace: ["...####.....", "...#..#...o.", "o###..#..o#o", "......#...#.", "--.-..#####.", "............", "-.--.-.--.-."],
  weave: ["#..oo..#", ".#o..o#.", ".o#..#o.", "o..##..o", ".o#..#o.", ".#o..o#.", "#..oo..#"],
  wave: ["...##.......", "..#oo#......", ".#o..o#.....", "#o....o#..##", "-......#oo#o", "--.--...##..", "............"],
  paw: ["..#.#.......", ".#.#.#......", "...o........", "..ooo...--..", "..o.o..-..-.", "........--..", "............"],
  bone: [".##......##.", "#oo######oo#", "#ooooooooooo", ".oooooooooo.", "#ooooooooooo", "#oo######oo#", ".##......##."],
  quill: ["......###...", "....##oo#...", "..##oo##..-.", ".#oo##...---", "#o##......-.", "##..........", "#..........."],
  orbit: ["....o.......", "...###....-.", "..#...#..---", "o.#.o.#o..-.", "..#...#.....", "...###......", "....o......."],
};
export function band(p, x, y, n, kind, C, side) {   // side: 0 along the top, 1 down the left, 2 along the foot, 3 down the right
  const T = TILE[kind], L = T[0].length, off = Math.floor((n % L) / 2) - L; for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) { const c = C[T[side === 2 || side === 1 ? 6 - j : j][(((i - off) % L) + L) % L]]; if (c) side % 2 ? p.r(x + j, y + i, 1, 1, c) : p.r(x + i, y + j, 1, 1, c); }
}
export const METAL = {
  brass: ["#3d2508", "#7a5215", "#b98228", "#e8bd58", "#fff0b0"], steel: ["#17191f", "#3a404c", "#6b7584", "#a9b3bd", "#eef3f2"], copper: ["#34120a", "#6e2c15", "#ad5229", "#dd8a4c", "#ffd29a"],
  green: ["#0c2a26", "#1f5a4c", "#3f8f78", "#7cc4a4", "#d8f3d2"], iron: ["#0c0a0c", "#26232a", "#454049", "#746c74", "#b8adab"], silver: ["#22203a", "#54527c", "#8c8cb4", "#c6c8dc", "#ffffff"],
};
export function cap(p, x, y, sx, sy, r, ramp, line, form = 0) {   // a metal corner; (x, y) is the corner itself
  const inside = (a, b) => a >= 0 && b >= 0 && (form === 1 ? a + b < r && !(a > r * .62 && b < 0) : form === 2 ? Math.hypot(a - r, b - r) > r * .82 && a < r && b < r : Math.hypot(a - r * 1.02, b - r * 1.02) > r * .72 && a < r && b < r && a + b < r * 1.25);
  for (let b = 0; b <= r; b++) for (let a = 0; a <= r; a++) { const X = sx > 0 ? x + a : x - a, Y = sy > 0 ? y + b : y - b; if (inside(a, b)) { const rim = a === 0 || b === 0 || !inside(a + 1, b) || !inside(a, b + 1); p.r(X, Y, 1, 1, tone(ramp, rim ? (sx * sy > 0 ? .82 : .7) - (sy < 0 ? .15 : 0) : .5 - (a + b) / r * .16 + (sy > 0 ? .06 : -.06), X, Y)); } else if (inside(a - 1, b) || inside(a, b - 1)) p.r(X, Y, 1, 1, line); }
  const q = Math.round(r * .26), X = x + sx * q, Y = y + sy * q; p.r(X - 1, Y - 1, 3, 3, ramp[0]); p.r(X - 1, Y - 1, 2, 2, ramp[4]); p.r(X, Y, 1, 1, ramp[3]);
}
