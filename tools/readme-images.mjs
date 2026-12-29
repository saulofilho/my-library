// Take the pictures of the README (img/readme/) from the running site. Needs Chrome, ffmpeg, cwebp, the server on port
// 9543 and paper-kit beside this repository.
import { execFileSync as run } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openChrome, sleep } from "../../paper-kit/tools/chrome.mjs";

const out = join(import.meta.dirname, "../img/readme"), tmp = mkdtempSync(join(tmpdir(), "shelf-")), url = "http://localhost:9543/";
mkdirSync(out, { recursive: true });

const cameras = [];
async function camera() {
  const c = await openChrome(); cameras.push(c);
  const js = async (e) => { const r = (await c.send("Runtime.evaluate", { expression: `(async()=>{const wait=(ms)=>new Promise(r=>setTimeout(r,ms));${e}})()`, awaitPromise: true, returnByValue: true })).result; if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; };
  const size = (width, height, scale = 1) => c.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: width < 600 });
  const snap = async (file) => writeFileSync(file, Buffer.from((await c.send("Page.captureScreenshot", { format: "png" })).result.data, "base64"));
  const webp = async (name) => { const f = join(tmp, name + ".png"); await snap(f); run("cwebp", ["-quiet", "-q", "88", f, "-o", join(out, name + ".webp")]); console.log(name); };
  const open = async (hash = "", light = "on") => { await c.load(url); await js(`localStorage.setItem("estante-lang","en");localStorage.setItem("estante-light","${light}")`); await c.load("about:blank"); await c.load(url + hash); await sleep(hash ? 4000 : 1200); };
  return { c, js, size, snap, webp, open };
}

async function stills() {
  const { js, size, webp, open } = await camera(), next = `document.querySelector("[data-do=next]").click();await wait(1500)`;
  await size(1440, 900); const stand = (n) => `document.querySelector("[data-place=${n}]").click();await wait(1800)`;
  await open(); await sleep(1500); await webp("room"); await js(stand("corner")); await webp("corner"); await js(`Math.random=()=>.5;${stand("desk")};await wait(3300)`); await webp("window");   // with the visitors in order, fireworks come first
  await open("", "off"); await sleep(1500); await webp("room-night");
  await size(1440, 1490);   // both shelves of books
  await open(); await js(`document.querySelector("#room").remove();await wait(300)`); await webp("shelf");
  await size(1440, 900);
  await open("#germinate"); await webp("desk");
  await js(next);
  await js(`document.querySelector("[data-do=glass]").click();const r=document.querySelector(".face:not([inert]) img").getBoundingClientRect();document.querySelector(".stage").dispatchEvent(new PointerEvent("pointermove",{bubbles:true,clientX:r.left+r.width*.45,clientY:r.top+r.height*.35,pointerType:"mouse"}));await wait(400)`); await webp("glass");
}

async function phoneAndCovers() {
  const { js, size, webp, open } = await camera();
  await size(390, 844, 2); await open(); await sleep(1500); await webp("phone-room"); await js(`document.querySelector("#case").scrollIntoView();await wait(500)`); await webp("phone-shelf"); await open("#caipora"); await webp("phone-desk");
  await size(1760, 1290); await open();
  await js(`const {PAPERS}=await import("/js/papers.js"),{cover}=await import("/js/covers.js"),{spine}=await import("/js/bindings.js");const d=document.createElement("div");d.style.cssText="position:fixed;inset:0;z-index:99;background:#140a06;display:grid;grid-template-columns:repeat(5,auto);justify-content:space-evenly;align-content:space-evenly;align-items:end";PAPERS.forEach((p,i)=>{const n=cover(p,i,spine(p,i).height);n.style.cssText="width:"+n.width*2+"px;image-rendering:pixelated;box-shadow:0 8px 18px #000";d.append(n)});document.body.append(d);await wait(300)`); await webp("covers");
}

// a book leaves the shelf, opens and turns a page: the animations run five times slower, and the film is sped back up
async function film() {
  const { c, js, size, snap, open } = await camera(), SLOW = 5, list = [];
  await size(1200, 750); await open(); await c.send("Animation.enable"); await c.send("Animation.setPlaybackRate", { playbackRate: 1 / SLOW });
  const start = Date.now(), cue = [[4000, `location.hash="lagerstatte"`], [20000, `document.querySelector("[data-do=next]").click()`]];
  while (Date.now() - start < 29000) {
    if (cue.length && Date.now() - start > cue[0][0]) await js(cue.shift()[1]);
    const f = join(tmp, `f${String(list.length).padStart(4, "0")}.png`), at = Date.now(); await snap(f); list.push([f, at]); await sleep(60);
  }
  writeFileSync(join(tmp, "list.txt"), list.map(([f, at], i) => `file '${f}'\nduration ${(((list[i + 1]?.[1] ?? at + 6000) - at) / 1000 / SLOW).toFixed(4)}\n`).join("") + `file '${list.at(-1)[0]}'\n`);
  run("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(tmp, "list.txt"), "-vf", "fps=14,scale=800:-1:flags=area,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=none:diff_mode=rectangle", join(out, "open.gif")]);
  console.log("open.gif", list.length, "frames");
}

let code = 0;
const parts = { stills, covers: phoneAndCovers, film }, want = process.argv.slice(2);   // e.g. `node tools/readme-images.mjs covers`; all of them without a name
try { await Promise.all(Object.keys(parts).filter((n) => !want.length || want.includes(n)).map((n) => parts[n]())); } catch (e) { console.error(e); code = 1; }
for (const c of cameras) c.send("Browser.close");
await sleep(500); process.exit(code);
