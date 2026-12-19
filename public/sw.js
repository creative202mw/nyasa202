/* Nyasa202 app: opens instantly from the home screen and keeps working on a weak signal.
   Pages and code: network first (always the newest when online), the last copy when not.
   Photos: kept on the phone after the first view, so lists fill in at once and save data.
   Never touches the API, payments or the team area. */
const SHELL = 'ny-shell-v27', IMG = 'ny-img-v1', FONT = 'ny-font-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(['/', '/manifest.webmanifest', '/apple-touch-icon.png', '/img/icon/icon-192.png']).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // drop every cache this version doesn't use, including ones left by much older versions of the shop, then tell open
  // tabs that were showing an old copy to load the new one
  e.waitUntil(caches.keys().then(ks => { const old = ks.filter(k => ![SHELL, IMG, FONT].includes(k)); return Promise.all(old.map(k => caches.delete(k))).then(() => old.filter(k => !/^ny-(shell|img|font)-/.test(k)).length); })
    .then(n => self.clients.claim().then(() => n)).then(n => { if (!n) return; return self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => { try { c.navigate(c.url); } catch (x) {} })); }));
});
const timeout = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('slow')), ms); p.then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); }); });
async function netFirst(e, key, wait) {
  const c = await caches.open(SHELL), req = e.request;
  const net = fetch(req).then(async res => {
    if (res && res.ok && res.type === 'basic') {
      const k = key || req.url;
      // keep one copy of the shop's code: drop older versions when a new one arrives
      if (/\/app\.js/.test(k)) for (const old of await c.keys()) if (/\/app\.js/.test(old.url) && old.url !== k) c.delete(old);
      await c.put(k, res.clone());
    }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  try { return await timeout(net, wait); } catch (x) {
    const hit = (await c.match(key || req.url)) || (req.mode === 'navigate' ? await c.match('/') : null);
    if (hit) return hit;
    try { return await net; } catch (y) {
      return req.mode === 'navigate' ? new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nyasa202</title><body style="font:16px system-ui;display:grid;place-items:center;height:100vh;margin:0;background:#0E2A2D;color:#fff;text-align:center"><div><h1 style="font-size:22px">You’re offline</h1><p style="opacity:.8">Nyasa202 opens again as soon as you’re back online.</p><button onclick="location.reload()" style="font:inherit;padding:10px 18px;border-radius:12px;border:0;background:#2350D8;color:#fff">Try again</button></div>', { headers: { 'content-type': 'text/html; charset=utf-8' } }) : Response.error();
    }
  }
}
async function cacheFirst(e, name, max) {
  const c = await caches.open(name), hit = await c.match(e.request);
  if (hit) return hit;
  const res = await fetch(e.request);
  if (res && (res.ok || res.type === 'opaque')) {
    e.waitUntil(c.put(e.request, res.clone()).then(async () => { const ks = await c.keys(); for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]); }).catch(() => {}));
  }
  return res;
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    const p = u.pathname;
    if (p.startsWith('/api/') || p.startsWith('/team') || p === '/sw.js' || p.startsWith('/paid')) return;
    if (r.mode === 'navigate') return e.respondWith(netFirst(e, p === '/' || p === '/index.html' ? '/' : null, 3500));
    if (/\.(js|css|webmanifest)$/.test(p)) return e.respondWith(netFirst(e, null, 4500));
    if (p.startsWith('/img/') || p.startsWith('/i/')) return e.respondWith(cacheFirst(e, IMG, 500));
    return;
  }
  if (u.hostname === 'fonts.gstatic.com' || u.hostname === 'fonts.googleapis.com') e.respondWith(cacheFirst(e, FONT, 40));
});
