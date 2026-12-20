// Smart inventory. The shop sends anonymous counts (no names, no ids, no cookies): which items were seen in a list,
// opened, saved, tried on or put in a bag, and what people searched for. The team sees what to keep, what to swap
// out, what people want that the shop doesn't have, and can hide items from the shop without a rebuild.
import CATALOG from './catalog.json';
import { one, all, run, batch, limit } from './db.js';
import { fail, now, jparse } from './util.js';
import { searchStmts } from './demand.js';
import { openHubs } from './pricing.js';

// products kept off the shop for payment-provider compliance start hidden; the team can show any of them again
// (row.shown remembers those), and hide them again later
import COMPLIANCE from './compliance.json';
export const complianceWhy = id => (COMPLIANCE.hidden || {})[id] || null;
let HIDDEN = new Set(), CAP = 0, cache = { at: 0, row: null };
function apply(row) {
  const shown = new Set((row && row.shown) || []);
  const ids = [...((row && row.hidden) || []), ...Object.keys(COMPLIANCE.hidden || {}).filter(id => !shown.has(id))];
  HIDDEN = new Set(ids.filter(id => CATALOG.products[id])); CAP = +(row && row.cap) || 0;
}
export async function loadInv(env, fresh) {
  if (!env.DB) return;
  if (!fresh && cache.row !== null && Date.now() - cache.at < 15e3) return apply(cache.row);
  let row = {};
  try { const r = await one(env, 'SELECT v FROM meta WHERE k = ?', 'inv'); row = r ? JSON.parse(r.v) : {}; } catch (e) { row = {}; }
  cache = { at: Date.now(), row }; apply(row);
}
export const isHidden = id => HIDDEN.has(id);
export const hiddenList = () => [...HIDDEN];
async function saveRow(env, row) {
  await run(env, 'INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'inv', JSON.stringify(row));
  cache = { at: Date.now(), row }; apply(row);
}

const day = t => new Date(t).toISOString().slice(0, 10);
const COLS = ['imp', 'views', 'adds', 'saves', 'tries'], MAXES = [1, 5, 5, 3, 5];
// a search becomes a demand signal; anything that looks like an email or a phone number is dropped
export function cleanQuery(q) {
  q = String(q || '').slice(0, 120);
  if (/@|www\.|https?:/i.test(q) || /\d{5,}/.test(q.replace(/[\s().+-]/g, ''))) return null;
  q = q.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}\s'&-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (q.length < 2) return null;
  return q;
}
export async function ingest(env, req, raw) {
  const ip = req.headers.get('cf-connecting-ip') || 'x';
  if (!(await limit(env, 'nyt:' + ip, 180, 3600e3))) return { ok: true };
  let b; try { b = JSON.parse(String(raw).slice(0, 24000)); } catch (e) { fail(400, 'bad_json'); }
  const d = day(now()), reg = ['MW', 'ZW'].includes(b && b.reg) ? b.reg : '', stmts = [];
  const prods = b && b.p && typeof b.p === 'object' ? Object.entries(b.p).slice(0, 160) : [];
  for (const [id, arr] of prods) {
    if (!CATALOG.products[id] || !Array.isArray(arr)) continue;
    const v = COLS.map((_, i) => Math.max(0, Math.min(MAXES[i], Math.floor(+arr[i] || 0))));
    if (!v.some(Boolean)) continue;
    stmts.push([`INSERT INTO product_stats (day, id, reg, imp, views, adds, saves, tries) VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(day, id, reg) DO UPDATE SET imp = imp + excluded.imp, views = views + excluded.views, adds = adds + excluded.adds, saves = saves + excluded.saves, tries = tries + excluded.tries`, d, id, reg, ...v]);
  }
  const seen = new Set();
  for (const s of (Array.isArray(b && b.s) ? b.s : []).slice(0, 8)) {
    const q = cleanQuery(Array.isArray(s) ? s[0] : s); if (!q || seen.has(q)) continue; seen.add(q);
    stmts.push(['INSERT INTO search_stats (day, q, reg, n, zero) VALUES (?,?,?,1,?) ON CONFLICT(day, q, reg) DO UPDATE SET n = n + 1, zero = excluded.zero', d, q, reg, Array.isArray(s) && s[1] ? 1 : 0]);
  }
  stmts.push(...(await searchStmts(env, b, d, reg).catch(() => [])));
  if (stmts.length) await batch(env, stmts);
  return { ok: true, n: stmts.length };
}

/* ---------------- the team's view ---------------- */
export const VERDICT = {
  hidden: 'Hidden from the shop',
  star: 'Star: keep it in front',
  rising: 'Rising: more people every week',
  price: 'Looked at, rarely bagged: check the price or photos',
  bagged: 'Put in bags, not bought: follow up or ease the price',
  swap: 'Swap out: shown a lot, little interest',
  keep: 'Doing fine',
  learning: 'Not enough views yet to judge'
};
const pct = (a, b) => b ? a / b : null;
export async function report(env, url) {
  await loadInv(env, true);
  const days = Math.min(180, Math.max(7, +url.searchParams.get('days') || 30)), reg = ['MW', 'ZW'].includes(url.searchParams.get('reg')) ? url.searchParams.get('reg') : '';
  const t = now(), since = day(t - (days - 1) * 864e5), prevSince = day(t - (2 * days - 1) * 864e5), R = reg ? ' AND reg = ?' : '', ra = reg ? [reg] : [];
  const [cur, prev, first, ords, srch, srchPrev, reqs] = await Promise.all([
    all(env, `SELECT id, SUM(imp) imp, SUM(views) views, SUM(adds) adds, SUM(saves) saves, SUM(tries) tries FROM product_stats WHERE day >= ?${R} GROUP BY id`, since, ...ra),
    all(env, `SELECT id, SUM(views) views, SUM(adds) adds FROM product_stats WHERE day >= ? AND day < ?${R} GROUP BY id`, prevSince, since, ...ra),
    all(env, 'SELECT id, MIN(day) d FROM product_stats GROUP BY id'),
    all(env, `SELECT items, region, usd, created FROM orders WHERE created > ? AND status NOT IN ('cancelled','awaiting_payment')${reg ? ' AND region = ?' : ''}`, t - 2 * days * 864e5, ...ra),
    all(env, `SELECT q, SUM(n) n, MAX(zero) zero FROM search_stats WHERE day >= ?${R} GROUP BY q ORDER BY n DESC LIMIT 60`, since, ...ra),
    all(env, `SELECT q, SUM(n) n FROM search_stats WHERE day >= ? AND day < ?${R} GROUP BY q`, prevSince, since, ...ra),
    all(env, 'SELECT id, descr, link, hub, region, created, status FROM requests WHERE created > ? ORDER BY created DESC LIMIT 40', t - days * 864e5)
  ]);
  const C = Object.fromEntries(cur.map(r => [r.id, r])), P0 = Object.fromEntries(prev.map(r => [r.id, r])), F = Object.fromEntries(first.map(r => [r.id, r.d]));
  const sold = {}, soldPrev = {}, cut = t - days * 864e5;
  for (const o of ords) for (const it of jparse(o.items, [])) { const m = o.created > cut ? sold : soldPrev, s = m[it.id] || (m[it.id] = { units: 0, usd: 0 }); s.units += +it.qty || 0; s.usd += +it.usd || 0; }
  const open = openHubs(env).join(',');
  const rows = Object.entries(CATALOG.products).map(([id, p]) => {
    const c = C[id] || {}, pv = P0[id] || {}, s = sold[id] || { units: 0, usd: 0 };
    const imp = c.imp || 0, views = c.views || 0, adds = c.adds || 0, saves = c.saves || 0, tries = c.tries || 0;
    const score = views + 2 * saves + 2 * tries + 4 * adds + 10 * s.units;
    return { id, n: p.n, cat: p.cat, hub: p.hub, open: open.includes(p.hub), regions: p.r, hidden: HIDDEN.has(id), why: HIDDEN.has(id) ? complianceWhy(id) : null, imp, views, adds, saves, tries, units: s.units, usd: Math.round(s.usd * 100) / 100,
      prevViews: pv.views || 0, unitsPrev: (soldPrev[id] || {}).units || 0, first: F[id] || null, score, ctr: pct(views, imp), atc: pct(adds, views), enough: imp >= 40 || views >= 8 || adds >= 3 || saves >= 3 || s.units > 0 };
  });
  // percentile of interest among items with enough data, in the stores that are open
  const judged = rows.filter(r => r.enough && r.open && !r.hidden).sort((a, b) => a.score - b.score);
  // ranks only mean something once enough items have data
  judged.forEach((r, i) => { r.pct = judged.length >= 10 ? i / (judged.length - 1) : 0.5; });
  for (const r of rows) {
    r.verdict = r.hidden ? 'hidden' : !r.enough ? 'learning'
      : r.units >= 2 ? 'star'
      : r.adds >= 4 && r.units === 0 ? 'bagged'
      : r.pct >= 0.85 ? 'star'
      : r.views >= 8 && r.views >= 1.8 * (r.prevViews + 1) ? 'rising'
      : r.views >= 15 && r.adds / r.views < 0.04 && r.units === 0 ? 'price'
      : r.pct <= 0.2 && r.imp >= 80 && r.units === 0 ? 'swap' : 'keep';
  }
  // categories: share of interest against share of the range; a positive gap means bring in more
  const cats = {}, inOpen = rows.filter(r => r.open && !r.hidden), tot = inOpen.reduce((a, r) => a + r.score, 0) || 1;
  for (const r of inOpen) { const c = cats[r.cat] || (cats[r.cat] = { cat: r.cat, products: 0, views: 0, adds: 0, units: 0, score: 0, prevViews: 0 }); c.products++; c.views += r.views; c.adds += r.adds; c.units += r.units; c.score += r.score; c.prevViews += r.prevViews; }
  const catList = Object.values(cats).map(c => ({ ...c, demand: c.score / tot, range: c.products / (inOpen.length || 1) })).map(c => ({ ...c, gap: c.demand - c.range })).sort((a, b) => b.gap - a.gap);
  const pq = Object.fromEntries(srchPrev.map(r => [r.q, r.n]));
  const searches = srch.map(r => ({ q: r.q, n: r.n, zero: !!r.zero, prev: pq[r.q] || 0 }));
  const live = inOpen.length, cap = CAP, over = cap ? Math.max(0, live - cap) : 0;
  // what to rotate out first: least interest with enough data, never stars or risers
  // never anything that sold, is rising or is sitting in bags; least interest for how often it was shown goes first
  const swapOrder = rows.filter(r => r.open && !r.hidden && r.units === 0 && r.unitsPrev === 0 && r.imp >= 15 && !['star', 'rising', 'bagged'].includes(r.verdict))
    .sort((a, b) => (b.verdict === 'swap') - (a.verdict === 'swap') || a.score / Math.max(a.imp, 20) - b.score / Math.max(b.imp, 20) || b.imp - a.imp).slice(0, Math.max(over, 12)).map(r => r.id);
  const sum = k => rows.reduce((a, r) => a + r[k], 0);
  return { days, reg, at: t, cap, live, over, hidden: [...HIDDEN], by: (cache.row || {}).by || null,
    totals: { imp: sum('imp'), views: sum('views'), adds: sum('adds'), saves: sum('saves'), units: sum('units'), prevViews: sum('prevViews'), unitsPrev: sum('unitsPrev'), searches: searches.reduce((a, s) => a + s.n, 0), zero: searches.filter(s => s.zero).reduce((a, s) => a + s.n, 0) },
    rows, cats: catList, searches, swapOrder, verdicts: VERDICT,
    requests: reqs.map(r => ({ id: r.id, text: String(r.descr || r.link || '').slice(0, 120), hub: r.hub, region: r.region, at: r.created, status: r.status })) };
}
export async function setHidden(env, who, ids, hide) {
  await loadInv(env, true);
  const row = { ...(cache.row || {}) }, set = new Set(row.hidden || []), list = (Array.isArray(ids) ? ids : []).filter(id => CATALOG.products[id]).slice(0, 300);
  if (!list.length) fail(400, 'no_items');
  const shown = new Set(row.shown || []);
  for (const id of list) { if (hide) { set.add(id); shown.delete(id); } else { set.delete(id); if (complianceWhy(id)) shown.add(id); } }
  Object.assign(row, { hidden: [...set], shown: [...shown], by: who, at: now() });
  await saveRow(env, row);
  return { hidden: [...HIDDEN], changed: list };
}
export async function setCap(env, who, cap) {
  await loadInv(env, true);
  const n = Math.floor(+cap || 0); if (n < 0 || n > 5000) fail(400, 'bad_cap', 'Between 0 (no limit) and 5000');
  const row = { ...(cache.row || {}), cap: n, by: who, at: now() };
  await saveRow(env, row);
  return { cap: n };
}
// keep about six months of counts
export async function invTidy(env) {
  const h = new Date(now()).getUTCHours(); if (h !== 2) return;
  const old = day(now() - 190 * 864e5);
  await run(env, 'DELETE FROM product_stats WHERE day < ?', old); await run(env, 'DELETE FROM search_stats WHERE day < ?', old);
}
