// "Found for you": when a shopper can't find something, the team finds it and adds it here as a normal shop item
// (priced from its lira cost and weight exactly like the rest of Shop Turkey). An offer can answer one person's request
// or be added to the shop for everyone. Shoppers only ever see it as a Nyasa202 item; the source link stays with the team.
import { one, all, run, batch, log } from './db.js';
import { fail, now, str, jparse, alnum } from './util.js';
import { notify } from './members.js';
import { sendMail } from './notify.js';
import { whatsapp } from './whatsapp.js';
import { offerEmail } from './emails.js';
import { tellWaiting, waiting } from './wants.js';
import { tellGuests } from './demand.js';

const NO_SOURCE = /trendyol|hepsiburada|amazon\.com\.tr|n11\b|\bshein\b|aliexpress|\btemu\b|dsmcdn/i;
export const CATS = ['women', 'modest', 'men', 'kids', 'shoes', 'beauty', 'acc', 'home', 'sports', 'tech', 'auto', 'gifts', 'hobby'];
const CLOTH = ['women', 'modest', 'men', 'kids', 'sports'];
const SZS = { W: ['XS', 'S', 'M', 'L', 'XL'], M: ['S', 'M', 'L', 'XL', 'XXL'], WN: ['36', '38', '40', '42', '44'], SH: ['36', '37', '38', '39', '40', '41'], MSH: ['40', '41', '42', '43', '44', '45'], K: ['2–3y', '4–5y', '6–7y', '8–9y', '10–11y'] };

let OFF = new Map(), cache = { at: 0 };
// the shape the pricing code expects for a catalogue item
const prod = o => ({ n: o.name, cat: o.cat, hub: 'TR', kg: o.kg, sizes: jparse(o.sizes, null), colors: jparse(o.colors, []).map(c => c[0]), r: ['MW', 'ZW'], base: o.base, d: o.deal || 0, cl: CLOTH.includes(o.cat) ? 1 : 0, sh: o.cat === 'shoes' ? 1 : 0, offer: true, scope: o.scope, cid: o.cid, words: [o.name, o.brand, o.q, o.sub, o.cat].join(' ') });
export async function loadOffers(env, fresh) {
  if (!env.DB) return;
  if (!fresh && Date.now() - cache.at < 15e3) return;
  try { const rows = await all(env, "SELECT * FROM offers WHERE status = 'live'"); OFF = new Map(rows.map(o => [o.id, prod(o)])); } catch (e) { OFF = new Map(); }
  cache.at = Date.now();
}
export const offerProduct = id => OFF.get(id) || null;
export const liveOffers = () => [...OFF.entries()].filter(([, p]) => p.scope === 'all').map(([id, p]) => ({ id, name: p.words, brand: '', q: '', cat: '', sub: '' }));

// what the shop needs to show one: the same fields as an add() line in the shop
export const shopShape = o => ({ id: o.id, cat: o.cat, sub: o.sub || '', name: o.name, brand: o.brand || '', base: o.base, kg: o.kg, deal: o.deal || 0, sizes: jparse(o.sizes, null), colors: jparse(o.colors, []), desc: o.descr || '', img: Array.from({ length: Math.max(1, o.photos || 0) }, (_, i) => `/i/${o.id}/${i + 1}.jpg?v=${o.rev || 1}`), q: o.q || '', scope: o.scope, at: o.created });
export async function publicOffers(env) { return (await all(env, "SELECT * FROM offers WHERE status = 'live' AND scope = 'all' ORDER BY created DESC LIMIT 400")).map(shopShape); }
export async function mine(env, cid) { return (await all(env, "SELECT * FROM offers WHERE status = 'live' AND cid = ? ORDER BY created DESC LIMIT 40", cid)).map(shopShape); }

/* ---------- team ---------- */
const PHOTO = /^https:\/\/cdn\.dsmcdn\.com\/(?:mnresize\/\d+\/-\/|[a-z0-9_-]+\/)?(ty\d{1,9}\/[A-Za-z0-9_./-]{10,180}\.(?:jpg|jpeg|png|webp))(?:\?.*)?$/;
const DATA = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/;
export async function teamList(env) {
  const rows = await all(env, 'SELECT o.*, (SELECT COUNT(*) FROM orders x WHERE x.items LIKE \'%"\' || o.id || \'"%\' AND x.status NOT IN (\'cancelled\',\'awaiting_payment\')) AS sold FROM offers o WHERE status != \'deleted\' ORDER BY updated DESC LIMIT 300');
  const since = now() - 14 * 864e5, day = new Date(since).toISOString().slice(0, 10);
  const zero = await all(env, "SELECT q, SUM(n) AS n, MAX(day) AS last FROM search_stats WHERE zero = 1 AND day >= ? GROUP BY q ORDER BY n DESC LIMIT 40", day).catch(() => []);
  const wait = await waiting(env).catch(() => ({}));
  return { offers: rows.map(o => ({ ...shopShape(o), link: o.link || '', status: o.status, rq: o.rq || '', cid: o.cid || '', sold: o.sold || 0, by: o.by || '', updated: o.updated })), zero: zero.map(z => ({ ...z, wait: wait[z.q] || 0 })), cats: CATS, sizes: Object.keys(SZS) };
}
export async function save(env, who, b) {
  const id = b.id ? str(b.id, 20) : 'tr-f' + alnum(7).toLowerCase();
  if (!/^tr-f[a-z0-9]{7}$/.test(id)) fail(400, 'bad_id');
  const was = b.id ? await one(env, 'SELECT * FROM offers WHERE id = ?', id) : null; if (b.id && !was) fail(404, 'offer_not_found');
  const clean = (v, max, name, req) => { const s = str(v == null ? '' : v, max, { req, name }).replace(/\s+/g, ' ').trim(); if (NO_SOURCE.test(s)) fail(400, 'no_supplier_names'); return s; };
  const name = clean(b.name, 80, 'name', true), brand = clean(b.brand, 40, 'brand'), descr = clean(b.desc, 300, 'description'), q = clean(b.q, 80, 'search words').toLowerCase();
  const cat = CATS.includes(b.cat) ? b.cat : fail(400, 'bad_category'), sub = clean(b.sub, 30, 'aisle').toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 30);
  const base = Math.round(+b.base * 100) / 100; if (!(base >= 20 && base <= 250000)) fail(400, 'bad_price', 'Type the lira price, e.g. 1249.90');
  const kg = Math.round(+b.kg * 1000) / 1000; if (!(kg >= .02 && kg <= 25)) fail(400, 'bad_weight', 'Type the weight in kilos, e.g. 0.4');
  const deal = Math.max(0, Math.min(60, Math.round(+b.deal || 0)));
  const sizes = b.sizes && SZS[b.sizes] ? SZS[b.sizes] : Array.isArray(b.sizes) ? [...new Set(b.sizes.map(x => clean(x, 10, 'size')).filter(Boolean))].slice(0, 12) : null;
  const colors = (Array.isArray(b.colors) ? b.colors : []).slice(0, 8).map(c => [clean(Array.isArray(c) ? c[0] : c, 24, 'colour'), /^#[0-9a-f]{6}$/i.test(Array.isArray(c) && c[1]) ? c[1] : '#8A8F98']).filter(c => c[0]);
  if (!colors.length) colors.push(['As shown', '#8A8F98']);
  const link = str(b.link, 500); if (link && !/^https:\/\//.test(link)) fail(400, 'bad_link');
  const scope = b.scope === 'all' ? 'all' : 'one', status = b.status === 'off' ? 'off' : 'live';
  const rq = b.rq ? str(b.rq, 10) : (was && was.rq) || null;
  let cid = was ? was.cid : null;
  if (rq && !cid) { const r = await one(env, 'SELECT customer_id FROM requests WHERE id = ?', rq); if (!r) fail(404, 'request_not_found'); cid = r.customer_id || null; }
  // photos: links from the image server go through /i/ on our domain; uploads are stored here; '/i/…' keeps one we have
  let photos = was ? was.photos : 0, rev = was ? (was.rev || 1) : 1;
  if (Array.isArray(b.photos)) {
    const old = was ? await all(env, 'SELECT n, ct, data FROM offer_photos WHERE id = ?', id) : [], oldPaths = was ? jparse((await one(env, 'SELECT paths FROM img_map WHERE id = ?', id) || {}).paths, []) : [], ordered = [];
    for (const x of b.photos.slice(0, 4)) {
      const s = String(x || ''); let mm;
      if ((mm = s.match(PHOTO))) ordered.push({ path: mm[1] });
      else if ((mm = s.match(DATA)) && s.length < 700000) ordered.push({ ct: 'image/' + mm[1], data: mm[2] });
      else if ((mm = s.match(/^\/i\/tr-f[a-z0-9]{7}\/([1-4])\.jpg/))) { const k = +mm[1], o = old.find(r => r.n === k); if (o) ordered.push({ ct: o.ct, data: o.data }); else if (oldPaths[k - 1]) ordered.push({ path: oldPaths[k - 1] }); }
      else if (s) fail(400, 'bad_photo', 'Upload the photo, or paste an image address');
    }
    const st = [['DELETE FROM offer_photos WHERE id = ?', id]];
    ordered.forEach((o, i) => { if (!o.path) st.push(['INSERT INTO offer_photos (id, n, ct, data) VALUES (?,?,?,?)', id, i + 1, o.ct, o.data]); });
    st.push(['INSERT INTO img_map (id, paths) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET paths = excluded.paths', id, JSON.stringify(ordered.map(o => o.path || ''))]);
    await batch(env, st); photos = ordered.length; rev++;
  }
  if (!photos) fail(400, 'add_a_photo', 'Add at least one photo');
  const t = now();
  if (was) await run(env, 'UPDATE offers SET name=?, brand=?, cat=?, sub=?, base=?, kg=?, deal=?, sizes=?, colors=?, descr=?, q=?, link=?, scope=?, status=?, photos=?, rev=?, updated=?, by=? WHERE id = ?', name, brand, cat, sub, base, kg, deal, JSON.stringify(sizes), JSON.stringify(colors), descr, q, link, scope, status, photos, rev, t, who, id);
  else await run(env, 'INSERT INTO offers (id, rq, cid, q, name, brand, cat, sub, base, kg, deal, sizes, colors, descr, link, photos, rev, scope, status, created, updated, by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', id, rq, cid, q, name, brand, cat, sub, base, kg, deal, JSON.stringify(sizes), JSON.stringify(colors), descr, link, photos, rev, scope, status, t, t, who);
  await loadOffers(env, true);
  const o = await one(env, 'SELECT * FROM offers WHERE id = ?', id);
  // a new answer to someone's request: tell them, in the shop, by email and on WhatsApp
  if (!was && rq) {
    const r = await one(env, 'SELECT * FROM requests WHERE id = ?', rq);
    if (r) {
      await run(env, "UPDATE requests SET status = 'quoted', quote = ?, updated = ? WHERE id = ?", `We found it: ${name}. It’s waiting in your account.`, t, rq);
      if (r.customer_id) await notify(env, r.customer_id, 'found', 'We found it', `${name} is ready to add to your bag.`, id);
      if (r.email) await sendMail(env, { to: r.email, ...offerEmail(env, { name: r.name, item: name, id, photo: `/i/${id}/1.jpg?w=400&v=${rev}` }) }).catch(() => {});
      if (r.phone) await whatsapp(env, r.phone, 'quote', [String(r.name || '').split(' ')[0] || 'there', rq, `We found it: ${name}. Open your Nyasa202 account to add it to your bag.`]).catch(() => {});
    }
  }
  // newly in the shop for everyone: tell the shoppers who searched for it and found little
  let told = 0;
  if (scope === 'all' && status === 'live' && (!was || was.scope !== 'all' || was.status !== 'live')) told = await tellWaiting(env, o).catch(() => 0); told += await tellGuests(env, o).catch(() => 0);
  await log(env, who, was ? 'team.offer_updated' : 'team.offer_added', id, { scope, rq, told });
  return { offer: { ...shopShape(o), link: o.link, status: o.status, rq: o.rq || '' }, told };
}
export async function photoOf(env, id, n) {
  const r = await one(env, 'SELECT ct, data FROM offer_photos WHERE id = ? AND n = ?', id, n).catch(() => null);
  if (!r) return null;
  const bin = atob(r.data), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return { ct: r.ct, body: u };
}
