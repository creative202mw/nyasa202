// Nyasa202 server: serves the shop's files and a small JSON API under /api.
import { json, HttpError, fail, body, formBody, str, phone as cleanPhone, now, sha256hex } from './util.js';
import { one, run, all, log, limit } from './db.js';
import { googleSignIn, appleNonce, appleSignIn, emailStart, emailVerify, currentCustomer, requireCustomer, endSession, clearCookie, turnstile, requireTeam } from './auth.js';
import * as shop from './commerce.js';
import * as T from './team.js';
import { paytrReady } from './paytr.js';
import { pcReady } from './paychangu.js';
import { catalog, pickupName, openHubs } from './pricing.js';

const SEC = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'SAMEORIGIN', 'cross-origin-opener-policy': 'same-origin-allow-popups' };

function sameOrigin(req, env) {
  const o = req.headers.get('origin'); if (!o) return req.headers.get('sec-fetch-site') !== 'cross-site';
  const allowed = [new URL(req.url).origin, (env.SITE_URL || '').replace(/\/$/, '')].filter(Boolean);
  return allowed.includes(o);
}
const meOut = c => c && ({ id: c.id, email: c.email, name: c.name || '', phone: c.phone || '', region: c.region, pickup: c.pickup || '', since: c.created });

async function api(req, env, url) {
  const p = url.pathname.replace(/\/+$/, ''), m = req.method;
  if (m !== 'GET' && m !== 'HEAD' && p !== '/api/paytr/callback' && p !== '/api/paychangu/webhook' && p !== '/api/auth/apple/return' && !sameOrigin(req, env)) fail(403, 'bad_origin');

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
    await run(env, 'DELETE FROM sessions WHERE customer_id = ?', c.id); await log(env, c.id, 'customer.deleted', c.id);
    return json({ ok: true }, 200, { 'set-cookie': clearCookie() });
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
  if ((mm = p.match(/^\/api\/bags\/(B[A-Z0-9]{10})$/)) && m === 'PATCH') return json(await shop.updateBag(env, req, mm[1], await body(req)));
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
    if (q === 'bags' && m === 'GET') return json({ bags: await T.bags(env) });
    if ((mm = q.match(/^bags\/(B[A-Z0-9]{10})\/payout$/)) && m === 'POST') return json(await T.bagRefund(env, who, mm[1], await body(req)));
    if (q === 'requests' && m === 'GET') return json({ requests: await T.requestsList(env) });
    if ((mm = q.match(/^requests\/(RQ\d{6})$/)) && m === 'POST') return json(await T.updateRequest(env, who, mm[1], await body(req)));
    if (q === 'returns' && m === 'GET') return json({ returns: await T.returnsList(env) });
    if ((mm = q.match(/^returns\/(R[A-Z0-9]{8})$/)) && m === 'POST') return json(await T.updateReturn(env, who, mm[1], await body(req)));
    if (q === 'test-alert' && m === 'POST') return json(await T.testAlert(env, who));
    if (q === 'whoami' && m === 'GET') return json({ email: who });
    // a full-page visit here makes Cloudflare Access show its login first; once signed in, go back to the dashboard
    if (q === 'login' && m === 'GET') return new Response(null, { status: 302, headers: { location: '/team/', 'cache-control': 'no-store' } });
  }
  fail(404, 'not_found');
}
async function meFromCookie(env, setCookie) { const t = setCookie.split(';')[0].split('=')[1]; return one(env, 'SELECT c.* FROM sessions s JOIN customers c ON c.id = s.customer_id WHERE s.id = ?', await sha256hex(t)); }

export const accountsReady = env => !!(env.DB && env.SESSION_SECRET && String(env.SESSION_SECRET).length >= 24 && (env.RESEND_API_KEY || env.GOOGLE_CLIENT_ID));

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) {
      try { const r = await api(req, env, url); for (const [k, v] of Object.entries(SEC)) r.headers.set(k, v); return r; }
      catch (e) {
        if (e instanceof HttpError || e.status) return json({ error: e.code || 'error', detail: e instanceof HttpError && e.message !== e.code ? String(e.message).slice(0, 80) : undefined }, e.status || 400, SEC);
        console.error('api error', e && e.stack || e); return json({ error: 'server_error' }, 500, SEC);
      }
    }
    // The shop asks this first. Accounts switch on only once the database, session secret and a sign-in method exist;
    // until then the site keeps the WhatsApp ordering flow, so a half-finished setup never breaks checkout.
    if (url.pathname === '/boot.js') return new Response(`window.NY_LIVE=true;window.NY_API=${accountsReady(env)};window.NY_HUBS=${JSON.stringify(openHubs(env))};\n`, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
    return env.ASSETS.fetch(req);
  },
  async scheduled(event, env, ctx) { ctx.waitUntil(shop.hourly(env).catch(e => console.error('hourly', e && e.stack || e))); }
};
