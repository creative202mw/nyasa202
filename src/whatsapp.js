// WhatsApp messages to customers through Meta's WhatsApp Cloud API. Off until WHATSAPP_TOKEN and WHATSAPP_PHONE_ID are set.
// Business-initiated messages must use templates approved in WhatsApp Manager; their names and wording are in SETUP.md.
export const WA_TEMPLATES = {
  pay: 'nyasa_pay_link',        // Hello {{1}}, to confirm your Nyasa202 order {{2}}, pay {{3}} securely here: {{4}} The link works for 48 hours.
  update: 'nyasa_order_update', // Hello {{1}}, an update on your Nyasa202 order {{2}}: {{3}}
  quote: 'nyasa_quote_ready',   // Hello {{1}}, your Nyasa202 quote for request {{2}} is ready: {{3}} Reply here to accept or ask us anything.
  news: 'nyasa_news'            // (Marketing) Hello {{1}}, {{2}}: {{3}} Reply STOP to stop these messages.
};
export const waReady = env => !!(env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_ID);
// template values can't hold line breaks, tabs or long runs of spaces
const clean = v => String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').replace(/ {4,}/g, '   ').trim().slice(0, 900) || '-';

export async function whatsapp(env, phone, kind, params) {
  if (!waReady(env)) return { skipped: true };
  const to = String(phone || '').replace(/\D/g, ''); if (to.length < 9) return { skipped: true };
  let err = null;
  try {
    const r = await fetch(`https://graph.facebook.com/${env.WHATSAPP_API_VERSION || 'v23.0'}/${String(env.WHATSAPP_PHONE_ID).trim()}/messages`, {
      method: 'POST', headers: { authorization: `Bearer ${String(env.WHATSAPP_TOKEN).trim()}`, 'content-type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', to, type: 'template',
        template: { name: (env['WHATSAPP_TPL_' + kind.toUpperCase()] || WA_TEMPLATES[kind]), language: { code: env.WHATSAPP_LANG || 'en' }, components: [{ type: 'body', parameters: params.map(t => ({ type: 'text', text: clean(t) })) }] } })
    });
    if (!r.ok) { let d = ''; try { const j = await r.json(); d = (j.error && (j.error.error_user_msg || j.error.message)) || ''; } catch (e) {} err = `WhatsApp said ${r.status}${d ? ': ' + d : ''}`; }
  } catch (e) { err = 'Could not reach WhatsApp'; }
  try { if (env.DB) await env.DB.prepare('INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind('whatsapp', JSON.stringify({ ok: !err, err, at: Date.now() })).run(); } catch (e) {}
  if (err) { console.error('whatsapp failed:', err); return { sent: false, error: err }; }
  return { sent: true };
}
