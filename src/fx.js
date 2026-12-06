// Exchange rates the team sets (per 1 US dollar). They decide what customers see and pay in that currency:
// kwacha prices, delivery and mobile money all use the team's kwacha rate. Card payments are charged from the
// dollar price (PayTR, in lira), so they never depend on these numbers. Customers never see a rate.
import CATALOG from './catalog.json';
import { fail, now } from './util.js';
import { one, run } from './db.js';

export const FX_CURS = { MWK: [500, 50000], GBP: [0.3, 3], EUR: [0.3, 3], ZAR: [3, 80] }; // allowed range per $1
let ACTIVE = {}, VERSION = 'base', cache = { at: 0, row: null };

export const baseRate = cur => CATALOG.cur[cur] ? CATALOG.cur[cur].rate : null;
export const rateOf = cur => ACTIVE[cur] || baseRate(cur);
export const fxVersion = () => VERSION;

function apply(row) {
  ACTIVE = {}; VERSION = 'base';
  if (row && row.rates) { for (const [k, v] of Object.entries(row.rates)) if (FX_CURS[k] && +v > 0) ACTIVE[k] = +v; VERSION = String(row.v || 'base'); }
}
// read once per request; a change reaches every server within 15 seconds (instantly on the one that saved it)
export async function loadFx(env, fresh) {
  if (!env.DB) return;
  if (!fresh && cache.row !== null && Date.now() - cache.at < 15e3) return apply(cache.row);
  let row = {};
  try { const r = await one(env, 'SELECT v FROM meta WHERE k = ?', 'fx'); row = r ? JSON.parse(r.v) : {}; } catch (e) { row = {}; }
  cache = { at: Date.now(), row }; apply(row);
}
export const publicFx = () => ({ v: VERSION, ...ACTIVE });

export async function getFx(env) {
  await loadFx(env, true);
  const row = cache.row || {}, rates = {};
  for (const k of Object.keys(FX_CURS)) rates[k] = { now: rateOf(k), base: baseRate(k), set: !!ACTIVE[k], range: FX_CURS[k] };
  return { v: VERSION, by: row.by || null, at: row.at || null, rates, usdTry: CATALOG.set.usdTry };
}
// rates: { MWK: 5200, GBP: null (back to the catalog rate) }
export async function setFx(env, who, input, confirm) {
  await loadFx(env, true);
  const prev = { ...ACTIVE }, next = { ...ACTIVE }, changes = [];
  for (const [k, raw] of Object.entries(input || {})) {
    if (!FX_CURS[k]) fail(400, 'bad_currency');
    if (raw === null || raw === '' || raw === 0) { if (next[k]) { delete next[k]; changes.push([k, prev[k], null]); } continue; }
    const v = Math.round(+raw * 10000) / 10000, [lo, hi] = FX_CURS[k];
    if (!(v >= lo && v <= hi)) fail(400, 'rate_out_of_range', `${k} must be between ${lo} and ${hi} per $1`);
    const old = rateOf(k); if (v !== old) { next[k] = v; changes.push([k, old, v]); }
  }
  if (!changes.length) return { ...(await getFx(env)), changed: [] };
  const big = changes.filter(([k, a, b]) => a && Math.abs((b || baseRate(k)) - a) / a > 0.25);
  if (big.length && !confirm) fail(409, 'big_change', big.map(([k]) => k).join(','));
  const row = { v: now().toString(36), rates: next, by: who, at: now() };
  await run(env, 'INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'fx', JSON.stringify(row));
  cache = { at: Date.now(), row }; apply(row);
  return { ...(await getFx(env)), changed: changes };
}
