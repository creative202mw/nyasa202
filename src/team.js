// Team API. Only reachable with a valid Cloudflare Access login on the team list (checked again here, not just at the edge).
import SOURCES from './sources.json';
import { one, all, run, log, limit } from './db.js';
import { fail, now, str, jparse } from './util.js';
import { orderOut, STEPS, LABEL, payMethod, issuePay, bagPaid, payInfo } from './commerce.js';
import { pcReady } from './paychangu.js';
import { paytrReady, createLink } from './paytr.js';
import { chargeFor, money, catalog } from './pricing.js';
import { rateOf } from './fx.js';
import { sendMail, team, orderMail } from './notify.js';
import { quoteEmail, bagEmail } from './emails.js';
import { whatsapp, waReady } from './whatsapp.js';
import { notify } from './members.js';
import { claimsMap, commentCounts } from './team2.js';
import { pickupCode, shipmentOf, ratingsFor } from './ops.js';
import { safeEqual } from './util.js';
import { orderMoneyFor } from './finance.js';

export async function summary(env) {
  const counts = await all(env, 'SELECT status, COUNT(*) AS n FROM orders GROUP BY status');
  const since = now() - 30 * 864e5, rev = await all(env, "SELECT cur, SUM(total) AS t, COUNT(*) AS n FROM orders WHERE created > ? AND status NOT IN ('cancelled','awaiting_payment') GROUP BY cur", since);
  const customers = await one(env, 'SELECT COUNT(*) AS n FROM customers WHERE deleted IS NULL'), returns = await one(env, "SELECT COUNT(*) AS n FROM returns WHERE status = 'requested'");
  const newRq = await one(env, "SELECT COUNT(*) AS n FROM requests WHERE status = 'new'");
  const bagWait = await one(env, "SELECT COUNT(DISTINCT ref) AS n FROM payments WHERE link_id = 'manual' AND status = 'open' AND kind = 'bag_topup'");
  const bags = await one(env, "SELECT COUNT(*) AS n FROM bags WHERE status = 'active'"), asks = await one(env, "SELECT COUNT(*) AS n FROM orders WHERE hold = 'ask'");
  const tg = await one(env, "SELECT v FROM meta WHERE k = 'telegram'"), telegramLast = tg ? jparse(tg.v, null) : null, wa = await one(env, "SELECT v FROM meta WHERE k = 'whatsapp'"), whatsappLast = wa ? jparse(wa.v, null) : null;
  const C = catalog(), rates = { usdTry: C.set.usdTry, ...Object.fromEntries(Object.keys(C.cur).map(k => [k, rateOf(k)])) };
  return { counts: Object.fromEntries(counts.map(c => [c.status, c.n])), revenue30: rev, rates, catalogVersion: C.v, customers: customers.n, openReturns: returns.n, activeBags: bags.n, bagsWaiting: bagWait ? bagWait.n : 0, waitingForSender: asks.n, newRequests: newRq.n, telegramLast, whatsappLast,
    setup: { database: true, sessionSecret: !!env.SESSION_SECRET, google: !!env.GOOGLE_CLIENT_ID, email: !!env.RESEND_API_KEY, turnstile: !!(env.TURNSTILE_SECRET && env.TURNSTILE_SITE_KEY), paytr: paytrReady(env), paytrFx: String(env.PAYTR_FX) === '1', telegram: !!(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID), whatsapp: waReady(env), paychangu: pcReady(env), access: !!(env.ACCESS_TEAM_DOMAIN && env.ACCESS_AUD) } };
}
export async function listOrders(env, url) {
  const st = url.searchParams.get('status'), q = (url.searchParams.get('q') || '').trim().slice(0, 60);
  let rows;
  if (q) rows = await all(env, 'SELECT * FROM orders WHERE id LIKE ? OR buyer LIKE ? ORDER BY created DESC LIMIT 200', '%' + q + '%', '%' + q + '%');
  else if (st) rows = await all(env, 'SELECT * FROM orders WHERE status = ? ORDER BY created DESC LIMIT 200', str(st, 30));
  else rows = await all(env, "SELECT * FROM orders WHERE created > ? OR status NOT IN ('collected','cancelled') ORDER BY created DESC LIMIT 300", now() - 60 * 864e5);
  const cl = await claimsMap(env), cc = await commentCounts(env);
  return rows.map(r => ({ ...orderOut(r), buyer: jparse(r.buyer, {}), customer: r.customer_id, bag: r.bag_id, partsRaw: jparse(r.parts, null), claim: cl[r.id] || null, comments: cc[r.id] || 0 }));
}
export async function orderDetail(env, no) {
  const r = await one(env, 'SELECT * FROM orders WHERE id = ?', str(no, 20)); if (!r) fail(404, 'order_not_found');
  const pays = await all(env, 'SELECT id, kind, amount, currency, url, link_id, status, created, expires, paid_at, paid_amount FROM payments WHERE ref = ? ORDER BY created DESC, rowid DESC', r.id);
  const events = await all(env, 'SELECT at, actor, kind, data FROM events WHERE ref = ? ORDER BY at DESC LIMIT 50', r.id);
  const c = r.customer_id ? await one(env, 'SELECT id, email, name, phone, created FROM customers WHERE id = ?', r.customer_id) : null;
  const OL = await offerLinks(env), items = jparse(r.items, []).map(i => ({ ...i, source: SOURCES[i.id] || OL[i.id] || null }));
  const tt = jparse(r.totals, {}), fx = tt.fx || (r.usd > 0 && r.cur !== 'USD' ? Math.round(r.total / r.usd) : null);
  const cost = await one(env, 'SELECT try, usd, rate, at, by FROM order_costs WHERE order_id = ?', r.id);
  const [ship, rated] = await Promise.all([shipmentOf(env, r.id), ratingsFor(env, [r.id])]);
  return { order: { ...orderOut(r, pays), fx, fxExact: !!tt.fx }, buyer: jparse(r.buyer, {}), customer: c, items, payments: pays, events, parts: jparse(r.parts, null), bag: r.bag_id, note: r.note || '', cost: cost || null, money: await orderMoneyFor(env, r).catch(() => null), tryNow: rateOf('TRY'), shipment: ship, rating: rated[r.id] || null };
}
export async function updateOrder(env, who, no, b) {
  const r = await one(env, 'SELECT * FROM orders WHERE id = ?', str(no, 20)); if (!r) fail(404, 'order_not_found');
  const sets = [], args = []; let tl = jparse(r.timeline, []), statusChanged = null, codeChecked;
  // handing over: the customer shows their collection code, the team types it, the server checks it
  if (b.checkCode != null) {
    if (r.status !== 'ready') fail(400, 'not_ready');
    if (!safeEqual(String(b.checkCode).replace(/\D/g, ''), await pickupCode(env, r.id))) { await log(env, who, 'team.code_wrong', r.id, null); fail(400, 'wrong_code'); }
    b = { ...b, status: 'collected' }; codeChecked = true;
  } else if (b.status === 'collected' && r.status === 'ready') codeChecked = false;
  if (b.status) {
    const st = str(b.status, 30); if (![...STEPS, 'cancelled', 'awaiting_payment'].includes(st)) fail(400, 'bad_status');
    if (st !== r.status) { sets.push('status = ?'); args.push(st); tl.push([st, now()]); statusChanged = st; }
  }
  if (b.note != null) { sets.push('note = ?'); args.push(str(b.note, 1000)); }
  if (b.link) {
    // only links from known payment companies (PAY_LINK_HOSTS can add more), so a stray or forged link never reaches a customer
    const u = str(b.link, 300), host = (/^https:\/\/([^/?#\s]+)\//.exec(u) || [])[1] || '', ok = String(env.PAY_LINK_HOSTS || 'paytr.com,paychangu.com,paynow.co.zw,paypal.com,paypal.me,wise.com,flutterwave.com').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
    if (!host || !ok.some(h => host.toLowerCase() === h || host.toLowerCase().endsWith('.' + h))) fail(400, 'bad_link');
    await run(env, 'INSERT INTO payments (id, kind, ref, amount, currency, usd, url, status, created, expires) VALUES (?,?,?,?,?,?,?,?,?,?)', 'M' + now(), 'order', r.id, 0, 'TL', 0, u, 'open', now(), now() + 47.5 * 3600e3);
  }
  if (b.markPaid === true && r.status === 'awaiting_payment') { sets.push('status = ?'); args.push(r.hold === 'ask' ? 'awaiting_ok' : 'paid'); tl.push(['paid', now()]); statusChanged = 'paid'; await run(env, "UPDATE payments SET status = 'cancelled' WHERE ref = ? AND status = 'open'", r.id); }
  // what the team paid the supplier, in lira; turned into dollars at today's lira rate so profit can be tracked
  if (b.cost !== undefined) {
    if (b.cost === null || b.cost === '' || +b.cost === 0) await run(env, 'DELETE FROM order_costs WHERE order_id = ?', r.id);
    else {
      const tl = Math.round(+String(b.cost).replace(',', '.') * 100) / 100; if (!(tl > 0 && tl < 1e7)) fail(400, 'bad_cost', 'Type the lira you paid, e.g. 2450');
      const rate = rateOf('TRY'), u = Math.round(tl / rate * 100) / 100;
      await run(env, 'INSERT INTO order_costs (order_id, try, usd, rate, at, by) VALUES (?,?,?,?,?,?) ON CONFLICT(order_id) DO UPDATE SET try = excluded.try, usd = excluded.usd, rate = excluded.rate, at = excluded.at, by = excluded.by', r.id, tl, u, rate, now(), who);
    }
  }
  if (b.restPaid === true && r.parts) { const p = jparse(r.parts, {}); p.paidRest = true; sets.push('parts = ?'); args.push(JSON.stringify(p)); }
  if (sets.length) { sets.push('timeline = ?', 'updated = ?'); args.push(JSON.stringify(tl), now()); await run(env, `UPDATE orders SET ${sets.join(', ')} WHERE id = ?`, ...args, r.id); }
  await log(env, who, 'team.order_update', r.id, { status: statusChanged, link: !!b.link, note: b.note != null, cost: b.cost !== undefined ? b.cost : undefined, code: codeChecked });
  // every step is sent to the customer: their account inbox, email, and WhatsApp when the WhatsApp API is on.
  // The reply says how they were told, so the hub can offer to send it on WhatsApp by hand when it isn't.
  let told = null;
  if (b.link && !statusChanged) {
    const c = r.customer_id ? await one(env, 'SELECT email FROM customers WHERE id = ?', r.customer_id) : null, by = jparse(r.buyer, {}), text = 'Your secure payment link is ready. Open your order to pay. It works for 48 hours.';
    await notify(env, r.customer_id, 'order', `${r.id}: payment link ready`, text, r.id);
    const wa = await whatsapp(env, by.phone, 'update', [String(by.name || '').split(' ')[0] || 'there', r.id, text]).catch(() => ({}));
    if (c && c.email) { const m = orderMail(env, { id: r.id, items: jparse(r.items, []), totals: jparse(r.totals, {}), delivery: jparse(r.delivery, {}) }, 'status', { label: 'Payment link ready', text, status: r.status }); await sendMail(env, { to: c.email, ...m }).catch(() => {}); }
    told = { text, email: !!(c && c.email), inbox: !!r.customer_id, whatsapp: !!(wa && wa.sent), name: by.name || '', phone: by.phone || '' };
  }
  if (statusChanged && statusChanged !== 'awaiting_payment') {
    const c = r.customer_id ? await one(env, 'SELECT email FROM customers WHERE id = ?', r.customer_id) : null, by = jparse(r.buyer, {}), texts = { paid: 'Payment received. Your order is confirmed and we’ll keep you updated at every step.', bought: 'Your order is reserved for you. Next we check and photograph it.', checked: 'Your items are checked and photographed. They go out with the next shipment.', on_the_way: 'Your order is on the way.', ready: 'Your order has arrived in your city. We’ll contact you to collect it, or to deliver it to your door for a small fee.', collected: 'Collected. Enjoy it, and thank you for shopping with us.', cancelled: 'Your order was cancelled. Any payment you made is refunded.' };
    let text = texts[statusChanged];
    if (statusChanged === 'ready' && text) text += ` Your collection code is ${await pickupCode(env, r.id)}. Show it when you collect.`;
    if (text) {
      await notify(env, r.customer_id, 'order', `${r.id}: ${statusChanged === 'paid' ? 'payment received' : LABEL[statusChanged]}`, text, r.id);
      const wa = await whatsapp(env, by.phone, 'update', [String(by.name || '').split(' ')[0] || 'there', r.id, text]).catch(() => ({}));
      if (c && c.email) { const o = { id: r.id, items: jparse(r.items, []), totals: jparse(r.totals, {}), delivery: jparse(r.delivery, {}) }, m = statusChanged === 'paid' ? orderMail(env, o, 'paid') : orderMail(env, o, 'status', { label: LABEL[statusChanged], text, status: statusChanged }); await sendMail(env, { to: c.email, ...m }).catch(() => {}); }
      told = { text, email: !!(c && c.email), inbox: !!r.customer_id, whatsapp: !!(wa && wa.sent), name: by.name || '', phone: by.phone || '', status: statusChanged };
    }
  }
  const out = await orderDetail(env, r.id); if (told) out.told = told; return out;
}
export async function newLink(env, who, no, b = {}) {
  const r = await one(env, 'SELECT * FROM orders WHERE id = ?', str(no, 20)); if (!r) fail(404, 'order_not_found');
  const method = payMethod(env, r.cur, b.method); if (method === 'card' ? !paytrReady(env) : !pcReady(env)) fail(503, 'payments_not_ready');
  const tt = jparse(r.totals, {}), parts = jparse(r.parts, null), rest = parts && parts.paidToday && !parts.paidRest, by = jparse(r.buyer, {});
  const display = rest ? parts.later : parts ? parts.today : (tt.due != null ? tt.due : r.total), usd = rest ? Math.max(0, r.usd - r.gift_usd - parts.todayUsd) : parts ? parts.todayUsd : Math.max(0, r.usd - r.gift_usd);
  await run(env, "UPDATE payments SET status = 'replaced' WHERE ref = ? AND status = 'open'", r.id);
  const url = await issuePay(env, method, { kind: rest ? 'order_rest' : 'order', ref: r.id, cur: r.cur, display, usd, name: `Nyasa202 order ${r.id}${rest ? ' rest' : ''}`, email: by.email, payer: by.name });
  if (!url) fail(502, 'payment_link_failed');
  await log(env, who, 'team.new_link', r.id, { method }); return { url, via: method };
}
// items the team found for a shopper keep their source link in offers
const offerLinks = async env => Object.fromEntries((await all(env, "SELECT id, link FROM offers WHERE link IS NOT NULL AND link != ''").catch(() => [])).map(o => [o.id, o.link]));
export async function buyList(env) {
  const rows = await all(env, "SELECT id, items, parts, created FROM orders WHERE status = 'paid' ORDER BY created ASC LIMIT 300"), map = new Map(), OL = await offerLinks(env);
  for (const r of rows) {
    const parts = jparse(r.parts, null); if (parts && !parts.paidRest) continue;
    for (const i of jparse(r.items, [])) {
      const k = i.id + '|' + (i.opt || ''); const e = map.get(k) || { id: i.id, name: i.name, opt: i.opt, qty: 0, orders: [], source: SOURCES[i.id] || OL[i.id] || null };
      e.qty += i.qty; e.orders.push(r.id); map.set(k, e);
    }
  }
  return [...map.values()].sort((a, b) => (a.source || '').localeCompare(b.source || ''));
}
export async function customers(env) {
  return all(env, `SELECT c.id, c.email, c.name, c.phone, c.region, c.created, c.last_seen, (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS orders, (SELECT COALESCE(SUM(o.usd),0) FROM orders o WHERE o.customer_id = c.id AND o.status NOT IN ('cancelled','awaiting_payment')) AS spent, COALESCE(p.mail_opt,0) AS mail, COALESCE(p.wa_opt,0) AS wa, CASE WHEN p.photo IS NULL THEN 0 ELSE 1 END AS hasPhoto FROM customers c LEFT JOIN customer_prefs p ON p.customer_id = c.id WHERE c.deleted IS NULL ORDER BY c.created DESC LIMIT 300`);
}
export async function bags(env) {
  const rows = await all(env, "SELECT b.*, c.email AS cemail, c.phone AS cphone, (SELECT COALESCE(SUM(usd),0) FROM bag_ledger l WHERE l.bag_id = b.id) AS bal FROM bags b LEFT JOIN customers c ON c.id = b.customer_id WHERE b.status != 'deleted' ORDER BY b.created DESC LIMIT 200");
  const pays = await all(env, "SELECT p.id, p.ref, p.amount, p.currency, p.created, n.says, n.ref AS sref, n.at AS sat FROM payments p LEFT JOIN pay_notes n ON n.pay_id = p.id WHERE p.link_id = 'manual' AND p.status = 'open' AND p.kind = 'bag_topup' ORDER BY p.created ASC");
  const by = {}; for (const p of pays) (by[p.ref] = by[p.ref] || []).push({ id: p.id, amount: p.amount, cur: p.currency, created: p.created, says: !!p.says, sref: p.sref || '', sat: p.sat || null });
  const out = rows.map(b => ({ id: b.id, status: b.status, from: jparse(b.sender, {}).name, email: b.cemail || '', phone: b.cphone || '', to: jparse(b.recipient, {}), cur: b.cur, amt: b.amt, freq: b.freq, balanceUsd: Math.round(b.bal * 100) / 100, paused: !!b.paused, created: b.created, waiting: by[b.id] || [] }));
  return { bags: out, payInfo: payInfo() };
}
// the team saw the money arrive: the bag goes live (or gets topped up) and the sender is emailed the link
export async function bagReceived(env, who, id, b) {
  const bag = await one(env, 'SELECT * FROM bags WHERE id = ?', str(id, 20)); if (!bag) fail(404, 'bag_not_found');
  const p = await one(env, "SELECT * FROM payments WHERE id = ? AND ref = ? AND link_id = 'manual' AND status = 'open'", str(b.pay, 20), bag.id); if (!p) fail(404, 'payment_not_found');
  let amt = b.amount != null && b.amount !== '' ? Math.round(+b.amount * 100) / 100 : p.amount; if (!(amt > 0 && amt <= 20000)) fail(400, 'bad_amount');
  const usd = amt / rateOf(bag.cur), note = str(b.note, 80);
  const r = await run(env, "UPDATE payments SET status = 'paid', amount = ?, usd = ?, paid_amount = ?, paid_at = ? WHERE id = ? AND status = 'open'", amt, usd, note ? 'team: ' + note : 'team', now(), p.id);
  if (!r.meta || !r.meta.changes) fail(409, 'already_done');
  await bagPaid(env, { ...p, amount: amt, usd, currency: bag.cur });
  await log(env, who, 'team.bag_received', bag.id, { pay: p.id, amt, cur: bag.cur, note }); return { ok: true };
}
export async function bagPayCancel(env, who, id, pay) {
  const r = await run(env, "UPDATE payments SET status = 'cancelled' WHERE id = ? AND ref = ? AND link_id = 'manual' AND status = 'open'", str(pay, 20), str(id, 20));
  if (!r.meta || !r.meta.changes) fail(404, 'payment_not_found');
  await log(env, who, 'team.bag_pay_cancel', id, { pay }); return { ok: true };
}
export async function bagRemind(env, who, id) {
  const bag = await one(env, 'SELECT * FROM bags WHERE id = ?', str(id, 20)); if (!bag) fail(404, 'bag_not_found');
  const p = await one(env, "SELECT * FROM payments WHERE ref = ? AND link_id = 'manual' AND status = 'open' ORDER BY created DESC LIMIT 1", bag.id); if (!p) fail(404, 'payment_not_found');
  if (!(await limit(env, 'brm:' + bag.id, 3, 86400e3))) fail(429, 'slow_down');
  const c = await one(env, 'SELECT email FROM customers WHERE id = ?', bag.customer_id); if (!c || !c.email) fail(400, 'no_email');
  await sendMail(env, { to: c.email, ...bagEmail(env, 'howto', { to: jparse(bag.recipient, {}).name || 'family', id: bag.id, amount: `${p.currency} ${p.amount}`, info: payInfo(), top: bag.status === 'active' }) });
  await log(env, who, 'team.bag_remind', bag.id); return { ok: true };
}
export async function requestsList(env) { return all(env, 'SELECT * FROM requests ORDER BY created DESC LIMIT 150'); }
export async function updateRequest(env, who, id, b) {
  const r = await one(env, 'SELECT * FROM requests WHERE id = ?', id); if (!r) fail(404, 'request_not_found');
  const st = b.status != null ? str(b.status, 20) : r.status; if (!['new', 'looking', 'quoted', 'accepted', 'declined', 'not_found', 'done'].includes(st)) fail(400, 'bad_status');
  const q = b.quote != null ? str(b.quote, 600) : r.quote, note = b.note != null ? str(b.note, 1000) : r.note;
  await run(env, 'UPDATE requests SET status = ?, quote = ?, note = ?, updated = ? WHERE id = ?', st, q, note, now(), r.id);
  await log(env, who, 'team.request', r.id, { st });
  if (r.email && b.quote != null && q && q !== r.quote) await sendMail(env, { to: r.email, ...quoteEmail(env, r, q) }).catch(() => {});
  if (b.quote != null && q && q !== r.quote) await notify(env, r.customer_id, 'quote', `Your quote for ${r.id} is ready`, q, r.id);
  if (b.quote != null && q && q !== r.quote) await whatsapp(env, r.phone, 'quote', [String(r.name || '').split(' ')[0] || 'there', r.id, q]).catch(() => {});
  return one(env, 'SELECT * FROM requests WHERE id = ?', r.id);
}
export async function returnsList(env) {
  const rows = await all(env, 'SELECT r.*, o.items AS oitems FROM returns r LEFT JOIN orders o ON o.id = r.order_id ORDER BY r.created DESC LIMIT 200');
  return rows.map(({ oitems, ...r }) => { const its = jparse(oitems, []); return { ...r, names: jparse(r.items, []).map(id => { const i = its.find(x => x.id === id); return i ? i.name + (i.opt ? ' (' + i.opt + ')' : '') : id; }) }; });
}
export async function updateReturn(env, who, id, b) {
  const st = str(b.status, 20); if (!['requested', 'approved', 'received', 'refunded', 'rejected'].includes(st)) fail(400, 'bad_status');
  await run(env, 'UPDATE returns SET status = ?, updated = ? WHERE id = ?', st, now(), str(id, 20)); await log(env, who, 'team.return', id, { st }); return { ok: true };
}
export async function bagRefund(env, who, id, b) {
  const bag = await one(env, 'SELECT * FROM bags WHERE id = ?', str(id, 20)); if (!bag) fail(404, 'bag_not_found');
  const usd = Math.round(+b.usd * 100) / 100; if (!(usd > 0)) fail(400, 'bad_amount');
  const bal = (await one(env, 'SELECT COALESCE(SUM(usd),0) AS b FROM bag_ledger WHERE bag_id = ?', bag.id)).b; if (usd > bal + 1e-6) fail(400, 'more_than_balance');
  await run(env, 'INSERT INTO bag_ledger (bag_id, kind, usd, ref, at) VALUES (?,?,?,?,?)', bag.id, 'payout', -usd, 'team:' + who, now());
  await log(env, who, 'team.bag_payout', bag.id, { usd }); return { ok: true };
}
export async function testAlert(env, who) { const r = await team(env, `✅ Test from the Nyasa202 dashboard (${who}). Alerts work.`); if (r.skipped) fail(400, 'telegram_not_set_up'); if (!r.sent) fail(502, 'telegram_failed', r.error); return { ok: true }; }
