import { PAPERS } from "./papers.js";
import { Bookcase } from "./bookcase.js";
import { Reader } from "./reader.js";

const $ = (s) => document.querySelector(s), root = document.documentElement;
const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} }, load = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const T = {
  en: { take: "Open %1", off: "Lamp off", on: "Lamp on", read: "Read as a web page", project: "The project", back: "Put it back", prev: "Previous page", next: "Next page", glass: "Magnifying glass", drop: "Put the glass down", page: "Page %1 of %2", pages: "Pages %1 and %2 of %3", swap: "Português",
    title: "Estante: fourteen papers on a library shelf", lead: "The fourteen papers", intro: "Take one from the shelf above, or from a card here. It opens on the desk, and every page turns.", facts: "%1 pages, %2 words", open: "Open on the desk", how: "Reading a spine",
    h1: "A thicker book has more pages and a taller one has more words. The gold on the leather is never ornament alone: it is something the paper measured, drawn dot by dot from its data.", h2: "The untitled volumes around them are only company.",
    foot: "By Saulo Filho. More work in the", folio: "portfolio", after: "Inspired by", type: "Spine letters: MARQUEE and PRECINCT, from COLD CASE." },
  pt: { take: "Abrir %1", off: "Apagar a luz", on: "Acender a luz", read: "Ler como página web", project: "O projeto", back: "Devolver à estante", prev: "Página anterior", next: "Próxima página", glass: "Lupa", drop: "Soltar a lupa", page: "Página %1 de %2", pages: "Páginas %1 e %2 de %3", swap: "English",
    title: "Estante: catorze papers em uma prateleira de biblioteca", lead: "Os catorze papers", intro: "Pegue um na estante acima ou em uma ficha aqui. Ele abre sobre a mesa, e todas as páginas viram.", facts: "%1 páginas, %2 palavras", open: "Abrir sobre a mesa", how: "Como ler uma lombada",
    h1: "O livro mais grosso tem mais páginas e o mais alto tem mais palavras. O ouro no couro nunca é só enfeite: é algo que o paper mediu, desenhado ponto a ponto a partir dos dados.", h2: "Os volumes sem título em volta estão ali só de companhia.",
    foot: "Por Saulo Filho. Mais trabalhos no", folio: "portfolio", after: "Inspirado em", type: "Letras das lombadas: MARQUEE e PRECINCT, do COLD CASE." },
};
let lang = load("estante-lang") ?? ((navigator.language || "en").toLowerCase().startsWith("pt") ? "pt" : "en"), lit = load("estante-light") !== "off";
if (!T[lang]) lang = "en";
const t = (k, ...a) => a.reduce((s, v, i) => s.replace(`%${i + 1}`, v), T[lang][k]); t.lang = () => lang;

const reader = new Reader($("#table"), { t, isLit: () => lit, onLight: toggle, onAsk: leave, onClosed: () => { const i = last; last = -1; (cameFrom ?? shelf.btn[i])?.focus({ preventScroll: true }); cameFrom = null; sync(); } });
const shelf = new Bookcase($("#case"), PAPERS, { on: lit, onLight: toggle, onPick: (i) => { location.hash = PAPERS[i].id; } });
let last = -1, pushed = false, cameFrom = null;

function toggle() { lit = !lit; save("estante-light", lit ? "on" : "off"); shelf.light(lit); if (reader.open) { reader.paint(); reader.status(); } words(); }
function words() {
  root.lang = lang === "pt" ? "pt-BR" : "en"; document.title = t("title"); $("#lamp").textContent = t(lit ? "off" : "on"); $("#lang").textContent = t("swap"); $("#lang").lang = lang === "pt" ? "en" : "pt-BR";
  for (const n of document.querySelectorAll("[data-t]")) n.textContent = t(n.dataset.t);
  shelf.btn.forEach((b, i) => b.setAttribute("aria-label", t("take", PAPERS[i].name))); shelf.lampBtn.setAttribute("aria-label", t(lit ? "off" : "on"));
  for (const c of document.querySelectorAll(".card")) { const p = PAPERS.find((q) => q.id === c.dataset.id), n = c.querySelectorAll("[data-c]"); for (const e of n) e.textContent = { about: p.about[lang], facts: t("facts", p.pages, p.words.toLocaleString(root.lang)), open: t("open"), read: t("read") }[e.dataset.c]; }
}
// the address says which book is on the desk, so a link can point at one and Back puts it away
function leave() { if (pushed) { pushed = false; history.back(); } else { history.replaceState(null, "", location.pathname + location.search); sync(); } }
function sync() {
  const i = PAPERS.findIndex((p) => "#" + p.id === location.hash);
  if (reader.open) { if (i !== last) reader.hide(() => shelf.rect(last), () => shelf.take(-1)); return; }
  if (i < 0) return; last = i; const r = shelf.rect(i); reader.show(PAPERS[i], i, r, () => shelf.take(i));
}
addEventListener("hashchange", () => { pushed = PAPERS.some((p) => "#" + p.id === location.hash); sync(); });
document.addEventListener("click", (e) => { const a = e.target.closest('a[href^="#"]'); if (a) cameFrom = a; });
$("#lamp").onclick = toggle; $("#lang").onclick = () => { lang = lang === "pt" ? "en" : "pt"; save("estante-lang", lang); words(); reader.relabel(); };
let w = root.clientWidth; addEventListener("resize", () => { if (root.clientWidth !== w) { w = root.clientWidth; shelf.layout(); } });
words(); sync();
