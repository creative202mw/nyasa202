// Every email the shop sends, in one branded layout: the Nyasa202 logo on the night-blue band, a white card,
// one clear button, and the shop's details at the bottom. Tables and inline styles so Gmail, Outlook and phones agree.
import PHOTOS from './photos.json';

const C = { ink: '#0E2A2D', soft: '#4C6466', faint: '#7A9093', line: '#D3DFDB', bg: '#EEF2F0', tile: '#F3F7F5', acc: '#2350D8', leaf: '#17804F', gold: '#F2B705', hero: '#0D1B26', em: '#FFC978', home: '#C4421B' };
const SANS = "Figtree,'Segoe UI',Helvetica,Arial,sans-serif", HEAD = "'Bricolage Grotesque',Figtree,'Segoe UI',Helvetica,Arial,sans-serif", MONO = "'IBM Plex Mono',Menlo,Consolas,monospace";
const STEPS = [['paid', 'Paid'], ['bought', 'Reserved'], ['checked', 'Checked'], ['on_the_way', 'On the way'], ['ready', 'Arrived'], ['collected', 'With you']];
const photo = new Set(PHOTOS);

export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const site = env => String((env && env.SITE_URL) || 'https://www.creativeincmw.com').replace(/\/$/, '');
const seller = env => ({ brand: 'Nyasa202', wa: String((env && env.SELLER_WHATSAPP) || '+905389598977').replace(/[^\d+]/g, ''), email: (env && env.SELLER_EMAIL) || 'creative202mw@gmail.com' });

/* ---------- pieces ---------- */
export function button(label, url, color = C.acc) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0 6px"><tr><td style="border-radius:999px;background:${color}" bgcolor="${color}">
<a href="${esc(url)}" target="_blank" style="display:inline-block;padding:15px 28px;font:700 16px/1 ${SANS};color:#ffffff;text-decoration:none;border-radius:999px">${esc(label)}&nbsp;&rarr;</a></td></tr></table>`;
}
const p = (html, extra = '') => `<p style="margin:0 0 14px;font:400 15.5px/1.6 ${SANS};color:${C.soft};${extra}">${html}</p>`;
const label = t => `<div style="font:600 11.5px/1 ${MONO};letter-spacing:.12em;text-transform:uppercase;color:${C.faint};margin:26px 0 10px">${esc(t)}</div>`;
function items(env, list) {
  if (!list || !list.length) return '';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse">${list.map(i => {
    const img = photo.has(i.id) ? `<img src="${site(env)}/img/p/${esc(i.id)}-1.webp" width="56" height="70" alt="" style="display:block;width:56px;height:70px;object-fit:cover;border-radius:10px;background:${C.tile}">` : `<div style="width:56px;height:70px;border-radius:10px;background:${C.tile}"></div>`;
    return `<tr><td width="68" style="padding:10px 0;border-bottom:1px solid ${C.line};vertical-align:top">${img}</td>
<td style="padding:10px 10px;border-bottom:1px solid ${C.line};vertical-align:top;font:600 15px/1.35 ${SANS};color:${C.ink}">${esc(i.name)}<div style="font:400 13px/1.5 ${SANS};color:${C.faint};margin-top:3px">${esc([i.opt, i.qty > 1 ? '× ' + i.qty : ''].filter(Boolean).join(' · ') || ' ')}</div></td>
<td align="right" style="padding:10px 0;border-bottom:1px solid ${C.line};vertical-align:top;font:600 14.5px/1.35 ${SANS};color:${C.ink};white-space:nowrap">${esc(i.amtText || '')}</td></tr>`;
  }).join('')}</table>`;
}
function totals(t) {
  if (!t) return '';
  const row = (k, v, strong) => v ? `<tr><td style="padding:5px 0;font:${strong ? 700 : 400} ${strong ? 16 : 14.5}px/1.4 ${SANS};color:${strong ? C.ink : C.soft}">${esc(k)}</td><td align="right" style="padding:5px 0;font:${strong ? 800 : 600} ${strong ? 17 : 14.5}px/1.4 ${SANS};color:${C.ink};white-space:nowrap">${esc(v)}</td></tr>` : '';
  const due = t.dueText && t.dueText !== t.totalText ? row('To pay now', t.dueText, true) : '';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px">${row('Items', t.subText || t.sub)}${row('Delivery to your city', t.delText || t.del || 'Included')}${t.gift ? row('Paid from a gift bag', '−' + (t.giftText || t.gift)) : ''}${row('Total', t.totalText, !due)}${due}</table>`;
}
function steps(list) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${list.map((s, i) => `<tr><td width="34" style="vertical-align:top;padding:0 0 12px"><div style="width:24px;height:24px;border-radius:50%;background:${C.tile};border:1px solid ${C.line};font:700 12px/24px ${SANS};color:${C.ink};text-align:center">${i + 1}</div></td><td style="vertical-align:top;padding:2px 0 12px;font:400 14.5px/1.5 ${SANS};color:${C.soft}">${s}</td></tr>`).join('')}</table>`;
}
function progress(status) {
  const at = STEPS.findIndex(s => s[0] === status);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 4px"><tr>${STEPS.map((s, i) => `<td align="center" style="padding:0 2px;vertical-align:top"><div style="height:6px;border-radius:6px;background:${i <= at ? C.leaf : C.line}"></div><div style="font:${i === at ? 700 : 500} 11px/1.3 ${SANS};color:${i === at ? C.ink : C.faint};margin-top:7px">${s[1]}</div></td>`).join('')}</tr></table>`;
}
const kv = rows => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.tile};border-radius:14px;margin:4px 0 6px">${rows.filter(r => r && r[1]).map(([k, v]) => `<tr><td style="padding:11px 16px;font:400 13.5px/1.4 ${SANS};color:${C.faint}">${esc(k)}</td><td align="right" style="padding:11px 16px;font:600 14px/1.4 ${SANS};color:${C.ink}">${esc(v)}</td></tr>`).join('')}</table>`;
const callout = (html, color = C.acc) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 6px"><tr><td style="border-left:4px solid ${color};background:${C.tile};border-radius:4px 14px 14px 4px;padding:14px 16px;font:500 15px/1.55 ${SANS};color:${C.ink}">${html}</td></tr></table>`;

/* ---------- the frame ---------- */
export function layout(env, { pre = '', eyebrow = '', title, body, foot = '', footHtml = '' }) {
  const s = site(env), S = seller(env), wa = `https://wa.me/${S.wa.replace(/\D/g, '')}`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:${C.bg}" bgcolor="${C.bg}"><div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.bg}">${esc(pre)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.bg}" style="background:${C.bg}"><tr><td align="center" style="padding:24px 12px 40px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px">
<tr><td bgcolor="${C.hero}" style="background:${C.hero};border-radius:22px 22px 0 0;padding:26px 30px 24px"><a href="${s}" target="_blank" style="text-decoration:none"><img src="${s}/img/email/logo-dark.png" width="164" height="40" alt="Nyasa202" style="display:block;width:164px;height:40px;border:0;color:#ffffff;font:800 24px ${HEAD}"></a>
${eyebrow ? `<div style="font:600 11.5px/1 ${MONO};letter-spacing:.14em;text-transform:uppercase;color:${C.em};margin:22px 0 0">${esc(eyebrow)}</div>` : ''}
<h1 style="margin:${eyebrow ? 10 : 22}px 0 0;font:800 28px/1.15 ${HEAD};letter-spacing:-.02em;color:#ffffff">${esc(title)}</h1></td></tr>
<tr><td bgcolor="#ffffff" style="background:#ffffff;border-radius:0 0 22px 22px;padding:28px 30px 30px">${body}</td></tr>
<tr><td style="padding:22px 18px 0;font:400 12.5px/1.6 ${SANS};color:${C.faint}" align="center">
<a href="${wa}" style="color:${C.ink};font-weight:700;text-decoration:none">WhatsApp us</a> &nbsp;·&nbsp; <a href="${s}/#account" style="color:${C.ink};font-weight:700;text-decoration:none">Your orders</a> &nbsp;·&nbsp; <a href="${s}" style="color:${C.ink};font-weight:700;text-decoration:none">Shop</a><br>
${foot ? esc(foot) + '<br>' : ''}${footHtml ? footHtml + '<br>' : ''}Fashion, home and beauty from Istanbul, collected near you in Malawi and Zimbabwe.<br>
<a href="${s}/mesafeli-satis-sozlesmesi.html" style="color:${C.faint}">Sales agreement</a> · <a href="${s}/iptal-ve-iade-kosullari.html" style="color:${C.faint}">Returns</a> · <a href="${s}/gizlilik-politikasi.html" style="color:${C.faint}">Privacy</a></td></tr>
</table></td></tr></table></body></html>`;
  return html;
}
const textOf = (title, lines) => [title, '', ...lines.filter(x => x != null && x !== false)].join('\n');

/* ---------- the emails ---------- */
export function codeEmail(env, code) {
  const body = p('Type this code on the Nyasa202 page you just came from. It works for 10 minutes.')
    + `<div style="margin:18px 0 20px;padding:22px 10px;border-radius:18px;background:${C.tile};border:1px solid ${C.line};text-align:center;font:700 40px/1 ${MONO};letter-spacing:.32em;color:${C.ink}">${esc(code)}</div>`
    + p(`Didn’t ask for it? You can ignore this email. Nobody can sign in without the code.`, 'font-size:13.5px;color:' + C.faint);
  return { subject: `${code} is your Nyasa202 code`, html: layout(env, { pre: `Your sign-in code is ${code}. It works for 10 minutes.`, eyebrow: 'Sign in', title: 'Your sign-in code', body }), text: textOf('Your Nyasa202 sign-in code', [code, '', 'It works for 10 minutes. If you didn’t ask for it, ignore this email.']) };
}

export function orderMail(env, o, kind, extra = {}) {
  const s = site(env), city = (o.delivery && o.delivery.where) || 'your city', t = o.totals || {};
  const cityLine = `We bring it to <b style="color:${C.ink}">${esc(city)}</b>. When it lands we contact you to collect it, or to deliver it to your door for a small fee you pay then.`;
  const K = {
    placed: { eyebrow: `Order ${o.id}`, title: 'We have your order', pre: extra.payUrl ? `Pay ${t.dueText || t.totalText} securely to confirm order ${o.id}.` : `Order ${o.id} is in. We’ll send you how to pay.`,
      body: extra.mobile ? p(`Pay with Airtel Money or TNM Mpamba from your orders to confirm it. We hold it for 48 hours.`) + button(`Pay ${t.dueText || t.totalText}`, `${s}/#account`)
        : p(extra.payUrl ? 'Pay securely on the payment page to confirm it. The link works for 48 hours, and anyone can pay it for you.' : 'We’ll message you on WhatsApp with how to pay. We hold your order for 48 hours.') + (extra.payUrl ? button(`Pay ${t.dueText || t.totalText}`, extra.payUrl) : '') },
    paid: { eyebrow: `Order ${o.id}`, title: 'Payment received. Thank you!', pre: `Order ${o.id} is confirmed.`, body: progress('paid') + '<div style="height:14px"></div>' + p('Your order is confirmed. We’ll email you, and update your account, every time it moves on: reserved, checked and photographed, on the way, and ready to collect.') },
    status: { eyebrow: `Order ${o.id}`, title: extra.label || 'Your order moved on', pre: `${o.id}: ${extra.label || 'update'}`, body: progress(extra.status) + '<div style="height:14px"></div>' + p(esc(extra.text || '')) },
    return: { eyebrow: `Order ${o.id}`, title: 'We have your return request', pre: `We reply about your return for ${o.id} within one working day.`, body: p('We’ll reply within one working day with where to bring it. Keep the tags on and the item unused.') }
  }[kind];
  const body = K.body + label(kind === 'return' ? 'Returning' : 'Your order') + items(env, o.items) + (kind === 'return' ? '' : totals(t))
    + label('Delivery') + callout(cityLine, C.leaf) + (kind === 'placed' || kind === 'status' ? button('See your order', `${s}/#account`, C.ink) : '');
  const text = textOf(K.title, [K.pre, extra.mobile ? `Pay with Airtel Money or TNM Mpamba: ${s}/#account` : extra.payUrl ? `Pay securely: ${extra.payUrl}` : null, '', ...(o.items || []).map(i => `${i.name}${i.opt ? ' (' + i.opt + ')' : ''} × ${i.qty} — ${i.amtText || ''}`), kind === 'return' ? null : `Total: ${t.totalText || ''}`, '', `Delivered to ${city}. When it lands we contact you to collect it or arrange door delivery (small fee, paid then).`, `Your orders: ${s}/#account`]);
  return { subject: kind === 'placed' ? `Order ${o.id}: ${extra.payUrl ? 'pay securely to confirm' : 'we have it'}` : kind === 'paid' ? `Payment received for ${o.id}` : kind === 'return' ? `Return request for ${o.id}` : `${o.id}: ${extra.label || 'update'}`, html: layout(env, { pre: K.pre, eyebrow: K.eyebrow, title: K.title, body }), text };
}

// the team found what a shopper asked for: a photo, the name and one button straight to the item
export function offerEmail(env, d) {
  const s = site(env), url = `${s}/#p-${d.id}`, img = `${s}${d.photo}`;
  const body = p(d.q ? `Hello ${esc(d.name || 'there')}, you searched for “${esc(d.q)}” and it’s in the shop now.` : `Hello ${esc(d.name || 'there')}, good news: we found it.`) + `<a href="${url}" style="display:block;margin:6px 0 16px;text-decoration:none"><img src="${img}" alt="" width="240" style="display:block;width:240px;max-width:100%;border-radius:16px;border:0"></a>`
    + p(`<b style="color:${C.ink}">${esc(d.item)}</b> is ready for you. Choose your size or colour and add it to your bag.`) + button('See it and add to bag', url) + p(d.q ? (d.guest ? 'You asked us to email you when it arrived. We only tell you once, and we don’t keep your email after this.' : 'You’re getting this because you searched for it while signed in. We only tell you once.') : 'It’s saved in your account too, under Found for you.', 'font-size:13.5px');
  if (d.q) return { subject: `“${d.q}” is in the shop now`, html: layout(env, { pre: `${d.item} just arrived.`, eyebrow: 'New in', title: `“${d.q}” is here`, body }), text: textOf(`“${d.q}” is in the shop now`, [`${d.item} just arrived.`, url]) };
  return { subject: `We found it: ${d.item}`, html: layout(env, { pre: `${d.item} is ready to add to your bag.`, eyebrow: 'Found for you', title: 'We found it', body }), text: textOf('We found it', [`${d.item} is ready for you.`, url]) };
}
export function quoteEmail(env, r, quote) {
  const s = site(env), S = seller(env), wa = `https://wa.me/${S.wa.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello Nyasa202, I accept the quote for my request ${r.id}.`)}`;
  const body = p(`Hello ${esc(r.name)}, we found it.`) + callout(esc(quote).replace(/\n/g, '<br>'), C.acc)
    + (r.descr ? label('You asked for') + p(esc(r.descr), `color:${C.ink}`) : '')
    + button('Accept the quote', r.customer_id ? `${s}/#account` : wa) + p(`Or reply on <a href="${wa}" style="color:${C.acc};font-weight:700">WhatsApp</a>. Nothing is charged until you accept.`, 'font-size:13.5px');
  return { subject: `Your quote is ready (${r.id})`, html: layout(env, { pre: quote.slice(0, 110), eyebrow: `Request ${r.id}`, title: 'Your quote is ready', body }), text: textOf('Your quote is ready', [`Hello ${r.name}, we found it.`, '', quote, '', `Accept: ${r.customer_id ? s + '/#account' : wa}`, 'Nothing is charged until you accept.']) };
}

export function bagEmail(env, kind, d) {
  const s = site(env), link = `${s}/#bag-${d.token}`;
  if (kind === 'live') {
    const body = p(d.first ? `${esc(d.to)}’s bag is live. Send them the link below and they can start choosing today.` : `Top-up received. ${esc(d.to)} can spend it straight away.`)
      + kv([['Bag', d.id], ['For', d.to], ['Added', d.amount]]) + button(`Send ${d.to} the link`, `https://wa.me/?text=${encodeURIComponent(`I set up a Nyasa202 bag for you. Choose what you like here: ${link}`)}`, C.leaf)
      + p(`Or copy it: <a href="${link}" style="color:${C.acc};word-break:break-all">${esc(link)}</a>`, 'font-size:13.5px') + p(`Manage it any time in <a href="${s}/#send-home" style="color:${C.acc};font-weight:700">Send a bag home</a>.`, 'font-size:13.5px');
    return { subject: d.first ? `${d.to}’s bag is ready` : `You topped up ${d.to}’s bag`, html: layout(env, { pre: `Send ${d.to} the link so they can start choosing.`, eyebrow: 'Send a bag home', title: d.first ? `${d.to}’s bag is live` : 'Top-up received', body }), text: textOf(d.first ? `${d.to}’s bag is live` : 'Top-up received', [`Send ${d.to} this link: ${link}`, `Manage it: ${s}/#send-home`]) };
  }
  if (kind === 'ask') {
    const body = p(`${esc(d.to)} picked something that’s over the limit you set, so it waits for your OK.`) + items(env, d.items) + button('OK it or say not this time', `${s}/#send-home`);
    return { subject: `${d.to} wants to use the bag`, html: layout(env, { pre: `${d.to} picked ${d.items.map(i => i.name).join(', ')}.`, eyebrow: 'Send a bag home', title: `${d.to} wants to use the bag`, body }), text: textOf(`${d.to} wants to use the bag`, [d.items.map(i => i.name).join(', '), `OK it or say not this time: ${s}/#send-home`]) };
  }
  if (kind === 'howto') {
    // no card page yet: the team confirms the money by hand, then the bag goes live
    const lines = String(d.info || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
    const how = lines.length ? `<div style="background:${C.tile};border-radius:14px;padding:14px 16px;margin:4px 0 14px;font:500 14.5px/1.6 ${SANS};color:${C.ink}">${lines.map(esc).join('<br>')}</div>` : '';
    const waN = seller(env).wa.replace(/\D/g, ''), wa = waN ? button('Ask us on WhatsApp', `https://wa.me/${waN}?text=${encodeURIComponent(`Hello Nyasa202, I set up bag ${d.id} for ${d.to} (${d.amount}). How do I pay?`)}`, C.leaf) : '';
    const body = p(d.top ? `Here’s how to pay the ${esc(d.amount)} top-up for ${esc(d.to)}’s bag.` : `Thanks for setting up a bag for ${esc(d.to)}. One step left: pay ${esc(d.amount)}.`) + kv([['Bag', d.id], ['For', d.to], ['To pay', d.amount], ['Reference', d.id]]) + how
      + (lines.length ? '' : p('Reply to this email or message us and we’ll send you the payment details straight away.')) + wa
      + p(`Use <b>${esc(d.id)}</b> as the reference. As soon as the money lands we switch the bag on and email you the link for ${esc(d.to)}.`, 'font-size:13.5px') + p(`You can also tap “I’ve paid” in <a href="${s}/#send-home" style="color:${C.acc};font-weight:700">Send a bag home</a> so we look out for it.`, 'font-size:13.5px');
    return { subject: d.top ? `How to pay the top-up for ${d.to}` : `One step left: pay for ${d.to}’s bag`, html: layout(env, { pre: `Pay ${d.amount} with reference ${d.id}.`, eyebrow: 'Send a bag home', title: d.top ? `Top up ${d.to}’s bag` : `One step left for ${d.to}’s bag`, body }), text: textOf(`Pay ${d.amount} for ${d.to}’s bag`, [`Reference: ${d.id}`, ...lines, `Manage it: ${s}/#send-home`]) };
  }
  // monthly top-up
  if (!d.url) return bagEmail(env, 'howto', { ...d, top: true });
  const body = p(`It’s time for this month’s top-up for ${esc(d.to)}. Anything unspent stays in the bag.`) + kv([['Bag', d.id], ['This month', d.amount]]) + button(`Pay ${d.amount} securely`, d.url) + p('The link works for 48 hours. Pause or stop any time in Send a bag home.', 'font-size:13.5px');
  return { subject: `Top up ${d.to}’s bag for this month`, html: layout(env, { pre: `${d.amount} for ${d.to}’s bag. The link works for 48 hours.`, eyebrow: 'Send a bag home', title: `This month’s top-up for ${d.to}`, body }), text: textOf(`This month’s top-up for ${d.to}`, [d.amount, `Pay securely: ${d.url}`, 'The link works for 48 hours.']) };
}

export function laybyEmail(env, d) {
  const s = site(env), body = p(`The rest of your lay-by for order ${esc(d.id)} is due soon. Pay it from your orders whenever you’re ready.`) + kv([['Order', d.id], ['Left to pay', d.later], ['Due by', d.due]]) + button(`Pay ${d.later}`, `${s}/#account`);
  return { subject: `${d.id}: the rest is due soon`, html: layout(env, { pre: `${d.later} left on ${d.id}, due by ${d.due}.`, eyebrow: `Order ${d.id}`, title: 'The rest is due soon', body }), text: textOf('The rest is due soon', [`${d.later} left on ${d.id}, due by ${d.due}.`, `Pay it: ${s}/#account`]) };
}

// store updates (only to people who said yes); every one carries a one-tap unsubscribe link
export function newsEmail(env, { name, title, body, cta, url, unsubUrl, eyebrow }) {
  const s = site(env), link = /^https:\/\//.test(String(url || '')) ? url : s;
  const paras = String(body || '').split(/\n{2,}/).map(x => p(esc(x).replace(/\n/g, '<br>'))).join('');
  const html = layout(env, { pre: String(body || '').slice(0, 110), eyebrow: eyebrow || 'Nyasa202 news', title, body: (name ? p(`Hello ${esc(name)},`, 'color:' + C.ink + ';font-weight:600') : '') + paras + (cta ? button(cta, link) : ''),
    footHtml: `You get these because you said yes to store updates. <a href="${esc(unsubUrl)}" style="color:${C.ink};font-weight:700">Unsubscribe in one tap</a>` });
  return { subject: title, html, text: textOf(title, [name ? `Hello ${name},` : null, '', String(body || ''), cta ? `${cta}: ${link}` : null, '', `Unsubscribe: ${unsubUrl}`]), unsub: unsubUrl };
}
