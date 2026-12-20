// D1 database: the schema creates itself on first use, so there are no commands to run.
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)`,
  `CREATE TABLE IF NOT EXISTS customers (id TEXT PRIMARY KEY, email TEXT UNIQUE, google_sub TEXT UNIQUE, name TEXT, phone TEXT, region TEXT NOT NULL DEFAULT 'MW', pickup TEXT, created INTEGER NOT NULL, last_seen INTEGER, deleted INTEGER)`,
  `CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, customer_id TEXT NOT NULL, created INTEGER NOT NULL, expires INTEGER NOT NULL, ua TEXT)`,
  `CREATE INDEX IF NOT EXISTS sessions_customer ON sessions(customer_id)`,
  `CREATE TABLE IF NOT EXISTS login_codes (email TEXT PRIMARY KEY, hash TEXT NOT NULL, expires INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0, sent INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS hits (k TEXT PRIMARY KEY, n INTEGER NOT NULL, reset INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, customer_id TEXT, region TEXT NOT NULL, status TEXT NOT NULL, cur TEXT NOT NULL, total REAL NOT NULL, usd REAL NOT NULL, gift_usd REAL NOT NULL DEFAULT 0, bag_id TEXT, hold TEXT, buyer TEXT NOT NULL, delivery TEXT NOT NULL, items TEXT NOT NULL, totals TEXT NOT NULL, parts TEXT, terms_at INTEGER, note TEXT, idem TEXT, timeline TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS orders_customer ON orders(customer_id, created)`,
  `CREATE INDEX IF NOT EXISTS orders_status ON orders(status, created)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS orders_idem ON orders(idem)`,
  `CREATE TABLE IF NOT EXISTS payments (id TEXT PRIMARY KEY, kind TEXT NOT NULL, ref TEXT NOT NULL, amount REAL NOT NULL, currency TEXT NOT NULL, usd REAL NOT NULL, link_id TEXT, url TEXT, status TEXT NOT NULL, paytr_oid TEXT, paid_amount TEXT, created INTEGER NOT NULL, expires INTEGER, paid_at INTEGER)`,
  `CREATE INDEX IF NOT EXISTS payments_ref ON payments(ref)`,
  `CREATE TABLE IF NOT EXISTS bags (id TEXT PRIMARY KEY, token TEXT UNIQUE NOT NULL, customer_id TEXT NOT NULL, region TEXT NOT NULL, status TEXT NOT NULL, sender TEXT NOT NULL, recipient TEXT NOT NULL, cur TEXT NOT NULL, amt REAL NOT NULL, freq TEXT NOT NULL, cats TEXT NOT NULL, ask_usd REAL NOT NULL DEFAULT 0, ask_amt REAL NOT NULL DEFAULT 0, note TEXT, paused INTEGER NOT NULL DEFAULT 0, next_due INTEGER, created INTEGER NOT NULL, updated INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS bags_customer ON bags(customer_id)`,
  `CREATE TABLE IF NOT EXISTS bag_ledger (id INTEGER PRIMARY KEY AUTOINCREMENT, bag_id TEXT NOT NULL, kind TEXT NOT NULL, usd REAL NOT NULL, ref TEXT, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS ledger_bag ON bag_ledger(bag_id)`,
  `CREATE TABLE IF NOT EXISTS requests (id TEXT PRIMARY KEY, customer_id TEXT, kind TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT, region TEXT, hub TEXT, link TEXT, photo TEXT, descr TEXT, size TEXT, color TEXT, qty INTEGER, budget TEXT, by_date TEXT, biz TEXT, status TEXT NOT NULL, quote TEXT, note TEXT, created INTEGER NOT NULL, updated INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS requests_customer ON requests(customer_id, created)`,
  `CREATE TABLE IF NOT EXISTS returns (id TEXT PRIMARY KEY, order_id TEXT NOT NULL, customer_id TEXT NOT NULL, items TEXT NOT NULL, reason TEXT, status TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, actor TEXT, kind TEXT NOT NULL, ref TEXT, data TEXT)`,
  `CREATE INDEX IF NOT EXISTS events_ref ON events(ref)`,
  `CREATE TABLE IF NOT EXISTS apple_ids (sub TEXT PRIMARY KEY, customer_id TEXT NOT NULL, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS customer_prefs (customer_id TEXT PRIMARY KEY, photo TEXT, saved TEXT, interests TEXT, mail_opt INTEGER DEFAULT 0, wa_opt INTEGER DEFAULT 0, opt_at INTEGER, unsub_at INTEGER, toured INTEGER DEFAULT 0, welcomed INTEGER DEFAULT 0, inbox_seen INTEGER, updated INTEGER)`,
  `CREATE TABLE IF NOT EXISTS inbox (id INTEGER PRIMARY KEY AUTOINCREMENT, customer_id TEXT NOT NULL, kind TEXT, title TEXT, body TEXT, ref TEXT, at INTEGER NOT NULL, read INTEGER DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS inbox_c ON inbox(customer_id, at)`,
  `CREATE TABLE IF NOT EXISTS campaigns (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, body TEXT, cta TEXT, url TEXT, audience TEXT, channels TEXT, inapp INTEGER DEFAULT 1, status TEXT NOT NULL, by TEXT, created INTEGER NOT NULL, sent_at INTEGER, stats TEXT)`,
  `CREATE TABLE IF NOT EXISTS campaign_sends (campaign_id INTEGER NOT NULL, customer_id TEXT NOT NULL, channel TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (campaign_id, customer_id, channel))`,
  `CREATE TABLE IF NOT EXISTS team_members (email TEXT PRIMARY KEY, name TEXT, photo TEXT, accent TEXT, theme TEXT, role TEXT, last_seen INTEGER, last_page TEXT, created INTEGER)`,
  `CREATE TABLE IF NOT EXISTS comments (id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT NOT NULL, author TEXT NOT NULL, body TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS comments_ref ON comments(ref, at)`,
  `CREATE TABLE IF NOT EXISTS claims (ref TEXT PRIMARY KEY, email TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS team_notes (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL, kind TEXT, ref TEXT, text TEXT, by TEXT, at INTEGER NOT NULL, read INTEGER DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS team_notes_e ON team_notes(email, at)`,
  `CREATE TABLE IF NOT EXISTS product_stats (day TEXT NOT NULL, id TEXT NOT NULL, reg TEXT NOT NULL DEFAULT '', imp INTEGER DEFAULT 0, views INTEGER DEFAULT 0, adds INTEGER DEFAULT 0, saves INTEGER DEFAULT 0, tries INTEGER DEFAULT 0, PRIMARY KEY (day, id, reg))`,
  `CREATE TABLE IF NOT EXISTS order_costs (order_id TEXT PRIMARY KEY, try REAL NOT NULL, usd REAL NOT NULL, rate REAL NOT NULL, at INTEGER NOT NULL, by TEXT)`,
  `CREATE TABLE IF NOT EXISTS search_stats (day TEXT NOT NULL, q TEXT NOT NULL, reg TEXT NOT NULL DEFAULT '', n INTEGER DEFAULT 0, zero INTEGER DEFAULT 0, PRIMARY KEY (day, q, reg))`,
  `CREATE TABLE IF NOT EXISTS sq (day TEXT NOT NULL, q TEXT NOT NULL, reg TEXT NOT NULL DEFAULT '', n INTEGER DEFAULT 0, people INTEGER DEFAULT 0, guest INTEGER DEFAULT 0, res INTEGER DEFAULT 0, cat TEXT, PRIMARY KEY (day, q, reg))`,
  `CREATE TABLE IF NOT EXISTS sq_dev (day TEXT NOT NULL, q TEXT NOT NULL, h TEXT NOT NULL, reg TEXT NOT NULL DEFAULT '', PRIMARY KEY (day, q, h))`,
  `CREATE TABLE IF NOT EXISTS want_mail (email TEXT NOT NULL, q TEXT NOT NULL, n INTEGER DEFAULT 0, at INTEGER NOT NULL, PRIMARY KEY (email, q))`,
  `CREATE TABLE IF NOT EXISTS oops (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, w TEXT NOT NULL, c TEXT, m TEXT, ua TEXT)`,
  `CREATE INDEX IF NOT EXISTS oops_at ON oops (at)`,
  `CREATE TABLE IF NOT EXISTS order_ratings (order_id TEXT PRIMARY KEY, customer_id TEXT NOT NULL, stars INTEGER NOT NULL, note TEXT, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS order_ratings_at ON order_ratings (at)`,
  `CREATE TABLE IF NOT EXISTS shipments (id TEXT PRIMARY KEY, route TEXT NOT NULL, status TEXT NOT NULL, ref TEXT, carrier TEXT, kg REAL, cost REAL, note TEXT, created INTEGER NOT NULL, sent_at INTEGER, arrived_at INTEGER, by TEXT)`,
  `CREATE TABLE IF NOT EXISTS shipment_orders (order_id TEXT PRIMARY KEY, shipment_id TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS shipment_orders_s ON shipment_orders (shipment_id)`,
  `CREATE TABLE IF NOT EXISTS img_map (id TEXT PRIMARY KEY, paths TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS passkeys (id TEXT PRIMARY KEY, customer_id TEXT NOT NULL, pub TEXT NOT NULL, alg INTEGER NOT NULL, count INTEGER NOT NULL DEFAULT 0, name TEXT, created INTEGER NOT NULL, used INTEGER)`,
  `CREATE INDEX IF NOT EXISTS passkeys_c ON passkeys (customer_id)`,
  `CREATE TABLE IF NOT EXISTS offers (id TEXT PRIMARY KEY, rq TEXT, cid TEXT, q TEXT, name TEXT NOT NULL, brand TEXT, cat TEXT NOT NULL, sub TEXT, base REAL NOT NULL, kg REAL NOT NULL, deal INTEGER DEFAULT 0, sizes TEXT, colors TEXT, descr TEXT, link TEXT, photos INTEGER DEFAULT 0, rev INTEGER DEFAULT 1, scope TEXT NOT NULL DEFAULT 'one', status TEXT NOT NULL DEFAULT 'live', created INTEGER NOT NULL, updated INTEGER NOT NULL, by TEXT)`,
  `CREATE INDEX IF NOT EXISTS offers_cid ON offers (cid)`,
  `CREATE TABLE IF NOT EXISTS offer_photos (id TEXT NOT NULL, n INTEGER NOT NULL, ct TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (id, n))`,
  `CREATE TABLE IF NOT EXISTS wants (cid TEXT NOT NULL, q TEXT NOT NULL, n INTEGER DEFAULT 0, at INTEGER NOT NULL, PRIMARY KEY (cid, q))`,
  `CREATE TABLE IF NOT EXISTS pay_notes (pay_id TEXT PRIMARY KEY, says INTEGER NOT NULL DEFAULT 0, ref TEXT, at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS expenses (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, what TEXT NOT NULL, kind TEXT NOT NULL, usd REAL NOT NULL, amount REAL NOT NULL, cur TEXT NOT NULL, by TEXT)`,
  `CREATE INDEX IF NOT EXISTS expenses_at ON expenses (at)`,
];
let ready = null;
export function db(env) {
  if (!env.DB) throw new Error('D1 binding DB is missing');
  if (!ready) ready = env.DB.batch(SCHEMA.map(s => env.DB.prepare(s))).catch(e => { ready = null; throw e; });
  return ready.then(() => env.DB);
}
export async function one(env, sql, ...args) { const d = await db(env); return d.prepare(sql).bind(...args).first(); }
export async function all(env, sql, ...args) { const d = await db(env); const r = await d.prepare(sql).bind(...args).all(); return r.results || []; }
export async function run(env, sql, ...args) { const d = await db(env); return d.prepare(sql).bind(...args).run(); }
export async function batch(env, list) { const d = await db(env); return d.batch(list.map(([sql, ...args]) => d.prepare(sql).bind(...args))); }
export async function log(env, actor, kind, ref, data) { try { await run(env, 'INSERT INTO events (at, actor, kind, ref, data) VALUES (?,?,?,?,?)', Date.now(), actor || null, kind, ref || null, data ? JSON.stringify(data) : null); } catch (e) {} }

// fixed-window rate limit, stored in D1
export async function limit(env, key, max, windowMs) {
  const t = Date.now(), row = await one(env, 'SELECT n, reset FROM hits WHERE k = ?', key);
  if (!row || row.reset < t) { await run(env, 'INSERT INTO hits (k, n, reset) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = 1, reset = excluded.reset', key, t + windowMs); return true; }
  if (row.n >= max) return false;
  await run(env, 'UPDATE hits SET n = n + 1 WHERE k = ?', key); return true;
}
