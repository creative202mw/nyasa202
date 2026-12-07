// More Team Hub tools: quick WhatsApp replies, moving many orders at once, and a morning digest on Telegram.
import { one, all, run } from './db.js';
import { fail, now, str, jparse } from './util.js';
import { updateOrder } from './team.js';
import { team as telegram } from './notify.js';
import { rateOf, fxOverride } from './fx.js';
import { attention } from './team2.js';

/* ---------- quick replies ---------- */
// {name} {order} {total} {city} are filled in from the order when someone taps one
export const BUILTIN = [
  { id: 'b-remind', title: 'Payment reminder', text: 'Hello {name}, a friendly reminder that your Nyasa202 order {order} ({total}) is waiting for payment. Reply here if you need help paying.' },
  { id: 'b-bought', title: 'Order confirmed', text: 'Hello {name}, good news: your order {order} is confirmed and reserved for you. We will send you a photo once it is checked.' },
  { id: 'b-photo', title: 'Photo check', text: 'Hello {name}, here are the photos of your order {order}. Does everything look right?' },
  { id: 'b-late', title: 'Running late', text: 'Hello {name}, sorry, your order {order} is running a little late. We will update you as soon as it moves.' },
  { id: 'b-collect', title: 'Ready to collect', text: 'Hello {name}, your order {order} is in {city}. When can you collect it? We can also bring it to your door for a small fee.' },
  { id: 'b-thanks', title: 'Thank you', text: 'Thank you for shopping with Nyasa202, {name}! How do you like your order {order}? A photo of you wearing it would make our day.' }
];
export async function replies(env) { const r = await one(env, "SELECT v FROM meta WHERE k = 'replies'"); return { builtin: BUILTIN, mine: jparse(r && r.v, []) }; }
export async function saveReply(env, who, b) {
  const cur = (await replies(env)).mine;
  let next = cur;
  if (b.remove) next = cur.filter(x => x.id !== b.remove);
  else {
    const title = str(b.title, 40, { req: true, name: 'title' }), text = str(b.text, 600, { req: true, name: 'text' });
    const id = b.id && cur.some(x => x.id === b.id) ? b.id : 'r' + now().toString(36);
    next = [{ id, title, text, by: who, at: now() }, ...cur.filter(x => x.id !== id)].slice(0, 20);
  }
  await run(env, 'INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'replies', JSON.stringify(next));
  return replies(env);
}

/* ---------- many orders at once ---------- */
export async function bulkStatus(env, who, ids, status) {
  const list = [...new Set((Array.isArray(ids) ? ids : []).filter(x => /^NY-\d{5,8}$/.test(x)))].slice(0, 50);
  if (!list.length) fail(400, 'no_orders');
  if (!['bought', 'checked', 'on_the_way', 'ready', 'collected'].includes(status)) fail(400, 'bad_status');
  const done = [], failed = [];
  const told = [];
  for (const id of list) { try { const d = await updateOrder(env, who, id, { status }); done.push(id); if (d.told) told.push({ no: id, ...d.told }); } catch (e) { failed.push([id, e.code || 'error']); } }
  return { done, failed, told };
}

/* ---------- morning digest ---------- */
const IST = 3 * 3600e3;
const istDay = t => new Date(t + IST).toISOString().slice(0, 10);
const money = v => '$' + Number(v || 0).toLocaleString('en-GB', { maximumFractionDigits: 0 });
export async function digestText(env) {
  const t = now(), today = istDay(t), start = Date.parse(today + 'T00:00:00Z') - IST, yStart = start - 864e5;
  const paidQ = "status NOT IN ('cancelled','awaiting_payment')";
  const [y, counts, rq, rt, cust, att, srch, views] = await Promise.all([
    all(env, `SELECT usd FROM orders WHERE created >= ? AND created < ? AND ${paidQ}`, yStart, start),
    all(env, 'SELECT status, COUNT(*) n FROM orders GROUP BY status'),
    one(env, "SELECT COUNT(*) n FROM requests WHERE status IN ('new','looking')"),
    one(env, "SELECT COUNT(*) n FROM returns WHERE status = 'requested'"),
    one(env, 'SELECT COUNT(*) n FROM customers WHERE created >= ? AND created < ?', yStart, start),
    attention(env),
    all(env, 'SELECT q, SUM(n) n, MAX(zero) zero FROM search_stats WHERE day = ? GROUP BY q ORDER BY n DESC LIMIT 20', new Date(yStart + IST).toISOString().slice(0, 10)).catch(() => []),
    one(env, 'SELECT SUM(views) v, SUM(adds) a FROM product_stats WHERE day = ?', new Date(yStart + IST).toISOString().slice(0, 10)).catch(() => null)
  ]);
  const c = Object.fromEntries(counts.map(r => [r.status, r.n])), usd = y.reduce((a, r) => a + (r.usd || 0), 0), high = att.items.filter(i => i.level === 'high');
  const fx = await one(env, "SELECT v FROM meta WHERE k = 'fx'"), fxv = jparse(fx && fx.v, {}), auto = fxv.auto && fxv.auto.on, best = auto && fxv.auto.last && fxv.auto.last.best;
  const day = new Date(t + IST).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const lines = [
    `☀️ Nyasa202 · ${day}`,
    `Yesterday: ${y.length} paid order${y.length === 1 ? '' : 's'} · ${money(usd)}${cust && cust.n ? ` · ${cust.n} new customer${cust.n === 1 ? '' : 's'}` : ''}`,
    `To do: ${c.paid || 0} to buy · ${c.awaiting_payment || 0} waiting for payment · ${(rq && rq.n) || 0} request${(rq && rq.n) === 1 ? '' : 's'} to quote · ${(rt && rt.n) || 0} return${(rt && rt.n) === 1 ? '' : 's'}`,
    high.length ? `Urgent (${high.length}): ${high.slice(0, 3).map(i => i.title).join('; ')}` : 'Nothing urgent. 👌',
    `Rates: ₺${rateOf('TRY').toFixed(2)} per $1${auto ? ` (auto${best ? ', best: ' + best.name : ''})` : fxOverride('TRY') ? ' (fixed)' : ''} · MK ${Math.round(rateOf('MWK')).toLocaleString('en-GB')} per $1`
  ];
  if (views && views.v) lines.push(`Shoppers: ${views.v} item opens, ${views.a || 0} bag adds${srch.length ? ` · top search “${srch[0].q}”` : ''}`);
  const zero = srch.filter(s => s.zero).slice(0, 3);
  if (zero.length) lines.push(`Searched, not found: ${zero.map(s => '“' + s.q + '”').join(', ')}`);
  lines.push(`${(env.SITE_URL || 'https://www.creativeincmw.com').replace(/\/$/, '')}/team`);
  return lines.join('\n');
}
export async function digestState(env) { const r = await one(env, "SELECT v FROM meta WHERE k = 'digest'"); const d = jparse(r && r.v, {}); return { on: d.on !== false, last: d.last || null }; }
async function digestSave(env, d) { await run(env, 'INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'digest', JSON.stringify(d)); }
export async function digestSet(env, on) { const d = await digestState(env); d.on = !!on; await digestSave(env, d); return d; }
export async function digestSend(env) { const text = await digestText(env), r = await telegram(env, text); return { ...r, text }; }
// the hourly job: once a day, in the 08:00 hour Istanbul time
export async function digestHourly(env) {
  const t = now(), h = new Date(t + IST).getUTCHours(); if (h !== 8) return null;
  const d = await digestState(env), today = istDay(t); if (!d.on || d.last === today) return null;
  await digestSave(env, { ...d, last: today });
  return digestSend(env);
}

/* ---------- spreadsheets ---------- */
// every cell quoted; a cell that starts like a formula gets a leading apostrophe so Excel never runs it
const cell = v => { let s = v == null ? '' : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
const csv = rows => '﻿' + rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';
const iso = t => t ? new Date(t + IST).toISOString().replace('T', ' ').slice(0, 16) : '';
const tel = v => String(v || '').replace(/^\+/, ''); // a leading + would make Excel read the number as a sum
export async function exportCsv(env, kind, url) {
  const days = Math.min(730, Math.max(1, +url.searchParams.get('days') || 90)), since = now() - days * 864e5;
  if (kind === 'orders') {
    const rows = await all(env, 'SELECT o.id, o.created, o.status, o.region, o.cur, o.total, o.usd, o.buyer, o.delivery, o.items, c.try AS cost_try, c.usd AS cost_usd FROM orders o LEFT JOIN order_costs c ON c.order_id = o.id WHERE o.created > ? ORDER BY o.created DESC LIMIT 5000', since);
    return csv([['Order', 'Placed (Istanbul)', 'Status', 'Region', 'Currency', 'Total', 'Dollar value', 'Paid supplier (TRY)', 'Paid supplier (USD)', 'Profit (USD)', 'Customer', 'Phone (country code first)', 'City', 'Items'],
      ...rows.map(r => { const b = jparse(r.buyer, {}), d = jparse(r.delivery, {});
        return [r.id, iso(r.created), r.status, r.region, r.cur, Number(r.total || 0).toFixed(r.cur === 'MWK' ? 0 : 2), (r.usd || 0).toFixed(2), r.cost_try != null ? r.cost_try.toFixed(2) : '', r.cost_usd != null ? r.cost_usd.toFixed(2) : '', r.cost_usd != null ? ((r.usd || 0) - r.cost_usd).toFixed(2) : '', b.name || '', tel(b.phone), d.where || '', jparse(r.items, []).map(i => `${i.name}${i.opt ? ' (' + i.opt + ')' : ''} x${i.qty}`).join('; ')]; })]);
  }
  if (kind === 'customers') {
    const rows = await all(env, `SELECT c.id, c.name, c.email, c.phone, c.region, c.created, (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id AND o.status NOT IN ('cancelled','awaiting_payment')) AS orders, (SELECT COALESCE(SUM(o.usd),0) FROM orders o WHERE o.customer_id = c.id AND o.status NOT IN ('cancelled','awaiting_payment')) AS spent, COALESCE(p.mail_opt,0) AS mail, COALESCE(p.wa_opt,0) AS wa FROM customers c LEFT JOIN customer_prefs p ON p.customer_id = c.id WHERE c.deleted IS NULL ORDER BY c.created DESC LIMIT 5000`);
    return csv([['Customer', 'Name', 'Email', 'Phone (country code first)', 'Region', 'Joined (Istanbul)', 'Paid orders', 'Spent (USD)', 'Email updates', 'WhatsApp updates'],
      ...rows.map(r => [r.id, r.name || '', r.email || '', tel(r.phone), r.region || '', iso(r.created), r.orders, (r.spent || 0).toFixed(2), r.mail ? 'yes' : 'no', r.wa ? 'yes' : 'no'])]);
  }
  fail(404, 'not_found');
}
