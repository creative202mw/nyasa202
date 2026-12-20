// Server-side prices. The browser shows prices, but only these numbers are ever charged.
// catalog.json is generated from the same build as the shop, so both always agree.
import CATALOG from './catalog.json';
import { fail, str } from './util.js';
import { rateOf, fxOverride } from './fx.js';
import { isHidden } from './inv.js';
import { storeSet, priceOverridden, kgOf, hubStates } from './store.js';
import { offerProduct } from './offers.js';
import { memberDeal } from './mdeals.js';
// a catalogue item, or one the team found for a shopper (Found for you)
export const productOf = id => CATALOG.products[id] || offerProduct(id);

export const catalog = () => CATALOG;
export function money(cur) {
  if (!CATALOG.cur[cur]) fail(400, 'bad_currency');
  const C = { ...CATALOG.cur[cur], rate: rateOf(cur) }; // the team's rate when one is set
  const rnd = v => Math.round(Math.ceil(v / C.step - 1e-9) * C.step * 100) / 100;
  const flo = v => Math.max(0, Math.round(Math.floor(v / C.step + 1e-9) * C.step * 100) / 100);
  const cv = usd => rnd(usd * C.rate);
  const fmt = v => C.sym + Number(v).toLocaleString('en-US', { minimumFractionDigits: C.dec, maximumFractionDigits: C.dec });
  return { C, rnd, flo, cv, fmt };
}
const nice99 = v => v <= 0 ? 0 : v < 5 ? Math.ceil(v * 2) / 2 - .01 : Math.ceil(v) - .01;
// Turkey items cost lira. With a team lira rate set, price them from their lira cost exactly as the shop does
// (unit() for Malawi, zwUnit() for Zimbabwe); without one, use the prices built into the catalog.
export function trPx(p, region, rTRY, s = storeSet()) {
  if (region === 'ZW') {
    const src = p.base / rTRY, kg = p.kg || .3, frT = kg * s.frZw, baked = frT * s.zwBake / 100, shown = frT * s.zwShow / 100;
    let duty = 0;
    if (!s.zwDutyIn) { const cif = src + frT, d = cif * s.zwDuty / 100 + (p.cl ? kg * s.zwDutyKg : 0) + (p.sh ? 1 : 0); duty = d + (cif + d) * s.zwVat / 100; }
    const keep = 1 - s.zwFee / 100, mk = (s.zwMinKeep || 0) / 100, need = src + frT - shown + duty, floor = need * 1.05 / keep;
    const target = (src * (1 + s.mkZw / 100) + baked + duty) / keep, minP = keep > mk ? (need + mk * shown) / (keep - mk) : target, price = nice99(Math.max(target, minP));
    return [p.d ? Math.max(nice99(price * (1 - p.d / 100)), nice99(floor)) : price, floor];
  }
  const src = p.base * (1 / rTRY), fr = p.kg * s.frTr, cost = src + fr, price = cost * (1 + s.mkTr / 100), floor = cost * 1.05;
  return [p.d ? Math.max(price * (1 - p.d / 100), floor) : price, floor];
}
// Prices come built into the catalog. Once the team sets a lira rate, changes delivery or margin numbers, or corrects an
// item's weight (Team Hub → Store settings), Turkey items are priced live from their lira cost with those numbers.
export const liraFor = (region, s = storeSet()) => fxOverride('TRY') || (region === 'ZW' ? s.zwUsdTry : s.usdTry);
export function pxOf(p, region, id, over, kgMap) {
  const kg = id ? kgOf(id, kgMap) : 0, live = over !== undefined;
  if (p.hub === 'TR' && p.base != null && (p.offer || fxOverride('TRY') || kg || priceOverridden(over) || live)) { const s = storeSet(over); return trPx(kg ? { ...p, kg } : p, region, liraFor(region, s), s); }
  return p.px[region];
}
const tier = q => { const s = storeSet(); return q >= s.t2q ? s.t2p : q >= s.t1q ? s.t1p : 0; };
export const weightOf = id => kgOf(id) || (productOf(id) || {}).kg || 0;

// which stores take orders right now; OPEN_HUBS in the worker settings, e.g. "TR" or "TR,ZA,IN"
// which stores take orders: Turkey, plus South Africa or India once the team opens them in Team Hub → Store settings
// (OPEN_HUBS can still open one, unless the team has hidden it)
export const openHubs = env => {
  const st = hubStates(), l = String((env && env.OPEN_HUBS) || 'TR').toUpperCase().split(/[\s,]+/).filter(k => k === 'TR' || ((k === 'ZA' || k === 'IN') && st[k] !== 'hidden'));
  for (const k of ['ZA', 'IN']) if (st[k] === 'open' && !l.includes(k)) l.push(k);
  return l.length ? l : ['TR'];
};
// which stores shoppers can see at all (open ones and those marked coming soon)
export const shownHubs = env => { const st = hubStates(), o = openHubs(env); return ['TR', 'ZA', 'IN'].filter(k => o.includes(k) || (k !== 'TR' && st[k] === 'soon')); };
export function quote({ region, cur, lines, door = false, bus = false, open = ['TR'], member = false }) {
  const R = CATALOG.regions[region]; if (!R) fail(400, 'bad_region');
  if (!R.curs.includes(cur)) fail(400, 'bad_currency');
  if (!Array.isArray(lines) || !lines.length) fail(400, 'empty_bag');
  if (lines.length > 40) fail(400, 'too_many_lines');
  const { rnd, cv, fmt } = money(cur), s = storeSet();
  let sub = 0, usd = 0, kg = 0, n = 0; const items = [];
  for (const l of lines) {
    const id = str(l && l.id, 60, { req: true, name: 'item' }), p = productOf(id);
    if (!p || !p.r.includes(region) || !open.includes(p.hub) || isHidden(id)) fail(400, 'item_unavailable', id);
    const qty = Math.floor(+l.qty); if (!(qty >= 1 && qty <= 99)) fail(400, 'bad_qty');
    let size = l.size == null || l.size === '' ? null : str(l.size, 20);
    if (p.sizes) { if (!p.sizes.includes(size)) fail(400, 'pick_a_size', id); } else size = null;
    const ci = Math.floor(+l.ci || 0); if (ci < 0 || ci >= Math.max(1, p.colors.length)) fail(400, 'bad_colour');
    const [deal0, floor] = pxOf(p, region, id), md = member ? memberDeal(id) : 0, pct = tier(qty);
    // a member deal this week: a little off for signed-in shoppers, never below the item's floor
    const deal = md ? Math.max(region === 'ZW' ? nice99(deal0 * (1 - md / 100)) : deal0 * (1 - md / 100), floor) : deal0;
    const each = cv(deal), amt = rnd(Math.max(each * qty * (1 - pct / 100), cv(floor) * qty));
    const lu = Math.max(deal * qty * (1 - pct / 100), floor * qty);
    sub += amt; usd += lu; kg += (kgOf(id) || p.kg) * qty; n += qty;
    items.push({ id, name: p.n, cat: p.cat, qty, size, ci, opt: [p.colors[ci] || '', size || ''].filter(Boolean).join(' · '), amt, amtText: fmt(amt), usd: lu, ...(md ? { md } : {}) });
  }
  sub = rnd(sub);
  let delUsd = 0;
  if (region === 'ZW') delUsd = Math.max(s.zwMinDel, kg * s.frZw * s.zwShow / 100) + (door && usd < s.zwDoorFree ? s.zwDoor : 0) + (bus ? s.zwBus : 0);
  else if (door && usd < s.mwDoorFree) delUsd = s.mwDoor;
  const del = delUsd ? cv(delUsd) : 0, total = rnd(sub + del);
  return { items, cur, fx: money(cur).C.rate, sub, del, total, usd: usd + delUsd, kg, n, subText: fmt(sub), delText: del ? fmt(del) : 'Free', totalText: fmt(total) };
}

// What PayTR is asked to collect for a share of an order, in the currency PayTR will charge.
export function chargeFor(env, cur, displayAmount, usdAmount) {
  const fx = String(env.PAYTR_FX || '0') === '1' && ['USD', 'GBP', 'EUR'].includes(cur);
  if (fx) return { currency: cur === 'USD' ? 'USD' : cur, amount: Math.round(displayAmount * 100) / 100 };
  return { currency: 'TL', amount: Math.ceil(usdAmount * rateOf('TRY')) };
}
// delivery is to a city; the team then calls the customer to collect or to arrange paid delivery to the door
export const CITIES = { MW: [['ll', 'Lilongwe'], ['bt', 'Blantyre'], ['mz', 'Mzuzu'], ['zo', 'Zomba']], ZW: [['hre', 'Harare'], ['byo', 'Bulawayo']] };
export function pickupName(region, key) { const f = (CITIES[region] || []).find(x => x[0] === key); return f ? f[1] : null; }

// What the shop would charge with new numbers, next to what it charges now: a few telling items and the average change.
export function pricePreview(over, kgMap) {
  const mwk = money('MWK'), out = { MW: { n: 0, sum: 0, up: 0, down: 0 }, ZW: { n: 0, sum: 0, up: 0, down: 0 } }, rows = [];
  for (const [id, p] of Object.entries(CATALOG.products)) {
    if (p.hub !== 'TR' || p.base == null || isHidden(id)) continue;
    const r = { id, name: p.n, cat: p.cat, kg: kgOf(id, kgMap) || p.kg, kgWas: kgOf(id) || p.kg };
    for (const reg of ['MW', 'ZW']) {
      if (!p.r.includes(reg)) continue;
      const a = pxOf(p, reg, id)[0], b = pxOf(p, reg, id, over, kgMap)[0], o = out[reg];
      if (!(a > 0)) continue;
      o.n++; o.sum += (b - a) / a; if (b > a * 1.0005) o.up++; else if (b < a * .9995) o.down++;
      r[reg] = reg === 'MW' ? [mwk.cv(a), mwk.cv(b)] : [Math.round(a * 100) / 100, Math.round(b * 100) / 100];
    }
    if (r.MW || r.ZW) rows.push(r);
  }
  const by = (f, d = 1) => [...rows].sort((x, y) => d * (f(x) - f(y)));
  const pick = [], add = r => { if (r && !pick.includes(r)) pick.push(r); };
  const mw = r => r.MW ? r.MW[0] : 1e12;
  add(by(r => r.kg)[0]); add(by(r => r.kg, -1)[0]); add(by(mw)[0]); add(by(r => r.MW ? r.MW[0] : -1, -1)[0]);
  const mid = by(mw).filter(r => r.MW); add(mid[Math.floor(mid.length / 2)]); add(mid[Math.floor(mid.length / 4)]);
  for (const id of Object.keys(kgMap || {})) add(rows.find(r => r.id === id));
  const s = storeSet(over), zwDel = kg => Math.max(s.zwMinDel, kg * s.frZw * s.zwShow / 100);
  return {
    avg: { MW: out.MW.n ? out.MW.sum / out.MW.n : 0, ZW: out.ZW.n ? out.ZW.sum / out.ZW.n : 0 }, up: { MW: out.MW.up, ZW: out.ZW.up }, down: { MW: out.MW.down, ZW: out.ZW.down }, n: { MW: out.MW.n, ZW: out.ZW.n },
    rows: pick.slice(0, 8), zwDel: [[.5, zwDel(.5)], [1, zwDel(1)], [3, zwDel(3)]].map(([k, v]) => [k, Math.round(v * 100) / 100]),
    mwDoor: [s.mwDoor, s.mwDoorFree].map(v => [v, mwk.cv(v)])
  };
}
