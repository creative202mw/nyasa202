// Product photos for the wider catalogue are served from our own address (/i/<item>/<n>.jpg), so shoppers never see
// where an item comes from. The worker fetches the photo once from the supplier's image server and caches it at the edge.
import { all, run, batch } from './db.js';
import { fail, json } from './util.js';

const ORIGIN = 'https://cdn.dsmcdn.com';
const SIZES = [400, 800];
// a one-off key for loading the photo list from the team's browser; only its fingerprint lives here
const INGEST_HASH = 'c656f7cc3c2ad79470d1e13e623b1ce14cf8bb7e40cb33758faee4f7738d2b79';
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const ID = /^tr-[a-z0-9-]{2,48}$/, PATH = /^ty\d{1,5}\/[A-Za-z0-9_./-]{10,180}\.(jpg|jpeg|png|webp)$/;

export async function ingest(env, req) {
  const b = await req.json().catch(() => ({}));
  if (!b || typeof b.key !== 'string' || (await sha(b.key)) !== INGEST_HASH) fail(403, 'forbidden');
  const map = b.map && typeof b.map === 'object' ? Object.entries(b.map).slice(0, 600) : [];
  const st = [];
  for (const [id, paths] of map) {
    if (!ID.test(id) || !Array.isArray(paths)) continue;
    const ok = paths.filter(p => typeof p === 'string' && PATH.test(p) && !p.includes('..')).slice(0, 4);
    if (ok.length) st.push(['INSERT INTO img_map (id, paths) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET paths = excluded.paths', id, JSON.stringify(ok)]);
  }
  for (let i = 0; i < st.length; i += 50) await batch(env, st.slice(i, i + 50));
  return json({ saved: st.length });
}
export async function photo(req, env, ctx, url) {
  const m = url.pathname.match(/^\/i\/(tr-[a-z0-9-]{2,48})\/([1-4])\.jpg$/); if (!m) return new Response('Not found', { status: 404 });
  const w = SIZES.includes(+url.searchParams.get('w')) ? +url.searchParams.get('w') : 800;
  const key = new Request(`${url.origin}/i/${m[1]}/${m[2]}.jpg?w=${w}`), cache = caches.default;
  const hit = await cache.match(key); if (hit) return hit;
  const rows = await all(env, 'SELECT paths FROM img_map WHERE id = ?', m[1]).catch(() => []);
  const paths = rows[0] ? JSON.parse(rows[0].paths) : []; const p = paths[+m[2] - 1];
  if (!p) return new Response('Not found', { status: 404, headers: { 'cache-control': 'public, max-age=300' } });
  const up = await fetch(`${ORIGIN}/mnresize/${w}/-/${p}`, { cf: { cacheTtl: 2592000, cacheEverything: true } }).catch(() => null);
  if (!up || !up.ok) return new Response('Not found', { status: 404, headers: { 'cache-control': 'public, max-age=120' } });
  const res = new Response(up.body, { headers: { 'content-type': up.headers.get('content-type') || 'image/jpeg', 'cache-control': 'public, max-age=2592000, immutable', 'x-content-type-options': 'nosniff' } });
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
export const photoCount = async env => ((await all(env, 'SELECT COUNT(*) n FROM img_map').catch(() => [{ n: 0 }]))[0] || {}).n || 0;
