// What a signed-in customer gets: a profile photo, saved items on every device, their interests, store updates
// they opted into (email and/or WhatsApp, never by default), and an inbox of order news and announcements.
import { one, all, run, log } from './db.js';
import { fail, now, str, jparse, hmac, safeEqual } from './util.js';

export const INTERESTS = ['women', 'men', 'kids', 'shoes', 'home', 'beauty', 'bags', 'deals', 'events'];
const PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export function cleanPhoto(v, max = 160 * 1024) {
  if (v == null || v === '') return null;
  const s = String(v); if (s.length > max || !PHOTO.test(s)) fail(400, 'bad_photo'); return s;
}

export async function prefsOf(env, cid) {
  const r = await one(env, 'SELECT * FROM customer_prefs WHERE customer_id = ?', cid) || {};
  return { photo: r.photo || null, saved: jparse(r.saved, []), interests: jparse(r.interests, []), mail: !!r.mail_opt, wa: !!r.wa_opt, optAt: r.opt_at || null, toured: !!r.toured, welcomed: !!r.welcomed };
}

export async function savePrefs(env, c, b) {
  const cur = await prefsOf(env, c.id), t = now();
  const next = {
    photo: b.photo !== undefined ? cleanPhoto(b.photo) : cur.photo,
    saved: Array.isArray(b.saved) ? [...new Set(b.saved.map(x => str(x, 60)).filter(x => /^[a-z]{2}-[a-z0-9-]{2,56}$/.test(x)))].slice(0, 200) : cur.saved,
    interests: Array.isArray(b.interests) ? [...new Set(b.interests.filter(x => INTERESTS.includes(x)))] : cur.interests,
    mail: b.mail !== undefined ? !!b.mail : cur.mail, wa: b.wa !== undefined ? !!b.wa : cur.wa,
    toured: b.toured !== undefined ? !!b.toured : cur.toured, welcomed: b.welcomed !== undefined ? !!b.welcomed : cur.welcomed
  };
  if (next.wa && !c.phone && !b.phone) fail(400, 'phone_needed');
  if (b.phone && next.wa) await run(env, 'UPDATE customers SET phone = COALESCE(phone, ?) WHERE id = ?', str(b.phone, 30), c.id);
  const optChanged = next.mail !== cur.mail || next.wa !== cur.wa;
  await run(env, `INSERT INTO customer_prefs (customer_id, photo, saved, interests, mail_opt, wa_opt, opt_at, unsub_at, toured, welcomed, updated) VALUES (?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(customer_id) DO UPDATE SET photo = excluded.photo, saved = excluded.saved, interests = excluded.interests, mail_opt = excluded.mail_opt, wa_opt = excluded.wa_opt,
    opt_at = CASE WHEN ? THEN excluded.opt_at ELSE customer_prefs.opt_at END, unsub_at = CASE WHEN ? THEN NULL ELSE customer_prefs.unsub_at END, toured = excluded.toured, welcomed = excluded.welcomed, updated = excluded.updated`,
    c.id, next.photo, JSON.stringify(next.saved), JSON.stringify(next.interests), next.mail ? 1 : 0, next.wa ? 1 : 0, t, null, next.toured ? 1 : 0, next.welcomed ? 1 : 0, t, optChanged ? 1 : 0, (next.mail || next.wa) ? 1 : 0);
  // consent is recorded with the time and what changed, so it can be shown if anyone ever asks
  if (optChanged) await log(env, c.id, 'consent.updates', c.id, { mail: next.mail, wa: next.wa, interests: next.interests });
  return prefsOf(env, c.id);
}

/* ---------- inbox: order news for this person, plus announcements for everyone ---------- */
export async function notify(env, cid, kind, title, body, ref) {
  if (!cid) return;
  try { await run(env, 'INSERT INTO inbox (customer_id, kind, title, body, ref, at, read) VALUES (?,?,?,?,?,?,0)', cid, kind, str(title, 120), str(body || '', 400), ref || null, now()); } catch (e) {}
}
export async function inbox(env, c) {
  const p = await one(env, 'SELECT inbox_seen FROM customer_prefs WHERE customer_id = ?', c.id), seen = (p && p.inbox_seen) || 0;
  const mine = await all(env, 'SELECT id, kind, title, body, ref, at, read FROM inbox WHERE customer_id = ? ORDER BY at DESC LIMIT 40', c.id);
  const news = await all(env, "SELECT id, title, body, cta, url, sent_at FROM campaigns WHERE status = 'sent' AND inapp = 1 AND sent_at > ? ORDER BY sent_at DESC LIMIT 10", c.created - 30 * 864e5);
  const items = [...mine.map(x => ({ id: 'i' + x.id, kind: x.kind, title: x.title, body: x.body, ref: x.ref, at: x.at, unread: !x.read && x.at > seen })),
    ...news.map(n => ({ id: 'c' + n.id, kind: 'news', title: n.title, body: n.body, cta: n.cta, url: /^https:\/\//.test(n.url || '') ? n.url : null, at: n.sent_at, unread: n.sent_at > seen }))].sort((a, b) => b.at - a.at).slice(0, 40);
  return { items, unread: items.filter(i => i.unread).length };
}
export async function inboxSeen(env, c) {
  await run(env, `INSERT INTO customer_prefs (customer_id, inbox_seen, updated) VALUES (?,?,?) ON CONFLICT(customer_id) DO UPDATE SET inbox_seen = excluded.inbox_seen`, c.id, now(), now());
  await run(env, 'UPDATE inbox SET read = 1 WHERE customer_id = ?', c.id);
  return { ok: true };
}

/* ---------- one-tap unsubscribe (no sign-in needed; the link is signed) ---------- */
export async function unsubLink(env, cid) {
  const site = String(env.SITE_URL || 'https://www.creativeincmw.com').replace(/\/$/, '');
  return `${site}/api/unsub?c=${encodeURIComponent(cid)}&t=${(await hmac(env.SESSION_SECRET, 'unsub:' + cid, 'hex')).slice(0, 32)}`;
}
export async function unsubscribe(env, cid, t) {
  cid = str(cid, 40); if (!cid || !t) fail(400, 'bad_link');
  if (!safeEqual((await hmac(env.SESSION_SECRET, 'unsub:' + cid, 'hex')).slice(0, 32), String(t))) fail(400, 'bad_link');
  await run(env, `INSERT INTO customer_prefs (customer_id, mail_opt, wa_opt, unsub_at, updated) VALUES (?,0,0,?,?) ON CONFLICT(customer_id) DO UPDATE SET mail_opt = 0, wa_opt = 0, unsub_at = excluded.unsub_at`, cid, now(), now());
  await log(env, cid, 'consent.unsubscribed', cid, null);
  return { ok: true };
}
