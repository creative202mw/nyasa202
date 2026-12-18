// Member deals: each week a set of shop items costs a little less for signed-in members. The server picks them
// (popular items first, mixed across departments, the same all week), the shop shows them, and checkout charges them.
// The team sets how many and how much off (Team Hub → Store settings → Member deals); 0 turns them off.
import CATALOG from './catalog.json';
import { one, all, run } from './db.js';
import { now, jparse, sha256hex } from './util.js';
import { storeSet } from './store.js';
import { isHidden } from './inv.js';
import { openHubs } from './pricing.js';

const IST = 3 * 3600e3;
// the week starts on Monday, Istanbul time
export const weekOf = t => { const d = new Date(t + IST), dow = (d.getUTCDay() + 6) % 7; return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow)).toISOString().slice(0, 10); };
const weekEnd = w => Date.parse(w + 'T00:00:00Z') - IST + 7 * 864e5;
let MD = { w: '', ids: new Set(), pct: 0, at: 0, key: '' };
export async function loadDeals(env) {
  if (!env.DB) return;
  const s = storeSet(), N = Math.max(0, Math.min(60, Math.floor(+s.memberN || 0))), pct = Math.max(0, Math.min(20, +s.memberPct || 0)), w = weekOf(now()), key = `${w}|${N}|${pct}`;
  if (MD.key === key && Date.now() - MD.at < 60e3) return;
  if (!N || !pct || String(env.NO_MEMBER_DEALS || '') === '1') { MD = { w, ids: new Set(), pct: 0, at: Date.now(), key: key + (env.NO_MEMBER_DEALS || '') }; return; }
  const m = await one(env, "SELECT v FROM meta WHERE k = 'mdeals'").catch(() => null), saved = jparse(m && m.v, {});
  let ids = saved.w === w && saved.n === N ? saved.ids : null;
  if (!ids) {
    const open = openHubs(env), ok = id => { const p = CATALOG.products[id]; return p && open.includes(p.hub) && p.r.includes('MW') && !isHidden(id); };
    const since = new Date(now() - 14 * 864e5).toISOString().slice(0, 10);
    const pop = (await all(env, 'SELECT id, SUM(adds) * 3 + SUM(saves) * 2 + SUM(views) AS s FROM product_stats WHERE day >= ? GROUP BY id ORDER BY s DESC LIMIT 150', since).catch(() => [])).map(r => r.id).filter(ok);
    const hash = async id => (await sha256hex(w + id)).slice(0, 8);
    const shuffle = async l => (await Promise.all(l.map(async id => [await hash(id), id]))).sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => x[1]);
    const popS = await shuffle(pop), rest = await shuffle(Object.keys(CATALOG.products).filter(id => ok(id) && !pop.includes(id)));
    // half from what people like, half from the rest, no more than a quarter from one department
    const pick = [], per = {}, cap = Math.max(3, Math.ceil(N / 4)), take = (l, upto) => { for (const id of l) { if (pick.length >= upto) break; const c = CATALOG.products[id].cat; if (pick.includes(id) || (per[c] || 0) >= cap) continue; pick.push(id); per[c] = (per[c] || 0) + 1; } };
    take(popS, Math.ceil(N / 2)); take(rest, N); take(popS, N);
    ids = pick;
    await run(env, 'INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'mdeals', JSON.stringify({ w, n: N, ids }));
  }
  MD = { w, ids: new Set(ids), pct, at: Date.now(), key };
}
export const memberDeal = id => (MD.pct && MD.ids.has(id) ? MD.pct : 0);
export const publicDeals = () => ({ w: MD.w, ids: [...MD.ids], pct: MD.pct, ends: MD.w ? weekEnd(MD.w) : 0 });
