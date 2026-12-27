// The mahogany bookcase: cornice, bays, the papers at eye level, curiosities below, and the light over it all.
import { Pen, rnd, rock, cage, boar } from "./pen.js";
import { spine, leather, rib, curve, ring, GOLD, DULL } from "./bindings.js";
import { relight } from "./light.js";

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
export class Bookcase {
  constructor(el, papers, { onPick, onLight, on = true, max = 448 }) {
    this.max = max;   // the widest a shelf of papers gets
    Object.assign(this, { el, papers, on, hot: -1, away: -1, up: papers.map(() => 0) });
    this.c = document.createElement("canvas"); this.c.setAttribute("aria-hidden", "true"); el.append(this.c);
    this.books = papers.map(spine);
    const mk = (fn) => { const b = document.createElement("button"); b.type = "button"; b.onclick = fn; el.append(b); return b; };
    this.btn = papers.map((b, i) => { const q = mk(() => onPick(i)); q.onpointerenter = q.onfocus = () => { this.hot = i; this.go(); }; q.onpointerleave = q.onblur = () => { this.hot = -1; this.go(); }; return q; });
    this.lampBtn = mk(onLight); this.layout();
  }
  layout() {
    const vw = document.documentElement.clientWidth, k = this.k = vw >= 1240 ? 3 : 2, W0 = this.W = Math.ceil(vw / k), wide = W0 > 300, col = wide ? 16 : 6, B = Math.min(W0 - col * 2, this.max), x0 = Math.floor((W0 - B) / 2), CORN = wide ? 46 : 38, ROW = 216, LOW = 122, SH = 9;
    const cut = (max) => { const rows = [[]]; let run = 0; this.books.forEach((b, i) => { if (run + b.width > max) { rows.push([]); run = 0; } rows.at(-1).push(i); run += b.width; }); return rows; };
    const need = cut(B).length; let even = B; while (even > 1 && cut(even - 1).length === need) even--; const rows = cut(even);   // no more shelves than it takes, and none left with one stray book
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
        const set = [globe(), pile(rand), rock(), lamp(), boar(), cage()], use = wide ? set : [set[0], set[3], set[1]];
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
    this.books.forEach((b, i) => { if (i === this.away) return; const q = this.pos[i], u = Math.round(this.up[i]); if (u) { g.fillStyle = "#070302"; g.fillRect(q.x, q.y + b.height - u, b.width, u); } g.drawImage(b, q.x, q.y - u); });
    const im = g.getImageData(0, 0, w, h), d = im.data, on = this.on, boost = new Float32Array(this.map);
    this.books.forEach((b, i) => { const v = this.up[i] / 9 * .3; if (v > .01) { const q = this.pos[i]; for (let y = q.y - 10; y < q.y + b.height; y++) for (let n = y * w + q.x; n < y * w + q.x + b.width; n++) boost[n] += v; } });
    relight(im, boost, on);
    if (on && this.lampAt) { const { x, y } = this.lampAt; for (let i = 0; i < 38; i++) for (let q = 0; q < 2; q++) { const j = ((y + 21 + q) * w + x + 8 + i) * 4; d[j] = 255; d[j + 1] = 240; d[j + 2] = 178; } }
    g.putImageData(im, 0, 0);
  }
  go() {
    if (this.raf) return; const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const step = () => { let on = false; this.up = this.up.map((u, i) => { const t = i === this.hot && i !== this.away ? 9 : 0; if (calm || Math.abs(t - u) < .3) return t; on = true; return u + (t - u) * .3; }); this.draw(); this.raf = on ? requestAnimationFrame(step) : 0; }; this.raf = requestAnimationFrame(step);
  }
  take(i) { this.away = i; this.hot = -1; this.draw(); }   // a gap where the book was; -1 puts it back
  rect(i) { const q = this.pos[i], b = this.books[i], o = this.c.getBoundingClientRect(), k = this.k; return { left: o.left + q.x * k, top: o.top + q.y * k, width: b.width * k, height: b.height * k }; }
  light(on) { this.on = on; this.lightMap(); this.draw(); }
}
