// Small helpers shared by every part of the server. No dependencies.
export const now = () => Date.now();
const enc = new TextEncoder();

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
}
export class HttpError extends Error { constructor(status, code, msg) { super(msg || code); this.status = status; this.code = code; } }
export const fail = (status, code, msg) => { throw new HttpError(status, code, msg); };

export async function body(req, max = 32 * 1024) {
  const len = +req.headers.get('content-length') || 0;
  if (len > max) fail(413, 'too_large');
  const t = await req.text();
  if (t.length > max) fail(413, 'too_large');
  if (!t) return {};
  try { const v = JSON.parse(t); if (!v || typeof v !== 'object' || Array.isArray(v)) throw 0; return v; } catch (e) { fail(400, 'bad_json'); }
}
export async function formBody(req, max = 16 * 1024) {
  const t = await req.text(); if (t.length > max) fail(413, 'too_large');
  return Object.fromEntries(new URLSearchParams(t));
}

export const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const b64urlDecode = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
export const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
export function token(bytes = 32) { const a = new Uint8Array(bytes); crypto.getRandomValues(a); return b64url(a); }
export function digits(n) { const a = new Uint32Array(n); crypto.getRandomValues(a); return Array.from(a, x => x % 10).join(''); }
export function alnum(n) { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, x => c[x % c.length]).join(''); }
export async function sha256hex(s) { const d = await crypto.subtle.digest('SHA-256', enc.encode(s)); return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join(''); }
export async function hmac(key, msg, out = 'b64') {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', k, enc.encode(msg));
  return out === 'hex' ? [...new Uint8Array(sig)].map(x => x.toString(16).padStart(2, '0')).join('') : b64(sig);
}
export function safeEqual(a, b) {
  a = String(a || ''); b = String(b || ''); let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}
export function cookies(req) { const out = {}; (req.headers.get('cookie') || '').split(/;\s*/).forEach(p => { const i = p.indexOf('='); if (i > 0) out[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1)); }); return out; }
export const ip = req => req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || '0.0.0.0';

// clean user input
export function str(v, max, { req = false, name = 'field' } = {}) {
  if (v == null || v === '') { if (req) fail(400, 'missing_' + name); return ''; }
  if (typeof v !== 'string' && typeof v !== 'number') fail(400, 'bad_' + name);
  const s = String(v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
  if (req && !s) fail(400, 'missing_' + name);
  if (s.length > max) fail(400, 'long_' + name);
  return s;
}
export function email(v, req = true) {
  const s = str(v, 120, { req, name: 'email' }).toLowerCase(); if (!s && !req) return '';
  if (!/^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i.test(s)) fail(400, 'bad_email');
  return s;
}
export function phone(v, req = false) {
  const s = str(v, 30, { req, name: 'phone' }); if (!s) return '';
  if (s.replace(/\D/g, '').length < 7) fail(400, 'bad_phone');
  return s.replace(/[^\d+ ]/g, '');
}
export const pick = (o, keys) => Object.fromEntries(keys.filter(k => o[k] !== undefined).map(k => [k, o[k]]));
export const jparse = (s, d) => { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } };

// Istanbul time, as PayTR expects "YYYY-MM-DD HH:MM:SS"
export function trTime(ms) { const d = new Date(ms + 3 * 3600e3); return d.toISOString().slice(0, 19).replace('T', ' '); }
