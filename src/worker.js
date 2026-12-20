// Nyasa202 server: serves the shop's files and a small JSON API under /api.
import { json, HttpError, fail, body, formBody, str, phone as cleanPhone, now, sha256hex } from './util.js';
import { one, run, all, log, limit } from './db.js';
import { googleSignIn, appleNonce, appleSignIn, emailStart, emailVerify, currentCustomer, requireCustomer, endSession, clearCookie, turnstile, requireTeam } from './auth.js';
import * as shop from './commerce.js';
import * as T from './team.js';
import { paytrReady } from './paytr.js';
import { pcReady } from './paychangu.js';
import { loadFx, publicFx, getFx, setFx, liraCheck, liraSettings, liraHourly, LIRA } from './fx.js';
const fx4 = v => Number(v).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
// tell the team when the automatic lira rate moves a lot, or when a jump is waiting for a person
async function liraAlert(env, r) {
  if (!r || !r.best) return;
  const pct = (r.move >= 0 ? '+' : '') + (r.move * 100).toFixed(1) + '%';
  if (r.result === 'applied') {
    await log(env, 'auto', 'fx.auto', null, { from: r.from, to: r.to, best: r.best });
    if (Math.abs(r.move) >= LIRA.alertAt) await teamAlert(env, `💱 Lira rate ${pct}: ₺${fx4(r.from)} → ₺${fx4(r.to)} per $1 (best buyer now: ${r.best.name}). Turkey prices in the shop follow it.`).catch(() => {});
  } else if (r.result === 'held' && r.before !== 'held') {
    await teamAlert(env, `⚠️ Lira rate jumped ${pct} (₺${fx4(r.from)} → ₺${fx4(r.to)}, ${r.best.name}). Not applied yet: open Team Hub → Rates to check and OK it.`).catch(() => {});
  }
}
import * as T2 from './team2.js';
import * as INV from './inv.js';
import * as HX from './hubx.js';
import { prefsOf, savePrefs, inbox, inboxSeen, unsubscribe } from './members.js';
import { team as teamAlert } from './notify.js';
import { catalog, pickupName, openHubs, shownHubs, pricePreview, trPx, liraFor, money } from './pricing.js';
import * as ST from './store.js';
import * as OPS from './ops.js';
import * as IMG from './img.js';
import * as PK from './passkeys.js';
import * as OF from './offers.js';
import * as WANT from './wants.js';
import * as DEM from './demand.js';
import * as SEOP from './seo.js';
import * as MDL from './mdeals.js';
import * as FIN from './finance.js';

const SEC = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'SAMEORIGIN', 'cross-origin-opener-policy': 'same-origin-allow-popups' };

function sameOrigin(req, env) {
  const o = req.headers.get('origin'); if (!o) return req.headers.get('sec-fetch-site') !== 'cross-site';
  const allowed = [new URL(req.url).origin, (env.SITE_URL || '').replace(/\/$/, '')].filter(Boolean);
  return allowed.includes(o);
}
const meOut = c => c && ({ id: c.id, email: c.email, name: c.name || '', phone: c.phone || '', region: c.region, pickup: c.pickup || '', since: c.created });

async function api(req, env, url) {
  const p = url.pathname.replace(/\/+$/, ''), m = req.method;
  if (m !== 'GET' && m !== 'HEAD' && p !== '/api/paytr/callback' && p !== '/api/paychangu/webhook' && p !== '/api/auth/apple/return' && p !== '/api/unsub' && p !== '/api/ingest/img' && !sameOrigin(req, env)) fail(403, 'bad_origin');

  // anonymous shopper signals for smart inventory (sent with sendBeacon as text)
  if (p === '/api/oops' && m === 'POST') return json(await DEM.oops(env, req, await body(req)));
  if (p === '/api/wants/mail' && m === 'POST') return json(await DEM.mailWant(env, req, await body(req)));
  if (p === '/api/t' && m === 'POST') { if (!env.DB) return json({ ok: true }); return json(await INV.ingest(env, req, await req.text())); }
  if (p === '/api/fx' && m === 'GET') return json(publicFx(), 200, { 'cache-control': 'no-store' });
  if (p === '/api/ingest/img' && m === 'POST') { if (!(await limit(env, 'ingest:' + (req.headers.get('cf-connecting-ip') || ''), 60, 3600e3))) fail(429, 'slow_down'); return IMG.ingest(env, req); }
  if (p === '/api/store' && m === 'GET') return json(ST.publicStore(), 200, { 'cache-control': 'no-store' });
  if (p === '/api/config' && m === 'GET') return json({ google: env.GOOGLE_CLIENT_ID || null, apple: env.APPLE_SERVICES_ID || null, turnstile: env.TURNSTILE_SITE_KEY || null, payments: paytrReady(env), mobile: pcReady(env), email: !!env.RESEND_API_KEY, catalog: catalog().v }, 200, { 'cache-control': 'public, max-age=60' });

  /* sign-in */
  if (p === '/api/auth/google' && m === 'POST') { const b = await body(req); const ck = await googleSignIn(env, req, str(b.credential, 4096, { req: true, name: 'credential' })); return json({ me: meOut(await meFromCookie(env, ck)) }, 200, { 'set-cookie': ck }); }
  if (p === '/api/auth/apple/nonce' && m === 'POST') return json(await appleNonce(env));
  if (p === '/api/auth/apple' && m === 'POST') { const b = await body(req); const ck = await appleSignIn(env, req, str(b.id_token, 4096, { req: true, name: 'id_token' }), b.nonce, b.name); return json({ me: meOut(await meFromCookie(env, ck)) }, 200, { 'set-cookie': ck }); }
  // when the popup can't open (some in-app browsers), Apple posts the result here instead
  if (p === '/api/auth/apple/return' && m === 'POST') {
    const f = await formBody(req), u = (() => { try { return JSON.parse(f.user || '{}'); } catch (e) { return {}; } })(), nm = u.name ? [u.name.firstName, u.name.lastName].filter(Boolean).join(' ') : '';
    const site = (env.SITE_URL || url.origin).replace(/\/$/, '');
    try { const ck = await appleSignIn(env, req, f.id_token, f.state, nm); return new Response(null, { status: 303, headers: { location: site + '/?signedin=apple', 'set-cookie': ck, 'cache-control': 'no-store' } }); }
    catch (e) { return new Response(null, { status: 303, headers: { location: site + '/?signin=failed', 'cache-control': 'no-store' } }); }
  }
  if (p === '/api/auth/passkey/options' && m === 'POST') return json(await PK.options(env, req, await body(req)));
  if (p === '/api/auth/passkey' && m === 'POST') { const { cookie } = await PK.login(env, req, await body(req, 16384)); return json({ me: meOut(await meFromCookie(env, cookie)) }, 200, { 'set-cookie': cookie }); }
  if (p === '/api/me/wants' && m === 'POST') return json(await WANT.addWant(env, req, await body(req)));
  if (p === '/api/trending' && m === 'GET') return json(await WANT.trending(env), 200, { 'cache-control': 'public, max-age=300' });
  if (p === '/api/me/offers' && m === 'GET') { const c = await requireCustomer(env, req); return json({ offers: await OF.mine(env, c.id) }); }
  { const om = p.match(/^\/api\/offers\/(tr-f[a-z0-9]{7})$/); if (om && m === 'GET') { const o = await one(env, "SELECT * FROM offers WHERE id = ? AND status = 'live'", om[1]); if (!o) fail(404, 'not_found'); return json({ offer: OF.shopShape(o) }); } }
  if (p === '/api/me/passkeys' && m === 'GET') return json({ passkeys: await PK.list(env, req) });
  if (p === '/api/me/passkeys' && m === 'POST') return json(await PK.register(env, req, await body(req, 16384)));
  { const pm = p.match(/^\/api\/me\/passkeys\/([A-Za-z0-9_-]{16,512})$/); if (pm && m === 'DELETE') return json(await PK.remove(env, req, pm[1])); }
  if (p === '/api/auth/email/start' && m === 'POST') { const b = await body(req); await turnstile(env, req, b.turnstile); return json(await emailStart(env, req, b.email)); }
  if (p === '/api/auth/email/verify' && m === 'POST') { const b = await body(req); const ck = await emailVerify(env, req, b.email, b.code); return json({ me: meOut(await meFromCookie(env, ck)) }, 200, { 'set-cookie': ck }); }
  if (p === '/api/auth/logout' && m === 'POST') { const b = await body(req); await endSession(env, req, b.everywhere === true); return json({ ok: true }, 200, { 'set-cookie': clearCookie() }); }

  /* the signed-in customer */
  if (p === '/api/me' && m === 'GET') return json({ me: meOut(await currentCustomer(env, req)) });
  if (p === '/api/me' && m === 'PATCH') {
    const c = await requireCustomer(env, req), b = await body(req), region = b.region === 'ZW' ? 'ZW' : b.region === 'MW' ? 'MW' : c.region;
    const pickup = b.pickup != null ? (b.pickup === '' ? '' : (pickupName(region, str(b.pickup, 20)) ? str(b.pickup, 20) : fail(400, 'bad_pickup'))) : c.pickup;
    await run(env, 'UPDATE customers SET name = ?, phone = ?, region = ?, pickup = ? WHERE id = ?', b.name != null ? str(b.name, 80) : c.name, b.phone != null ? cleanPhone(b.phone) : c.phone, region, pickup || null, c.id);
    return json({ me: meOut(await one(env, 'SELECT * FROM customers WHERE id = ?', c.id)) });
  }
  if (p === '/api/me' && m === 'DELETE') {
    const c = await requireCustomer(env, req);
    await run(env, 'UPDATE customers SET email = NULL, google_sub = NULL, name = NULL, phone = NULL, pickup = NULL, deleted = ? WHERE id = ?', now(), c.id);
    await run(env, 'DELETE FROM sessions WHERE customer_id = ?', c.id); await WANT.forgetWants(env, c.id); await run(env, 'DELETE FROM passkeys WHERE customer_id = ?', c.id); await log(env, c.id, 'customer.deleted', c.id);
    return json({ ok: true }, 200, { 'set-cookie': clearCookie() });
  }
  if (p === '/api/me/prefs' && m === 'GET') { const c = await requireCustomer(env, req); return json({ prefs: await prefsOf(env, c.id) }); }
  if (p === '/api/me/prefs' && m === 'POST') { const c = await requireCustomer(env, req); return json({ prefs: await savePrefs(env, c, await body(req, 240 * 1024)) }); }
  if (p === '/api/me/inbox' && m === 'GET') { const c = await requireCustomer(env, req); return json(await inbox(env, c)); }
  if (p === '/api/me/inbox/seen' && m === 'POST') { const c = await requireCustomer(env, req); return json(await inboxSeen(env, c)); }
  // one tap from an email; GET shows the page, POST is the one-click unsubscribe mail apps send
  if (p === '/api/unsub' && (m === 'GET' || m === 'POST')) {
    let ok = true; try { await unsubscribe(env, url.searchParams.get('c'), url.searchParams.get('t')); } catch (e) { ok = false; }
    if (m === 'POST') return json({ ok });
    const site = (env.SITE_URL || url.origin).replace(/\/$/, '');
    return new Response(null, { status: 303, headers: { location: `${site}/paid.html?s=${ok ? 'unsub' : 'unsubfail'}`, 'cache-control': 'no-store' } });
  }
  if (p === '/api/me/orders' && m === 'GET') return json({ orders: await shop.myOrders(env, req) });
  if (p === '/api/me/returns' && m === 'GET') return json({ returns: await shop.myReturns(env, req) });

  /* find-it-for-me requests */
  if (p === '/api/requests' && m === 'POST') return json(await shop.createRequest(env, req, await body(req, 700000)));
  if (p === '/api/me/requests' && m === 'GET') return json({ requests: await shop.myRequests(env, req) });

  /* orders */
  if (p === '/api/orders' && m === 'POST') return json(await shop.createOrder(env, req, await body(req)));
  let mm;
  if ((mm = p.match(/^\/api\/me\/requests\/(RQ\d{6})$/)) && m === 'POST') return json(await shop.answerRequest(env, req, mm[1], await body(req)));
  if ((mm = p.match(/^\/api\/orders\/(NY-\d{5,8})\/(pay|pay-rest|cancel|return)$/)) && m === 'POST') {
    const [, no, act] = mm;
    if (act === 'pay') return json(await shop.payOrder(env, req, no, false, await body(req)));
    if (act === 'pay-rest') return json(await shop.payOrder(env, req, no, true, await body(req)));
    if (act === 'cancel') { await shop.cancelOrder(env, req, no); return json({ ok: true }); }
    return json(await shop.requestReturn(env, req, no, await body(req)));
  }

  /* PayTR tells us a link was paid. Must answer plain "OK". */
  if (p === '/api/paytr/callback' && m === 'POST') {
    const r = await shop.paytrCallback(env, await formBody(req));
    return r ? new Response('OK', { headers: { 'content-type': 'text/plain' } }) : new Response('PAYTR notification failed: bad hash', { status: 400 });
  }

  /* PayChangu: the customer's browser comes back here, and PayChangu's server calls the webhook */
  if (p === '/api/paychangu/return' && m === 'GET') {
    const r = await shop.pcReturn(env, url), site = (env.SITE_URL || url.origin).replace(/\/$/, '');
    return new Response(null, { status: 302, headers: { location: `${site}/paid.html?s=${r.state}${r.ref ? '&o=' + encodeURIComponent(r.ref) : ''}`, 'cache-control': 'no-store' } });
  }
  if (p === '/api/paychangu/webhook' && m === 'POST') {
    const raw = await req.text(); if (raw.length > 64 * 1024) fail(413, 'too_large');
    const ok = await shop.pcWebhook(env, raw, req.headers.get('signature'));
    return new Response(ok ? 'OK' : 'bad signature', { status: ok ? 200 : 401, headers: { 'content-type': 'text/plain' } });
  }

  /* gift bags */
  if (p === '/api/bags' && m === 'GET') return json({ bags: await shop.myBags(env, req) });
  if (p === '/api/bags' && m === 'POST') return json(await shop.createBag(env, req, await body(req)));
  if ((mm = p.match(/^\/api\/me\/orders\/(NY-\d{5,8})\/rate$/)) && m === 'POST') { const c = await requireCustomer(env, req); if (!(await limit(env, 'rate:' + c.id, 30, 3600e3))) fail(429, 'slow_down'); return json(await OPS.rateOrder(env, c, mm[1], await body(req))); }
  if ((mm = p.match(/^\/api\/bags\/(B[A-Z0-9]{10})$/)) && m === 'PATCH') return json(await shop.updateBag(env, req, mm[1], await body(req)));
  if ((mm = p.match(/^\/api\/bags\/(B[A-Z0-9]{10})\/sent$/)) && m === 'POST') return json(await shop.bagSent(env, req, mm[1], await body(req)));
  if ((mm = p.match(/^\/api\/bags\/(B[A-Z0-9]{10})\/topup$/)) && m === 'POST') return json(await shop.topUpBag(env, req, mm[1], await body(req)));
  if ((mm = p.match(/^\/api\/bags\/(B[A-Z0-9]{10})\/orders\/(NY-\d{5,8})\/(approve|decline)$/)) && m === 'POST') return json(await shop.decideBagOrder(env, req, mm[1], mm[2], mm[3] === 'approve'));
  if ((mm = p.match(/^\/api\/bag\/([A-Za-z0-9_-]{16,64})$/)) && m === 'GET') return json(await shop.bagByToken(env, req, mm[1]));

  /* team: Cloudflare Access + email allow-list */
  if (p.startsWith('/api/team/')) {
    const who = await requireTeam(env, req), q = p.slice(10);
    if (q === 'summary' && m === 'GET') return json(await T.summary(env));
    if (q === 'orders' && m === 'GET') return json({ orders: await T.listOrders(env, url) });
    if ((mm = q.match(/^orders\/(NY-\d{5,8})$/))) return json(m === 'GET' ? await T.orderDetail(env, mm[1]) : await T.updateOrder(env, who, mm[1], await body(req)));
    if ((mm = q.match(/^orders\/(NY-\d{5,8})\/link$/)) && m === 'POST') return json(await T.newLink(env, who, mm[1], await body(req)));
    if (q === 'buylist' && m === 'GET') return json({ items: await T.buyList(env) });
    if (q === 'customers' && m === 'GET') return json({ customers: await T.customers(env) });
    if (q === 'searches' && m === 'GET') return json(await DEM.report(env, url));
    if (q === 'searches/next' && m === 'POST') return json(await DEM.setNext(env, who, await body(req)));
    if (q === 'bags' && m === 'GET') return json(await T.bags(env));
    if (q === 'offers' && m === 'GET') { const r = await OF.teamList(env); r.offers.forEach(o => { o.px = offerPx(o); }); return json(r); }
    if (q === 'offers' && m === 'POST') { const r = await OF.save(env, who, await body(req, 3000000)); r.offer.px = offerPx(r.offer); return json(r); }
    if (q === 'offers/preview' && m === 'POST') { const b = await body(req); return json({ px: offerPx({ base: +b.base, kg: +b.kg, deal: +b.deal || 0, cat: String(b.cat || '') }) }); }
    if ((mm = q.match(/^bags\/(B[A-Z0-9]{10})\/received$/)) && m === 'POST') return json(await T.bagReceived(env, who, mm[1], await body(req)));
    if ((mm = q.match(/^bags\/(B[A-Z0-9]{10})\/remind$/)) && m === 'POST') return json(await T.bagRemind(env, who, mm[1]));
    if ((mm = q.match(/^bags\/(B[A-Z0-9]{10})\/pays\/(M[A-Za-z0-9]{11})\/cancel$/)) && m === 'POST') return json(await T.bagPayCancel(env, who, mm[1], mm[2]));
    if ((mm = q.match(/^bags\/(B[A-Z0-9]{10})\/payout$/)) && m === 'POST') return json(await T.bagRefund(env, who, mm[1], await body(req)));
    if (q === 'requests' && m === 'GET') return json({ requests: await T.requestsList(env) });
    if ((mm = q.match(/^requests\/(RQ\d{6})$/)) && m === 'POST') return json(await T.updateRequest(env, who, mm[1], await body(req)));
    if (q === 'returns' && m === 'GET') return json({ returns: await T.returnsList(env) });
    if ((mm = q.match(/^returns\/(R[A-Z0-9]{8})$/)) && m === 'POST') return json(await T.updateReturn(env, who, mm[1], await body(req)));
    if (q === 'test-alert' && m === 'POST') return json(await T.testAlert(env, who));
    if (q === 'fx' && m === 'GET') return json(await getFx(env));
    if (q === 'fx' && m === 'POST') {
      await T2.requireRole(env, who, ['owner', 'manager']);
      const b = await body(req), r = await setFx(env, who, b.rates, !!b.confirm);
      if (r.changed.length) {
        await log(env, who, 'fx.set', null, { changes: r.changed });
        const line = r.changed.map(([k, a, n]) => `${k}: ${a ? Number(a).toLocaleString('en-GB', { maximumFractionDigits: 4 }) : '—'} → ${n ? Number(n).toLocaleString('en-GB', { maximumFractionDigits: 4 }) : 'catalog rate'}`).join(', ');
        await teamAlert(env, `💱 Rates changed by ${who}: ${line} (per $1). New prices are live in the shop.`).catch(() => {});
      }
      return json(r);
    }
    if (q === 'fx/lira' && m === 'POST') {
      await T2.requireRole(env, who, ['owner', 'manager']);
      const b = await body(req), L = await liraSettings(env, who, b);
      if (b.on != null || b.margin != null) await log(env, who, 'fx.lira', null, { on: L.on, margin: L.margin });
      let check = null;
      if (b.check || b.on || b.quote) { check = await liraCheck(env, who, { force: true }); await liraAlert(env, check); }
      return json({ ...(await getFx(env)), check });
    }
    if (q === 'fx/lira/check' && m === 'POST') {
      await T2.requireRole(env, who, ['owner', 'manager']);
      const b = await body(req), check = await liraCheck(env, who, { force: true, confirm: !!b.confirm });
      if (check.result === 'applied') await log(env, who, 'fx.auto', null, { from: check.from, to: check.to, best: check.best, by: who });
      else await liraAlert(env, check);
      return json({ ...(await getFx(env)), check });
    }
    if ((q === 'export/orders.csv' || q === 'export/customers.csv') && m === 'GET') {
      await T2.requireRole(env, who, ['owner', 'manager']);
      const kind = q.slice(7, -4), text = await HX.exportCsv(env, kind, url); await log(env, who, 'team.export', null, { kind });
      return new Response(text, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="nyasa202-${kind}-${new Date(now()).toISOString().slice(0, 10)}.csv"`, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
    }
    if (q === 'replies' && m === 'GET') return json(await HX.replies(env));
    if (q === 'replies' && m === 'POST') return json(await HX.saveReply(env, who, await body(req)));
    if (q === 'orders/bulk' && m === 'POST') { const b = await body(req); const r = await HX.bulkStatus(env, who, b.ids, str(b.status, 30)); return json(r); }
    if (q === 'digest' && m === 'GET') return json({ ...(await HX.digestState(env)), preview: await HX.digestText(env) });
    if (q === 'digest' && m === 'POST') { await T2.requireRole(env, who, ['owner', 'manager']); const b = await body(req); if (b.send) return json(await HX.digestSend(env)); return json(await HX.digestSet(env, b.on)); }
    if (q === 'products' && m === 'GET') return json(await INV.report(env, url));
    if (q === 'products/hide' && m === 'POST') {
      await T2.requireRole(env, who, ['owner', 'manager']);
      const b = await body(req), r = await INV.setHidden(env, who, b.ids, b.hide !== false);
      await log(env, who, b.hide !== false ? 'inv.hide' : 'inv.show', r.changed.length === 1 ? r.changed[0] : null, { ids: r.changed });
      return json(r);
    }
    if (q === 'products/cap' && m === 'POST') { await T2.requireRole(env, who, ['owner', 'manager']); const r = await INV.setCap(env, who, (await body(req)).cap); await log(env, who, 'inv.cap', null, r); return json(r); }
    if (q === 'whoami' && m === 'GET') return json({ email: who, ...(await T2.heartbeat(env, who, url.searchParams.get('page'))) });
    if (q === 'people' && m === 'GET') return json(await T2.heartbeat(env, who, url.searchParams.get('page')));
    if (q === 'me' && m === 'POST') return json(await T2.saveProfile(env, who, await body(req, 280 * 1024)));
    if (q === 'notes/read' && m === 'POST') return json(await T2.notesRead(env, who));
    if ((mm = q.match(/^people\/([^/]{3,120})\/role$/)) && m === 'POST') return json(await T2.setRole(env, who, decodeURIComponent(mm[1]), (await body(req)).role));
    if ((mm = q.match(/^comments\/([A-Za-z0-9_-]{4,20})$/))) return json(m === 'GET' ? await T2.comments(env, mm[1]) : await T2.addComment(env, who, mm[1], (await body(req)).text));
    if ((mm = q.match(/^claim\/([A-Za-z0-9_-]{4,20})$/)) && m === 'POST') return json(await T2.claim(env, who, mm[1], (await body(req)).on !== false));
    if (q === 'attention' && m === 'GET') {
      const r = await T2.attention(env);
      // low ratings from the last four days: a quick message can still win the customer back
      for (const x of await all(env, 'SELECT order_id, stars, note, at FROM order_ratings WHERE stars <= 3 AND at > ? ORDER BY at DESC LIMIT 10', now() - 4 * 864e5).catch(() => [])) r.items.unshift({ level: 'high', ref: x.order_id, title: `${x.order_id} was rated ${x.stars} out of 5`, why: x.note ? `“${String(x.note).slice(0, 140)}”` : 'Message them today to put it right.', at: x.at, tab: 'orders' });
      const P = ST.storeRow().pause; if (P && P.on) r.items.unshift({ level: 'mid', ref: 'store', title: 'New orders are paused', why: P.msg, at: now(), tab: 'store' });
      return json(r);
    }
    if (q === 'activity' && m === 'GET') return json(await T2.activity(env, url));
    /* money: profit on every order and product, cash position, business expenses */
    if (q === 'finance' && m === 'GET') return json(await FIN.finance(env, url));
    if (q === 'finance/prices' && m === 'GET') return json(await FIN.priceList(env));
    if (q === 'expenses' && m === 'POST') { await T2.requireRole(env, who, ['owner', 'manager']); return json(await FIN.addExpense(env, who, await body(req))); }
    if (q.startsWith('expenses/') && m === 'DELETE') { await T2.requireRole(env, who, ['owner', 'manager']); return json(await FIN.deleteExpense(env, who, q.slice(9))); }
    if (q === 'insights' && m === 'GET') { const r = await T2.insights(env, url), days = Math.min(365, Math.max(7, +url.searchParams.get('days') || 30)); r.ratings = await OPS.ratingSummary(env, now() - days * 864e5).catch(() => null); return json(r); }
    /* store settings: delivery and price numbers, weights, announcement, shipment days, pause */
    if (q === 'store' && m === 'GET') return json(await storeView(env));
    if (q === 'store/preview' && m === 'POST') { const b = await body(req); const { row } = ST.validate(b); return json(pricePreview(row.set, row.kg)); }
    if (q === 'store' && m === 'POST') {
      await T2.requireRole(env, who, ['owner', 'manager']);
      const b = await body(req), { row } = ST.validate(b), pv = (b.set || b.kg) ? pricePreview(row.set, row.kg) : null;
      // a big jump in prices needs a second tap, so a typo (90 instead of 9) never reaches shoppers
      const jump = pv ? Math.max(Math.abs(pv.avg.MW), Math.abs(pv.avg.ZW)) : 0;
      if (jump > .12 && !b.confirm) return json({ needConfirm: true, preview: pv });
      const r = await ST.saveStore(env, who, b);
      if (r.changes.length) {
        await log(env, who, 'store.set', null, { changes: r.changes });
        const line = r.changes.slice(0, 6).map(([k, a, n]) => ['ann', 'pause'].includes(k) || k.startsWith('runs:') ? `${ST.labelOf(k)}: ${n}` : `${ST.labelOf(k)} ${a} → ${n}`).join('; ');
        await teamAlert(env, `🛠 Store settings changed by ${who}: ${line}${r.changes.length > 6 ? ` and ${r.changes.length - 6} more` : ''}. Live in the shop now.`).catch(() => {});
      }
      return json(await storeView(env));
    }
    /* shipments */
    if (q === 'shipments' && m === 'GET') return json(await OPS.shipments(env));
    if (q === 'shipments' && m === 'POST') return json(await OPS.createShipment(env, who, await body(req)));
    if ((mm = q.match(/^shipments\/(SH-\d{4,6})$/)) && m === 'POST') return json(await OPS.updateShipment(env, who, mm[1], await body(req)));
    if ((mm = q.match(/^shipments\/(SH-\d{4,6})$/)) && m === 'DELETE') return json(await OPS.deleteShipment(env, who, mm[1]));
    if ((mm = q.match(/^customers\/(C[A-Za-z0-9_-]{8,16})$/)) && m === 'GET') return json(await T2.customerDetail(env, mm[1]));
    if (q === 'campaigns' && m === 'GET') return json(await T2.campaigns(env));
    if (q === 'campaigns' && m === 'POST') return json(await T2.saveCampaign(env, who, null, await body(req)));
    if (q === 'campaigns/audience' && m === 'POST') return json(await T2.audienceCount(env, (await body(req)).audience));
    if ((mm = q.match(/^campaigns\/(\d{1,9})$/)) && m === 'POST') return json(await T2.saveCampaign(env, who, mm[1], await body(req)));
    if ((mm = q.match(/^campaigns\/(\d{1,9})$/)) && m === 'DELETE') return json(await T2.deleteCampaign(env, who, mm[1]));
    if ((mm = q.match(/^campaigns\/(\d{1,9})\/send$/)) && m === 'POST') return json(await T2.sendCampaign(env, who, mm[1], !!(await body(req)).test));
    // a full-page visit here makes Cloudflare Access show its login first; once signed in, go back to the dashboard
    if (q === 'login' && m === 'GET') return new Response(null, { status: 302, headers: { location: '/team/', 'cache-control': 'no-store' } });
  }
  fail(404, 'not_found');
}
// what an item the team found would cost in the shop: kwacha for Malawi, dollars for Zimbabwe
function offerPx(o) {
  if (!(o.base > 0 && o.kg > 0)) return null;
  const p = { base: o.base, kg: o.kg, d: o.deal || 0, cl: ['women', 'modest', 'men', 'kids', 'sports'].includes(o.cat) ? 1 : 0, sh: o.cat === 'shoes' ? 1 : 0 };
  const s = ST.storeSet(), mw = trPx(p, 'MW', liraFor('MW', s), s)[0], zw = trPx(p, 'ZW', liraFor('ZW', s), s)[0];
  return { MW: money('MWK').fmt(money('MWK').cv(mw)), ZW: money('USD').fmt(money('USD').cv(zw)) };
}
async function storeView(env) {
  await ST.loadStore(env, true);
  const C = catalog(), items = Object.entries(C.products).filter(([, p]) => p.hub === 'TR' && p.base != null).map(([id, p]) => [id, p.n, p.kg, p.cat]);
  const row = ST.storeRow();
  return { row: { set: row.set || {}, kg: row.kg || {}, runs: row.runs || {}, ann: row.ann || null, pause: row.pause || null, spot: row.spot || null, hubs: ST.hubStates(), payInfo: row.payInfo || '', badges: ST.BADGES, hist: (row.hist || []).slice(0, 15).map(h => ({ ...h, changes: h.changes.map(([k, a, n]) => [k, ST.labelOf(k), a, n]) })), v: row.v || 0 }, pk: ST.PK, defaults: ST.defaults(), runs: ST.RUNS, items, preview: pricePreview() };
}
async function meFromCookie(env, setCookie) { const t = setCookie.split(';')[0].split('=')[1]; return one(env, 'SELECT c.* FROM sessions s JOIN customers c ON c.id = s.customer_id WHERE s.id = ?', await sha256hex(t)); }

export const accountsReady = env => !!(env.DB && env.SESSION_SECRET && String(env.SESSION_SECRET).length >= 24 && (env.RESEND_API_KEY || env.GOOGLE_CLIENT_ID));

const CLEAN_SW = `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  try { for (const k of await caches.keys()) await caches.delete(k); } catch (x) {}
  try { await self.clients.claim(); } catch (x) {}
  const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  try { await self.registration.unregister(); } catch (x) {}
  for (const c of cs) { try { await c.navigate(c.url); } catch (x) {} }
})()));`;

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/i/')) return IMG.photo(req, env, ctx, url);
    // one address for search engines: the bare domain moves to www (the shop, passkeys and sign-in work on both)
    // an offline helper from an older version of the shop that lives at another address (the browser asks for it with a
    // Service-Worker header when it checks for updates): answer with one that clears the old copy, removes itself and
    // reloads the tab, so nobody stays stuck on an old version
    if (req.headers.get('service-worker') === 'script' && url.pathname !== '/sw.js') return new Response(CLEAN_SW, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store', 'service-worker-allowed': '/' } });
    // The bare domain and plain http move to https://www. Never /boot.js: the page's security policy only runs scripts
    // from its own address, so a boot.js sent to www was blocked and the shop fell back to its old offline mode (no
    // accounts, Taste of Home switch showing) for anyone who arrived from Google's http://creativeincmw.com link.
    if ((url.hostname === 'creativeincmw.com' || (url.protocol === 'http:' && url.hostname === 'www.creativeincmw.com')) && (req.method === 'GET' || req.method === 'HEAD') && !url.pathname.startsWith('/api/') && url.pathname !== '/boot.js') return new Response(null, { status: 301, headers: { location: 'https://www.creativeincmw.com' + url.pathname + url.search, 'cache-control': 'no-store' } });
    if (/^\/(shop|p\/|search|sitemap\.xml|google[\w-]*\.html)/.test(url.pathname) && req.method === 'GET') { await loadFx(env).catch(() => {}); await INV.loadInv(env).catch(() => {}); await ST.loadStore(env).catch(() => {}); const r = SEOP.handle(req, env, url); if (r) return r; }
    if (url.pathname.startsWith('/api/') || url.pathname === '/boot.js') { await loadFx(env).catch(() => {}); await INV.loadInv(env).catch(() => {}); await ST.loadStore(env).catch(() => {}); await MDL.loadDeals(env).catch(e => console.error('mdeals', e && e.stack || e)); await OF.loadOffers(env).catch(() => {}); }
    if (url.pathname.startsWith('/api/')) {
      try { const r = await api(req, env, url); for (const [k, v] of Object.entries(SEC)) r.headers.set(k, v); return r; }
      catch (e) {
        if (e instanceof HttpError || e.status) return json({ error: e.code || 'error', detail: e instanceof HttpError && e.message !== e.code ? String(e.message).slice(0, 80) : undefined }, e.status || 400, SEC);
        console.error('api error', e && e.stack || e); return json({ error: 'server_error' }, 500, SEC);
      }
    }
    // The shop asks this first. Accounts switch on only once the database, session secret and a sign-in method exist;
    // until then the site keeps the WhatsApp ordering flow, so a half-finished setup never breaks checkout.
    if (url.pathname === '/boot.js') return new Response(`window.NY_LIVE=true;window.NY_API=${accountsReady(env)};window.NY_HUBS=${JSON.stringify(openHubs(env))};window.NY_HUBS_SHOW=${JSON.stringify(shownHubs(env))};window.NY_FX=${JSON.stringify(publicFx())};window.NY_HIDDEN=${JSON.stringify(INV.hiddenList())};window.NY_MDEALS=${JSON.stringify(MDL.publicDeals())};window.NY_STORE=${JSON.stringify(ST.publicStore()).replace(/</g, '\\u003c')};window.NY_OFFERS=${JSON.stringify(await OF.publicOffers(env).catch(() => [])).replace(/</g, '\\u003c')};\n`, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
    return env.ASSETS.fetch(req);
  },
  async scheduled(event, env, ctx) {
    await loadFx(env).catch(() => {});
    ctx.waitUntil(Promise.all([shop.hourly(env).catch(e => console.error('hourly', e && e.stack || e)), WANT.demandHourly(env).catch(e => console.error('demand', e && e.stack || e)), DEM.arrivalsHourly(env).catch(e => console.error('arrivals', e && e.stack || e)), liraHourly(env).then(r => liraAlert(env, r)).catch(e => console.error('lira', e && e.stack || e)), INV.invTidy(env).catch(() => {}), HX.digestHourly(env).catch(e => console.error('digest', e && e.stack || e))]));
  }
};
