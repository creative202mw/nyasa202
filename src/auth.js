// Sign-in: Google, Apple or a 6-digit email code. Sessions are random tokens in an HttpOnly cookie; only their hash is stored.
import { one, all, run, limit, log } from './db.js';
import { fail, token, digits, sha256hex, hmac, safeEqual, cookies, ip, b64urlDecode, email as cleanEmail, str, now } from './util.js';
import { sendMail } from './notify.js';
import { codeEmail } from './emails.js';

const COOKIE = '__Host-ny_s', DAY = 864e5, SESSION_DAYS = 30;
const enc = new TextEncoder();

/* ---------- JWT (RS256) verification, used for Google and Cloudflare Access ---------- */
const jwksCache = new Map();
async function jwks(url) {
  const c = jwksCache.get(url); if (c && c.exp > now()) return c.keys;
  const r = await fetch(url, { cf: { cacheTtl: 3600 } }); if (!r.ok) fail(502, 'jwks_unavailable');
  const keys = (await r.json()).keys || []; jwksCache.set(url, { keys, exp: now() + 3600e3 }); return keys;
}
export async function verifyJwt(jwt, certsUrl) {
  const parts = String(jwt || '').split('.'); if (parts.length !== 3) fail(401, 'bad_token');
  let head, claims;
  try { head = JSON.parse(new TextDecoder().decode(b64urlDecode(parts[0]))); claims = JSON.parse(new TextDecoder().decode(b64urlDecode(parts[1]))); } catch (e) { fail(401, 'bad_token'); }
  if (head.alg !== 'RS256') fail(401, 'bad_alg');
  const jwk = (await jwks(certsUrl)).find(k => k.kid === head.kid); if (!jwk) fail(401, 'unknown_key');
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlDecode(parts[2]), enc.encode(parts[0] + '.' + parts[1]));
  if (!ok) fail(401, 'bad_signature');
  const t = Math.floor(now() / 1000);
  if (!claims.exp || claims.exp < t - 30) fail(401, 'expired');
  if (claims.nbf && claims.nbf > t + 30) fail(401, 'not_yet');
  return claims;
}

/* ---------- Turnstile (bot check) ---------- */
export async function turnstile(env, req, tokenValue) {
  if (!env.TURNSTILE_SECRET) return true;
  if (!tokenValue) fail(400, 'turnstile_required');
  const f = new FormData(); f.append('secret', env.TURNSTILE_SECRET); f.append('response', String(tokenValue)); f.append('remoteip', ip(req));
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: f });
  const d = await r.json().catch(() => ({}));
  if (!d.success) fail(403, 'turnstile_failed');
  return true;
}

/* ---------- sessions ---------- */
export async function createSession(env, req, customerId) {
  const t = token(32), id = await sha256hex(t), exp = now() + SESSION_DAYS * DAY;
  await run(env, 'INSERT INTO sessions (id, customer_id, created, expires, ua) VALUES (?,?,?,?,?)', id, customerId, now(), exp, String(req.headers.get('user-agent') || '').slice(0, 160));
  await run(env, 'UPDATE customers SET last_seen = ? WHERE id = ?', now(), customerId);
  return `${COOKIE}=${t}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`;
}
export const clearCookie = () => `${COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0`;
export async function currentCustomer(env, req) {
  const t = cookies(req)[COOKIE]; if (!t || t.length < 20 || t.length > 100) return null;
  const id = await sha256hex(t);
  const row = await one(env, 'SELECT s.id AS sid, s.expires, c.* FROM sessions s JOIN customers c ON c.id = s.customer_id WHERE s.id = ?', id);
  if (!row || row.expires < now() || row.deleted) return null;
  if (row.expires - now() < (SESSION_DAYS - 1) * DAY && Math.random() < .05) await run(env, 'UPDATE sessions SET expires = ? WHERE id = ?', now() + SESSION_DAYS * DAY, id);
  return row;
}
export async function requireCustomer(env, req) { const c = await currentCustomer(env, req); if (!c) fail(401, 'signin_required'); return c; }
export async function endSession(env, req, everywhere) {
  const c = await currentCustomer(env, req); if (!c) return;
  if (everywhere) await run(env, 'DELETE FROM sessions WHERE customer_id = ?', c.id); else await run(env, 'DELETE FROM sessions WHERE id = ?', c.sid);
}

async function findOrCreate(env, { email, googleSub, appleSub, name }) {
  let c = null;
  if (appleSub) { const a = await one(env, 'SELECT customer_id FROM apple_ids WHERE sub = ?', appleSub); if (a) c = await one(env, 'SELECT * FROM customers WHERE id = ?', a.customer_id); }
  if (!c && googleSub) c = await one(env, 'SELECT * FROM customers WHERE google_sub = ?', googleSub);
  if (!c && email) c = await one(env, 'SELECT * FROM customers WHERE email = ?', email);
  if (c && c.deleted) fail(403, 'account_deleted');
  if (c) {
    if (googleSub && !c.google_sub) await run(env, 'UPDATE customers SET google_sub = ? WHERE id = ?', googleSub, c.id);
    if (name && !c.name) await run(env, 'UPDATE customers SET name = ? WHERE id = ?', name, c.id);
    if (appleSub) await run(env, 'INSERT OR IGNORE INTO apple_ids (sub, customer_id, created) VALUES (?,?,?)', appleSub, c.id, now());
    return c.id;
  }
  const id = 'C' + token(9);
  await run(env, 'INSERT INTO customers (id, email, google_sub, name, created, last_seen) VALUES (?,?,?,?,?,?)', id, email || null, googleSub || null, name || null, now(), now());
  if (appleSub) await run(env, 'INSERT OR IGNORE INTO apple_ids (sub, customer_id, created) VALUES (?,?,?)', appleSub, id, now());
  await log(env, id, 'customer.created', id, { via: googleSub ? 'google' : appleSub ? 'apple' : 'email' });
  return id;
}

/* ---------- Google ---------- */
export async function googleSignIn(env, req, credential) {
  if (!env.GOOGLE_CLIENT_ID) fail(503, 'google_not_configured');
  if (!(await limit(env, 'g:' + ip(req), 30, 600e3))) fail(429, 'slow_down');
  const c = await verifyJwt(credential, 'https://www.googleapis.com/oauth2/v3/certs');
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(c.iss)) fail(401, 'bad_issuer');
  const aud = Array.isArray(c.aud) ? c.aud : [c.aud]; if (!aud.includes(env.GOOGLE_CLIENT_ID)) fail(401, 'bad_audience');
  if (!c.email || c.email_verified === false || c.email_verified === 'false') fail(401, 'email_not_verified');
  const id = await findOrCreate(env, { email: String(c.email).toLowerCase(), googleSub: String(c.sub), name: str(c.name || '', 80) });
  return createSession(env, req, id);
}

/* ---------- Apple ---------- */
// The nonce is signed by us and used once, so a token Apple issued for another sign-in can't be replayed here.
export async function appleNonce(env) {
  if (!env.APPLE_SERVICES_ID) fail(503, 'apple_not_configured');
  const body = now().toString(36) + '.' + token(12); return { nonce: body + '.' + (await hmac(env.SESSION_SECRET, 'apple:' + body, 'hex')).slice(0, 32) };
}
export async function appleSignIn(env, req, idToken, nonce, rawName) {
  if (!env.APPLE_SERVICES_ID) fail(503, 'apple_not_configured');
  if (!(await limit(env, 'a:' + ip(req), 30, 600e3))) fail(429, 'slow_down');
  const [ts, rnd, sig] = String(nonce || '').split('.');
  if (!ts || !rnd || !sig || !safeEqual((await hmac(env.SESSION_SECRET, 'apple:' + ts + '.' + rnd, 'hex')).slice(0, 32), sig)) fail(401, 'bad_nonce');
  if (now() - parseInt(ts, 36) > 15 * 60e3) fail(401, 'expired');
  const c = await verifyJwt(idToken, 'https://appleid.apple.com/auth/keys');
  if (c.iss !== 'https://appleid.apple.com') fail(401, 'bad_issuer');
  const aud = Array.isArray(c.aud) ? c.aud : [c.aud]; if (!aud.includes(env.APPLE_SERVICES_ID)) fail(401, 'bad_audience');
  if (c.nonce !== nonce) fail(401, 'bad_nonce');
  if (!(await limit(env, 'an:' + sig, 1, 20 * 60e3))) fail(401, 'bad_nonce'); // one use only
  if (!c.sub) fail(401, 'bad_token');
  const verified = c.email && !(c.email_verified === false || c.email_verified === 'false');
  const id = await findOrCreate(env, { email: verified ? String(c.email).toLowerCase() : null, appleSub: String(c.sub), name: str(rawName || '', 80) });
  return createSession(env, req, id);
}

/* ---------- email code ---------- */
export async function emailStart(env, req, raw) {
  const em = cleanEmail(raw);
  if (!(await limit(env, 'ei:' + ip(req), 10, 3600e3))) fail(429, 'slow_down');
  if (!(await limit(env, 'ee:' + em, 5, 3600e3))) fail(429, 'slow_down');
  const prev = await one(env, 'SELECT sent FROM login_codes WHERE email = ?', em);
  if (prev && now() - prev.sent < 45e3) fail(429, 'wait_a_moment');
  const code = digits(6), hash = await hmac(env.SESSION_SECRET || 'dev', 'code:' + em + ':' + code);
  await run(env, 'INSERT INTO login_codes (email, hash, expires, tries, sent) VALUES (?,?,?,0,?) ON CONFLICT(email) DO UPDATE SET hash = excluded.hash, expires = excluded.expires, tries = 0, sent = excluded.sent', em, hash, now() + 10 * 60e3, now());
  await sendMail(env, { to: em, ...codeEmail(env, code) });
  return { sent: true, devCode: env.DEV_SHOW_CODES === '1' ? code : undefined };
}
export async function emailVerify(env, req, raw, code) {
  const em = cleanEmail(raw), c = String(code || '').replace(/\D/g, '');
  if (c.length !== 6) fail(400, 'bad_code');
  if (!(await limit(env, 'ev:' + ip(req), 30, 3600e3))) fail(429, 'slow_down');
  const row = await one(env, 'SELECT * FROM login_codes WHERE email = ?', em);
  if (!row || row.expires < now()) fail(400, 'code_expired');
  if (row.tries >= 5) { await run(env, 'DELETE FROM login_codes WHERE email = ?', em); fail(429, 'too_many_tries'); }
  const h = await hmac(env.SESSION_SECRET || 'dev', 'code:' + em + ':' + c);
  if (!safeEqual(h, row.hash)) { await run(env, 'UPDATE login_codes SET tries = tries + 1 WHERE email = ?', em); fail(400, 'wrong_code'); }
  await run(env, 'DELETE FROM login_codes WHERE email = ?', em);
  const id = await findOrCreate(env, { email: em });
  return createSession(env, req, id);
}

/* ---------- team (Cloudflare Access) ---------- */
export async function requireTeam(env, req) {
  const team = String(env.ACCESS_TEAM_DOMAIN || '').replace(/^https?:\/\//, '').replace(/\/.*$/, ''), aud = env.ACCESS_AUD;
  if (!team || !aud) fail(503, 'team_access_not_configured');
  const jwt = req.headers.get('cf-access-jwt-assertion'); if (!jwt) fail(401, 'team_signin_required');
  const c = await verifyJwt(jwt, `https://${team}/cdn-cgi/access/certs`);
  const auds = Array.isArray(c.aud) ? c.aud : [c.aud]; if (!auds.includes(aud)) fail(403, 'bad_audience');
  if (c.iss && c.iss !== `https://${team}`) fail(403, 'bad_issuer');
  const allowed = String(env.TEAM_EMAILS || '').toLowerCase().split(/[,\s]+/).filter(Boolean), em = String(c.email || '').toLowerCase();
  if (!em || !allowed.includes(em)) fail(403, 'not_on_team');
  return em;
}
