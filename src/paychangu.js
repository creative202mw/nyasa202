// PayChangu: kwacha payments (Airtel Money, TNM Mpamba and Malawian cards) on PayChangu's hosted checkout.
// Docs: developer.paychangu.com (standard checkout, transaction verification, webhooks). Keys live only in Cloudflare secrets.
import { hmac, safeEqual, alnum } from './util.js';

export const pcReady = env => !!env.PAYCHANGU_SECRET_KEY;
const API = 'https://api.paychangu.com';
const head = env => ({ accept: 'application/json', 'content-type': 'application/json', authorization: 'Bearer ' + String(env.PAYCHANGU_SECRET_KEY).trim() });

// returns { txRef, url } or throws
export async function pcCreate(env, { amount, ref, kind, email, name, title, desc }) {
  const site = (env.SITE_URL || '').replace(/\/$/, ''), txRef = 'PC' + alnum(18);
  const parts = String(name || '').trim().split(/\s+/), first = parts[0] || 'Customer', last = parts.slice(1).join(' ') || first;
  const body = {
    amount: Math.round(amount), currency: 'MWK', tx_ref: txRef, first_name: first.slice(0, 40), last_name: last.slice(0, 40),
    callback_url: `${site}/api/paychangu/return`, return_url: `${site}/api/paychangu/return?failed=1&tx_ref=${txRef}`,
    customization: { title: String(title || 'Nyasa202').slice(0, 60), description: String(desc || '').slice(0, 120) }, meta: { ref, kind }
  };
  if (email) body.email = email;
  const r = await fetch(API + '/payment', { method: 'POST', headers: head(env), body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  const url = d && d.data && d.data.checkout_url;
  if (!r.ok || d.status !== 'success' || !/^(https:\/\/|http:\/\/localhost[:/])/.test(String(url || ''))) throw Object.assign(new Error('paychangu: ' + String((d && d.message) || r.status).slice(0, 160)), { status: 502, code: 'paychangu_failed' });
  return { txRef, url: String(url) };
}

// asks PayChangu what happened. Only this answer, never the browser or the webhook body, marks a payment paid.
export async function pcVerify(env, txRef) {
  const r = await fetch(API + '/verify-payment/' + encodeURIComponent(txRef), { headers: head(env) });
  const d = await r.json().catch(() => ({})), x = (d && d.data) || {};
  return { ok: r.ok && d.status === 'success' && x.status === 'success' && x.tx_ref === txRef, status: x.status || null, amount: +x.amount || 0, currency: x.currency || '', reference: String(x.reference || '').slice(0, 64), mode: x.mode || '' };
}

// webhook "Signature" header = hex HMAC-SHA256 of the raw body with the webhook secret
export async function pcSignatureOk(env, raw, sig) {
  if (!env.PAYCHANGU_WEBHOOK_SECRET) return false;
  return safeEqual(await hmac(String(env.PAYCHANGU_WEBHOOK_SECRET).trim(), raw, 'hex'), String(sig || '').trim().toLowerCase());
}
