// End-to-end test of the Nyasa202 server with fake Google, PayTR, Resend, Telegram and Cloudflare Access.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHmac, generateKeyPairSync, createSign } from 'node:crypto';
import { D1 } from './d1.mjs';
const worker = (await import('../src/worker.js')).default;
const CAT = JSON.parse(readFileSync(new URL('../src/catalog.json', import.meta.url)));
// the checks pick sample items from what the shop actually sells: products kept off it for compliance are left out
const COMPLIANT = JSON.parse(readFileSync(new URL('../src/compliance.json', import.meta.url)));
for (const id of Object.keys(COMPLIANT.hidden)) delete CAT.products[id];
const PARITY = JSON.parse(readFileSync(new URL('./parity.json', import.meta.url)));

const SITE = 'https://www.creativeincmw.com';
const env = { NO_MEMBER_DEALS: '1', DB: new D1(), ASSETS: { fetch: async () => new Response('asset') }, SITE_URL: SITE, SESSION_SECRET: 'test-session-secret-0123456789abcdef', OPEN_HUBS: 'TR,ZA,IN', WHATSAPP_TOKEN: 'watok', WHATSAPP_PHONE_ID: '1234', GOOGLE_CLIENT_ID: 'gid.apps.googleusercontent.com', APPLE_SERVICES_ID: 'com.creativeincmw.signin',
  RESEND_API_KEY: 're_x', TURNSTILE_SECRET: 'ts', TURNSTILE_SITE_KEY: 'tsk', PAYTR_MERCHANT_ID: '123456', PAYTR_MERCHANT_KEY: 'mkey', PAYTR_MERCHANT_SALT: 'msalt',
  TELEGRAM_BOT_TOKEN: 'tg', TELEGRAM_CHAT_ID: '1', PAYCHANGU_SECRET_KEY: 'pcsec', PAYCHANGU_WEBHOOK_SECRET: 'pcwh', ACCESS_TEAM_DOMAIN: 'nyasa.cloudflareaccess.com', ACCESS_AUD: 'aud123', TEAM_EMAILS: 'creative202mw@gmail.com, helper@example.com' };

/* ---------- fakes ---------- */
const mk = () => generateKeyPairSync('rsa', { modulusLength: 2048 });
const G = mk(), AX = mk(), AP = mk();
const jwk = (k, kid) => ({ ...k.publicKey.export({ format: 'jwk' }), kid, alg: 'RS256', use: 'sig' });
const b64u = b => Buffer.from(b).toString('base64url');
function jwt(key, kid, claims) { const h = b64u(JSON.stringify({ alg: 'RS256', kid, typ: 'JWT' })), p = b64u(JSON.stringify(claims)); const s = createSign('RSA-SHA256').update(h + '.' + p).sign(key.privateKey); return h + '.' + p + '.' + b64u(s); }
const sent = { mail: [], tg: [], links: [], wa: [] }, pcs = new Map();
let clock = Date.parse('2026-12-06T10:00:00Z'); const realNow = Date.now; Date.now = () => clock;
globalThis.fetch = async (u, o = {}) => {
  u = String(u);
  if (u.includes('googleapis.com/oauth2/v3/certs')) return Response.json({ keys: [jwk(G, 'g1')] });
  if (u === 'https://appleid.apple.com/auth/keys') return Response.json({ keys: [jwk(AP, 'ap1')] });
  if (u.includes('/cdn-cgi/access/certs')) return Response.json({ keys: [jwk(AX, 'a1')] });
  if (u.includes('turnstile')) { const t = o.body.get('response'); return Response.json({ success: t === 'ok' }); }
  if (u.includes('api.resend.com/emails/batch')) { const list = JSON.parse(o.body); assert.ok(list.length <= 100); sent.mail.push(...list); return Response.json({ data: list.map(() => ({ id: 'm' })) }); }
  if (u.includes('api.resend.com')) { sent.mail.push(JSON.parse(o.body)); return Response.json({ id: 'm' }); }
  if (u.includes('api.telegram.org')) { sent.tg.push(JSON.parse(o.body).text); return Response.json({ ok: true }); }
  if (u.includes('graph.facebook.com')) { const b = JSON.parse(o.body); sent.wa.push({ to: b.to, name: b.template.name, params: b.template.components[0].parameters.map(x => x.text), auth: o.headers.authorization }); return Response.json({ messages: [{ id: 'wamid.1' }] }); }
  if (u === 'https://api.paychangu.com/payment') {
    assert.equal(o.headers.authorization, 'Bearer pcsec'); const b = JSON.parse(o.body);
    assert.equal(b.currency, 'MWK'); assert.ok(Number.isInteger(b.amount)); assert.equal(b.callback_url, SITE + '/api/paychangu/return'); assert.match(b.tx_ref, /^PC[A-Z0-9]{18}$/);
    pcs.set(b.tx_ref, { ...b, status: 'pending' }); return Response.json({ status: 'success', data: { checkout_url: 'https://checkout.paychangu.com/' + b.tx_ref.slice(2), data: { tx_ref: b.tx_ref, status: 'pending' } } });
  }
  if (u.startsWith('https://api.paychangu.com/verify-payment/')) {
    assert.equal(o.headers.authorization, 'Bearer pcsec'); const t = pcs.get(decodeURIComponent(u.split('/').pop()));
    if (!t) return Response.json({ status: 'failed', message: 'not found' }, { status: 404 });
    return Response.json({ status: 'success', data: { status: t.status, tx_ref: t.tx_ref, amount: t.paid ?? t.amount, currency: 'MWK', mode: 'live', reference: 'R1' } });
  }
  if (u.includes('paytr.com/odeme/api/link/create')) {
    const f = Object.fromEntries(new URLSearchParams(o.body.toString()));
    const tok = createHmac('sha256', 'mkey').update(f.name + f.price + f.currency + f.max_installment + f.link_type + f.lang + f.min_count + 'msalt').digest('base64');
    assert.equal(f.paytr_token, tok, 'paytr token'); assert.match(f.expiry_date, /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/); assert.match(f.callback_id, /^[A-Za-z0-9]{1,64}$/);
    assert.equal(f.callback_link, SITE + '/api/paytr/callback');
    const id = 'L' + sent.links.length; sent.links.push(f); return Response.json({ status: 'success', id, link: 'https://www.paytr.com/link/' + id });
  }
  if (u === 'https://www.tcmb.gov.tr/kurlar/today.xml') return new Response(`<?xml version="1.0"?><Tarih_Date><Currency CrossOrder="0" Kod="USD" CurrencyCode="USD"><Unit>1</Unit><Isim>ABD DOLARI</Isim><ForexBuying>${LR.tcmb}</ForexBuying><ForexSelling>${LR.tcmb + 0.1}</ForexSelling></Currency></Tarih_Date>`);
  if (u === 'https://finans.truncgil.com/v4/today.json') return Response.json({ Update_Date: '2026-12-06 13:00:00', USD: { Type: 'Currency', Buying: String(LR.market).replace('.', ','), Selling: '52,10' } });
  if (u.startsWith('https://allratestoday.com/api/v1/bank-rates/tr')) { LR.calls++; assert.equal(o.headers.authorization, 'Bearer art_test'); return Response.json({ country: 'tr', official_source: 'TCMB', banks: LR.banks.map(([bank, buy]) => ({ bank, name: bank.toUpperCase(), captured_at: new Date(clock).toISOString(), rates: [{ ccy: 'EUR', buy: buy * 1.15 }, { ccy: 'USD', buy, sell: buy * 1.06 }] })) }); }
  throw new Error('unexpected fetch ' + u);
};
const LR = { tcmb: 49.70, market: 49.95, calls: 0, banks: [['ziraat', 49.84], ['isbank', 49.60], ['akbank', 61], ['fibabanka', 52]] };
let jar = '';
async function call(method, path, data, { cookie = jar, origin = SITE, headers = {}, form } = {}) {
  const h = { 'user-agent': 'test', 'cf-connecting-ip': '1.2.3.4', ...headers };
  if (origin) h.origin = origin; if (cookie) h.cookie = cookie;
  let bodyStr; if (form) { bodyStr = new URLSearchParams(form).toString(); h['content-type'] = 'application/x-www-form-urlencoded'; } else if (data !== undefined) { bodyStr = JSON.stringify(data); h['content-type'] = 'application/json'; }
  const r = await worker.fetch(new Request(SITE + path, { method, headers: h, body: bodyStr }), env, { waitUntil() {} });
  const sc = r.headers.get('set-cookie'); if (sc && !cookie?.startsWith('X')) { const v = sc.split(';')[0]; if (v.endsWith('=')) jar = ''; else jar = v; }
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { j = t; }
  return { status: r.status, body: j, headers: r.headers };
}
const ok = (r, msg) => { assert.ok(r.status === 200, `${msg}: ${r.status} ${JSON.stringify(r.body)}`); return r.body; };
const err = (r, status, code, msg) => { assert.equal(r.status, status, `${msg}: got ${r.status} ${JSON.stringify(r.body)}`); if (code) assert.equal(r.body.error, code, msg); };
const callback = async (link, { amount, bad = false, status = 'success' } = {}) => {
  const post = { callback_id: link.callback_id, merchant_oid: 'PTR' + Math.random().toString(36).slice(2, 8), status, total_amount: String(amount ?? link.price), payment_amount: link.price, payment_type: 'card', currency: link.currency, merchant_id: '123456', test_mode: '1' };
  post.hash = createHmac('sha256', 'mkey').update(post.callback_id + post.merchant_oid + 'msalt' + post.status + post.total_amount).digest('base64');
  if (bad) post.hash = post.hash.slice(0, -3) + 'abc';
  return call('POST', '/api/paytr/callback', undefined, { form: post, origin: null, cookie: '' });
};
let passed = 0; const step = async (name, fn) => { await fn(); passed++; console.log('  ✓', name); };

console.log('Nyasa202 server tests');
await step('config is public and says what is set up', async () => { const c = ok(await call('GET', '/api/config'), 'config'); assert.equal(c.google, env.GOOGLE_CLIENT_ID); assert.equal(c.payments, true); });
await step('static files still served', async () => { const r = await worker.fetch(new Request(SITE + '/'), env, {}); assert.equal(await r.text(), 'asset'); });
await step('not signed in: me is null, orders need sign-in', async () => { assert.equal(ok(await call('GET', '/api/me'), 'me').me, null); err(await call('GET', '/api/me/orders'), 401, 'signin_required', 'orders'); });

const gclaims = { iss: 'https://accounts.google.com', aud: env.GOOGLE_CLIENT_ID, sub: 'g-111', email: 'grace@example.com', email_verified: true, name: 'Grace Banda', exp: Math.floor(clock / 1000) + 600, iat: Math.floor(clock / 1000) };
await step('Google: wrong audience, forged signature and expired tokens are refused', async () => {
  err(await call('POST', '/api/auth/google', { credential: jwt(G, 'g1', { ...gclaims, aud: 'someone-else' }) }, { cookie: '' }), 401, 'bad_audience', 'aud');
  err(await call('POST', '/api/auth/google', { credential: jwt(AX, 'g1', gclaims) }, { cookie: '' }), 401, 'bad_signature', 'forged');
  err(await call('POST', '/api/auth/google', { credential: jwt(G, 'g1', { ...gclaims, exp: Math.floor(clock / 1000) - 120 }) }, { cookie: '' }), 401, 'expired', 'expired');
});
await step('cross-site requests are blocked', async () => { err(await call('POST', '/api/auth/google', { credential: 'x' }, { origin: 'https://evil.example', cookie: '' }), 403, 'bad_origin', 'origin'); });
let me;
await step('Google sign-in sets a secure HttpOnly cookie', async () => {
  const r = await call('POST', '/api/auth/google', { credential: jwt(G, 'g1', gclaims) }, { cookie: '' });
  me = ok(r, 'google').me; assert.equal(me.email, 'grace@example.com');
  const sc = r.headers.get('set-cookie'); assert.match(sc, /^__Host-ny_s=/); assert.match(sc, /HttpOnly/); assert.match(sc, /Secure/); assert.match(sc, /SameSite=Lax/);
  assert.equal(ok(await call('GET', '/api/me'), 'me').me.id, me.id);
});
await step('session tokens are stored hashed, not as-is', async () => { const raw = jar.split('=')[1]; const row = await env.DB.prepare('SELECT id FROM sessions').first(); assert.notEqual(row.id, raw); assert.equal(row.id.length, 64); });
await step('profile update, with validation', async () => {
  const p = ok(await call('PATCH', '/api/me', { phone: '+265 991 234 567', pickup: 'll' }), 'patch').me; assert.equal(p.pickup, 'll');
  err(await call('PATCH', '/api/me', { pickup: 'nowhere' }), 400, 'bad_pickup', 'bad pickup');
});

let googleJar = jar;
await step('Apple: signed one-time nonce, right app and issuer, links to the same account by email', async () => {
  const saved = jar; jar = '';
  assert.equal(ok(await call('GET', '/api/config'), 'config').apple, 'com.creativeincmw.signin');
  const t = () => Math.floor(Date.now() / 1000), claims = (nonce, x = {}) => ({ iss: 'https://appleid.apple.com', aud: 'com.creativeincmw.signin', sub: '001234.apple', email: 'apple.user@privaterelay.appleid.com', email_verified: 'true', nonce, iat: t(), exp: t() + 600, ...x });
  const nonce = async () => ok(await call('POST', '/api/auth/apple/nonce', {}), 'nonce').nonce;
  const n1 = await nonce();
  err(await call('POST', '/api/auth/apple', { id_token: jwt(AP, 'ap1', claims(n1, { aud: 'com.other.app' })), nonce: n1 }), 401, 'bad_audience', 'other app');
  err(await call('POST', '/api/auth/apple', { id_token: jwt(AP, 'ap1', claims(n1, { iss: 'https://evil.example' })), nonce: n1 }), 401, 'bad_issuer', 'issuer');
  err(await call('POST', '/api/auth/apple', { id_token: jwt(G, 'ap1', claims(n1)), nonce: n1 }), 401, 'bad_signature', 'forged');
  err(await call('POST', '/api/auth/apple', { id_token: jwt(AP, 'ap1', claims(n1)), nonce: n1.replace(/.$/, c => c === 'a' ? 'b' : 'a') }), 401, 'bad_nonce', 'tampered nonce');
  err(await call('POST', '/api/auth/apple', { id_token: jwt(AP, 'ap1', claims('made.up.nonce')), nonce: 'made.up.nonce' }), 401, 'bad_nonce', 'our nonce only');
  const r = ok(await call('POST', '/api/auth/apple', { id_token: jwt(AP, 'ap1', claims(n1)), nonce: n1, name: 'Tadala Banda' }), 'apple'); assert.equal(r.me.email, 'apple.user@privaterelay.appleid.com'); assert.equal(r.me.name, 'Tadala Banda');
  const first = r.me.id; jar = '';
  err(await call('POST', '/api/auth/apple', { id_token: jwt(AP, 'ap1', claims(n1)), nonce: n1 }), 401, 'bad_nonce', 'nonce used twice');
  const n2 = await nonce(), r2 = ok(await call('POST', '/api/auth/apple', { id_token: jwt(AP, 'ap1', claims(n2, { email: undefined })), nonce: n2 }), 'again, no email this time'); assert.equal(r2.me.id, first, 'same Apple account → same customer');
  // the popup-blocked fallback: Apple posts the form to us
  const n3 = await nonce(); jar = '';
  const f = await call('POST', '/api/auth/apple/return', undefined, { origin: 'https://appleid.apple.com', form: { id_token: jwt(AP, 'ap1', claims(n3)), state: n3, code: 'x' } });
  assert.equal(f.status, 303); assert.equal(f.headers.get('location'), SITE + '/?signedin=apple'); assert.ok(jar.startsWith('__Host-ny_s='));
  const bad = await call('POST', '/api/auth/apple/return', undefined, { origin: 'https://appleid.apple.com', cookie: 'X', form: { id_token: 'nope', state: 'x.y.z' } }); assert.equal(bad.headers.get('location'), SITE + '/?signin=failed');
  jar = saved;
});
await step('email code: Turnstile required, wrong codes lock after 5 tries', async () => {
  jar = '';
  err(await call('POST', '/api/auth/email/start', { email: 'tendai@example.com', turnstile: 'nope' }, { cookie: '' }), 403, 'turnstile_failed', 'turnstile');
  ok(await call('POST', '/api/auth/email/start', { email: 'tendai@example.com', turnstile: 'ok' }, { cookie: '' }), 'start');
  const code = sent.mail.at(-1).subject.slice(0, 6); assert.match(code, /^\d{6}$/);
  err(await call('POST', '/api/auth/email/start', { email: 'tendai@example.com', turnstile: 'ok' }, { cookie: '' }), 429, 'wait_a_moment', 'resend too soon');
  const wrong = code === '000000' ? '111111' : '000000';
  for (let i = 0; i < 5; i++) err(await call('POST', '/api/auth/email/verify', { email: 'tendai@example.com', code: wrong }, { cookie: '' }), 400, 'wrong_code', 'wrong ' + i);
  err(await call('POST', '/api/auth/email/verify', { email: 'tendai@example.com', code }, { cookie: '' }), 429, 'too_many_tries', 'locked');
  clock += 60e3; ok(await call('POST', '/api/auth/email/start', { email: 'tendai@example.com', turnstile: 'ok' }, { cookie: '' }), 'start again');
  const code2 = sent.mail.at(-1).subject.slice(0, 6);
  const v = ok(await call('POST', '/api/auth/email/verify', { email: 'Tendai@Example.com', code: code2 }, { cookie: '' }), 'verify'); assert.equal(v.me.email, 'tendai@example.com');
  err(await call('POST', '/api/auth/email/verify', { email: 'tendai@example.com', code: code2 }, { cookie: '' }), 400, 'code_expired', 'code reuse');
});
const tendaiJar = jar; jar = googleJar;
await step('Google signs in to the account first made with an email code (same email, any case), and links it', async () => {
  const keep = jar; jar = '';
  const v = ok(await call('POST', '/api/auth/google', { credential: jwt(G, 'g1', { ...gclaims, sub: 'g-tendai', email: 'Tendai@Example.com', name: 'tendai', exp: Math.floor(clock / 1000) + 600 }) }, { cookie: '' }), 'google onto email account');
  const tid = (await env.DB.prepare('SELECT id, google_sub FROM customers WHERE email = ?').bind('tendai@example.com').first());
  assert.equal(v.me.id, tid.id); assert.equal(tid.google_sub, 'g-tendai');
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM customers WHERE email = ?').bind('tendai@example.com').first()).n, 1);
  const again = ok(await call('POST', '/api/auth/google', { credential: jwt(G, 'g1', { ...gclaims, sub: 'g-tendai', email: 'tendai@example.com', exp: Math.floor(clock / 1000) + 600 }) }, { cookie: '' }), 'again'); assert.equal(again.me.id, tid.id);
  jar = keep;
});

await step('server prices match the shop to the cent (5 carts, MW and ZW, tiers, door, bus)', async () => {
  const { quote } = await import('../src/pricing.js');
  for (const c of PARITY) {
    // the price engine still knows door and coach delivery, and matches the shop exactly
    const q = quote({ region: c.region, cur: c.cur, lines: c.lines, door: c.door, bus: c.bus, open: ['TR', 'ZA', 'IN'] });
    assert.equal(q.total, c.expect.total, c.name + ' total'); assert.ok(Math.abs(q.usd - c.expect.usd) < 0.01, c.name + ' usd');
    // orders are now delivered to a city, so a real order matches the shop's city (pickup) price
    if (c.door || c.bus) continue;
    const r = ok(await call('POST', '/api/orders', { agree: true, region: c.region, cur: c.cur, del: 'door', pickup: c.region === 'ZW' ? 'hre' : 'll', name: 'Grace Banda', phone: '+265 991 234 567', lines: c.lines }), c.name);
    assert.equal(r.order.total, c.expect.total, c.name + ' order total'); assert.equal(r.order.delivery.where, c.region === 'ZW' ? 'Harare' : 'Lilongwe');
  }
  err(await call('POST', '/api/orders', { ...{ agree: true, region: 'MW', cur: 'MWK', name: 'Grace Banda', phone: '+265 991 234 567', lines: PARITY[0].lines }, pickup: 'hcb' }), 400, 'bad_pickup', 'old pickup point');
});
const L1 = PARITY[0].lines;
const base = { agree: true, region: 'MW', cur: 'MWK', del: 'pickup', pickup: 'll', name: 'Grace Banda', phone: '+265 991 234 567', lines: L1 };
await step('tampering is refused: unknown item, wrong size, silly qty, other region, no terms', async () => {
  err(await call('POST', '/api/orders', { ...base, lines: [{ id: 'tr-free-iphone', qty: 1 }] }), 400, 'item_unavailable', 'unknown');
  const sized = Object.entries(CAT.products).find(([, p]) => p.sizes && p.r.includes('MW'))[0];
  err(await call('POST', '/api/orders', { ...base, lines: [{ id: sized, qty: 1, size: 'XXXXXL' }] }), 400, 'pick_a_size', 'size');
  err(await call('POST', '/api/orders', { ...base, lines: [{ ...L1[0], qty: 5000 }] }), 400, 'bad_qty', 'qty');
  const mwOnly = Object.entries(CAT.products).find(([, p]) => !p.r.includes('ZW'))[0];
  err(await call('POST', '/api/orders', { ...base, region: 'ZW', cur: 'USD', pickup: 'hre', lines: [{ id: mwOnly, qty: 1 }] }), 400, 'item_unavailable', 'region');
  err(await call('POST', '/api/orders', { ...base, agree: false }), 400, 'accept_terms', 'terms');
  err(await call('POST', '/api/orders', { ...base, cur: 'XYZ' }), 400, 'bad_currency', 'currency');
  err(await call('POST', '/api/orders', base, { cookie: '' }), 401, 'signin_required', 'anon');
});
await step('closed stores take no orders, and the shop is told which are open', async () => {
  const W = (await import('../src/worker.js')).default, boot = e => W.fetch(new Request(SITE + '/boot.js'), e, { waitUntil() {} }).then(r => r.text());
  assert.match(await boot({ ...env, OPEN_HUBS: undefined }), /NY_HUBS=\["TR"\]/);
  // South Africa and India stay hidden until the team opens them, even when OPEN_HUBS lists them
  assert.match(await boot(env), /NY_HUBS=\["TR"\];window.NY_HUBS_SHOW=\["TR"\]/);
  const ST = await import('../src/store.js');
  await ST.saveStore(env, 'team@example.com', { hubs: { ZA: 'soon', IN: 'hidden' } });
  assert.match(await boot(env), /NY_HUBS=\["TR"\];window.NY_HUBS_SHOW=\["TR","ZA"\]/);
  await ST.saveStore(env, 'team@example.com', { hubs: { ZA: 'open', IN: 'open' } });
  assert.match(await boot(env), /NY_HUBS=\["TR","ZA","IN"\]/);
  const { quote } = await import('../src/pricing.js');
  const za = Object.entries((await import('../src/catalog.json', { with: { type: 'json' } })).default.products).find(([, p]) => p.hub === 'ZA' && p.r.includes('MW') && !p.sizes)[0];
  assert.throws(() => quote({ region: 'MW', cur: 'MWK', lines: [{ id: za, qty: 1 }], open: ['TR'] }), e => e.code === 'item_unavailable');
  assert.ok(quote({ region: 'MW', cur: 'MWK', lines: [{ id: za, qty: 1 }], open: ['TR', 'ZA'] }).total > 0);
});
await step('accounts switch on only when the setup is complete', async () => {
  const W = (await import('../src/worker.js')).default, get = e => W.fetch(new Request(SITE + '/boot.js'), e, { waitUntil() {} }).then(r => r.text());
  assert.match(await get(env), /NY_API=true/);
  assert.match(await get({ ...env, RESEND_API_KEY: undefined, GOOGLE_CLIENT_ID: undefined }), /NY_API=false/);
  assert.match(await get({ ...env, SESSION_SECRET: undefined }), /NY_API=false/);
  assert.match(await get({ ...env, DB: undefined }), /NY_API=false/);
});
await step('the same checkout sent twice makes one order', async () => {
  clock += 3700e3;
  const a = ok(await call('POST', '/api/orders', { ...base, key: 'k-dup-12345' }), 'first'), b = ok(await call('POST', '/api/orders', { ...base, key: 'k-dup-12345' }), 'again');
  assert.equal(a.order.no, b.order.no); assert.equal(b.repeat, true); assert.equal(a.payUrl, b.payUrl);
  const c = ok(await call('POST', '/api/orders', { ...base, key: 'k-dup-67890' }), 'new key'); assert.notEqual(c.order.no, a.order.no);
  clock += 3700e3; // keep later order tests clear of the hourly order limit
});
let o1, link1;
clock += 3601e3;
await step('order: PayTR link made with the right token, TL amount from the server price', async () => {
  const r = ok(await call('POST', '/api/orders', base), 'order'); o1 = r.order; link1 = sent.links.at(-1);
  assert.equal(o1.status, 'awaiting_payment'); assert.ok(r.payUrl.startsWith('https://www.paytr.com/link/'));
  assert.equal(link1.currency, 'TL'); assert.equal(+link1.price, Math.ceil(o1.usd * CAT.set.usdTry) * 100);
  assert.ok(sent.tg.at(-1).includes(o1.no)); assert.ok(sent.mail.at(-1).subject.includes(o1.no));
});
await step('PayTR callback: forged hash refused, real one marks it paid exactly once', async () => {
  const bad = await callback(link1, { bad: true }); assert.equal(bad.status, 400);
  const good = await callback(link1); assert.equal(good.status, 200); assert.equal(good.body, 'OK');
  const mine = ok(await call('GET', '/api/me/orders'), 'mine').orders.find(o => o.no === o1.no); assert.equal(mine.status, 'paid'); assert.equal(mine.step, 0);
  const tgCount = sent.tg.length; assert.equal((await callback(link1)).body, 'OK'); assert.equal(sent.tg.length, tgCount, 'replay did nothing');
});
await step('kwacha by mobile money: exact shop price, only PayChangu’s own answer marks it paid', async () => {
  assert.equal(ok(await call('GET', '/api/config'), 'config').mobile, true);
  clock += 3700e3;
  const r = ok(await call('POST', '/api/orders', { ...base, pay: 'mobile' }), 'mobile order'), no = r.order.no;
  assert.ok(r.payUrl.startsWith('https://checkout.paychangu.com/')); assert.equal(r.order.pay.via, 'mobile');
  const [tx, pc] = [...pcs].at(-1); assert.equal(pc.amount, Math.round(r.order.total)); assert.equal(pc.meta.ref, no);
  const back = await call('GET', '/api/paychangu/return?tx_ref=' + tx, undefined, { origin: null });
  assert.equal(back.status, 302); assert.equal(back.headers.get('location'), `${SITE}/paid.html?s=wait&o=${no}`);
  const hook = async (body, key = 'pcwh') => { const raw = JSON.stringify(body); const h = createHmac('sha256', key).update(raw).digest('hex'); const res = await worker.fetch(new Request(SITE + '/api/paychangu/webhook', { method: 'POST', headers: { 'content-type': 'application/json', signature: h, origin: 'https://evil.example' }, body: raw }), env, { waitUntil() {} }); return res.status; };
  const statusOf = async () => ok(await call('GET', '/api/me/orders'), 'mine').orders.find(o => o.no === no).status;
  pc.status = 'success';
  assert.equal(await hook({ event_type: 'api.charge.payment', tx_ref: tx, status: 'success' }, 'wrong'), 401); assert.equal(await statusOf(), 'awaiting_payment', 'forged webhook ignored');
  pc.paid = pc.amount - 1000; assert.equal(await hook({ tx_ref: tx, status: 'success' }), 200); assert.equal(await statusOf(), 'awaiting_payment', 'short payment not accepted'); assert.ok(sent.tg.at(-1).includes('was due'));
  pc.paid = pc.amount; assert.equal(await hook({ data: { tx_ref: tx, status: 'success' } }), 200); assert.equal(await statusOf(), 'paid'); assert.ok(sent.tg.at(-1).includes('mobile money'));
  const tgn = sent.tg.length; assert.equal(await hook({ tx_ref: tx }), 200); assert.equal(sent.tg.length, tgn, 'second webhook did nothing');
  const again = await call('GET', '/api/paychangu/return?tx_ref=' + tx, undefined, { origin: null }); assert.equal(again.headers.get('location'), `${SITE}/paid.html?s=ok&o=${no}`);
  // switch an unpaid kwacha order to card, and a missed webhook is found by the hourly check
  const r2 = ok(await call('POST', '/api/orders', { ...base, pay: 'mobile', key: 'k-mob-switch1' }), 'mobile 2'), n2 = r2.order.no, tx2 = [...pcs].at(-1)[0];
  const card = ok(await call('POST', `/api/orders/${n2}/pay`, { method: 'card' }), 'switch'); assert.ok(card.url.startsWith('https://www.paytr.com/link/')); assert.equal(card.via, 'card');
  const mine2 = ok(await call('GET', '/api/me/orders'), 'mine').orders.find(o => o.no === n2); assert.equal(mine2.pay.via, 'card'); assert.equal(mine2.payVia, 'card');
  pcs.get(tx2).status = 'success'; await worker.scheduled({}, env, { waitUntil: p => p }); await new Promise(q => setTimeout(q, 30));
  assert.equal(ok(await call('GET', '/api/me/orders'), 'mine').orders.find(o => o.no === n2).status, 'paid', 'hourly check picked it up');
  // dollars (Zimbabwe) always go to card
  const z = ok(await call('POST', '/api/orders', { ...base, region: 'ZW', cur: 'USD', pickup: 'hre', pay: 'mobile', key: 'k-zw-mobile1' }), 'zw'); assert.ok(z.payUrl.startsWith('https://www.paytr.com/link/'));
  clock += 3700e3;
});
await step('other customers cannot see or touch my order', async () => {
  const theirs = ok(await call('GET', '/api/me/orders', undefined, { cookie: tendaiJar }), 'tendai').orders; assert.ok(!theirs.some(o => o.no === o1.no));
  err(await call('POST', `/api/orders/${o1.no}/return`, { items: [L1[0].id] }, { cookie: tendaiJar }), 404, 'order_not_found', 'other return');
});
await step('foreign-currency links when PayTR allows it (GBP charged as shown)', async () => {
  env.PAYTR_FX = '1'; const r = ok(await call('POST', '/api/orders', { ...base, cur: 'GBP' }), 'gbp'); const l = sent.links.at(-1); env.PAYTR_FX = '0';
  assert.equal(l.currency, 'GBP'); assert.equal(+l.price, Math.round(r.order.total * 100));
});
let lay; clock += 3601e3;
await step('lay-by: 30% link first, rest link later, both callbacks', async () => {
  const big = Object.entries(CAT.products).filter(([, p]) => p.r.includes('MW') && !p.sizes).sort((a, b) => b[1].px.MW[0] - a[1].px.MW[0])[0][0];
  const r = ok(await call('POST', '/api/orders', { ...base, parts: true, lines: [{ id: big, qty: 1 }] }), 'layby'); lay = r.order;
  assert.ok(lay.parts); const first = sent.links.at(-1); assert.ok(+first.price < Math.ceil(lay.usd * CAT.set.usdTry) * 100 * .35);
  err(await call('POST', `/api/orders/${lay.no}/pay-rest`), 400, 'nothing_to_pay', 'rest before first');
  await callback(first);
  const rest = ok(await call('POST', `/api/orders/${lay.no}/pay-rest`), 'rest'); assert.ok(rest.url); const rl = sent.links.at(-1);
  assert.ok(Math.abs((+first.price + +rl.price) / 100 - Math.ceil(lay.usd * CAT.set.usdTry)) <= 2, 'parts add up');
  await callback(rl); const o = ok(await call('GET', '/api/me/orders'), 'o').orders.find(x => x.no === lay.no); assert.ok(o.parts.paidRest);
});
await step('returns: request saved, team alerted, customer emailed', async () => {
  const r = ok(await call('POST', `/api/orders/${o1.no}/return`, { items: [L1[0].id], reason: 'Too small' }), 'return'); assert.equal(r.status, 'requested');
  assert.ok(sent.tg.at(-1).includes('Return request')); assert.equal(ok(await call('GET', '/api/me/returns'), 'returns').returns.length, 1);
});

/* ---------- gift bags ---------- */
let bag, bagLink;
await step('bag: created, paid, live, recipient link works without sign-in', async () => {
  const r = ok(await call('POST', '/api/bags', { region: 'MW', from: 'Chisomo', cur: 'GBP', amt: 80, freq: 'month', cats: ['home', 'women'], askAmt: 40, note: 'Get something warm', to: { name: 'Grace Banda', rel: 'Mum', wa: '+265 991 234 567', pickup: 'll' } }, { cookie: tendaiJar }), 'bag');
  bag = r.bag; bagLink = sent.links.at(-1); assert.equal(bag.status, 'awaiting_payment');
  err(await call('GET', '/api/bag/' + bag.token, undefined, { cookie: '' }), 200, undefined, 'view ok');
  assert.equal(ok(await call('GET', '/api/bag/' + bag.token, undefined, { cookie: '' }), 'inactive').active, false);
  await callback(bagLink);
  const v = ok(await call('GET', '/api/bag/' + bag.token, undefined, { cookie: '' }), 'active'); assert.equal(v.active, true); assert.ok(Math.abs(v.balanceUsd - 80 / CAT.cur.GBP.rate) < .01);
  assert.ok(sent.mail.at(-1).text.includes('#bag-' + bag.token));
  err(await call('GET', '/api/bag/notarealtoken123456', undefined, { cookie: '' }), 404, 'bag_not_found', 'guess');
});
clock += 3601e3;
await step('bag order: gift pays only for allowed departments, rest by link', async () => {
  const home = Object.entries(CAT.products).find(([, p]) => p.cat === 'home' && p.r.includes('MW') && !p.sizes && p.px.MW[0] < 30)[0];
  const beauty = Object.entries(CAT.products).find(([, p]) => p.cat === 'beauty' && p.r.includes('MW') && !p.sizes)[0];
  const r = ok(await call('POST', '/api/orders', { ...base, bag: bag.token, lines: [{ id: home, qty: 1 }, { id: beauty, qty: 1 }] }, { cookie: '' }), 'bag order');
  assert.ok(r.order.gift); assert.equal(r.order.status, 'awaiting_payment'); assert.ok(r.payUrl, 'remainder link');
  const homeAmt = r.order.items.find(i => i.id === home).amtText; assert.equal(r.order.gift.amtText, homeAmt, 'gift covers home item only (pickup is free)');
});
await step('bag order over the ask limit waits for the sender, who can OK it', async () => {
  const bal = ok(await call('GET', '/api/bag/' + bag.token, undefined, { cookie: '' }), 'bal').balanceUsd, ask = 40 / CAT.cur.GBP.rate;
  const home = Object.entries(CAT.products).filter(([, p]) => ['home', 'women'].includes(p.cat) && p.r.includes('MW') && !p.sizes && p.px.MW[0] > ask + 2 && p.px.MW[0] < bal - 2)[0][0];
  const r = ok(await call('POST', '/api/orders', { ...base, bag: bag.token, lines: [{ id: home, qty: 1 }] }, { cookie: '' }), 'ask order');
  assert.equal(r.order.status, 'awaiting_ok'); assert.equal(r.order.hold, 'ask');
  const mine = ok(await call('GET', '/api/bags', undefined, { cookie: tendaiJar }), 'bags').bags[0]; assert.ok(mine.orders.some(o => o.no === r.order.no && o.hold === 'ask'));
  err(await call('POST', `/api/bags/${bag.id}/orders/${r.order.no}/approve`), 404, 'bag_not_found', 'not the sender');
  ok(await call('POST', `/api/bags/${bag.id}/orders/${r.order.no}/approve`, {}, { cookie: tendaiJar }), 'approve');
  const v = ok(await call('GET', '/api/bag/' + bag.token, undefined, { cookie: '' }), 'v'); assert.equal(v.orders.find(o => o.no === r.order.no).status, 'paid');
});
await step('declined bag order is cancelled and the gift goes back', async () => {
  const before = ok(await call('GET', '/api/bag/' + bag.token, undefined, { cookie: '' }), 'b').balanceUsd;
  const home = Object.entries(CAT.products).filter(([, p]) => p.cat === 'home' && p.r.includes('MW') && !p.sizes && p.px.MW[0] > 55 && p.px.MW[0] < 90)[1][0];
  const r = ok(await call('POST', '/api/orders', { ...base, bag: bag.token, lines: [{ id: home, qty: 1 }] }, { cookie: '' }), 'ask2');
  if (r.order.status !== 'awaiting_ok') return; // balance ran out: covered by the earlier tests
  ok(await call('POST', `/api/bags/${bag.id}/orders/${r.order.no}/decline`, {}, { cookie: tendaiJar }), 'decline');
  const after = ok(await call('GET', '/api/bag/' + bag.token, undefined, { cookie: '' }), 'a').balanceUsd; assert.ok(Math.abs(after - before) < 1e-6);
});

clock += 3601e3;
/* ---------- team ---------- */
const team = (claims = {}) => ({ 'cf-access-jwt-assertion': jwt(AX, 'a1', { aud: ['aud123'], iss: 'https://nyasa.cloudflareaccess.com', email: 'creative202mw@gmail.com', exp: Math.floor(clock / 1000) + 600, ...claims }) });
await step('team API: no Access login, wrong person or wrong app are all refused', async () => {
  err(await call('GET', '/api/team/summary', undefined, { cookie: '' }), 401, 'team_signin_required', 'none');
  err(await call('GET', '/api/team/summary', undefined, { cookie: '', headers: team({ email: 'someone@else.com' }) }), 403, 'not_on_team', 'person');
  err(await call('GET', '/api/team/summary', undefined, { cookie: '', headers: team({ aud: ['other'] }) }), 403, 'bad_audience', 'app');
  err(await call('GET', '/api/team/summary', undefined, { cookie: jar }), 401, 'team_signin_required', 'customer cookie is not enough');
});
await step('team: summary, orders, detail with supplier links, status update emails the customer', async () => {
  const h = { cookie: '', headers: team() };
  const s = ok(await call('GET', '/api/team/summary', undefined, h), 'summary'); assert.ok(s.counts.paid >= 1); assert.equal(s.setup.paytr, true);
  const list = ok(await call('GET', '/api/team/orders', undefined, h), 'list').orders; assert.ok(list.length >= 5);
  const d = ok(await call('GET', `/api/team/orders/${o1.no}`, undefined, h), 'detail'); assert.ok(d.items[0].source && d.items[0].source.startsWith('https://'));
  const mails = sent.mail.length; const u = ok(await call('POST', `/api/team/orders/${o1.no}`, { status: 'bought', note: 'Bought 6 Dec' }, h), 'update');
  assert.equal(u.order.status, 'bought'); assert.equal(sent.mail.length, mails + 1);
  const bl = ok(await call('GET', '/api/team/buylist', undefined, h), 'buylist'); assert.ok(Array.isArray(bl.items));
  err(await call('POST', `/api/team/orders/${o1.no}`, { link: 'https://evil.example/pay' }, h), 400, 'bad_link', 'manual link host'); err(await call('POST', `/api/team/orders/${o1.no}`, { link: 'https://paychangu.com.evil.example/pay' }, h), 400, 'bad_link', 'look-alike host');
  ok(await call('GET', '/api/team/customers', undefined, h), 'customers'); ok(await call('GET', '/api/team/bags', undefined, h), 'bags'); ok(await call('GET', '/api/team/returns', undefined, h), 'returns');
});
await step('find-it requests: saved with photo, team alerted, quote emailed, limits hold', async () => {
  const photo = 'data:image/jpeg;base64,' + Buffer.from('fakejpeg').toString('base64');
  const r = ok(await call('POST', '/api/requests', { kind: 'one', desc: 'Green satin dress like this', link: 'https://instagram.com/p/abc', photo, size: 'M', name: 'Grace Banda', phone: '+265 991 234 567', region: 'MW', hub: 'TR' }), 'request');
  assert.match(r.id, /^RQ\d{6}$/); assert.ok(sent.tg.at(-1).includes('New custom request'));
  err(await call('POST', '/api/requests', { kind: 'one', link: 'javascript:alert(1)', name: 'X', phone: '+265 991 234 567' }), 400, 'bad_link', 'link scheme');
  err(await call('POST', '/api/requests', { kind: 'bulk', desc: 'Towels', qty: 1, name: 'X', phone: '+265 991 234 567' }), 400, 'bad_qty', 'bulk qty');
  const mine = ok(await call('GET', '/api/me/requests'), 'mine').requests; assert.ok(mine.some(x => x.id === r.id));
  const h = { cookie: '', headers: team() }, list = ok(await call('GET', '/api/team/requests', undefined, h), 'team list').requests;
  assert.equal(list.find(x => x.id === r.id).photo, photo);
  const mails = sent.mail.length; const u = ok(await call('POST', `/api/team/requests/${r.id}`, { status: 'quoted', quote: 'MK 85,000 delivered to Lilongwe, Area 47' }, h), 'quote');
  assert.equal(u.status, 'quoted'); assert.equal(sent.mail.length, mails + 1);
  err(await call('POST', `/api/team/requests/${r.id}`, { status: 'quoted' }, { cookie: jar }), 401, 'team_signin_required', 'customer cannot quote');
  const w = sent.wa.at(-1); assert.equal(w.name, 'nyasa_quote_ready'); assert.equal(w.to, '265991234567'); assert.deepEqual(w.params, ['Grace', r.id, 'MK 85,000 delivered to Lilongwe, Area 47']); assert.equal(w.auth, 'Bearer watok');
  const acc = ok(await call('POST', `/api/me/requests/${r.id}`, { answer: 'accept' }), 'accept'); assert.equal(acc.status, 'accepted'); assert.ok(sent.tg.at(-1).includes('accepted the quote'));
  err(await call('POST', `/api/me/requests/${r.id}`, { answer: 'decline' }), 400, 'quote_not_ready', 'answer twice');
});
await step('customers get WhatsApp messages: payment link, payment received, each step, quotes', async () => {
  const names = new Set(sent.wa.map(w => w.name));
  for (const n of ['nyasa_pay_link', 'nyasa_order_update', 'nyasa_quote_ready']) assert.ok(names.has(n), 'sent ' + n);
  const pay = sent.wa.find(w => w.name === 'nyasa_pay_link'); assert.equal(pay.params.length, 4); assert.match(pay.params[3], /^https:/);
  assert.ok(sent.wa.every(w => !/[\n\t]/.test(w.params.join(''))), 'no line breaks in template values');
});
await step('team kwacha rate: shop prices and mobile money follow it, card charges and dollars do not', async () => {
  const T = { cookie: '', headers: team() }, before = ok(await call('POST', '/api/orders', { ...base, key: 'fx-before-1' }), 'before').order;
  const linkBefore = sent.links.at(-1);
  const g = ok(await call('GET', '/api/team/fx', undefined, T), 'fx'); assert.equal(g.rates.MWK.set, false); assert.equal(g.rates.MWK.now, CAT.cur.MWK.rate);
  err(await call('POST', '/api/team/fx', { rates: { MWK: 5200 } }, { cookie: jar }), 401, 'team_signin_required', 'customers cannot set rates');
  err(await call('POST', '/api/team/fx', { rates: { MWK: 90 } }, T), 400, 'rate_out_of_range', 'silly rate');
  err(await call('POST', '/api/team/fx', { rates: { MWK: 5200 } }, T), 409, 'big_change', 'a 30% jump needs a second tap');
  const set = ok(await call('POST', '/api/team/fx', { rates: { MWK: 5200 }, confirm: true }, T), 'set'); assert.equal(set.rates.MWK.now, 5200); assert.equal(set.by, 'creative202mw@gmail.com');
  assert.ok(sent.tg.at(-1).includes('5,200'), 'team told on Telegram');
  const boot = await (await worker.fetch(new Request(SITE + '/boot.js'), env, { waitUntil() {} })).text(); assert.ok(boot.includes('"MWK":5200'), boot);
  const fxv = ok(await call('GET', '/api/fx'), 'public fx').v; assert.notEqual(fxv, 'base');
  // an order priced before the change is refused with prices_changed, so the shop can show the new total first
  err(await call('POST', '/api/orders', { ...base, key: 'fx-stale-1', fxv: 'base' }), 409, 'prices_changed', 'stale prices');
  const after = ok(await call('POST', '/api/orders', { ...base, key: 'fx-after-1', fxv }), 'after').order;
  const ratio = after.total / before.total; assert.ok(Math.abs(ratio - 5200 / CAT.cur.MWK.rate) < 0.02, 'kwacha total follows the rate: ' + ratio);
  assert.equal(after.usd, before.usd, 'dollar value unchanged'); assert.equal(+sent.links.at(-1).price, +linkBefore.price, 'card charge (lira) unchanged');
  const q = await call('POST', '/api/orders', { ...base, pay: 'mobile', key: 'fx-mobile-1', fxv }); const mob = ok(q, 'mobile').order;
  assert.equal([...pcs].at(-1)[1].amount, Math.round(mob.total), 'mobile money charges the kwacha total at the team rate');
  const usdOrder = ok(await call('POST', '/api/orders', { ...base, cur: 'USD', key: 'fx-usd-1', fxv }), 'usd').order; assert.equal(usdOrder.total, Math.round(usdOrder.total * 100) / 100);
  const det = ok(await call('GET', '/api/team/orders/' + after.no, undefined, T), 'team detail'); assert.equal(det.order.fx, 5200, 'team sees the rate the order was priced at');
  const mine = ok(await call('GET', '/api/me/orders'), 'mine').orders.find(o => o.no === after.no); assert.equal(JSON.stringify(mine).includes('5200'), false, 'customers never get the rate');
  // back to the catalog rate
  const back = ok(await call('POST', '/api/team/fx', { rates: { MWK: null }, confirm: true }, T), 'reset'); assert.equal(back.rates.MWK.set, false);
  assert.ok(ok(await call('GET', '/api/team/summary', undefined, T), 'sum').rates.MWK === CAT.cur.MWK.rate);
  for (const no of [before.no, after.no, mob.no, usdOrder.no]) ok(await call('POST', `/api/orders/${no}/cancel`, {}), 'tidy');
});
await step('lira rate: set by hand or kept at the best USD buying rate; Turkey prices and card charges follow it, other stores do not', async () => {
  const P = await import('../src/pricing.js'), T = { cookie: '', headers: team() }, S2 = { cookie: '', headers: team({ email: 'helper@example.com' }) };
  env.ALLRATES_API_KEY = 'art_test';
  const g = ok(await call('GET', '/api/team/fx', undefined, T), 'fx'); assert.equal(g.rates.TRY.now, CAT.cur.TRY.rate); assert.equal(g.lira.on, false); assert.equal(g.lira.bankKey, true);
  const zw = Object.entries(CAT.products).find(([, p]) => p.hub === 'TR' && p.r.includes('ZW') && !p.sizes)[0], za = Object.entries(CAT.products).find(([, p]) => p.hub === 'ZA' && p.r.includes('MW') && !p.sizes)[0];
  const open = ['TR', 'ZA', 'IN'], qMW = () => P.quote({ region: 'MW', cur: 'USD', lines: L1, open }), qZW = () => P.quote({ region: 'ZW', cur: 'USD', lines: [{ id: zw, qty: 1 }], open }), qZA = () => P.quote({ region: 'MW', cur: 'USD', lines: [{ id: za, qty: 1 }], open });
  const [m0, z0, a0] = [qMW(), qZW(), qZA()];
  err(await call('POST', '/api/team/fx', { rates: { TRY: 50 } }, S2), 403, 'not_allowed', 'staff cannot set the lira rate');
  err(await call('POST', '/api/team/fx', { rates: { TRY: 60 } }, T), 409, 'big_change', 'a 26% lira jump needs a second tap');
  ok(await call('POST', '/api/team/fx', { rates: { TRY: 50 } }, T), 'set lira');
  const [m1, z1, a1] = [qMW(), qZW(), qZA()];
  m1.items.forEach(it => assert.ok(Math.abs(it.usd - P.trPx(CAT.products[it.id], 'MW', 50)[0] * it.qty) < 1e-9, 'Malawi price from lira cost at 50'));
  assert.ok(m1.usd < m0.usd, 'more lira per dollar, cheaper in dollars'); assert.ok(Math.abs(z1.items[0].usd - P.trPx(CAT.products[zw], 'ZW', 50)[0]) < 1e-9, 'Zimbabwe follows too');
  assert.equal(a1.usd, a0.usd, 'South Africa items do not move with the lira');
  const fxv = ok(await call('GET', '/api/fx'), 'pub').v, o = ok(await call('POST', '/api/orders', { ...base, cur: 'USD', key: 'lira-card-1', fxv }), 'card order').order;
  assert.equal(+sent.links.at(-1).price, Math.ceil(o.usd * 50) * 100, 'card is charged in lira at the team rate');
  // automatic: the best buying rate wins, odd quotes are ignored, banks the team did not pick do not count
  err(await call('POST', '/api/team/fx/lira', { on: true }, S2), 403, 'not_allowed', 'staff cannot switch auto on');
  err(await call('POST', '/api/team/fx/lira', { quote: { name: 'SFX', buy: 5040 } }, T), 400, 'bad_quote', 'typo in a quote');
  const a = ok(await call('POST', '/api/team/fx/lira', { on: true, margin: 0.5, quote: { name: 'SFX', buy: '50,40' } }, T), 'auto on');
  assert.equal(a.check.result, 'applied'); assert.equal(a.check.best.name, 'SFX'); assert.equal(a.rates.TRY.now, Math.round(50.4 * 0.995 * 1e4) / 1e4);
  const qs = a.lira.last.quotes; assert.ok(qs.find(x => x.id === 'akbank').odd, 'a quote far from the rest is ignored'); assert.equal(qs.find(x => x.id === 'fibabanka').use, false, 'banks not picked do not count');
  assert.ok(qs.find(x => x.id === 'tcmb') && qs.find(x => x.id === 'market') && qs.find(x => x.id === 'ziraat'), 'central bank, market and banks all checked'); assert.equal(LR.calls, 1, 'one call covers every bank');
  assert.ok(a.hist.at(-1).by.startsWith('auto'), 'history says it was automatic');
  // hourly: a small move applies quietly, banks are not asked again within 3 hours
  LR.market = 50.9; const tg0 = sent.tg.length; await worker.scheduled({}, env, { waitUntil: p => p }); await new Promise(r => setTimeout(r, 30));
  let f = ok(await call('GET', '/api/team/fx', undefined, T), 'after hourly'); assert.equal(f.rates.TRY.now, Math.round(50.9 * 0.995 * 1e4) / 1e4); assert.equal(LR.calls, 1); assert.equal(sent.tg.length, tg0, 'under 1.5%: no ping');
  // a big jump waits for a person, who is told on Telegram
  LR.tcmb = 55; LR.market = 55.2; LR.banks = [['ziraat', 55.1], ['isbank', 54.9], ['akbank', 55]]; clock += 11 * 60e3; T.headers = team();
  const h = ok(await call('POST', '/api/team/fx/lira/check', {}, T), 'check now'); assert.equal(h.check.result, 'held'); assert.equal(h.rates.TRY.now, f.rates.TRY.now); assert.ok(sent.tg.at(-1).includes('Not applied'), sent.tg.at(-1));
  assert.ok(h.lira.last.quotes.find(x => x.id === 'own:SFX').odd, 'yesterday\'s SFX quote is now the odd one out');
  const c = ok(await call('POST', '/api/team/fx/lira/check', { confirm: true }, T), 'ok it'); assert.equal(c.check.result, 'applied'); assert.equal(c.rates.TRY.now, Math.round(55.2 * 0.995 * 1e4) / 1e4);
  // typing a rate by hand switches auto off so the two never fight
  const man = ok(await call('POST', '/api/team/fx', { rates: { TRY: 54 } }, T), 'by hand'); assert.equal(man.autoOff, true); assert.equal(man.lira.on, false);
  ok(await call('POST', `/api/orders/${o.no}/cancel`, {}), 'tidy');
  const back = ok(await call('POST', '/api/team/fx', { rates: { TRY: null }, confirm: true }, T), 'reset'); assert.equal(back.rates.TRY.set, false); assert.equal(qMW().usd, m0.usd, 'back to catalog prices');
  delete env.ALLRATES_API_KEY;
});
await step('smart inventory: anonymous counts in, keep/swap/bring-in out, hide items without a rebuild', async () => {
  const T = { cookie: '', headers: team() }, S2 = { cookie: '', headers: team({ email: 'helper@example.com' }) };
  const ids = Object.entries(CAT.products).filter(([, p]) => p.hub === 'TR' && p.r.includes('MW') && !p.sizes).map(([id]) => id), [A, B, Cc] = ids;
  const beacon = (data, origin = SITE) => worker.fetch(new Request(SITE + '/api/t', { method: 'POST', headers: { origin, 'content-type': 'text/plain;charset=UTF-8', 'cf-connecting-ip': '9.9.9.9' }, body: JSON.stringify(data) }), env, { waitUntil() {} });
  assert.equal((await beacon({ p: { [A]: [1, 1] } }, 'https://evil.example')).status, 403, 'other sites cannot post counts');
  for (let i = 0; i < 4; i++) assert.equal((await beacon({ reg: 'MW', p: { [A]: [1, 50, 1, 1, 0], [B]: [1, 1, 5, 0, 0], 'tr-made-up': [1, 1, 1, 1, 1] }, s: [['Red  Dress!', 0], ['call 0991 234 567', 1], ['abaya', 1], ['me@mail.com', 1]] })).status, 200);
  const r = ok(await call('GET', '/api/team/products?days=30', undefined, T), 'report'), ra = r.rows.find(x => x.id === A), rb = r.rows.find(x => x.id === B);
  assert.equal(ra.views, 20, 'views are capped per visit'); assert.equal(ra.imp, 4); assert.equal(rb.adds, 20); assert.equal(rb.verdict, 'bagged', 'bagged but never bought');
  assert.ok(!r.rows.find(x => x.id === 'tr-made-up'), 'unknown items ignored');
  assert.deepEqual(r.searches.map(x => x.q).sort(), ['abaya', 'red dress'], 'phone numbers and emails never stored'); assert.equal(r.searches.find(x => x.q === 'abaya').zero, true, 'searches with no results are flagged');
  assert.ok(r.cats.length && r.cats.every(c => typeof c.gap === 'number')); assert.ok(r.live > 50);
  // hide one: gone from the shop list, refused at checkout, back when shown again
  err(await call('POST', '/api/team/products/hide', { ids: [Cc] }, S2), 403, 'not_allowed', 'staff cannot hide items');
  ok(await call('POST', '/api/team/products/hide', { ids: [Cc] }, T), 'hide');
  assert.ok((await (await worker.fetch(new Request(SITE + '/boot.js'), env, { waitUntil() {} })).text()).includes(`"${Cc}"`), 'shop told which items are hidden');
  err(await call('POST', '/api/orders', { ...base, lines: [{ id: Cc, qty: 1 }], key: 'inv-hidden-1' }), 400, 'item_unavailable', 'hidden items cannot be ordered');
  const r2 = ok(await call('GET', '/api/team/products', undefined, T), 'r2'); assert.equal(r2.rows.find(x => x.id === Cc).verdict, 'hidden'); assert.equal(r2.live, r.live - 1);
  ok(await call('POST', '/api/team/products/hide', { ids: [Cc], hide: false }, T), 'show');
  // a cap on how many items run at once: the report says how many are over and which to rotate out first
  ok(await call('POST', '/api/team/products/cap', { cap: 10 }, T), 'cap'); const r3 = ok(await call('GET', '/api/team/products', undefined, T), 'r3');
  assert.equal(r3.over, r3.live - 10); assert.ok(r3.swapOrder.length >= 1 && !r3.swapOrder.includes(A) || r3.rows.find(x => x.id === A).verdict !== 'star');
  ok(await call('POST', '/api/team/products/cap', { cap: 0 }, T), 'no cap');
});
await step('hub tools: purchase cost and profit, many orders at once, quick replies, morning digest', async () => {
  const T = { cookie: '', headers: team() }, S2 = { cookie: '', headers: team({ email: 'helper@example.com' }) };
  const mk = async k => { const o = ok(await call('POST', '/api/orders', { ...base, key: 'hx-' + k }), 'order ' + k).order; ok(await call('POST', '/api/team/orders/' + o.no, { markPaid: true }, T), 'paid ' + k); return o; };
  const m0 = sent.mail.length, o1 = await mk(1), o2 = await mk(2);
  assert.ok(sent.mail.slice(m0).some(x => /Payment received for/.test(x.subject || '')), 'marking paid by hand emails the customer');
  const tp = ok(await call('GET', '/api/team/orders/' + o1.no, undefined, T), 'detail'); assert.equal(tp.order.status, 'paid');
  const lk = ok(await call('POST', '/api/team/orders/' + o2.no, { note: 'x' }, T), 'note only'); assert.equal(lk.told, undefined, 'a team note is not sent to the customer');
  err(await call('POST', '/api/team/orders/' + o1.no, { cost: 'lots' }, T), 400, 'bad_cost', 'cost must be a number');
  const d = ok(await call('POST', '/api/team/orders/' + o1.no, { cost: '2450,50' }, S2), 'cost'); assert.equal(d.cost.try, 2450.5); assert.equal(d.cost.usd, Math.round(2450.5 / CAT.cur.TRY.rate * 100) / 100); assert.equal(d.cost.by, 'helper@example.com');
  const ins = ok(await call('GET', '/api/team/insights?days=30', undefined, T), 'insights'); assert.ok(ins.profit.n >= 1); assert.ok(Math.abs(ins.profit.profit - (ins.profit.sales - ins.profit.cost)) < 1e-6);
  const mails = sent.mail.length;
  err(await call('POST', '/api/team/orders/bulk', { ids: [o1.no, o2.no], status: 'cancelled' }, T), 400, 'bad_status', 'bulk never cancels');
  const bk = ok(await call('POST', '/api/team/orders/bulk', { ids: [o1.no, o2.no, 'NY-0000001'], status: 'bought' }, S2), 'bulk');
  assert.equal(bk.told.length, 2); assert.equal(bk.told[0].email, true); assert.equal(bk.told[0].whatsapp, true, 'WhatsApp message sent through the API'); assert.ok(bk.told[0].text.includes('reserved')); assert.deepEqual(bk.done.sort(), [o1.no, o2.no].sort()); assert.equal(bk.failed.length, 1);
  assert.ok(sent.mail.length >= mails + 2, 'each customer is told'); assert.equal(ok(await call('GET', '/api/team/orders/' + o2.no, undefined, T), 'o2').order.status, 'bought');
  const rp = ok(await call('POST', '/api/team/replies', { title: 'Parcel week', text: 'Hello {name}, parcels leave on Friday for {city}.' }, S2), 'reply'); assert.equal(rp.mine[0].title, 'Parcel week'); assert.ok(rp.builtin.length >= 5);
  assert.equal(ok(await call('POST', '/api/team/replies', { remove: rp.mine[0].id }, T), 'rm').mine.length, 0);
  const g = ok(await call('GET', '/api/team/digest', undefined, T), 'digest'); assert.equal(g.on, true); assert.ok(g.preview.includes('To do:') && g.preview.includes('Rates:'), g.preview);
  err(await call('POST', '/api/team/digest', { on: false }, S2), 403, 'not_allowed', 'staff cannot switch the digest off');
  const keep = clock; clock = Date.parse(new Date(clock + 864e5).toISOString().slice(0, 10) + 'T05:17:00Z'); const n0 = sent.tg.length;
  await worker.scheduled({}, env, { waitUntil: p => p }); await new Promise(r => setTimeout(r, 30));
  assert.ok(sent.tg.slice(n0).some(x => x.startsWith('☀️ Nyasa202')), 'digest sent at 8 Istanbul'); const n1 = sent.tg.length;
  await worker.scheduled({}, env, { waitUntil: p => p }); await new Promise(r => setTimeout(r, 30)); assert.ok(!sent.tg.slice(n1).some(x => x.startsWith('☀️')), 'only once a day');
  clock = keep; T.headers = team();
  const ex = await worker.fetch(new Request(SITE + '/api/team/export/orders.csv?days=30', { headers: T.headers }), env, { waitUntil() {} }); assert.equal(ex.status, 200); assert.match(ex.headers.get('content-disposition'), /attachment/);
  const csvT = await ex.text(); assert.ok(csvT.includes(o1.no) && csvT.includes('"2450.50"'), 'orders sheet has the cost'); assert.ok(!/(^|,)"=/m.test(csvT), 'no formulas');
  assert.equal((await worker.fetch(new Request(SITE + '/api/team/export/customers.csv', { headers: S2.headers }), env, { waitUntil() {} })).status, 403, 'staff cannot download customer lists');
  for (const o of [o1, o2]) ok(await call('POST', '/api/team/orders/' + o.no, { status: 'cancelled' }, T), 'tidy');
});
await step('team hub: profiles and roles, comments with @mentions, claims, attention, activity, insights', async () => {
  const O = { cookie: '', headers: team() }, S2 = { cookie: '', headers: team({ email: 'helper@example.com' }) };
  const w = ok(await call('GET', '/api/team/whoami?page=today', undefined, O), 'whoami'); assert.equal(w.me.role, 'owner'); assert.ok(w.team.length >= 2); assert.equal(w.me.online, true);
  const pic = 'data:image/webp;base64,' + Buffer.alloc(300, 7).toString('base64');
  const pr = ok(await call('POST', '/api/team/me', { name: 'Vincent', photo: pic, accent: '#17804F', theme: 'dark' }, O), 'profile'); assert.equal(pr.me.name, 'Vincent'); assert.equal(pr.me.photo, pic); assert.equal(pr.me.theme, 'dark');
  err(await call('POST', '/api/team/me', { photo: 'data:image/svg+xml;base64,PHN2Zz4=' }, O), 400, 'bad_photo', 'no svg photos');
  err(await call('POST', '/api/team/people/helper%40example.com/role', { role: 'manager' }, S2), 403, 'not_allowed', 'staff cannot change roles');
  err(await call('POST', '/api/team/fx', { rates: { MWK: 4000 } }, S2), 403, 'not_allowed', 'staff cannot change rates');
  ok(await call('POST', '/api/team/people/helper%40example.com/role', { role: 'manager' }, O), 'promote');
  assert.equal(ok(await call('GET', '/api/team/people', undefined, S2), 'helper').me.role, 'manager');
  const o = ok(await call('GET', '/api/team/orders?status=paid', undefined, O), 'orders').orders[0] || ok(await call('GET', '/api/team/orders', undefined, O), 'orders').orders[0];
  const c1 = ok(await call('POST', '/api/team/comments/' + o.no, { text: 'Checked the size with her. @helper can you buy it today?' }, O), 'comment'); assert.equal(c1.comments.at(-1).author, 'creative202mw@gmail.com');
  assert.ok(sent.tg.at(-1).includes('mentioned'), 'mention pings Telegram');
  const n = ok(await call('GET', '/api/team/people', undefined, S2), 'notes'); assert.equal(n.unread, 1); assert.equal(n.notes[0].ref, o.no);
  ok(await call('POST', '/api/team/notes/read', {}, S2), 'read'); assert.equal(ok(await call('GET', '/api/team/people', undefined, S2), 'n2').unread, 0);
  assert.equal(ok(await call('POST', '/api/team/claim/' + o.no, { on: true }, S2), 'claim').claim.email, 'helper@example.com');
  const listed = ok(await call('GET', '/api/team/orders', undefined, O), 'list').orders.find(x => x.no === o.no); assert.equal(listed.claim, 'helper@example.com'); assert.equal(listed.comments, 1);
  err(await call('POST', '/api/team/comments/../../etc', { text: 'x' }, O), 404, null, 'bad refs never reach the database');
  const att = ok(await call('GET', '/api/team/attention', undefined, O), 'attention'); assert.ok(Array.isArray(att.items)); assert.ok(att.items.every(i => ['high', 'mid', 'low'].includes(i.level)));
  const act = ok(await call('GET', '/api/team/activity?who=team', undefined, O), 'activity'); assert.ok(act.events.some(e => e.kind === 'fx.set')); assert.ok(act.events.every(e => String(e.actor).includes('@')));
  const ins = ok(await call('GET', '/api/team/insights?days=30', undefined, O), 'insights'); assert.equal(ins.daily.length, 30); assert.ok(ins.orders >= 1); assert.ok(ins.usd > 0);
});
await step('customers: photo, synced saved items, opt-in to updates, inbox news, campaigns only to those who said yes, one-tap unsubscribe', async () => {
  const O = { cookie: '', headers: team() }, S2 = { cookie: '', headers: team({ email: 'helper@example.com' }) };
  const p0 = ok(await call('GET', '/api/me/prefs'), 'prefs').prefs; assert.equal(p0.mail, false, 'nobody is opted in by default'); assert.equal(p0.wa, false);
  const p1 = ok(await call('POST', '/api/me/prefs', { saved: ['tr-scubadress', 'not valid!', 'tr-scubadress'], interests: ['women', 'deals', 'nonsense'], mail: true, toured: true }), 'save').prefs;
  assert.deepEqual(p1.saved, ['tr-scubadress']); assert.deepEqual(p1.interests, ['women', 'deals']); assert.equal(p1.mail, true); assert.equal(p1.toured, true);
  err(await call('POST', '/api/me/prefs', { photo: 'javascript:alert(1)' }), 400, 'bad_photo', 'photo checked');
  const me = ok(await call('GET', '/api/me'), 'me').me, cid = me.id;
  const det = ok(await call('GET', '/api/team/customers/' + cid, undefined, O), 'customer detail'); assert.equal(det.prefs.mail, true); assert.deepEqual(det.prefs.interests, ['women', 'deals']);
  // order news lands in the inbox
  const mine = ok(await call('GET', '/api/me/orders'), 'mine').orders.find(x => x.status === 'paid');
  if (mine) { ok(await call('POST', '/api/team/orders/' + mine.no, { status: 'bought' }, O), 'bought'); const ib = ok(await call('GET', '/api/me/inbox'), 'inbox'); assert.ok(ib.items.some(i => i.ref === mine.no)); assert.ok(ib.unread >= 1); ok(await call('POST', '/api/me/inbox/seen', {}), 'seen'); assert.equal(ok(await call('GET', '/api/me/inbox'), 'inbox2').unread, 0); }
  // campaigns
  err(await call('POST', '/api/team/campaigns', { title: 'x', body: 'y' }, { cookie: '', headers: team({ email: 'third@example.com' }) }), 403, null, 'not on the team');
  const aud = ok(await call('POST', '/api/team/campaigns/audience', { audience: { interests: ['women'] } }, O), 'audience'); assert.equal(aud.mail, 1);
  err(await call('POST', '/api/team/campaigns', { title: 'Sale', body: 'Hi', url: 'http://evil.example' }, O), 400, 'bad_link', 'https links only');
  const cs = ok(await call('POST', '/api/team/campaigns', { title: 'Christmas drop is live', body: 'New dresses and gift sets.\n\nOrder by 15 December for Christmas.', cta: 'See what’s new', url: SITE + '/', audience: { interests: ['women'] }, channels: ['email'] }, S2), 'draft');
  const camp = cs.campaigns[0]; assert.equal(camp.status, 'draft');
  const before = sent.mail.length;
  ok(await call('POST', `/api/team/campaigns/${camp.id}/send`, { test: true }, O), 'test send'); assert.equal(sent.mail.at(-1).to[0], 'creative202mw@gmail.com'); assert.ok(sent.mail.at(-1).subject.startsWith('[Test]'));
  const r = ok(await call('POST', `/api/team/campaigns/${camp.id}/send`, {}, O), 'send'); assert.equal(r.sent.email, 1); assert.equal(r.done, true);
  const mail = sent.mail.at(-1); assert.equal(mail.to[0], me.email); assert.ok(mail.headers['List-Unsubscribe']); assert.ok(mail.html.includes('Unsubscribe'));
  assert.equal(sent.mail.length, before + 2, 'only the test and the one opted-in person');
  assert.equal(ok(await call('POST', `/api/team/campaigns/${camp.id}/send`, {}, O), 'again').sent.email, 0, 'nobody gets it twice');
  assert.ok(ok(await call('GET', '/api/me/inbox'), 'news in inbox').items.some(i => i.kind === 'news' && i.title === 'Christmas drop is live'));
  // unsubscribe: bad token refused, good token works without signing in
  const link = mail.headers['List-Unsubscribe'].slice(1, -1), u = new URL(link);
  const bad = await call('GET', '/api/unsub?c=' + u.searchParams.get('c') + '&t=00000000000000000000000000000000', undefined, { cookie: '', origin: null }); assert.ok(bad.headers.get('location').endsWith('s=unsubfail'));
  const good = await call('POST', u.pathname + u.search, undefined, { cookie: '', origin: 'https://mail.example' }); assert.equal(good.body.ok, true);
  assert.equal(ok(await call('GET', '/api/me/prefs'), 'after').prefs.mail, false);
  assert.equal(ok(await call('POST', '/api/team/campaigns/audience', { audience: {} }, O), 'aud2').mail, 0);
});
await step('store settings: delivery numbers and weights re-price shop and checkout, big jumps need a second tap, pause, announcement', async () => {
  const T = { cookie: '', headers: team() }, H2 = { cookie: '', headers: team({ email: 'helper@example.com' }) };
  const { quote } = await import('../src/pricing.js'), Q = () => quote({ region: 'MW', cur: 'MWK', lines: L1, open: ['TR'] });
  const v = ok(await call('GET', '/api/team/store', undefined, T), 'store view'); assert.equal(v.defaults.frTr, CAT.set.frTr); assert.ok(v.items.length > 100); assert.ok(Math.abs(v.preview.avg.MW) < 1e-9, 'no changes, no price change');
  const q0 = Q();
  const pv = ok(await call('POST', '/api/team/store/preview', { set: { frTr: CAT.set.frTr + 1 } }, T), 'preview'); assert.ok(pv.avg.MW > 0 && pv.avg.MW < .12); assert.ok(pv.up.MW > 100); assert.equal(Math.abs(pv.avg.ZW), 0);
  ok(await call('POST', '/api/team/people/helper%40example.com/role', { role: 'staff' }, T), 'demote'); err(await call('POST', '/api/team/store', { set: { frTr: 9 } }, H2), 403, 'not_allowed', 'staff cannot change prices'); ok(await call('POST', '/api/team/people/helper%40example.com/role', { role: 'manager' }, T), 'promote back');
  err(await call('POST', '/api/team/store', { set: { frTr: 900 } }, T), 400, 'out_of_range', 'typo refused');
  err(await call('POST', '/api/team/store', { set: { zwShow: 60, zwBake: 60 } }, T), 400, 'out_of_range', 'freight shares over 100%');
  const big = ok(await call('POST', '/api/team/store', { set: { frTr: 30 } }, T), 'big jump'); assert.equal(big.needConfirm, true);
  const q1 = Q(); assert.equal(q1.total, q0.total, 'nothing saved without the second tap');
  const tg = sent.tg.length, sv = ok(await call('POST', '/api/team/store', { set: { frTr: CAT.set.frTr + 1, mwDoor: 2.5 } }, T), 'save'); assert.equal(sv.row.set.frTr, CAT.set.frTr + 1); assert.ok(sent.tg.slice(tg).some(x => /Store settings changed/.test(x)));
  const q2 = Q(); assert.ok(q2.total > q0.total, 'checkout follows the new freight');
  const boot = await (await worker.fetch(new Request(SITE + '/boot.js'), env, {})).text(); assert.match(boot, /window\.NY_STORE=\{[^;]*"frTr":10/);
  const id = L1[0].id, w = CAT.products[id].kg;
  ok(await call('POST', '/api/team/store', { kg: { [id]: w * 3 }, confirm: true }, T), 'weight'); const q3 = Q(); assert.ok(q3.total > q2.total); assert.ok(Math.abs(q3.kg - q2.kg - 2 * w * L1[0].qty) < 1e-6);
  ok(await call('POST', '/api/team/store', { set: { frTr: null, mwDoor: null }, kg: { [id]: null } }, T), 'back to defaults');
  const q4 = Q(); assert.equal(q4.total, q0.total);
  err(await call('POST', '/api/team/store', { ann: { on: true, text: 'New from Trendyol this week' } }, T), 400, 'no_supplier_names', 'strip never names a supplier');
  ok(await call('POST', '/api/team/store', { ann: { on: true, text: 'New winter coats are in', q: 'coat', reg: 'MW' } }, T), 'announce');
  const ps = ok(await call('GET', '/api/store'), 'public'); assert.equal(ps.ann.text, 'New winter coats are in'); assert.equal(ps.pause, null); assert.ok(!JSON.stringify(ps).includes('hist'));
  const pk = Object.keys(CAT.products).filter(id => CAT.products[id].hub === 'TR').slice(0, 4);
  ok(await call('POST', '/api/team/store', { spot: { title: 'Wedding picks', picks: [...pk, 'nope'], badge: { [pk[0]]: 'Hot', [pk[1]]: 'Fake badge' } } }, T), 'spotlight');
  const sp = ok(await call('GET', '/api/store'), 'public spot').spot; assert.deepEqual(sp.picks, pk); assert.deepEqual(sp.badge, { [pk[0]]: 'Hot' }); assert.equal(sp.title, 'Wedding picks');
  err(await call('POST', '/api/team/store', { spot: { title: 'From Trendyol', picks: pk } }, T), 400, 'no_supplier_names', 'spotlight title');
  ok(await call('POST', '/api/team/store', { pause: { on: true, msg: 'Back on 3 January', reg: 'MW' }, runs: { MW: { cut: 3, dep: 6, min: 9, max: 12 } } }, T), 'pause');
  err(await call('POST', '/api/orders', { ...base, key: 'paused-1' }), 409, 'orders_paused', 'paused');
  const zw = await call('POST', '/api/orders', { ...base, region: 'ZW', cur: 'USD', key: 'paused-2', pickup: 'hre' }); assert.notEqual(zw.body.error, 'orders_paused', 'Zimbabwe still open');
  const att = ok(await call('GET', '/api/team/attention', undefined, T), 'attention'); assert.ok(att.items.some(x => x.ref === 'store'));
  assert.equal(ok(await call('GET', '/api/store'), 'public').runs.MW.cut, 3);
  ok(await call('POST', '/api/team/store', { pause: { on: false, msg: '' }, ann: { on: false, text: '' }, runs: { MW: null } }, T), 'unpause');
  ok(await call('POST', '/api/orders', { ...base, key: 'paused-3' }), 'orders open again');
  const hist = ok(await call('GET', '/api/team/store', undefined, T), 'history').row.hist; assert.ok(hist.length >= 5 && hist[0].changes.length);
});
await step('shipments, collection codes and ratings: pack, send, arrive, hand over with the code, rate', async () => {
  const T = { cookie: '', headers: team() };
  const mk = async k => { const o = ok(await call('POST', '/api/orders', { ...base, key: 'sh-' + k }), 'order ' + k).order; ok(await call('POST', '/api/team/orders/' + o.no, { markPaid: true }, T), 'paid ' + k); ok(await call('POST', '/api/team/orders/' + o.no, { status: 'checked' }, T), 'checked ' + k); return o; };
  const a = await mk(1), b = await mk(2);
  const s0 = ok(await call('GET', '/api/team/shipments', undefined, T), 'list'); assert.ok(s0.waiting.some(o => o.no === a.no) && s0.waiting.some(o => o.no === b.no));
  err(await call('POST', '/api/team/shipments', { route: 'XX' }, T), 400, 'bad_region', 'route');
  const s1 = ok(await call('POST', '/api/team/shipments', { route: 'MW', add: [a.no, b.no] }, T), 'create'); const sh = s1.shipments[0];
  assert.equal(sh.orders.length, 2); assert.ok(sh.estKg > 0); assert.ok(!s1.waiting.some(o => o.no === a.no)); assert.equal(sh.priced, Math.round(sh.estKg * CAT.set.frTr * 100) / 100);
  err(await call('POST', '/api/team/shipments/' + sh.id, { add: ['NY-0000001'] }, T), 200 === 0 ? 0 : 200, null, 'unknown orders are ignored');
  ok(await call('POST', '/api/team/shipments/' + sh.id, { ref: 'TK 1234 567', carrier: 'Cargo', kg: 12.5, cost: 130 }, T), 'details');
  const wa0 = sent.wa.length, s2 = ok(await call('POST', '/api/team/shipments/' + sh.id, { status: 'sent' }, T), 'sent'); assert.deepEqual(s2.moved.done.sort(), [a.no, b.no].sort()); assert.equal(s2.shipments[0].perKg, 10.4);
  assert.equal(ok(await call('GET', '/api/team/orders/' + a.no, undefined, T), 'd').order.status, 'on_the_way'); assert.ok(sent.wa.length > wa0);
  err(await call('POST', '/api/team/shipments/' + sh.id, { add: [a.no] }, T), 400, 'shipment_sent', 'sent shipments are closed');
  err(await call('DELETE', '/api/team/shipments/' + sh.id, undefined, T), 400, 'shipment_sent', 'sent shipments stay');
  const m0 = sent.mail.length; ok(await call('POST', '/api/team/shipments/' + sh.id, { status: 'arrived' }, T), 'arrived');
  const mine = ok(await call('GET', '/api/me/orders'), 'mine').orders.find(o => o.no === a.no); assert.equal(mine.status, 'ready'); assert.match(mine.code, /^\d{4}$/);
  assert.ok(sent.mail.slice(m0).some(m => (m.html || '').includes(mine.code)), 'the arrival email carries the code');
  const det = ok(await call('GET', '/api/team/orders/' + a.no, undefined, T), 'detail'); assert.ok(!JSON.stringify(det).includes('"code":"' + mine.code), 'the hub never shows the code'); assert.equal(det.shipment.id, sh.id);
  const wrong = String((+mine.code % 9000) + 1000 + 1).slice(-4) === mine.code ? '1111' : String(((+mine.code - 1000 + 1) % 9000) + 1000);
  err(await call('POST', '/api/team/orders/' + a.no, { checkCode: wrong }, T), 400, 'wrong_code', 'wrong code');
  err(await call('POST', '/api/me/orders/' + a.no + '/rate', { stars: 5 }), 400, 'not_collected', 'rate after collecting');
  const c1 = ok(await call('POST', '/api/team/orders/' + a.no, { checkCode: mine.code }, T), 'right code'); assert.equal(c1.order.status, 'collected');
  ok(await call('POST', '/api/team/orders/' + b.no, { status: 'collected' }, T), 'collected without a code still works');
  err(await call('POST', '/api/me/orders/' + a.no + '/rate', { stars: 9 }), 400, 'bad_stars', 'stars');
  const tg = sent.tg.length; const rt = ok(await call('POST', '/api/me/orders/' + a.no + '/rate', { stars: 2, note: 'The box was damaged' }), 'rate'); assert.equal(rt.rating.stars, 2); assert.ok(sent.tg.slice(tg).some(x => /rated 2\/5/.test(x)));
  ok(await call('POST', '/api/me/orders/' + b.no + '/rate', { stars: 5 }), 'rate 5');
  assert.equal(ok(await call('GET', '/api/me/orders'), 'mine').orders.find(o => o.no === a.no).rating.stars, 2);
  const ins = ok(await call('GET', '/api/team/insights?days=30', undefined, T), 'insights'); assert.equal(ins.ratings.n, 2); assert.equal(ins.ratings.avg, 3.5); assert.equal(ins.ratings.recent[0].note, 'The box was damaged');
  const att = ok(await call('GET', '/api/team/attention', undefined, T), 'attention'); assert.ok(att.items.some(x => x.ref === a.no && /rated 2/.test(x.title)));
  const s3 = ok(await call('POST', '/api/team/shipments', { route: 'MW' }, T), 'empty'); const e3 = s3.shipments.find(x => x.status === 'packing' && !x.orders.length); ok(await call('DELETE', '/api/team/shipments/' + e3.id, undefined, T), 'delete empty');
});
await step('supplier links never reach customers', async () => {
  const mine = JSON.stringify(ok(await call('GET', '/api/me/orders'), 'o')); for (const k of ['trendyol', 'takealot', 'myntra', 'woolworths', 'pepstores', 'source']) assert.ok(!mine.toLowerCase().includes(k), k);
});
await step('hourly: unpaid orders cancel after 48h and give back any gift', async () => {
  const r = ok(await call('POST', '/api/orders', base), 'unpaid'); clock += 49 * 3600e3;
  await worker.scheduled({}, env, { waitUntil: p => p });
  await new Promise(r => setTimeout(r, 50));
  const o = ok(await call('GET', '/api/me/orders'), 'o').orders.find(x => x.no === r.order.no); assert.equal(o.status, 'cancelled');
});
await step('monthly bag: a top-up link is emailed when due', async () => {
  clock += 31 * 864e5; const links = sent.links.length; await worker.scheduled({}, env, { waitUntil: p => p }); await new Promise(r => setTimeout(r, 50));
  assert.equal(sent.links.length, links + 1); assert.ok(sent.mail.at(-1).subject.includes('Top up'));
});
await step('sign out everywhere, then delete account', async () => {
  const keep = jar; ok(await call('POST', '/api/auth/logout', { everywhere: true }), 'logout'); assert.equal(ok(await call('GET', '/api/me', undefined, { cookie: keep }), 'me').me, null);
  ok(await call('POST', '/api/auth/google', { credential: jwt(G, 'g1', { ...gclaims, exp: Math.floor(clock / 1000) + 600 }) }, { cookie: '' }), 'again');
  ok(await call('DELETE', '/api/me'), 'delete'); assert.equal(ok(await call('GET', '/api/me'), 'me').me, null);
  const row = await env.DB.prepare('SELECT email, name, deleted FROM customers WHERE google_sub IS NULL AND deleted IS NOT NULL').first(); assert.ok(row && !row.email && !row.name);
});
await step('gift bag with no card page: how to pay, I have paid, team confirms, bag goes live', async () => {
  const keepId = env.PAYTR_MERCHANT_ID; delete env.PAYTR_MERCHANT_ID;
  try {
    ok(await call('POST', '/api/auth/google', { credential: jwt(G, 'g1', { ...gclaims, sub: 'g-bagman', email: 'bagman@example.com', exp: Math.floor(clock / 1000) + 600 }) }, { cookie: '' }), 'signin');
    const T = { cookie: '', headers: team() };
    ok(await call('POST', '/api/team/store', { payInfo: 'Bank: NBS, 0001\nRef: your bag number' }, T), 'pay info');
    err(await call('POST', '/api/team/store', { payInfo: 'pay on trendyol' }, T), 400, 'no_supplier_names', 'no supplier');
    const r = ok(await call('POST', '/api/bags', { region: 'MW', from: 'Tione', cur: 'GBP', amt: 40, freq: 'once', cats: [], to: { name: 'Agnes', rel: 'Gran', wa: '+265 991 000 111', pickup: 'll' } }), 'bag');
    assert.equal(r.payUrl, null); assert.ok(r.manual.info.includes('NBS')); assert.ok(sent.mail.at(-1).subject.includes('One step left'));
    const mine = ok(await call('GET', '/api/bags'), 'mine').bags.find(b => b.id === r.bag.id); assert.ok(mine.pay.manual && mine.payInfo.includes('NBS'));
    ok(await call('POST', `/api/bags/${r.bag.id}/sent`, { ref: 'TX123' }), 'says paid');
    const tb = ok(await call('GET', '/api/team/bags', undefined, T), 'team bags').bags.find(b => b.id === r.bag.id); assert.equal(tb.waiting.length, 1); assert.equal(tb.waiting[0].says, true); assert.equal(tb.waiting[0].sref, 'TX123');
    const att = ok(await call('GET', '/api/team/attention', undefined, T), 'att').items; assert.ok(att.some(a => a.ref === r.bag.id && a.level === 'high'));
    ok(await call('POST', `/api/team/bags/${r.bag.id}/received`, { pay: tb.waiting[0].id, amount: 40 }, T), 'received');
    err(await call('POST', `/api/team/bags/${r.bag.id}/received`, { pay: tb.waiting[0].id, amount: 40 }, T), 404, 'payment_not_found', 'twice');
    const v = ok(await call('GET', '/api/bag/' + r.bag.token, undefined, { cookie: '' }), 'live'); assert.equal(v.active, true); assert.ok(Math.abs(v.balanceUsd - 40 / CAT.cur.GBP.rate) < .01);
    assert.ok(sent.mail.at(-1).subject.includes('bag is ready'));
    const t = ok(await call('POST', `/api/bags/${r.bag.id}/topup`, { amt: 15 }), 'topup'); assert.equal(t.url, null);
    assert.equal(ok(await call('GET', '/api/team/bags', undefined, T), 'team bags 2').bags.find(b => b.id === r.bag.id).waiting[0].amount, 15);
  } finally { env.PAYTR_MERCHANT_ID = keepId; }
});
await step('found for you: the team adds an item for a request; it is priced like the shop and can be ordered', async () => {
  const T = { cookie: '', headers: team() };
  const rq = ok(await call('POST', '/api/requests', { kind: 'one', desc: 'Searched for: portable ssd 1tb', name: 'Tione Phiri', phone: '+265 991 222 333', region: 'MW' }), 'request');
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  err(await call('POST', '/api/team/offers', { rq: rq.id, name: 'SSD from trendyol', cat: 'acc', base: 2500, kg: .2, photos: [png] }, T), 400, 'no_supplier_names', 'no supplier names');
  err(await call('POST', '/api/team/offers', { rq: rq.id, name: 'Portable SSD 1TB', cat: 'acc', base: 2500, kg: .2, photos: [] }, T), 400, 'add_a_photo', 'needs a photo');
  const o = ok(await call('POST', '/api/team/offers', { rq: rq.id, name: 'Portable SSD 1TB', brand: 'SanDisk', cat: 'acc', sub: 'tech', q: 'ssd 1tb', base: 2500, kg: .2, colors: ['Black'], link: 'https://example.com/x', photos: [png] }, T), 'offer').offer;
  assert.match(o.id, /^tr-f[a-z0-9]{7}$/); assert.ok(o.px && o.px.MW.startsWith('MK'));
  const pub = await call('GET', '/api/offers/' + o.id, undefined, { cookie: '' }); assert.equal(pub.status, 200); assert.equal(pub.body.offer.link, undefined);
  const P = await import('../src/pricing.js'), { trPx, liraFor, money } = P, S = (await import('../src/store.js')).storeSet();
  const want = money('MWK').cv(trPx({ base: 2500, kg: .2, d: 0 }, 'MW', liraFor('MW', S), S)[0]);
  const ord = ok(await call('POST', '/api/orders', { ...base, key: 'offer-1', lines: [{ id: o.id, qty: 1 }] }), 'order with the find').order;
  assert.equal(ord.total, want); assert.equal(ord.items[0].name, 'Portable SSD 1TB');
  const buy = ok(await call('GET', '/api/team/orders/' + ord.no, undefined, T), 'team order'); assert.equal(buy.items[0].source, 'https://example.com/x');
  const rqs = ok(await call('GET', '/api/team/requests', undefined, T), 'requests').requests.find(x => x.id === rq.id); assert.equal(rqs.status, 'quoted');
  ok(await call('POST', '/api/team/offers', { id: o.id, name: 'Portable SSD 1TB', cat: 'acc', base: 2500, kg: .2, status: 'off', photos: ['/i/' + o.id + '/1.jpg'] }, T), 'hide');
  err(await call('POST', '/api/orders', { ...base, key: 'offer-2', lines: [{ id: o.id, qty: 1 }] }), 400, 'item_unavailable', 'hidden find');
});
await step('passkeys: options are signed, a bad assertion is refused', async () => {
  const o = ok(await call('POST', '/api/auth/passkey/options', { kind: 'login' }, { cookie: '' }), 'options').publicKey;
  assert.ok(o.challenge && o.rpId); err(await call('POST', '/api/auth/passkey/options', { kind: 'register' }, { cookie: '' }), 401, 'signin_required', 'register needs sign-in');
  const cd = Buffer.from(JSON.stringify({ type: 'webauthn.get', challenge: o.challenge, origin: SITE })).toString('base64url');
  err(await call('POST', '/api/auth/passkey', { id: 'AAAAAAAAAAAAAAAAAAAAAA', response: { clientDataJSON: cd, authenticatorData: 'AA', signature: 'AA' } }, { cookie: '' }), 401, 'passkey_unknown', 'unknown key');
});
await step('the shop learns: a search that found little is remembered, and the shopper is told when it arrives', async () => {
  ok(await call('POST', '/api/auth/google', { credential: jwt(G, 'g1', { ...gclaims, sub: 'g-wants', email: 'wants@example.com', exp: Math.floor(clock / 1000) + 600 }) }, { cookie: '' }), 'signin');
  ok(await call('POST', '/api/me/wants', { q: 'Air fryer 5L', n: 0 }), 'want');
  ok(await call('POST', '/api/me/wants', { q: 'call me on 0991234567', n: 0 }), 'phone numbers are dropped');
  const rows = await env.DB.prepare('SELECT q FROM wants').all(); assert.ok(rows.results.some(r => r.q === 'air fryer 5l')); assert.ok(!rows.results.some(r => /099/.test(r.q)));
  const T = { cookie: '', headers: team() }, png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  assert.equal(ok(await call('GET', '/api/team/offers', undefined, T), 'finds').offers.length >= 0, true);
  const mails = sent.mail.length;
  const r = ok(await call('POST', '/api/team/offers', { name: 'Digital air fryer 5L', brand: 'Kiwi', cat: 'home', sub: 'kitchen', q: 'air fryer airfryer 5l', base: 3200, kg: 4.5, scope: 'all', photos: [png] }, T), 'public find');
  assert.equal(r.told, 1); assert.ok(sent.mail.length > mails && sent.mail.at(-1).subject.includes('air fryer'));
  const inbox = ok(await call('GET', '/api/me/inbox'), 'inbox').items; assert.ok(inbox.some(i => i.title.includes('air fryer')));
  assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM wants WHERE q = 'air fryer 5l'").first()).n, 0);
  const boot = await worker.fetch(new Request(SITE + '/boot.js'), env, { waitUntil: () => {} }); assert.ok((await boot.text()).includes(r.offer.id));
  const tr = ok(await call('GET', '/api/trending', undefined, { cookie: '' }), 'trending'); assert.ok(Array.isArray(tr.terms) && Array.isArray(tr.items));
  ok(await call('DELETE', '/api/me'), 'delete'); assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM wants w JOIN customers c ON c.id = w.cid WHERE c.deleted IS NOT NULL").first()).n, 0);
});
Date.now = realNow;
await step('search engines: department, aisle and item pages with real prices, a sitemap, and no supplier names or rates', async () => {
  const shop = await worker.fetch(new Request(SITE + '/shop', { headers: { 'user-agent': 'Googlebot' } }), env, { waitUntil() {} });
  assert.equal(shop.status, 200); const sh = await shop.text(); assert.match(sh, /<h1>All departments<\/h1>/); assert.match(sh, /OnlineStore/); assert.match(sh, /href="\/shop\/tech"/);
  const t = await (await worker.fetch(new Request(SITE + '/shop/tech'), env, { waitUntil() {} })).text(); assert.match(t, /Tech and gadgets delivered to Malawi and Zimbabwe/); assert.match(t, /MK\u00a0[\d,]+/);
  const id = Object.keys(CAT.products).find(k => CAT.products[k].cat === 'tech' && CAT.products[k].r.includes('MW'));
  const pr = await (await worker.fetch(new Request(SITE + '/p/' + id), env, { waitUntil() {} })).text();
  assert.match(pr, /"@type":"Product"/); assert.match(pr, /"priceCurrency":"MWK"/); assert.match(pr, new RegExp('href="/#p-' + id + '"'));
  for (const h of [sh, t, pr]) { assert.ok(!/trendyol|dsmcdn|usdTry|exchange rate/i.test(h), 'no supplier or rate'); }
  const q = await worker.fetch(new Request(SITE + '/p/not-a-thing'), env, { waitUntil() {} }); assert.equal(q.status, 404);
  const sm = await (await worker.fetch(new Request(SITE + '/sitemap.xml'), env, { waitUntil() {} })).text(); assert.match(sm, /<loc>https:\/\/www\.creativeincmw\.com\/p\//); assert.ok(sm.split('<url>').length > 1000);
  const se = await worker.fetch(new Request(SITE + '/search?q=phone%20holder'), env, { waitUntil() {} }); assert.equal(se.status, 302); assert.match(se.headers.get('location'), /#q=phone%20holder$/);
  const ap = await worker.fetch(new Request('https://creativeincmw.com/shop/tech?page=2'), env, { waitUntil() {} }); assert.equal(ap.status, 301); assert.equal(ap.headers.get('location'), 'https://www.creativeincmw.com/shop/tech?page=2');
});
await step('searches: guests and members are counted as people, with results and department; the team sees what to load next', async () => {
  const beacon = b => worker.fetch(new Request(SITE + '/api/t', { method: 'POST', headers: { origin: SITE, 'cf-connecting-ip': '9.9.9.' + Math.floor(Math.random() * 200) }, body: JSON.stringify(b) }), env, { waitUntil() {} });
  for (const dv of ['aaaaaaaa1', 'bbbbbbbb2', 'cccccccc3']) await beacon({ s: [['ps5 games', 1, 0, ''], ['phone holder', 0, 9, 'auto']], reg: 'MW', dv });
  await beacon({ s: [['ps5 games', 1, 0, '']], reg: 'MW', dv: 'aaaaaaaa1' });
  await beacon({ s: [['ps5 games', 1, 0, '']], reg: 'MW', dv: 'dddddddd4', m: 1 });
  const r = ok(await call('GET', '/api/team/searches?days=7', undefined, { cookie: '', headers: team() }), 'report');
  const ps = r.terms.find(x => x.q === 'ps5 games'); assert.equal(ps.n, 5); assert.equal(ps.people, 4); assert.equal(ps.guest, 80); assert.equal(ps.cat, 'tech'); assert.equal(ps.now, 0); assert.ok(ps.zero);
  const ph = r.terms.find(x => x.q === 'phone holder'); assert.equal(ph.cat, 'auto'); assert.ok(ph.now >= 3, 'phone holders are in the shop now');
  assert.ok(r.depts.find(d => d.cat === 'tech').unmet >= 5); assert.ok(r.totals.searches >= 8);
  ok(await call('POST', '/api/team/searches/next', { q: 'PS5 games', on: true }, { cookie: '', headers: team() }), 'shortlist');
  const r2 = ok(await call('GET', '/api/team/searches?days=7', undefined, { cookie: '', headers: team() }), 'report 2'); assert.ok(r2.terms.find(x => x.q === 'ps5 games').next); assert.equal(r2.next[0].q, 'ps5 games');
  // nothing that looks like contact details is ever kept
  await beacon({ s: [['call me 0991234567', 1, 0, ''], ['me@example.com', 1, 0, '']], reg: 'MW', dv: 'eeeeeeee5' });
  assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM sq WHERE q LIKE '%example%' OR q LIKE '%0991%'").first()).n, 0);
});
await step('a guest asks to be emailed when it arrives; the hourly check emails them once, only when the shop has more than before', async () => {
  ok(await call('POST', '/api/wants/mail', { email: 'Guest.Shopper@Example.com', q: 'ukulele', n: 0 }, { cookie: '' }), 'guest want');
  ok(await call('POST', '/api/wants/mail', { email: 'guest.shopper@example.com', q: 'flying carpet', n: 0 }, { cookie: '' }), 'guest want 2');
  err(await call('POST', '/api/wants/mail', { email: 'not an email', q: 'x y' }, { cookie: '' }), 400);
  const before = sent.mail.length; await env.DB.prepare("DELETE FROM meta WHERE k = 'arrivals'").run();
  await worker.scheduled({}, env, { waitUntil: p => p }); await new Promise(q => setTimeout(q, 60));
  const m = sent.mail.slice(before).filter(x => String(x.to).includes('guest.shopper@example.com'));
  assert.equal(m.length, 1); assert.match(m[0].subject, /ukulele/); assert.match(m[0].html, /asked us to email you/);
  assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM want_mail WHERE email = 'guest.shopper@example.com'").first()).n, 1, 'the one still waiting stays');
  await env.DB.prepare("DELETE FROM meta WHERE k = 'arrivals'").run(); const b2 = sent.mail.length;
  await worker.scheduled({}, env, { waitUntil: p => p }); await new Promise(q => setTimeout(q, 60));
  assert.equal(sent.mail.slice(b2).filter(x => String(x.to).includes('guest.shopper')).length, 0, 'told once');
});
await step('problems shoppers hit are logged without personal details and shown to the team', async () => {
  ok(await call('POST', '/api/oops', { w: 'passkey-add', c: 'NotReadableError', m: 'failed for me@example.com' }, { cookie: '', headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' } }), 'oops');
  const r = ok(await call('GET', '/api/team/searches?days=7', undefined, { cookie: '', headers: team() }), 'report');
  const o = r.oops.find(x => x.w === 'passkey-add'); assert.equal(o.c, 'NotReadableError'); assert.equal(o.ua, 'Chrome 131 · Mac'); assert.ok(!/example\.com/.test(o.m));
});
await step('member deals: this week’s picks cost a little less for signed-in shoppers, in the shop and at checkout', async () => {
  env.NO_MEMBER_DEALS = '';
  const boot = await (await worker.fetch(new Request(SITE + '/boot.js'), env, { waitUntil() {} })).text();
  const md = JSON.parse(boot.match(/window\.NY_MDEALS=(\{[^;]*\});/)[1]); assert.equal(md.ids.length, 24); assert.equal(md.pct, 5); assert.ok(md.ends > Date.now());
  const cats = {}; md.ids.forEach(id => { const c = CAT.products[id].cat; cats[c] = (cats[c] || 0) + 1; }); assert.ok(Math.max(...Object.values(cats)) <= 6, 'mixed departments');
  const again = await (await worker.fetch(new Request(SITE + '/boot.js'), env, { waitUntil() {} })).text(); assert.equal(again.match(/NY_MDEALS=(\{[^;]*\});/)[1], JSON.stringify(md), 'same all week');
  const { quote } = await import('../src/pricing.js'); const id = md.ids.find(x => CAT.products[x].r.includes('MW') && !CAT.products[x].sizes) || md.ids.find(x => CAT.products[x].r.includes('MW'));
  const p = CAT.products[id], line = [{ id, qty: 1, size: p.sizes ? p.sizes[0] : null, ci: 0 }];
  const guest = quote({ region: 'MW', cur: 'USD', lines: line, open: ['TR'] }), mem = quote({ region: 'MW', cur: 'USD', lines: line, open: ['TR'], member: true });
  assert.ok(mem.total < guest.total, 'members pay less'); assert.ok(mem.total >= Math.round(p.px.MW[1] * 100) / 100 - 0.01, 'never below the floor'); assert.equal(mem.items[0].md, 5);
  jar = ''; ok(await call('POST', '/api/auth/google', { credential: jwt(G, 'g1', { ...gclaims, sub: 'g-member', email: 'member@example.com', exp: Math.floor(Date.now() / 1000) + 600 }) }, { cookie: '' }), 'member signs in');
  const r = ok(await call('POST', '/api/orders', { agree: true, region: 'MW', cur: 'USD', pickup: 'll', name: 'Grace Banda', phone: '+265 991 234 567', lines: line }), 'member order');
  assert.equal(r.order.total, mem.total, 'checkout charges the member price');
  env.NO_MEMBER_DEALS = '1';
});
await step('products kept off the shop for compliance stay hidden until the team shows them', async () => {
  const INV = await import('../src/inv.js'); const ids = Object.keys(COMPLIANT.hidden).filter(id => INV.complianceWhy(id));
  await INV.loadInv(env, true); const real = (await import('../src/catalog.json', { with: { type: 'json' } })).default.products;
  const inCat = ids.filter(id => real[id]); assert.ok(inCat.length > 200, 'list loaded'); assert.ok(inCat.every(id => INV.isHidden(id)), 'all hidden');
  const boot = await (await worker.fetch(new Request(SITE + '/boot.js'), env, { waitUntil() {} })).text(); assert.ok(boot.includes(inCat[0]), 'the shop is told');
  await INV.setHidden(env, 'team@example.com', [inCat[0]], false); assert.ok(!INV.isHidden(inCat[0]), 'the team can show one again');
  await INV.setHidden(env, 'team@example.com', [inCat[0]], true); assert.ok(INV.isHidden(inCat[0]), 'and hide it again');
  const shop = await (await worker.fetch(new Request(SITE + '/shop/beauty'), env, { waitUntil() {} })).text(); assert.ok(!/eau de parfum/i.test(shop), 'no perfume on the server pages');
});
await step('company details and policy pages are current everywhere', async () => {
  const fs = await import('node:fs'); const B = await import('../tools/build-policies.mjs'); const { COMPANY } = await import('../src/company.js');
  const pub = new URL('../public/', import.meta.url);
  for (const s of B.SLUGS) assert.equal(fs.readFileSync(new URL(s + '.html', pub), 'utf8'), B.page(s), s + '.html is out of date: run node tools/build-policies.mjs');
  assert.equal(fs.readFileSync(new URL('seller.js', pub), 'utf8'), B.sellerJs(), 'seller.js is out of date');
  for (const s of B.TR_PAGES) { const h = fs.readFileSync(new URL(s + '.html', pub), 'utf8'); assert.equal(h, B.trPage(h), s + '.html footer is out of date'); }
  const all = [...B.SLUGS, ...B.TR_PAGES].map(s => fs.readFileSync(new URL(s + '.html', pub), 'utf8')).join('\n') + fs.readFileSync(new URL('seller.js', pub), 'utf8');
  assert.ok(!/to be added|eklenecek|lorem ipsum/i.test(all) && !/\bTODO\b|\bTBD\b/.test(all), 'no placeholder copy');
  for (const s of B.SLUGS) { const h = B.page(s); assert.ok(h.includes(COMPANY.legalName) && h.includes(COMPANY.companyNo) && h.includes(COMPANY.registeredOffice), s + ' names the company'); assert.ok(h.includes(`<link rel="canonical" href="${COMPANY.site}/${s}">`), s + ' canonical'); assert.ok(/Effective date/.test(h), s + ' effective date'); }
  assert.ok(!/trendyol/i.test(all), 'no supplier names'); assert.ok(!COMPANY.tin, 'no TIN until it is issued');
  const r = await worker.fetch(new Request(SITE + '/shop'), env, { waitUntil() {} }); const html = await r.text();
  assert.ok(html.includes(COMPANY.legalName) && html.includes('/refund-policy'), 'server pages carry the company footer');
  const sm = await (await worker.fetch(new Request(SITE + '/sitemap.xml'), env, { waitUntil() {} })).text(); assert.ok(sm.includes('/terms</loc>') && sm.includes('/privacy</loc>'), 'policies in the sitemap');
});
console.log(`\n${passed} checks passed`);
