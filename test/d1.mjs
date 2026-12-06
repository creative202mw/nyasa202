// A tiny stand-in for Cloudflare D1, on Node's built-in SQLite.
import { DatabaseSync } from 'node:sqlite';
class Stmt {
  constructor(db, sql) { this.db = db; this.sql = sql; this.args = []; }
  bind(...a) { this.args = a.map(v => v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v); return this; }
  async first(col) { const r = this.db.prepare(this.sql).get(...this.args); return r === undefined ? null : col ? r[col] : { ...r }; }
  async all() { return { results: this.db.prepare(this.sql).all(...this.args).map(r => ({ ...r })), success: true }; }
  async run() { const r = this.db.prepare(this.sql).run(...this.args); return { success: true, meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }; }
  runSync() { return this.db.prepare(this.sql).run(...this.args); }
}
export class D1 {
  constructor() { this.db = new DatabaseSync(':memory:'); }
  prepare(sql) { return new Stmt(this.db, sql); }
  async batch(list) { this.db.exec('BEGIN'); try { const out = list.map(s => { const r = s.runSync(); return { success: true, meta: { changes: r.changes } }; }); this.db.exec('COMMIT'); return out; } catch (e) { this.db.exec('ROLLBACK'); throw e; } }
}
