// The bindings: leather, gold, and on each spine what its paper measured.
import D from "./data.js";
import { Pen, rnd } from "./pen.js";
import { band, sprite } from "./paint.js";

export const GOLD = "#e2b65c", PALE = "#ffe9ad", DULL = "#94692c", FIRE = "#ff7a3c";

// width from the pages, height from the words
const W = (pages) => Math.min(84, 16 + pages * 4), H = (words) => 170 + Math.max(0, Math.min(32, Math.round((words - 3441) / 1318 * 32)));

// ---- binding
export function leather(p, c, seed) {
  p.r(0, 0, p.w, p.h, c); const rand = rnd(seed);
  for (let i = 0; i < p.w * p.h / 9; i++) p.veil(Math.floor(rand() * p.w), Math.floor(rand() * p.h), 1 + (i % 3 === 0), 1, i % 2 ? "rgba(255,225,180,.055)" : "rgba(0,0,0,.16)");
  for (let i = 0; i < 9; i++) p.veil(rand() < .5 ? 1 : p.w - 3, Math.floor(rand() * p.h), 1, 2 + rand() * 5, "rgba(255,215,160,.16)");   // rubbed joints
}
export function curve(p) {   // a rounded back
  const n = p.w;
  for (let x = 0; x < n; x++) { const t = (x + .5) / n * 2 - 1, d = Math.abs(t + .18); const a = Math.round(Math.max(0, d - .42) ** 1.5 * 13) / 10; if (a) p.veil(x, 0, 1, p.h, `rgba(8,3,2,${Math.min(.78, a)})`); }
  p.veil(Math.round(n * .3), 0, 2, p.h, "rgba(255,232,190,.07)"); p.veil(0, 0, n, 1, "rgba(255,230,190,.2)"); p.veil(0, p.h - 2, n, 2, "rgba(0,0,0,.4)");
}
export function rib(p, y) { p.veil(0, y, p.w, 1, "rgba(255,226,180,.26)"); p.veil(0, y + 1, p.w, 2, "rgba(255,226,180,.1)"); p.veil(0, y + 3, p.w, 1, "rgba(0,0,0,.5)"); p.veil(0, y + 4, p.w, 1, "rgba(0,0,0,.22)"); }
function rule(p, y) { p.r(2, y, p.w - 4, 1, GOLD); }
export function flower(p, y) { const m = p.w >> 1; for (const [x, dy] of [[0, -2], [0, 2], [-2, 0], [2, 0], [0, 0]]) p.r(m + x, y + dy, 1, 1, PALE); for (const s of [-1, 1]) { p.r(s < 0 ? m - 7 : m + 5, y, 3, 1, GOLD); p.r(m + s, y - 1, 1, 1, GOLD); p.r(m + s, y + 1, 1, 1, GOLD); } }
function bind(p, c, seed, draw) {
  leather(p, c, seed); p.veil(0, 17, p.w, p.h - 34, "rgba(6,2,4,.16)"); draw(20, p.h - 20);
  const C = { "#": GOLD, o: PALE, "-": DULL }, [tile, art, map] = HEAD[p.id] ?? ["weave"];
  for (const y of [0, p.h - 16]) { p.veil(0, y, p.w, 16, "rgba(6,2,4,.42)"); rule(p, y + (y ? 1 : 14)); rule(p, y + (y ? 14 : 1)); }
  for (const y of [4, p.h - 12]) band(p, 2, y, p.w - 4, tile, C, y > 9 ? 2 : 0);
  if (art) for (const y of [2, p.h - 14]) { const w = art[0].length, x = (p.w - w) >> 1; p.r(x - 2, y - 1, w + 4, 14, "#0b0706"); p.r(x - 3, y - 1, 1, 14, GOLD); p.r(x + w + 2, y - 1, 1, 14, GOLD); sprite(p, art, map, x, y + ((12 - art.length) >> 1)); }
  rib(p, 16); rib(p, p.h - 21); curve(p); p.veil(0, 0, 1, p.h, "rgba(0,0,0,.55)"); p.veil(p.w - 1, 0, 1, p.h, "rgba(0,0,0,.55)");
}
const curveOf = (n, h) => { const f = D.filter, lo = Math.min(...f), hi = Math.max(...f); return Array.from({ length: n }, (_, i) => Math.round((f[Math.round(i / (n - 1) * (f.length - 1))] - lo) / (hi - lo) * h)); };
export function mouth(p, x, y, w, h, c) { let v0; curveOf(w, h).forEach((v, i) => { const a = Math.min(v0 ?? v, v); p.r(x + i, y + a, 1, Math.abs(v - (v0 ?? v)) + 1, c); v0 = v; }); }
export function ring(p, cx, cy, r, c) { for (let a = 0; a < 6.3; a += .5 / r) p.r(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1, c); }

// the measured ridges, the far ones first, each hiding what lies behind it; at(t 0..1 along, up 0..1, layer) gives the pixel
export function ridges(p, count, every, at, n, ground, flat = true) {
  const lift = (r, i) => { const f = i * (r.length - 1), k = Math.floor(f), v = r[k] + ((r[k + 1] ?? r[k]) - r[k]) * (f - k); return Math.max(0, r[0] - v) / 70; };
  for (let z = Math.min(count, Math.ceil(D.ridges.length / every)) - 1; z >= 0; z--) { const r = D.ridges[z * every], soil = typeof ground === "function" ? ground(z) : ground; let last; for (let i = 0; i < n; i++) { const t = i / (n - 1), [x, y] = at(t, lift(r, t), z), [bx, by] = at(t, 0, z), v = flat ? x : y; flat ? p.r(x, y, bx - x + 2, 1, soil) : p.r(x, y, 1, by - y + 2, soil); const from = Math.min(last ?? v, v), len = Math.abs((last ?? v) - v) + 1; flat ? p.r(from, y, len, 1, z ? GOLD : PALE) : p.r(x, from, 1, len, z ? GOLD : PALE); last = v; } }
}

// a wall per client, a hole where a request got out, and the request on its way through
export function walls(p, x, y, step, h, w, c) {
  const n = D.walls[0].length, g = h / n, gap = Math.round(g * .4);
  D.walls.forEach((holes, j) => { const left = x + j * step; p.r(left, y, w, h, c); [...holes].forEach((v, i) => { if (v === "0") return; const t = Math.round(y + i * g + (g - gap) / 2); p.r(left, t, w, gap, skin("scopehound")); const m = t + (gap >> 1); w > 2 ? p.r(left - 5, m - 1, w + 10, 2, FIRE) : p.r(left, m, w, 1, FIRE); }); });
}

// a door per place that must stay out of reach: 0 held, 1 opened when an enemy hit helped, 2 opened by movement alone
export function door(p, x, y, w, h, v) {
  const c = [GOLD, PALE, FIRE][v], bg = skin("hound-exe"), top = w > 5 ? 1 : 0;
  p.r(x + top, y, w - top * 2, 1, c); p.r(x, y + top, w, h - top, c);
  if (v) p.r(x + 1, y + 1 + top, w - 2, h - 1 - top, "#160709"); else if (w > 5) { p.r(x + 2, y + 3, w - 4, 1, bg); p.r(x + 2, y + (h >> 1) + 2, w - 4, 1, bg); p.r(x + w - 3, y + (h >> 1), 1, 1, bg); }
}

// a ledger open at the middle: a row per kind of planted error, caught before on the left and after the repair on the right
export function ledger(p, m, y, step, half, h) {
  D.caught.forEach((pair, i) => pair.forEach((v, side) => { const w = Math.round(v / 100 * half), t = Math.round(y + i * step), at = side ? m + 1 : m - 1; if (!v) p.r(side ? at : at - 1, t, 2, h, FIRE); else p.r(side ? at : at - w, t, w, h, side ? GOLD : PALE); }));
}

// the head of each spine: the border of its cover, and the cover's picture as a stamp
const K = { y: "#ffd633", o: "#e8a916", b: "#0b0706", g: "#3c9147", l: "#8fd05a", w: "#fff8e0", s: "#a9b3bd", d: "#55606c", r: "#e23a28", f: FIRE, u: "#2a86d8", n: "#8a4c22", t: "#c87f3c", p: "#d8b884", v: "#8c8cb4", m: "#573744", c: "#3f8f78" };
const HEAD = {
  "acid-engineer": ["steps", ["...yyyyy...", ".yywyyyyyo.", ".ywyyyyyyo.", "yyybyyybyyo", "yyybyyybyyo", "yyyyyyyyyyo", "ybbbbyyyyyo", ".yyyybbyyo.", ".oyyyyybbo.", "..ooooooo.."], K],
  germinate: ["vine", [".....l.....", "....lgl..ll", "ll...g.llg.", "lgll.glgg..", ".ggglgg....", "...ggg.....", ".....g.....", ".....g.....", "nntnngnntnn", "tnnntnntnnt"], K],
  lagerstatte: ["bone", ["...wwwww...", "..wpwpwpw..", ".wpppppppw.", ".wpwwwwpppw", ".pwpnnpwppw", ".wpnwpnwppp", ".ppwnnpwpp.", "..wpwwwpp..", "...pwppn...", ".....nn...."], K],
  "exposure-canary": ["chain", ["...yyyy....", "..yyyyyy...", ".fybyyyy...", "ffyyyyyyy..", "..yyyoooyy.", "..yyyyoooyo", "...yyyyyyoo", "....yyyy..o", ".....n.n...", ".....n.n..."], K],
  "pentest-harness": ["teeth", ["s.ss.ss.ss.", "sssssssssd.", ".sdssssdd..", ".ssyssydd..", ".ssyssydd..", ".ssssssdd..", ".sssbbsdd..", ".ssbbbbdd..", ".ssbbbbdd..", "sssbbbbddd."], K],
  caipora: ["leaf", ["....f.f....", "..ffofof...", ".fofyfyfof.", "..nnnnnnn..", "nnnnnnnnnnn", "yntnnnnnnnn", "nntnnnnnnn.", "w.nnnnnnnn.", "..nn...nn..", "..bb...bb.."], K],
  "cold-case": ["deco", ["....sss....", "...sssss...", "...sssss...", "...rrrrr...", ".sssssssss.", "...pppp....", "...pbppf...", "..ddppdd...", ".dddwwddd..", ".ddddwddd.."], K],
  "synth-firmware": ["trace", [".r.g.r.g.r.", ".r.g.r.g.r.", "ddddddddddd", "dbbbbbbbbbd", "dblblbbblbd", "bblblblblbd", "dbbbbbbbbbd", "ddddddddddd", ".g.r.g.r.g.", ".g.r.g.r.g."], K],
  "prompt-ptbr": ["quill", ["...rrrr....", "..rwwrrr...", ".dwbwrrr...", ".dwwwrrrr..", "..d.rryyu..", "....rryuuu.", "....rrruuu.", ".....rrruu.", "nnnnnnnnnnn", "......f.uu."], K],
  "spectral-relief": ["wave", ["....yyyy...", "...yyyyyy..", "...yywwyy..", "...oowwoo..", "....vwwv...", "...vvwvvv..", ".vvvwwvvvv.", "vvdvwvvdvvv", "vddddvddddv", "ddddddddddd"], K],
  scopehound: ["paw", ["...ttt.....", "..ttttnn...", ".tbtttnnn..", "bttttttnn..", ".ttttttnn..", "...rrrrnn..", "...tyttt...", "...tttttt..", "...ttttttt.", "...tt.ttt.t"], K],
  "hound-exe": ["teeth", ["m.........m", "mm.......mm", "mmmmmmmmmmm", "mmmmmmmmmmm", "mffmmmmmffm", "mmyfmmmfymm", ".mmmbbbmmm.", ".mmmmbmmmm.", "..wrwrwrw..", "...mmmmm..."], K],
  "paper-kit": ["weave", [".........ww", ".......wws.", "......wss..", ".....ws....", ".wwwwswwww.", "wpppwnpppww", "wwwwwnwwwww", "wpppwnppppw", "wwwwwnwwwww", "rrrrrrrrrrr"], K],
  "mcp-method": ["orbit", ["...vvvvv...", "..vw...vv..", "..v.....v..", "..v.....v..", ".yyyyyyyyy.", ".ywyyyyyyo.", ".yyybbyyyo.", ".yyybbyyyo.", ".yyyybyyyo.", ".ooooooooo."], K],
  "hardened-mcp": ["twigs", ["....www....", "..w..w..w..", ".wws.w.sww.", "...wsws....", "w...www...w", "wwwwwuwwwww", "w...www...w", "....sws....", ".wws.w.sww.", "..w..w..w..", "....www...."], K],
};

const SKIN = {
  "acid-engineer": ["#7d5514", (p, a, b) => {
    const m = p.w >> 1; ring(p, m, a + 14, 13, PALE); p.r(m - 6, a + 7, 2, 5, PALE); p.r(m + 5, a + 7, 2, 5, PALE); mouth(p, m - 8, a + 17, 17, 6, PALE);
    p.down("ACID", 17, a + 36, GOLD, { s: 2, adv: 7 }); p.down("ENGINEER", 6, a + 36, GOLD, { adv: 7 });
    for (let y = a + 98; y + 9 < b; y += 6) mouth(p, 5, y, p.w - 10, 8, (y - a) % 12 === 2 ? GOLD : DULL);
  }],
  germinate: ["#20254f", (p, a, b) => {
    const y0 = a + Math.floor((b - a - 126) / 2); D.prg.forEach((v, i) => { for (let k = 0; k < 8; k++) if (v >> (7 - k) & 1) p.r(17 + (i % 2) * 8 + k, y0 + (i >> 1), 1, 1, GOLD); });
    p.down("GERMINATE", 4, a + 28, PALE);
  }],
  lagerstatte: ["#5b3a20", (p, a, b) => {
    const n = 500, h = b - a, rand = rnd(9), C = { d: "#8a5f35", w: "#4a2f1b", f: "#5d5a48", a: FIRE };
    for (let j = 0; j < h; j++) { const s = Math.floor(j / h * n), e = Math.floor((j + 1) / h * n), cut = D.layers.slice(s, e), t = cut.includes("a") ? "a" : [..."fdw"].sort((q, r) => cut.split(r).length - cut.split(q).length)[0]; p.r(0, b - 1 - j, p.w, 1, C[t]); const f = D.fossils.slice(s, e).reduce((q, v) => q + v, 0); for (let i = 0; i < Math.floor(f / 5); i++) p.r(3 + Math.floor(rand() * (p.w - 7)), b - 1 - j, 2, 1, PALE); }
    const y = a + 16; p.r(12, y, 20, 98, "#2a1510"); for (const q of [y + 1, y + 96]) p.r(14, q, 16, 1, GOLD); for (const q of [13, 30]) p.r(q, y + 2, 1, 94, GOLD); p.down("LAGERSTÄTTE", 17, y + 6, PALE);
  }],
  "exposure-canary": ["#1d4650", (p, a, b) => {
    const rows = [["MLHH", 6], ["LMHH", 6], ["HLHM", 3], ["HLMH", 3], ["LHHM", 3], ["LHMH", 3]].flatMap(([r, n]) => Array(n).fill(r));
    rows.forEach((r, j) => [...r].forEach((k, i) => { const x = 17 + i * 4, y = a + 3 + j * 5 + Math.floor(j / 6) * 2; if (k === "H") p.r(x, y, 3, 4, GOLD); else if (k === "M") { p.r(x, y, 3, 4, DULL); } else p.r(x + 1, y + 1, 1, 2, DULL); }));
    p.down("EXPOSURE CANARY", 4, a + 10, PALE, { adv: 7 });
  }],
  "pentest-harness": ["#6b1d1a", (p, a, b) => {
    const T = ["d111", "d111", "d111", "a111", "a111", "a000", "a110", "a021", "a100", "a001", "d000", "a000", "a000"], g = Math.floor((b - a - 4) / 13);
    for (let y = a + 2; y < b - 2; y += 4) p.r(17, y, 1, 2, DULL);
    T.forEach((t, j) => [...t.slice(1)].forEach((v, i) => { const x = 19 + i * 5, y = a + 4 + j * g; if (t[0] === "a" && v !== "0") { p.r(x, y, 4, 4, PALE); if (v === "2") p.r(x + 1, y + 1, 2, 2, "#6b1d1a"); } else p.r(x + 1, y + 1, 2, 2, DULL); }));
    p.down("PENTEST-HARNESS", 4, a + 10, GOLD, { adv: 7 });
  }],
  caipora: ["#17352a", (p, a, b) => {
    const rand = rnd(5); for (let i = 0; i < 200; i++) { const x = 28 + rand() * (p.w - 32), y = a + 8 + rand() * (b - a - 9), l = 3 + rand() * 6; for (let k = 0; k < l; k++) p.r(x + k * .5, y - k, 1, 2, i % 2 ? "#21493a" : "#0f251d"); }
    p.r(5, a, 22, b - a, "#6b2214"); for (const x of [6, 25]) p.r(x, a + 1, 1, b - a - 2, GOLD); for (const y of [a + 1, b - 2]) p.r(6, y, 20, 1, GOLD); p.down("CAIPORA", 6, a + Math.round((b - a - 98) / 2), PALE, { s: 2 });
    const shut = new Set([3, 8, 12, 17, 20, 25, 29, 33, 36, 41, 44, 48, 52, 55]);
    for (let i = 0; i < 57; i++) { const x = 31 + (i % 3) * 10 + Math.round(rand()), y = a + 3 + Math.floor(i / 3) * 7 + Math.round(rand() * 2); p.r(x - 1, y - 1, 8, 4, "#0a1a14"); for (const e of [0, 4]) shut.has(i) ? p.r(x + e, y + 1, 2, 1, DULL) : p.r(x + e, y, 2, 2, PALE); }
  }],
  "cold-case": ["#1a1516", (p, a, b) => {
    const n = b - a; for (let j = 0; j < n; j++) { const s = D.cpu.slice(Math.floor(j / n * D.cpu.length), Math.floor((j + 1) / n * D.cpu.length)).map((y) => (104 - y) / 92.2 * 100), X = (v) => 17 + Math.max(0, Math.min(14, Math.round((v - 28) / 22 * 14))), x = X(Math.min(...s)); p.r(x, a + j, X(Math.max(...s)) - x + 1, 1, GOLD); }
    p.down("COLD CASE", 4, a + 24, PALE); p.r(4, a + 102, 10, 1, FIRE); p.r(4, a + 104, 10, 1, FIRE);
  }],
  "synth-firmware": ["#a08a5e", (p, a, b) => {
    const R = new Set([0, 1, 2, 5, 12, 13, 14, 15, 16, 18, 19, 20]), y0 = a + Math.round((b - a - 116) / 2); p.r(19, y0, 9, 116, "#2a1a12"); p.r(22, y0, 3, 2, "#a08a5e");
    for (let i = 0; i < 24; i++) { const l = i < 12, y = y0 + 5 + (l ? i : 23 - i) * 9; p.r(l ? 16 : 28, y, 3, 5, R.has(i) ? "#8f1f12" : "#3a5a35"); }
    p.down("SYNTH-FIRMWARE", 4, a + 10, "#2a1a12");
  }],
  "prompt-ptbr": ["#46203f", (p, a, b) => {   // each row a word, then its short form; a gap is a cut between tokens
    const g = Math.floor((b - a - 4) / 20); p.r(17, a + 2, 1, b - a - 4, DULL);
    D.pairs.forEach(([full, short], j) => { const y = a + 4 + j * g, bar = (cuts, x, c, u) => { for (const n of cuts) { p.r(x, y, n * u, 3, c); x += n * u + 1; } }; bar(full, 20, DULL, 1); bar(short, p.w - 16, PALE, 3); });
    p.down("PROMPT PT-BR", 4, a + 16, GOLD);
  }],
  "spectral-relief": ["#33434f", (p, a, b) => { ridges(p, 4, 6, (t, up, z) => [p.w - 5 - Math.round(z * 2.5) - Math.round(up * 9), a + 1 + t * (b - a - 3)], b - a - 2, "#33434f"); p.down("SPECTRAL RELIEF", 3, a + 5, PALE); }],
  scopehound: ["#454a22", (p, a, b) => { walls(p, 17, a + 3, 3, b - a - 6, 2, GOLD); p.down("SCOPEHOUND", 4, a + 25, PALE); }],
  "paper-kit": ["#8c4a26", (p, a, b) => { const g = (b - a - 6) / 14; ledger(p, 23, a + 4, g, 5, Math.max(2, Math.floor(g) - 4)); p.down("PAPER-KIT", 4, a + Math.round((b - a - 71) / 2), PALE); }],
  "hound-exe": ["#7b3346", (p, a, b) => { const n = D.doors.length, g = (b - a - 4) / n; [...D.doors].forEach((v, i) => door(p, 18, Math.round(a + 2 + i * g), 5, Math.floor(g) - 1, +v)); p.down("HOUND.EXE", 4, a + Math.round((b - a - 71) / 2), PALE); }],
  "mcp-method": ["#2a2250", (p, a, b) => {
    const G = [[1, 1, 0], [1, 1, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0]], t = a + Math.round((b - a - 40) / 2);
    G.forEach((row, r) => row.forEach((v, c) => { const x = 16 + c * 4, y = t + r * 5; if (v) p.r(x, y, 3, 3, GOLD); else p.r(x + 1, y + 1, 1, 1, DULL); }));
    p.down("MCP METHOD", 4, a + Math.round((b - a - 82) / 2), PALE);
  }],
  "hardened-mcp": ["#2b3a4a", (p, a, b) => {   // two time-ordered ids: gold is the 18 shared high bits, dull the 43 that differ
    const x = 17, w = 13, shared = Math.max(2, Math.round(w * 18 / 61)), t = a + Math.round((b - a - 15) / 2);
    for (const dy of [0, 8]) { const y = t + dy; p.r(x, y, shared, 5, GOLD); p.r(x + shared, y, w - shared, 5, DULL); p.r(x, y, shared, 1, PALE); }
    p.down("HARDENED MCP", 4, a + Math.round((b - a - 98) / 2), PALE);
  }],
};
// a paper without its own tooling yet still gets a proper binding
const PLAIN = ["#3a2418", (p, a, b) => { const m = p.w >> 1; p.down(p.name.slice(0, Math.floor((b - a - 12) / 8)), m - 5, a + 8, GOLD); }];
export const skin = (id) => (SKIN[id] ?? PLAIN)[0];
export function spine(b, i) { const p = new Pen(W(b.pages), H(b.words)); p.name = b.name; p.id = b.id; bind(p, skin(b.id), i + 3, (a, z) => (SKIN[b.id] ?? PLAIN)[1](p, a, z)); return p.c; }
