// Local test server: the real worker + a SQLite stand-in for D1 + a fake PayTR checkout page.
// Run: node --import ./test/register.mjs tools/dev.mjs   then open http://localhost:8787
// Email codes are printed here (and at /dev/mail) instead of being emailed.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createHmac, generateKeyPairSync, createSign } from 'node:crypto';
import { extname, join, normalize } from 'node:path';
import { D1 } from '../test/d1.mjs';
const worker = (await import('../src/worker.js')).default;

const PORT = +process.env.PORT || 8787, SITE = `http://localhost:${PORT}`;
const PUB = new URL('../public/', import.meta.url).pathname;
const KEY = 'devkey', SALT = 'devsalt';
const env = { DB: new D1(), SITE_URL: SITE, SESSION_SECRET: 'dev-session-secret-0123456789abcdef', PAYTR_MERCHANT_ID: '000000', PAYTR_MERCHANT_KEY: KEY, PAYTR_MERCHANT_SALT: SALT, RESEND_API_KEY: 'dev', MAIL_FROM: 'Nyasa202 <orders@example.com>', TELEGRAM_BOT_TOKEN: 'dev', TELEGRAM_CHAT_ID: '1', DEV_SHOW_CODES: '1', TEAM_DEV_EMAIL: 'team@example.com', PAYCHANGU_SECRET_KEY: 'sec-test-dev', PAYCHANGU_WEBHOOK_SECRET: 'whsec-dev', APPLE_SERVICES_ID: 'dev.apple.signin' };
if (process.env.NO_PAYCHANGU) { delete env.PAYCHANGU_SECRET_KEY; }
if (process.env.NO_PAYTR) { delete env.PAYTR_MERCHANT_ID; }
if (process.env.NO_ACCOUNTS) { delete env.RESEND_API_KEY; delete env.GOOGLE_CLIENT_ID; }
// Cloudflare Access stand-in: every /api/team request gets a signed Access token for TEAM_EMAILS
const AX = generateKeyPairSync('rsa', { modulusLength: 2048 }), AXJWK = { ...AX.publicKey.export({ format: 'jwk' }), kid: 'dev1', alg: 'RS256' };
Object.assign(env, { ALLRATES_API_KEY: process.env.ALLRATES_API_KEY || 'art_dev', ACCESS_TEAM_DOMAIN: 'dev-team.local', ACCESS_AUD: 'devaud', TEAM_EMAILS: process.env.TEAM_EMAIL || 'team@example.com, ama@example.com, kondwani@example.com' });
const b64u = x => Buffer.from(x).toString('base64url');
// x-dev-as: <email> lets a second browser act as another teammate
function accessJwt(as) { const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'dev1' })), p = b64u(JSON.stringify({ aud: ['devaud'], iss: 'https://dev-team.local', email: as || env.TEAM_EMAILS.split(/[,\s]+/)[0], exp: Math.floor(Date.now() / 1000) + 600 })); return h + '.' + p + '.' + b64u(createSign('RSA-SHA256').update(h + '.' + p).sign(AX.privateKey)); }
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.txt': 'text/plain', '.woff2': 'font/woff2' };
env.ASSETS = { async fetch(req) {
  let p = decodeURIComponent(new URL(req.url).pathname); if (p.endsWith('/')) p += 'index.html';
  if (!extname(p)) p += '.html'; // like Cloudflare: /terms serves terms.html
  const f = normalize(join(PUB, p)); if (!f.startsWith(PUB) || /\/_headers$/.test(f)) return new Response('Not found', { status: 404 });
  try { return new Response(await readFile(f), { headers: { 'content-type': TYPES[extname(f)] || 'application/octet-stream' } }); } catch (e) { return new Response('Not found', { status: 404 }); }
} };

// the same security headers Cloudflare adds from public/_headers (only the "/*" block)
const HDR = {}; try { const t = (await readFile(PUB + '_headers', 'utf8')).split(/\n(?=\/)/)[0]; for (const l of t.split('\n').slice(1)) { const i = l.indexOf(':'); if (i > 0) HDR[l.slice(0, i).trim()] = l.slice(i + 1).trim(); } delete HDR['Strict-Transport-Security']; HDR['Content-Security-Policy'] = (HDR['Content-Security-Policy'] || '').replace('; upgrade-insecure-requests', ''); } catch (e) {}
const links = new Map(), mail = [], tg = [], pcs = new Map();
const realFetch = globalThis.fetch;
globalThis.fetch = async (u, o = {}) => {
  u = String(u);
  if (u.includes('paytr.com/odeme/api/link/create')) {
    const f = Object.fromEntries(new URLSearchParams(o.body.toString()));
    const tok = createHmac('sha256', KEY).update(f.name + f.price + f.currency + f.max_installment + f.link_type + f.lang + f.min_count + SALT).digest('base64');
    if (tok !== f.paytr_token) return Response.json({ status: 'failed', reason: 'bad token' });
    const id = 'L' + (links.size + 1); links.set(id, f); console.log(`[paytr] link ${id} ${f.currency} ${(f.price / 100).toFixed(2)} · ${f.name}`);
    return Response.json({ status: 'success', id, link: `${SITE}/dev/paytr/${id}` });
  }
  // fake rate sources (the dev box has no internet): a gently wobbling lira, and bank boards when ALLRATES_API_KEY is set
  const wob = k => 49.8 + Math.sin(Date.now() / 6e5 + k) * 0.25;
  if (u === 'https://www.tcmb.gov.tr/kurlar/today.xml') return new Response(`<Tarih_Date><Currency Kod="USD"><ForexBuying>${wob(1).toFixed(4)}</ForexBuying></Currency></Tarih_Date>`);
  if (u === 'https://finans.truncgil.com/v4/today.json') return Response.json({ USD: { Buying: wob(2).toFixed(4).replace('.', ','), Selling: '52,10' } });
  if (u.startsWith('https://allratestoday.com/api/v1/bank-rates/tr')) return Response.json({ banks: [['ziraat', -.3], ['isbank', -.5], ['akbank', -.4], ['yapikredi', -.6], ['halkbank', -.35], ['denizbank', -.7], ['qnbtr', -.45], ['enpara', -.1], ['teb', -1.1], ['kuveytturk', -.55], ['fibabanka', -.2]].map(([bank, d]) => ({ bank, rates: [{ ccy: 'USD', buy: +(wob(3) + d).toFixed(4) }] })) });
  // fake PayChangu: hosted checkout + verify
  if (u === 'https://api.paychangu.com/payment') {
    if (o.headers.authorization !== 'Bearer sec-test-dev') return Response.json({ status: 'failed', message: 'Unauthorized' }, { status: 401 });
    const b = JSON.parse(o.body); pcs.set(b.tx_ref, { ...b, status: 'pending' }); console.log(`[paychangu] ${b.tx_ref} MWK ${b.amount} · ${b.customization.description}`);
    return Response.json({ status: 'success', message: 'Hosted payment session generated successfully.', data: { event: 'checkout.session:created', checkout_url: `${SITE}/dev/paychangu/${b.tx_ref}`, data: { tx_ref: b.tx_ref, currency: 'MWK', amount: b.amount, mode: 'test', status: 'pending' } } });
  }
  if (u.startsWith('https://api.paychangu.com/verify-payment/')) {
    const t = pcs.get(decodeURIComponent(u.split('/').pop())); if (!t) return Response.json({ status: 'failed', message: 'Not found' }, { status: 404 });
    return Response.json({ status: 'success', message: 'Payment details retrieved successfully.', data: { status: t.status, tx_ref: t.tx_ref, amount: t.paidAmount != null ? t.paidAmount : t.amount, currency: 'MWK', mode: 'test', reference: 'R' + t.tx_ref.slice(2, 10) } });
  }
  if (u.includes('dev-team.local/cdn-cgi/access/certs')) return Response.json({ keys: [AXJWK] });
  if (u.includes('api.resend.com')) { const m = JSON.parse(o.body); mail.unshift({ at: new Date().toISOString(), to: m.to, subject: m.subject, text: m.text }); console.log(`[mail] to ${m.to}: ${m.subject}\n${(m.text || '').split('\n').slice(0, 3).join('\n')}`); return Response.json({ id: 'm' }); }
  if (u.includes('api.telegram.org')) { const t = JSON.parse(o.body).text; tg.unshift(t); console.log('[telegram]', t.split('\n')[0]); return Response.json({ ok: true }); }
  return realFetch(u, o);
};

// fake PayChangu checkout: "Pay" marks it paid and redirects to callback_url (like the real one); "Pay but no redirect" only sends the webhook
async function pcPage(tx, req) {
  const t = pcs.get(tx); if (!t) return new Response('No such checkout', { status: 404 });
  if (req.method === 'POST') {
    const f = new URLSearchParams(await req.text()); t.status = f.get('a') === 'fail' ? 'failed' : 'success';
    if (f.get('a') === 'hook') {
      const raw = JSON.stringify({ event_type: 'api.charge.payment', tx_ref: tx, status: 'success', amount: t.amount, currency: 'MWK', mode: 'test' });
      const r = await worker.fetch(new Request(SITE + '/api/paychangu/webhook', { method: 'POST', headers: { 'content-type': 'application/json', signature: createHmac('sha256', 'whsec-dev').update(raw).digest('hex') }, body: raw }), env, { waitUntil() {} });
      return new Response(`<!doctype html><body style="font:16px system-ui;padding:40px">Webhook sent: ${r.status}</body>`, { headers: { 'content-type': 'text/html' } });
    }
    return new Response(null, { status: 302, headers: { location: t.status === 'success' ? `${t.callback_url}?tx_ref=${tx}&status=success` : t.return_url + '&status=failed' } });
  }
  return new Response(`<!doctype html><meta name=viewport content="width=device-width"><title>PayChangu (test)</title><body style="font:16px system-ui;display:grid;place-items:center;min-height:90vh;background:#f2f7f4"><form method=post style="background:#fff;padding:32px;border-radius:20px;box-shadow:0 10px 30px #0001;min-width:300px"><p style="color:#e33;font-weight:700;margin:0 0 8px">TEST · fake PayChangu page</p><h2 style="margin:0 0 4px">${String(t.customization.description).replace(/</g, '&lt;')}</h2><p style="font-size:28px;margin:8px 0 20px"><b>MWK ${Number(t.amount).toLocaleString()}</b></p><p>Airtel Money · TNM Mpamba</p><button name=a value=pay style="width:100%;padding:14px;border:0;border-radius:12px;background:#0a7c3e;color:#fff;font-size:16px;font-weight:700">Pay (test)</button><button name=a value=hook style="width:100%;margin-top:8px;padding:10px;border:1px solid #ccc;border-radius:12px;background:#fff">Pay, webhook only</button><button name=a value=fail style="width:100%;margin-top:8px;padding:10px;border:1px solid #ccc;border-radius:12px;background:#fff">Cancel</button></form>`, { headers: { 'content-type': 'text/html' } });
}
async function payPage(id, req) {
  const f = links.get(id); if (!f) return new Response('No such link', { status: 404 });
  if (req.method === 'POST') {
    const post = { callback_id: f.callback_id, merchant_oid: 'DEV' + Date.now(), status: 'success', total_amount: f.price, payment_amount: f.price, payment_type: 'card', currency: f.currency, merchant_id: '000000', test_mode: '1' };
    post.hash = createHmac('sha256', KEY).update(post.callback_id + post.merchant_oid + SALT + post.status + post.total_amount).digest('base64');
    const r = await worker.fetch(new Request(SITE + '/api/paytr/callback', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(post).toString() }), env, { waitUntil() {} });
    f.paid = (await r.text()) === 'OK';
    return new Response(`<!doctype html><meta name=viewport content="width=device-width"><body style="font:16px system-ui;display:grid;place-items:center;min-height:90vh;background:#f4f6fb"><div style="background:#fff;padding:32px;border-radius:20px;text-align:center;box-shadow:0 10px 30px #0001"><h2>${f.paid ? '✅ Payment successful' : '❌ Callback failed'}</h2><p>Test PayTR page. You can close this tab.</p></div>`, { headers: { 'content-type': 'text/html' } });
  }
  return new Response(`<!doctype html><meta name=viewport content="width=device-width"><title>PayTR (test)</title><body style="font:16px system-ui;display:grid;place-items:center;min-height:90vh;background:#f4f6fb"><form method=post style="background:#fff;padding:32px;border-radius:20px;box-shadow:0 10px 30px #0001;min-width:300px"><p style="color:#e33;font-weight:700;margin:0 0 8px">TEST · fake PayTR page</p><h2 style="margin:0 0 4px">${f.name.replace(/</g, '&lt;')}</h2><p style="font-size:28px;margin:8px 0 20px"><b>${(f.price / 100).toFixed(2)} ${f.currency}</b></p><button style="width:100%;padding:14px;border:0;border-radius:12px;background:#1a56db;color:#fff;font-size:16px;font-weight:700">Pay (test)</button></form>`, { headers: { 'content-type': 'text/html' } });
}

http.createServer(async (rq, rs) => {
  try {
    const chunks = []; for await (const c of rq) chunks.push(c);
    const url = new URL(rq.url, SITE), body = chunks.length ? Buffer.concat(chunks) : undefined;
    const headers = new Headers(); for (const [k, v] of Object.entries(rq.headers)) if (typeof v === 'string') headers.set(k, v);
    headers.set('cf-connecting-ip', '127.0.0.1');
    if (url.pathname.startsWith('/api/team/')) headers.set('cf-access-jwt-assertion', accessJwt(rq.headers['x-dev-as'] || (url.searchParams.get('as') || '')));
    const req = new Request(url, { method: rq.method, headers, body: ['GET', 'HEAD'].includes(rq.method) ? undefined : body });
    let r;
    if (url.pathname.startsWith('/dev/paytr/')) r = await payPage(url.pathname.split('/').pop(), req);
    else if (url.pathname.startsWith('/dev/paychangu/')) r = await pcPage(url.pathname.split('/').pop(), req);
    else if (url.pathname === '/dev/mail') r = Response.json(mail.slice(0, 20));
    else if (url.pathname === '/dev/telegram') r = Response.json(tg.slice(0, 20));
    else if (url.pathname === '/dev/cron') { await worker.scheduled({ cron: '17 * * * *', scheduledTime: Date.now() }, env, { waitUntil() {} }); r = Response.json({ ok: true }); }
    else r = await worker.fetch(req, env, { waitUntil() {} });
    const h = {}; r.headers.forEach((v, k) => { h[k] = v; });
    if (!url.pathname.startsWith('/api/') && !url.pathname.startsWith('/dev/')) Object.assign(h, HDR);
    // browsers on plain http://localhost still accept Secure cookies, so __Host- cookies work here
    rs.writeHead(r.status, h); rs.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { console.error(e); rs.writeHead(500); rs.end('dev server error'); }
}).listen(PORT, () => console.log(`Nyasa202 dev server on ${SITE}  (codes and links print here)`));
