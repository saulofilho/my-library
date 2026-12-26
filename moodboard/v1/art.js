// Every drawing on the board: spines from the papers' data, eight objects, eight library bindings. All in whole pixels.
import D from "../data.js";

// Night: every ink sinks into blue, except the ones drawn with glow
const night = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${Math.round(r * .26 + 6)},${Math.round(g * .29 + 8)},${Math.round(b * .42 + 16)})`;
};
export class Pen {
  constructor(w, h, dark) {
    this.c = document.createElement("canvas"); this.c.width = w; this.c.height = h;
    this.x = this.c.getContext("2d"); this.w = w; this.h = h; this.dark = dark;
  }
  r(x, y, w, h, c, glow) { this.x.fillStyle = this.dark && !glow ? night(c) : c; this.x.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  veil(x, y, w, h, c) { this.x.fillStyle = c; this.x.fillRect(x, y, w, h); }
  disc(cx, cy, rad, c, glow) { for (let y = -rad; y <= rad; y++) { const s = Math.round(Math.sqrt((rad + .4) ** 2 - y * y)); this.r(cx - s, cy + y, s * 2 + 1, 1, c, glow); } }
  line(x0, y0, x1, y1, c, glow) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.r(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 1, 1, c, glow); }
  dots(ch, put) {   // a MARQUEE letter's dots, capitals on rows 2..11
    const mark = ch === "Ä", g = D.glyphs[mark ? "A" : ch]; if (!g) return;
    for (const y in g) [...g[y]].forEach((p, x) => p === "#" && put(x, +y - 2));
    if (mark) for (const x of [2, 5]) put(x, -2);
  }
  text(t, x, y, c, { s = 1, adv = 7, glow } = {}) { [...t].forEach((ch, i) => this.dots(ch, (gx, gy) => this.r(x + (i * adv + gx - 1) * s, y + gy * s, s, s, c, glow))); }
  // read from top to bottom, the letters' feet to the left
  down(t, x, y, c, { s = 1, adv = 8, glow } = {}) { [...t].forEach((ch, i) => this.dots(ch, (gx, gy) => this.r(x + (9 - gy) * s, y + (i * adv + gx - 1) * s, s, s, c, glow))); }
  round() {   // a spine's roundness: light on the left, shade on the right
    const { w, h } = this, k = this.dark ? .35 : 1;
    this.veil(1, 1, 1, h - 1, `rgba(255,255,255,${.38 * k})`); this.veil(0, 0, 1, h, "rgba(0,0,0,.22)");
    this.veil(w - 3, 0, 2, h, "rgba(0,0,0,.12)"); this.veil(w - 1, 0, 1, h, "rgba(0,0,0,.36)");
    this.veil(0, 0, w, 1, `rgba(255,255,255,${.3 * k})`); this.veil(0, h - 1, w, 1, "rgba(0,0,0,.3)");
  }
}
const rnd = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);

function smiley(p, cx, cy, r, glow) {   // the mouth is the measured filter curve
  p.disc(cx, cy, r, "#15130f"); p.disc(cx, cy, r - 1, "#ffd400", glow);
  const e = Math.max(1, Math.round(r / 6));
  p.r(cx - r * .42, cy - r * .5, e, e * 2 + 1, "#15130f"); p.r(cx + r * .42 - e + 1, cy - r * .5, e, e * 2 + 1, "#15130f");
  mouth(p, cx - r * .62, cy + r * .2, r * 1.26, r * .5, "#15130f", glow, 2);
}
function mouth(p, x, y, w, h, c, glow, t = 1) {
  const f = D.filter, n = Math.round(w), lo = Math.min(...f), hi = Math.max(...f); let prev;
  for (let i = 0; i < n; i++) { const v = Math.round((f[Math.round(i / (n - 1) * (f.length - 1))] - lo) / (hi - lo) * h); const a = Math.min(prev ?? v, v), b = Math.max(prev ?? v, v); p.r(x + i, y + a, 1, b - a + t, c, glow); prev = v; }
}
function bird(p, x, y) {   // 13 x 12, looking left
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

// The eight papers. Width from the pages, height from the words, the drawing from what was measured.
const H = (words) => 131 + Math.round((words - 3441) / 1318 * 42), W = (pages) => 12 + pages * 4;
export const PAPERS = [
  { id: "acid-engineer", name: "ACID ENGINEER", title: "One Synthesizer Core, Two Shells, and a Filter With a Face", pages: 7, words: 4588, repo: "acid-engineer", color: "#ffd400",
    from: "A boca é a curva medida do filtro 1: passa-baixa, 1 kHz, 12 dB de ressonância. Ela se repete pela lombada.",
    draw(p) {
      p.r(0, 0, p.w, p.h, "#ffd400"); smiley(p, 20, 21, 15, true);
      p.down("ACID", 14, 44, "#15130f", { s: 2, adv: 7 }); p.down("ENGINEER", 3, 44, "#15130f", { adv: 7 });
      for (let i = 0; i < 9; i++) mouth(p, 3, 107 + i * 6, p.w - 7, 9, ["#e6007e", "#5b2bd9", "#15130f"][i % 3]);
    } },
  { id: "germinate", name: "GERMINATE", title: "A Baião That Grows in 252 Bytes", pages: 5, words: 3441, repo: "germinate-c64", color: "#3b34c4",
    from: "O programa inteiro. São 252 bytes, 2.016 bits, dois bytes por linha: cada ponto claro é um bit ligado.",
    draw(p) {
      p.r(0, 0, p.w, p.h, "#3b34c4");
      D.prg.forEach((b, i) => { for (let k = 0; k < 8; k++) if (b >> (7 - k) & 1) p.r(13 + (i % 2) * 8 + k, 2 + (i >> 1), 1, 1, "#a9a4ff", true); });
      p.down("GERMINATE", 2, 6, "#ffffff", { glow: true });
    } },
  { id: "lagerstatte", name: "LAGERSTÄTTE", title: "A Seeded Cretaceous Valley That Lays Down Its Own Fossil Record", pages: 7, words: 4759, repo: "LAGERSTATTE", dir: "lagerstatte", color: "#c98f4b",
    from: "500 anos da semente 4, o mais antigo embaixo. As faixas vermelhas são erupções; os riscos claros, fósseis.",
    draw(p) {
      strata(p, 0, 0, p.w, p.h);
      p.r(10, 10, 18, 100, "#fbf3df"); p.r(10, 110, 18, 1, "#5a4427"); p.down("LAGERSTÄTTE", 13, 17, "#2b2115");
    } },
  { id: "exposure-canary", name: "EXPOSURE CANARY", title: "A Small Registry for Canaries on Assets You Own, and What Its Alerts Mean", pages: 5, words: 3993, repo: "exposure-canary", color: "#8ed3ef", top: 12,
    from: "As 24 ordens em que quatro alertas podem chegar, e a gravidade que cada um recebia. Só 6 ordens acertavam.",
    draw(p) {
      bird(p, 10, 0); p.r(0, 12, p.w, p.h, "#8ed3ef");
      const C = { M: "#ffcf1f", L: "#ffffff", H: "#1b2f8f" }, rows = [["MLHH", 6], ["LMHH", 6], ["HLHM", 3], ["HLMH", 3], ["LHHM", 3], ["LHMH", 3]].flatMap(([r, n]) => Array(n).fill(r));
      rows.forEach((r, j) => [...r].forEach((k, i) => p.r(13 + i * 4, 23 + j * 5 + Math.floor(j / 6) * 2, 3, 4, C[k])));
      p.down("EXPOSURE CANARY", 2, 24, "#12205f");
    }, base: 12 },
  { id: "pentest-harness", name: "PENTEST-HARNESS", title: "A Written Scope as Code, and Where It Is Enforced", pages: 5, words: 3892, repo: "pentest-harness", color: "#ec4a2b",
    from: "13 grafias do mesmo caminho proibido, em três servidores. Quadrado preto: passou pela guarda e rodou.",
    draw(p) {
      p.r(0, 0, p.w, p.h, "#ec4a2b");
      const T = ["d111", "d111", "d111", "a111", "a111", "a000", "a110", "a021", "a100", "a001", "d000", "a000", "a000"];
      for (let y = 2; y < p.h - 2; y += 4) p.r(14, y, 1, 2, "#ffffff");
      T.forEach((t, j) => [...t.slice(1)].forEach((v, i) => { const x = 16 + i * 5, y = 7 + j * 10; if (t[0] === "a" && v !== "0") { p.r(x, y, 4, 4, "#1b0f0c"); if (v === "2") p.r(x + 1, y + 1, 2, 2, "#ec4a2b"); } else p.r(x + 1, y + 1, 2, 2, "#ffb9a3", true); }));
      p.down("PENTEST-HARNESS", 2, 12, "#ffffff");
    } },
  { id: "caipora", name: "CAIPORA", title: "Red Teaming de LLMs, Agentes e Servidores MCP com Foco no Brasil", pages: 12, words: 4092, repo: "caipora", color: "#17402f",
    from: "57 vazamentos de dados, 57 bichos no mato. Os 43 de olho aberto foram vistos na primeira versão; os 14 de olho fechado escaparam.",
    draw(p) {
      p.r(0, 0, p.w, p.h, "#17402f"); const rand = rnd(5);
      for (let i = 0; i < 230; i++) { const x = rand() * p.w, y = rand() * p.h, l = 3 + rand() * 7, c = rand() < .5 ? "#1f5a40" : "#0f2d22"; for (let k = 0; k < l; k++) p.r(x + k * .6, y - k, 1, 2, c); }
      p.r(4, 7, 22, p.h - 14, "#ee5a24"); p.down("CAIPORA", 5, 21, "#fff1d8", { s: 2 });
      const shut = new Set([3, 8, 12, 17, 20, 25, 29, 33, 36, 41, 44, 48, 52, 55]);
      for (let i = 0; i < 57; i++) { const x = 29 + (i % 3) * 10 + Math.round(rand() * 2), y = 6 + Math.floor(i / 3) * 7 + Math.round(rand() * 2); p.r(x - 1, y - 1, 8, 4, "#0a1f17"); if (shut.has(i)) { p.r(x, y + 1, 2, 1, "#5f8a72"); p.r(x + 4, y + 1, 2, 1, "#5f8a72"); } else { p.r(x, y, 2, 2, "#ffe14a", true); p.r(x + 4, y, 2, 2, "#ffe14a", true); } }
    } },
  { id: "cold-case", name: "COLD CASE", title: "A Noir Band and the City It Plays, on a Small Synthesizer", pages: 5, words: 3672, repo: "cold-case-fm1", color: "#121212",
    from: "Dez minutos e meio de noite sem ninguém tocar no aparelho: o uso de CPU, segundo a segundo, vira chuva.",
    draw(p) {
      p.r(0, 0, p.w, p.h, "#121212"); const n = p.h - 6;
      for (let j = 0; j < n; j++) { const s = D.cpu.slice(Math.floor(j / n * D.cpu.length), Math.floor((j + 1) / n * D.cpu.length)).map((y) => (104 - y) / 92.2 * 100); const a = Math.min(...s), b = Math.max(...s), X = (v) => 14 + Math.max(0, Math.min(14, Math.round((v - 28) / 22 * 14))); p.r(X(a), 3 + j, X(b) - X(a) + 1, 1, "#efe9da", true); }
      p.down("COLD CASE", 2, 8, "#efe9da", { glow: true }); p.r(2, 84, 10, 1, "#d81e2c", true); p.r(2, 86, 10, 1, "#d81e2c", true);
    } },
  { id: "synth-firmware", name: "SYNTH-FIRMWARE", title: "A Firmware Method Packaged for a Coding Agent, and a Test of Its Rules", pages: 5, words: 3945, repo: "synth-firmware", color: "#e4e3dc",
    from: "24 funções, 24 pinos. O compilador real recusa as 12 vermelhas e aceita as 12 verdes.",
    draw: null },
];
// the 12 refused, in the figure's own order: F1 F2 F3 F6, D5 to D9, R1 to R3
const REFUSED = new Set([0, 1, 2, 5, 12, 13, 14, 15, 16, 18, 19, 20]);
PAPERS[7].draw = (p) => {
  p.r(0, 0, p.w, p.h, "#e4e3dc"); p.down("SYNTH-FIRMWARE", 2, 14, "#1f6b4a");
  p.r(17, 14, 9, 118, "#23252a"); p.r(20, 14, 3, 2, "#e4e3dc");
  for (let i = 0; i < 24; i++) { const l = i < 12, y = 20 + (l ? i : 23 - i) * 9; p.r(l ? 14 : 26, y, 3, 5, REFUSED.has(i) ? "#e0301e" : "#27a567", REFUSED.has(i)); }
};
export const spine = (b, dark) => { const p = new Pen(W(b.pages), H(b.words) + (b.top || 0), dark); b.draw(p); if (b.top) { const q = new Pen(p.w, p.h - b.top, dark); q.x.drawImage(p.c, 0, -b.top); q.round(); p.x.drawImage(q.c, 0, b.top); } else p.round(); return p.c; };

// Direction two: the same eight as things
export const THINGS = [
  ["ACID ENGINEER, um sintetizador com cara", 56, 48, (p) => {
    p.r(0, 6, 56, 40, "#c9ccd1"); p.r(0, 6, 56, 2, "#eef0f2"); p.r(0, 44, 56, 2, "#8d9199"); p.r(54, 6, 2, 40, "#8d9199"); p.r(3, 46, 6, 2, "#22242a"); p.r(47, 46, 6, 2, "#22242a");
    p.r(4, 10, 25, 24, "#1b1c22"); smiley(p, 16, 22, 10, true);
    for (let i = 0; i < 6; i++) { const x = 35 + (i % 3) * 7, y = 14 + (i / 3 | 0) * 9; p.disc(x, y, 2, "#2b2d34"); p.r(x, y - 2, 1, 2, "#ff7a00", true); }
    for (let i = 0; i < 12; i++) p.r(4 + i * 4, 37, 3, 5, [1, 3, 6, 8, 10].includes(i) ? "#2b2d34" : "#ffffff");
    p.r(33, 28, 18, 5, "#1b1c22"); mouth(p, 34, 29, 16, 3, "#ff2f92", true);
  }],
  ["GERMINATE, um monitor de 1982", 60, 62, (p) => {
    p.r(2, 0, 56, 50, "#d8cbb0"); p.r(0, 2, 60, 46, "#d8cbb0"); p.r(2, 0, 56, 1, "#f1e8d3"); p.r(2, 48, 56, 2, "#a5977b"); p.r(12, 50, 36, 4, "#a5977b"); p.r(6, 54, 48, 8, "#c4b698"); p.r(6, 60, 48, 2, "#8f8268");
    p.r(5, 5, 50, 38, "#2a2620"); p.r(7, 7, 46, 34, "#9a43ec", true); p.r(12, 11, 36, 26, "#2f45e0", true);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { const X = 13 + x * 9, Y = 12 + y * 8; ["..#..#..", ".#.##.#.", "..####..", ".##..##.", "..#..#.."].forEach((r, j) => [...r].forEach((c, i) => c === "#" && p.r(X + i, Y + j, 1, 1, "#aeb8ff", true))); }
    p.r(48, 45, 3, 2, "#e0301e", true);
  }],
  ["LAGERSTÄTTE, uma placa de rocha", 42, 100, (p) => {
    strata(p, 0, 4, 42, 96, 1.6);
    const edge = [9, 7, 6, 4, 4, 3, 2, 2, 1, 1]; p.x.clearRect(0, 0, 42, 4);
    for (let y = 0; y < 100; y++) { const a = Math.max(0, (edge[y] ?? 0) + Math.round(Math.sin(y / 7) + Math.sin(y / 3))), b = Math.max(0, (edge[y] ?? 0) * 1.4 + Math.round(Math.cos(y / 8) * 1.4)); p.x.clearRect(0, y, a, 1); p.x.clearRect(42 - Math.round(b), y, Math.round(b), 1); }
    for (let t = 0; t < 17; t += .04) { const r = .7 + t * .72; p.r(21 + Math.cos(t) * r, 46 + Math.sin(t) * r, 2, 2, "#fff3d6"); }
    for (let t = 11; t < 17; t += .42) { const r = t * .72; p.line(21 + Math.cos(t) * (r - 3), 46 + Math.sin(t) * (r - 3), 21 + Math.cos(t) * r, 46 + Math.sin(t) * r, "#7c5b32"); }
  }],
  ["EXPOSURE CANARY, uma gaiola", 42, 84, (p) => {
    const B = "#3f5a6b"; p.r(20, 0, 2, 6, B); p.r(18, 0, 6, 1, B);
    for (const a of [0, .33, .66, 1]) for (let t = -1; t <= 1; t += 2) for (let y = 0; y <= 20; y++) p.r(20.5 + t * a * 20 * Math.sqrt(1 - ((20 - y) / 20) ** 2), 5 + y, 1, 1, B);
    for (const a of [0, .33, .66, 1]) for (const t of [-1, 1]) p.r(20.5 + t * a * 20, 25, 1, 52, B);
    p.r(0, 25, 42, 1, B); p.r(0, 52, 42, 1, B); p.r(0, 76, 42, 8, "#8ed3ef"); p.r(0, 82, 42, 2, "#5a9fbb"); p.r(4, 50, 34, 2, "#b07a3a"); bird(p, 14, 38);
  }],
  ["PENTEST-HARNESS, um cofre", 54, 58, (p) => {
    p.r(0, 0, 54, 54, "#ec4a2b"); p.r(0, 0, 54, 2, "#ff8d70"); p.r(52, 0, 2, 54, "#a42a14"); p.r(0, 52, 54, 2, "#a42a14"); p.r(4, 54, 8, 4, "#22140f"); p.r(42, 54, 8, 4, "#22140f");
    p.r(5, 6, 43, 41, "#a42a14"); p.r(6, 7, 41, 39, "#f0603f"); p.r(4, 12, 3, 8, "#ffd9cc"); p.r(4, 33, 3, 8, "#ffd9cc");
    p.disc(23, 26, 10, "#22140f"); p.disc(23, 26, 7, "#e9e4dc"); for (let i = 0; i < 12; i++) p.r(23 + Math.cos(i * .5236) * 8.7, 26 + Math.sin(i * .5236) * 8.7, 1, 1, "#ffffff"); p.disc(23, 26, 2, "#22140f"); p.line(23, 26, 27, 21, "#22140f");
    p.r(38, 20, 3, 13, "#e9e4dc"); p.r(38, 25, 7, 3, "#e9e4dc"); p.r(39, 10, 4, 3, "#39e08a", true);
  }],
  ["CAIPORA, um caititu de barro, a montaria dela na lenda", 66, 50, (p) => {
    const G = "#2c6b4c", L = "#3f8a64", S = "#17402f", rand = rnd(3);
    for (let i = 0; i < 46; i++) { const x = 14 + i * .95, t = 5 + rand() * 9, c = ["#d8330f", "#ff6a1f", "#ffb02e"][i % 3]; for (let k = 0; k < t; k++) p.r(x + k * .5, 17 - k + Math.abs(i - 20) * .1, 2, 2, c); }
    for (let y = 0; y < 24; y++) { const e = Math.round(26 * Math.sqrt(1 - ((y - 12) / 12.5) ** 2)); p.r(38 - e, 14 + y, e * 2, 1, y < 3 ? L : y > 19 ? S : G); }
    for (let y = 0; y < 16; y++) p.r(3 + Math.max(0, 6 - y) * 1.4, 18 + y, 18, 1, y < 2 ? L : y > 13 ? S : G);
    p.r(0, 26, 6, 7, L); p.r(1, 28, 1, 2, S); p.r(3, 28, 1, 2, S); p.r(17, 11, 5, 8, S); p.r(18, 12, 2, 5, L); p.r(11, 22, 3, 3, "#ffe14a", true); p.r(12, 23, 1, 1, "#15130f"); p.r(5, 32, 2, 3, "#fff1d8");
    for (const x of [18, 26, 46, 54]) { p.r(x, 34, 6, 14, x % 4 ? G : S); p.r(x, 47, 6, 3, "#0f2d22"); }
    for (let i = 0; i < 7; i++) { p.r(30 + i * 4, 24, 2, 2, "#ee5a24"); p.r(32 + i * 4, 27, 2, 2, "#fff1d8"); } p.r(63, 20, 2, 7, S);
  }],
  ["COLD CASE, uma caixa de arquivo com um chapéu em cima", 58, 66, (p) => {
    p.r(10, 14, 38, 4, "#2a2a2d"); p.r(17, 3, 24, 11, "#2a2a2d"); p.r(19, 1, 8, 3, "#2a2a2d"); p.r(31, 1, 8, 3, "#2a2a2d"); p.r(17, 11, 24, 3, "#d81e2c"); p.r(18, 3, 1, 8, "#55555c");
    p.r(0, 18, 58, 11, "#b98f5a"); p.r(0, 18, 58, 1, "#dcb883"); p.r(2, 29, 54, 37, "#a57c49"); p.r(2, 29, 54, 2, "#7d5b31"); p.r(54, 31, 2, 35, "#7d5b31");
    p.r(11, 36, 36, 24, "#efe6cf"); p.text("CASE", 15, 38, "#17130e"); p.text("1955", 15, 49, "#d81e2c");
  }],
  ["SYNTH-FIRMWARE, um chip de 24 pinos", 34, 118, (p) => {
    p.r(5, 0, 24, 118, "#23252a"); p.r(5, 0, 2, 118, "#3d4048"); p.r(27, 0, 2, 118, "#121317"); p.r(13, 0, 8, 3, "#0c0d10"); p.down("SYNTH-FM1", 12, 22, "#c9ccd1");
    for (let i = 0; i < 24; i++) { const l = i < 12, y = 6 + (l ? i : 23 - i) * 9; p.r(l ? 0 : 29, y, 5, 5, "#c2c5cb"); p.r(l ? 8 : 24, y + 1, 2, 2, REFUSED.has(i) ? "#ff4a36" : "#39c97f", true); }
  }],
].map(([label, w, h, draw]) => ({ label, make: (dark) => { const p = new Pen(w, h, dark); draw(p); return p.c; } }));

// Direction three: one bindery for all, the cloth says the subject
const CLOTH = { som: ["#24497a", "ML74"], seg: ["#7a2230", "QA76"], sim: ["#2f5a3c", "QE84"] };
const SUBJECT = ["som", "som", "sim", "seg", "seg", "seg", "som", "som"], CUT = [".A25", ".G47", ".L34", ".E97", ".P46", ".C35", ".C65", ".S96"];
export const BOUND = PAPERS.map((b, i) => ({ label: b.name, k: SUBJECT[i], i })).sort((a, b) => Object.keys(CLOTH).indexOf(a.k) - Object.keys(CLOTH).indexOf(b.k)).map(({ label, k, i }) => ({ label, make: (dark) => {
  const p = new Pen(W(PAPERS[i].pages), 158, dark), [c, call] = CLOTH[k], g = "#e6bd6a", m = p.w >> 1;
  p.r(0, 0, p.w, p.h, c); const rand = rnd(i + 2);
  for (let n = 0; n < p.w * 24; n++) p.veil(Math.floor(rand() * p.w), Math.floor(rand() * 158), 1, 1, n % 2 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.12)");
  for (const y of [5, 7, 128, 154]) p.r(2, y, p.w - 5, 1, g);
  const adv = label.length > 14 ? 7 : 8; p.down(label, m - 6, 8 + Math.round((120 - label.length * adv) / 2), g, { adv });
  p.r(m - 15, 130, 30, 23, "#f6f2e6"); p.text(call, m - 14, 131, "#17130e"); p.text(CUT[i], m - 14, 142, "#17130e"); p.round(); return p.c;
} }));

export function lamp(dark) {
  const p = new Pen(44, 96, dark), M = "#d8351f", S = "#8f1f10";
  p.r(12, 91, 28, 5, M); p.r(12, 95, 28, 1, S); p.line(27, 90, 36, 52, "#3a3d44"); p.line(28, 90, 37, 52, "#3a3d44"); p.line(36, 52, 18, 22, "#3a3d44"); p.line(37, 52, 19, 22, "#3a3d44"); p.disc(36, 52, 2, M);
  for (let i = 0; i < 16; i++) p.r(14 - i * .7, 12 + i, 10 + i * 1.1, 1, i < 14 ? M : S); p.r(14, 8, 8, 4, S);
  if (!dark) p.r(5, 28, 22, 2, "#fff3b0", true);
  return p.c;
}
