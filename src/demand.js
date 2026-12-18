// What shoppers look for. Every search is counted (inv.js keeps the raw daily counts in search_stats); this adds who
// searched (how many different people, how many weren't signed in), how much the shop had for it, and which department
// it belongs to, so Team Hub → Searches can say what to load in the next round of products.
// Shoppers who find little can ask to hear when it arrives: signed in (wants) or, without an account, by email (want_mail).
// The hourly job checks the newest catalogue against what people are waiting for and tells them once.
import CATALOG from './catalog.json';
import SEO from './seo.json';
import { one, all, run, limit } from './db.js';
import { fail, now, jparse, str, email as cleanEmail, sha256hex, ip } from './util.js';
import { cleanQuery } from './inv.js';
import { notify } from './members.js';
import { sendMail } from './notify.js';
import { offerEmail } from './emails.js';
import { openHubs } from './pricing.js';
import { liveOffers } from './offers.js';

const DAY = 864e5, KEEP = 60 * DAY;
const day = t => new Date(t).toISOString().slice(0, 10);

// a search's department: the shop sends the department of its results; when nothing was found, words decide
const DEPTS = [
  ['modest', /\b(abaya|hijab|jilbab|kaftan|khimar|niqab|modest|prayer mat|burqa|thobe|jubba|jalabiya|tasbih)\b/],
  ['tech', /\b(phone|iphone|samsung|tecno|infinix|itel|redmi|xiaomi|charger|charging|cable|usb|type ?c|earbuds?|earphones?|headphones?|headset|airpods?|speakers?|bluetooth|laptops?|macbook|computer|pc|mouse|keyboard|tablets?|ipad|ssd|hard ?drive|flash ?drive|memory card|sd card|smart ?watch|power ?bank|solar|tv|television|camera|tripod|ring light|gaming|ps[345]|playstation|xbox|controller|console|router|wifi|projector|drone|microphone|mic|gimbal|printer|calculator)\b/],
  ['auto', /\b(car|cars|vehicle|tyres?|tires?|rims?|dash ?cam|seat covers?|steering|motor ?bikes?|motorcycle|helmets?|engine|toyota|honda|nissan|mazda|wipers?|jump ?start|car (?:mat|charger|holder))\b/],
  ['beauty', /\b(wigs?|weave|braids?|hair|lotion|creams?|perfumes?|makeup|make up|lipstick|lip ?gloss|foundation|mascara|nails?|skin ?care|serum|soap|shampoo|relaxer|straightener|hair ?dryer|clippers?|shaver|trimmer|deodorant|body mist|eyelash|lashes)\b/],
  ['kids', /\b(baby|babies|kids?|child|children|toddler|boys?|girls?|school|uniform|toys?|lego|dolls?|pram|stroller|diapers?|nappy|nappies|feeding bottle|baby carrier)\b/],
  ['shoes', /\b(shoes?|sneakers?|trainers?|heels?|sandals?|slippers?|boots?|loafers?|flip ?flops?|crocs|handbags?|bags?|backpacks?|purses?|tote)\b/],
  ['home', /\b(curtains?|bedding|duvet|bed ?sheets?|pillows?|towels?|blankets?|rugs?|carpets?|kitchen|pots?|pans?|plates?|cups?|mugs?|kettle|blender|toaster|air ?fryer|iron|fans?|lamps?|bulbs?|storage|sofa|chairs?|tables?|mattress|mosquito net|decor|vases?|cutlery|flask|thermos|fridge|microwave|cooker|cushions?)\b/],
  ['sports', /\b(gym|sports?|football|soccer|jerseys?|running|yoga|fitness|dumbbells?|swim(?:ming)?|basketball|tennis|tracksuit)\b/],
  ['acc', /\b(watch|watches|jewel(?:le)?ry|necklace|bracelets?|rings?|earrings?|chains?|sunglasses|glasses|belts?|caps?|hats?|scarf|scarves|ties?|wallets?)\b/],
  ['gifts', /\b(gifts?|present|plush|teddy|stickers?|planners?|notebooks?|candles?|frames?|balloons?|party|birthday|valentine|christmas|keychains?)\b/],
  ['hobby', /\b(puzzles?|chess|board games?|guitars?|ukulele|piano|drums?|paint(?:ing)?|art|crafts?|crochet|knit(?:ting)?|sewing|camping|tents?|fishing)\b/],
  ['men', /\b(men|mens|man|suits?|shirts?|trousers?|chinos?|polo|blazers?|tuxedo|boxers?)\b/],
  ['women', /\b(women|womens|ladies|lady|dress(?:es)?|skirts?|blouses?|gowns?|bras?|lingerie|leggings|jumpsuits?|tops?|jeans|maternity)\b/]
];
export const classify = q => { q = String(q || '').toLowerCase(); for (const [d, re] of DEPTS) if (re.test(q)) return d; return 'other'; };
const CATS = new Set(DEPTS.map(d => d[0]));

// how much the shop has for a search right now (Turkey catalogue in the open stores, plus Finds)
const words = q => String(q || '').toLowerCase().split(/\s+/).filter(w => w.length > 1).map(w => w.replace(/([^s])s$/, '$1'));
let HAY = null;
function hay() {
  if (HAY) return HAY;
  HAY = Object.entries(CATALOG.products).map(([id, p]) => { const x = SEO.p[id] || []; return [id, p.hub, [p.n, x[0], p.cat, x[1], SEO.subs[`${p.cat}-${x[1]}`], SEO.cats[p.cat]].join(' ').toLowerCase()]; });
  return HAY;
}
export function findNow(q, env) {
  const w = words(q); if (!w.length) return [];
  const open = openHubs(env);
  const out = hay().filter(([, hub, h]) => open.includes(hub) && w.every(x => h.includes(x))).map(r => r[0]);
  for (const o of liveOffers()) if (w.every(x => [o.name, o.brand, o.q, o.cat, o.sub].join(' ').toLowerCase().includes(x))) out.push(o.id);
  return out;
}

/* ---------- collecting (called from inv.ingest, so it rides the same anonymous beacon) ---------- */
export async function searchStmts(env, b, d, reg) {
  const out = [], dv = typeof (b && b.dv) === 'string' && /^[a-z0-9]{8,24}$/.test(b.dv) ? b.dv : '';
  const guest = b && b.m ? 0 : 1, seen = new Set();
  for (const s of (Array.isArray(b && b.s) ? b.s : []).slice(0, 8)) {
    const q = cleanQuery(Array.isArray(s) ? s[0] : s); if (!q || seen.has(q)) continue; seen.add(q);
    const res = Array.isArray(s) ? Math.max(0, Math.min(999, Math.floor(+s[2] || 0))) : 0;
    const cat = Array.isArray(s) && CATS.has(s[3]) ? s[3] : classify(q);
    out.push(['INSERT INTO sq (day, q, reg, n, people, guest, res, cat) VALUES (?,?,?,1,0,?,?,?) ON CONFLICT(day, q, reg) DO UPDATE SET n = n + 1, guest = guest + excluded.guest, res = excluded.res, cat = excluded.cat', d, q, reg, guest, res, cat]);
    if (dv) {
      // a different person, counted once a day per search; only a hash of the shop's random device key is kept
      const h = (await sha256hex(`${d}|${q}|${dv}`)).slice(0, 16);
      out.push(['INSERT OR IGNORE INTO sq_dev (day, q, h, reg) VALUES (?,?,?,?)', d, q, h, reg]);
    }
  }
  return out;
}

/* ---------- "email me when it's in", for shoppers without an account ---------- */
export async function mailWant(env, req, b) {
  if (!(await limit(env, 'wm:' + ip(req), 12, 3600e3))) fail(429, 'slow_down');
  const e = cleanEmail(b && b.email), q = cleanQuery(b && b.q); if (!q) fail(400, 'bad_query');
  const n = Math.max(0, Math.min(99, Math.floor(+(b && b.n) || 0)));
  await run(env, 'INSERT INTO want_mail (email, q, n, at) VALUES (?,?,?,?) ON CONFLICT(email, q) DO UPDATE SET n = excluded.n, at = excluded.at', e, q, n, now());
  await run(env, 'DELETE FROM want_mail WHERE email = ? AND q NOT IN (SELECT q FROM want_mail WHERE email = ? ORDER BY at DESC LIMIT 10)', e, e);
  return { ok: true };
}

/* ---------- the hourly job: new items arrived for what people were waiting for ---------- */
const photoOf = id => { const x = SEO.p[id]; const im = x && x[3]; return im ? (im.startsWith('/i/') ? im + '?w=400' : im) : ''; };
export async function arrivalsHourly(env) {
  const m = await one(env, "SELECT v FROM meta WHERE k = 'arrivals'").catch(() => null), st = jparse(m && m.v, {});
  if (st.v === CATALOG.v && now() - (st.at || 0) < 6 * 3600e3) return 0;
  await run(env, 'DELETE FROM want_mail WHERE at < ?', now() - KEEP).catch(() => {});
  await run(env, 'DELETE FROM sq_dev WHERE day < ?', day(now() - KEEP)).catch(() => {});
  await run(env, 'DELETE FROM sq WHERE day < ?', day(now() - 400 * DAY)).catch(() => {});
  await run(env, 'DELETE FROM oops WHERE at < ?', now() - 30 * DAY).catch(() => {});
  let sent = 0;
  const signed = await all(env, 'SELECT w.cid, w.q, w.n, c.email, c.name FROM wants w JOIN customers c ON c.id = w.cid WHERE c.deleted IS NULL').catch(() => []);
  const told = new Set();
  for (const w of signed) {
    if (sent >= 150) break;
    const f = findNow(w.q, env); if (f.length <= (w.n || 0)) continue;
    await run(env, 'DELETE FROM wants WHERE cid = ? AND q = ?', w.cid, w.q);
    if (told.has(w.cid)) continue; told.add(w.cid); sent++;
    const id = f[0], name = (CATALOG.products[id] || {}).n || 'New items';
    await notify(env, w.cid, 'found', `“${w.q}” is in the shop now`, `${f.length === 1 ? name + ' just arrived' : f.length + ' new things just arrived'}. Tap to see.`, id);
    if (w.email) await sendMail(env, { to: w.email, ...offerEmail(env, { name: String(w.name || '').split(/\s+/)[0], item: name, id, photo: photoOf(id), q: w.q }) }).catch(() => {});
  }
  const guests = await all(env, 'SELECT email, q, n FROM want_mail').catch(() => []);
  for (const w of guests) {
    if (sent >= 150) break;
    const f = findNow(w.q, env); if (f.length <= (w.n || 0)) continue;
    await run(env, 'DELETE FROM want_mail WHERE email = ? AND q = ?', w.email, w.q); sent++;
    const id = f[0], name = (CATALOG.products[id] || {}).n || 'New items';
    await sendMail(env, { to: w.email, ...offerEmail(env, { item: name, id, photo: photoOf(id), q: w.q, guest: true }) }).catch(() => {});
  }
  await run(env, 'INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'arrivals', JSON.stringify({ v: CATALOG.v, at: now(), sent }));
  return sent;
}
// a Find the team just made public: guests waiting by email hear too (signed-in shoppers are told in wants.tellWaiting)
export async function tellGuests(env, o) {
  const rows = await all(env, 'SELECT email, q FROM want_mail').catch(() => []), hayO = [o.name, o.brand, o.q, o.sub, o.cat].join(' ').toLowerCase(); let n = 0;
  for (const w of rows) {
    const ws = words(w.q); if (!ws.length || !ws.every(x => hayO.includes(x))) continue;
    await run(env, 'DELETE FROM want_mail WHERE email = ? AND q = ?', w.email, w.q); n++;
    await sendMail(env, { to: w.email, ...offerEmail(env, { item: o.name, id: o.id, photo: `/i/${o.id}/1.jpg?w=400&v=${o.rev || 1}`, q: w.q, guest: true }) }).catch(() => {});
  }
  return n;
}

/* ---------- problems shoppers hit (no names, no ids): the team sees what keeps going wrong ---------- */
const uaFamily = ua => {
  ua = String(ua || '');
  const os = /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : /Mac OS X|Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : 'Other';
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Other';
  const v = (ua.match(/(?:Chrome|CriOS|Firefox|Version)\/(\d+)/) || [])[1];
  return `${br}${v ? ' ' + v : ''} · ${os}`;
};
export async function oops(env, req, b) {
  if (!(await limit(env, 'oo:' + ip(req), 30, 3600e3))) return { ok: true };
  const w = str(b && b.w, 24).replace(/[^\w-]/g, ''), c = str(b && b.c, 40).replace(/[^\w .:-]/g, ''), msg = str(b && b.m, 140).replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]');
  if (!w) return { ok: true };
  await run(env, 'INSERT INTO oops (at, w, c, m, ua) VALUES (?,?,?,?,?)', now(), w, c || '', msg || '', uaFamily(req.headers.get('user-agent')));
  return { ok: true };
}

/* ---------- Team Hub → Searches ---------- */
export async function report(env, url) {
  const days = Math.min(365, Math.max(1, +url.searchParams.get('days') || 30)), reg = ['MW', 'ZW'].includes(url.searchParams.get('reg')) ? url.searchParams.get('reg') : '';
  const t = now(), since = day(t - (days - 1) * DAY), prevSince = day(t - (2 * days - 1) * DAY), R = reg ? ' AND reg = ?' : '', ra = reg ? [reg] : [];
  const [raw, rawPrev, more, ppl, waitS, waitG, nx, oo, daily] = await Promise.all([
    all(env, `SELECT q, SUM(n) n, MAX(zero) zero, MAX(day) last FROM search_stats WHERE day >= ?${R} GROUP BY q ORDER BY n DESC LIMIT 400`, since, ...ra),
    all(env, `SELECT q, SUM(n) n FROM search_stats WHERE day >= ? AND day < ?${R} GROUP BY q`, prevSince, since, ...ra),
    all(env, `SELECT q, SUM(guest) guest, SUM(n) n2, MIN(res) res, MAX(cat) cat FROM sq WHERE day >= ?${R} GROUP BY q`, since, ...ra).catch(() => []),
    // different people: one a day per search, from the hashed device key
    all(env, `SELECT q, COUNT(*) people FROM sq_dev WHERE day >= ?${R} GROUP BY q`, since, ...ra).catch(() => []),
    all(env, 'SELECT q, COUNT(*) n FROM wants GROUP BY q').catch(() => []),
    all(env, 'SELECT q, COUNT(*) n FROM want_mail GROUP BY q').catch(() => []),
    one(env, "SELECT v FROM meta WHERE k = 'nextround'").catch(() => null),
    all(env, 'SELECT w, c, ua, COUNT(*) n, MAX(at) last, MAX(m) m FROM oops WHERE at > ? GROUP BY w, c, ua ORDER BY n DESC LIMIT 30', t - 14 * DAY).catch(() => []),
    all(env, `SELECT day, SUM(n) n, SUM(CASE WHEN zero = 1 THEN n ELSE 0 END) z FROM search_stats WHERE day >= ?${R} GROUP BY day ORDER BY day`, since, ...ra)
  ]);
  const M = Object.fromEntries(more.map(r => [r.q, r])), PP = Object.fromEntries(ppl.map(r => [r.q, r.people])), PV = Object.fromEntries(rawPrev.map(r => [r.q, r.n]));
  const WS = Object.fromEntries(waitS.map(r => [r.q, r.n])), WG = Object.fromEntries(waitG.map(r => [r.q, r.n])), NX = jparse(nx && nx.v, {});
  const terms = raw.map(r => {
    const x = M[r.q] || {}, now_ = findNow(r.q, env).length;
    return { q: r.q, n: r.n, prev: PV[r.q] || 0, people: PP[r.q] || null, guest: x.n2 ? Math.round(100 * (x.guest || 0) / x.n2) : null, cat: x.cat || classify(r.q),
      zero: !!r.zero, now: now_, last: r.last, waiting: (WS[r.q] || 0) + (WG[r.q] || 0), next: !!NX[r.q] };
  });
  const depts = {};
  for (const r of terms) { const d = depts[r.cat] || (depts[r.cat] = { cat: r.cat, n: 0, unmet: 0, terms: 0 }); d.n += r.n; d.terms++; if (r.now < 3) d.unmet += r.n; }
  const tot = terms.reduce((a, r) => ({ n: a.n + r.n, unmet: a.unmet + (r.now < 3 ? r.n : 0), people: a.people + (r.people || 0), guestN: a.guestN + (r.guest != null ? r.guest * r.n / 100 : 0), guestBase: a.guestBase + (r.guest != null ? r.n : 0) }), { n: 0, unmet: 0, people: 0, guestN: 0, guestBase: 0 });
  return {
    days, reg, totals: { searches: tot.n, unmet: tot.unmet, people: tot.people, guestPct: tot.guestBase ? Math.round(100 * tot.guestN / tot.guestBase) : null, terms: terms.length, waiting: waitS.reduce((a, r) => a + r.n, 0) + waitG.reduce((a, r) => a + r.n, 0) },
    depts: Object.values(depts).sort((a, b) => b.n - a.n), terms, daily,
    next: Object.entries(NX).map(([q, v]) => ({ q, at: v.at, by: v.by, cat: classify(q), now: findNow(q, env).length })).sort((a, b) => b.at - a.at),
    oops: oo
  };
}
export async function setNext(env, who, b) {
  const q = cleanQuery(b && b.q); if (!q) fail(400, 'bad_query');
  const m = await one(env, "SELECT v FROM meta WHERE k = 'nextround'"), NX = jparse(m && m.v, {});
  if (b.on) NX[q] = { at: now(), by: String(who && who.email || who || '').split('@')[0].slice(0, 30) }; else delete NX[q];
  await run(env, 'INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'nextround', JSON.stringify(NX));
  return { ok: true, next: Object.keys(NX).length };
}
