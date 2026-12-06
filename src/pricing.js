// Server-side prices. The browser shows prices, but only these numbers are ever charged.
// catalog.json is generated from the same build as the shop, so both always agree.
import CATALOG from './catalog.json';
import { fail, str } from './util.js';
import { rateOf } from './fx.js';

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
const tier = q => { const s = CATALOG.set; return q >= s.t2q ? s.t2p : q >= s.t1q ? s.t1p : 0; };

// which stores take orders right now; OPEN_HUBS in the worker settings, e.g. "TR" or "TR,ZA,IN"
export const openHubs = env => { const l = String((env && env.OPEN_HUBS) || 'TR').toUpperCase().split(/[\s,]+/).filter(k => ['TR', 'ZA', 'IN'].includes(k)); return l.length ? l : ['TR']; };
export function quote({ region, cur, lines, door = false, bus = false, open = ['TR'] }) {
  const R = CATALOG.regions[region]; if (!R) fail(400, 'bad_region');
  if (!R.curs.includes(cur)) fail(400, 'bad_currency');
  if (!Array.isArray(lines) || !lines.length) fail(400, 'empty_bag');
  if (lines.length > 40) fail(400, 'too_many_lines');
  const { rnd, cv, fmt } = money(cur), s = CATALOG.set;
  let sub = 0, usd = 0, kg = 0, n = 0; const items = [];
  for (const l of lines) {
    const id = str(l && l.id, 60, { req: true, name: 'item' }), p = CATALOG.products[id];
    if (!p || !p.r.includes(region) || !open.includes(p.hub)) fail(400, 'item_unavailable', id);
    const qty = Math.floor(+l.qty); if (!(qty >= 1 && qty <= 99)) fail(400, 'bad_qty');
    let size = l.size == null || l.size === '' ? null : str(l.size, 20);
    if (p.sizes) { if (!p.sizes.includes(size)) fail(400, 'pick_a_size', id); } else size = null;
    const ci = Math.floor(+l.ci || 0); if (ci < 0 || ci >= Math.max(1, p.colors.length)) fail(400, 'bad_colour');
    const [deal, floor] = p.px[region], pct = tier(qty), each = cv(deal), amt = rnd(Math.max(each * qty * (1 - pct / 100), cv(floor) * qty));
    const lu = Math.max(deal * qty * (1 - pct / 100), floor * qty);
    sub += amt; usd += lu; kg += p.kg * qty; n += qty;
    items.push({ id, name: p.n, cat: p.cat, qty, size, ci, opt: [p.colors[ci] || '', size || ''].filter(Boolean).join(' · '), amt, amtText: fmt(amt), usd: lu });
  }
  sub = rnd(sub);
  let delUsd = 0;
  if (region === 'ZW') delUsd = Math.max(s.zwMinDel, kg * s.frZw * s.zwShow / 100) + (door && usd < s.zwDoorFree ? s.zwDoor : 0) + (bus ? s.zwBus : 0);
  else if (door && usd < 65) delUsd = 1.6;
  const del = delUsd ? cv(delUsd) : 0, total = rnd(sub + del);
  return { items, cur, fx: money(cur).C.rate, sub, del, total, usd: usd + delUsd, kg, n, subText: fmt(sub), delText: del ? fmt(del) : 'Free', totalText: fmt(total) };
}

// What PayTR is asked to collect for a share of an order, in the currency PayTR will charge.
export function chargeFor(env, cur, displayAmount, usdAmount) {
  const fx = String(env.PAYTR_FX || '0') === '1' && ['USD', 'GBP', 'EUR'].includes(cur);
  if (fx) return { currency: cur === 'USD' ? 'USD' : cur, amount: Math.round(displayAmount * 100) / 100 };
  return { currency: 'TL', amount: Math.ceil(usdAmount * CATALOG.set.usdTry) };
}
// delivery is to a city; the team then calls the customer to collect or to arrange paid delivery to the door
export const CITIES = { MW: [['ll', 'Lilongwe'], ['bt', 'Blantyre'], ['mz', 'Mzuzu'], ['zo', 'Zomba']], ZW: [['hre', 'Harare'], ['byo', 'Bulawayo']] };
export function pickupName(region, key) { const f = (CITIES[region] || []).find(x => x[0] === key); return f ? f[1] : null; }
