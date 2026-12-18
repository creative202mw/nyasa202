# Builds src/catalog.json (prices the server charges) and src/sources.json (team-only supplier links)
# from the same shop build, so the server and the shop always agree.
import json, sys, time
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/page3.html'
OUT = '/home/claude/work/repo/src/'
JS = r"""(() => {
  const keep = S.region, out = { v: '', set: {}, cur: {}, regions: {}, products: {} }, s = S.set;
  for (const k of ['usdTry','t1q','t1p','t2q','t2p','zwMinDel','frZw','zwShow','zwDoor','zwDoorFree','zwBus','tryUsd','frTr','mkTr','zwUsdTry','zwBake','zwDutyIn','zwDuty','zwDutyKg','zwVat','zwFee','zwMinKeep','mkZw']) out.set[k] = s[k];
  for (const k of Object.keys(CUR)) out.cur[k] = { rate: CUR[k].rate(), step: CUR[k].step, dec: CUR[k].dec, sym: CUR[k].sym };
  const src = {};
  for (const R of ['MW', 'ZW']) {
    S.region = R;
    const ids = P.filter(p => p.dir === 'tr' && !p.oos && !p.custom && regOK(p)).map(p => p.id);
    out.regions[R] = { curs: REG[R].cur.slice(), pickups: REG[R].pickups.map(x => [x[0], x[1]]) };
    for (const id of ids) {
      const p = byId(id), u = unit(p);
      const e = out.products[id] || (out.products[id] = { n: p.name, cat: p.cat, hub: hubOf(p), kg: p.kg, sizes: p.sizes || null, colors: (p.colors || []).map(c => c[0]), px: {}, r: [], base: p.base, d: p.deal || 0, cl: isCloth(p) ? 1 : 0, sh: isShoe(p) ? 1 : 0 });
      e.r.push(R); e.px[R] = [u.deal, u.floor];
      const l = srcUrl(p); if (l) src[id] = l;
    }
  }
  S.region = keep;
  // what search engines and the search report need: names of departments and aisles, and each item's brand, aisle, words and photo
  const seo = { cats: {}, subs: {}, list: [], p: {} };
  for (const c of CAT) { seo.cats[c.id] = c.name; seo.list.push([c.id, c.name, c.subs.map(s => s[0])]); for (const s of c.subs) seo.subs[c.id + '-' + s[0]] = s[1]; }
  for (const id of Object.keys(out.products)) { const p = byId(id), im = (p.img && p.img[0]) || ''; seo.p[id] = [p.brand || '', p.sub || '', String(p.desc || '').slice(0, 260), im && !/^(https?:)?\/\//.test(im) ? '/' + im.replace(/^\//, '') : '', p.pop || 0]; }
  return { cat: out, src, seo };
})()"""
with sync_playwright() as p:
    b = p.chromium.launch(); m = b.new_page()
    m.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    m.goto(URL); time.sleep(2)
    d = m.evaluate(JS); b.close()
cat = d['cat']; cat['v'] = str(int(time.time()))
for k, v in cat['set'].items():
    if v is None: raise SystemExit('missing setting ' + k)
json.dump(cat, open(OUT + 'catalog.json', 'w'), separators=(',', ':'))
json.dump(d['src'], open(OUT + 'sources.json', 'w'), separators=(',', ':'))
json.dump(d['seo'], open(OUT + 'seo.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('products', len(cat['products']), 'MW', sum('MW' in x['r'] for x in cat['products'].values()), 'ZW', sum('ZW' in x['r'] for x in cat['products'].values()), 'sources', len(d['src']), 'set', cat['set'], 'curs', {k: v['curs'] for k, v in cat['regions'].items()})
