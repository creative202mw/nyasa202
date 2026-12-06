// Exchange rates the team sets (per 1 US dollar). They decide what customers see and pay in that currency:
// kwacha prices, delivery and mobile money all use the team's kwacha rate. Card payments are charged from the
// dollar price (PayTR, in lira), so they never depend on these numbers. Customers never see a rate.
import CATALOG from './catalog.json';
import { fail, now } from './util.js';
import { one, run } from './db.js';

// TRY is the lira per dollar the team buys at: it re-prices Turkey items (their cost is in lira) and sets what cards are charged in lira
export const FX_CURS = { MWK: [500, 50000], TRY: [20, 200], GBP: [0.3, 3], EUR: [0.3, 3], ZAR: [3, 80] }; // allowed range per $1
let ACTIVE = {}, VERSION = 'base', cache = { at: 0, row: null };

export const baseRate = cur => CATALOG.cur[cur] ? CATALOG.cur[cur].rate : null;
export const rateOf = cur => ACTIVE[cur] || baseRate(cur);
export const fxVersion = () => VERSION;
export const fxOverride = cur => ACTIVE[cur] || null;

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
  const L = liraState(row);
  return { v: VERSION, by: row.by || null, at: row.at || null, rates, usdTry: rateOf('TRY'), hist: (row.hist || []).slice(-40),
    lira: { on: L.on, margin: L.margin, banks: L.banks, quotes: L.quotes, last: L.last || null, bankNames: BANKS, bankKey: !!env.ALLRATES_API_KEY, bankChecked: L.bankAt || null, bankCalls: L.calls || null } };
}
async function saveRow(env, row) {
  await run(env, 'INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'fx', JSON.stringify(row));
  cache = { at: Date.now(), row }; apply(row);
}
const histAdd = (row, items) => { row.hist = [...(row.hist || []), ...items].slice(-60); };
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
  const big = changes.filter(([k, a, b]) => a && Math.abs((b || baseRate(k)) - a) / a > (k === 'TRY' ? 0.08 : 0.25));
  if (big.length && !confirm) fail(409, 'big_change', big.map(([k]) => k).join(','));
  const row = { ...(cache.row || {}), v: now().toString(36), rates: next, by: who, at: now() };
  histAdd(row, changes.map(([k, a, b]) => ({ at: row.at, k, from: a || null, to: b || baseRate(k), by: who })));
  // a lira rate typed by hand wins: automatic updates stop until someone switches them back on
  let autoOff = false;
  if (changes.some(([k]) => k === 'TRY') && row.auto && row.auto.on) { row.auto = { ...row.auto, on: false }; autoOff = true; }
  await saveRow(env, row);
  return { ...(await getFx(env)), changed: changes, autoOff };
}

/* ---------------- Lira: always the best USD buying rate ----------------
   The team turns dollars into lira to buy stock in Turkey, so the number that matters is the most lira anyone will
   give for $1 (the USD "buying" / alış rate). Auto mode checks the central bank, the open market, the banks' own
   boards and the team's own quotes (an exchange office such as SFX), drops anything far from the rest, takes the
   highest, shaves the team's safety margin off it, and sets it. Big jumps wait for a person. */
export const BANKS = { ziraat: 'Ziraat Bankası', isbank: 'İş Bankası', akbank: 'Akbank', yapikredi: 'Yapı Kredi', halkbank: 'Halkbank', denizbank: 'DenizBank', qnbtr: 'QNB', enpara: 'Enpara', teb: 'TEB', ingtr: 'ING', kuveytturk: 'Kuveyt Türk', vakifkatilim: 'Vakıf Katılım', ziraatdinamik: 'Ziraat Dinamik', turkiyefinans: 'Türkiye Finans', albarakatr: 'Albaraka', emlakkatilim: 'Emlak Katılım', dunyakatilim: 'Dünya Katılım', anadolubank: 'Anadolubank', alternatifbank: 'Alternatif Bank', sekerbank: 'Şekerbank', odeabank: 'Odeabank', fibabanka: 'Fibabanka', icbctr: 'ICBC Turkey' };
const DEF_BANKS = ['ziraat', 'isbank', 'akbank', 'yapikredi', 'halkbank', 'denizbank', 'qnbtr', 'enpara', 'teb', 'ingtr', 'kuveytturk'];
const FREE = { tcmb: 'Central Bank (TCMB)', market: 'Open market' };
export const LIRA = { applyAt: 0.005, alertAt: 0.015, holdAt: 0.08, outlier: 0.08, quoteHours: 26, bankEveryH: 3 };
const num = v => { const n = +String(v == null ? '' : v).trim().replace(/\s/g, '').replace(',', '.'); return n > 0 ? n : null; };
const r4 = v => Math.round(v * 10000) / 10000;
const okRate = v => v >= FX_CURS.TRY[0] && v <= FX_CURS.TRY[1];
function liraState(row) { const a = (row && row.auto) || {}; return { ...a, on: !!a.on, margin: +a.margin || 0, banks: Array.isArray(a.banks) ? a.banks : DEF_BANKS, quotes: Array.isArray(a.quotes) ? a.quotes : [] }; }
const get = (u, h) => fetch(u, { headers: { accept: 'application/json, text/xml, */*', 'user-agent': 'Nyasa202 rates', ...(h || {}) }, signal: AbortSignal.timeout(7000) }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r; });

// any reply shape: { bank, name, ccy:'USD', buy } or { bank, name, rates:[{ ccy:'USD', buy }] } or lists of either
export function bankQuotes(j) {
  const out = new Map();
  const walk = (o, ctx) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(x => walk(x, ctx)); return; }
    const id = typeof o.bank === 'string' ? o.bank : typeof o.slug === 'string' ? o.slug : ctx.id, name = typeof o.name === 'string' && o.bank ? o.name : ctx.name;
    const ccy = o.ccy || o.currency || o.code, buy = num(o.buy != null ? o.buy : o.buying);
    if (id && ccy === 'USD' && buy && !out.has(id)) out.set(id, { id, name: BANKS[id] || name || id, buy, at: Date.parse(o.captured_at || o.bank_updated_at || '') || null });
    for (const v of Object.values(o)) if (v && typeof v === 'object') walk(v, { id, name });
  };
  walk(j, {});
  return [...out.values()];
}
const monthKey = () => new Date(now()).toISOString().slice(0, 7);
async function fetchQuotes(env, L, wantBanks) {
  const t = now(), got = [], errors = [];
  const job = async (name, fn) => { try { await fn(); } catch (e) { errors.push(`${name}: ${String(e && e.message || e).slice(0, 60)}`); } };
  const jobs = [
    job('TCMB', async () => { const x = await (await get('https://www.tcmb.gov.tr/kurlar/today.xml')).text(); const m = x.match(/Kod="USD"[\s\S]*?<ForexBuying>\s*([\d.,]+)\s*</); if (!m) throw new Error('no USD'); got.push({ id: 'tcmb', name: FREE.tcmb, buy: num(m[1]), at: t, kind: 'official' }); }),
    job('Market', async () => { const j = await (await get('https://finans.truncgil.com/v4/today.json')).json(); const u = j.USD || (j.Rates || {}).USD || (j.data || {}).USD; const b = u && num(u.Buying != null ? u.Buying : u.buying); if (!b) throw new Error('no USD'); got.push({ id: 'market', name: FREE.market, buy: b, at: t, kind: 'market' }); })
  ];
  let banks = null;
  if (wantBanks && env.ALLRATES_API_KEY) {
    const auth = { authorization: 'Bearer ' + String(env.ALLRATES_API_KEY).trim() };
    jobs.push(job('Banks', async () => {
      let list = bankQuotes(await (await get('https://allratestoday.com/api/v1/bank-rates/tr', auth)).json()), calls = 1;
      if (!list.length) { // older replies: ask the chosen banks one by one
        const r = await Promise.allSettled(L.banks.slice(0, 12).map(b => get(`https://allratestoday.com/api/v1/bank-rates/tr/${encodeURIComponent(b)}?ccy=USD`, auth).then(x => x.json())));
        calls += r.length; list = r.flatMap(x => x.status === 'fulfilled' ? bankQuotes(x.value) : []);
      }
      banks = { list: list.map(q => ({ ...q, at: q.at || t, kind: 'bank' })), calls };
    }));
  }
  await Promise.all(jobs);
  return { got: got.filter(q => q.buy && okRate(q.buy)), banks, errors };
}
// drop quotes far from the middle (a typo or a broken feed), then the highest wins
export function pickBest(quotes, outlier = LIRA.outlier) {
  const use = quotes.filter(q => q.use !== false && okRate(q.buy));
  if (!use.length) return { best: null, median: null, quotes };
  const s = use.map(q => q.buy).sort((a, b) => a - b), h = s.length >> 1, median = s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
  const marked = quotes.map(q => ({ ...q, odd: q.use !== false && Math.abs(q.buy - median) / median > outlier }));
  const best = marked.filter(q => q.use !== false && !q.odd).sort((a, b) => b.buy - a.buy)[0] || null;
  return { best, median, quotes: marked };
}
// run by the hourly job (only when auto is on) and by the team's "Check now"
export async function liraCheck(env, who, { force, confirm } = {}) {
  await loadFx(env, true);
  const row = { ...(cache.row || {}) }, L = liraState(row), t = now();
  const mk = monthKey(), calls = L.calls && L.calls.m === mk ? L.calls : { m: mk, n: 0 }, budget = +env.ALLRATES_MONTHLY || 300;
  const due = !L.bankAt || t - L.bankAt >= LIRA.bankEveryH * 3600e3 || (force && t - L.bankAt >= 10 * 60e3);
  const { got, banks, errors } = await fetchQuotes(env, L, due && calls.n < budget - 15);
  let bankList = L.bankList || [];
  if (banks) { bankList = banks.list; calls.n += banks.calls; L.bankAt = t; }
  const fresh = q => t - (q.at || 0) < LIRA.quoteHours * 3600e3;
  const all = [
    ...got.map(q => ({ ...q, use: !(L.skip || []).includes(q.id) })),
    ...bankList.filter(fresh).map(q => ({ ...q, use: L.banks.includes(q.id) })),
    ...L.quotes.filter(fresh).map(q => ({ id: 'own:' + q.name, name: q.name, buy: q.buy, at: q.at, by: q.by, kind: 'yours', use: true }))
  ];
  const pk = pickBest(all), cur = rateOf('TRY');
  const target = pk.best ? r4(pk.best.buy * (1 - L.margin / 100)) : null, move = target ? (target - cur) / cur : 0;
  let result = 'none';
  if (!pk.best) result = 'no_quotes';
  else if (!L.on) result = 'off';
  else if (Math.abs(move) > LIRA.holdAt && !confirm) result = 'held';
  else if (Math.abs(move) >= LIRA.applyAt || (force && target !== cur)) result = 'applied';
  else result = 'same';
  const last = { at: t, by: who, best: pk.best ? { id: pk.best.id, name: pk.best.name, buy: pk.best.buy } : null, target, median: pk.median, result, errors, quotes: pk.quotes.sort((a, b) => b.buy - a.buy).slice(0, 40) };
  row.auto = { ...L, bankList, calls, last };
  delete row.auto.lastError;
  if (result === 'applied') {
    row.rates = { ...(row.rates || {}), TRY: target }; row.v = t.toString(36); row.by = `auto · ${pk.best.name}`; row.at = t;
    histAdd(row, [{ at: t, k: 'TRY', from: cur, to: target, by: row.by }]);
  }
  await saveRow(env, row);
  return { result, from: cur, to: target, best: last.best, move, before: L.last ? L.last.result : null };
}
// team settings: on/off, margin, which banks count, your own quotes
export async function liraSettings(env, who, b) {
  await loadFx(env, true);
  const row = { ...(cache.row || {}) }, L = liraState(row);
  if (b.on != null) L.on = !!b.on;
  if (b.margin != null) { const m = +b.margin; if (!(m >= -3 && m <= 10)) fail(400, 'bad_margin', 'Margin must be between -3% and 10%'); L.margin = Math.round(m * 100) / 100; }
  if (Array.isArray(b.banks)) L.banks = b.banks.filter(x => BANKS[x]).slice(0, 30);
  if (Array.isArray(b.skip)) L.skip = b.skip.filter(x => FREE[x]);
  if (b.quote) {
    const name = String(b.quote.name || '').trim().replace(/\s+/g, ' ').slice(0, 30), buy = r4(num(b.quote.buy) || 0);
    if (!name) fail(400, 'bad_quote', 'Name the place, e.g. SFX');
    if (!okRate(buy)) fail(400, 'bad_quote', `The rate must be between ${FX_CURS.TRY[0]} and ${FX_CURS.TRY[1]} lira per $1`);
    L.quotes = [{ name, buy, at: now(), by: who }, ...L.quotes.filter(q => q.name.toLowerCase() !== name.toLowerCase())].slice(0, 8);
  }
  if (b.removeQuote) L.quotes = L.quotes.filter(q => q.name !== b.removeQuote);
  row.auto = L;
  await saveRow(env, row);
  return L;
}
export async function liraHourly(env) {
  await loadFx(env, true);
  if (!liraState(cache.row).on) return null;
  return liraCheck(env, 'auto');
}
