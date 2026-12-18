// The team hub's working tools: who's here, roles, comments with @mentions, who's on what, what needs attention,
// the activity log, insights, customer detail and store-update campaigns. Every caller has already passed requireTeam.
import { one, all, run, log } from './db.js';
import { fail, now, str, jparse } from './util.js';
import { orderOut, LABEL } from './commerce.js';
import { money } from './pricing.js';
import { sendMailBatch, team as telegram } from './notify.js';
import { newsEmail } from './emails.js';
import { whatsapp, waReady } from './whatsapp.js';
import { cleanPhoto, prefsOf, unsubLink, INTERESTS } from './members.js';

const DAY = 864e5, ROLES = ['owner', 'manager', 'staff'];
const teamList = env => String(env.TEAM_EMAILS || '').toLowerCase().split(/[,\s]+/).filter(Boolean);
const ACCENTS = ['#2350D8', '#17804F', '#C4421B', '#7A3FD1', '#0E7C86', '#B7791F', '#D6336C', '#0E2A2D'];

/* ---------- people ---------- */
function shape(env, m, email) {
  const owner = teamList(env)[0] === email;
  return { email, name: (m && m.name) || '', photo: (m && m.photo) || null, accent: (m && m.accent) || ACCENTS[[...email].reduce((a, c) => a + c.charCodeAt(0), 0) % ACCENTS.length],
    theme: (m && m.theme) || 'auto', role: owner ? 'owner' : (m && ROLES.includes(m.role) && m.role !== 'owner' ? m.role : 'staff'), lastSeen: (m && m.last_seen) || null, page: (m && m.last_page) || null };
}
export async function member(env, email) { return shape(env, await one(env, 'SELECT * FROM team_members WHERE email = ?', email), email); }
export async function requireRole(env, email, roles) { const m = await member(env, email); if (!roles.includes(m.role)) fail(403, 'not_allowed', 'Ask the owner'); return m; }

// called every minute by each open hub: marks you as here and returns everyone (online = seen in the last 2 minutes)
export async function heartbeat(env, email, page) {
  const t = now();
  await run(env, 'INSERT INTO team_members (email, last_seen, last_page, created) VALUES (?,?,?,?) ON CONFLICT(email) DO UPDATE SET last_seen = excluded.last_seen, last_page = excluded.last_page', email, t, str(page || '', 30), t);
  return people(env, email);
}
export async function people(env, me) {
  const rows = await all(env, 'SELECT * FROM team_members'), by = Object.fromEntries(rows.map(r => [r.email, r]));
  const list = teamList(env).map(e => shape(env, by[e], e)).map(m => ({ ...m, online: !!m.lastSeen && now() - m.lastSeen < 120e3 }));
  const notes = await all(env, 'SELECT id, kind, ref, text, by, at, read FROM team_notes WHERE email = ? ORDER BY at DESC LIMIT 30', me);
  return { me: list.find(m => m.email === me) || shape(env, null, me), team: list, notes, unread: notes.filter(n => !n.read).length };
}
export async function saveProfile(env, email, b) {
  const m = await member(env, email);
  const name = b.name != null ? str(b.name, 40) : m.name, photo = b.photo !== undefined ? cleanPhoto(b.photo, 200 * 1024) : m.photo;
  const accent = b.accent != null ? (/^#[0-9a-fA-F]{6}$/.test(b.accent) ? b.accent : fail(400, 'bad_colour')) : m.accent, theme = b.theme != null ? (['auto', 'light', 'dark'].includes(b.theme) ? b.theme : 'auto') : m.theme;
  await run(env, 'INSERT INTO team_members (email, name, photo, accent, theme, created) VALUES (?,?,?,?,?,?) ON CONFLICT(email) DO UPDATE SET name = excluded.name, photo = excluded.photo, accent = excluded.accent, theme = excluded.theme', email, name, photo, accent, theme, now());
  return people(env, email);
}
export async function setRole(env, who, email, role) {
  await requireRole(env, who, ['owner']);
  email = String(email || '').toLowerCase(); if (!teamList(env).includes(email)) fail(404, 'not_on_team');
  if (!['manager', 'staff'].includes(role)) fail(400, 'bad_role'); if (teamList(env)[0] === email) fail(400, 'owner_is_fixed');
  await run(env, 'INSERT INTO team_members (email, role, created) VALUES (?,?,?) ON CONFLICT(email) DO UPDATE SET role = excluded.role', email, role, now());
  await log(env, who, 'team.role', email, { role }); return people(env, who);
}
export async function notesRead(env, email) { await run(env, 'UPDATE team_notes SET read = 1 WHERE email = ?', email); return { ok: true }; }

/* ---------- comments, @mentions and who's on it ---------- */
const REF = /^(NY-\d{5,8}|RQ\d{6}|C[A-Za-z0-9_-]{8,16}|R[A-Z0-9]{8}|B[A-Z0-9]{10})$/;
const cleanRef = r => { r = String(r || ''); if (!REF.test(r)) fail(400, 'bad_ref'); return r; };
export async function comments(env, ref) {
  ref = cleanRef(ref);
  const list = await all(env, 'SELECT id, author, body, at FROM comments WHERE ref = ? ORDER BY at ASC LIMIT 200', ref), claim = await one(env, 'SELECT email, at FROM claims WHERE ref = ?', ref);
  return { ref, comments: list, claim: claim || null };
}
export async function addComment(env, who, ref, text) {
  ref = cleanRef(ref); const body = str(text, 1500, { req: true, name: 'comment' });
  await run(env, 'INSERT INTO comments (ref, author, body, at) VALUES (?,?,?,?)', ref, who, body, now());
  // @name or @email-start mentions a teammate: they get a note in the hub and a Telegram ping
  const names = [...body.matchAll(/@([\p{L}\d._-]{2,40})/gu)].map(m => m[1].toLowerCase());
  if (names.length) {
    const ppl = (await people(env, who)).team, me = await member(env, who), hit = new Set();
    for (const n of names) for (const p of ppl) if (p.email !== who && (p.email.split('@')[0] === n || p.email.startsWith(n) || (p.name && p.name.toLowerCase().split(/\s+/)[0] === n))) hit.add(p.email);
    for (const e of hit) await run(env, 'INSERT INTO team_notes (email, kind, ref, text, by, at) VALUES (?,?,?,?,?,?)', e, 'mention', ref, body.slice(0, 300), who, now());
    if (hit.size) await telegram(env, `💬 ${me.name || who} mentioned ${[...hit].map(e => ppl.find(p => p.email === e).name || e).join(', ')} on ${ref}: ${body.slice(0, 200)}`).catch(() => {});
  }
  await log(env, who, 'comment.added', ref, { len: body.length });
  return comments(env, ref);
}
export async function claim(env, who, ref, on) {
  ref = cleanRef(ref);
  if (on) await run(env, 'INSERT INTO claims (ref, email, at) VALUES (?,?,?) ON CONFLICT(ref) DO UPDATE SET email = excluded.email, at = excluded.at', ref, who, now());
  else await run(env, 'DELETE FROM claims WHERE ref = ?', ref);
  await log(env, who, on ? 'claim.on' : 'claim.off', ref); return comments(env, ref);
}
export async function claimsMap(env) { return Object.fromEntries((await all(env, 'SELECT ref, email FROM claims')).map(c => [c.ref, c.email])); }
export async function commentCounts(env) { return Object.fromEntries((await all(env, 'SELECT ref, COUNT(*) AS n FROM comments GROUP BY ref')).map(c => [c.ref, c.n])); }

/* ---------- needs attention: everything overdue, oldest first ---------- */
export async function attention(env) {
  const t = now(), items = [], h = x => Math.round((t - x) / 36e5);
  const add = (level, ref, title, why, at, tab) => items.push({ level, ref, title, why, at, tab });
  for (const r of await all(env, "SELECT id, status, buyer, updated, created, hold FROM orders WHERE status IN ('paid','bought','checked','on_the_way','ready','awaiting_payment','awaiting_ok')")) {
    const by = jparse(r.buyer, {}).name || 'Customer', age = t - r.updated;
    if (r.status === 'paid' && age > 24 * 36e5) add(age > 48 * 36e5 ? 'high' : 'mid', r.id, `${r.id} paid ${h(r.updated)} h ago, not bought yet`, `${by} is waiting. Buy it or tell them why.`, r.updated, 'orders');
    if (r.status === 'bought' && age > 4 * DAY) add('mid', r.id, `${r.id} bought ${Math.round(age / DAY)} days ago, not checked`, 'Check it and send the photo.', r.updated, 'orders');
    if (r.status === 'checked' && age > 3 * DAY) add('mid', r.id, `${r.id} checked but not sent`, 'Send it with the next parcel.', r.updated, 'orders');
    if (r.status === 'on_the_way' && age > 14 * DAY) add('high', r.id, `${r.id} on the way for ${Math.round(age / DAY)} days`, 'Chase the parcel and update the customer.', r.updated, 'orders');
    if (r.status === 'ready' && age > 5 * DAY) add('mid', r.id, `${r.id} waiting in the city for ${Math.round(age / DAY)} days`, `Call ${by} to collect or arrange delivery.`, r.updated, 'orders');
    if (r.status === 'awaiting_payment' && t - r.created > 30 * 36e5) add('low', r.id, `${r.id} unpaid for ${h(r.created)} h`, 'Cancels itself at 48 h. A reminder on WhatsApp may save it.', r.created, 'orders');
    if (r.status === 'awaiting_ok' && age > 24 * 36e5) add('mid', r.id, `${r.id} waiting for the gift-bag owner`, 'Remind the sender to approve it.', r.updated, 'orders');
  }
  for (const p of await all(env, "SELECT p.ref, p.amount, p.currency, p.created, b.sender, n.says FROM payments p JOIN bags b ON b.id = p.ref LEFT JOIN pay_notes n ON n.pay_id = p.id WHERE p.link_id = 'manual' AND p.status = 'open' AND p.kind = 'bag_topup'")) {
    const who = jparse(p.sender, {}).name || 'A sender';
    add(p.says || t - p.created > 24 * 36e5 ? 'high' : 'mid', p.ref, p.says ? `${who} says they paid ${p.currency} ${p.amount} for bag ${p.ref}` : `Bag ${p.ref}: ${p.currency} ${p.amount} waiting for payment`, p.says ? 'Check the account, then tap Payment received to switch it on.' : 'When the money lands, tap Payment received. Or send them how to pay again.', p.created, 'bags');
  }
  for (const r of await all(env, "SELECT id, name, created, status FROM requests WHERE status IN ('new','looking')")) if (t - r.created > 12 * 36e5) add(t - r.created > 36 * 36e5 ? 'high' : 'mid', r.id, `Request ${r.id} from ${r.name} has no quote`, `${h(r.created)} h old. Quote it or say it can't be found.`, r.created, 'requests');
  for (const r of await all(env, "SELECT id, order_id, created FROM returns WHERE status = 'requested'")) add(t - r.created > DAY ? 'high' : 'mid', r.id, `Return ${r.id} for ${r.order_id} needs an answer`, 'Customers are promised a reply within one working day.', r.created, 'returns');
  const tg = await one(env, "SELECT v FROM meta WHERE k = 'telegram'"), tgv = tg ? jparse(tg.v, null) : null;
  if (tgv && !tgv.ok) add('high', 'telegram', 'Team alerts are failing', tgv.err || 'Telegram refused the last alert', tgv.at, 'today');
  const fx = await one(env, "SELECT v FROM meta WHERE k = 'fx'"), fxv = fx ? jparse(fx.v, null) : null;
  const mwkAt = fxv && fxv.rates && fxv.rates.MWK ? Math.max(0, ...(fxv.hist || []).filter(e => e.k === 'MWK').map(e => e.at)) || fxv.at : 0;
  if (!mwkAt) add('low', 'fx', 'Kwacha rate not set yet', 'The shop uses the catalog rate. Set today’s rate in Rates.', 0, 'rates');
  else if (t - mwkAt > 7 * DAY) add('low', 'fx', `Kwacha rate last set ${Math.round((t - mwkAt) / DAY)} days ago`, 'Check it still matches the market.', mwkAt, 'rates');
  const la = fxv && fxv.auto && fxv.auto.last;
  if (fxv && fxv.auto && fxv.auto.on && la && la.result === 'held') add('high', 'lira', 'Lira rate jump waiting for you', `Best buyer now ${la.best ? la.best.name : ''}. Check it and tap Apply.`, la.at, 'rates');
  const nc = await one(env, "SELECT COUNT(*) AS n FROM orders o WHERE status IN ('bought','checked','on_the_way','ready','collected') AND updated > ? AND NOT EXISTS (SELECT 1 FROM order_costs c WHERE c.order_id = o.id)", t - 30 * DAY);
  if (nc && nc.n >= 3) add('low', 'costs', `${nc.n} bought orders have no purchase cost`, 'Type what you paid in each order to see your real profit in Insights.', t, 'orders');
  const rank = { high: 0, mid: 1, low: 2 };
  return { items: items.sort((a, b) => rank[a.level] - rank[b.level] || a.at - b.at) };
}

/* ---------- activity log ---------- */
export async function activity(env, url) {
  const who = url.searchParams.get('who'), kind = url.searchParams.get('kind'), before = +url.searchParams.get('before') || now() + 1;
  const where = ['at < ?'], args = [before];
  if (who === 'team') where.push("actor LIKE '%@%'"); else if (who === 'customers') where.push("actor NOT LIKE '%@%'"); else if (who) { where.push('actor = ?'); args.push(str(who, 80)); }
  if (kind) { where.push('kind LIKE ?'); args.push(str(kind, 30) + '%'); }
  const rows = await all(env, `SELECT id, at, actor, kind, ref, data FROM events WHERE ${where.join(' AND ')} ORDER BY at DESC LIMIT 80`, ...args);
  return { events: rows.map(r => ({ ...r, data: jparse(r.data, null) })) };
}

/* ---------- insights ---------- */
export async function insights(env, url) {
  const days = Math.min(365, Math.max(7, +url.searchParams.get('days') || 30)), t = now(), since = t - days * DAY, prevSince = since - days * DAY;
  const paid = "status NOT IN ('cancelled','awaiting_payment')";
  const rows = await all(env, `SELECT id, cur, total, usd, gift_usd, items, delivery, totals, created, customer_id FROM orders WHERE created > ? AND ${paid}`, prevSince);
  const cur = rows.filter(r => r.created > since), prev = rows.filter(r => r.created <= since);
  const usdOf = rs => rs.reduce((a, r) => a + (r.usd || 0), 0);
  // the dollars actually collected: kwacha at the rate it was priced at, card and dollar orders as they are
  const daily = Array.from({ length: days }, (_, i) => ({ d: new Date(since + (i + 1) * DAY).toISOString().slice(0, 10), usd: 0, n: 0 }));
  for (const r of cur) { const i = Math.min(days - 1, Math.floor((r.created - since) / DAY)); daily[i].usd += r.usd || 0; daily[i].n++; }
  const prod = {}, cities = {}, curs = {};
  for (const r of cur) {
    for (const it of jparse(r.items, [])) { const p = prod[it.id] || (prod[it.id] = { id: it.id, name: it.name, qty: 0, usd: 0 }); p.qty += it.qty; p.usd += it.usd || 0; }
    const w = jparse(r.delivery, {}).where || '—'; cities[w] = (cities[w] || 0) + 1;
    const c = curs[r.cur] || (curs[r.cur] = { cur: r.cur, total: 0, n: 0, usd: 0 }); c.total += r.total; c.n++; c.usd += r.usd || 0;
  }
  const fmtCur = Object.values(curs).map(c => ({ ...c, totalText: money(c.cur).fmt(c.total) }));
  const started = await one(env, 'SELECT COUNT(*) AS n FROM orders WHERE created > ?', since), cancelled = await one(env, "SELECT COUNT(*) AS n FROM orders WHERE created > ? AND status = 'cancelled'", since);
  const rq = await all(env, 'SELECT status FROM requests WHERE created > ?', since), cust = await one(env, 'SELECT COUNT(*) AS n FROM customers WHERE created > ? AND deleted IS NULL', since);
  const repeat = Object.values(cur.reduce((a, r) => { if (r.customer_id) a[r.customer_id] = (a[r.customer_id] || 0) + 1; return a; }, {})).filter(n => n > 1).length;
  const subs = await one(env, 'SELECT SUM(mail_opt) AS mail, SUM(wa_opt) AS wa FROM customer_prefs');
  // profit on orders where the team typed what it paid
  const costs = Object.fromEntries((await all(env, 'SELECT order_id, usd FROM order_costs WHERE order_id IN (SELECT id FROM orders WHERE created > ?)', prevSince)).map(c => [c.order_id, c.usd]));
  const prof = rs => { const w = rs.filter(r => costs[r.id] != null), sales = usdOf(w), cost = w.reduce((a, r) => a + costs[r.id], 0); return { n: w.length, of: rs.length, sales, cost, profit: sales - cost, margin: sales ? (sales - cost) / sales : null }; };
  const bought = cur.filter(r => !costs[r.id]).length;
  return { days, orders: cur.length, ordersPrev: prev.length, usd: usdOf(cur), usdPrev: usdOf(prev), aov: cur.length ? usdOf(cur) / cur.length : 0, daily,
    started: started.n, cancelled: cancelled.n, paidRate: started.n ? cur.length / started.n : 0, newCustomers: cust.n, repeatCustomers: repeat,
    top: Object.values(prod).sort((a, b) => b.qty - a.qty).slice(0, 8), cities: Object.entries(cities).sort((a, b) => b[1] - a[1]), currencies: fmtCur,
    requests: { total: rq.length, quoted: rq.filter(r => ['quoted', 'accepted', 'declined', 'done'].includes(r.status)).length, accepted: rq.filter(r => ['accepted', 'done'].includes(r.status)).length },
    subscribers: { mail: (subs && subs.mail) || 0, wa: (subs && subs.wa) || 0 }, profit: prof(cur), profitPrev: prof(prev), noCost: bought };
}

/* ---------- one customer ---------- */
export async function customerDetail(env, id) {
  const c = await one(env, 'SELECT id, email, name, phone, region, pickup, created, last_seen FROM customers WHERE id = ? AND deleted IS NULL', str(id, 40)); if (!c) fail(404, 'not_found');
  const orders = await all(env, 'SELECT * FROM orders WHERE customer_id = ? ORDER BY created DESC LIMIT 50', c.id), prefs = await prefsOf(env, c.id);
  const reqs = await all(env, 'SELECT id, descr, status, created, quote FROM requests WHERE customer_id = ? ORDER BY created DESC LIMIT 20', c.id);
  const spent = orders.filter(o => !['cancelled', 'awaiting_payment'].includes(o.status)).reduce((a, o) => a + (o.usd || 0), 0);
  return { customer: c, prefs: { photo: prefs.photo, interests: prefs.interests, mail: prefs.mail, wa: prefs.wa, optAt: prefs.optAt, saved: prefs.saved.length }, orders: orders.map(r => orderOut(r)), requests: reqs, spentUsd: spent, ...(await comments(env, c.id)) };
}

/* ---------- store updates ---------- */
function audienceSql(a) {
  const where = ['c.deleted IS NULL', 'c.email IS NOT NULL'], args = [];
  if (a.region === 'MW' || a.region === 'ZW') { where.push('c.region = ?'); args.push(a.region); }
  if (Array.isArray(a.interests) && a.interests.length) { where.push('(' + a.interests.map(() => 'p.interests LIKE ?').join(' OR ') + ')'); a.interests.forEach(i => args.push('%"' + i + '"%')); }
  if (a.buyers === 'yes') where.push("EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status NOT IN ('cancelled','awaiting_payment'))");
  if (a.buyers === 'no') where.push("NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status NOT IN ('cancelled','awaiting_payment'))");
  return { where: where.join(' AND '), args };
}
const cleanAudience = a => ({ region: ['MW', 'ZW'].includes(a && a.region) ? a.region : 'all', interests: Array.isArray(a && a.interests) ? a.interests.filter(i => INTERESTS.includes(i)) : [], buyers: ['yes', 'no'].includes(a && a.buyers) ? a.buyers : 'all' });
export async function audienceCount(env, a) {
  const { where, args } = audienceSql(cleanAudience(a));
  const r = await one(env, `SELECT SUM(p.mail_opt) AS mail, SUM(CASE WHEN p.wa_opt = 1 AND c.phone IS NOT NULL THEN 1 ELSE 0 END) AS wa, COUNT(*) AS members FROM customers c LEFT JOIN customer_prefs p ON p.customer_id = c.id WHERE ${where}`, ...args);
  return { mail: (r && r.mail) || 0, wa: (r && r.wa) || 0, members: (r && r.members) || 0 };
}
export async function campaigns(env) {
  const list = await all(env, 'SELECT * FROM campaigns ORDER BY created DESC LIMIT 50');
  return { campaigns: list.map(c => ({ ...c, audience: jparse(c.audience, {}), channels: jparse(c.channels, []), stats: jparse(c.stats, {}) })), whatsapp: waReady(env), email: !!env.RESEND_API_KEY, interests: INTERESTS };
}
export async function saveCampaign(env, who, id, b) {
  await requireRole(env, who, ['owner', 'manager']);
  const title = str(b.title, 90, { req: true, name: 'title' }), body = str(b.body, 1500, { req: true, name: 'message' }), cta = str(b.cta || '', 30), url = b.url ? (/^https:\/\//.test(b.url) ? str(b.url, 300) : fail(400, 'bad_link')) : '';
  const audience = JSON.stringify(cleanAudience(b.audience || {})), channels = JSON.stringify((Array.isArray(b.channels) ? b.channels : ['email']).filter(c => ['email', 'whatsapp'].includes(c))), inapp = b.inapp === false ? 0 : 1;
  if (id) { const c = await one(env, 'SELECT status FROM campaigns WHERE id = ?', +id); if (!c) fail(404, 'not_found'); if (c.status !== 'draft') fail(400, 'already_sent'); await run(env, 'UPDATE campaigns SET title = ?, body = ?, cta = ?, url = ?, audience = ?, channels = ?, inapp = ? WHERE id = ?', title, body, cta, url, audience, channels, inapp, +id); }
  else { const r = await run(env, "INSERT INTO campaigns (title, body, cta, url, audience, channels, inapp, status, by, created) VALUES (?,?,?,?,?,?,?,'draft',?,?)", title, body, cta, url, audience, channels, inapp, who, now()); id = r.meta && r.meta.last_row_id; }
  return campaigns(env);
}
// sends the next batch; the hub keeps calling until nothing is left. test: true sends only to the person pressing it.
export async function sendCampaign(env, who, id, test) {
  await requireRole(env, who, ['owner', 'manager']);
  const c = await one(env, 'SELECT * FROM campaigns WHERE id = ?', +id); if (!c) fail(404, 'not_found');
  const channels = jparse(c.channels, ['email']), a = cleanAudience(jparse(c.audience, {}));
  if (test) { const m = newsEmail(env, { name: 'there', title: '[Test] ' + c.title, body: c.body, cta: c.cta, url: c.url, unsubUrl: (env.SITE_URL || '') + '/' }); await sendMailBatch(env, [{ to: who, ...m }]); return { test: true }; }
  if (c.status === 'draft') await run(env, "UPDATE campaigns SET status = 'sending', sent_at = ? WHERE id = ?", now(), c.id);
  const { where, args } = audienceSql(a), stats = jparse(c.stats, {}) || {};
  let sent = { email: 0, whatsapp: 0 };
  if (channels.includes('email')) {
    const list = await all(env, `SELECT c.id, c.email, c.name FROM customers c JOIN customer_prefs p ON p.customer_id = c.id WHERE p.mail_opt = 1 AND ${where} AND NOT EXISTS (SELECT 1 FROM campaign_sends s WHERE s.campaign_id = ? AND s.customer_id = c.id AND s.channel = 'email') LIMIT 300`, ...args, c.id);
    if (list.length) {
      const mails = []; for (const r of list) mails.push({ to: r.email, ...newsEmail(env, { name: String(r.name || '').split(' ')[0], title: c.title, body: c.body, cta: c.cta, url: c.url, unsubUrl: await unsubLink(env, r.id) }) });
      await sendMailBatch(env, mails);
      for (const r of list) await run(env, 'INSERT OR IGNORE INTO campaign_sends (campaign_id, customer_id, channel, at) VALUES (?,?,?,?)', c.id, r.id, 'email', now());
      sent.email = list.length;
    }
  }
  if (channels.includes('whatsapp') && waReady(env)) {
    const list = await all(env, `SELECT c.id, c.phone, c.name FROM customers c JOIN customer_prefs p ON p.customer_id = c.id WHERE p.wa_opt = 1 AND c.phone IS NOT NULL AND ${where} AND NOT EXISTS (SELECT 1 FROM campaign_sends s WHERE s.campaign_id = ? AND s.customer_id = c.id AND s.channel = 'whatsapp') LIMIT 40`, ...args, c.id);
    for (const r of list) { await whatsapp(env, r.phone, 'news', [String(r.name || '').split(' ')[0] || 'there', c.title, c.body.slice(0, 600)]).catch(() => {}); await run(env, 'INSERT OR IGNORE INTO campaign_sends (campaign_id, customer_id, channel, at) VALUES (?,?,?,?)', c.id, r.id, 'whatsapp', now()); }
    sent.whatsapp = list.length;
  }
  stats.email = (stats.email || 0) + sent.email; stats.whatsapp = (stats.whatsapp || 0) + sent.whatsapp;
  const left = await audienceLeft(env, c.id, channels, where, args);
  const done = left.email === 0 && (left.whatsapp === 0 || !waReady(env));
  await run(env, 'UPDATE campaigns SET stats = ?, status = ? WHERE id = ?', JSON.stringify(stats), done ? 'sent' : 'sending', c.id);
  if (done && c.status !== 'sent') { await log(env, who, 'campaign.sent', String(c.id), stats); await telegram(env, `📣 "${c.title}" sent by ${who}: ${stats.email || 0} emails, ${stats.whatsapp || 0} WhatsApp messages.`).catch(() => {}); }
  return { sent, left, done, stats };
}
async function audienceLeft(env, id, channels, where, args) {
  const n = async ch => { const r = await one(env, `SELECT COUNT(*) AS n FROM customers c JOIN customer_prefs p ON p.customer_id = c.id WHERE ${ch === 'email' ? 'p.mail_opt = 1' : 'p.wa_opt = 1 AND c.phone IS NOT NULL'} AND ${where} AND NOT EXISTS (SELECT 1 FROM campaign_sends s WHERE s.campaign_id = ? AND s.customer_id = c.id AND s.channel = ?)`, ...args, id, ch); return r ? r.n : 0; };
  return { email: channels.includes('email') ? await n('email') : 0, whatsapp: channels.includes('whatsapp') ? await n('whatsapp') : 0 };
}
export async function deleteCampaign(env, who, id) { await requireRole(env, who, ['owner', 'manager']); const c = await one(env, 'SELECT status FROM campaigns WHERE id = ?', +id); if (!c) fail(404, 'not_found'); if (c.status !== 'draft') fail(400, 'already_sent'); await run(env, 'DELETE FROM campaigns WHERE id = ?', +id); return campaigns(env); }
export { LABEL };
