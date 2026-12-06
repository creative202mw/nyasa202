// Messages out: email to customers (Resend) and alerts to the team on Telegram. Both quietly skip when not set up.
export async function sendMail(env, { to, subject, text, html }) {
  if (!env.RESEND_API_KEY) { if (env.DEV_LOG_MAIL === '1') console.log('[mail]', to, subject); return { skipped: true }; }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM || 'Nyasa202 <orders@creativeincmw.com>', to: [to], subject, text, html, reply_to: env.MAIL_REPLY_TO || undefined })
  });
  if (!r.ok) throw Object.assign(new Error('mail_failed'), { status: 502, code: 'mail_failed' });
  return { sent: true };
}
export async function team(env, text) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return { skipped: true };
  let err = null;
  try {
    // forgive the usual paste slips: spaces, <angle brackets>, a leading "bot", quotes
    const tok = String(env.TELEGRAM_BOT_TOKEN).replace(/[\s<>"']/g, '').replace(/^bot(?=\d)/i, ''), chat = String(env.TELEGRAM_CHAT_ID).replace(/[\s<>"']/g, '');
    const r = await fetch(`https://api.telegram.org/bot${tok}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: chat, text: String(text).slice(0, 3800), disable_web_page_preview: true }) });
    if (!r.ok) { let d = ''; try { d = (await r.json()).description || ''; } catch (e) {} err = `Telegram said ${r.status}${d ? ': ' + d : ''}`; }
  } catch (e) { err = 'Could not reach Telegram'; }
  // keep the last result so the team dashboard can say what went wrong; the alert itself never blocks the customer
  try { if (env.DB) await env.DB.prepare('INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind('telegram', JSON.stringify({ ok: !err, err, at: Date.now() })).run(); } catch (e) {}
  if (err) { console.error('team alert failed:', err); return { sent: false, error: err }; }
  return { sent: true };
}
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function orderMail(env, o, kind, extra = {}) {
  const site = env.SITE_URL || 'https://www.creativeincmw.com';
  const lines = o.items.map(i => `${i.name}${i.opt ? ' (' + i.opt + ')' : ''} × ${i.qty} — ${i.amtText}`);
  const head = { placed: `We have your order ${o.id}`, paid: `Payment received for ${o.id}`, status: `${o.id}: ${extra.label || 'update'}`, return: `Return request for ${o.id}` }[kind];
  const intro = { placed: extra.payUrl ? `Pay securely by card on PayTR to confirm it. The link works for 48 hours:\n${extra.payUrl}` : 'We will send your secure PayTR payment link shortly.', paid: 'Thank you. We are buying your items now and will send a photo before they ship.', status: extra.text || '', return: 'We received your return request and will reply within one working day.' }[kind];
  const text = `${head}\n\n${intro}\n\n${lines.join('\n')}\nTotal: ${o.totals.totalText}\nCollect at: ${o.delivery.where}\n\nYour orders: ${site}/#account\nDistance sales agreement: ${site}/mesafeli-satis-sozlesmesi\nReturns: ${site}/iptal-ve-iade-kosullari`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#14181F"><h2 style="margin:0 0 10px">${esc(head)}</h2><p style="white-space:pre-line;color:#2A313C">${esc(intro)}</p>${extra.payUrl ? `<p><a href="${esc(extra.payUrl)}" style="display:inline-block;background:#2350D8;color:#fff;padding:12px 18px;border-radius:999px;text-decoration:none;font-weight:700">Pay securely</a></p>` : ''}<table style="width:100%;border-collapse:collapse;margin:14px 0">${o.items.map(i => `<tr><td style="padding:6px 0;border-bottom:1px solid #E4E7EC">${esc(i.name)}${i.opt ? ' <span style="color:#55606E">(' + esc(i.opt) + ')</span>' : ''} × ${i.qty}</td><td style="text-align:right;border-bottom:1px solid #E4E7EC">${esc(i.amtText)}</td></tr>`).join('')}<tr><td style="padding:8px 0;font-weight:800">Total</td><td style="text-align:right;font-weight:800">${esc(o.totals.totalText)}</td></tr></table><p style="color:#55606E">Collect at: ${esc(o.delivery.where)}</p><p style="font-size:13px;color:#55606E"><a href="${site}/mesafeli-satis-sozlesmesi">Distance sales agreement</a> · <a href="${site}/on-bilgilendirme-formu">Pre-contract information</a> · <a href="${site}/iptal-ve-iade-kosullari">Returns</a></p></div>`;
  return { subject: head, text, html };
}
