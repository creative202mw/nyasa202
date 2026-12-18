// Passkeys: sign in with Face ID, a fingerprint or the phone's screen lock (WebAuthn). Nothing to set up outside this
// server: the browser makes a key pair, we keep only the public half, and each sign-in is a signature we check here.
// Challenges are signed by us and expire in 5 minutes, so no challenge table is needed.
import { one, all, run, limit, log } from './db.js';
import { fail, now, str, hmac, safeEqual, token, b64url, b64urlDecode, ip } from './util.js';
import { createSession, requireCustomer } from './auth.js';

const enc = new TextEncoder(), dec = new TextDecoder();
const TTL = 5 * 60e3;
// passkeys belong to the site's registrable name, so they work on both creativeincmw.com and www.creativeincmw.com
export const rpIdOf = (env, req) => env.RP_ID || new URL(req.url).hostname.replace(/^www\./, '');
function originOk(env, req, origin) {
  try {
    const o = new URL(origin), rp = rpIdOf(env, req);
    if (o.hostname === 'localhost' && rp === 'localhost') return true;
    return o.protocol === 'https:' && (o.hostname === rp || o.hostname.endsWith('.' + rp));
  } catch (e) { return false; }
}
async function challenge(env, kind, cid = '') {
  const body = now().toString(36) + '.' + token(16);
  return body + '.' + (await hmac(env.SESSION_SECRET, `pk:${kind}:${cid}:${body}`, 'hex')).slice(0, 32);
}
async function checkChallenge(env, kind, cid, ch) {
  const [ts, rnd, sig] = String(ch || '').split('.');
  if (!ts || !rnd || !sig || now() - parseInt(ts, 36) > TTL) fail(401, 'passkey_expired');
  if (!safeEqual((await hmac(env.SESSION_SECRET, `pk:${kind}:${cid}:${ts}.${rnd}`, 'hex')).slice(0, 32), sig)) fail(401, 'passkey_bad');
  // each challenge works once
  const used = await one(env, 'SELECT k FROM hits WHERE k = ?', 'pkc:' + rnd); if (used) fail(401, 'passkey_used');
  await run(env, 'INSERT INTO hits (k, n, reset) VALUES (?, 1, ?)', 'pkc:' + rnd, now() + TTL);
}
// the browser's clientDataJSON: right ceremony, our challenge, our site
async function clientData(env, req, raw, type, kind, cid) {
  let cd; try { cd = JSON.parse(dec.decode(b64urlDecode(raw))); } catch (e) { fail(400, 'passkey_bad'); }
  if (cd.type !== type || !originOk(env, req, cd.origin)) fail(401, 'passkey_bad');
  await checkChallenge(env, kind, cid, dec.decode(b64urlDecode(cd.challenge)));
  return cd;
}
// authenticatorData: rpIdHash (32) | flags (1) | signCount (4) | …
async function authData(env, req, bytes) {
  if (bytes.length < 37) fail(400, 'passkey_bad');
  const want = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(rpIdOf(env, req))));
  for (let i = 0; i < 32; i++) if (bytes[i] !== want[i]) fail(401, 'passkey_bad');
  const flags = bytes[32]; if (!(flags & 1)) fail(401, 'passkey_bad'); // user present
  return { uv: !!(flags & 4), count: ((bytes[33] << 24) | (bytes[34] << 16) | (bytes[35] << 8) | bytes[36]) >>> 0 };
}
const ALG = { '-7': { imp: { name: 'ECDSA', namedCurve: 'P-256' }, ver: { name: 'ECDSA', hash: 'SHA-256' } }, '-257': { imp: { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, ver: { name: 'RSASSA-PKCS1-v1_5' } } };
// WebAuthn ECDSA signatures are DER; WebCrypto wants r||s
function derToRaw(der) {
  if (der[0] !== 0x30) return der;
  let i = 2; const parts = [];
  for (let k = 0; k < 2; k++) { if (der[i] !== 0x02) fail(400, 'passkey_bad'); const len = der[i + 1]; let v = der.slice(i + 2, i + 2 + len); i += 2 + len; while (v.length > 32 && v[0] === 0) v = v.slice(1); const out = new Uint8Array(32); out.set(v, 32 - v.length); parts.push(out); }
  const r = new Uint8Array(64); r.set(parts[0], 0); r.set(parts[1], 32); return r;
}
const label = ua => { ua = String(ua || ''); const dev = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android phone' : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows PC' : 'This device'; return dev; };

/* ---------- ceremonies ---------- */
export async function options(env, req, b) {
  if (!env.SESSION_SECRET) fail(503, 'accounts_not_ready');
  if (!(await limit(env, 'pko:' + ip(req), 40, 600e3))) fail(429, 'slow_down');
  const rpId = rpIdOf(env, req);
  if (b.kind === 'register') {
    const c = await requireCustomer(env, req), have = await all(env, 'SELECT id FROM passkeys WHERE customer_id = ?', c.id);
    if (have.length >= 10) fail(400, 'too_many_passkeys');
    return { publicKey: {
      challenge: b64url(enc.encode(await challenge(env, 'reg', c.id))), rp: { id: rpId, name: 'Nyasa202' },
      user: { id: b64url(enc.encode(c.id)), name: c.email || c.phone || c.id, displayName: c.name || c.email || 'Nyasa202 shopper' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { residentKey: 'required', requireResidentKey: true, userVerification: 'preferred' },
      excludeCredentials: have.map(h => ({ type: 'public-key', id: h.id })), attestation: 'none', timeout: 90000
    } };
  }
  return { publicKey: { challenge: b64url(enc.encode(await challenge(env, 'get', ''))), rpId, userVerification: 'preferred', allowCredentials: [], timeout: 90000 } };
}
// The browser hands us the new public key as SPKI (getPublicKey()), so there is no CBOR to unpick here.
export async function register(env, req, b) {
  const c = await requireCustomer(env, req);
  const id = str(b.id, 512, { req: true, name: 'id' }); if (!/^[A-Za-z0-9_-]{16,512}$/.test(id)) fail(400, 'passkey_bad');
  const r = b.response || {};
  await clientData(env, req, r.clientDataJSON, 'webauthn.create', 'reg', c.id);
  const ad = await authData(env, req, b64urlDecode(String(r.authenticatorData || '')));
  const alg = String(r.publicKeyAlgorithm), A = ALG[alg]; if (!A) fail(400, 'passkey_alg');
  const spki = b64urlDecode(String(r.publicKey || '')); if (spki.length < 60 || spki.length > 600) fail(400, 'passkey_bad');
  try { await crypto.subtle.importKey('spki', spki, A.imp, false, ['verify']); } catch (e) { fail(400, 'passkey_bad'); }
  if (await one(env, 'SELECT id FROM passkeys WHERE id = ?', id)) fail(409, 'passkey_exists');
  const name = str(b.name, 40) || label(req.headers.get('user-agent'));
  await run(env, 'INSERT INTO passkeys (id, customer_id, pub, alg, count, name, created, used) VALUES (?,?,?,?,?,?,?,?)', id, c.id, b64url(spki), +alg, ad.count, name, now(), now());
  await log(env, c.id, 'passkey.added', null, { name });
  return { ok: true, passkey: { id, name, created: now(), used: now() } };
}
export async function login(env, req, b) {
  if (!(await limit(env, 'pkl:' + ip(req), 30, 600e3))) fail(429, 'slow_down');
  const id = str(b.id, 512, { req: true, name: 'id' }), r = b.response || {};
  const row = await one(env, 'SELECT p.*, c.deleted FROM passkeys p JOIN customers c ON c.id = p.customer_id WHERE p.id = ?', id);
  if (!row || row.deleted) fail(401, 'passkey_unknown');
  await clientData(env, req, r.clientDataJSON, 'webauthn.get', 'get', '');
  const adBytes = b64urlDecode(String(r.authenticatorData || '')), ad = await authData(env, req, adBytes);
  const A = ALG[String(row.alg)]; if (!A) fail(400, 'passkey_alg');
  const key = await crypto.subtle.importKey('spki', b64urlDecode(row.pub), A.imp, false, ['verify']);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', b64urlDecode(String(r.clientDataJSON))));
  const signed = new Uint8Array(adBytes.length + 32); signed.set(adBytes, 0); signed.set(hash, adBytes.length);
  let sig = b64urlDecode(String(r.signature || '')); if (row.alg === -7) sig = derToRaw(sig);
  if (!(await crypto.subtle.verify(A.ver, key, sig, signed))) fail(401, 'passkey_bad');
  if (row.count > 0 && ad.count > 0 && ad.count <= row.count) { await log(env, row.customer_id, 'passkey.cloned', null, { id: id.slice(0, 12) }); fail(401, 'passkey_bad'); }
  await run(env, 'UPDATE passkeys SET count = ?, used = ? WHERE id = ?', ad.count, now(), id);
  await log(env, row.customer_id, 'customer.signin', null, { via: 'passkey' });
  return { cookie: await createSession(env, req, row.customer_id) };
}
export async function list(env, req) {
  const c = await requireCustomer(env, req);
  return all(env, 'SELECT id, name, created, used FROM passkeys WHERE customer_id = ? ORDER BY created DESC', c.id);
}
export async function remove(env, req, id) {
  const c = await requireCustomer(env, req);
  const r = await run(env, 'DELETE FROM passkeys WHERE id = ? AND customer_id = ?', str(id, 512), c.id);
  if (!r.meta || !r.meta.changes) fail(404, 'passkey_unknown');
  await log(env, c.id, 'passkey.removed'); return { ok: true };
}
