// Orders, payments, gift bags and returns. Every amount here comes from pricing.js, never from the browser.
import { one, all, run, batch, log, limit } from './db.js';
import { COMPANY } from './company.js'; // the version of the Terms and Refund Policy the buyer accepted is kept with the order
import { fail, now, str, phone as cleanPhone, digits, alnum, token, jparse, ip } from './util.js';
import { quote, money, chargeFor, pickupName, catalog, openHubs } from './pricing.js';
import { pickupCode, ratingsFor } from './ops.js';
import { pausedFor, storeRow } from './store.js';
import { createLink, checkCallback, paytrReady } from './paytr.js';
import { pcReady, pcCreate, pcVerify, pcSignatureOk } from './paychangu.js';
import { rateOf, fxVersion } from './fx.js';
import { notify } from './members.js';
import { sendMail, team, orderMail } from './notify.js';
import { bagEmail, laybyEmail } from './emails.js';
import { whatsapp } from './whatsapp.js';
const firstName = n => String(n || '').trim().split(/\s+/)[0] || 'there';
import { currentCustomer, requireCustomer } from './auth.js';

const DAY = 864e5;
export const STEPS = ['paid', 'bought', 'checked', 'on_the_way', 'ready', 'collected'];
export const LABEL = { awaiting_payment: 'Waiting for payment', awaiting_ok: 'Waiting for the sender to OK it', paid: 'Paid', bought: 'Reserved for you', checked: 'Checked and photographed', on_the_way: 'On the way', ready: 'Ready to collect', collected: 'Collected', cancelled: 'Cancelled' };
const BAG_CURS = { GBP: 1, USD: 1, EUR: 1, ZAR: 1 };

/* ---------- shaping rows for the browser ---------- */
export function orderOut(r, pays = []) {
  pays = [...pays].sort((x, y) => y.created - x.created); // newest first: the latest link is the one to pay
  const items = jparse(r.items, []), totals = jparse(r.totals, {}), parts = jparse(r.parts, null), delivery = jparse(r.delivery, {}), buyer = jparse(r.buyer, {});
  const { fmt } = money(r.cur), open = pays.find(p => p.status === 'open' && (!p.expires || p.expires > now()));
  return {
    no: r.id, status: r.status, label: LABEL[r.status] || r.status, step: STEPS.indexOf(r.status), region: r.region, cur: r.cur, total: r.total, totalText: fmt(r.total), usd: r.usd,
    created: r.created, updated: r.updated, items: items.map(i => ({ id: i.id, qty: i.qty, size: i.size, ci: i.ci, name: i.name, opt: i.opt, amtText: i.amtText })),
    totals: { sub: totals.subText, del: totals.delText, gift: totals.giftText || null, total: totals.totalText, due: totals.dueText || null },
    delivery: { del: delivery.del, pickup: delivery.pickup, where: delivery.where }, buyer: { name: buyer.name, collector: buyer.collector || '' },
    gift: r.gift_usd > 0 ? { amtText: totals.giftText, from: totals.giftFrom || '' } : null, hold: r.hold || null,
    parts: parts ? { todayText: fmt(parts.today), laterText: fmt(parts.later), due: parts.due, paidToday: !!parts.paidToday, paidRest: !!parts.paidRest } : null,
    pay: open ? { url: open.url, expires: open.expires, kind: open.kind, via: viaOf(open), amountText: open.currency + ' ' + open.amount } : null, payVia: pays.length ? viaOf(pays[0]) : null,
    timeline: jparse(r.timeline, []), canReturn: ['ready', 'collected', 'on_the_way', 'checked', 'bought', 'paid'].includes(r.status)
  };
}
const viaOf = p => p.link_id === 'paychangu' ? 'mobile' : 'card';
const pushTl = (r, status) => JSON.stringify([...jparse(r.timeline, []), [status, now()]]);

async function newOrderId(env) {
  for (let i = 0; i < 6; i++) { const id = 'NY-' + digits(6); if (!(await one(env, 'SELECT id FROM orders WHERE id = ?', id))) return id; }
  return 'NY-' + Date.now().toString().slice(-8);
}
async function bagBalance(env, bagId) { const r = await one(env, 'SELECT COALESCE(SUM(usd), 0) AS b FROM bag_ledger WHERE bag_id = ?', bagId); return Math.max(0, Math.round((r ? r.b : 0) * 1e6) / 1e6); }

/* ---------- payment links ---------- */
async function issueLink(env, { kind, ref, cur, display, usd, name, email }) {
  if (!paytrReady(env)) return null;
  const ch = chargeFor(env, cur, display, usd);
  try {
    const l = await createLink(env, { name, amount: ch.amount, currency: ch.currency, email });
    await run(env, 'INSERT INTO payments (id, kind, ref, amount, currency, usd, link_id, url, status, created, expires) VALUES (?,?,?,?,?,?,?,?,?,?,?)', l.callbackId, kind, ref, ch.amount, ch.currency, usd, l.id, l.url, 'open', now(), now() + 47.5 * 3600e3);
    return l.url;
  } catch (e) { await log(env, 'system', 'paytr.link_failed', ref, { msg: String(e.message).slice(0, 200) }); await team(env, `⚠️ Couldn't create a card payment link for ${ref}. Send payment details on WhatsApp instead.`); return null; }
}
// No card page yet (or it failed): a gift-bag payment the team confirms by hand in Team Hub → Gift bags.
// It sits in payments as link_id 'manual' with no url, so the same bagPaid() runs when it's confirmed.
export const payInfo = () => String((storeRow() || {}).payInfo || '');
async function manualPay(env, { ref, cur, amt, usd }) {
  const same = await one(env, "SELECT id FROM payments WHERE ref = ? AND link_id = 'manual' AND status = 'open' AND amount = ?", ref, amt);
  if (same) return same.id;
  const open = await all(env, "SELECT id FROM payments WHERE ref = ? AND link_id = 'manual' AND status = 'open' ORDER BY created ASC", ref);
  for (const o of open.slice(0, Math.max(0, open.length - 2))) await run(env, "UPDATE payments SET status = 'replaced' WHERE id = ?", o.id);
  const id = 'M' + alnum(11);
  await run(env, 'INSERT INTO payments (id, kind, ref, amount, currency, usd, link_id, url, status, created, expires) VALUES (?,?,?,?,?,?,?,?,?,?,?)', id, 'bag_topup', ref, amt, cur, usd, 'manual', '', 'open', now(), now() + 45 * DAY);
  return id;
}
async function howToPay(env, bag, amt, top) {
  const c = await one(env, 'SELECT email FROM customers WHERE id = ?', bag.customer_id), r = jparse(bag.recipient, {});
  if (c && c.email) await sendMail(env, { to: c.email, ...bagEmail(env, 'howto', { to: r.name || 'family', id: bag.id, amount: `${bag.cur} ${amt}`, info: payInfo(), top }) }).catch(() => {});
}
// kwacha by mobile money on PayChangu: exactly the shop price, no conversion. Its checkout pages are short-lived,
// so a stored link counts as open for 40 minutes and "Pay now" after that makes a fresh one.
async function issueMobile(env, { kind, ref, display, usd, name, email, title }) {
  if (!pcReady(env)) return null;
  try {
    const l = await pcCreate(env, { amount: display, ref, kind, email, name, title: 'Nyasa202', desc: title });
    await run(env, 'INSERT INTO payments (id, kind, ref, amount, currency, usd, link_id, url, status, created, expires) VALUES (?,?,?,?,?,?,?,?,?,?,?)', l.txRef, kind, ref, Math.round(display), 'MWK', usd, 'paychangu', l.url, 'open', now(), now() + 40 * 60e3);
    return l.url;
  } catch (e) { await log(env, 'system', 'paychangu.failed', ref, { msg: String(e.message).slice(0, 200) }); await team(env, `⚠️ Couldn't start a mobile money payment for ${ref}: ${String(e.message).slice(0, 120)}`); return null; }
}
// card (PayTR, charged abroad so the bank converts at the official rate) or kwacha (PayChangu, the shop price)
export function payMethod(env, cur, want) {
  const mobileOk = cur === 'MWK' && pcReady(env);
  if (want === 'mobile' && mobileOk) return 'mobile';
  if (!paytrReady(env) && mobileOk) return 'mobile';
  return 'card';
}
export async function issuePay(env, method, a) {
  if (method === 'mobile') return issueMobile(env, { ...a, title: a.name, name: a.payer || '' });
  return issueLink(env, a);
}
async function paysFor(env, ref) { return all(env, 'SELECT * FROM payments WHERE ref = ? ORDER BY created DESC, rowid DESC', ref); }

/* ---------- create an order ---------- */
export async function createOrder(env, req, b) {
  const cust = await currentCustomer(env, req), bagToken = b.bag ? str(b.bag, 64) : '';
  if (!cust && !bagToken) fail(401, 'signin_required');
  if (b.agree !== true) fail(400, 'accept_terms');
  if (!(await limit(env, 'o:' + (cust ? cust.id : ip(req)), 12, 3600e3))) fail(429, 'slow_down');
  // the same checkout sent twice (a double tap, a retried request) gives back the first order
  const idem = /^[A-Za-z0-9_-]{8,40}$/.test(String(b.key || '')) ? (cust ? cust.id : 'bag:' + bagToken) + ':' + b.key : null;
  if (idem) { const prev = await one(env, 'SELECT * FROM orders WHERE idem = ?', idem); if (prev) { const pays = await paysFor(env, prev.id), out = orderOut(prev, pays); return { order: out, payUrl: out.pay ? out.pay.url : null, repeat: true }; } }
  const region = b.region === 'ZW' ? 'ZW' : 'MW', cur = str(b.cur, 3, { req: true, name: 'currency' }).toUpperCase();
  if (pausedFor(region)) fail(409, 'orders_paused'); // the team paused new orders (Team Hub → Store settings)
  // the shop showed prices at one rate; if the team changed it since, show the new prices before charging
  if (b.fxv && String(b.fxv) !== fxVersion()) fail(409, 'prices_changed');
  // delivery is to a city; on arrival the team arranges collection or paid door delivery with the customer
  const del = 'city', where = pickupName(region, str(b.pickup, 20, { req: true, name: 'pickup' })); if (!where) fail(400, 'bad_pickup');
  const buyer = { name: str(b.name, 80, { req: true, name: 'name' }), phone: cleanPhone(b.phone, true), collector: str(b.collector, 80), email: cust ? cust.email : '' };
  const q = quote({ region, cur, lines: b.lines, door: false, bus: false, open: openHubs(env), member: !!cust });
  const { rnd, flo, fmt, C } = money(cur);

  // a gift bag pays first
  let bag = null, giftDisp = 0, giftUsd = 0, hold = null;
  if (bagToken) {
    bag = await one(env, "SELECT * FROM bags WHERE token = ? AND status = 'active'", bagToken); if (!bag) fail(400, 'bag_not_active');
    if (bag.region !== region) fail(400, 'bag_other_region');
    const cats = jparse(bag.cats, []), bal = await bagBalance(env, bag.id);
    const eligible = q.items.filter(i => !cats.length || cats.includes(i.cat)).reduce((a, i) => a + i.amt, 0);
    if (bal > 0 && eligible > 0) { giftDisp = flo(Math.min(bal * C.rate, eligible + q.del, q.total)); giftUsd = giftDisp / C.rate; }
    if (giftUsd > 0 && bag.ask_usd > 0 && giftUsd > bag.ask_usd + 1e-6) hold = 'ask';
  }
  const due = Math.max(0, Math.round((q.total - giftDisp) * 100) / 100), dueUsd = Math.max(0, q.usd - giftUsd);
  let parts = null;
  if (b.parts === true && !bag && q.usd >= 25 && due > 0) { const today = rnd(due * .3); parts = { today, later: Math.round((due - today) * 100) / 100, todayUsd: dueUsd * today / due, due: now() + 28 * DAY }; }
  const id = await newOrderId(env), status = due <= 0 ? (hold ? 'awaiting_ok' : 'paid') : 'awaiting_payment';
  const sender = bag ? jparse(bag.sender, {}) : null;
  const totals = { terms: COMPANY.policiesEffectiveIso, subText: q.subText, delText: q.delText, totalText: fmt(q.total), gift: giftDisp, giftText: giftDisp ? fmt(giftDisp) : null, giftFrom: sender ? sender.name : null, due, dueText: fmt(due), fx: C.rate };
  const t = now();
  const stmts = [['INSERT INTO orders (id, customer_id, region, status, cur, total, usd, gift_usd, bag_id, hold, buyer, delivery, items, totals, parts, terms_at, idem, timeline, created, updated) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
    id, cust ? cust.id : null, region, status, cur, q.total, q.usd, giftUsd, bag ? bag.id : null, hold, JSON.stringify(buyer), JSON.stringify({ del, pickup: b.pickup, where }), JSON.stringify(q.items), JSON.stringify(totals), parts ? JSON.stringify(parts) : null, t, idem, JSON.stringify([[status, t]]), t, t]];
  if (giftUsd > 0) stmts.push(['INSERT INTO bag_ledger (bag_id, kind, usd, ref, at) VALUES (?,?,?,?,?)', bag.id, 'spend', -giftUsd, id, t]);
  if (cust) stmts.push(['UPDATE customers SET name = COALESCE(name, ?), phone = COALESCE(phone, ?) WHERE id = ?', buyer.name, buyer.phone, cust.id]);
  await batch(env, stmts);
  await log(env, cust ? cust.id : 'bag:' + (bag ? bag.id : ''), 'order.created', id, { total: q.total, cur, gift: giftDisp });

  let payUrl = null;
  const method = payMethod(env, cur, b.pay);
  if (due > 0) payUrl = await issuePay(env, method, { kind: 'order', ref: id, cur, display: parts ? parts.today : due, usd: parts ? parts.todayUsd : dueUsd, name: `Nyasa202 order ${id}`, email: buyer.email, payer: buyer.name });
  const row = await one(env, 'SELECT * FROM orders WHERE id = ?', id), out = orderOut(row, await paysFor(env, id));
  await team(env, `🛍 New order ${id} · ${totals.totalText}${giftDisp ? ` (gift ${totals.giftText})` : ''}\n${buyer.name} · ${buyer.phone}\n${where}\n${q.items.map(i => `• ${i.name}${i.opt ? ' (' + i.opt + ')' : ''} × ${i.qty}`).join('\n')}\n${due <= 0 ? (hold ? 'Waiting for the sender to OK it' : 'Paid in full by gift') : payUrl ? (method === 'mobile' ? 'Paying by mobile money (PayChangu)' : 'card link sent') : 'No payment link: send them how to pay on WhatsApp, then mark it paid in the hub'}`);
  // mobile money pages only last minutes, so WhatsApp points to their orders instead of the page itself
  if (payUrl && method === 'mobile') await whatsapp(env, buyer.phone, 'update', [firstName(buyer.name), id, `order received. Pay ${totals.dueText || totals.totalText} with Airtel Money or TNM Mpamba from Your orders on ${(env.SITE_URL || 'www.creativeincmw.com').replace(/^https?:\/\//, '').replace(/\/$/, '')}. We hold it for 48 hours.`]).catch(() => {});
  else if (payUrl) await whatsapp(env, buyer.phone, 'pay', [firstName(buyer.name), id, totals.dueText || totals.totalText, payUrl]).catch(() => {});
  if (buyer.email) { const m = orderMail(env, { ...q, id, totals, delivery: { where } }, 'placed', { payUrl, mobile: !!payUrl && method === 'mobile' }); await sendMail(env, { to: buyer.email, ...m }).catch(() => {}); }
  if (hold && bag) await notifySender(env, bag, row, 'ask');
  return { order: out, payUrl };
}

export async function myOrders(env, req) {
  const c = await requireCustomer(env, req);
  const rows = await all(env, 'SELECT * FROM orders WHERE customer_id = ? ORDER BY created DESC LIMIT 100', c.id);
  const pays = rows.length ? await all(env, `SELECT * FROM payments WHERE ref IN (${rows.map(() => '?').join(',')}) ORDER BY created DESC, rowid DESC`, ...rows.map(r => r.id)) : [];
  const out = rows.map(r => orderOut(r, pays.filter(p => p.ref === r.id))), rated = await ratingsFor(env, rows.filter(r => r.status === 'collected').map(r => r.id));
  // the collection code shows once the order has arrived; after collecting, the rating the customer gave (if any)
  for (const o of out) { if (o.status === 'ready') o.code = await pickupCode(env, o.no); if (rated[o.no]) o.rating = rated[o.no]; }
  return out;
}
async function ownOrder(env, req, no) {
  const c = await requireCustomer(env, req), r = await one(env, 'SELECT * FROM orders WHERE id = ? AND customer_id = ?', str(no, 20), c.id);
  if (!r) fail(404, 'order_not_found'); return { c, r };
}
export async function payOrder(env, req, no, rest, b = {}) {
  const { r } = await ownOrder(env, req, no), parts = jparse(r.parts, null), by = jparse(r.buyer, {});
  const pays = await paysFor(env, r.id), method = payMethod(env, r.cur, b.method || (pays[0] && viaOf(pays[0])));
  const open = pays.find(p => p.status === 'open' && p.expires > now() && p.kind === (rest ? 'order_rest' : 'order') && viaOf(p) === method);
  if (open) return { url: open.url, via: method };
  if (method === 'card' ? !paytrReady(env) : !pcReady(env)) fail(503, 'payments_not_ready');
  const go = async a => { const url = await issuePay(env, method, { ...a, ref: r.id, cur: r.cur, email: by.email, payer: by.name }); if (!url) fail(502, 'payment_link_failed'); return { url, via: method }; };
  if (rest) {
    if (!parts || parts.paidRest || !parts.paidToday) fail(400, 'nothing_to_pay');
    return go({ kind: 'order_rest', display: parts.later, usd: Math.max(0, r.usd - r.gift_usd - parts.todayUsd), name: `Nyasa202 order ${r.id} rest` });
  }
  if (r.status !== 'awaiting_payment') fail(400, 'nothing_to_pay');
  const tt = jparse(r.totals, {}), due = parts ? parts.today : (tt.due != null ? tt.due : r.total);
  return go({ kind: 'order', display: due, usd: parts ? parts.todayUsd : Math.max(0, r.usd - r.gift_usd), name: `Nyasa202 order ${r.id}` });
}
export async function cancelOrder(env, req, no) {
  const { c, r } = await ownOrder(env, req, no);
  if (!['awaiting_payment', 'awaiting_ok'].includes(r.status)) fail(400, 'cannot_cancel');
  await cancel(env, r, c.id, 'customer');
}
async function cancel(env, r, actor, why) {
  const stmts = [["UPDATE orders SET status = 'cancelled', timeline = ?, updated = ? WHERE id = ?", pushTl(r, 'cancelled'), now(), r.id], ["UPDATE payments SET status = 'cancelled' WHERE ref = ? AND status = 'open'", r.id]];
  if (r.bag_id && r.gift_usd > 0) stmts.push(['INSERT INTO bag_ledger (bag_id, kind, usd, ref, at) VALUES (?,?,?,?,?)', r.bag_id, 'refund', r.gift_usd, r.id, now()]);
  await batch(env, stmts); await log(env, actor, 'order.cancelled', r.id, { why });
}
export async function requestReturn(env, req, no, b) {
  const { c, r } = await ownOrder(env, req, no);
  if (!['bought', 'checked', 'on_the_way', 'ready', 'collected', 'paid'].includes(r.status)) fail(400, 'cannot_return');
  const items = jparse(r.items, []), pickIds = Array.isArray(b.items) ? b.items.map(x => String(x)).filter(x => items.some(i => i.id === x)) : [];
  if (!pickIds.length) fail(400, 'pick_items');
  const id = 'R' + alnum(8), reason = str(b.reason, 500);
  await run(env, 'INSERT INTO returns (id, order_id, customer_id, items, reason, status, created, updated) VALUES (?,?,?,?,?,?,?,?)', id, r.id, c.id, JSON.stringify(pickIds), reason, 'requested', now(), now());
  await log(env, c.id, 'return.requested', r.id, { id });
  await team(env, `↩️ Return request ${id} for ${r.id}\n${pickIds.map(x => '• ' + ((items.find(i => i.id === x) || {}).name || x)).join('\n')}\n${reason || ''}`);
  if (c.email) { const m = orderMail(env, { id: r.id, items: items.filter(i => pickIds.includes(i.id)), totals: jparse(r.totals, {}), delivery: jparse(r.delivery, {}) }, 'return'); await sendMail(env, { to: c.email, ...m }).catch(() => {}); }
  return { id, status: 'requested' };
}
export async function myReturns(env, req) { const c = await requireCustomer(env, req); return all(env, 'SELECT id, order_id, items, reason, status, created FROM returns WHERE customer_id = ? ORDER BY created DESC', c.id); }

/* ---------- 'find it for me' requests (custom and bulk) ---------- */
export const RQ_ST = ['new', 'looking', 'quoted', 'accepted', 'not_found', 'done'];
export async function createRequest(env, req, b) {
  const cust = await currentCustomer(env, req);
  if (!(await limit(env, 'rq:' + ip(req), 6, 3600e3)) || !(await limit(env, 'rqd:' + ip(req), 20, 86400e3))) fail(429, 'slow_down');
  const kind = b.kind === 'bulk' ? 'bulk' : 'one', link = str(b.link, 500), descr = str(b.desc, 600);
  if (link && !/^https?:\/\//i.test(link)) fail(400, 'bad_link');
  let photo = typeof b.photo === 'string' ? b.photo : '';
  if (photo && (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo) || photo.length > 600000)) photo = '';
  if (descr.length < 3 && !photo && !link) fail(400, 'describe_it');
  const qty = Math.max(1, Math.min(9999, Math.round(+b.qty || 1))); if (kind === 'bulk' && qty < 2) fail(400, 'bad_qty');
  const id = 'RQ' + digits(6), t = now(), r = { name: str(b.name, 80, { req: true, name: 'name' }), phone: cleanPhone(b.phone, true), email: cust ? cust.email : null };
  await run(env, 'INSERT INTO requests (id, customer_id, kind, name, phone, email, region, hub, link, photo, descr, size, color, qty, budget, by_date, biz, status, created, updated) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
    id, cust ? cust.id : null, kind, r.name, r.phone, r.email, b.region === 'ZW' ? 'ZW' : 'MW', str(b.hub, 4), link || null, photo || null, descr, str(b.size, 40), str(b.color, 40), qty, str(b.budget, 40), str(b.by, 20), str(b.biz, 80), 'new', t, t);
  await log(env, cust ? cust.id : 'guest', 'request.created', id, { kind });
  await team(env, `🔎 New ${kind === 'bulk' ? 'bulk' : 'custom'} request ${id}${qty > 1 ? ' × ' + qty : ''}\n${descr || '(see link or photo)'}${link ? '\n' + link : ''}${photo ? '\n📷 photo in the dashboard' : ''}\n${r.name} · ${r.phone}`);
  return { id };
}
export async function answerRequest(env, req, id, b) {
  const c = await requireCustomer(env, req);
  const r = await one(env, 'SELECT * FROM requests WHERE id = ? AND customer_id = ?', id, c.id); if (!r) fail(404, 'request_not_found');
  if (r.status !== 'quoted') fail(400, 'quote_not_ready');
  const st = b.answer === 'accept' ? 'accepted' : b.answer === 'decline' ? 'declined' : fail(400, 'bad_answer');
  await run(env, 'UPDATE requests SET status = ?, updated = ? WHERE id = ?', st, now(), r.id);
  await log(env, c.id, 'request.' + st, r.id);
  await team(env, st === 'accepted' ? `✅ ${r.name} accepted the quote for ${r.id}: ${r.quote || ''}\nSend the payment link · ${r.phone}` : `➖ ${r.name} declined the quote for ${r.id}.`);
  return { ok: true, status: st };
}
export async function myRequests(env, req) {
  const c = await requireCustomer(env, req);
  return all(env, 'SELECT id, kind, descr, link, size, color, qty, status, quote, created, updated FROM requests WHERE customer_id = ? ORDER BY created DESC LIMIT 50', c.id);
}

/* ---------- payment confirmations ---------- */
export async function paytrCallback(env, post) {
  if (!paytrReady(env)) return 'OK';
  if (!(await checkCallback(env, post))) return null;
  const p = await one(env, 'SELECT * FROM payments WHERE id = ?', String(post.callback_id || ''));
  if (!p) { await log(env, 'paytr', 'callback.unknown', String(post.callback_id || '').slice(0, 64)); return 'OK'; }
  if (post.status !== 'success' || p.status === 'paid') return 'OK';
  await paymentPaid(env, p, { oid: post.merchant_oid, amount: post.total_amount, cur: post.currency, test: post.test_mode, via: 'paytr' });
  return 'OK';
}
// PayChangu: the browser coming back, the webhook and the hourly check all end here, and all ask PayChangu first
async function pcCheck(env, txRef) {
  const p = await one(env, "SELECT * FROM payments WHERE id = ? AND link_id = 'paychangu'", String(txRef || '').slice(0, 40));
  if (!p) return { p: null, paid: false };
  if (p.status === 'paid') return { p, paid: true };
  const v = await pcVerify(env, p.id);
  if (!v.ok) return { p, paid: false, failed: ['failed', 'cancelled', 'expired'].includes(v.status) };
  if (v.currency !== 'MWK' || v.amount + 0.5 < p.amount) { await log(env, 'paychangu', 'payment.short', p.ref, { want: p.amount, got: v.amount, cur: v.currency }); await team(env, `⚠️ ${p.ref}: PayChangu shows MWK ${v.amount} paid, but ${p.amount} was due. Check it before buying.`); return { p, paid: false }; }
  await paymentPaid(env, p, { oid: v.reference, amount: v.amount, cur: 'MWK', test: v.mode !== 'live', via: 'paychangu' });
  return { p, paid: true };
}
export async function pcReturn(env, url) {
  if (!pcReady(env)) return { ref: '', state: 'wait' };
  const tx = url.searchParams.get('tx_ref') || '';
  const r = await pcCheck(env, tx).catch(() => ({ p: null, paid: false }));
  return { ref: r.p ? r.p.ref : '', state: r.paid ? 'ok' : (url.searchParams.get('failed') || r.failed) ? 'fail' : 'wait' };
}
export async function pcWebhook(env, raw, sig) {
  if (!pcReady(env)) return true;
  if (!(await pcSignatureOk(env, raw, sig))) { await log(env, 'paychangu', 'webhook.bad_signature', null); return false; }
  const d = jparse(raw, {}) || {}, x = d.data && typeof d.data === 'object' ? d.data : d;
  const tx = x.tx_ref || d.tx_ref || (x.meta && x.meta.tx_ref) || '';
  if (tx) await pcCheck(env, tx);
  return true;
}
async function paymentPaid(env, p, { oid, amount, cur, test, via }) {
  const res = await run(env, "UPDATE payments SET status = 'paid', paytr_oid = ?, paid_amount = ?, paid_at = ? WHERE id = ? AND status != 'paid'", String(oid || '').slice(0, 64), String(amount || '').slice(0, 20), now(), p.id);
  if (res && res.meta && res.meta.changes === 0) return;
  await log(env, via, 'payment.paid', p.ref, { kind: p.kind, amount, cur, test });
  if (p.kind === 'bag_topup') return bagPaid(env, p);
  const r = await one(env, 'SELECT * FROM orders WHERE id = ?', p.ref); if (!r) return;
  const parts = jparse(r.parts, null), how = via === 'paychangu' ? 'mobile money' : 'card';
  if (p.kind === 'order_rest' && parts) { parts.paidRest = true; await run(env, 'UPDATE orders SET parts = ?, updated = ? WHERE id = ?', JSON.stringify(parts), now(), r.id); await team(env, `💳 ${r.id}: lay-by paid in full (${how}). It can ship.`); return; }
  if (r.status === 'cancelled') { await team(env, `⚠️ ${r.id} was paid (${how}) after it was cancelled. Refund it, or reopen the order.`); return; }
  if (r.status !== 'awaiting_payment') { await team(env, `⚠️ ${r.id} was paid twice: ${p.currency} ${p.amount} by ${how}. Refund one of them.`); return; }
  if (parts) parts.paidToday = true;
  const st = r.hold === 'ask' ? 'awaiting_ok' : 'paid';
  await run(env, 'UPDATE orders SET status = ?, parts = ?, timeline = ?, updated = ? WHERE id = ?', st, parts ? JSON.stringify(parts) : null, pushTl(r, st), now(), r.id);
  await run(env, "UPDATE payments SET status = 'replaced' WHERE ref = ? AND status = 'open' AND kind = ?", r.id, p.kind);
  await notify(env, r.customer_id, 'order', `${r.id}: payment received`, st === 'paid' ? 'Your order is confirmed. We’ll keep you updated at every step.' : 'Waiting for the gift bag owner to OK it.', r.id);
  await team(env, `💳 Paid by ${how}: ${r.id} · ${p.currency} ${p.amount}${parts ? ' (first part of a lay-by)' : ''}. Time to buy it.`);
  { const by = jparse(r.buyer, {}); await whatsapp(env, by.phone, 'update', [firstName(by.name), r.id, st === 'paid' ? 'payment received. Your order is confirmed and we will keep you updated at every step.' : 'payment received. It is waiting for the gift bag owner to OK it.']).catch(() => {}); }
  const c = r.customer_id ? await one(env, 'SELECT email FROM customers WHERE id = ?', r.customer_id) : null;
  if (c && c.email) { const m = orderMail(env, { id: r.id, items: jparse(r.items, []), totals: jparse(r.totals, {}), delivery: jparse(r.delivery, {}) }, 'paid'); await sendMail(env, { to: c.email, ...m }).catch(() => {}); }
}

/* ---------- gift bags ---------- */
function bagOut(b, bal, extra = {}) {
  const s = jparse(b.sender, {}), r = jparse(b.recipient, {});
  return { id: b.id, token: b.token, status: b.status, region: b.region, from: s.name, to: r, cur: b.cur, amt: b.amt, freq: b.freq, cats: jparse(b.cats, []), askAmt: b.ask_amt, askUsd: b.ask_usd, note: b.note || '', paused: !!b.paused, nextDue: b.next_due, created: b.created, balanceUsd: bal, ...extra };
}
function bagInput(b, region) {
  const cur = str(b.cur, 3, { req: true, name: 'currency' }).toUpperCase(); if (!BAG_CURS[cur]) fail(400, 'bad_currency');
  const rate = rateOf(cur), amt = Math.round(+b.amt * 100) / 100, usd = amt / rate;
  if (!(usd >= 5 && usd <= 2000)) fail(400, 'bad_amount');
  const to = { name: str(b.to && b.to.name, 80, { req: true, name: 'recipient' }), rel: str(b.to && b.to.rel, 20), wa: cleanPhone(b.to && b.to.wa, true), pickup: str(b.to && b.to.pickup, 20, { req: true, name: 'pickup' }) };
  if (!pickupName(region, to.pickup)) fail(400, 'bad_pickup');
  const cats = Array.isArray(b.cats) ? [...new Set(b.cats.map(String))].filter(x => /^[a-z_]{2,20}$/.test(x)).slice(0, 20) : [];
  const askAmt = Math.max(0, Math.round(+b.askAmt || 0)), freq = b.freq === 'month' ? 'month' : 'once';
  return { cur, amt, usd, to, cats, askAmt, askUsd: askAmt / rate, freq, note: str(b.note, 140), from: str(b.from, 30, { req: true, name: 'your_name' }) };
}
export async function createBag(env, req, b) {
  const c = await requireCustomer(env, req);
  if (!(await limit(env, 'b:' + c.id, 10, 86400e3))) fail(429, 'slow_down');
  const region = b.region === 'ZW' ? 'ZW' : 'MW', v = bagInput(b, region), id = 'B' + alnum(10), tok = token(18), t = now();
  await run(env, 'INSERT INTO bags (id, token, customer_id, region, status, sender, recipient, cur, amt, freq, cats, ask_usd, ask_amt, note, paused, next_due, created, updated) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,NULL,?,?)',
    id, tok, c.id, region, 'awaiting_payment', JSON.stringify({ name: v.from }), JSON.stringify(v.to), v.cur, v.amt, v.freq, JSON.stringify(v.cats), v.askUsd, v.askAmt, v.note, t, t);
  await log(env, c.id, 'bag.created', id, { cur: v.cur, amt: v.amt });
  const payUrl = await issueLink(env, { kind: 'bag_topup', ref: id, cur: v.cur, display: v.amt, usd: v.usd, name: `Nyasa202 bag for ${v.to.name}`, email: c.email });
  const row = await one(env, 'SELECT * FROM bags WHERE id = ?', id);
  if (!payUrl) { await manualPay(env, { ref: id, cur: v.cur, amt: v.amt, usd: v.usd }); await howToPay(env, row, v.amt, false); }
  await team(env, `🎁 New bag ${id}: ${v.from} → ${v.to.name} (${v.to.rel || 'family'}), ${v.cur} ${v.amt} ${v.freq === 'month' ? 'monthly' : 'once'}. ${payUrl ? 'Waiting for the card payment.' : 'We emailed them how to pay. When the money lands: Team Hub → Gift bags → Payment received.'}`);
  return { bag: bagOut(row, 0), payUrl, manual: payUrl ? null : { info: payInfo() } };
}
async function ownBag(env, req, id) { const c = await requireCustomer(env, req), b = await one(env, 'SELECT * FROM bags WHERE id = ? AND customer_id = ?', str(id, 20), c.id); if (!b) fail(404, 'bag_not_found'); return { c, b }; }
export async function myBags(env, req) {
  const c = await requireCustomer(env, req), rows = await all(env, "SELECT * FROM bags WHERE customer_id = ? AND status != 'deleted' ORDER BY created DESC", c.id), out = [];
  for (const b of rows) {
    const bal = await bagBalance(env, b.id), ledger = await all(env, 'SELECT kind, usd, ref, at FROM bag_ledger WHERE bag_id = ? ORDER BY at DESC LIMIT 30', b.id);
    const orders = await all(env, 'SELECT id, status, items, gift_usd, hold, created FROM orders WHERE bag_id = ? ORDER BY created DESC LIMIT 20', b.id);
    const pays = await all(env, "SELECT p.id, p.url, p.amount, p.currency, p.expires, p.link_id, n.says FROM payments p LEFT JOIN pay_notes n ON n.pay_id = p.id WHERE p.ref = ? AND p.status = 'open' AND p.expires > ? ORDER BY p.created DESC LIMIT 3", b.id, now());
    const pay = pays[0] ? { url: pays[0].link_id === 'manual' ? '' : pays[0].url, amount: pays[0].amount, currency: pays[0].currency, expires: pays[0].expires, manual: pays[0].link_id === 'manual', says: !!pays[0].says } : null;
    out.push(bagOut(b, bal, { ledger, pay, payInfo: pay && pay.manual ? payInfo() : '', waiting: pays.filter(x => x.link_id === 'manual').map(x => ({ amount: x.amount, says: !!x.says })), orders: orders.map(o => ({ no: o.id, status: o.status, hold: o.hold, giftUsd: o.gift_usd, created: o.created, items: jparse(o.items, []).map(i => ({ id: i.id, name: i.name, qty: i.qty })) })) }));
  }
  return out;
}
export async function topUpBag(env, req, id, b) {
  const { c, b: bag } = await ownBag(env, req, id); if (bag.status === 'stopped') fail(400, 'bag_stopped');
  const rate = rateOf(bag.cur), amt = Math.round(+b.amt * 100) / 100, usd = amt / rate;
  if (!(usd >= 5 && usd <= 2000)) fail(400, 'bad_amount');
  const url = await issueLink(env, { kind: 'bag_topup', ref: bag.id, cur: bag.cur, display: amt, usd, name: `Nyasa202 top-up for ${jparse(bag.recipient, {}).name || 'family'}`, email: c.email });
  if (url) return { url };
  if (!(await limit(env, 'bm:' + bag.id, 6, 86400e3))) fail(429, 'slow_down');
  await manualPay(env, { ref: bag.id, cur: bag.cur, amt, usd }); await howToPay(env, bag, amt, bag.status === 'active');
  await team(env, `🎁 ${jparse(bag.sender, {}).name} wants to ${bag.status === 'active' ? 'top up' : 'pay for'} bag ${bag.id}: ${bag.cur} ${amt}. Confirm it in Team Hub → Gift bags when the money lands.`);
  return { url: null, manual: { info: payInfo() } };
}
// the sender says they've sent the money: the team sees it flagged, and gets a ping
export async function bagSent(env, req, id, b) {
  const { b: bag } = await ownBag(env, req, id);
  if (!(await limit(env, 'bs:' + bag.id, 6, 86400e3))) fail(429, 'slow_down');
  const p = await one(env, "SELECT * FROM payments WHERE ref = ? AND link_id = 'manual' AND status = 'open' ORDER BY created DESC LIMIT 1", bag.id); if (!p) fail(404, 'nothing_to_pay');
  const ref = str(b && b.ref, 60);
  await run(env, 'INSERT INTO pay_notes (pay_id, says, ref, at) VALUES (?,1,?,?) ON CONFLICT(pay_id) DO UPDATE SET says = 1, ref = excluded.ref, at = excluded.at', p.id, ref || null, now());
  await team(env, `💸 ${jparse(bag.sender, {}).name} says they've paid ${p.currency} ${p.amount} for bag ${bag.id}${ref ? ` (ref: ${ref})` : ''}. Check the account, then tap Payment received in Team Hub → Gift bags.`);
  await log(env, bag.customer_id, 'bag.says_paid', bag.id, { pay: p.id }); return { ok: true };
}
export async function updateBag(env, req, id, b) {
  const { c, b: bag } = await ownBag(env, req, id);
  if (b.stop === true) { await run(env, "UPDATE bags SET status = 'stopped', updated = ? WHERE id = ?", now(), bag.id); await team(env, `🛑 Bag ${bag.id} stopped by the sender. Balance stays until refunded.`); return { ok: true }; }
  if (typeof b.paused === 'boolean') await run(env, 'UPDATE bags SET paused = ?, updated = ? WHERE id = ?', b.paused ? 1 : 0, now(), bag.id);
  if (b.to || b.cats || b.askAmt != null || b.note != null || b.freq) {
    const v = bagInput({ cur: bag.cur, amt: bag.amt, from: jparse(bag.sender, {}).name, to: b.to || jparse(bag.recipient, {}), cats: b.cats || jparse(bag.cats, []), askAmt: b.askAmt != null ? b.askAmt : bag.ask_amt, note: b.note != null ? b.note : bag.note, freq: b.freq || bag.freq }, bag.region);
    await run(env, 'UPDATE bags SET recipient = ?, cats = ?, ask_amt = ?, ask_usd = ?, note = ?, freq = ?, updated = ? WHERE id = ?', JSON.stringify(v.to), JSON.stringify(v.cats), v.askAmt, v.askUsd, v.note, v.freq, now(), bag.id);
  }
  await log(env, c.id, 'bag.updated', bag.id); return { ok: true };
}
export async function decideBagOrder(env, req, id, no, yes) {
  const { c, b: bag } = await ownBag(env, req, id), r = await one(env, "SELECT * FROM orders WHERE id = ? AND bag_id = ? AND hold = 'ask'", str(no, 20), bag.id);
  if (!r) fail(404, 'order_not_found');
  if (yes) {
    const st = r.status === 'awaiting_ok' ? 'paid' : r.status;
    await run(env, 'UPDATE orders SET hold = NULL, status = ?, timeline = ?, updated = ? WHERE id = ?', st, pushTl(r, 'approved'), now(), r.id);
    await team(env, `✅ ${jparse(bag.sender, {}).name} OK'd ${r.id}.${st === 'paid' ? ' Time to buy it.' : ''}`);
  } else { await run(env, "UPDATE orders SET hold = 'no' WHERE id = ?", r.id); await cancel(env, r, c.id, 'sender_declined'); await team(env, `✋ ${jparse(bag.sender, {}).name} said not this time to ${r.id}. Gift refunded to the bag.`); }
  await log(env, c.id, yes ? 'bag.approved' : 'bag.declined', r.id); return { ok: true };
}
export async function bagByToken(env, req, tok) {
  if (!(await limit(env, 'bt:' + ip(req), 60, 600e3))) fail(429, 'slow_down');
  const b = await one(env, 'SELECT * FROM bags WHERE token = ?', str(tok, 64)); if (!b) fail(404, 'bag_not_found');
  const s = jparse(b.sender, {}), r = jparse(b.recipient, {});
  if (b.status !== 'active') return { active: false, from: s.name, status: b.status };
  const orders = await all(env, 'SELECT id, status, hold, total, cur, created FROM orders WHERE bag_id = ? ORDER BY created DESC LIMIT 10', b.id);
  return { active: true, from: s.name, name: r.name, rel: r.rel, pickup: r.pickup, region: b.region, balanceUsd: await bagBalance(env, b.id), cats: jparse(b.cats, []), askUsd: b.ask_usd, note: b.note || '',
    orders: orders.map(o => ({ no: o.id, status: o.status, label: LABEL[o.status], hold: o.hold, totalText: money(o.cur).fmt(o.total), created: o.created })) };
}
export async function bagPaid(env, p) {
  const b = await one(env, 'SELECT * FROM bags WHERE id = ?', p.ref); if (!b) return;
  const first = b.status === 'awaiting_payment', next = b.freq === 'month' ? now() + 30 * DAY : null;
  await batch(env, [['INSERT INTO bag_ledger (bag_id, kind, usd, ref, at) VALUES (?,?,?,?,?)', b.id, 'topup', p.usd, p.id, now()], ["UPDATE bags SET status = CASE WHEN status = 'awaiting_payment' THEN 'active' ELSE status END, next_due = COALESCE(?, next_due), updated = ? WHERE id = ?", next, now(), b.id]]);
  const r = jparse(b.recipient, {}), s = jparse(b.sender, {});
  await team(env, `🎁 Bag ${b.id} ${first ? 'is live' : 'topped up'}: ${p.currency} ${p.amount} for ${r.name}.`);
  await notify(env, b.customer_id, 'bag', first ? `${r.name}’s bag is live` : `Top-up received for ${r.name}`, first ? `Send ${firstName(r.name)} the link so they can start choosing.` : `${p.currency} ${p.amount} added. ${firstName(r.name)} can spend it now.`, b.id).catch(() => {});
  const c = await one(env, 'SELECT email FROM customers WHERE id = ?', b.customer_id), site = env.SITE_URL || '';
  if (c && c.email) await sendMail(env, { to: c.email, ...bagEmail(env, 'live', { first, to: r.name, id: b.id, token: b.token, amount: `${p.currency} ${p.amount}` }) }).catch(() => {});
}
async function notifySender(env, bag, order, kind) {
  const c = await one(env, 'SELECT email FROM customers WHERE id = ?', bag.customer_id), r = jparse(bag.recipient, {}), site = env.SITE_URL || '';
  await team(env, `🔔 ${r.name} wants to use the gift on ${order.id}; waiting for ${jparse(bag.sender, {}).name}.`);
  if (c && c.email) await sendMail(env, { to: c.email, ...bagEmail(env, 'ask', { to: r.name, items: jparse(order.items, []) }) }).catch(() => {});
}

/* ---------- hourly housekeeping ---------- */
export async function hourly(env) {
  const t = now();
  // a missed PayChangu webhook still gets picked up within the hour
  if (pcReady(env)) for (const p of await all(env, "SELECT id FROM payments WHERE link_id = 'paychangu' AND status IN ('open', 'replaced') AND created > ? ORDER BY created DESC LIMIT 25", t - 49 * 3600e3)) await pcCheck(env, p.id).catch(() => {});
  for (const r of await all(env, "SELECT * FROM orders WHERE status = 'awaiting_payment' AND created < ? LIMIT 50", t - 48 * 3600e3)) {
    const paid = await one(env, "SELECT id FROM payments WHERE ref = ? AND status = 'paid'", r.id); if (!paid) await cancel(env, r, 'system', 'unpaid_48h');
  }
  for (const b of await all(env, "SELECT * FROM bags WHERE status = 'active' AND freq = 'month' AND paused = 0 AND next_due IS NOT NULL AND next_due <= ? LIMIT 20", t)) {
    const rate = rateOf(b.cur), rcp = jparse(b.recipient, {});
    const url = paytrReady(env) ? await issueLink(env, { kind: 'bag_topup', ref: b.id, cur: b.cur, display: b.amt, usd: b.amt / rate, name: `Nyasa202 monthly top-up for ${rcp.name || 'family'}` }) : null;
    if (!url) await manualPay(env, { ref: b.id, cur: b.cur, amt: b.amt, usd: b.amt / rate });
    await run(env, 'UPDATE bags SET next_due = ? WHERE id = ?', t + 30 * DAY, b.id);
    const c = await one(env, 'SELECT email FROM customers WHERE id = ?', b.customer_id);
    if (c && c.email) await sendMail(env, { to: c.email, ...bagEmail(env, 'month', { to: rcp.name, id: b.id, amount: `${b.cur} ${b.amt}`, url, info: payInfo() }) }).catch(() => {});
  }
  for (const r of await all(env, "SELECT * FROM orders WHERE parts IS NOT NULL AND status NOT IN ('cancelled') LIMIT 200")) {
    const p = jparse(r.parts, {}); if (p.paidRest || !p.paidToday || p.reminded || p.due - t > 3 * DAY) continue;
    p.reminded = t; await run(env, 'UPDATE orders SET parts = ? WHERE id = ?', JSON.stringify(p), r.id);
    const c = r.customer_id ? await one(env, 'SELECT email FROM customers WHERE id = ?', r.customer_id) : null;
    if (c && c.email) await sendMail(env, { to: c.email, ...laybyEmail(env, { id: r.id, later: money(r.cur).fmt(p.later), due: new Date(p.due).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) }) }).catch(() => {});
  }
  await batch(env, [['DELETE FROM sessions WHERE expires < ?', t], ['DELETE FROM login_codes WHERE expires < ?', t - 3600e3], ['DELETE FROM hits WHERE reset < ?', t]]);
}
