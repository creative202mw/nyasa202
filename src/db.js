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
  `CREATE TABLE IF NOT EXISTS apple_ids (sub TEXT PRIMARY KEY, customer_id TEXT NOT NULL, created INTEGER NOT NULL)`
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
