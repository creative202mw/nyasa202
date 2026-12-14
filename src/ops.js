// Day-to-day operations: collection codes, order ratings and shipments.
import { one, all, run, batch, log } from './db.js';
import { fail, now, str, jparse, hmac } from './util.js';
import { weightOf } from './pricing.js';
import { storeSet } from './store.js';
import { team as teamAlert } from './notify.js';
import { updateOrder } from './team.js';

/* ---------- collection codes ----------
   Each order gets a 4-digit code, worked out from the order number and the server secret (nothing to store). The
   customer sees it once the order has arrived; the team types what the customer shows and the server checks it, so the
   hub never shows the code and a parcel goes only to the person who ordered it. */
export async function pickupCode(env, no) {
  const h = await hmac(String(env.SESSION_SECRET || env.PICKUP_SECRET || 'nyasa202-pickup'), 'pickup:' + no, 'hex');
  return String(1000 + parseInt(h.slice(0, 8), 16) % 9000);
}

/* ---------- ratings: after collecting, one tap from the order card ---------- */
export async function rateOrder(env, c, no, b) {
  const r = await one(env, 'SELECT id, status, buyer FROM orders WHERE id = ? AND customer_id = ?', str(no, 20), c.id);
  if (!r) fail(404, 'order_not_found');
  if (r.status !== 'collected') fail(400, 'not_collected');
  const stars = Math.floor(+b.stars); if (!(stars >= 1 && stars <= 5)) fail(400, 'bad_stars');
  const note = str(b.note || '', 600).replace(/\s+/g, ' ').trim();
  const was = await one(env, 'SELECT stars, note FROM order_ratings WHERE order_id = ?', r.id);
  await run(env, 'INSERT INTO order_ratings (order_id, customer_id, stars, note, at) VALUES (?,?,?,?,?) ON CONFLICT(order_id) DO UPDATE SET stars = excluded.stars, note = excluded.note, at = excluded.at', r.id, c.id, stars, note, now());
  await log(env, c.id, 'order.rated', r.id, { stars });
  // a low score reaches the team at once, while there's still time to put it right
  if (stars <= 3 && (!was || was.stars > 3 || was.note !== note)) {
    const name = (jparse(r.buyer, {}).name || '').split(' ')[0] || 'A customer';
    await teamAlert(env, `⚠️ ${r.id} rated ${stars}/5 by ${name}${note ? `: “${note.slice(0, 300)}”` : ''}. Worth a message today.`).catch(() => {});
  }
  return { rating: { stars, note } };
}
export async function ratingsFor(env, ids) {
  if (!ids.length) return {};
  const rows = await all(env, `SELECT order_id, stars, note FROM order_ratings WHERE order_id IN (${ids.map(() => '?').join(',')})`, ...ids);
  return Object.fromEntries(rows.map(x => [x.order_id, { stars: x.stars, note: x.note || '' }]));
}
export async function ratingSummary(env, since) {
  const rows = await all(env, 'SELECT r.order_id, r.stars, r.note, r.at, o.buyer FROM order_ratings r LEFT JOIN orders o ON o.id = r.order_id WHERE r.at > ? ORDER BY r.at DESC LIMIT 200', since);
  const n = rows.length, avg = n ? rows.reduce((a, x) => a + x.stars, 0) / n : null, dist = [1, 2, 3, 4, 5].map(k => rows.filter(x => x.stars === k).length);
  return { n, avg, dist, recent: rows.filter(x => x.note || x.stars <= 3).slice(0, 6).map(x => ({ no: x.order_id, stars: x.stars, note: x.note || '', at: x.at, name: (jparse(x.buyer, {}).name || '').split(' ')[0] })) };
}

/* ---------- shipments ----------
   Checked orders are packed into one shipment per route. The shipment carries the tracking number, the weight on the
   scale and what the freight really cost. Marking it sent or arrived moves every order in it and tells each customer. */
const ROUTE = { MW: 'Malawi', ZW: 'Zimbabwe' };
const PACKABLE = ['paid', 'bought', 'checked'];
const orderKg = items => items.reduce((a, i) => a + weightOf(i.id) * (+i.qty || 1), 0);
function orderLite(o) {
  const items = jparse(o.items, []), buyer = jparse(o.buyer, {}), del = jparse(o.delivery, {}), totals = jparse(o.totals, {});
  return { no: o.id, status: o.status, region: o.region, name: buyer.name || '', phone: buyer.phone || '', where: del.where || '', pickup: del.pickup || '', door: del.del === 'door', total: totals.totalText || '', kg: Math.round(orderKg(items) * 100) / 100, items: items.map(i => ({ id: i.id, name: i.name, qty: i.qty, opt: i.opt || '' })), created: o.created };
}
function shipOut(s, orders) {
  const set = storeSet(), rate = s.route === 'ZW' ? set.frZw : set.frTr, est = orders.reduce((a, o) => a + o.kg, 0);
  // what the prices assume for this weight; Zimbabwe charges part at checkout and builds part into prices
  const share = s.route === 'ZW' ? (set.zwShow + set.zwBake) / 100 : 1;
  return {
    id: s.id, route: s.route, routeName: ROUTE[s.route] || s.route, status: s.status, ref: s.ref || '', carrier: s.carrier || '', note: s.note || '',
    kg: s.kg, cost: s.cost, created: s.created, sent_at: s.sent_at, arrived_at: s.arrived_at, by: s.by,
    orders, estKg: Math.round(est * 100) / 100, rate, priced: Math.round(est * rate * share * 100) / 100,
    perKg: s.kg && s.cost ? Math.round(s.cost / s.kg * 100) / 100 : null, unchecked: orders.filter(o => o.status !== 'checked' && PACKABLE.includes(o.status)).length
  };
}
export async function shipments(env) {
  const list = await all(env, 'SELECT * FROM shipments ORDER BY created DESC, id DESC LIMIT 40');
  const links = list.length ? await all(env, `SELECT order_id, shipment_id FROM shipment_orders WHERE shipment_id IN (${list.map(() => '?').join(',')})`, ...list.map(s => s.id)) : [];
  const ids = links.map(l => l.order_id);
  const rows = ids.length ? await all(env, `SELECT id, status, region, items, buyer, delivery, totals, created FROM orders WHERE id IN (${ids.map(() => '?').join(',')})`, ...ids) : [];
  const byId = Object.fromEntries(rows.map(o => [o.id, orderLite(o)]));
  const out = list.map(s => shipOut(s, links.filter(l => l.shipment_id === s.id).map(l => byId[l.order_id]).filter(Boolean)));
  // orders waiting for a shipment: paid and not yet in an open one
  const packed = new Set(links.filter(l => { const s = list.find(x => x.id === l.shipment_id); return s && s.status === 'packing'; }).map(l => l.order_id));
  const sent = new Set(links.filter(l => { const s = list.find(x => x.id === l.shipment_id); return s && s.status !== 'packing'; }).map(l => l.order_id));
  const waiting = (await all(env, `SELECT id, status, region, items, buyer, delivery, totals, created FROM orders WHERE status IN ('paid','bought','checked') ORDER BY created ASC LIMIT 300`))
    .filter(o => !packed.has(o.id) && !sent.has(o.id)).map(orderLite);
  const last = out.find(s => s.perKg && s.status !== 'packing');
  return { shipments: out, waiting, routes: ROUTE, freight: { MW: storeSet().frTr, ZW: storeSet().frZw }, lastPerKg: last ? { id: last.id, route: last.route, perKg: last.perKg, rate: last.rate } : null };
}
export async function createShipment(env, who, b) {
  const route = String(b.route || ''); if (!ROUTE[route]) fail(400, 'bad_region');
  const n = await one(env, 'SELECT COUNT(*) n FROM shipments'), id = 'SH-' + String(1001 + ((n && n.n) || 0));
  await run(env, 'INSERT INTO shipments (id, route, status, created, by) VALUES (?,?,?,?,?)', id, route, 'packing', now(), who);
  await log(env, who, 'ship.new', id, { route });
  if (Array.isArray(b.add) && b.add.length) return updateShipment(env, who, id, { add: b.add });
  return shipments(env);
}
export async function updateShipment(env, who, id, b) {
  const s = await one(env, 'SELECT * FROM shipments WHERE id = ?', str(id, 20)); if (!s) fail(404, 'not_found');
  const stmts = [], sets = [], args = [];
  const ids = v => [...new Set((Array.isArray(v) ? v : []).filter(x => /^NY-\d{5,8}$/.test(x)))].slice(0, 100);
  if (b.add) {
    if (s.status !== 'packing') fail(400, 'shipment_sent');
    const list = ids(b.add);
    if (list.length) {
      const rows = await all(env, `SELECT id, status, region FROM orders WHERE id IN (${list.map(() => '?').join(',')})`, ...list);
      for (const o of rows) {
        if (o.region !== s.route) fail(400, 'wrong_route', o.id);
        if (!PACKABLE.includes(o.status)) fail(400, 'not_packable', o.id);
        stmts.push(['INSERT INTO shipment_orders (order_id, shipment_id, at) VALUES (?,?,?) ON CONFLICT(order_id) DO UPDATE SET shipment_id = excluded.shipment_id, at = excluded.at', o.id, s.id, now()]);
      }
    }
  }
  if (b.remove) { if (s.status !== 'packing') fail(400, 'shipment_sent'); for (const o of ids(b.remove)) stmts.push(['DELETE FROM shipment_orders WHERE order_id = ? AND shipment_id = ?', o, s.id]); }
  if (b.ref !== undefined) { sets.push('ref = ?'); args.push(str(b.ref, 60)); }
  if (b.carrier !== undefined) { sets.push('carrier = ?'); args.push(str(b.carrier, 60)); }
  if (b.note !== undefined) { sets.push('note = ?'); args.push(str(b.note, 300)); }
  const numOrNull = (v, max, code) => { if (v === null || v === '') return null; const n = Math.round(+String(v).replace(',', '.') * 100) / 100; if (!(n > 0 && n < max)) fail(400, code); return n; };
  if (b.kg !== undefined) { sets.push('kg = ?'); args.push(numOrNull(b.kg, 20000, 'bad_weight')); }
  if (b.cost !== undefined) { sets.push('cost = ?'); args.push(numOrNull(b.cost, 1e6, 'bad_cost')); }
  if (stmts.length) await batch(env, stmts);
  if (sets.length) await run(env, `UPDATE shipments SET ${sets.join(', ')} WHERE id = ?`, ...args, s.id);
  let moved = null;
  if (b.status === 'sent' || b.status === 'arrived') {
    const want = b.status === 'sent' ? 'packing' : 'sent'; if (s.status !== want) fail(400, 'bad_status');
    const inShip = (await all(env, 'SELECT order_id FROM shipment_orders WHERE shipment_id = ?', s.id)).map(x => x.order_id);
    if (!inShip.length) fail(400, 'no_orders');
    const to = b.status === 'sent' ? 'on_the_way' : 'ready', done = [], failed = [], told = [];
    for (const no of inShip) {
      try { const d = await updateOrder(env, who, no, { status: to }); done.push(no); if (d.told) told.push({ no, ...d.told }); }
      catch (e) { failed.push([no, e.code || 'error']); }
    }
    await run(env, `UPDATE shipments SET status = ?, ${b.status === 'sent' ? 'sent_at' : 'arrived_at'} = ? WHERE id = ?`, b.status, now(), s.id);
    moved = { status: to, done, failed, told };
    const route = ROUTE[s.route];
    await teamAlert(env, b.status === 'sent' ? `✈️ Shipment ${s.id} to ${route} is on its way with ${done.length} order${done.length === 1 ? '' : 's'}${b.ref || s.ref ? ` (tracking ${b.ref || s.ref})` : ''}.` : `📦 Shipment ${s.id} arrived in ${route}. ${done.length} customer${done.length === 1 ? ' was' : 's were'} told it’s ready to collect.`).catch(() => {});
  }
  await log(env, who, 'ship.update', s.id, { add: b.add ? ids(b.add).length : undefined, remove: b.remove ? ids(b.remove).length : undefined, status: b.status, ref: b.ref !== undefined || undefined, cost: b.cost !== undefined || undefined });
  const out = await shipments(env); if (moved) out.moved = moved; return out;
}
export async function deleteShipment(env, who, id) {
  const s = await one(env, 'SELECT * FROM shipments WHERE id = ?', str(id, 20)); if (!s) fail(404, 'not_found');
  if (s.status !== 'packing') fail(400, 'shipment_sent');
  await batch(env, [['DELETE FROM shipment_orders WHERE shipment_id = ?', s.id], ['DELETE FROM shipments WHERE id = ?', s.id]]);
  await log(env, who, 'ship.delete', s.id, null);
  return shipments(env);
}
export const shipmentOf = async (env, no) => { const r = await one(env, 'SELECT s.id, s.status, s.ref FROM shipment_orders x JOIN shipments s ON s.id = x.shipment_id WHERE x.order_id = ?', no); return r || null; };
