// The classic library: a mahogany bookcase, the eight papers bound in leather with their data tooled in gold,
// and a light that falls off in dithered steps. Everything in whole pixels.
import D from "./data.js";
import { Pen, PAPERS as BASE, THINGS } from "./art.js";

const rnd = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const GOLD = "#e2b65c", PALE = "#ffe9ad", DULL = "#94692c", FIRE = "#ff7a3c";
const SHINE = new Set([GOLD, PALE, FIRE].map((h) => { const [r, g, b] = hex(h); return r | g << 8 | b << 16; }));   // tooling catches the last light

const W = (pages) => 16 + pages * 4, H = (words) => 170 + Math.round((words - 3441) / 1318 * 32);

// ---- binding
function leather(p, c, seed) {
  p.r(0, 0, p.w, p.h, c); const rand = rnd(seed);
  for (let i = 0; i < p.w * p.h / 9; i++) p.veil(Math.floor(rand() * p.w), Math.floor(rand() * p.h), 1 + (i % 3 === 0), 1, i % 2 ? "rgba(255,225,180,.055)" : "rgba(0,0,0,.16)");
  for (let i = 0; i < 9; i++) p.veil(rand() < .5 ? 1 : p.w - 3, Math.floor(rand() * p.h), 1, 2 + rand() * 5, "rgba(255,215,160,.16)");   // rubbed joints
}
function curve(p) {   // a rounded back
  const n = p.w;
  for (let x = 0; x < n; x++) { const t = (x + .5) / n * 2 - 1, d = Math.abs(t + .18); const a = Math.round(Math.max(0, d - .42) ** 1.5 * 13) / 10; if (a) p.veil(x, 0, 1, p.h, `rgba(8,3,2,${Math.min(.78, a)})`); }
  p.veil(Math.round(n * .3), 0, 2, p.h, "rgba(255,232,190,.07)"); p.veil(0, 0, n, 1, "rgba(255,230,190,.2)"); p.veil(0, p.h - 2, n, 2, "rgba(0,0,0,.4)");
}
function rib(p, y) { p.veil(0, y, p.w, 1, "rgba(255,226,180,.26)"); p.veil(0, y + 1, p.w, 2, "rgba(255,226,180,.1)"); p.veil(0, y + 3, p.w, 1, "rgba(0,0,0,.5)"); p.veil(0, y + 4, p.w, 1, "rgba(0,0,0,.22)"); }
function rule(p, y) { p.r(2, y, p.w - 4, 1, GOLD); }
function flower(p, y) { const m = p.w >> 1; for (const [x, dy] of [[0, -2], [0, 2], [-2, 0], [2, 0], [0, 0]]) p.r(m + x, y + dy, 1, 1, PALE); for (const s of [-1, 1]) { p.r(s < 0 ? m - 7 : m + 5, y, 3, 1, GOLD); p.r(m + s, y - 1, 1, 1, GOLD); p.r(m + s, y + 1, 1, 1, GOLD); } }
function bind(p, c, seed, draw) {
  leather(p, c, seed); flower(p, 8); rule(p, 15); rule(p, p.h - 16); flower(p, p.h - 9);
  draw(20, p.h - 20); rib(p, 10 + 1); rib(p, p.h - 15); p.r(1, 1, p.w - 2, 1, DULL); curve(p);
}
const curveOf = (n, h) => { const f = D.filter, lo = Math.min(...f), hi = Math.max(...f); return Array.from({ length: n }, (_, i) => Math.round((f[Math.round(i / (n - 1) * (f.length - 1))] - lo) / (hi - lo) * h)); };
function mouth(p, x, y, w, h, c) { let v0; curveOf(w, h).forEach((v, i) => { const a = Math.min(v0 ?? v, v); p.r(x + i, y + a, 1, Math.abs(v - (v0 ?? v)) + 1, c); v0 = v; }); }
function ring(p, cx, cy, r, c) { for (let a = 0; a < 6.3; a += .5 / r) p.r(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1, c); }

const SKIN = {
  "acid-engineer": ["#7d5514", "couro cor de mostarda queimada", (p, a, b) => {
    const m = p.w >> 1; ring(p, m, a + 14, 13, PALE); p.r(m - 6, a + 7, 2, 5, PALE); p.r(m + 5, a + 7, 2, 5, PALE); mouth(p, m - 8, a + 17, 17, 6, PALE);
    p.down("ACID", 17, a + 36, GOLD, { s: 2, adv: 7 }); p.down("ENGINEER", 6, a + 36, GOLD, { adv: 7 });
    for (let y = a + 98; y + 9 < b; y += 6) mouth(p, 5, y, p.w - 10, 8, (y - a) % 12 === 2 ? GOLD : DULL);
  }],
  germinate: ["#20254f", "marroquim azul-marinho", (p, a, b) => {
    const y0 = a + Math.floor((b - a - 126) / 2); D.prg.forEach((v, i) => { for (let k = 0; k < 8; k++) if (v >> (7 - k) & 1) p.r(17 + (i % 2) * 8 + k, y0 + (i >> 1), 1, 1, GOLD); });
    p.down("GERMINATE", 4, a + 28, PALE);
  }],
  lagerstatte: ["#5b3a20", "bezerro castanho, com as camadas da rocha", (p, a, b) => {
    const n = 500, h = b - a, rand = rnd(9), C = { d: "#8a5f35", w: "#4a2f1b", f: "#5d5a48", a: FIRE };
    for (let j = 0; j < h; j++) { const s = Math.floor(j / h * n), e = Math.floor((j + 1) / h * n), cut = D.layers.slice(s, e), t = cut.includes("a") ? "a" : [..."fdw"].sort((q, r) => cut.split(r).length - cut.split(q).length)[0]; p.r(0, b - 1 - j, p.w, 1, C[t]); const f = D.fossils.slice(s, e).reduce((q, v) => q + v, 0); for (let i = 0; i < Math.floor(f / 5); i++) p.r(3 + Math.floor(rand() * (p.w - 7)), b - 1 - j, 2, 1, PALE); }
    const y = a + 16; p.r(12, y, 20, 98, "#2a1510"); for (const q of [y + 1, y + 96]) p.r(14, q, 16, 1, GOLD); for (const q of [13, 30]) p.r(q, y + 2, 1, 94, GOLD); p.down("LAGERSTÄTTE", 17, y + 6, PALE);
  }],
  "exposure-canary": ["#1d4650", "couro azul-petróleo", (p, a, b) => {
    const rows = [["MLHH", 6], ["LMHH", 6], ["HLHM", 3], ["HLMH", 3], ["LHHM", 3], ["LHMH", 3]].flatMap(([r, n]) => Array(n).fill(r));
    rows.forEach((r, j) => [...r].forEach((k, i) => { const x = 17 + i * 4, y = a + 3 + j * 5 + Math.floor(j / 6) * 2; if (k === "H") p.r(x, y, 3, 4, GOLD); else if (k === "M") { p.r(x, y, 3, 4, DULL); } else p.r(x + 1, y + 1, 1, 2, DULL); }));
    p.down("EXPOSURE CANARY", 4, a + 10, PALE, { adv: 7 });
  }],
  "pentest-harness": ["#6b1d1a", "marroquim vinho", (p, a, b) => {
    const T = ["d111", "d111", "d111", "a111", "a111", "a000", "a110", "a021", "a100", "a001", "d000", "a000", "a000"], g = Math.floor((b - a - 4) / 13);
    for (let y = a + 2; y < b - 2; y += 4) p.r(17, y, 1, 2, DULL);
    T.forEach((t, j) => [...t.slice(1)].forEach((v, i) => { const x = 19 + i * 5, y = a + 4 + j * g; if (t[0] === "a" && v !== "0") { p.r(x, y, 4, 4, PALE); if (v === "2") p.r(x + 1, y + 1, 2, 2, "#6b1d1a"); } else p.r(x + 1, y + 1, 2, 2, DULL); }));
    p.down("PENTEST-HARNESS", 4, a + 10, GOLD, { adv: 7 });
  }],
  caipora: ["#17352a", "couro verde-mata", (p, a, b) => {
    const rand = rnd(5); for (let i = 0; i < 200; i++) { const x = 28 + rand() * (p.w - 32), y = a + 8 + rand() * (b - a - 9), l = 3 + rand() * 6; for (let k = 0; k < l; k++) p.r(x + k * .5, y - k, 1, 2, i % 2 ? "#21493a" : "#0f251d"); }
    p.r(5, a, 22, b - a, "#6b2214"); for (const x of [6, 25]) p.r(x, a + 1, 1, b - a - 2, GOLD); for (const y of [a + 1, b - 2]) p.r(6, y, 20, 1, GOLD); p.down("CAIPORA", 6, a + Math.round((b - a - 98) / 2), PALE, { s: 2 });
    const shut = new Set([3, 8, 12, 17, 20, 25, 29, 33, 36, 41, 44, 48, 52, 55]);
    for (let i = 0; i < 57; i++) { const x = 31 + (i % 3) * 10 + Math.round(rand()), y = a + 3 + Math.floor(i / 3) * 7 + Math.round(rand() * 2); p.r(x - 1, y - 1, 8, 4, "#0a1a14"); for (const e of [0, 4]) shut.has(i) ? p.r(x + e, y + 1, 2, 1, DULL) : p.r(x + e, y, 2, 2, PALE); }
  }],
  "cold-case": ["#1a1516", "couro preto", (p, a, b) => {
    const n = b - a; for (let j = 0; j < n; j++) { const s = D.cpu.slice(Math.floor(j / n * D.cpu.length), Math.floor((j + 1) / n * D.cpu.length)).map((y) => (104 - y) / 92.2 * 100), X = (v) => 17 + Math.max(0, Math.min(14, Math.round((v - 28) / 22 * 14))), x = X(Math.min(...s)); p.r(x, a + j, X(Math.max(...s)) - x + 1, 1, GOLD); }
    p.down("COLD CASE", 4, a + 24, PALE); p.r(4, a + 102, 10, 1, FIRE); p.r(4, a + 104, 10, 1, FIRE);
  }],
  "synth-firmware": ["#a08a5e", "pergaminho antigo", (p, a, b) => {
    const R = new Set([0, 1, 2, 5, 12, 13, 14, 15, 16, 18, 19, 20]), y0 = a + Math.round((b - a - 116) / 2); p.r(19, y0, 9, 116, "#2a1a12"); p.r(22, y0, 3, 2, "#a08a5e");
    for (let i = 0; i < 24; i++) { const l = i < 12, y = y0 + 5 + (l ? i : 23 - i) * 9; p.r(l ? 16 : 28, y, 3, 5, R.has(i) ? "#8f1f12" : "#3a5a35"); }
    p.down("SYNTH-FIRMWARE", 4, a + 10, "#2a1a12");
  }],
};
export const PAPERS = BASE.map((b) => ({ ...b, skin: SKIN[b.id][0], cover: SKIN[b.id][1] }));
export function spine(b, i) { const p = new Pen(W(b.pages), H(b.words)); bind(p, b.skin, i + 3, (a, z) => SKIN[b.id][2](p, a, z)); return p.c; }

const OLD = ["#3b1d14", "#2c2418", "#1f2a22", "#40201c", "#1d2233", "#4a3218", "#2a1a1e", "#33261c", "#53351c"];
function filler(rand, max) {   // the untitled neighbours: they keep the room full and stay out of the way
  const p = new Pen(12 + Math.floor(rand() * 13), Math.floor(max * (.7 + rand() * .27))); leather(p, OLD[Math.floor(rand() * OLD.length)], Math.floor(rand() * 999));
  const n = 3 + Math.floor(rand() * 3), kind = rand(); for (let i = 1; i <= n; i++) { const y = Math.round(p.h * i / (n + 1)); if (kind < .65) rib(p, y); if (kind > .3) { p.r(2, y - 3, p.w - 4, 1, DULL); p.r(2, y + 6, p.w - 4, 1, DULL); } }
  if (kind > .5) { const y = Math.round(p.h / (n + 1)) + 9; p.r(2, y, p.w - 4, Math.max(6, Math.round(p.h / (n + 1)) - 14), kind > .75 ? "#5a1c16" : "#15100d"); }
  curve(p); return p.c;
}
function lamp() {   // a banker's lamp
  const p = new Pen(54, 62); p.r(13, 57, 28, 5, "#8a6428"); p.r(11, 60, 32, 2, "#6b4a1c"); p.r(13, 57, 28, 1, "#d9ab55"); p.r(25, 18, 4, 40, "#a87c34"); p.r(26, 18, 1, 40, "#e6c070"); p.r(22, 48, 10, 3, "#a87c34");
  for (let y = 0; y < 14; y++) { const i = Math.round((13 - y) ** 1.35 / 6); p.r(4 + i, 6 + y, 46 - i * 2, 1, y < 3 ? "#5fae83" : y < 10 ? "#2f7d57" : "#246145"); } p.r(4, 20, 46, 1, "#d9ab55"); p.r(8, 21, 38, 2, "#fff2c0"); p.r(24, 2, 6, 4, "#a87c34"); p.r(38, 23, 1, 10, "#a87c34"); p.r(37, 33, 3, 3, "#e6c070"); return p.c;
}
function globe() {
  const p = new Pen(56, 78), cx = 28, cy = 32; ring(p, cx, cy, 27, "#a87c34"); ring(p, cx, cy, 26, "#6b4a1c"); p.disc(cx, cy, 23, "#7b6a45");
  const land = (x, y) => Math.sin(x * .21 + 1) + Math.cos(y * .26 + x * .09) + Math.sin((x + y) * .13) > .55;
  for (let y = -23; y <= 23; y++) { const s = Math.floor(Math.sqrt(23.4 ** 2 - y * y)); for (let x = -s; x <= s; x++) { if (land(x, y)) p.r(cx + x, cy + y, 1, 1, "#4a3a20"); if (y % 9 === 0 || Math.abs(Math.abs(x) - s * .5) < .5) p.veil(cx + x, cy + y, 1, 1, "rgba(30,18,8,.3)"); if (x > s * .35) p.veil(cx + x, cy + y, 1, 1, "rgba(0,0,0,.32)"); } }
  p.r(26, 59, 4, 10, "#5a2f1a"); p.r(18, 69, 20, 3, "#6b3a20"); p.r(12, 72, 32, 6, "#4a2616"); p.r(12, 72, 32, 1, "#8a5230"); return p.c;
}
function pile(rand) { const p = new Pen(58, 34); let y = 34; for (let i = 0; i < 4; i++) { const h = 6 + Math.floor(rand() * 4), w = 42 + Math.floor(rand() * 15), x = Math.floor(rand() * (58 - w)); y -= h; if (y < 0) break; p.r(x, y, w, h, OLD[(i * 2 + 1) % OLD.length]); p.r(x, y, w, 1, "#7a5534"); p.r(x + 2, y + 2, w - 9, h - 3, "#b39a6c"); p.veil(x + 2, y + 3, w - 9, 1, "rgba(60,30,10,.4)"); p.r(x + w - 6, y, 6, h, OLD[(i * 3 + 2) % OLD.length]); p.r(x + w - 5, y + 2, 1, h - 4, DULL); } return p.c; }

// ---- wood
export function wood(p, x, y, w, h, tone, vertical, seed = 1) {
  const T = { back: ["#1d0f0a", "#180c08", "#23130c"], dark: ["#3a1c10", "#32170d", "#432213"], mid: ["#552b17", "#4a2413", "#62341c"], lit: ["#744022", "#66371c", "#85502c"] }[tone];
  p.r(x, y, w, h, T[0]); const rand = rnd(seed * 7919 + 13), L = vertical ? w : h, M = vertical ? h : w;
  for (let i = 0; i < L; i++) { let a = Math.floor(rand() * 40) - 40; while (a < M) { const l = 10 + Math.floor(rand() * 60), c = T[1 + Math.floor(rand() * 2)], s = Math.max(0, a), e = Math.min(M, a + l); if (rand() < .62 && e > s) vertical ? p.r(x + i, y + s, 1, e - s, c) : p.r(x + s, y + i, e - s, 1, c); a += l + Math.floor(rand() * 26); } }
}
function column(p, x, y, w, h, seed) {
  wood(p, x, y, w, h, "mid", true, seed); p.veil(x, y, 1, h, "rgba(255,210,150,.22)"); p.veil(x + w - 2, y, 2, h, "rgba(0,0,0,.45)");
  if (w > 10) { for (let i = 4; i < w - 4; i += 4) { p.veil(x + i, y + 16, 2, h - 40, "rgba(0,0,0,.42)"); p.veil(x + i + 2, y + 16, 1, h - 40, "rgba(255,210,150,.14)"); } for (const q of [y + 4, y + 9, y + h - 18]) { p.veil(x, q, w, 1, "rgba(255,215,160,.28)"); p.veil(x, q + 1, w, 2, "rgba(0,0,0,.36)"); } }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + .5) / 16), STEPS = 12;

export class Bookcase {
  constructor(el, { onPick, onLight }) {
    Object.assign(this, { el, on: true, hot: -1, picked: 1, glow: 1, up: PAPERS.map(() => 0) });
    this.c = document.createElement("canvas"); this.c.setAttribute("role", "img"); this.c.setAttribute("aria-label", "Estante de mogno escuro com oito volumes de couro gravados a ouro, entre livros antigos, um globo e uma luminária"); el.append(this.c);
    this.books = PAPERS.map(spine);
    const mk = (label, fn) => { const b = document.createElement("button"); b.setAttribute("aria-label", label); b.onclick = fn; el.append(b); return b; };
    this.btn = PAPERS.map((b, i) => { const q = mk(`Puxar ${b.name}`, () => { this.picked = i; onPick(i); this.go(); }); q.onpointerenter = q.onfocus = () => { this.hot = i; this.go(); }; q.onpointerleave = q.onblur = () => { this.hot = -1; this.go(); }; return q; });
    this.lampBtn = mk("Acender ou apagar a luz", onLight); this.layout();
  }
  layout() {
    const vw = document.documentElement.clientWidth, k = this.k = vw >= 1240 ? 3 : 2, W0 = this.W = Math.ceil(vw / k), wide = W0 > 300, col = wide ? 16 : 6, B = Math.min(W0 - col * 2, 400), x0 = Math.floor((W0 - B) / 2), CORN = wide ? 46 : 38, ROW = 216, LOW = 122, SH = 9;
    const rows = [[]]; let run = 0; this.books.forEach((b, i) => { if (run + b.width > B) { rows.push([]); run = 0; } rows.at(-1).push(i); run += b.width; });
    const ys = []; let y = CORN; for (const _ of rows) { y += ROW; ys.push(y); y += SH; } const lowY = y + LOW; y = lowY + SH; const cab = wide ? 62 : 40; this.HH = y + cab;
    const p = new Pen(W0, this.HH), rand = rnd(21); this.back = p;
    // the bays: the middle one is the papers', the ones beside it run off the page
    const bays = [[x0, B]]; for (let s = x0 - col; s > 0; s -= 170 + col) bays.push([s - 170, 170]); for (let s = x0 + B + col; s < W0; s += 170 + col) bays.push([s, 170]);
    p.r(0, 0, W0, this.HH, "#120906");
    const stand = (img, x, base) => p.x.drawImage(img, x, base - img.height), fill = (a, b, base, max) => { let x = a; while (x < b) { const f = filler(rand, max); if (x + f.width > b) { if (b - x < 12) break; continue; } stand(f, x, base); x += f.width; } };
    this.pos = []; this.lampAt = null;
    bays.forEach(([bx, bw], n) => {
      wood(p, bx, CORN, bw, this.HH - CORN, "back", true, n + 3);
      const tops = [CORN, ...ys.map((v) => v + SH)];
      ys.forEach((base, r) => {
        p.veil(bx, tops[r], bw, 6, "rgba(0,0,0,.5)"); p.veil(bx, tops[r] + 6, bw, 6, "rgba(0,0,0,.25)");
        if (n) return fill(bx, bx + bw, base, 200);
        const sum = rows[r].reduce((s, i) => s + this.books[i].width, 0), free = B - sum; let x = bx + Math.floor(free / 2); if (free > 30) { fill(bx, x, base, 196); } const end = x + sum;
        rows[r].forEach((i) => { this.pos[i] = { x, y: base - this.books[i].height }; x += this.books[i].width; }); if (free > 30) fill(end, bx + bw, base, 196);
      });
      const t = ys.at(-1) + SH; p.veil(bx, t, bw, 7, "rgba(0,0,0,.55)");
      if (n) fill(bx, bx + bw, lowY, 112);
      else {
        const set = [globe(), pile(rand), THINGS[2].make(false), lamp(), THINGS[5].make(false), THINGS[3].make(false)], use = wide ? set : [set[0], set[3], set[1]];
        const total = use.reduce((s, c) => s + c.width, 0), gap = Math.floor((B - total) / (use.length + 1)); let x = bx + gap;
        for (const c of use) { if (gap > 0 || x + c.width < bx + bw) { stand(c, x, lowY); if (c === set[3]) this.lampAt = { x, y: lowY - c.height, w: c.width, h: c.height }; } x += c.width + gap; }
      }
      for (const [i, s] of [...ys, lowY].entries()) { wood(p, bx, s, bw, SH, "lit", false, i * 9 + n + 2); p.veil(bx, s, bw, 1, "rgba(255,220,165,.4)"); p.veil(bx, s + 5, bw, 1, "rgba(0,0,0,.35)"); p.veil(bx, s + SH - 1, bw, 1, "rgba(0,0,0,.6)"); }
      const cy = lowY + SH, doors = Math.max(1, Math.round(bw / 100)), dw = bw / doors; wood(p, bx, cy, bw, cab, "dark", false, n + 40);
      for (let d = 0; d < doors; d++) { const dx = Math.round(bx + d * dw) + 5, w = Math.round(dw) - 10, h = cab - 16; wood(p, dx, cy + 6, w, h, "mid", true, d + n * 5 + 60); p.veil(dx, cy + 6, w, 1, "rgba(0,0,0,.6)"); p.veil(dx, cy + 6, 1, h, "rgba(0,0,0,.6)"); p.veil(dx, cy + 5 + h, w, 1, "rgba(255,215,160,.25)"); p.veil(dx + 5, cy + 11, w - 10, 1, "rgba(255,215,160,.25)"); p.veil(dx + 5, cy + h, w - 10, 1, "rgba(0,0,0,.5)"); p.disc(d % 2 ? dx + 9 : dx + w - 9, cy + (cab >> 1), 1, "#d9ab55"); }
      column(p, bx - col, CORN, col, this.HH - CORN, n + 11); if (n === 0 || bx > x0) column(p, bx + bw, CORN, col, this.HH - CORN, n + 23);
    });
    // cornice, with the name carved in it
    wood(p, 0, 0, W0, CORN, "mid", false, 77); p.veil(0, 0, W0, 2, "rgba(255,220,165,.25)"); p.veil(0, 6, W0, 1, "rgba(0,0,0,.45)"); p.veil(0, 7, W0, 1, "rgba(255,220,165,.2)");
    for (let x = 1; x < W0; x += 6) { p.veil(x, CORN - 7, 3, 4, "rgba(0,0,0,.5)"); p.veil(x + 3, CORN - 7, 3, 1, "rgba(255,220,165,.22)"); } p.veil(0, CORN - 2, W0, 2, "rgba(0,0,0,.6)"); p.veil(0, CORN - 9, W0, 1, "rgba(255,220,165,.22)");
    const name = "ESTANTE", nx = Math.round((W0 - name.length * 16) / 2); p.text(name, nx + 1, 13, "#1d0d07", { s: 2, adv: 8 }); p.text(name, nx, 12, GOLD, { s: 2, adv: 8 });
    this.spots = (wide ? [.2, .5, .8] : [.5]).map((f) => ({ x: x0 + B * f }));
    this.rowsY = ys; this.x0 = x0; this.B = B; this.lightMap();
    this.c.width = W0; this.c.height = this.HH; this.c.style.cssText = `width:${W0 * k}px;height:${this.HH * k}px`;
    const place = (b, q) => b.style.cssText = `left:${q.x * k}px;top:${q.y * k}px;width:${q.w * k}px;height:${q.h * k}px`;
    this.btn.forEach((b, i) => place(b, { ...this.pos[i], w: this.books[i].width, h: this.books[i].height })); this.lampBtn.hidden = !this.lampAt; if (this.lampAt) place(this.lampBtn, this.lampAt);
    this.draw();
  }
  lightMap() {
    const { W: w, HH: h, on } = this, m = this.map = new Float32Array(w * h), last = this.rowsY.at(-1), L = this.lampAt;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let b = on ? .16 : .24;
      if (on) {
        const r = this.rowsY.findIndex((v) => y < v + 5), top = r <= 0 ? 34 : this.rowsY[r - 1] + 6;
        if (r >= 0) for (const s of this.spots) { const dx = (x - s.x) / 78, dy = (y - top) / 175; b += .5 / (1 + dx * dx * 1.6 + dy * dy * 1.2); }
        if (y < 40) b += .1;
        if (L && y > last + 4) { const dx = (x - L.x - L.w / 2) / 92, dy = (y - L.y - 28) / 58; b += .82 / (1 + dx * dx * 1.5 + dy * dy); }
      } else { const d = Math.abs((x - w * .3) - (y * .5)) / 80; b += .34 / (1 + d * d); }   // the moon, slanting in
      m[y * w + x] = b;
    }
  }
  draw() {
    const g = this.c.getContext("2d", { willReadFrequently: true }), { W: w, HH: h } = this; g.drawImage(this.back.c, 0, 0);
    this.books.forEach((b, i) => { const q = this.pos[i], u = Math.round(this.up[i]); if (u) { g.fillStyle = "#070302"; g.fillRect(q.x, q.y + b.height - u, b.width, u); } g.drawImage(b, q.x, q.y - u); });
    const im = g.getImageData(0, 0, w, h), px = new Uint32Array(im.data.buffer), d = im.data, on = this.on, lo = on ? [.10, .07, .09] : [.07, .08, .15], hi = on ? [1.12, .98, .78] : [.62, .78, 1.12];
    const lut = Array.from({ length: STEPS + 1 }, (_, i) => lo.map((v, c) => v + (hi[c] - v) * (i / STEPS))), hot = PAPERS.map((_, i) => this.up[i] / 9 * .3);
    const boost = new Float32Array(w * h); this.books.forEach((b, i) => { if (hot[i] > .01) { const q = this.pos[i]; for (let y = q.y - 10; y < q.y + b.height; y++) boost.fill(hot[i], y * w + q.x, y * w + q.x + b.width); } });
    for (let n = 0, y = 0; y < h; y++) for (let x = 0; x < w; x++, n++) {
      let v = this.map[n] + boost[n]; if (SHINE.has(px[n] & 0xffffff)) v = Math.max(v + .16, .62);
      const l = lut[Math.max(0, Math.min(STEPS, Math.floor(v * STEPS + BAYER[(y & 3) * 4 + (x & 3)])))], j = n * 4; d[j] *= l[0]; d[j + 1] *= l[1]; d[j + 2] *= l[2];
    }
    if (on && this.lampAt) { const { x, y } = this.lampAt; for (let i = 0; i < 38; i++) for (let q = 0; q < 2; q++) { const j = ((y + 21 + q) * w + x + 8 + i) * 4; d[j] = 255; d[j + 1] = 240; d[j + 2] = 178; } }
    g.putImageData(im, 0, 0);
  }
  go() {
    if (this.raf) return; const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const step = () => { let on = false; this.up = this.up.map((u, i) => { const t = i === this.picked ? 9 : i === this.hot ? 5 : 0; if (calm || Math.abs(t - u) < .3) return t; on = true; return u + (t - u) * .3; }); this.draw(); this.raf = on ? requestAnimationFrame(step) : 0; }; this.raf = requestAnimationFrame(step);
  }
  light(on) { this.on = on; this.lightMap(); this.draw(); }
}
export function swatch(kind, arg, i) { const p = new Pen(64, 44); if (kind === "wood") wood(p, 0, 0, 64, 44, arg, false, i + 5); else { leather(p, arg, i + 2); if (kind === "gold") { for (let y = 6; y < 44; y += 8) p.r(0, y, 64, 1, GOLD); for (let x = 8; x < 64; x += 16) for (let y = 10; y < 44; y += 8) { p.r(x, y - 1, 1, 3, PALE); p.r(x - 1, y, 3, 1, PALE); } } } return p.c; }
