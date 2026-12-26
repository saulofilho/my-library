// Light in dithered steps, so it stays pixel art: a value per pixel becomes one of twelve tints, warm or moonlit.
import { GOLD, PALE, FIRE } from "./bindings.js";
const SHINE = new Set([GOLD, PALE, FIRE].map((h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return r | g << 8 | b << 16; }));   // tooling catches the last light
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + .5) / 16), STEPS = 12;
export function relight(im, map, on) {
  const { width: w, height: h, data: d } = im, px = new Uint32Array(d.buffer), lo = on ? [.10, .07, .09] : [.07, .08, .15], hi = on ? [1.12, .98, .78] : [.62, .78, 1.12];
  const lut = Array.from({ length: STEPS + 1 }, (_, i) => lo.map((v, c) => v + (hi[c] - v) * (i / STEPS)));
  for (let n = 0, y = 0; y < h; y++) for (let x = 0; x < w; x++, n++) {
    let v = map[n]; if (SHINE.has(px[n] & 0xffffff)) v = Math.max(v + .16, .62);
    const l = lut[Math.max(0, Math.min(STEPS, Math.floor(v * STEPS + BAYER[(y & 3) * 4 + (x & 3)])))], j = n * 4; d[j] *= l[0]; d[j + 1] *= l[1]; d[j + 2] *= l[2];
  }
}
