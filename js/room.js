// The library: two bookcases meeting in a corner, a window, a ladder and a desk. A small WebGL scene painted with the same
// pixel art as the shelf, drawn at a low resolution and woven down to few colours, so it stays pixel art while the camera moves.
import { Pen, rnd, boar, cage } from "./pen.js";
import { spine, skin, GOLD, PALE, DULL } from "./bindings.js";
import { wood, lamp, globe } from "./bookcase.js";
import { arrange, thing } from "./props.js";
import { tone, wash, moon, stars, body, band, METAL } from "./paint.js";

// ---- places. u runs along a wall away from the corner, d comes out of it into the room; one unit is one pixel of the art
const DEPTH = 40, POST = 46, COL = 16, BAY = 322, EYE = 252, ROWS = [[100, 143], [EYE, 212], [EYE + 221, 146], [EYE + 376, 132]], TOP = EYE + 517, CEIL = 880, WIN = 250;
const VIEWS = {   // where the camera stands and what it looks at; wide is the width that has to fit in the picture
  room: { at: [-900, 430, 1010], to: [-318, 312, 60], wide: 1400 }, corner: { at: [-560, 415, 600], to: [-70, 345, 40], wide: 840 },
  left: { at: [-230, 372, 560], to: [-207, 358, 0], wide: 560 }, right: { at: [-560, 372, 230], to: [0, 358, 207], wide: 560 }, desk: { at: [-330, 420, 900], to: [-560, 270, 60], wide: 860 },
};
export const PLACES = Object.keys(VIEWS);

// ---- painted surfaces
function canvas(w, h, f) { const p = new Pen(w, h); f(p); return p.c; }
const board = (tone, vertical, seed) => canvas(256, 256, (p) => wood(p, 0, 0, 256, 256, tone, vertical, seed));
const pillar = () => canvas(COL, 512, (p) => { wood(p, 0, 0, COL, 512, "mid", true, 5); p.veil(0, 0, 1, 512, "rgba(255,210,150,.3)"); p.veil(COL - 2, 0, 2, 512, "rgba(0,0,0,.5)"); for (const x of [4, 8]) { p.veil(x, 40, 2, 420, "rgba(0,0,0,.45)"); p.veil(x + 2, 40, 1, 420, "rgba(255,210,150,.18)"); } for (const y of [8, 26, 470, 490]) { p.veil(0, y, COL, 2, "rgba(255,215,160,.35)"); p.veil(0, y + 2, COL, 3, "rgba(0,0,0,.45)"); } });
const cornice = () => canvas(256, 48, (p) => { wood(p, 0, 0, 256, 48, "mid", false, 77); for (const [y, c] of [[0, "rgba(255,220,165,.35)"], [8, "rgba(0,0,0,.5)"], [9, "rgba(255,220,165,.22)"], [38, "rgba(255,220,165,.25)"], [45, "rgba(0,0,0,.6)"]]) p.veil(0, y, 256, 1, c); band(p, 0, 15, 256, "vine", { "#": "#a8683a", o: "#d09a58", "-": "#7a4526" }, 0); for (let x = 1; x < 256; x += 8) { p.veil(x, 30, 4, 6, "rgba(0,0,0,.5)"); p.veil(x + 4, 30, 4, 1, "rgba(255,220,165,.25)"); } });
const cupboard = () => canvas(161, 92, (p) => { wood(p, 0, 0, 161, 92, "dark", false, 40); wood(p, 7, 8, 147, 76, "mid", true, 61); for (const [x, y, w, h, c] of [[7, 8, 147, 1, "rgba(0,0,0,.6)"], [7, 8, 1, 76, "rgba(0,0,0,.6)"], [7, 83, 147, 1, "rgba(255,215,160,.3)"], [17, 18, 127, 1, "rgba(255,215,160,.3)"], [17, 73, 127, 1, "rgba(0,0,0,.5)"], [17, 18, 1, 55, "rgba(255,215,160,.2)"], [143, 18, 1, 55, "rgba(0,0,0,.5)"]]) p.veil(x, y, w, h, c); body(p, [[80, 45, 7, 7]], METAL.brass); p.r(79, 44, 3, 3, METAL.brass[0]); });
const plaster = () => canvas(256, 256, (p) => { const r = rnd(8); wash(p, 0, 0, 256, 256, ["#231014", "#2e151a", "#381b20"], (i, j) => .5 + Math.sin(i * .05) * .1); for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) for (const [i, j] of [[0, -4], [0, 4], [-3, 0], [3, 0], [-1, -2], [1, -2], [-1, 2], [1, 2], [0, 0]]) p.r(x + 8 + (y / 32 % 2) * 16 + i, y + 16 + j, 1, 1, "#5e2f2a"); for (let i = 0; i < 300; i++) p.r(r() * 256, r() * 256, 1, 1, "#1c0c10"); });
const floor = () => canvas(256, 256, (p) => { const r = rnd(2); for (let x = 0, n = 0; x < 256; x += 32, n++) { wood(p, x, 0, 32, 256, n % 3 ? "mid" : "lit", true, n + 90); p.veil(x, 0, 1, 256, "rgba(0,0,0,.7)"); p.veil(x + 1, 0, 1, 256, "rgba(255,215,160,.16)"); const y = Math.floor(r() * 256); p.veil(x, y, 32, 1, "rgba(0,0,0,.7)"); for (const q of [4, 26]) p.r(x + q, (y + 4) % 256, 2, 2, "#1c0d07"); } });
const rug = () => canvas(420, 300, (p) => {
  const R = "#6a1c1e", N = "#1c2440", G = "#c89a50", C = "#e8d0a0"; p.r(0, 0, 420, 300, N); const box = (d, c, t = 1) => { p.r(d, d, 420 - d * 2, t, c); p.r(d, 300 - d - t, 420 - d * 2, t, c); p.r(d, d, t, 300 - d * 2, c); p.r(420 - d - t, d, t, 300 - d * 2, c); }; box(4, G, 2); box(9, R, 22); box(31, G, 2); box(35, C); p.r(40, 40, 340, 220, R);
  for (let x = 16; x < 404; x += 16) for (const y of [20, 280]) for (let k = 0; k < 5; k++) { p.r(x - k, y - 4 + k, k * 2 + 1, 1, x % 32 ? G : C); p.r(x - k, y + 4 - k, k * 2 + 1, 1, x % 32 ? G : C); } for (let y = 36; y < 270; y += 16) for (const x of [20, 400]) for (let k = 0; k < 5; k++) { p.r(x - k, y - 4 + k, k * 2 + 1, 1, y % 32 ? C : G); p.r(x - k, y + 4 - k, k * 2 + 1, 1, y % 32 ? C : G); }
  for (let y = -110; y <= 110; y++) for (let x = -170; x <= 170; x++) { const d = Math.abs(x) / 150 + Math.abs(y) / 96, e = Math.abs(x) % 20 + Math.abs(y) % 20, c = d < .16 ? C : d < .24 ? N : d < .62 ? (e === 20 || (Math.abs(x) % 20 < 3 && Math.abs(y) % 20 < 3) ? G : N) : d < .68 ? C : d < .74 ? R : d < .78 ? G : d > 1.2 && (e < 6 || e === 14) ? N : 0; if (c) p.r(210 + x, 150 + y, 1, 1, c); }
  for (let x = 0; x < 420; x += 4) for (const y of [0, 296]) p.r(x, y, 2, 4, C); for (let i = 0; i < 9000; i++) p.veil((i * 97) % 420, (i * 57) % 300, 1, 1, i % 2 ? "rgba(0,0,0,.25)" : "rgba(255,230,180,.08)");
});
const glass = () => canvas(WIN, 520, (p) => {   // the wall shows past the arch. Leaded panes round a moonlit view, coloured glass above
  const W = WIN, H = 520, m = W / 2, arch = (x, y) => y > m - 10 || Math.hypot(x - m, y - m + 10) < m - 10; 
  const q = new Pen(W, H); wash(q, 0, 0, W, H, ["#081028", "#10204a", "#1f3d74", "#3f6ea0", "#8ab4c8"], (i, j) => j / H * .95 - .05); stars(q, 0, 0, W, 330, 90, rnd(31), ["#ffffff", "#bcd8ff", "#7c9cd0"]); moon(q, 168, 170, 27, ["#9ab0c8", "#dfe8ea", "#ffffff", "#ffffff"]);
  const r = rnd(5); for (const [y, c, h] of [[430, "#1c3a5c", 40], [462, "#10243e", 34]]) for (let x = 0; x < W; x++) { const t = Math.sin(x * .045 + y) * h * .4 + Math.sin(x * .13 + y) * 6; q.r(x, y - t, 1, H, c); } for (let x = 6; x < W; x += 9 + r() * 14) { const h = 40 + r() * 60, y = 508; for (let k = 0; k < h; k++) q.r(x - (h - k) * .0 - k * .16, y - h + k, k * .32 + 1, 1, "#081424"); }
  for (let y = 0; y < 128; y++) for (let x = 0; x < W; x++) { const a = Math.atan2(y - 128, x - m), d = Math.hypot(x - m, y - 128), k = Math.floor((a + Math.PI) / Math.PI * 10), ringN = d < 34 ? 0 : d < 72 ? 1 : 2, C = [["#ffd87a", "#ffb03c"], ["#b8321c", "#e8702c", "#f0a83c"], ["#1c5c8a", "#2a8a8a", "#7a3a9a", "#c8483c"]][ringN]; q.r(x, y, 1, 1, tone([C[(k + ringN) % C.length], C[(k + ringN) % C.length], "#fff0c0"], .3 + ((x + y) % 23) / 60, x, y)); const f = (a + Math.PI) / Math.PI * 10 % 1; if (Math.abs(d - 34) < 1.5 || Math.abs(d - 72) < 1.5 || (d > 34 && (f * d * .31 < 2.4))) q.r(x, y, 1, 1, "#0b0706"); }
  for (let y = 128; y < H; y++) for (let x = 0; x < W; x++) if ((x + y) % 34 === 0 || (x - y + 3400) % 34 === 0) q.r(x, y, 1, 1, "#0b0c14"); for (const x of [Math.round(m / 2) + 4, m - 3, Math.round(m * 1.5) - 8]) q.r(x, 128, x === m - 3 ? 6 : 4, H, "#140b08"); for (const y of [126, 300]) q.r(0, y, W, 5, "#140b08");
  for (let y = 12; y < H - 14; y++) for (let x = 12; x < W - 12; x++) if (arch(x, y) && (y > m || Math.hypot(x - m, y - m) < m - 13)) p.x.drawImage(q.c, x, y, 1, 1, x, y, 1, 1);
  for (let y = 0; y < H; y++) for (const s of [0, 1]) { const e = y < m ? m - Math.sqrt(Math.max(0, (m - 6) ** 2 - (y - m) ** 2)) : 6; for (let k = 0; k < 7; k++) p.r(s ? W - 1 - e - k : e + k, y, 1, 1, ["#0b0706", "#c08050", "#8a5030", "#6a3820", "#8a5030", "#4a2414", "#0b0706"][k]); } p.r(0, H - 16, W, 16, "#6a3820"); p.r(0, H - 16, W, 2, "#c08050"); p.r(0, H - 3, W, 3, "#0b0706");
});
const pagesTop = () => canvas(64, 32, (p) => { p.r(0, 0, 64, 32, "#cbb484"); for (let x = 0; x < 64; x += 2) p.r(x, 0, 1, 32, x % 6 ? "#a88c5c" : "#e8d8ac"); });
const openBook = () => canvas(120, 78, (p) => { p.r(0, 0, 120, 78, "#5a1c18"); wash(p, 3, 3, 114, 72, ["#a88458", "#dcc290", "#f4e6bc", "#fff8dc"], (i) => .95 - Math.max(0, 1 - Math.abs(i - 57) / 16) * .7); for (let j = 12; j < 66; j += 5) for (const x of [11, 66]) p.r(x, j, j % 4 ? 43 : 34, 1, "#7a5a3c"); p.r(13, 16, 24, 22, "#8a4a2c"); p.r(15, 18, 20, 18, "#dcc290"); p.r(60, 3, 1, 72, "#5a3a24"); p.r(76, 40, 4, 40, "#a8241c"); });
const cloth = (c) => canvas(64, 64, (p) => { const r = rnd(4); p.r(0, 0, 64, 64, c); for (let i = 0; i < 900; i++) p.veil(r() * 64 | 0, r() * 64 | 0, 1, 1, i % 2 ? "rgba(255,220,190,.09)" : "rgba(0,0,0,.2)"); for (const y of [15, 47]) for (const x of [15, 47]) { p.r(x, y, 2, 2, "#1c0a0a"); p.r(x, y, 1, 1, "#e0a070"); p.veil(x - 7, y + 2, 16, 1, "rgba(0,0,0,.3)"); } });

// ---- the mesh: every quad carries its picture, its normal, how dark its place is, and which paper it belongs to
class Mesh {
  constructor() { this.q = []; }
  quad(a, b, c, tex, n, { ao = 1, id = -1, rect, rep } = {}) { this.q.push({ a, b, c, tex, n, ao: Array.isArray(ao) ? ao : [ao, ao, ao, ao], id, rect, rep }); }   // a upper left, b upper right, c lower left
  // a box against a wall, in wall terms
  box(W, u0, u1, y0, y1, d0, d1, t, o = {}) {
    const P = W.at, L = W.flip ? u1 : u0, R = W.flip ? u0 : u1, sideL = W.flip ? 1 : -1, s = (v) => W.along.map((q) => q * v), side = t.side ?? t.front, top = t.top ?? side, fr = (w, h, k) => t.whole ? null : [w, h, k];
    const k = (Math.abs(u0 * 7 + y0 * 3) | 0);
    if (t.front) this.quad(P(L, y1, d1), P(R, y1, d1), P(L, y0, d1), t.front, W.out, { ...o, rep: fr(u1 - u0, y1 - y0, k) });
    if (!t.noside) { this.quad(P(L, y1, d0), P(L, y1, d1), P(L, y0, d0), side, s(sideL), { ...o, rep: [d1 - d0, y1 - y0, k + 9] }); this.quad(P(R, y1, d1), P(R, y1, d0), P(R, y0, d1), side, s(-sideL), { ...o, rep: [d1 - d0, y1 - y0, k + 31] }); }
    if (!t.notop) this.quad(P(L, y1, d0), P(R, y1, d0), P(L, y1, d1), top, [0, 1, 0], { ...o, rep: [u1 - u0, d1 - d0, k + 5] }); if (t.under) this.quad(P(L, y0, d1), P(R, y0, d1), P(L, y0, d0), side, [0, -1, 0], { ...o, rep: [u1 - u0, d1 - d0, k + 3] });
  }
  card(W, u, y, d, c, k = 1, o = {}) { const w = c.width * k / 2, L = W.flip ? u + w : u - w, R = W.flip ? u - w : u + w, P = W.at; this.quad(P(L, y + c.height * k, d), P(R, y + c.height * k, d), P(L, y, d), c, W.out, { whole: true, ...o }); }
  beam(p, q, r, t, side) {   // a square bar between two points; side is the direction of its width
    const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sub = (a, b) => a.map((v, i) => v - b[i]), len = (a) => Math.hypot(...a), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = sub(q, p), v = cross(l, side).map((x) => x / len(l));
    for (const [n, w] of [[v, side], [side.map((x) => -x), v], [v.map((x) => -x), side.map((x) => -x)], [side, v.map((x) => -x)]]) { const o = n.map((x) => x * r); this.quad(add(add(q, o), w, -r), add(add(q, o), w, r), add(add(p, o), w, -r), t, n, { rep: [r * 2, len(l), 3] }); }
  }
}
const BACK = { at: (u, y, d) => [-u, y, d], out: [0, 0, 1], along: [-1, 0, 0], flip: true }, RIGHT = { at: (u, y, d) => [-d, y, u], out: [-1, 0, 0], along: [0, 0, 1], flip: false };

function furnish(papers, spines) {
  const M = new Mesh(), rand = rnd(42), boxes = [], flames = [], T = { back: board("back", true, 3), dark: board("dark", true, 4), mid: board("mid", true, 6), lit: board("lit", false, 7), litv: board("lit", true, 8), pillar: pillar(), cornice: cornice(), cup: cupboard(), wall: plaster(), floor: floor(), pages: pagesTop(), rug: rug(), glass: glass() };
  const leathers = {}, hide = (c) => (leathers[c] ??= canvas(32, 32, (p) => { const r = rnd(9); p.r(0, 0, 32, 32, c); for (let i = 0; i < 110; i++) p.veil(r() * 32 | 0, r() * 32 | 0, 1, 1, i % 2 ? "rgba(255,225,180,.1)" : "rgba(0,0,0,.22)"); }));
  const half = (() => { let sum = 0; const all = spines.reduce((s, c) => s + c.width, 0); let i = 0; while (i < spines.length && sum + spines[i].width / 2 < all / 2) sum += spines[i++].width; return i; })();
  const tome = (W, u, y, c, colour, d, o = {}) => M.box(W, u, u + c.width, y, y + c.height, 6, d, { front: c, side: hide(colour), top: T.pages, whole: true }, o);
  const company = (W, u, w, y, h, things) => { for (const q of arrange(rand, w, h - 8, { things })) { const at = W.flip ? u + w - q.x - q.w : u + q.x, d = 27 + Math.floor(rand() * 6), ao = .8; if (q.kind === "book") tome(W, at, y, q.c, q.color, d, { ao }); else if (q.kind === "pile") { for (const b of q.pile) M.box(W, at + b.dx, at + b.dx + b.c.width, y + b.y, y + b.y + b.c.height, 4, d + 2, { front: b.c, side: T.pages, top: T.dark, whole: true }, { ao }); if (q.top) M.card(W, at + q.w / 2, y + q.topY, d - 8, q.top); } else M.card(W, at + q.w / 2, y, d - 6, q.c); const lit = q.c === thing("candle") ? q.h : q.top === thing("candle") ? q.h : 0; if (lit) flames.push([...W.at(at + q.w / 2, y + lit - 4, d + 12), .55]); } };
  function bay(W, u, mine) {
    M.quad(W.at(W.flip ? u + BAY : u, TOP, 3), W.at(W.flip ? u : u + BAY, TOP, 3), W.at(W.flip ? u + BAY : u, 92, 3), T.back, W.out, { ao: .5, rep: [BAY, TOP - 92, u] });
    for (const [i, s] of [0, 1].entries()) M.box(W, u + s * BAY / 2, u + (s + 1) * BAY / 2, 0, 92, 0, DEPTH + 6, { front: T.cup, side: T.dark, top: T.lit, whole: true });
    for (const [y] of [...ROWS, [TOP]]) M.box(W, u, u + BAY, y - 9, y, 2, DEPTH - 2, { front: T.lit, side: T.lit, top: T.mid, under: true, noside: true }, { ao: 1 });
    ROWS.forEach(([y, h], r) => {
      if (r === 1 && mine) { const sum = mine.reduce((s, i) => s + spines[i].width, 0), free = BAY - sum, lead = Math.max(0, Math.floor(free / 2)); let x = lead; for (const i of mine) { const c = spines[i], a = W.flip ? u + BAY - x - c.width : u + x; tome(W, a, y, c, skin(papers[i].id), 34, { id: i, ao: 1.12 }); boxes[i] = { W, u0: a, u1: a + c.width, y0: y, y1: y + c.height, d: 34 }; x += c.width; } if (lead > 12) { company(W, W.flip ? u + BAY - lead : u, lead, y, 190, 0); company(W, W.flip ? u : u + BAY - lead, lead, y, 190, 0); } }
      else company(W, u, BAY, y, h, .42);
    });
  }
  const column = (W, u) => M.box(W, u, u + COL, 0, TOP + 4, 0, DEPTH + 5, { front: T.pillar, side: T.mid, whole: true }), crown = (W, u0, u1) => { M.box(W, u0, u1, TOP, TOP + 48, 0, DEPTH + 14, { front: T.cornice, side: T.mid, top: T.dark, under: true }); };
  // the corner post, then to each side a column, a bay of papers, and what comes after
  M.quad([-POST, TOP + 4, DEPTH + 5], [-DEPTH - 5, TOP + 4, POST], [-POST, 0, DEPTH + 5], T.pillar, [-.7, 0, .7]); M.quad([-POST - 8, TOP + 48, DEPTH + 14], [-DEPTH - 14, TOP + 48, POST + 8], [-POST - 8, TOP, DEPTH + 14], T.cornice, [-.7, 0, .7], { rep: [16, 48, 0] });
  const u1 = POST, u2 = u1 + BAY + COL, mine = papers.map((_, i) => i); bay(BACK, u1, mine.slice(0, half)); bay(RIGHT, u1, mine.slice(half)); column(BACK, u1 + BAY); column(RIGHT, u1 + BAY); crown(BACK, u1, u2); bay(RIGHT, u2); column(RIGHT, u2 + BAY); bay(RIGHT, u2 + BAY + COL); column(RIGHT, u2 + BAY * 2 + COL); crown(RIGHT, u1, u2 + BAY * 2 + COL * 2);
  const w0 = u2 + 26, w1 = w0 + WIN, u3 = w1 + 26; column(BACK, u3); bay(BACK, u3 + COL); column(BACK, u3 + COL + BAY); bay(BACK, u3 + COL * 2 + BAY); crown(BACK, u3, u3 + BAY * 2 + COL * 3);
  // the window, its wall and its seat
  M.quad(BACK.at(u3 + 1200, CEIL, 0), BACK.at(0, CEIL, 0), BACK.at(u3 + 1200, 0, 0), T.wall, BACK.out, { rep: [u3 + 1200, CEIL, 0] }); M.quad(RIGHT.at(0, CEIL, 0), RIGHT.at(1500, CEIL, 0), RIGHT.at(0, 0, 0), T.wall, RIGHT.out, { rep: [1500, CEIL, 0] });
  M.quad(BACK.at(w1, 640, 4), BACK.at(w0, 640, 4), BACK.at(w1, 120, 4), T.glass, BACK.out, { ao: 9 }); M.box(BACK, u2, u3, 0, 84, 0, 74, { front: T.mid, side: T.mid, top: T.lit }); const wine = cloth("#6a1c22"), sage = cloth("#33523c"); M.box(BACK, u2 + 6, u3 - 6, 84, 98, 4, 72, { front: wine }); M.box(BACK, u3 - 74, u3 - 18, 98, 142, 8, 24, { front: sage });
  // floor, rug, beams
  M.quad([-1900, 0, 0], [0, 0, 0], [-1900, 0, 1500], T.floor, [0, 1, 0], { rep: [1900, 1500, 0] }); M.quad([-690, 1.5, 170], [-150, 1.5, 170], [-690, 1.5, 556], T.rug, [0, 1, 0], {}); M.quad([-1900, CEIL, 1500], [0, CEIL, 1500], [-1900, CEIL, 0], T.dark, [0, -1, 0], { ao: .6, rep: [1900, 1500, 0] }); for (let x = 180; x < 1900; x += 260) M.box(BACK, x, x + 34, CEIL - 34, CEIL, 0, 1500, { front: T.mid, side: T.mid, under: true, notop: true }, { ao: .8 });
  // the desk under the window
  const D = { at: (u, y, d) => [-u, y, d], out: [0, 0, 1], along: [-1, 0, 0], flip: true }, du = 500, dd = 236; M.box(D, du, du + 230, 128, 138, dd, dd + 120, { front: T.lit, side: T.lit, top: T.mid, under: true }); M.box(D, du + 6, du + 224, 110, 128, dd + 6, dd + 112, { front: T.dark, side: T.dark, notop: true }); for (const u of [du + 8, du + 208]) for (const d of [dd + 8, dd + 98]) M.box(D, u, u + 14, 0, 110, d, d + 14, { front: T.mid, side: T.mid, notop: true });
  for (const u of [du + 62, du + 134]) M.card(D, u + 14, 116, dd + 113, canvas(10, 6, (p) => { body(p, [[5, 3, 4, 2.4]], METAL.brass); })); const L = lamp(); M.card(D, du + 190, 138, dd + 34, L, 1.5); flames.push([-(du + 190), 200, dd + 62, 1.5]); const ob = openBook(); M.quad([-(du + 150), 140, dd + 28], [-(du + 38), 140, dd + 28], [-(du + 150), 140, dd + 100], ob, [0, 1, 0]); M.card(D, du + 24, 138, dd + 30, thing("candle"), 1.2); flames.push([-(du + 24), 186, dd + 50, .6]);
  const ch = du + 82, cz = dd + 140; M.box(D, ch, ch + 66, 62, 74, cz, cz + 60, { front: wine, side: wine, top: wine, under: true }); M.box(D, ch, ch + 66, 74, 150, cz + 54, cz + 64, { front: wine, side: T.mid, top: T.lit }); M.quad(D.at(ch, 150, cz + 54), D.at(ch + 66, 150, cz + 54), D.at(ch, 74, cz + 54), wine, [0, 0, -1], { rep: [66, 76, 0] }); for (const u of [ch, ch + 58]) for (const d of [cz, cz + 54]) M.box(D, u, u + 8, 0, 62, d, d + 8, { front: T.mid, side: T.mid, notop: true });
  // the ladder against the second bay on the right, and a few things on the floor
  const lu = u2 + 70, foot = 190, head = 52, high = TOP - 6; for (const u of [lu, lu + 78]) M.beam([-foot, 0, u], [-head, high, u], 5, T.litv, [0, 0, 1]); for (let i = 1; i < 14; i++) { const t = i / 14, x = -(foot + (head - foot) * t), y = high * t; M.beam([x, y, lu], [x, y, lu + 78], 4, T.lit, [0, 1, 0]); }
  M.card(BACK, 118, 0, 150, globe(), 1.9); M.card(RIGHT, u1 + 250, 0, 96, boar(), 1.3); M.card(BACK, u2 + 44, 98, 44, cage(), 1.4); { let y = 0; for (const [w, c, dx] of [[74, "#5b2318", 0], [66, "#24324a", 5], [70, "#2f4a34", -3], [58, "#6a4220", 6]]) { M.box(BACK, 250 + dx, 250 + dx + w, y, y + 13, 84, 134, { front: hide(c), side: T.pages, top: hide(c) }); y += 13; } M.card(BACK, 288, y, 108, thing("skull"), 1.1); }
  return { M, boxes, flames, window: [w0, w1] };
}

// ---- matrices, column by column
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const lens = (f, asp, n, z) => [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0];
function look(e, t) { const n = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, z = n(e.map((v, i) => v - t[i])), x = n([z[2], 0, -z[0]]), y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], d = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]; }

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 uv; layout(location=2) in vec3 n; layout(location=3) in vec2 ai; layout(location=4) in vec4 rc;
uniform mat4 m; uniform vec4 pull[32]; out vec2 v; out vec3 w, nn; out float ao, hot; flat out vec4 r;
void main(){ vec3 q=p; hot=0.; int i=int(ai.y); if(i>=0){ q+=pull[i].xyz; hot=pull[i].w; } v=uv; w=q; nn=n; ao=ai.x; r=rc; gl_Position=m*vec4(q,1.); }`;
const LAMPS = 14, FS = `#version 300 es
precision highp float; in vec2 v; in vec3 w, nn; in float ao, hot; flat in vec4 r; out vec4 o;
uniform sampler2D t; uniform vec2 ts; uniform vec4 lamp[${LAMPS}]; uniform vec3 tint[${LAMPS}]; uniform int count; uniform float on; uniform vec3 eye; uniform vec2 win;
void main(){
  vec2 a = r.xy + (r.z>0. ? mod(v, r.zw) : v*-1.*0. + v); vec4 c=texture(t, a/ts); if(c.a<.5) discard;
  if(ao>5.){ o=vec4(c.rgb*(on>.5?.82:1.1),1.); return; }
  vec3 n=normalize(nn), l=mix(vec3(.17,.23,.42),vec3(.13,.095,.10),on);
  for(int i=0;i<count;i++){ vec3 d=lamp[i].xyz-w; float q=length(d); l+=tint[i]*(.32+.68*max(0.,dot(n,d/q)))/(1.+q*q/(lamp[i].w*lamp[i].w)); }
  // moonlight through the panes, drawn on whatever it meets
  vec3 M=normalize(vec3(-.38,.62,-.78)); float k=w.z/-M.z; vec3 s=w+M*k; float x=-s.x-win.x, W=win.y-win.x, m=W*.5; float in_=0.;
  if(k>0. && x>12. && x<W-12. && s.y>136. && s.y<628.){ float up=s.y-(640.-m); if(up<0.||length(vec2(x-m,up))<m-12.) in_=1.; if(abs(x-m)<4.||abs(abs(x-m)-m*.5)<3.||abs(s.y-337.)<4.||abs(s.y-512.)<4.) in_=0.; }
  l+=vec3(.42,.62,1.)*in_*max(0.,dot(n,M)+.12)*mix(2.6,.7,on);
  l+=vec3(.22,.36,.66)*mix(1.6,.4,on)*max(0.,.6+.4*dot(n,normalize(vec3(-(win.x+m),400.,60.)-w)))/(1.+dot(w-vec3(-(win.x+m),380.,40.),w-vec3(-(win.x+m),380.,40.))/90000.);
  float dark=ao*mix(.72,1.,smoothstep(0.,60.,w.y+20.)); l*=dark; l+=hot*vec3(.5,.42,.28); l=mix(1.55*(1.-exp(-l*.95)),2.1*(1.-exp(-l*.74)),on);
  o=vec4(c.rgb*l*1.12,1.);
}`;
const V2 = `#version 300 es
in vec2 p; out vec2 u; void main(){ u=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
const F2 = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D t; uniform vec2 size;
const float B[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
void main(){ vec3 c=texture(t,u).rgb; vec2 q=(u-.5)*vec2(1.,.9); c*=1.-dot(q,q)*.75; ivec2 g=ivec2(gl_FragCoord.xy)&3; float d=(B[g.y*4+g.x]+.5)/16.;
  c=pow(clamp(c,0.,1.),vec3(.8)); float Y=max(c.r,max(c.g,c.b)); const float S=15.; float k=floor(Y*S+d)/S; c=Y>.001? c*(k/Y):c; c=floor(c*31.+.5)/31.; o=vec4(c,1.); }`;

export class Room {
  constructor(el, papers, { onPick, on = true }) {
    Object.assign(this, { el, papers, on, hot: -1, away: -1, up: papers.map(() => 0), mouse: [0, 0], sway: [0, 0], place: "room", seen: true, time: 0 });
    this.c = document.createElement("canvas"); this.c.setAttribute("aria-hidden", "true"); const gl = this.gl = this.c.getContext("webgl2", { antialias: false, alpha: false }); if (!gl) throw new Error("no webgl2");
    this.spines = papers.map(spine); const { M, boxes, flames, window: win } = furnish(papers, this.spines); this.boxes = boxes; this.build(M); this.win = win;
    this.lamps = [[-205, 640, 150, 150, 1], [-150, 640, 205, 150, 1], [-150, 640, 545, 150, .9], [-1010, 620, 170, 170, .7], ...flames.sort((a, b) => b[3] - a[3]).slice(0, LAMPS - 4).map(([x, y, z, k]) => [x, y, z, 60 + k * 45, k, 1])];
    el.prepend(this.c); this.btn = papers.map((b, i) => { const q = document.createElement("button"); q.type = "button"; q.className = "tome"; q.onclick = () => onPick(i); q.onpointerenter = q.onfocus = () => { this.hot = i; this.wake(); }; q.onpointerleave = q.onblur = () => { this.hot = -1; this.wake(); }; el.append(q); return q; });
    const calm = this.calm = matchMedia("(prefers-reduced-motion:reduce)"); el.addEventListener("pointermove", (e) => { if (calm.matches || e.pointerType === "touch") return; const r = el.getBoundingClientRect(); this.mouse = [(e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1]; });
    new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; this.wake(); }).observe(el); new ResizeObserver(() => this.layout()).observe(el); this.c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.lost = true; }); this.c.addEventListener("webglcontextrestored", () => { this.lost = false; this.build(M); this.layout(); });
    this.cam = { at: [...VIEWS.room.at], to: [...VIEWS.room.to], wide: VIEWS.room.wide }; this.layout();
  }
  build(M) {
    const gl = this.gl, S = 2048, sheet = document.createElement("canvas"); sheet.width = sheet.height = S; const g = sheet.getContext("2d"), all = [...new Set(M.q.map((q) => q.tex))].sort((a, b) => b.height - a.height || b.width - a.width), at = new Map(); let x = 0, y = 0, h = 0, rows = [];
    for (const c of all) { let r = rows.find((r) => r.x + c.width + 2 <= S && c.height <= r.h && c.height > r.h * .7); if (!r) { r = { x: 0, y, h: c.height }; rows.push(r); y += c.height + 2; if (y > S) throw new Error("the texture sheet is full"); } g.drawImage(c, r.x, r.y); at.set(c, [r.x, r.y]); r.x += c.width + 2; }
    const V = [], I = []; M.q.forEach((q, n) => { const [ax, ay] = at.get(q.tex), W = q.tex.width, H = q.tex.height, d = q.b.map((v, i) => v + q.c[i] - q.a[i]), rep = q.rep, off = rep ? [(rep[2] * 13) % W, (rep[2] * 29) % H] : [0, 0], w = rep ? rep[0] : W, t = rep ? rep[1] : H; [[q.a, 0, 0], [q.b, w, 0], [q.c, 0, t], [d, w, t]].forEach(([p, u, v], i) => V.push(...p, u + off[0], v + off[1], ...q.n, q.ao[i], q.id, ax, ay, rep ? W : 0, rep ? H : 0)); const k = n * 4; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); });
    const make = (v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.linkProgram(p); return p; };
    this.p1 = make(VS, FS); this.p2 = make(V2, F2); this.n = I.length; this.u = (p, n) => gl.getUniformLocation(p, n);
    this.va = gl.createVertexArray(); gl.bindVertexArray(this.va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); let o = 0; [3, 2, 3, 2, 4].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 56, o); o += n * 4; }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW);
    this.vq = gl.createVertexArray(); gl.bindVertexArray(this.vq); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(this.p2, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); this.S = S; this.fb = null;
  }
  layout() {
    const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return; const k = this.k = w >= 2000 ? 3 : w < 760 && devicePixelRatio > 1 ? 1.5 : 2, W = this.W = Math.ceil(w / k), H = this.H = Math.ceil(h / k), gl = this.gl, s = this.ss = 2; this.c.width = W; this.c.height = H; this.c.style.cssText = `width:${W * k}px;height:${H * k}px`;
    if (this.fb) { gl.deleteFramebuffer(this.fb); gl.deleteTexture(this.ft); gl.deleteRenderbuffer(this.rb); } this.ft = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.ft); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W * s, H * s, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.ft, 0); this.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W * s, H * s); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rb); this.frame(performance.now(), true); this.wake();
  }
  matrix() {   // the picture always holds the width the view asks for; on a tall screen it simply sees more floor and ceiling
    const { at, to, wide } = this.cam, asp = this.W / this.H, dist = Math.hypot(...at.map((v, i) => v - to[i])), half = Math.max(wide / 2 / dist / Math.max(asp, .62), .1) * (asp > 1.9 ? asp / 1.9 : 1), [sx, sy] = this.sway, e = [at[0] + sx * dist * .035, at[1] - sy * dist * .025, at[2] + sx * dist * .03]; return mul(lens(1 / half, asp, 20, 4000), look(e, to));
  }
  frame(now, still) {
    const gl = this.gl; if (this.lost || !this.fb) return; const m = this.m = this.matrix(), pull = new Float32Array(32 * 4); this.boxes.forEach((b, i) => { const v = this.up[i]; pull.set([b.W.out[0] * v * 20, i === this.away ? -5000 : v * 2, b.W.out[2] * v * 20, v * .7], i * 4); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.W * this.ss, this.H * this.ss); gl.enable(gl.DEPTH_TEST); gl.clearColor(.03, .015, .02, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(this.p1); const u = (n) => this.u(this.p1, n);
    const L = [], C = []; for (const [x, y, z, r, k, fire] of this.lamps) { const f = fire && !this.calm.matches ? .9 + .1 * Math.sin(now * .011 + x) * Math.sin(now * .0047 + z) : 1, b = this.on ? k * f : 0; L.push(x, y, z, r); C.push(1.9 * b, 1.3 * b, .78 * b); }
    gl.uniformMatrix4fv(u("m"), false, m); gl.uniform4fv(u("pull"), pull); gl.uniform4fv(u("lamp"), L); gl.uniform3fv(u("tint"), C); gl.uniform1i(u("count"), this.lamps.length); gl.uniform1f(u("on"), this.on ? 1 : 0); gl.uniform2f(u("ts"), this.S, this.S); gl.uniform2f(u("win"), ...this.win); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.bindVertexArray(this.va); gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_INT, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.W, this.H); gl.disable(gl.DEPTH_TEST); gl.useProgram(this.p2); gl.bindTexture(gl.TEXTURE_2D, this.ft); gl.bindVertexArray(this.vq); gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.boxes.forEach((b, i) => { const r = this.where(i), s = this.btn[i].style; s.transform = `translate(${r.x}px,${r.y}px)`; s.width = r.w + "px"; s.height = r.h + "px"; });
  }
  where(i) { const b = this.boxes[i], m = this.m, xs = [], ys = []; for (const u of [b.u0, b.u1]) for (const y of [b.y0, b.y1]) { const p = b.W.at(u, y, b.d), q = [0, 1, 3].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]); xs.push((q[0] / q[2] * .5 + .5) * this.W * this.k); ys.push((.5 - q[1] / q[2] * .5) * this.H * this.k); } const x = Math.min(...xs), y = Math.min(...ys); return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }; }
  wake() { if (this.raf || !this.fb) return; const step = (now) => { this.raf = 0; if (!this.seen || document.hidden) return; const more = this.move(now); if (more || now - this.time > 90) { this.time = now; this.frame(now); } if (more || !this.calm.matches) this.raf = requestAnimationFrame(step); }; this.raf = requestAnimationFrame(step); }
  move(now) {   // everything eases towards where it wants to be
    let on = false; const calm = this.calm.matches; this.up = this.up.map((v, i) => { const t = i === this.hot && i !== this.away ? 1 : 0; if (calm || Math.abs(t - v) < .02) return t; on = true; return v + (t - v) * .22; });
    this.sway = this.sway.map((v, i) => { const t = this.mouse[i]; if (Math.abs(t - v) < .004) return v; on = true; return v + (t - v) * .06; });
    if (this.trip) { const t = calm ? 1 : Math.min(1, (now - (this.trip.start ??= now)) / 1100), e = t * t * (3 - 2 * t), { from, dest } = this.trip, mix = (a, b) => a.map((v, i) => v + (b[i] - v) * e); this.cam = { at: mix(from.at, dest.at), to: mix(from.to, dest.to), wide: from.wide + (dest.wide - from.wide) * e }; on = true; if (t === 1) this.trip = null; } return on;
  }
  go(name) { if (!VIEWS[name]) return; this.place = name; this.trip = { from: this.cam, dest: VIEWS[name] }; this.wake(); }
  take(i) { this.away = i; this.hot = -1; this.frame(performance.now()); this.wake(); }
  rect(i) { const r = this.where(i), o = this.el.getBoundingClientRect(); return { left: o.left + r.x, top: o.top + r.y, width: r.w, height: r.h }; }
  light(on) { this.on = on; this.frame(performance.now()); this.wake(); }
}
