// The front boards, the marbled endpapers and the reading desk.
import D from "./data.js";
import { Pen, rnd } from "./pen.js";
import { leather, skin, ring, mouth, GOLD, PALE, DULL, FIRE } from "./bindings.js";
import { title, length, steps, band, cap, METAL } from "./paint.js";
import { scene } from "./scenes.js";
import { wood } from "./bookcase.js";
import { relight } from "./light.js";

const LINES = { "acid-engineer": ["ACID", "ENGINEER"], "exposure-canary": ["EXPOSURE", "CANARY"], "pentest-harness": ["PENTEST", "HARNESS"], "cold-case": ["COLD", "CASE"], "synth-firmware": ["SYNTH", "FIRMWARE"], "prompt-ptbr": ["PROMPT", "PT-BR"], "spectral-relief": ["SPECTRAL", "RELIEF"], scopehound: ["SCOPE", "HOUND"], "hound-exe": ["HOUND", ".EXE"], "paper-kit": ["PAPER", "KIT"], "mcp-method": ["MCP", "METHOD"], "hardened-mcp": ["HARDENED", "MCP"] };
// how each book is dressed: the tile of its border, the metal and shape of its corners, the metal of its lettering
const GILT = ["#a85c14", "#e2962c", "#ffce58", "#ffec9c", "#fffbe0"], CREAM = ["#c08a58", "#ecc48a", "#ffe9b8", "#fff8e0", "#ffffff"], ICE = ["#5f8a98", "#a0c8c8", "#d8f0e4", "#f4fff8", "#ffffff"], EMBER = ["#a8240c", "#e8501c", "#ff9a3c", "#ffd878", "#fff8d0"];
const DRESS = { lagerstatte: ["bone", "copper", 1, CREAM], "exposure-canary": ["chain", "brass", 0, GILT], "pentest-harness": ["teeth", "steel", 1, EMBER], caipora: ["leaf", "green", 0, GILT],
  "synth-firmware": ["trace", "steel", 0, GILT], "prompt-ptbr": ["quill", "copper", 0, GILT], "spectral-relief": ["wave", "silver", 0, ICE], scopehound: ["paw", "brass", 1, CREAM], "hound-exe": ["teeth", "iron", 0, EMBER], "paper-kit": ["weave", "brass", 1, CREAM], "mcp-method": ["orbit", "silver", 1, GILT], "hardened-mcp": ["twigs", "steel", 1, ICE],
};
function corner(p, x, y, sx, sy, c) { for (const [a, b, w, h] of [[0, 0, 9, 1], [0, 0, 1, 9], [3, 3, 5, 1], [3, 3, 1, 5], [6, 6, 2, 2], [11, 0, 2, 1], [0, 11, 1, 2]]) p.r(sx > 0 ? x + a : x - a - w + 1, sy > 0 ? y + b : y - b - h + 1, w, h, c); }

// three books keep a plain board: gold tooling on bare leather, the emblem drawn from the paper's own data
const EMBLEM = {
  "acid-engineer"(p, m, y, h) { const r = Math.min(40, h >> 1), c = y + (h >> 1); for (const d of [0, 1, 4]) ring(p, m, c, r - d, d === 4 ? DULL : PALE); p.r(m - 15, c - 19, 5, 13, PALE); p.r(m + 11, c - 19, 5, 13, PALE); for (const d of [0, 1]) mouth(p, m - 23, c + 5 + d, 47, 14, PALE); },
  germinate(p, m, y, h) { const x = m - 48, t = y + ((h - 84) >> 1); D.prg.forEach((b, i) => { for (let k = 0; k < 8; k++) if (b >> (7 - k) & 1) p.r(x + ((i % 6) * 8 + k) * 2, t + Math.floor(i / 6) * 2, 2, 2, GOLD); }); },
  "cold-case"(p, m, y, h) {
    const w = 108, x = m - 54, base = y + h - 8, use = D.cpu.map((v) => (104 - v) / 92.2 * 100), min = Math.min(...use), up = (v) => 4 + (v - min) / (Math.max(...use) - min) * (h - 26); for (let i = 0; i < w; i += 1) { const s = use.slice(Math.floor(i / w * use.length), Math.floor((i + 1) / w * use.length)), top = up(Math.max(...s)), low = up(Math.min(...s)); p.r(x + i, base - top, 1, Math.max(1, top - low), PALE); if (i % 2) p.r(x + i, base - low, 1, Math.max(0, low), DULL); }
    p.r(x, base + 2, w, 1, FIRE); p.r(x, base + 4, w, 1, FIRE);
  },
};
function centred(p, t, y, c, s) { let x = Math.round((p.w - length(t) * s) / 2); const st = steps(t); [...t].forEach((ch, i) => { p.text(ch, x, y, c, { s }); x += st[i] * s; }); }
function plain(b, i, h) {
  const w = Math.round(h * .785), p = new Pen(w, h), hi = GOLD, lo = DULL; leather(p, skin(b.id), i + 40);
  p.veil(0, 0, 4, h, "rgba(0,0,0,.3)"); p.veil(5, 0, 2, h, "rgba(0,0,0,.34)"); p.veil(7, 0, 1, h, "rgba(255,230,190,.14)");   // the joint
  p.veil(0, 0, w, 1, "rgba(255,230,190,.25)"); p.veil(w - 1, 0, 1, h, "rgba(0,0,0,.4)"); p.veil(0, h - 2, w, 2, "rgba(0,0,0,.4)");
  const L = 12, R = w - 6, T = 6, B = h - 7; for (const [d, c] of [[0, hi], [2, lo]]) { p.r(L + d, T + d, R - L - d * 2, 1, c); p.r(L + d, B - d, R - L - d * 2, 1, c); p.r(L + d, T + d, 1, B - T - d * 2, c); p.r(R - d - 1, T + d, 1, B - T - d * 2 + 1, c); }
  corner(p, L + 5, T + 5, 1, 1, hi); corner(p, R - 6, T + 5, -1, 1, hi); corner(p, L + 5, B - 5, 1, -1, hi); corner(p, R - 6, B - 5, -1, -1, hi);
  const q = new Pen(w - 6, h), lines = LINES[b.id] ?? (length(b.name) * 2 <= w - 34 ? [b.name] : null), s = lines ? 2 : 1; let y = length((lines ?? [b.name])[0]) * s > w - 50 ? 25 : 20;   // a wide first line starts below the corner ornaments; all centred on the board, not on the joint
  for (const t of lines ?? [b.name]) { centred(q, t, y, PALE, length(t) * s <= w - 28 ? s : 1); y += 12 * s; }
  y += 4; q.r((q.w >> 1) - 14, y, 29, 1, lo); q.r((q.w >> 1) - 1, y - 1, 3, 3, hi); y += 8; const foot = h - 32; EMBLEM[b.id]?.(q, q.w >> 1, y, foot - y);
  centred(q, "SAULO FILHO", h - 27, hi, 1); p.x.drawImage(q.c, 6, 0); return p.c;
}

export function cover(b, i, h) {
  if (EMBLEM[b.id]) return plain(b, i, h);
  const w = Math.round(h * .785), p = new Pen(w, h), [tile, metal, form, letters] = DRESS[b.id] ?? ["weave", "brass", 0, GILT], M = METAL[metal]; leather(p, skin(b.id), i + 40);
  p.veil(0, 0, 4, h, "rgba(0,0,0,.3)"); p.veil(5, 0, 2, h, "rgba(0,0,0,.34)"); p.veil(7, 0, 1, h, "rgba(255,230,190,.14)");   // the joint
  p.veil(0, 0, w, 1, "rgba(255,230,190,.25)"); p.veil(w - 1, 0, 1, h, "rgba(0,0,0,.4)"); p.veil(0, h - 2, w, 2, "rgba(0,0,0,.4)");
  const L = 9, R = w - 3, T = 3, B = h - 4, frame = (d, c) => { p.r(L + d, T + d, R - L - d * 2, 1, c); p.r(L + d, B - 1 - d, R - L - d * 2, 1, c); p.r(L + d, T + d, 1, B - T - d * 2, c); p.r(R - 1 - d, T + d, 1, B - T - d * 2, c); };
  p.veil(L, T, R - L, B - T, "rgba(8,3,4,.5)"); const C = { "#": GOLD, o: PALE, "-": DULL }; band(p, L + 11, T + 2, R - L - 22, tile, C, 0); band(p, L + 11, B - 9, R - L - 22, tile, C, 2); band(p, L + 2, T + 11, B - T - 22, tile, C, 1); band(p, R - 9, T + 11, B - T - 22, tile, C, 3);
  frame(0, GOLD); frame(10, GOLD); frame(11, "#0b0706");
  const a = { x: L + 12, y: T + 12, w: R - L - 24, h: B - T - 24 }; a.m = a.x + (a.w >> 1); const lines = LINES[b.id] ?? [b.name]; a.t = a.y + 5 + lines.length * 25 + (b.name.includes("Ä") ? 3 : 0); a.b = a.y + a.h - 14;
  const art = scene(b.id); p.x.save(); p.x.beginPath(); p.x.rect(a.x, a.y, a.w, a.h); p.x.clip(); if (art) art(p, a); else p.veil(a.x, a.y, a.w, a.h, "rgba(0,0,0,.25)");
  title(p, lines, a.m, a.y + 4, a.w - 2, letters, "#0b0706"); p.x.restore();
  const n = length("SAULO FILHO"), x = Math.round(a.m - n / 2) - 5, y = a.y + a.h - 11; p.r(x - 1, y - 2, n + 12, 16, "#0b0706"); p.r(x, y - 1, n + 10, 14, GOLD); p.r(x + 1, y, n + 8, 12, "#1c100c"); let q = x + 6; const st = steps("SAULO FILHO"); [..."SAULO FILHO"].forEach((ch, k) => { p.text(ch, q, y + 1, PALE); q += st[k]; });
  for (const [cx, cy, sx, sy] of [[L - 1, T - 1, 1, 1], [R, T - 1, -1, 1], [L - 1, B, 1, -1], [R, B, -1, -1]]) cap(p, cx, cy, sx, sy, 17, M, "#0b0706", form);
  return p.c;
}

const MARBLE = { "acid-engineer": ["#7d5514", "#c99a3f", "#3b2410", "#e9d3a0"], germinate: ["#20254f", "#5a62a8", "#8f6b2e", "#d8cba6"], lagerstatte: ["#5b3a20", "#a87a45", "#7a2a18", "#dcc698"], "exposure-canary": ["#1d4650", "#5c97a0", "#a8853c", "#d9d2b0"], "pentest-harness": ["#6b1d1a", "#b0523e", "#27304a", "#e0c79c"], caipora: ["#17352a", "#4f8264", "#8a3a1c", "#d6c794"], "cold-case": ["#1a1516", "#5a5452", "#7c1a1c", "#cfc3a8"], "synth-firmware": ["#a08a5e", "#d3c08d", "#3a5a35", "#6e2a1c"], "prompt-ptbr": ["#46203f", "#8d5a80", "#a8853c", "#e2cfa8"], "spectral-relief": ["#33434f", "#7d95a3", "#8a4a2c", "#dcd3b8"], scopehound: ["#454a22", "#8a8f4e", "#7a3a1c", "#ddd2a4"], "hound-exe": ["#7b3346", "#b8707f", "#2b2430", "#e6cfb4"], "paper-kit": ["#8c4a26", "#c98a5a", "#2f3d4a", "#ecd9b0"], "mcp-method": ["#2a2452", "#6b63a6", "#8a6a2e", "#dcd0a8"], "hardened-mcp": ["#2b3a4a", "#7aa0b4", "#8a6a2e", "#dfe6dc"] };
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
