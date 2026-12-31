// The book on the desk: it flies from its place on the shelf, the leather cover opens, and every page turns.
import { cover, marble, desk } from "./covers.js";
import { spine } from "./bindings.js";
import { site, paper } from "./papers.js";

const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
const link = (href, text) => { const a = el("a", "", text); a.href = href; return a; };
const TURN = 900, FLY = 1000;

export class Reader {
  constructor(dialog, { t, isLit, onLight, onClosed, onAsk }) {
    Object.assign(this, { d: dialog, t, isLit, onClosed, onAsk, open: false, busy: false });
    const q = (s) => dialog.querySelector(s); this.canvas = q(".desk"); this.stage = q(".stage"); this.lens = q(".lens"); this.where = q(".where");
    this.b = Object.fromEntries(["back", "prev", "next", "glass", "lamp", "loupe"].map((n) => [n, q(`[data-do=${n}]`)]));
    this.b.back.onclick = onAsk; this.b.prev.onclick = () => this.step(-1); this.b.next.onclick = () => this.step(1); this.b.lamp.onclick = onLight; this.b.glass.onclick = this.b.loupe.onclick = () => this.glass(!this.holding);
    dialog.addEventListener("cancel", (e) => { e.preventDefault(); this.holding ? this.glass(false) : onAsk(); });
    dialog.addEventListener("keydown", (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; const s = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (s) { e.preventDefault(); this.step(s); } else if (e.key === "Home") this.go(this.single ? 1 : 2); else if (e.key === "End") this.go(this.last()); else if (e.key.toLowerCase() === "m") this.glass(!this.holding); });
    let down = null;
    this.stage.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY, t: e.target }; if (this.holding) this.look(e); });
    this.stage.addEventListener("pointermove", (e) => { if (this.holding) this.look(e); });
    this.stage.addEventListener("pointerup", (e) => {
      if (!down || this.holding) return void (down = null); const dx = e.clientX - down.x, dy = e.clientY - down.y, at = down.t; down = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) return this.step(dx < 0 ? 1 : -1);
      if (Math.hypot(dx, dy) > 8 || at.closest("a,.plate") || getSelection().toString()) return;
      if (!at.closest(".book")) return; const f = at.closest(".face"); this.step(f?.classList.contains("verso") ? -1 : 1);
    });
    addEventListener("resize", () => { if (this.open) { clearTimeout(this.rs); this.rs = setTimeout(() => { this.size(); this.paint(); this.place(true); }, 80); } });
  }
  // --- sides are counted one by one: 0 the closed cover, 1 the bookplate, 2 page one, 3 page two...
  get turned() { return Math.floor((this.side + 1) / 2); }
  last() { return this.paper.pages + 1; }
  step(n) { this.go(this.single ? this.side + n : (this.turned + n) * 2); }
  go(s) { if (!this.open || this.busy) return; s = Math.max(0, s); s = this.single ? Math.min(s, this.last()) : Math.min(s, Math.floor((this.last() + 1) / 2) * 2); if (s === this.side) return; this.side = s; this.place(); }

  size() {
    const vw = innerWidth, vh = innerHeight, dpr = devicePixelRatio || 1, h = this.art.height, w = this.board.width; this.single = vw < w * 2 * 2 + 40 || vw < 760;
    const room = Math.min((vh - 104) / h, (vw - (this.single ? 28 : 72)) / (w * (this.single ? 1 : 2))), k = this.k = Math.max(1, Math.floor(room * dpr) / dpr);
    this.w = w * k; this.h = h * k; this.T = this.art.width * k; const s = this.book.style; s.setProperty("--w", this.w + "px"); s.setProperty("--h", this.h + "px"); s.setProperty("--k", k + "px"); s.setProperty("--spine", this.T + "px"); s.setProperty("--edge", Math.min(7, 2 + this.paper.pages / 3) * k * .5 + "px");
    this.stage.classList.toggle("single", this.single); if (!this.single && this.side) this.side = this.turned * 2;
    this.fit();
  }
  fit() {   // the bookplate's text shrinks until it stays inside its frame
    const n = this.book.querySelector(".plate"); n.style.fontSize = ""; let f = parseFloat(getComputedStyle(n).fontSize); while (f > 12 && n.scrollHeight > n.clientHeight) n.style.fontSize = (f -= .5) + "px";
  }
  paint() {
    const k = innerWidth >= 1240 ? 3 : 2, spare = innerWidth > this.w * 2 + 330 && !this.single, r = desk(this.canvas, innerWidth, innerHeight, k, this.isLit(), !spare, this.holding);
    this.b.loupe.hidden = !r || this.holding; if (r) this.b.loupe.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`; this.d.classList.toggle("moon", !this.isLit());
  }
  build(p, i) {
    this.paper = p; this.art = spine(p, i); this.board = cover(p, i, this.art.height); const w = this.board.width, h = this.art.height, copy = (c) => { const n = document.createElement("canvas"); n.width = c.width; n.height = c.height; n.getContext("2d").drawImage(c, 0, 0); return n; };
    const paper = marble(p, i, w - 8, h - 8), board = () => { const b = el("div", "inside"); b.append(copy(paper)); b.style.backgroundColor = "#2a1510"; return b; };
    const leaf = (recto, verso, n) => { recto.classList.add("face", "recto"); verso.classList.add("face", "verso"); const l = el("div", "leaf", recto, verso); l.dataset.n = n; return l; };
    const page = (n) => { const f = el("div", "sheet"); if (n <= p.pages) { const im = document.createElement("img"); im.dataset.src = `img/pages/${p.id}-${String(n).padStart(2, "0")}.webp`; im.alt = ""; im.draggable = false; im.dataset.page = n; f.append(im); } return f; };
    const inner = board(); inner.append(this.plate(p)); this.leaves = [leaf(el("div", "cover", this.board), inner, 0)]; for (let n = 1; n <= p.pages; n += 2) this.leaves.push(leaf(page(n), page(n + 1), this.leaves.length)); for (const l of this.leaves.slice(1)) l.classList.add("paper");
    const back = board(); back.classList.add("rear"); this.book = el("div", "book", el("div", "spineface", this.art), back, el("div", "edges"), ...this.leaves); this.stage.replaceChildren(this.book);
  }
  fetch(im) {   // without internet, a page that was never opened says so, and comes when the connection does
    const src = im.dataset.src; im.removeAttribute("data-src"); im.src = src;
    im.onerror = () => { const n = el("p", "lost", this.t("lost")); im.hidden = true; im.after(n); addEventListener("online", () => { n.remove(); im.hidden = false; im.src = src; }, { once: true }); };
  }
  plate(p) {
    const t = this.t, n = el("div", "plate"), h = el("h2", "", p.name), s = el("p", "sub", p.title); h.id = "book-name"; if (p.lang) s.lang = p.lang;
    const go = el("p", "go", link(paper(p), t("read")), link(paper(p) + p.pdf, "PDF"), link(site(p), t("project"))); n.append(h, s, el("p", "", p.about[t.lang()]), el("p", "gild", p.gold[t.lang()]), go); return n;
  }
  relabel() { if (!this.open) return; const o = this.book.querySelector(".plate"); o.replaceWith(this.plate(this.paper)); this.fit(); this.status(); }

  place(now) {   // set every leaf where `side` says
    const n = this.turned, N = this.leaves.length; this.book.style.setProperty("--shift", (this.single ? (this.side % 2 ? .5 : -.5) : n ? 0 : -.5) * this.w + "px"); this.book.classList.toggle("now", !!now || calm());
    this.leaves.forEach((l, i) => { const t = i < n; l.style.transform = `translateZ(${(t ? i : N - i) * .6 + 1}px) rotateY(${t ? -180 : 0}deg)`; l.children[0].inert = i !== n; l.children[1].inert = i !== n - 1; });
    for (const im of this.book.querySelectorAll("img[data-src]")) if (Math.abs(+im.dataset.page + 1 - (this.single ? this.side : n * 2 - .5)) <= 3.6) { this.fetch(im); }
    this.glass(false); this.status();
  }
  status() {
    const s = this.side, P = this.paper.pages, a = this.single ? s - 1 : this.turned * 2 - 2, b = this.single ? a : Math.min(P, a + 1), t = this.t, one = Math.max(1, a);
    this.where.textContent = s === 0 ? this.paper.name : a === 0 && this.single ? this.paper.name : one >= b ? t("page", b, P) : t("pages", one, b, P);
    this.b.prev.disabled = s === 0; this.b.next.disabled = this.single ? s >= this.last() : this.turned >= Math.floor((this.last() + 1) / 2);
    this.b.back.textContent = t("back"); this.b.glass.textContent = t(this.holding ? "drop" : "glass"); this.b.glass.setAttribute("aria-pressed", !!this.holding); this.b.glass.disabled = s === 0 || (this.single && s === 1); this.b.lamp.textContent = t(this.isLit() ? "off" : "on"); this.b.prev.setAttribute("aria-label", t("prev")); this.b.next.setAttribute("aria-label", t("next")); this.b.loupe.setAttribute("aria-label", t("glass"));
    for (const im of this.book.querySelectorAll("img")) im.alt = t("page", im.dataset.page, P);
  }

  from(r) {   // the closed book seen from its spine, exactly over its place on the shelf
    if (!r || r.top > innerHeight - 40 || r.top + r.height < 40) return `translate(${-this.w / 2}px, ${innerHeight * .9}px) rotateX(30deg)`;
    const o = this.stage.getBoundingClientRect(), s = r.height / this.h; return `translate(${r.left + r.width / 2 - o.left - o.width / 2 + this.T * s / 2}px, ${r.top + r.height / 2 - o.top - o.height / 2}px) scale(${s}) rotateY(90deg)`;
  }
  fly(r, home) {
    if (calm()) return Promise.resolve(); const rest = `translate(${-this.w / 2}px, 0px) scale(1) rotateY(0deg)`, f = this.from(r), k = home ? [{ transform: rest }, { transform: f }] : [{ transform: f }, { transform: rest }];
    this.canvas.animate(home ? [{ opacity: 1, offset: .2 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1, offset: .7 }, { opacity: 1 }], { duration: FLY, fill: "both" }); return this.book.animate(k, { duration: FLY, easing: "cubic-bezier(.55,.05,.25,1)", fill: "both" }).finished.then((a) => a.cancel()).catch(() => {});
  }
  async show(p, i, rect, lifted) {
    this.open = this.busy = true; this.side = 0; this.holding = false; this.build(p, i); this.d.classList.add("flying"); this.d.showModal(); this.size(); this.paint(); this.place(true); const flight = this.fly(rect); lifted?.(); await flight;
    if (!this.open || this.leaving) return;   // put back in mid-flight
    this.d.classList.remove("flying"); this.busy = false; this.book.getBoundingClientRect(); this.go(this.single ? 1 : 2); this.b.next.focus({ preventScroll: true });
  }
  async hide(rect, landed) {
    if (!this.open || this.leaving) return; this.leaving = true; this.glass(false); const was = this.turned; this.busy = true; this.side = 0; this.place(); this.d.classList.add("flying"); if (was && !calm()) await new Promise((r) => setTimeout(r, TURN)); await this.fly(rect(), true);
    landed?.(); this.canvas.getAnimations().forEach((a) => a.cancel()); this.open = this.busy = this.leaving = false; this.d.close(); this.d.classList.remove("flying"); this.stage.replaceChildren(); this.onClosed();
  }

  glass(on) { on = !!on && this.side > (this.single ? 1 : 0); if (on === !!this.holding) return; this.holding = on; this.d.classList.toggle("holding", on); this.lens.hidden = !on; this.paint(); this.status(); if (on) { const r = this.stage.getBoundingClientRect(); this.look({ clientX: r.left + r.width * (this.single ? .5 : .72), clientY: r.top + r.height * .34 }); } }
  look(e) {
    const touch = e.pointerType === "touch", x = e.clientX, y = e.clientY - (touch ? 110 : 0), L = this.lens, R = L.offsetWidth / 2; L.style.transform = `translate(${x - R}px, ${y - R}px)`;
    const im = [...this.book.querySelectorAll(".face:not([inert]) img")].find((m) => { const r = m.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }), g = L.firstElementChild; if (!im) { g.style.backgroundImage = "none"; return; }
    const r = im.getBoundingClientRect(), z = Math.max(2, Math.min(3, im.naturalHeight / r.height || 2.4)), D = g.clientWidth / 2; g.style.backgroundImage = `url("${im.src}")`; g.style.backgroundSize = `${r.width * z}px ${r.height * z}px`; g.style.backgroundPosition = `${D - (x - r.left) * z}px ${D - (y - r.top) * z}px`;
  }
}
