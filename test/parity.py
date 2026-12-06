# Ask the real shop (in a browser) what these carts cost, so the server test can check it charges exactly the same.
import json, time
from playwright.sync_api import sync_playwright
cat = json.load(open('/home/claude/work/repo/src/catalog.json'))
mw = [k for k, v in cat['products'].items() if 'MW' in v['r']]; zw = [k for k, v in cat['products'].items() if 'ZW' in v['r']]
def L(ids, q=(1,)): 
    out = []
    for i, k in enumerate(ids):
        p = cat['products'][k]; out.append({'id': k, 'qty': q[i % len(q)], 'size': (p['sizes'] or [None])[min(1, len(p['sizes'] or [None]) - 1)], 'ci': min(1, max(0, len(p['colors']) - 1))})
    return out
cases = [
  {'name': 'mw_pickup_mwk', 'region': 'MW', 'cur': 'MWK', 'door': False, 'bus': False, 'lines': L(mw[:3], (1, 2, 1))},
  {'name': 'mw_door_usd_bulk', 'region': 'MW', 'cur': 'USD', 'door': True, 'bus': False, 'lines': L(mw[10:12], (12, 1))},
  {'name': 'mw_gbp_tier2', 'region': 'MW', 'cur': 'GBP', 'door': False, 'bus': False, 'lines': L(mw[40:41], (55,))},
  {'name': 'zw_bus_usd', 'region': 'ZW', 'cur': 'USD', 'door': False, 'bus': True, 'lines': L(zw[:2], (1, 3))},
  {'name': 'zw_door_usd', 'region': 'ZW', 'cur': 'USD', 'door': True, 'bus': False, 'lines': L(zw[5:8], (1,))},
]
with sync_playwright() as p:
    b = p.chromium.launch(); m = b.new_page(); m.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    m.goto('http://localhost:8765/page3.html'); time.sleep(1.5)
    for c in cases:
        c['expect'] = m.evaluate("""c => { setRegion(c.region); S.perkDoor = false; S.cart.tr = c.lines.map(l => ({ id: l.id, qty: l.qty, size: l.size, ci: l.ci }));
          const t = cartTotals('tr', c.cur, { door: c.door, bus: c.bus }); return { sub: t.sub, del: t.del, total: t.total, usd: t.usd + (t.del ? t.del / CUR[c.cur].rate() : 0) }; }""", c)
    b.close()
json.dump(cases, open('/home/claude/work/repo/test/parity.json', 'w'), indent=1)
for c in cases: print(c['name'], c['expect'])
