// Product photos for the wider catalogue are served from our own address (/i/<item>/<n>.jpg), so shoppers never see
// where an item comes from. The worker fetches the photo once from the supplier's image server and caches it at the edge.
import { all, run, batch } from './db.js';
import { json } from './util.js';

const ORIGIN = 'https://cdn.dsmcdn.com';
const SIZES = [400, 800];
import CATALOG from './catalog.json';
import { photoOf } from './offers.js';
const ID = /^tr-[a-z0-9-]{2,48}$/, PATH = /^ty\d{1,9}\/[A-Za-z0-9_./-]{10,180}\.(jpg|jpeg|png|webp)$/;

// The photo list for the wider range is loaded once from the team's browser. No key is needed: only items the shop
// already sells take photos, and only the first time (later calls never change a photo), so nobody can swap them.
export async function ingest(env, req) {
  const b = await req.json().catch(() => ({}));
  const map = b && b.map && typeof b.map === 'object' ? Object.entries(b.map).slice(0, 600) : [];
  const st = [];
  for (const [id, paths] of map) {
    if (!ID.test(id) || !id.startsWith('tr-n') || !CATALOG.products[id] || !Array.isArray(paths)) continue;
    const ok = paths.filter(p => typeof p === 'string' && PATH.test(p) && !p.includes('..')).slice(0, 4);
    if (ok.length >= 1) st.push(['INSERT INTO img_map (id, paths) VALUES (?, ?) ON CONFLICT(id) DO NOTHING', id, JSON.stringify(ok)]);
  }
  for (let i = 0; i < st.length; i += 50) await batch(env, st.slice(i, i + 50));
  return json({ took: st.length });
}
export async function photo(req, env, ctx, url) {
  const m = url.pathname.match(/^\/i\/(tr-[a-z0-9-]{2,48})\/([1-4])\.jpg$/); if (!m) return new Response('Not found', { status: 404 });
  const w = SIZES.includes(+url.searchParams.get('w')) ? +url.searchParams.get('w') : 800;
  const v = /^\d{1,6}$/.test(url.searchParams.get('v') || '') ? url.searchParams.get('v') : '';
  const key = new Request(`${url.origin}/i/${m[1]}/${m[2]}.jpg?w=${w}${v ? '&v=' + v : ''}`), cache = typeof caches !== 'undefined' ? caches.default : { match: async () => null, put: async () => {} };
  const hit = await cache.match(key); if (hit) return hit;
  const rows = await all(env, 'SELECT paths FROM img_map WHERE id = ?', m[1]).catch(() => []);
  const paths = rows[0] ? JSON.parse(rows[0].paths) : [];
  // items the team found for a shopper: an uploaded photo is served straight from the database
  if (m[1].startsWith('tr-f') && !paths[+m[2] - 1]) {
    const up = (await photoOf(env, m[1], +m[2])) || (paths[0] ? null : await photoOf(env, m[1], 1));
    if (up) { const res = new Response(up.body, { headers: { 'content-type': up.ct, 'cache-control': `public, max-age=${v ? 2592000 : 300}`, 'x-content-type-options': 'nosniff' } }); ctx.waitUntil(cache.put(key, res.clone())); return res; }
  }
  const p = paths[+m[2] - 1] || paths.find(Boolean); // a missing second photo shows the first, never a broken image
  if (!p) return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } });
  const up = await fetch(`${ORIGIN}/mnresize/${w}/-/${p}`, { cf: { cacheTtl: 2592000, cacheEverything: true } }).catch(() => null);
  if (!up || !up.ok) return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } });
  const res = new Response(up.body, { headers: { 'content-type': up.headers.get('content-type') || 'image/jpeg', 'cache-control': m[1].startsWith('tr-f') && !v ? 'public, max-age=300' : 'public, max-age=2592000, immutable', 'x-content-type-options': 'nosniff' } });
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
export const photoCount = async env => ((await all(env, 'SELECT COUNT(*) n FROM img_map').catch(() => [{ n: 0 }]))[0] || {}).n || 0;
