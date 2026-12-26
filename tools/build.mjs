// Writes the catalogue cards into index.html, so the papers are there without JavaScript, and checks every paper's files.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { PAPERS, site } from "../js/papers.js";
const at = (p) => new URL("../" + p, import.meta.url), pages = readdirSync(at("img/pages")), esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
for (const p of PAPERS) { const n = pages.filter((f) => f.startsWith(p.id + "-") && f.endsWith(".webp")).length; if (n !== p.pages) throw new Error(`${p.id}: papers.js says ${p.pages} pages, img/pages has ${n}. Run tools/pages.sh ${p.id}`); for (const l of ["en", "pt"]) if (!p.about[l] || !p.gold[l]) throw new Error(`${p.id}: missing ${l} text`); }
const card = (p) => `      <li class="card" data-id="${p.id}"><h3><span>${p.name}</span><span data-c="facts">${p.pages} pages, ${p.words.toLocaleString("en")} words</span></h3><p class="sub"${p.lang ? ` lang="${p.lang}"` : ""}>${esc(p.title)}</p><p data-c="about">${esc(p.about.en)}</p><p class="go"><a href="#${p.id}" data-c="open">Open on the desk</a><a href="${site(p)}paper/" data-c="read">Read as a web page</a><a href="${site(p)}paper/${p.pdf}">PDF</a></p></li>`;
const f = at("index.html"), html = readFileSync(f, "utf8"), out = html.replace(/(<!-- cards:[^>]*-->)[\s\S]*?( *<!-- \/cards -->)/, (_, a, b) => `${a}\n    <ul class="cards">\n${PAPERS.map(card).join("\n")}\n    </ul>\n${b}`);
if (process.argv.includes("--check")) { if (out !== html) { console.error("index.html is out of date: run node tools/build.mjs"); process.exit(1); } } else writeFileSync(f, out);
console.log(`${PAPERS.length} papers, ${pages.length} pages`);
