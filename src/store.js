// Store settings the team controls from the hub (Team Hub → Store settings): delivery and price numbers, item
// weights, the announcement strip, the weekly shipment days and a pause switch. Saved in meta 'store'.
// The shop reads the public part from /boot.js and /api/store, and checkout prices from the very same numbers.
import CATALOG from './catalog.json';
import { one, run } from './db.js';
import { fail, now, str } from './util.js';

const CS = CATALOG.set;
// key: [group, label, unit, min, max, default, help]
export const PK = {
  frTr: ['mw', 'Air freight to Malawi', '$ per kg', 1, 60, CS.frTr, 'What a kilo costs to fly from Istanbul to Malawi. Built into every price.'],
  mkTr: ['mw', 'Margin', '%', 0, 150, CS.mkTr, 'Added on top of the item and its freight.'],
  mwDoor: ['mw', 'Door delivery fee', '$', 0, 30, 1.6, 'Only for door delivery. Pickup points stay free.'],
  mwDoorFree: ['mw', 'Door delivery free from', '$ order', 0, 5000, 65, 'Orders worth this much get door delivery free.'],
  mwFee: ['mw', 'Payment fees', '% of each order', 0, 10, 0, 'What mobile money, bank or card payments take from each Malawi order. Only used for the profit figures in Money; prices don’t change.'],
  frZw: ['zw', 'Air freight to Zimbabwe', '$ per kg', 1, 80, CS.frZw, 'What a kilo costs to fly from Istanbul to Harare.'],
  mkZw: ['zw', 'Margin', '%', 0, 150, CS.mkZw, 'Added on top of the item.'],
  zwBake: ['zw', 'Freight inside prices', '%', 0, 100, CS.zwBake, 'Share of the freight built into item prices.'],
  zwShow: ['zw', 'Freight charged at checkout', '%', 0, 100, CS.zwShow, 'Share shown as the delivery charge. The rest comes out of margin.'],
  zwMinDel: ['zw', 'Smallest delivery charge', '$', 0, 30, CS.zwMinDel, 'No order pays less than this for delivery.'],
  zwDoor: ['zw', 'Door delivery fee', '$', 0, 30, CS.zwDoor, ''],
  zwDoorFree: ['zw', 'Door delivery free from', '$ order', 0, 5000, CS.zwDoorFree, ''],
  zwBus: ['zw', 'Coach parcel fee', '$', 0, 30, CS.zwBus, 'For towns outside Harare and Bulawayo.'],
  t1q: ['bulk', 'First bulk price from', 'of one item', 2, 500, CS.t1q, ''],
  t1p: ['bulk', 'First bulk discount', '%', 0, 40, CS.t1p, ''],
  t2q: ['bulk', 'Second bulk price from', 'of one item', 3, 1000, CS.t2q, ''],
  t2p: ['bulk', 'Second bulk discount', '%', 0, 50, CS.t2p, ''],
  memberPct: ['member', 'Member deal discount', '%', 0, 20, 5, 'Extra off this week’s member deals, for shoppers who are signed in. 0 turns member deals off.'],
  memberN: ['member', 'Member deals each week', 'items', 0, 60, 24, 'How many items are member deals each week. They change every Monday.']
};
export const PRICE_KEYS = ['frTr', 'mkTr', 'frZw', 'mkZw', 'zwShow', 'zwBake'];
// the weekly shipment per route: order by a weekday at 18:00, it departs on a weekday, ready to collect min–max days later
export const RUNS = { MW: { cut: 2, dep: 5, min: 8, max: 10 }, ZW: { cut: 1, dep: 4, min: 6, max: 9 } };

let ROW = {}, cache = { at: 0, row: null };
export async function loadStore(env, fresh) {
  if (!env.DB) return;
  if (!fresh && cache.row !== null && Date.now() - cache.at < 15e3) { ROW = cache.row; return; }
  let row = {};
  try { const r = await one(env, 'SELECT v FROM meta WHERE k = ?', 'store'); row = r ? JSON.parse(r.v) : {}; } catch (e) { row = {}; }
  cache = { at: Date.now(), row }; ROW = row;
}
async function saveRow(env, row) {
  await run(env, 'INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'store', JSON.stringify(row));
  cache = { at: Date.now(), row }; ROW = row;
}
export const defaults = () => Object.fromEntries(Object.entries(PK).map(([k, d]) => [k, d[5]]));
export const storeSet = (over = ROW.set) => ({ ...CS, ...defaults(), ...(over || {}) });
export const priceOverridden = (over = ROW.set) => !!over && PRICE_KEYS.some(k => over[k] != null && over[k] !== CS[k]);
export const kgOf = (id, map = ROW.kg) => (map && +map[id]) || 0;
export const pausedFor = region => { const p = ROW.pause; return p && p.on && (!p.reg || p.reg === 'all' || p.reg === region) ? p : null; };
export const storeRow = () => ROW;
const annLive = a => !!(a && a.on && a.text && (!a.until || a.until > now()));
export function publicStore() {
  const r = ROW;
  return {
    v: r.v || 0, set: r.set || {}, kg: r.kg || {}, runs: r.runs || {},
    ann: annLive(r.ann) ? { text: r.ann.text, q: r.ann.q || '', reg: r.ann.reg || 'all' } : null,
    pause: r.pause && r.pause.on ? { msg: r.pause.msg || '', reg: r.pause.reg || 'all' } : null,
    spot: r.spot ? { title: r.spot.title || '', picks: r.spot.picks || [], badge: r.spot.badge || {} } : null
  };
}

// customers must never learn where items come from (or see the rates), so the strip and the pause note refuse supplier names
const NO_SOURCE = /trendyol|hepsiburada|amazon\.com\.tr|n11\b|\bshein\b|aliexpress|\btemu\b/i;
const clean = (v, max, name) => { const s = str(v == null ? '' : v, max, { name }).replace(/\s+/g, ' ').trim(); if (NO_SOURCE.test(s)) fail(400, 'no_supplier_names'); return s; };
const REGS = ['all', 'MW', 'ZW'];

// b: { set: {key: number|null}, kg: {id: number|null}, runs: {MW: {...}|null}, ann: {...}, pause: {...} }
export function validate(b, row = ROW) {
  const out = JSON.parse(JSON.stringify(row || {})), changes = [];
  if (b.set && typeof b.set === 'object') {
    const set = { ...(out.set || {}) };
    for (const [k, v] of Object.entries(b.set)) {
      const d = PK[k]; if (!d) fail(400, 'bad_setting', k);
      const was = set[k] != null ? set[k] : d[5];
      if (v === null || v === '') { delete set[k]; if (was !== d[5]) changes.push([k, was, d[5]]); continue; }
      const n = Math.round(+String(v).replace(',', '.') * 100) / 100;
      if (!(n >= d[3] && n <= d[4])) fail(400, 'out_of_range', `${d[1]}: between ${d[3]} and ${d[4]}`);
      if (n === d[5]) delete set[k]; else set[k] = n;
      if (n !== was) changes.push([k, was, n]);
    }
    const s = storeSet(set);
    if (s.zwShow + s.zwBake > 100) fail(400, 'out_of_range', 'Zimbabwe freight: inside prices plus at checkout can’t pass 100%');
    if (s.t2q <= s.t1q) fail(400, 'out_of_range', 'The second bulk step needs more items than the first');
    if (s.t2p < s.t1p) fail(400, 'out_of_range', 'The second bulk discount can’t be smaller than the first');
    out.set = set;
  }
  if (b.kg && typeof b.kg === 'object') {
    const kg = { ...(out.kg || {}) };
    for (const [id, v] of Object.entries(b.kg).slice(0, 300)) {
      const p = CATALOG.products[id]; if (!p || p.hub !== 'TR') fail(400, 'item_unavailable', id);
      const was = kg[id] || p.kg;
      if (v === null || v === '') { delete kg[id]; if (was !== p.kg) changes.push(['kg:' + id, was, p.kg]); continue; }
      const n = Math.round(+String(v).replace(',', '.') * 1000) / 1000;
      if (!(n >= .02 && n <= 60)) fail(400, 'out_of_range', 'Weight: between 0.02 and 60 kg');
      if (Math.abs(n - p.kg) < 1e-9) delete kg[id]; else kg[id] = n;
      if (n !== was) changes.push(['kg:' + id, was, n]);
    }
    out.kg = kg;
  }
  if (b.runs && typeof b.runs === 'object') {
    const runs = { ...(out.runs || {}) };
    for (const [reg, v] of Object.entries(b.runs)) {
      if (!RUNS[reg]) fail(400, 'bad_region');
      if (v === null) { delete runs[reg]; changes.push(['runs:' + reg, 'custom', 'standard']); continue; }
      const r = { cut: Math.floor(+v.cut), dep: Math.floor(+v.dep), min: Math.floor(+v.min), max: Math.floor(+v.max) };
      if (![r.cut, r.dep].every(x => x >= 0 && x <= 6)) fail(400, 'out_of_range', 'Pick a weekday');
      if (!(r.min >= 1 && r.max >= r.min && r.max <= 60)) fail(400, 'out_of_range', 'Days to collect: from 1 to 60, the first no more than the second');
      const D = RUNS[reg]; if (r.cut === D.cut && r.dep === D.dep && r.min === D.min && r.max === D.max) delete runs[reg]; else runs[reg] = r;
      changes.push(['runs:' + reg, JSON.stringify((row.runs || {})[reg] || D), JSON.stringify(r)]);
    }
    out.runs = runs;
  }
  if (b.ann && typeof b.ann === 'object') {
    const a = { on: b.ann.on === true, text: clean(b.ann.text, 90, 'text'), q: clean(b.ann.q, 40, 'search'), reg: REGS.includes(b.ann.reg) ? b.ann.reg : 'all', until: null };
    if (b.ann.until) { const u = +b.ann.until || Date.parse(b.ann.until); if (!(u > now())) fail(400, 'out_of_range', 'Pick an end date in the future'); a.until = u; }
    if (a.on && !a.text) fail(400, 'out_of_range', 'Write the announcement first');
    const was = out.ann || {}; if (a.on !== !!was.on || a.text !== (was.text || '') || a.q !== (was.q || '') || a.reg !== (was.reg || 'all') || (a.until || null) !== (was.until || null)) changes.push(['ann', '', a.on ? a.text : 'off']);
    out.ann = a;
  }
  if (b.pause && typeof b.pause === 'object') {
    const p = { on: b.pause.on === true, msg: clean(b.pause.msg, 160, 'message'), reg: REGS.includes(b.pause.reg) ? b.pause.reg : 'all' };
    if (p.on && !p.msg) fail(400, 'out_of_range', 'Tell shoppers when orders open again');
    const was = out.pause || {}; if (p.on !== !!was.on || p.msg !== (was.msg || '') || p.reg !== (was.reg || 'all')) changes.push(['pause', '', p.on ? 'on: ' + p.msg : 'off']);
    out.pause = p;
  }
  if (b.hubs && typeof b.hubs === 'object') {
    // South Africa and India: hidden from the shop, shown as coming soon, or open for orders
    const h = { ...(out.hubs || {}) };
    for (const k of ['ZA', 'IN']) {
      if (b.hubs[k] == null) continue;
      const v = String(b.hubs[k]); if (!HUB_STATES.includes(v)) fail(400, 'bad_setting', 'hubs');
      const was = h[k] || 'hidden'; if (v !== was) changes.push(['hubs:' + k, was, v]);
      if (v === 'hidden') delete h[k]; else h[k] = v;
    }
    out.hubs = h;
  }
  if (typeof b.payInfo === 'string') {
    // how senders abroad pay for a gift bag while there's no card page: shown only to the sender and in their email
    const v = String(b.payInfo).replace(/\r/g, '').split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 600);
    if (NO_SOURCE.test(v)) fail(400, 'no_supplier_names');
    if (v !== (out.payInfo || '')) changes.push(['payInfo', '', v ? 'updated' : 'cleared']);
    out.payInfo = v;
  }
  if (b.spot && typeof b.spot === 'object') {
    // the shop's spotlight: a "team picks" rail on the home page and small badges on chosen items
    const ok = id => { const p = CATALOG.products[id]; return p && p.hub === 'TR'; };
    const picks = [...new Set((Array.isArray(b.spot.picks) ? b.spot.picks : []).filter(x => typeof x === 'string' && ok(x)))].slice(0, 16);
    const badge = {}; for (const [id, v] of Object.entries(b.spot.badge && typeof b.spot.badge === 'object' ? b.spot.badge : {}).slice(0, 300)) if (ok(id) && BADGES.includes(v)) badge[id] = v;
    const sp = { title: clean(b.spot.title, 40, 'title'), picks, badge }, was = out.spot || {};
    if (JSON.stringify([sp.title, sp.picks, sp.badge]) !== JSON.stringify([was.title || '', was.picks || [], was.badge || {}])) changes.push(['spot', '', `${picks.length} picks, ${Object.keys(badge).length} badges`]);
    out.spot = sp;
  }
  return { row: out, changes };
}
export const HUB_STATES = ['hidden', 'soon', 'open'];
// what the team chose for each extra store; both start hidden until the team turns them on
export const hubStates = () => { const h = ROW.hubs || {}; return { ZA: HUB_STATES.includes(h.ZA) ? h.ZA : 'hidden', IN: HUB_STATES.includes(h.IN) ? h.IN : 'hidden' }; };
export const BADGES = ['New', 'Hot', 'Limited', 'Team pick', 'Back in stock', 'Best seller'];
export async function saveStore(env, who, b) {
  await loadStore(env, true);
  const { row, changes } = validate(b, ROW);
  if (!changes.length) return { row: ROW, changes };
  row.v = (ROW.v || 0) + 1; row.by = who; row.at = now();
  row.hist = [{ at: now(), by: who, changes }, ...(ROW.hist || [])].slice(0, 40);
  await saveRow(env, row);
  return { row, changes };
}
export const labelOf = k => k.startsWith('hubs:') ? (k.endsWith('ZA') ? 'South Africa store' : 'India store') : k.startsWith('kg:') ? 'Weight of ' + ((CATALOG.products[k.slice(3)] || {}).n || k.slice(3)) : k.startsWith('runs:') ? (k.endsWith('ZW') ? 'Zimbabwe' : 'Malawi') + ' shipment days' : k === 'ann' ? 'Announcement' : k === 'spot' ? 'Spotlight' : k === 'payInfo' ? 'How senders pay' : k === 'pause' ? 'Pause orders' : PK[k] ? PK[k][1] + (PK[k][0] === 'mw' && !/Malawi/.test(PK[k][1]) ? ' (Malawi)' : PK[k][0] === 'zw' && !/Zimbabwe/.test(PK[k][1]) ? ' (Zimbabwe)' : '') : k;
