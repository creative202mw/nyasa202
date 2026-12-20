// Money: what each order and each product really earns, and where the business's money is.
// Every figure is in US dollars, the same way Insights adds kwacha and card sales together.
//
// For each paid order:
//   sales      what the customer paid, at the order's own rate (items plus any delivery charge)
//   supplier   what the items cost in Turkey: the lira the team typed on the order when there is one (actual), otherwise the
//              catalogue lira price at today's lira rate (estimate)
//   cargo      the order's share of its shipment's real freight bill when the shipment has a cost and a weight (actual),
//              otherwise its kilos at the freight rate in Store settings (estimate)
//   duty       Zimbabwe import duty and VAT, when prices include them
//   fees       what payments take: the Zimbabwe fee in the price, and the Malawi payment fee in Store settings
//   profit     sales minus all of the above, and the margin is profit as a share of sales
// Business costs that aren't tied to one order (rent, ads, data, wages) go in the expenses list and come off at the end.
import { all, one, run, log } from './db.js';
import { fail, now, str, jparse } from './util.js';
import { productOf, liraFor, pxOf, catalog } from './pricing.js';
import { storeSet, kgOf, loadStore } from './store.js';
import { isHidden } from './inv.js';
import { rateOf } from './fx.js';

const DAY = 864e5;
const r2 = v => Math.round(v * 100) / 100;
const PAID = "status NOT IN ('cancelled','awaiting_payment')";
export const EXPENSE_KINDS = ['ads', 'wages', 'rent', 'data', 'transport', 'packaging', 'fees', 'other'];

// what one unit costs to bring in, in dollars, for a region: supplier, freight, duty. Fees come off the selling price.
export function unitCost(p, id, region, s = storeSet()) {
  if (!p || p.base == null || p.hub !== 'TR') return null;
  const kg = kgOf(id) || p.kg || .3, src = p.base / liraFor(region, s);
  if (region === 'ZW') {
    const fr = kg * s.frZw; let duty = 0;
    if (!s.zwDutyIn) { const cif = src + fr, d = cif * s.zwDuty / 100 + (p.cl ? kg * s.zwDutyKg : 0) + (p.sh ? 1 : 0); duty = d + (cif + d) * s.zwVat / 100; }
    return { src, fr, duty, kg };
  }
  return { src, fr: kg * s.frTr, duty: 0, kg };
}
const feePct = (region, s) => (region === 'ZW' ? +s.zwFee || 0 : +s.mwFee || 0) / 100;

async function shipShare(env) {
  // the real freight bill of each shipment, shared over its orders by weight
  const ships = await all(env, 'SELECT id, kg, cost FROM shipments WHERE cost IS NOT NULL AND cost > 0 AND kg IS NOT NULL AND kg > 0');
  const per = Object.fromEntries(ships.map(x => [x.id, x.cost / x.kg]));
  const links = await all(env, 'SELECT order_id, shipment_id FROM shipment_orders');
  return Object.fromEntries(links.filter(l => per[l.shipment_id] != null).map(l => [l.order_id, per[l.shipment_id]]));
}

function orderMoney(r, s, actual, perKg) {
  const items = jparse(r.items, []), region = r.region;
  let src = 0, fr = 0, duty = 0, kg = 0, itemsUsd = 0, missing = 0;
  const lines = [];
  for (const it of items) {
    const p = productOf(it.id), c = unitCost(p, it.id, region, s), q = +it.qty || 0;
    itemsUsd += +it.usd || 0;
    if (!c) { missing++; lines.push({ id: it.id, name: it.name, qty: q, usd: +it.usd || 0, cost: null }); continue; }
    src += c.src * q; fr += c.fr * q; duty += c.duty * q; kg += c.kg * q;
    lines.push({ id: it.id, name: it.name, cat: it.cat, qty: q, usd: +it.usd || 0, src: c.src * q, fr: c.fr * q, duty: c.duty * q });
  }
  const sales = +r.usd || 0;
  const supplier = actual != null ? actual : src, supplierActual = actual != null;
  const cargo = perKg != null && kg > 0 ? perKg * kg : fr, cargoActual = perKg != null && kg > 0;
  const fees = sales * feePct(region, s), cost = supplier + cargo + duty + fees, profit = sales - cost;
  return { id: r.id, created: r.created, status: r.status, region, cur: r.cur, total: r.total, sales: r2(sales), delivery: r2(Math.max(0, sales - itemsUsd)),
    supplier: r2(supplier), cargo: r2(cargo), duty: r2(duty), fees: r2(fees), cost: r2(cost), profit: r2(profit), margin: sales ? profit / sales : null,
    kg: r2(kg), units: lines.reduce((a, l) => a + l.qty, 0), est: !supplierActual || !cargoActual, supplierActual, cargoActual, missing, lines, estSupplier: r2(src) };
}

const sumUp = list => {
  const t = { n: list.length, sales: 0, supplier: 0, cargo: 0, duty: 0, fees: 0, cost: 0, profit: 0, units: 0, kg: 0, est: 0, delivery: 0 };
  for (const o of list) { for (const k of ['sales', 'supplier', 'cargo', 'duty', 'fees', 'cost', 'profit', 'units', 'kg', 'delivery']) t[k] += o[k]; if (o.est) t.est++; }
  for (const k of ['sales', 'supplier', 'cargo', 'duty', 'fees', 'cost', 'profit', 'kg', 'delivery']) t[k] = r2(t[k]);
  t.margin = t.sales ? t.profit / t.sales : null; t.markup = t.cost ? t.profit / t.cost : null;
  t.aov = t.n ? r2(t.sales / t.n) : 0; t.perOrder = t.n ? r2(t.profit / t.n) : 0;
  return t;
};

export async function finance(env, url) {
  await loadStore(env);
  const s = storeSet(), days = Math.min(730, Math.max(7, +url.searchParams.get('days') || 30)), t = now(), since = t - days * DAY, prevSince = since - days * DAY;
  const rows = await all(env, `SELECT id, region, status, cur, total, usd, gift_usd, items, parts, created FROM orders WHERE created > ? AND ${PAID}`, prevSince);
  const costs = Object.fromEntries((await all(env, 'SELECT order_id, usd FROM order_costs')).map(c => [c.order_id, c.usd]));
  const perKg = await shipShare(env);
  const all30 = rows.map(r => orderMoney(r, s, costs[r.id], perKg[r.id]));
  const cur = all30.filter(o => o.created > since), prev = all30.filter(o => o.created <= since);
  const total = sumUp(cur), before = sumUp(prev);

  // by product and by department, for what sold in the period
  const prod = {}, dept = {};
  for (const o of cur) {
    const share = o.supplierActual && o.estSupplier > 0 ? o.supplier / o.estSupplier : 1; // spread a typed order cost over its items
    const cargoShare = o.kg > 0 ? o.cargo / o.kg : 0;
    for (const l of o.lines) {
      const p = productOf(l.id) || {}, kg = (kgOf(l.id) || p.kg || .3) * l.qty;
      const c = l.src == null ? null : l.src * share + (o.cargoActual ? cargoShare * kg : l.fr) + l.duty + l.usd * feePct(o.region, s);
      const x = prod[l.id] || (prod[l.id] = { id: l.id, name: l.name || p.n, cat: l.cat || p.cat, units: 0, sales: 0, cost: 0, profit: 0, known: true });
      x.units += l.qty; x.sales += l.usd; if (c == null) x.known = false; else { x.cost += c; x.profit += l.usd - c; }
      const k = l.cat || p.cat || 'other', d = dept[k] || (dept[k] = { cat: k, units: 0, sales: 0, profit: 0 });
      d.units += l.qty; d.sales += l.usd; if (c != null) d.profit += l.usd - c;
    }
  }
  const products = Object.values(prod).map(x => ({ ...x, sales: r2(x.sales), cost: r2(x.cost), profit: r2(x.profit), margin: x.sales && x.known ? x.profit / x.sales : null })).sort((a, b) => b.profit - a.profit);
  const depts = Object.values(dept).map(d => ({ ...d, sales: r2(d.sales), profit: r2(d.profit), margin: d.sales ? d.profit / d.sales : null })).sort((a, b) => b.sales - a.sales);

  // money per day, for the chart: sales and profit
  const daily = Array.from({ length: Math.min(days, 120) }, (_, i) => ({ d: new Date(t - (Math.min(days, 120) - 1 - i) * DAY).toISOString().slice(0, 10), sales: 0, profit: 0 }));
  const di = Object.fromEntries(daily.map((x, i) => [x.d, i]));
  for (const o of cur) { const i = di[new Date(o.created).toISOString().slice(0, 10)]; if (i != null) { daily[i].sales += o.sales; daily[i].profit += o.profit; } }
  daily.forEach(x => { x.sales = r2(x.sales); x.profit = r2(x.profit); });

  // where the money is right now
  const waiting = await all(env, "SELECT id, usd, gift_usd, created FROM orders WHERE status = 'awaiting_payment' AND created > ?", t - 30 * DAY);
  const restRows = await all(env, `SELECT id, usd, gift_usd, parts FROM orders WHERE parts IS NOT NULL AND ${PAID}`);
  let restDue = 0, restN = 0;
  for (const r of restRows) { const p = jparse(r.parts, {}); if (p && !p.paidRest && p.todayUsd != null) { const left = Math.max(0, (r.usd || 0) - (r.gift_usd || 0) - p.todayUsd); if (left > 0.01) { restDue += left; restN++; } } }
  const toBuyRows = await all(env, `SELECT id, region, status, cur, total, usd, gift_usd, items, parts, created FROM orders WHERE status IN ('paid','awaiting_ok')`);
  const toBuy = toBuyRows.map(r => orderMoney(r, s, costs[r.id], perKg[r.id]));
  const moving = await all(env, `SELECT id, region, status, cur, total, usd, gift_usd, items, parts, created FROM orders WHERE status IN ('bought','checked','on_the_way','ready')`);
  const mv = moving.map(r => orderMoney(r, s, costs[r.id], perKg[r.id]));
  const bags = await one(env, 'SELECT COALESCE(SUM(usd), 0) AS b FROM bag_ledger').catch(() => ({ b: 0 }));
  const lira = liraFor('MW', s);
  const cash = {
    toCollect: { n: waiting.length, usd: r2(waiting.reduce((a, r) => a + Math.max(0, (r.usd || 0) - (r.gift_usd || 0)), 0)) },
    restDue: { n: restN, usd: r2(restDue) },
    toBuy: { n: toBuy.length, usd: r2(toBuy.reduce((a, o) => a + o.supplier, 0)), lira: Math.round(toBuy.reduce((a, o) => a + o.supplier, 0) * lira), cargo: r2(toBuy.reduce((a, o) => a + o.cargo, 0)), sales: r2(toBuy.reduce((a, o) => a + o.sales, 0)) },
    moving: { n: mv.length, sales: r2(mv.reduce((a, o) => a + o.sales, 0)), profit: r2(mv.reduce((a, o) => a + o.profit, 0)), cargo: r2(mv.filter(o => !o.cargoActual).reduce((a, o) => a + o.cargo, 0)) },
    bagsHeld: r2(Math.max(0, (bags && bags.b) || 0))
  };

  // business costs that aren't tied to one order
  const ex = await all(env, 'SELECT id, at, what, kind, usd, amount, cur, by FROM expenses WHERE at > ? ORDER BY at DESC', prevSince).catch(() => []);
  const exCur = ex.filter(e => e.at > since), exPrev = ex.filter(e => e.at <= since);
  const exSum = l => r2(l.reduce((a, e) => a + e.usd, 0)), exByKind = {};
  for (const e of exCur) exByKind[e.kind] = r2((exByKind[e.kind] || 0) + e.usd);
  const net = r2(total.profit - exSum(exCur)), netPrev = r2(before.profit - exSum(exPrev));

  return {
    days, since, lira, fees: { MW: +s.mwFee || 0, ZW: +s.zwFee || 0 }, rates: { frTr: s.frTr, frZw: s.frZw, mkTr: s.mkTr, mkZw: s.mkZw },
    total, before, net, netPrev, expenses: { total: exSum(exCur), prev: exSum(exPrev), byKind: exByKind, list: exCur.slice(0, 60) },
    orders: cur.sort((a, b) => b.created - a.created).slice(0, 150).map(({ lines, estSupplier, ...o }) => ({ ...o, items: lines.length, names: lines.slice(0, 3).map(l => l.name) })),
    products: products.slice(0, 150), depts, daily, cash
  };
}

// every Turkey item's price, cost and margin today, for both countries: the price list behind the shop
export async function priceList(env) {
  await loadStore(env);
  const s = storeSet(), C = catalog(), rows = [];
  let n = 0, low = 0, floor = 0, sumM = 0;
  for (const [id, p] of Object.entries(C.products)) {
    if (p.hub !== 'TR' || p.base == null || isHidden(id)) continue;
    const row = { id, name: p.n, cat: p.cat, base: p.base, kg: kgOf(id) || p.kg, deal: p.d || 0 };
    for (const reg of ['MW', 'ZW']) {
      if (!p.r.includes(reg)) continue;
      const [price, fl] = pxOf(p, reg, id), c = unitCost(p, id, reg, s);
      if (!(price > 0) || !c) continue;
      // in Zimbabwe part of the freight is charged at checkout as delivery, so it counts towards what the item brings in
      const takes = price + (reg === 'ZW' ? c.fr * s.zwShow / 100 : 0);
      const fees = takes * feePct(reg, s), cost = c.src + c.fr + c.duty + fees, profit = takes - cost;
      row[reg] = [r2(price), r2(cost), r2(profit), takes ? Math.round(profit / takes * 1000) / 1000 : 0, price <= fl * 1.001 ? 1 : 0];
      if (reg === 'MW') { n++; sumM += profit / takes; if (profit / takes < .1) low++; if (price <= fl * 1.001) floor++; }
    }
    if (row.MW || row.ZW) rows.push(row);
  }
  return { n, avgMargin: n ? sumM / n : null, low, floor, lira: liraFor('MW', s), liraZw: liraFor('ZW', s), fees: { MW: +s.mwFee || 0, ZW: +s.zwFee || 0 }, rows };
}

// one order's money, for its page in the Team Hub
export async function orderMoneyFor(env, r) {
  await loadStore(env);
  const s = storeSet(), c = await one(env, 'SELECT usd FROM order_costs WHERE order_id = ?', r.id);
  const sh = await one(env, 'SELECT s.cost, s.kg FROM shipment_orders so JOIN shipments s ON s.id = so.shipment_id WHERE so.order_id = ? AND s.cost > 0 AND s.kg > 0', r.id);
  const { lines, ...o } = orderMoney(r, s, c ? c.usd : null, sh ? sh.cost / sh.kg : null);
  return o;
}

export async function addExpense(env, who, b) {
  const what = str(b.what, 80, { req: true, name: 'what' }), kind = EXPENSE_KINDS.includes(b.kind) ? b.kind : 'other';
  const cur = ['USD', 'MWK', 'TRY'].includes(b.cur) ? b.cur : 'USD', amount = +String(b.amount).replace(/,/g, '');
  if (!(amount > 0 && amount < 1e9)) fail(400, 'bad_amount', 'Type how much it cost, e.g. 25');
  const at = b.day && /^\d{4}-\d{2}-\d{2}$/.test(b.day) ? Date.parse(b.day + 'T12:00:00Z') : now();
  if (!(at > 0) || at > now() + DAY) fail(400, 'bad_day');
  const r = cur === 'USD' ? 1 : cur === 'TRY' ? liraFor('MW', storeSet()) : rateOf(cur), usd = r2(amount / (r || 1));
  await run(env, 'INSERT INTO expenses (at, what, kind, usd, amount, cur, by) VALUES (?,?,?,?,?,?,?)', at, what, kind, usd, amount, cur, who);
  await log(env, who, 'team.expense', null, { what, kind, usd });
  return { ok: true, usd };
}
export async function deleteExpense(env, who, id) {
  const e = await one(env, 'SELECT * FROM expenses WHERE id = ?', +id); if (!e) fail(404, 'not_found');
  await run(env, 'DELETE FROM expenses WHERE id = ?', +id);
  await log(env, who, 'team.expense_delete', String(id), { what: e.what, usd: e.usd });
  return { ok: true };
}
