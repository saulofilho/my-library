// What keeps the papers company: untitled volumes in sets, leaning books, piles, and small things on the shelves.
import { Pen } from "./pen.js";
import { leather, rib, curve, ring, GOLD, DULL } from "./bindings.js";
import { body, tone, METAL } from "./paint.js";

const LEATHER = [["#6a221c", 3], ["#1f3350", 3], ["#2d4a34", 3], ["#7a4a1c", 2], ["#3f2440", 2], ["#4a2a1a", 3], ["#8a7448", 1], ["#2a4a4e", 2], ["#54341f", 2], ["#33261f", 2], ["#7a3a20", 2]].flatMap(([c, n]) => Array(n).fill(c));
const pick = (rand, a) => a[Math.floor(rand() * a.length)];
function volume(w, h, s, seed, n) {   // one binding; a set shares it and only the number changes
  const p = new Pen(w, h), pale = s.c === "#8a7448", g = pale ? "#4a2f18" : s.gold ? GOLD : DULL; leather(p, s.c, seed);
  const y = (t) => Math.round(h * t); for (let i = 1; i <= s.ribs; i++) rib(p, y(i / (s.ribs + 1)));
  for (const t of s.rules) { p.r(1, y(t), w - 2, 1, g); if (s.double) p.r(1, y(t) + 2, w - 2, 1, g); }
  if (s.label) { const a = y(s.at), b = Math.max(10, y(.17)); p.r(1, a, w - 2, b, s.label); p.r(1, a, w - 2, 1, g); p.r(1, a + b - 1, w - 2, 1, g); for (let j = a + 3; j < a + b - 3; j += 3) p.r(3 + (j % 2), j, w - 6 - (j % 3), 1, s.label === "#d9c9a3" ? "#5a3a24" : g); }
  if (s.mark && w > 9) { const m = w >> 1, a = y(.68); if (s.mark === 1) for (const [i, j] of [[0, -3], [0, 3], [-2, 0], [2, 0], [0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) p.r(m + i, a + j, 1, 1, g); if (s.mark === 2) { ring(p, m, a, 3, g); p.r(m, a, 1, 1, g); } if (s.mark === 3) for (let j = -8; j < 9; j += 4) p.r(m - 1, a + j, 3, 2, g); }
  if (n) for (let i = 0; i < n; i++) p.r(2 + (i % 3) * 2, h - 10 + Math.floor(i / 3) * 2, 1, 1, g);
  curve(p); p.veil(0, 0, 1, h, "rgba(0,0,0,.5)"); p.veil(w - 1, 0, 1, h, "rgba(0,0,0,.5)"); return p.c;
}
const style = (rand) => ({ c: pick(rand, LEATHER), ribs: pick(rand, [0, 0, 3, 4, 5]), rules: pick(rand, [[.08, .92], [.06, .3, .94], [.1, .5, .9], [.12, .88], []]), double: rand() < .5, gold: rand() < .35, label: rand() < .5 ? pick(rand, ["#d9c9a3", "#15100d", "#5a1c16", "#1d2a3a"]) : null, at: .14 + rand() * .1, mark: pick(rand, [0, 0, 1, 2, 3]) });
function lean(c, k) {   // tipped against its neighbour, row by row
  const s = Math.ceil(c.height * k), o = document.createElement("canvas"); o.width = c.width + s; o.height = c.height; const g = o.getContext("2d"); for (let y = 0; y < c.height; y++) g.drawImage(c, 0, y, c.width, 1, Math.round((c.height - y) * k), y, c.width, 1); return o;
}
function flat(rand, w, h) {   // a book lying down, its spine to us
  const s = style(rand), p = new Pen(w, h), g = s.gold ? GOLD : DULL; leather(p, s.c, Math.floor(rand() * 999)); for (const x of [4, 7, w - 8, w - 5]) p.r(x, 0, 1, h, g); if (s.label) { p.r(w * .3, 1, w * .4, h - 2, s.label); p.r(w * .36, h >> 1, w * .28, 1, g); }
  p.veil(0, 0, w, 1, "rgba(255,230,190,.35)"); p.veil(0, h - 2, w, 2, "rgba(0,0,0,.5)"); p.veil(0, 0, 1, h, "rgba(0,0,0,.4)"); p.veil(w - 1, 0, 1, h, "rgba(0,0,0,.4)"); return p.c;
}

const THING = {
  candle() { const p = new Pen(22, 44); body(p, [[11, 41, 9, 2.6]], METAL.brass); p.r(9, 34, 5, 6, METAL.brass[2]); p.r(6, 32, 11, 3, METAL.brass[3]); p.r(8, 14, 7, 19, "#e8d8b0"); p.r(8, 14, 2, 19, "#fff8dc"); p.r(13, 14, 2, 19, "#b89a68"); p.r(6, 18, 2, 7, "#e8d8b0"); p.r(14, 16, 2, 10, "#d8c498"); p.r(11, 11, 1, 4, "#1a0d08"); body(p, [[11.5, 7, 3, 5.6]], ["#ff7a1c", "#ffb02e", "#ffe27a", "#fffce0"], { line: null, lo: .3 }); p.r(11, 1, 1, 3, "#ff9a3c"); return p.c; },
  hourglass() { const p = new Pen(26, 44), B = METAL.brass; for (const y of [1, 38]) { p.r(2, y, 22, 5, B[1]); p.r(2, y, 22, 1, B[4]); p.r(2, y + 4, 22, 1, B[0]); } for (const x of [4, 20]) { p.r(x, 6, 2, 32, B[2]); p.r(x, 6, 1, 32, B[3]); } for (let y = 6; y < 38; y++) { const r = Math.round(7 * Math.sqrt(Math.abs((y - 22) / 16)) + .6); p.r(13 - r, y, r * 2, 1, "#29444a"); p.r(13 - r, y, 1, 1, "#a8d0c8"); p.r(12 + r, y, 1, 1, "#6a9a98"); if ((y > 13 && y < 22) || y > 30) p.r(14 - r, y, r * 2 - 2, 1, y % 2 ? "#e8b85c" : "#d09a40"); } p.r(13, 22, 1, 12, "#ffe0a0"); p.r(9, 9, 1, 4, "#fff"); return p.c; },
  skull() { const p = new Pen(32, 32), S = ["#4a3a2a", "#8f7a5c", "#cdb88e", "#f0e2bc", "#fffbe8"]; body(p, [[16, 12, 13, 11], [15, 22, 8, 7]], S); body(p, [[10, 14, 3.6, 3.8], [21, 14, 3.6, 3.8]], ["#140b08"], { flat: true, line: null }); p.r(15, 18, 2, 4, "#140b08"); p.r(14, 20, 4, 2, "#140b08"); for (let x = 9; x < 22; x += 3) p.r(x, 25, 1, 5, "#4a3a2a"); p.r(8, 25, 14, 1, "#4a3a2a"); return p.c; },
  fern() { const p = new Pen(46, 54), G = ["#0f2a1a", "#1f5a34", "#3f8f48", "#8fc85a"]; for (let i = 0; i < 13; i++) { const a = -2.9 + i * .22, l = 17 + (i * 7) % 11; for (let t = 0; t < 1; t += .04) { const x = 23 + Math.cos(a) * l * t * 1.05, y = 34 + Math.sin(a) * l * t * 1.5 + t * t * 17; const s = 3.4 * (1 - t) + .6; for (const k of [-1, 1]) p.r(x, y, 1, Math.max(1, s * (k > 0 ? 1 : .8)), G[(i + (k > 0 ? 1 : 2)) % 4]); } } body(p, [[23, 45, 10, 8], [23, 51, 7, 2.6]], ["#3a140c", "#7a321c", "#b85c30", "#e89a5c"]); p.r(12, 37, 23, 4, "#a04a26"); p.r(12, 37, 23, 1, "#e89a5c"); p.r(12, 41, 23, 1, "#3a140c"); return p.c; },
  potion() { const p = new Pen(24, 36); body(p, [[12, 25, 10, 9.6]], ["#0a2a30", "#155a5c", "#2aa08a", "#8ff0c0"]); p.r(9, 7, 6, 11, "#1c4a4c"); p.r(9, 7, 1, 11, "#a8f0d0"); p.r(7, 6, 10, 2, "#6a9a98"); p.r(9, 1, 6, 5, "#8a5a30"); p.r(9, 1, 6, 1, "#c89058"); for (const [x, y] of [[9, 28], [14, 24], [12, 30], [16, 28]]) p.r(x, y, 1, 1, "#e8ffe0"); p.r(6, 20, 2, 4, "#e8ffe0"); return p.c; },
  crystal() { const p = new Pen(30, 38); for (const [x, y, w, h, k] of [[6, 14, 8, 22, 0], [18, 17, 8, 19, 1], [10, 3, 10, 33, 2]]) for (let j = 0; j < h; j++) { const r = Math.min(w / 2, j * .7 + .6), m = x + w / 2; for (let i = Math.round(m - r); i < m + r; i++) p.r(i, y + j, 1, 1, i < m - r + 1 ? "#f4e0ff" : tone(["#2a1450", "#5a2f9a", "#9a62d8", "#dcb4ff"], .9 - (i - m + r) / r / 2 * .8 - j / h * .15, i, y + j)); } p.r(3, 34, 25, 4, "#3a2c38"); p.r(3, 34, 25, 1, "#6a5468"); return p.c; },
  jar() { const p = new Pen(28, 36), S = ["#1a2f55", "#3a62a0", "#8fb4d8", "#e8f2f0", "#ffffff"]; body(p, [[14, 22, 12, 12], [14, 8, 6, 3]], S, { lo: .25 }); for (let i = 0; i < 20; i++) { const x = 4 + i; p.r(x, 20 + Math.sin(i * .9) * 3, 1, 1, "#1a3a7a"); p.r(x, 26 - Math.sin(i * .9) * 2, 1, 1, "#1a3a7a"); } p.r(9, 5, 10, 2, "#1a3a7a"); return p.c; },
};
const made = {}; export const thing = (n) => (made[n] ??= THING[n]());

// fill a width with company: sets, singles, a leaner now and then, a pile, a thing. Every item stands on the shelf.
export function arrange(rand, width, max, { things = .3 } = {}) {
  const out = []; let x = 0, prev = ""; const put = (kind, c, more) => { if (x + c.width > width) return false; out.push({ kind, x, w: c.width, h: c.height, c, ...more }); x += c.width; return true; };
  while (width - x > 9) {
    const left = width - x, roll = rand(), tall = () => Math.floor(max * (.72 + rand() * .24));
    if (roll < things && left > 34 && prev !== "t" && prev !== "") {
      if (rand() < .4 && left > 60) { const n = 2 + Math.floor(rand() * 3), w = 46 + Math.floor(rand() * 10), pile = []; let y = 0; for (let i = 0; i < n; i++) { const h = 9 + Math.floor(rand() * 6), k = w - Math.floor(rand() * 9); pile.push({ c: flat(rand, k, h), dx: Math.floor(rand() * (w - k + 1)), y }); y += h; } const top = rand() < .7 ? thing(pick(rand, ["skull", "candle", "potion", "crystal"])) : null, H = y + (top?.height ?? 0); if (H < max) { const p = new Pen(w, H); for (const q of pile) p.x.drawImage(q.c, q.dx, H - q.y - q.c.height); if (top) p.x.drawImage(top, (w - top.width) >> 1, 0); put("pile", p.c, { pile, top, topY: y }); } }
      else { const t = thing(pick(rand, Object.keys(THING))); if (t.height < max) put("thing", t); } prev = "t"; continue;
    }
    if (roll > .9 && left > 60 && prev === "b") { const w = 12 + Math.floor(rand() * 6), h = tall() - 12; put("lean", lean(volume(w, h, style(rand), 5), .16)); prev = "l"; continue; }
    const s = style(rand), n = rand() < .55 ? 2 + Math.floor(rand() * 4) : 1, w = 11 + Math.floor(rand() * 13), h = tall(); let any = false; for (let i = 0; i < n; i++) if (put("book", volume(w, h - (n > 1 ? 0 : Math.floor(rand() * 5)), s, Math.floor(rand() * 999), n > 1 ? i + 1 : 0), { color: s.c })) any = true;
    if (!any) { const k = Math.floor(width - x); if (k < 9) break; put("book", volume(Math.min(k, 14), tall(), s, 3), { color: s.c }); } prev = "b";
  }
  const slack = Math.floor((width - x) / 2); for (const q of out) q.x += slack; return out;
}
