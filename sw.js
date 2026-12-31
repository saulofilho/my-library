// Made by pwa-kit/build.mjs: do not edit by hand. Run it again after adding, removing or renaming files.
// Online, the site always wins and the stored copy is refreshed. Offline, or when a page takes over 4 s, the stored copy opens.
const PREFIX = "my-library-offline-", CACHE = PREFIX + "283cfd6e5315";
const FILES = [
 "css/style.css",
 "fonts/fonts.css",
 "fonts/libre-caslon-text-400-italic-latin-ext.woff2",
 "fonts/libre-caslon-text-400-italic-latin.woff2",
 "fonts/libre-caslon-text-400-latin-ext.woff2",
 "fonts/libre-caslon-text-400-latin.woff2",
 "fonts/libre-caslon-text-700-latin-ext.woff2",
 "fonts/libre-caslon-text-700-latin.woff2",
 "fonts/marquee.woff",
 "fonts/precinct.woff",
 "icons/180.png",
 "icons/192.png",
 "icons/512.png",
 "icons/mask.png",
 "img/icon.svg",
 "./",
 "js/app.js",
 "js/bindings.js",
 "js/bookcase.js",
 "js/covers.js",
 "js/data.js",
 "js/light.js",
 "js/paint.js",
 "js/papers.js",
 "js/pen.js",
 "js/props.js",
 "js/reader.js",
 "js/room.js",
 "js/scenes.js",
 "js/window.js",
 "manifest.webmanifest",
 "pwa.js"
];
const ours = new Set(FILES.map((f) => new URL(f, self.registration.scope).href));
const LAZY = new RegExp("/img/pages/.+\\.webp$"); // too heavy to store at once: kept after the first time
const stored = new Set(); // pages opened from the stored copy keep using it, so two versions never mix

self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE)
  .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
  .then(() => self.skipWaiting())));

// Other projects share this address: only delete old copies of this one.
self.addEventListener("activate", (e) => e.waitUntil(caches.keys()
  .then((names) => Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n))))
  .then(() => self.clients.claim())));

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url), key = u.origin + u.pathname.replace(/index\.html$/, "");
  if (e.request.method === "GET" && (ours.has(key) || LAZY.test(key))) e.respondWith(answer(e, key));
});

async function answer(e, key) {
  const cache = await caches.open(CACHE), copy = () => cache.match(key, { ignoreVary: true });
  if (stored.has(e.clientId)) { const r = await copy(); if (r) return r; }
  const net = fetch(e.request).then((r) => {
    if (r.status === 200) { const c = r.clone(); e.waitUntil(cache.put(key, c).catch(() => {})); }
    return r;
  });
  const page = e.request.mode === "navigate";
  try {
    return await (page ? Promise.race([net, new Promise((_, no) => setTimeout(no, 4000, new Error("slow")))]) : net);
  } catch (err) {
    const r = await copy();
    if (!r) return net;
    net.catch(() => {});
    if (page && e.resultingClientId) stored.add(e.resultingClientId);
    return r;
  }
}
