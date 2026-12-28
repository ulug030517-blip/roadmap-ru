/* Keeps a copy of the app on the phone, for weak internet.
   - The app and its content files: the newest from the internet; the saved copy when there is no answer in WAIT ms.
   - Word lists (words/A2.json?v=…): saved for good; a changed list has a new address.
   - Not touched: the server (another address), the PDFs, audio and video.
   To switch it off for everybody, publish a sw.js that deletes the cache and calls registration.unregister(). */
const CACHE = "rmr-app-v1", WAIT = 3000;
const SHELL = ["./", "config.js", "curious.js", "grammar.js", "gx_A1.js", "gx_A2.js", "gx_B1.js", "gx_B2.js", "gz_A1.js", "stories.js", "themes.js"];
const ROOT = new URL("./", self.location).href;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^rmr-app-/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const good = r => r && (r.ok || r.type === "opaque");
async function fresh(req, key, keepAlive) {
  const c = await caches.open(CACHE), old = await c.match(key);
  const net = fetch(req).then(r => { if (good(r)) keepAlive(c.put(key, r.clone()).catch(() => {})); return r; });
  if (!old) return net;
  keepAlive(net.catch(() => {}));
  return Promise.race([net.then(r => good(r) ? r : old, () => old), new Promise(ok => setTimeout(() => ok(old), WAIT))]);
}
async function forGood(req, keepAlive) {
  const c = await caches.open(CACHE), hit = await c.match(req.url);
  if (hit) return hit;
  const r = await fetch(req);
  if (good(r)) {
    const copy = r.clone(), path = req.url.split("?")[0];
    keepAlive(c.keys().then(ks => Promise.all(ks.filter(k => k.url.split("?")[0] === path).map(k => c.delete(k)))).then(() => c.put(req.url, copy)).catch(() => {}));
  }
  return r;
}
self.addEventListener("fetch", e => {
  const req = e.request, url = req.url.split("#")[0], path = url.split("?")[0];
  if (req.method !== "GET") return;
  const more = p => { try { e.waitUntil(p); } catch (err) {} };
  if (req.headers.has("range")) return;
  if (path === "https://telegram.org/js/telegram-web-app.js") { e.respondWith(fresh(req, path, more)); return; }
  if (path.indexOf(ROOT) !== 0 || /\.(pdf|mp3|m4a|mp4)$/.test(path) || /\/sheets\//.test(path)) return;
  if (/\/words\/[^/]+\.json$/.test(path) && /\?v=/.test(url)) { e.respondWith(forGood(req, more)); return; }
  e.respondWith(fresh(req, path === ROOT + "index.html" ? ROOT : path, more));
});
