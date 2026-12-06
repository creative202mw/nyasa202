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
// up to 100 emails in one call (Resend batch), so a campaign fits the Workers subrequest limit
export async function sendMailBatch(env, list) {
  if (!list.length) return { sent: 0 };
  if (!env.RESEND_API_KEY) { if (env.DEV_LOG_MAIL === '1') console.log('[mail batch]', list.length); return { skipped: true, sent: 0 }; }
  let sent = 0;
  for (let i = 0; i < list.length; i += 100) {
    const chunk = list.slice(i, i + 100).map(m => ({ from: env.MAIL_FROM || 'Nyasa202 <orders@creativeincmw.com>', to: [m.to], subject: m.subject, text: m.text, html: m.html, reply_to: env.MAIL_REPLY_TO || undefined, headers: m.unsub ? { 'List-Unsubscribe': `<${m.unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } : undefined }));
    const r = await fetch('https://api.resend.com/emails/batch', { method: 'POST', headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify(chunk) });
    if (!r.ok) throw Object.assign(new Error('mail_failed'), { status: 502, code: 'mail_failed' });
    sent += chunk.length;
  }
  return { sent };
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
export { orderMail } from './emails.js';
