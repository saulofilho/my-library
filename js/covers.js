// The front boards, the marbled endpapers and the reading desk.
import D from "./data.js";
import { Pen, rnd, bird } from "./pen.js";
import { leather, skin, mouth, ring, ridges, walls, door, ledger, GOLD, PALE, DULL, FIRE } from "./bindings.js";
import { wood } from "./bookcase.js";
import { relight } from "./light.js";

const wide = (ch) => ch === "M" || ch === "W";
const steps = (t) => [...t].map((ch, i) => 7 + (wide(ch) || wide(t[i + 1]) ? 1 : 0));   // M and W fill their cell: give them air
const length = (t) => steps(t).reduce((a, b) => a + b, 0) - 1;
function centred(p, t, y, c, s) { let x = Math.round((p.w - length(t) * s) / 2); const st = steps(t); [...t].forEach((ch, i) => { p.text(ch, x, y, c, { s }); x += st[i] * s; }); }

const LINES = { "acid-engineer": ["ACID", "ENGINEER"], "exposure-canary": ["EXPOSURE", "CANARY"], "pentest-harness": ["PENTEST", "HARNESS"], "cold-case": ["COLD", "CASE"], "synth-firmware": ["SYNTH", "FIRMWARE"], "prompt-ptbr": ["PROMPT", "PT-BR"], "spectral-relief": ["SPECTRAL", "RELIEF"], scopehound: ["SCOPE", "HOUND"], "hound-exe": ["HOUND", ".EXE"], "paper-kit": ["PAPER", "KIT"], "mcp-method": ["MCP", "METHOD"] };
const INK = { "synth-firmware": ["#2a1a12", "#5a4427"] };
const shut = new Set([3, 8, 12, 17, 20, 25, 29, 33, 36, 41, 44, 48, 52, 55]);
// each emblem is the spine's data again with room to breathe; (p, centre x, top, height it may use)
const EMBLEM = {
  "acid-engineer"(p, m, y, h) { const r = Math.min(40, h >> 1), c = y + (h >> 1); for (const d of [0, 1, 4]) ring(p, m, c, r - d, d === 4 ? DULL : PALE); p.r(m - 15, c - 19, 5, 13, PALE); p.r(m + 11, c - 19, 5, 13, PALE); for (const d of [0, 1]) mouth(p, m - 23, c + 5 + d, 47, 14, PALE); },
  germinate(p, m, y, h) { const x = m - 48, t = y + ((h - 84) >> 1); D.prg.forEach((b, i) => { for (let k = 0; k < 8; k++) if (b >> (7 - k) & 1) p.r(x + ((i % 6) * 8 + k) * 2, t + Math.floor(i / 6) * 2, 2, 2, GOLD); }); },
  lagerstatte(p, m, y, h) {
    const w = 104, x = m - 52, rand = rnd(9), C = { d: "#8a5f35", w: "#4a2f1b", f: "#6a6650", a: FIRE }, n = 500; p.r(x - 3, y, w + 6, h, "#2a1510");
    for (let j = 0; j < h - 6; j++) { const a = Math.floor(j / (h - 6) * n), b = Math.floor((j + 1) / (h - 6) * n), cut = D.layers.slice(a, b), t = cut.includes("a") ? "a" : [..."fdw"].sort((q, r) => cut.split(r).length - cut.split(q).length)[0]; p.r(x, y + h - 4 - j, w, 1, C[t]); const f = D.fossils.slice(a, b).reduce((s, v) => s + v, 0); for (let i = 0; i < f / 2.5; i++) p.r(x + rand() * (w - 2), y + h - 4 - j, 2, 1, PALE); }
    for (const [a, b, c, d] of [[x - 3, y, w + 6, 1], [x - 3, y + h - 1, w + 6, 1], [x - 3, y, 1, h], [x + w + 2, y, 1, h]]) p.r(a, b, c, d, GOLD);
  },
  "exposure-canary"(p, m, y, h) {
    const rows = [["MLHH", 6], ["LMHH", 6], ["HLHM", 3], ["HLMH", 3], ["LHHM", 3], ["LHMH", 3]].flatMap(([r, n]) => Array(n).fill(r)), x = m - 53, t = y + ((h - 68) >> 1) + 14; bird(p, m - 6, t - 13);
    rows.forEach((r, i) => [...r].forEach((k, j) => { const a = x + i * 4 + Math.floor(i / 6) * 4, b = t + j * 14; if (k === "L") p.r(a + 1, b + 5, 1, 2, DULL); else p.r(a, b, 3, 12, k === "H" ? GOLD : DULL); }));
  },
  "pentest-harness"(p, m, y, h) {
    const T = ["111", "111", "111", "a111", "a111", "a000", "a110", "a021", "a100", "a001", "000", "a000", "a000"], x = m - 52, t = y + ((h - 44) >> 1); for (let a = x - 2; a < x + 106; a += 5) for (const b of [t - 8, t + 48]) p.r(a, b, 3, 1, DULL);
    T.forEach((q, i) => [...q.replace("a", "")].forEach((v, j) => { const a = x + i * 8, b = t + 2 + j * 15; if (q[0] === "a" && v !== "0") { p.r(a, b, 7, 7, PALE); if (v === "2") p.r(a + 2, b + 2, 3, 3, skin("pentest-harness")); } else p.r(a + 2, b + 2, 3, 3, DULL); }));
  },
  caipora(p, m, y, h) {
    const rand = rnd(5), w = 112, x = m - 56; for (let i = 0; i < 420; i++) { const a = x + rand() * w, b = y + 6 + rand() * (h - 8), l = 3 + rand() * 7; for (let k = 0; k < l; k++) p.r(a + k * .5, b - k, 1, 2, i % 2 ? "#235040" : "#0e221a"); }
    for (let i = 0; i < 57; i++) { const a = x + 3 + (i % 8) * 14 + rand() * 4, b = y + 4 + Math.floor(i / 8) * (h - 8) / 8 + rand() * 3; p.r(a - 2, b - 2, 11, 6, "#0a1a14"); for (const e of [0, 5]) shut.has(i) ? p.r(a + e, b + 1, 2, 1, DULL) : p.r(a + e, b, 2, 2, PALE); }
  },
  "cold-case"(p, m, y, h) {
    const w = 108, x = m - 54, base = y + h - 8, use = D.cpu.map((v) => (104 - v) / 92.2 * 100), min = Math.min(...use), up = (v) => 4 + (v - min) / (Math.max(...use) - min) * (h - 26); for (let i = 0; i < w; i += 1) { const s = use.slice(Math.floor(i / w * use.length), Math.floor((i + 1) / w * use.length)), top = up(Math.max(...s)), low = up(Math.min(...s)); p.r(x + i, base - top, 1, Math.max(1, top - low), PALE); if (i % 2) p.r(x + i, base - low, 1, Math.max(0, low), DULL); }
    p.r(x, base + 2, w, 1, FIRE); p.r(x, base + 4, w, 1, FIRE);
  },
  "synth-firmware"(p, m, y, h) {
    const R = new Set([0, 1, 2, 5, 12, 13, 14, 15, 16, 18, 19, 20]), x = m - 55, t = y + ((h - 40) >> 1); p.r(x, t, 111, 40, "#2a1a12"); p.r(x, t + 15, 4, 10, skin("synth-firmware")); p.r(x + 8, t + 30, 3, 3, "#a08a5e");
    for (let i = 0; i < 24; i++) { const up = i >= 12, a = x + 3 + (up ? 23 - i : i) * 9; p.r(a, up ? t - 7 : t + 41, 6, 6, R.has(i) ? "#8f1f12" : "#3a5a35"); }
  },
  "prompt-ptbr"(p, m, y, h) {   // one token, one frame
    const tile = (t, x, w, top, c) => { for (const d of [0]) { p.r(x + d, top + d, w - d * 2, 1, d ? DULL : c); p.r(x + d, top + 23 - d, w - d * 2, 1, d ? DULL : c); p.r(x + d, top + d, 1, 24 - d * 2, d ? DULL : c); p.r(x + w - 1 - d, top + d, 1, 24 - d * 2, d ? DULL : c); } p.text(t, x + Math.round((w - (length(t) + 1) * 2) / 2) + 1, top + 2, c, { s: 2 }); };
    const t = y + ((h - 52) >> 1); tile("QUANDO", m - 48, 97, t, PALE); tile("Q", m - 32, 28, t + 28, FIRE); tile("D", m + 5, 28, t + 28, FIRE);
  },
  "spectral-relief"(p, m, y, h) { const n = 104, up = h * .5, step = (h - up - 6) / 10; ridges(p, 11, 2, (t, u, z) => [m - 52 + t * (n - 1), Math.round(y + h - 4 - z * step - u * up)], n, "#33434f", false); },
  scopehound(p, m, y, h) { walls(p, m - 41, y + 2, 26, h - 6, 4, GOLD); },
  "paper-kit"(p, m, y, h) { const g = (h - 4) / 14; ledger(p, m, y + 2, g, 44, Math.max(2, Math.floor(g) - 2)); },
  "hound-exe"(p, m, y, h) { const step = Math.floor(h / 3), rows = [9, 8, 8]; let i = 0; rows.forEach((n, r) => { for (let k = 0; k < n; k++) door(p, m - Math.floor((n * 11 - 3) / 2) + k * 11, y + 1 + r * step, 8, step - 4, +D.doors[i++]); }); },
  "mcp-method"(p, m, y, h) {
    const G = [[1, 1, 0], [1, 1, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0]], cols = 3, cw = 14, gap = 5;
    const ch = Math.max(5, Math.min(12, Math.floor((h - 12) / G.length) - gap)), gw = cols * cw + (cols - 1) * gap, gh = G.length * ch + (G.length - 1) * gap;
    const x = m - (gw >> 1), t = y + ((h - gh) >> 1), fx = x - 6, fy = t - 6, fw = gw + 12, fh = gh + 12;
    p.r(fx, fy, fw, 1, DULL); p.r(fx, fy + fh, fw, 1, DULL); p.r(fx, fy, 1, fh, DULL); p.r(fx + fw, fy, 1, fh + 1, DULL);
    G.forEach((row, r) => row.forEach((v, c) => { const a = x + c * (cw + gap), b = t + r * (ch + gap); if (v) { p.r(a, b, cw, ch, GOLD); p.r(a + 1, b + 1, cw - 2, 1, PALE); p.r(a + cw - 2, b + 1, 1, ch - 2, DULL); } else p.r(a + (cw >> 1) - 1, b + (ch >> 1) - 1, 2, 2, DULL); }));
  },
};
function corner(p, x, y, sx, sy, c) { for (const [a, b, w, h] of [[0, 0, 9, 1], [0, 0, 1, 9], [3, 3, 5, 1], [3, 3, 1, 5], [6, 6, 2, 2], [11, 0, 2, 1], [0, 11, 1, 2]]) p.r(sx > 0 ? x + a : x - a - w + 1, sy > 0 ? y + b : y - b - h + 1, w, h, c); }

export function cover(b, i, h) {
  const w = Math.round(h * .785), p = new Pen(w, h), [hi, lo] = INK[b.id] ?? [GOLD, DULL]; leather(p, skin(b.id), i + 40);
  p.veil(0, 0, 4, h, "rgba(0,0,0,.3)"); p.veil(5, 0, 2, h, "rgba(0,0,0,.34)"); p.veil(7, 0, 1, h, "rgba(255,230,190,.14)");   // the joint
  p.veil(0, 0, w, 1, "rgba(255,230,190,.25)"); p.veil(w - 1, 0, 1, h, "rgba(0,0,0,.4)"); p.veil(0, h - 2, w, 2, "rgba(0,0,0,.4)");
  const L = 12, R = w - 6, T = 6, B = h - 7; for (const [d, c] of [[0, hi], [2, lo]]) { p.r(L + d, T + d, R - L - d * 2, 1, c); p.r(L + d, B - d, R - L - d * 2, 1, c); p.r(L + d, T + d, 1, B - T - d * 2, c); p.r(R - d - 1, T + d, 1, B - T - d * 2 + 1, c); }
  corner(p, L + 5, T + 5, 1, 1, hi); corner(p, R - 6, T + 5, -1, 1, hi); corner(p, L + 5, B - 5, 1, -1, hi); corner(p, R - 6, B - 5, -1, -1, hi);
  const q = new Pen(w - 6, h), lines = LINES[b.id] ?? (length(b.name) * 2 <= w - 34 ? [b.name] : null), s = lines ? 2 : 1; let y = length((lines ?? [b.name])[0]) * s > w - 50 ? 25 : 20;   // a wide first line starts below the corner ornaments; all centred on the board, not on the joint
  for (const t of lines ?? [b.name]) { centred(q, t, y, INK[b.id]?.[0] ?? PALE, length(t) * s <= w - 28 ? s : 1); y += 12 * s; }
  y += 4; q.r((q.w >> 1) - 14, y, 29, 1, lo); q.r((q.w >> 1) - 1, y - 1, 3, 3, hi); y += 8; const foot = h - 32; EMBLEM[b.id]?.(q, q.w >> 1, y, foot - y);
  centred(q, "SAULO FILHO", h - 27, hi, 1); p.x.drawImage(q.c, 6, 0); return p.c;
}

const MARBLE = { "acid-engineer": ["#7d5514", "#c99a3f", "#3b2410", "#e9d3a0"], germinate: ["#20254f", "#5a62a8", "#8f6b2e", "#d8cba6"], lagerstatte: ["#5b3a20", "#a87a45", "#7a2a18", "#dcc698"], "exposure-canary": ["#1d4650", "#5c97a0", "#a8853c", "#d9d2b0"], "pentest-harness": ["#6b1d1a", "#b0523e", "#27304a", "#e0c79c"], caipora: ["#17352a", "#4f8264", "#8a3a1c", "#d6c794"], "cold-case": ["#1a1516", "#5a5452", "#7c1a1c", "#cfc3a8"], "synth-firmware": ["#a08a5e", "#d3c08d", "#3a5a35", "#6e2a1c"], "prompt-ptbr": ["#46203f", "#8d5a80", "#a8853c", "#e2cfa8"], "spectral-relief": ["#33434f", "#7d95a3", "#8a4a2c", "#dcd3b8"], scopehound: ["#454a22", "#8a8f4e", "#7a3a1c", "#ddd2a4"], "hound-exe": ["#7b3346", "#b8707f", "#2b2430", "#e6cfb4"], "paper-kit": ["#8c4a26", "#c98a5a", "#2f3d4a", "#ecd9b0"], "mcp-method": ["#2a2452", "#6b63a6", "#8a6a2e", "#dcd0a8"] };
export function marble(b, i, w, h) {   // combed paper: bands of ink pulled into scallops, each vein a hard edge
  const p = new Pen(w, h), C = MARBLE[b.id] ?? ["#5b3a20", "#a87a45", "#1d2233", "#dcc698"], a = i * 1.7;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const comb = Math.abs(((x + 200) % 16) - 8) * 1.5, v = y + comb + Math.sin(x * .06 + a) * 5 + Math.sin(y * .11 + x * .03 + a) * 4 + Math.sin(x * .31 + y * .05) * 1.3, t = ((v % 22) + 22) % 22; p.r(x, y, 1, 1, t < 7 ? C[0] : t < 8.2 ? C[3] : t < 13 ? C[1] : t < 14 ? C[3] : t < 18 ? C[2] : t < 19 ? C[3] : C[0]); }
  p.veil(0, 0, w, h, "rgba(20,8,4,.3)"); return p.c;
}

export function loupe(p, cx, cy) {   // the glass, lying on the leather
  for (let i = 0; i < 26; i++) { p.r(cx + 11 + i * .72, cy + 11 + i * .72, 4, 4, i < 4 ? "#a87c34" : "#4a2616"); p.r(cx + 11 + i * .72, cy + 11 + i * .72, 1, 1, i < 4 ? "#e6c070" : "#7a4426"); }
  p.disc(cx, cy, 16, "#a87c34"); p.disc(cx, cy, 14, "#5d4319"); p.disc(cx, cy, 13, "#35574a"); for (let i = 0; i < 9; i++) p.r(cx - 8 + i, cy - 1 - i * .7, 2, 1, "#8fb3a2"); ring(p, cx, cy, 16, "#e6c070");
}
function pen(p, x, y) { p.veil(x + 2, y + 6, 66, 2, "rgba(0,0,0,.35)"); p.r(x + 10, y, 58, 5, "#1c1210"); p.r(x + 10, y, 58, 1, "#5a4038"); p.r(x + 30, y, 2, 5, "#d9ab55"); p.r(x + 64, y, 4, 5, "#d9ab55"); p.r(x + 5, y + 1, 5, 3, "#d9ab55"); p.r(x + 1, y + 2, 4, 1, "#e6c070"); }
function inkwell(p, x, y) { p.veil(x - 9, y - 7, 24, 24, "rgba(0,0,0,.3)"); p.r(x - 11, y - 11, 23, 23, "#8a6428"); p.r(x - 11, y - 11, 23, 1, "#e6c070"); p.r(x - 9, y - 9, 19, 19, "#5d4319"); p.disc(x, y, 7, "#a87c34"); p.disc(x, y, 5, "#0b0d18"); p.r(x - 3, y - 3, 2, 1, "#4a5688"); }
export function desk(canvas, vw, vh, k, on, bare, held) {
  const W = Math.ceil(vw / k), H = Math.ceil(vh / k), p = new Pen(W, H), e = W > 300 ? 16 : 5, rand = rnd(4);
  wood(p, 0, 0, W, H, "mid", false, 8); p.veil(e - 2, e - 2, W - e * 2 + 4, H - e * 2 + 4, "rgba(0,0,0,.5)"); p.r(e, e, W - e * 2, H - e * 2, "#22453a");
  for (let i = 0; i < W * H / 14; i++) p.veil(e + Math.floor(rand() * (W - e * 2)), e + Math.floor(rand() * (H - e * 2)), 1, 1, i % 2 ? "rgba(255,240,200,.05)" : "rgba(0,0,0,.16)");
  for (const [d, c] of [[5, GOLD], [8, DULL]]) { const a = e + d; p.r(a, a, W - a * 2, 1, c); p.r(a, H - a - 1, W - a * 2, 1, c); p.r(a, a, 1, H - a * 2, c); p.r(W - a - 1, a, 1, H - a * 2, c); }
  const a = e + 12; corner(p, a, a, 1, 1, GOLD); corner(p, W - a - 1, a, -1, 1, GOLD); corner(p, a, H - a - 1, 1, -1, GOLD); corner(p, W - a - 1, H - a - 1, -1, -1, GOLD);
  const spot = !bare && { x: W - e - 48, y: H - e - 62 }; if (spot) { inkwell(p, e + 36, e + 40); pen(p, e + 18, H - e - 34); if (!held) loupe(p, spot.x, spot.y); }
  const map = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (x - W * .5) / (W * .42), dy = (y - H * .42) / (H * .55); map[y * W + x] = on ? .2 + .78 / (1 + (dx * dx + dy * dy) * 1.5) : .3 + .2 / (1 + dx * dx + dy * dy); }
  const im = p.x.getImageData(0, 0, W, H); relight(im, map, on); canvas.width = W; canvas.height = H; canvas.getContext("2d").putImageData(im, 0, 0); canvas.style.width = W * k + "px"; canvas.style.height = H * k + "px";
  return spot && { x: (spot.x - 18) * k, y: (spot.y - 18) * k, w: 54 * k, h: 54 * k };
}
