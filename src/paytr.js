// PayTR Link API: create a payment link, and check the signed callback when it is paid.
// Docs: dev.paytr.com/en/link-api (create, callback). Keys live only in Cloudflare secrets.
import { hmac, safeEqual, trTime, alnum } from './util.js';

export const paytrReady = env => !!(env.PAYTR_MERCHANT_ID && env.PAYTR_MERCHANT_KEY && env.PAYTR_MERCHANT_SALT);

// returns { id, url, callbackId } or throws
export async function createLink(env, { name, amount, currency, email, hours = 48, lang = 'en' }) {
  const price = String(Math.round(amount * 100)), max_installment = '1', link_type = 'product', min_count = '1';
  const cleanName = String(name).replace(/[^\w\s.,\-()#]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 190).padEnd(4, '.');
  const required = cleanName + price + currency + max_installment + link_type + lang + min_count;
  const paytr_token = await hmac(env.PAYTR_MERCHANT_KEY, required + env.PAYTR_MERCHANT_SALT);
  const callbackId = 'NY' + alnum(20);
  const site = (env.SITE_URL || '').replace(/\/$/, '');
  const form = new URLSearchParams({
    merchant_id: String(env.PAYTR_MERCHANT_ID), name: cleanName, price, currency, max_installment, link_type, lang, min_count, max_count: '1',
    expiry_date: trTime(Date.now() + hours * 3600e3), callback_link: site + '/api/paytr/callback', callback_id: callbackId,
    debug_on: env.PAYTR_DEBUG === '1' ? '1' : '0', paytr_token
  });
  if (email) form.set('email', email);
  const r = await fetch('https://www.paytr.com/odeme/api/link/create', { method: 'POST', body: form, headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  const d = await r.json().catch(() => ({}));
  if (d.status !== 'success' || !d.link) throw Object.assign(new Error('paytr: ' + (d.err_msg || d.reason || 'link failed')), { status: 502, code: 'paytr_link_failed' });
  return { id: String(d.id), url: String(d.link), callbackId };
}

// hash = base64(HMAC-SHA256(callback_id + merchant_oid + merchant_salt + status + total_amount, merchant_key))
export async function checkCallback(env, post) {
  const expect = await hmac(env.PAYTR_MERCHANT_KEY, String(post.callback_id || '') + String(post.merchant_oid || '') + env.PAYTR_MERCHANT_SALT + String(post.status || '') + String(post.total_amount || ''));
  return safeEqual(expect, post.hash);
}
