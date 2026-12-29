// The window of the library, painted in layers, so that somebody can pass between the sky and the leaded panes.
import { Pen, rnd } from "./pen.js";
import { tone, grain, wash, moon, stars, body, poly, METAL } from "./paint.js";

const W = 250, H = 520, MID = W / 2, NIGHT = "#05060c";
const canvas = (w, h, f) => { const p = new Pen(w, h); f(p); return p.c; };
const ease = (t) => t * t * (3 - 2 * t), clamp = (t) => Math.max(0, Math.min(1, t));

// ---- the layers, from the back to the front
const sky = () => canvas(W, H, (q) => { wash(q, 0, 0, W, H, ["#081028", "#10204a", "#1f3d74", "#3f6ea0", "#8ab4c8"], (i, j) => j / H * .95 - .05); stars(q, 0, 0, W, 330, 90, rnd(31), ["#ffffff", "#bcd8ff", "#7c9cd0"]); });
const land = () => canvas(W, H, (q) => {
  const r = rnd(5); for (const [y, c, h] of [[430, "#1c3a5c", 40], [462, "#10243e", 34]]) for (let x = 0; x < W; x++) { const t = Math.sin(x * .045 + y) * h * .4 + Math.sin(x * .13 + y) * 6; q.r(x, y - t, 1, H, c); }
  for (let x = 6; x < W; x += 9 + r() * 14) { const h = 40 + r() * 60, y = 508; for (let k = 0; k < h; k++) q.r(x - k * .16, y - h + k, k * .32 + 1, 1, "#081424"); }
});
const lead = () => canvas(W, H, (q) => {   // coloured glass in the arch, leaded panes below
  for (let y = 0; y < 128; y++) for (let x = 0; x < W; x++) { const a = Math.atan2(y - 128, x - MID), d = Math.hypot(x - MID, y - 128), k = Math.floor((a + Math.PI) / Math.PI * 10), n = d < 34 ? 0 : d < 72 ? 1 : 2, C = [["#ffd87a", "#ffb03c"], ["#b8321c", "#e8702c", "#f0a83c"], ["#1c5c8a", "#2a8a8a", "#7a3a9a", "#c8483c"]][n]; q.r(x, y, 1, 1, tone([C[(k + n) % C.length], C[(k + n) % C.length], "#fff0c0"], .3 + ((x + y) % 23) / 60, x, y)); const f = (a + Math.PI) / Math.PI * 10 % 1; if (Math.abs(d - 34) < 1.5 || Math.abs(d - 72) < 1.5 || (d > 34 && (f * d * .31 < 2.4))) q.r(x, y, 1, 1, "#0b0706"); }
  for (let y = 128; y < H; y++) for (let x = 0; x < W; x++) if ((x + y) % 34 === 0 || (x - y + 3400) % 34 === 0) q.r(x, y, 1, 1, "#0b0c14"); for (const x of [Math.round(MID / 2) + 4, MID - 3, Math.round(MID * 1.5) - 8]) q.r(x, 128, x === MID - 3 ? 6 : 4, H, "#140b08"); for (const y of [126, 300]) q.r(0, y, W, 5, "#140b08");
});
const hole = () => canvas(W, H, (q) => { for (let y = 12; y < H - 14; y++) for (let x = 12; x < W - 12; x++) if ((y > MID - 10 || Math.hypot(x - MID, y - MID + 10) < MID - 10) && (y > MID || Math.hypot(x - MID, y - MID) < MID - 13)) q.r(x, y, 1, 1, "#000"); });
const frame = () => canvas(W, H, (p) => { for (let y = 0; y < H; y++) for (const s of [0, 1]) { const e = y < MID ? MID - Math.sqrt(Math.max(0, (MID - 6) ** 2 - (y - MID) ** 2)) : 6; for (let k = 0; k < 7; k++) p.r(s ? W - 1 - e - k : e + k, y, 1, 1, ["#0b0706", "#c08050", "#8a5030", "#6a3820", "#8a5030", "#4a2414", "#0b0706"][k]); } p.r(0, H - 16, W, 16, "#6a3820"); p.r(0, H - 16, W, 2, "#c08050"); p.r(0, H - 3, W, 3, "#0b0706"); });

// ---- the visitors, all of them heading right
const thick = (p, x0, y0, x1, y1, c, w = 2) => { for (let k = 0; k < w; k++) p.line(x0, y0 + k, x1, y1 + k, c); };
const witch = (f) => canvas(106, 84, (p) => {
  const R = ["#180c26", "#3a1f58", "#6e409a", "#b48ad8"], b = [0, 2, 3, 1][f], o = { line: NIGHT };
  poly(p, [[54, 34], [36, 30 + b], [16, 34 - b], [6, 42 + b], [14, 46 - b], [10, 52 + b], [26, 52], [46, 56]], (x, y) => tone(R, .2 + ((x + y * 2) % 13) / 34, x, y));
  poly(p, [[34, 60], [20, 54], [2, 53 + b / 2], [5, 59], [0, 64], [6, 67], [3, 72 - b / 2], [20, 70], [34, 65]], (x, y) => tone(["#5a3010", "#a86820", "#e8b048"], .4 + ((y * 3 + (x >> 3)) % 7) / 12, x, y)); p.r(30, 58, 3, 9, "#a8241c"); thick(p, 32, 61, 102, 55, "#3a1c0c", 4); thick(p, 32, 61, 102, 55, "#c08048", 1);
  body(p, [[62, 62, 3.4, 58, 74, 2.8], [58, 75, 3, 66, 76, 2.2]], ["#0c0810", "#2c2030", "#5a4860"], o);
  body(p, [[47, 56, 9, 55, 38, 6.5], [48, 57, 8.5, 65, 60, 5]], R, o); for (const [d, e] of [[0, 0], [3, 4], [6, 1]]) body(p, [[57, 24 + d, 2.6, 40 - e, 31 + d + b, 1]], ["#6a2008", "#d05818", "#ffa840"], { line: null });
  body(p, [[62, 28, 6.4, 7], [67, 29, 2, 74, 32, .9], [65, 34, 2.2, 69, 37, 1.1]], ["#1c4a1c", "#4a9a34", "#a4e060", "#e0ffa0"], o); p.r(65, 26, 2, 2, "#fff8c0"); p.r(66, 26, 1, 2, NIGHT); p.r(65, 33, 4, 1, "#301018");
  body(p, [[62, 20, 7.4, 54, 8, 3.6], [54, 8, 3.4, 43, 5 + b / 2, 1]], R, o); body(p, [[50, 24, 1.8, 76, 19, 1.8]], R, o); thick(p, 55, 19, 69, 16, "#f0a030", 2);
  body(p, [[58, 41, 3.8, 74, 55, 2.8]], R, o); body(p, [[76, 57, 2.8, 2.8]], ["#4a9a34", "#a4e060"], o);
});
const saucer = (f) => canvas(112, 52, (p) => {
  const o = { line: NIGHT }; body(p, [[56, 21, 18, 17]], ["#0c3440", "#1c6a70", "#50b8a8", "#c8fff0"], { ...o, hi: .8 }); body(p, [[56, 28, 4, 5], [56, 19, 6.5, 6.5]], ["#2a6a1c", "#6ac038", "#d0ff80"], o); for (const x of [51, 58]) { p.r(x, 18, 4, 4, NIGHT); p.r(x + 1, 18, 1, 1, "#fff"); }
  body(p, [[56, 41, 27, 8]], ["#1c1c30", "#484a68", "#8088a0"], o); body(p, [[56, 34, 52, 9.5]], METAL.silver, o); for (let i = 0; i < 9; i++) { const x = 12 + i * 11, y = 35 + Math.round(3.4 * Math.sqrt(1 - ((x - 56) / 52) ** 2)); p.r(x - 1, y - 1, 4, 4, NIGHT); p.r(x, y, 2, 2, ["#ff5a3c", "#ffe25a", "#6affb0", "#5a6078"][(i + f) % 4]); } p.r(46, 47, 20, 2, "#d8ffb0");
});
const beam = () => canvas(120, 300, (p) => { for (let y = 0; y < 300; y++) { const w = 10 + y * .16; for (let x = -w; x <= w; x++) if (.62 - y / 700 - Math.abs(x) / w * .25 > grain(Math.round(60 + x), y)) p.r(60 + x, y, 1, 1, Math.abs(x) < w * .45 ? "#e8ffb8" : "#8ce078"); } });
const bike = (f) => canvas(104, 84, (p) => {   // a one-eyed traveller pedalling home on a rocket bicycle
  const K = "#0c0e1c", o = { line: NIGHT }, a = f * Math.PI / 4, G = ["#3a1450", "#7a34a0", "#c070e0", "#f4c0ff"], foot = (s) => [52 + s * Math.cos(a * 2) * 6, 64 + s * Math.sin(a * 2) * 6], leg = (s, r) => { const [x, y] = foot(s); body(p, [[47, 46, 3, 60, 52, 2.4], [60, 52, 2.4, x, y - 2, 2]], r, o); p.r(x - 2, y, 7, 3, "#ffe070"); };
  poly(p, [[18, 41], [8 - f % 2 * 5, 45], [18, 49]], "#ff8a30"); poly(p, [[18, 43], [12 - f % 2 * 3, 45], [18, 47]], "#fff0a0"); body(p, [[22, 45, 5, 42, 45, 4]], ["#0c4a48", "#1c8a80", "#60d8c0", "#d8fff0"], o); p.r(28, 40, 3, 10, "#ffe070");
  leg(-1, G.slice(0, 3)); for (const x of [30, 82]) { for (let k = 0; k < 3; k++) { const c = Math.cos(a + k * Math.PI / 3) * 11, s = Math.sin(a + k * Math.PI / 3) * 11; p.line(x - c, 65 - s, x + c, 65 + s, "#5a6884"); } for (let t = 0; t < 6.3; t += .03) for (const r of [12, 11]) p.r(x + Math.cos(t) * r, 65 + Math.sin(t) * r, 2, 2, K); p.r(x - 1, 64, 3, 3, "#ffe070"); }
  for (const l of [[30, 65, 45, 49], [45, 49, 52, 65], [52, 65, 30, 65], [46, 51, 74, 47], [52, 65, 74, 49], [73, 38, 82, 65]]) thick(p, ...l, "#30b8a8", 2); p.r(40, 46, 11, 3, K); thick(p, 73, 39, 67, 34, "#c8d0e0", 2);
  leg(1, G); body(p, [[47, 43, 6.5, 53, 30, 5]], G, o); body(p, [[54, 31, 2.4, 67, 36, 1.8]], G, o); for (const [x, y] of [[48, 3], [64, 4]]) { p.line(56, 14, x, y, "#7a34a0"); p.disc(x, y, 2, f % 2 ? "#ffe070" : "#ff8a30"); }
  body(p, [[57, 18, 12, 9]], G, o); p.disc(61, 17, 5, "#ffffff"); p.disc(63, 17, 2, NIGHT); p.r(58, 24, 6, 1, NIGHT);
});
const hero = (f) => canvas(118, 74, (p) => {   // the night postman: teal and orange, a finned helmet, two long scarves and a satchel
  const o = { line: NIGHT }, SUIT = ["#063038", "#0f6a6a", "#30b098", "#b0ffd8"], GEAR = ["#5a2006", "#c05a10", "#ff9a30", "#ffe0a0"], co = Math.cos(-.3), si = Math.sin(-.3), T = (x, y) => [56 + (x - 50) * co - (y - 24) * si, 40 + (x - 50) * si + (y - 24) * co], limb = (a, b, r, c, d, q) => [...T(a, b), r, ...T(c, d), q], egg = (a, b, r, q) => [...T(a, b), r, q, -.3];
  for (const [y, c, g] of [[15, "#ffe070", 0], [19, "#ff9a30", 2]]) for (let x = 72; x > 8; x--) { const [a, b] = T(x, y + Math.sin(x * .16 + (f + g) * Math.PI / 2) * (72 - x) * .1 - (72 - x) * .1); p.r(a, b - 1, 1, 5, NIGHT); p.r(a, b, 1, 3, c); }
  body(p, [limb(46, 27, 4.6, 32, 34, 3.6), limb(32, 34, 3.4, 18, 31, 2.6)], SUIT, o); body(p, [limb(18, 31, 3.6, 10, 30, 2.6)], GEAR, o); body(p, [limb(66, 24, 7.6, 47, 25, 5.4), limb(47, 24, 5, 25, 25, 3.6)], SUIT, o); body(p, [limb(24, 25, 4, 8, 26, 2.6)], GEAR, o);
  body(p, [egg(55, 34, 9, 6)], GEAR, o); { const [a, b] = T(64, 17), [c, d] = T(53, 32); thick(p, a, b, c, d, "#5a2006", 2); const [x, y] = T(55, 33); p.r(x - 3, y - 1, 6, 4, "#fff4d0"); }
  body(p, [egg(79, 18, 7.4, 7)], GEAR, o); body(p, [limb(76, 10, 2.4, 66, 7, .9)], GEAR, o); body(p, [egg(83, 19, 4, 3.4)], ["#0c2030", "#2a80a0", "#c0ffff"], o);
  body(p, [limb(69, 25, 4, 82, 30, 3.2), limb(82, 30, 3.2, 96, 24, 2.8)], SUIT, o); { const [x, y] = T(98, 22); p.r(x - 2, y - 6, 12, 9, NIGHT); p.r(x - 1, y - 5, 10, 7, "#fff4d0"); p.line(x - 1, y - 5, x + 4, y - 1, "#c05a10"); p.line(x + 8, y - 5, x + 4, y - 1, "#c05a10"); }
});

// ---- what each of them does. t runs from 0 to 1; a flash lights the room as well
const BURSTS = [[.02, 78, 235, "#ff5a48"], [.13, 176, 190, "#ffd84a"], [.25, 120, 280, "#5ab8ff"], [.36, 60, 178, "#7dff8a"], [.45, 190, 262, "#ff7ae0"], [.55, 124, 200, "#ffa040"], [.62, 66, 270, "#b890ff"], [.65, 186, 196, "#6affe0"], [.68, 126, 246, "#fff0b0"]];
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), SHOW = 10000, RISE = .75;
const frames = (n, f) => { let list; return (i) => (list ??= Array.from({ length: n }, (_, k) => f(k)))[((Math.floor(i) % n) + n) % n]; };
const F = { witch: frames(4, witch), saucer: frames(4, saucer), beam: frames(1, beam), bike: frames(4, bike), hero: frames(4, hero) };
const put = (p, c, x, y) => p.x.drawImage(c, Math.round(x), Math.round(y));
const ACT = {
  witch: { ms: 7000, draw(p, t) { put(p, F.witch(t * 40), -110 + t * 370, 178 + Math.sin(t * 9) * 16 - t * 46); } },
  saucer: {
    ms: 9000, at(t) { const come = ease(clamp(t / .24)), go = clamp((t - .8) / .2) ** 2; return [260 - come * 192 - go * 330 + Math.sin(t * 22) * 5 * come, 150 + come * 34 - go * 190 + Math.sin(t * 34) * 4]; }, ray: (t) => clamp((t - .3) / .1) * clamp((.76 - t) / .06),
    draw(p, t) { const [x, y] = this.at(t), h = Math.round(300 * this.ray(t)); if (h) p.x.drawImage(F.beam(0), 0, 0, 120, h, Math.round(x) - 4, Math.round(y) + 48, 120, h); put(p, F.saucer(t * 60), x, y); }, flash(t) { const k = this.ray(t) * (.85 + .15 * Math.sin(t * 160)); return [.35 * k, .8 * k, .3 * k]; },
  },
  bike: { ms: 8000, draw(p, t) { put(p, F.bike(t * 50), -106 + t * 366, 262 - t * 70 + Math.sin(t * 16) * 9); } },
  hero: { ms: 4600, draw(p, t) { put(p, F.hero(t * 44), -120 + t * 390, 352 - t * 250); } },
  fireworks: {
    ms: SHOW,
    draw(p, t) {
      BURSTS.forEach(([at, x, y, c], n) => {
        const s = (t - at) * SHOW / 1000; if (s < 0) return; if (s < RISE) { const k = 1 - (1 - s / RISE) ** 2; for (let i = 0; i < 9; i++) p.r(x + Math.sin((k * 9 + i) * .8), 470 + (y - 470) * k + i * 4, i < 3 ? 2 : 1, 3, i < 3 ? "#fff8d0" : i < 6 ? "#ffb040" : "#a04a20"); return; }
        const a = s - RISE, r = rnd(n * 77 + 5), life = 2.1; if (a > life) return; if (a < .1) p.disc(x, y, 9, "#ffffff"); const N = 96, dim = `rgb(${rgb(c).map((v) => Math.round(v * 120))})`;
        for (let i = 0; i < N; i++) { const g = i / N * 6.283 + r() * .1, v = [62, 44, 26][i % 3] * (.86 + r() * .2), end = life * (.7 + r() * .3); if (a > end || (a > end * .6 && (i + Math.floor(a * 14)) % 2)) continue; for (let k = 5; k >= 0; k--) { const u = Math.max(0, a - k * .06), d = v * (1 - Math.exp(-2.6 * u)); p.r(x + Math.cos(g) * d, y + Math.sin(g) * d + 13 * u * u, k > 2 ? 1 : k ? 2 : 3, k > 2 ? 1 : k ? 2 : 3, a < .22 || (!k && a < end * .5) ? "#ffffff" : k > 3 || a > end * .8 ? dim : c); } }
      });
    },
    flash(t) { const o = [0, 0, 0]; for (const [at, , , c] of BURSTS) { const a = (t - at) * SHOW / 1000 - RISE; if (a > 0) rgb(c).forEach((v, i) => { o[i] += v * 1.5 * Math.exp(-a * 3); }); } return o; },
  },
};
export const GUESTS = Object.keys(ACT), lasts = (who) => ACT[who].ms, flash = (who, t) => ACT[who]?.flash?.(t) ?? [0, 0, 0];

export function pane() {   // one picture, repainted while somebody is out there
  const L = [sky(), land(), lead(), hole(), frame()], out = new Pen(W, H), q = new Pen(W, H), full = canvas(57, 57, (p) => moon(p, 28, 28, 27, ["#9ab0c8", "#dfe8ea", "#ffffff", "#ffffff"]));
  const draw = (who, t = 0) => {
    const a = ACT[who]; q.x.globalCompositeOperation = "source-over"; put(q, L[0], 0, 0); put(q, full, 140, 142); a?.draw(q, t); put(q, L[1], 0, 0); put(q, L[2], 0, 0);
    q.x.globalCompositeOperation = "destination-in"; put(q, L[3], 0, 0); out.x.clearRect(0, 0, W, H); put(out, q.c, 0, 0); put(out, L[4], 0, 0);
  };
  draw(); return { c: out.c, draw };
}
