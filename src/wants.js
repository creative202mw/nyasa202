// The shop learns from searches. Every search is counted anonymously (inv.js); a signed-in shopper's searches that
// found little are also kept for 60 days, so the moment the team adds a matching item to the shop they're told.
// The team hears when a search keeps finding nothing, and the shop's "trending" chips and rows follow real searches.
import { one, all, run } from './db.js';
import { now, jparse } from './util.js';
import { cleanQuery } from './inv.js';
import { requireCustomer } from './auth.js';
import { notify } from './members.js';
import { sendMail, team } from './notify.js';
import { offerEmail } from './emails.js';

const DAY = 864e5, KEEP = 60 * DAY;
const words = q => String(q || '').toLowerCase().split(/\s+/).filter(w => w.length > 1).map(w => w.replace(/([^s])s$/, '$1'));
export const hits = (q, hay) => { const w = words(q), h = String(hay || '').toLowerCase(); return w.length > 0 && w.every(x => h.includes(x)); };
const firstName = n => String(n || '').trim().split(/\s+/)[0] || '';

export async function addWant(env, req, b) {
  const c = await requireCustomer(env, req);
  const q = cleanQuery(b && b.q); if (!q || q.length < 2) return { ok: true };
  await run(env, 'INSERT INTO wants (cid, q, n, at) VALUES (?,?,?,?) ON CONFLICT(cid, q) DO UPDATE SET n = excluded.n, at = excluded.at', c.id, q, Math.max(0, Math.min(99, Math.floor(+(b && b.n) || 0))), now());
  await run(env, 'DELETE FROM wants WHERE cid = ? AND q NOT IN (SELECT q FROM wants WHERE cid = ? ORDER BY at DESC LIMIT 20)', c.id, c.id);
  return { ok: true };
}
export async function forgetWants(env, cid) { await run(env, 'DELETE FROM wants WHERE cid = ?', cid); }

// an item was added to the shop for everyone: tell each shopper who searched for it and found little
export async function tellWaiting(env, o) {
  const rows = await all(env, 'SELECT w.cid, w.q, c.email, c.name FROM wants w JOIN customers c ON c.id = w.cid WHERE w.at > ? AND c.deleted IS NULL', now() - KEEP);
  const hay = [o.name, o.brand, o.q, o.sub, o.cat].join(' '), done = new Set(); let n = 0;
  for (const w of rows) {
    if (!hits(w.q, hay)) continue;
    await run(env, 'DELETE FROM wants WHERE cid = ? AND q = ?', w.cid, w.q);
    if (done.has(w.cid)) continue; done.add(w.cid); n++;
    await notify(env, w.cid, 'found', `“${w.q}” is in the shop now`, `${o.name} just arrived. Tap to see it.`, o.id);
    if (w.email) await sendMail(env, { to: w.email, ...offerEmail(env, { name: firstName(w.name), item: o.name, id: o.id, photo: `/i/${o.id}/1.jpg?w=400&v=${o.rev || 1}`, q: w.q }) }).catch(() => {});
  }
  return n;
}
// how many shoppers are waiting for each search (Team Hub → Finds)
export async function waiting(env) { return Object.fromEntries((await all(env, 'SELECT q, COUNT(*) AS n FROM wants WHERE at > ? GROUP BY q', now() - KEEP)).map(r => [r.q, r.n])); }

// what people search for and bag this week, for the shop's trending chips and "Popular this week" row
let TR = { at: 0, v: null };
export async function trending(env) {
  if (TR.v && Date.now() - TR.at < 10 * 60e3) return TR.v;
  const since = new Date(now() - 7 * DAY).toISOString().slice(0, 10);
  const terms = (await all(env, 'SELECT q, SUM(n) AS n FROM search_stats WHERE day >= ? GROUP BY q HAVING MAX(zero) = 0 ORDER BY n DESC LIMIT 24', since).catch(() => [])).filter(r => /^[\p{L}\d][\p{L}\d '&-]{1,22}$/u.test(r.q)).map(r => [r.q, r.n]);
  const items = (await all(env, 'SELECT id, SUM(adds) * 3 + SUM(saves) * 2 + SUM(views) AS s FROM product_stats WHERE day >= ? GROUP BY id ORDER BY s DESC LIMIT 24', since).catch(() => [])).filter(r => r.s > 0).map(r => r.id);
  TR = { at: Date.now(), v: { terms, items } }; return TR.v;
}

// the hourly job: tell the team when a search keeps finding nothing; forget old searches
export async function demandHourly(env) {
  await run(env, 'DELETE FROM wants WHERE at < ?', now() - KEEP).catch(() => {});
  const since = new Date(now() - 7 * DAY).toISOString().slice(0, 10);
  const rows = await all(env, 'SELECT q, SUM(n) AS n FROM search_stats WHERE day >= ? AND zero = 1 GROUP BY q HAVING SUM(n) >= 5 ORDER BY n DESC LIMIT 20', since).catch(() => []);
  if (!rows.length) return 0;
  const m = await one(env, "SELECT v FROM meta WHERE k = 'demand'"), seen = jparse(m && m.v, {}); let sent = 0;
  const wait = await waiting(env);
  for (const r of rows) {
    if (seen[r.q] && now() - seen[r.q] < 14 * DAY) continue;
    if (sent >= 3) break;
    seen[r.q] = now(); sent++;
    await team(env, `🔎 ${r.n} searches for “${r.q}” this week found nothing${wait[r.q] ? `, and ${wait[r.q]} signed-in ${wait[r.q] === 1 ? 'shopper is' : 'shoppers are'} waiting to hear` : ''}. Add it in Team Hub → Finds and they'll be told.`).catch(() => {});
  }
  for (const k of Object.keys(seen)) if (now() - seen[k] > 30 * DAY) delete seen[k];
  await run(env, 'INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'demand', JSON.stringify(seen));
  return sent;
}
