// Pages for search engines (and for anyone who lands from Google): plain, fast HTML for every department, aisle and item,
// with real prices from the same pricing code that checkout uses, plus a sitemap. Each page links into the shop.
// Nothing here names where products are bought or the exchange rates used.
import CATALOG from './catalog.json';
import { COMPANY, POLICIES, entityLine } from './company.js';
import SEO from './seo.json';
import { pxOf, money, openHubs } from './pricing.js';
import { isHidden } from './inv.js';

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const site = env => String(env.SITE_URL || 'https://www.creativeincmw.com').replace(/\/$/, '');
export const ABOUT = 'Nyasa202 is an online shop for Malawi and Zimbabwe. We bring clothes, shoes, modest wear, beauty, home, tech, car accessories and gifts from Istanbul, Turkey, and you collect them at a pickup point in Lilongwe, Blantyre, Mzuzu, Harare or Bulawayo, or have them brought to your door. Prices are in kwacha or US dollars, and you can track every order step by step.';
const CITIES = 'Lilongwe, Blantyre, Mzuzu, Harare and Bulawayo';
const BLURB = {
  women: 'Dresses, tops, jeans, suits and evening wear from Istanbul’s fashion houses.',
  modest: 'Abayas, kaftans, hijabs, modest dresses and prayer sets, made in Turkey.',
  men: 'Suits, shirts, trousers, jackets and everyday basics cut in Turkey.',
  kids: 'Clothes, school bags, baby carriers, bottles and toys for babies and children.',
  shoes: 'Heels, sneakers, sandals, men’s shoes and handbags.',
  beauty: 'Wigs, hair tools, skincare, make-up and grooming.',
  acc: 'Watches, jewellery, sunglasses, belts and wallets.',
  home: 'Bedding, towels, kitchenware, rugs, curtains, small appliances and storage.',
  sports: 'Football kits, running shoes and gym wear.',
  tech: 'Chargers, cables, earbuds, speakers, smartwatches, laptop stands, memory and gaming controllers.',
  auto: 'Phone holders, car chargers, seat covers, mats, dash cams, car care and motorbike gear.',
  gifts: 'Cute charms, plushies, sticker books, planners, mugs, candles, party décor and photo frames.',
  hobby: 'Crochet kits, jigsaws, chess sets, table games, ukuleles and camping chairs.'
};
const REGS = [['MW', 'Malawi'], ['ZW', 'Zimbabwe']];

// the items search engines may see: open stores, not hidden by the team (worked out once a minute, not per card)
let MEMO = { k: '', at: 0, v: null };
function items(env) {
  const open = openHubs(env), k = open.join() + CATALOG.v;
  if (MEMO.v && MEMO.k === k && Date.now() - MEMO.at < 60e3) return MEMO.v;
  MEMO = { k, at: Date.now(), v: null };
  return MEMO.v = Object.entries(CATALOG.products).filter(([id, p]) => open.includes(p.hub) && !isHidden(id)).map(([id, p]) => {
    const x = SEO.p[id] || [];
    return { id, n: p.n, cat: p.cat, sub: x[1] || '', brand: x[0] || '', desc: x[2] || '', img: x[3] || '', pop: x[4] || 0, p, sizes: p.sizes, colors: p.colors };
  });
}
// items whose shop photo is cut from a sprite sheet have no single image file: show them without one (never a broken link)
const photo = (it, w = 400) => !it.img || /data:|sheet:/.test(it.img) ? '' : it.img.startsWith('/i/') ? `${it.img}?w=${w}` : it.img;
function priceOf(it, R) {
  if (!it.p.r.includes(R)) return null;
  try {
    const cur = CATALOG.regions[R].curs[0], M = money(cur), usd = pxOf(it.p, R, it.id)[0];
    return { cur, v: M.cv(usd), txt: M.fmt(M.cv(usd)) };
  } catch (e) { return null; }
}
const subName = (cat, sub) => SEO.subs[`${cat}-${sub}`] || '';
const catName = cat => SEO.cats[cat] || cat;

function page(env, { path, title, desc, h1, body, ld = [], img }) {
  const S = site(env), url = S + path, ogImg = img ? (img.startsWith('http') ? img : S + img) : `${S}/img/og.jpg`;
  const deps = SEO.list.filter(([c]) => items(env).some(i => i.cat === c));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Nyasa202"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(ogImg)}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/icon/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#0D1B26">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600..800&family=Figtree:wght@400..700&display=swap">
<style>
:root{--ink:#0E2A2D;--soft:#4C6466;--line:#D3DFDB;--mist:#EBF1EE;--acc:#2350D8;--hero:#0D1B26;--gold:#FFC978}
*{box-sizing:border-box}body{margin:0;background:var(--mist);color:var(--ink);font:15px/1.55 Figtree,system-ui,sans-serif}
a{color:inherit}h1,h2,h3{font-family:"Bricolage Grotesque",system-ui,sans-serif;line-height:1.1;margin:0}
.top{background:var(--hero);color:#fff}.wrap{max-width:1180px;margin:0 auto;padding:0 18px}
.bar{display:flex;gap:14px;align-items:center;padding:14px 0;flex-wrap:wrap}.logo{display:flex;gap:9px;align-items:center;text-decoration:none;font:800 22px "Bricolage Grotesque",sans-serif}.logo img{width:30px;height:30px}.logo b{color:var(--gold)}
form.s{flex:1;min-width:220px;display:flex}form.s input{flex:1;border:0;border-radius:999px 0 0 999px;padding:11px 16px;font:inherit}form.s button{border:0;border-radius:0 999px 999px 0;padding:0 18px;background:var(--gold);font:700 14px Figtree,sans-serif;color:#2A2203;cursor:pointer}
.cta{display:inline-flex;align-items:center;gap:8px;background:var(--acc);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:12px 20px}
nav.d{display:flex;gap:6px;overflow-x:auto;padding:0 0 14px;scrollbar-width:none}nav.d a{white-space:nowrap;text-decoration:none;color:#fff;opacity:.86;padding:7px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.22);font-size:14px}nav.d a:hover{opacity:1;background:rgba(255,255,255,.1)}
.hd{padding:28px 0 8px}.hd h1{font-size:clamp(28px,4.2vw,44px)}.hd p{color:var(--soft);max-width:760px;margin:10px 0 0}.crumb{font-size:13px;color:var(--soft);margin-bottom:10px}.crumb a{text-decoration:none}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}.chips a{background:#fff;border:1px solid var(--line);border-radius:999px;padding:7px 13px;text-decoration:none;font-size:14px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px;margin:18px 0 28px}.c{background:#fff;border-radius:16px;overflow:hidden;text-decoration:none;display:flex;flex-direction:column;border:1px solid var(--line)}
.c .im{aspect-ratio:4/5;background:#F1F5F3}.c img{width:100%;height:100%;object-fit:cover;display:block}.c .t{padding:10px 12px 12px;display:grid;gap:3px}.c small{color:var(--soft);font-size:12px}.c b{font-weight:600;font-size:14px;line-height:1.3}.c .pr{font-weight:800;font-size:15px}.c .pr span{font-weight:500;color:var(--soft);font-size:12px}
.pp{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;padding:26px 0}.pp .ph{background:#fff;border-radius:20px;overflow:hidden;aspect-ratio:4/5;border:1px solid var(--line)}.pp .ph img{width:100%;height:100%;object-fit:cover}
.pp h1{font-size:clamp(26px,3.6vw,38px)}.prices{display:grid;gap:8px;margin:18px 0}.prices div{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:flex;justify-content:space-between;gap:10px}.prices b{font-size:18px}
.meta{color:var(--soft);font-size:14px}.how{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin-top:16px;font-size:14px;color:var(--soft)}
.pager{display:flex;gap:8px;justify-content:center;margin-bottom:30px}.pager a{background:#fff;border:1px solid var(--line);border-radius:999px;padding:8px 14px;text-decoration:none}
footer{background:var(--hero);color:rgba(255,255,255,.82);padding:28px 0;margin-top:20px;font-size:14px}footer h2{color:#fff;font-size:20px;margin-bottom:8px}footer a{color:#fff}footer .cols{display:grid;grid-template-columns:2fr 1fr;gap:24px}footer .legal{margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.18);font-size:12.5px}footer .legal nav{display:flex;flex-wrap:wrap;gap:4px 14px;margin-bottom:8px}footer .legal p{margin:0 0 6px}
@media(max-width:720px){.pp{grid-template-columns:1fr}footer .cols{grid-template-columns:1fr}.g{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}
</style>${ld.map(x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('')}</head><body>
<header class="top"><div class="wrap"><div class="bar"><a class="logo" href="/"><img src="/img/icon/icon.svg" alt=""><span>Nyasa<b>202</b></span></a><form class="s" action="/search" method="get" role="search"><input name="q" placeholder="Search dresses, phone chargers, wigs…" aria-label="Search the shop"><button>Search</button></form><a class="cta" href="/">Open the shop</a></div>
<nav class="d" aria-label="Departments">${deps.map(([c, n]) => `<a href="/shop/${c}">${esc(n)}</a>`).join('')}</nav></div></header>
<main class="wrap">${body}</main>
<footer><div class="wrap cols"><div><h2>About Nyasa202</h2><p>${esc(ABOUT)}</p></div><div><h2>Shop</h2><p><a href="/shop">All departments</a><br><a href="/">Open the shop</a><br><a href="/#account">Your account and orders</a></p><p>Questions? Email <a href="mailto:${COMPANY.email}">${COMPANY.email}</a> or call or WhatsApp <a href="tel:${COMPANY.phone.replace(/[^\d+]/g, '')}">${COMPANY.phone}</a></p></div></div>
<div class="wrap legal"><nav aria-label="Policies">${POLICIES.map(([s, n]) => `<a href="/${s}">${esc(n)}</a>`).join('')}</nav><p>${esc(entityLine())}</p><p>© ${new Date().getFullYear()} ${COMPANY.legalName}. All rights reserved.</p></div></footer>
</body></html>`;
}
const card = (it, env) => {
  const mw = priceOf(it, 'MW'), zw = priceOf(it, 'ZW'), pr = mw || zw;
  return `<a class="c" href="/p/${it.id}"><span class="im">${photo(it) ? `<img src="${esc(photo(it))}" alt="${esc(it.n)}" loading="lazy" width="400" height="500">` : ''}</span><span class="t">${it.brand ? `<small>${esc(it.brand)}</small>` : ''}<b>${esc(it.n)}</b>${pr ? `<span class="pr">${esc(pr.txt)} <span>${mw ? 'in Malawi' : 'in Zimbabwe'}</span></span>` : ''}</span></a>`;
};
const ORG = env => ({ '@context': 'https://schema.org', '@type': 'OnlineStore', name: 'Nyasa202', legalName: COMPANY.legalName, url: site(env) + '/', logo: site(env) + '/img/icon/icon-512.png', description: ABOUT, email: COMPANY.email, identifier: { '@type': 'PropertyValue', propertyID: 'Malawi company number', value: COMPANY.companyNo }, address: { '@type': 'PostalAddress', streetAddress: 'Mtawali Properties, Plot No. 188, Kalulu Ring Road, Area 47', addressLocality: 'Lilongwe', addressCountry: 'MW' }, areaServed: [{ '@type': 'Country', name: 'Malawi' }, { '@type': 'Country', name: 'Zimbabwe' }], contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: '+905389598977', availableLanguage: ['English'] } });
const crumbsLd = (env, list) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site(env) + path })) });

function listing(env, url, cat, sub) {
  const all = items(env).filter(i => (!cat || i.cat === cat) && (!sub || i.sub === sub)).sort((a, b) => b.pop - a.pop);
  if (!all.length) return null;
  const per = 60, pages = Math.ceil(all.length / per), pg = Math.min(pages, Math.max(1, +url.searchParams.get('page') || 1)), shown = all.slice((pg - 1) * per, pg * per);
  const name = sub ? subName(cat, sub) : cat ? catName(cat) : 'All departments';
  const low = Math.min(...all.map(i => (priceOf(i, 'MW') || { v: Infinity }).v)), lowTxt = isFinite(low) ? money(CATALOG.regions.MW.curs[0]).fmt(low) : '';
  const path = cat ? `/shop/${cat}${sub ? '/' + sub : ''}` : '/shop';
  const blurb = cat ? (BLURB[cat] || '') : 'Everything in the shop, by department.';
  const intro = `${blurb} ${all.length} ${all.length === 1 ? 'item' : 'items'}${lowTxt ? `, from ${lowTxt}` : ''}. Order online and collect in ${CITIES}, or get it delivered to your door.`;
  const subs = cat && !sub ? SEO.list.find(c => c[0] === cat)[2].filter(s => all.some(i => i.sub === s)) : [];
  const deps = !cat ? SEO.list.filter(([c]) => items(env).some(i => i.cat === c)) : [];
  const crumbs = [['Home', '/'], ['Shop', '/shop'], ...(cat ? [[catName(cat), `/shop/${cat}`]] : []), ...(sub ? [[name, path]] : [])];
  const title = `${name}${cat ? ' in Malawi and Zimbabwe' : ''} | Nyasa202${pg > 1 ? ` (page ${pg})` : ''}`;
  const body = `<div class="hd"><div class="crumb">${crumbs.map(([n, p], i) => i < crumbs.length - 1 ? `<a href="${p}">${esc(n)}</a> › ` : esc(n)).join('')}</div><h1>${esc(name)}${cat ? ' delivered to Malawi and Zimbabwe' : ''}</h1><p>${esc(intro)}</p></div>
${subs.length ? `<div class="chips">${subs.map(s => `<a href="/shop/${cat}/${s}">${esc(subName(cat, s))}</a>`).join('')}</div>` : ''}${deps.length ? `<div class="chips">${deps.map(([c, n]) => `<a href="/shop/${c}">${esc(n)}</a>`).join('')}</div>` : ''}
<div class="g">${shown.map(i => card(i, env)).join('')}</div>${pages > 1 ? `<div class="pager">${pg > 1 ? `<a href="${path}${pg - 1 > 1 ? '?page=' + (pg - 1) : ''}">‹ Previous</a>` : ''}<span>Page ${pg} of ${pages}</span>${pg < pages ? `<a href="${path}?page=${pg + 1}">Next ›</a>` : ''}</div>` : ''}
<p style="text-align:center;margin:0 0 30px"><a class="cta" href="/#${cat ? `c-${cat}${sub ? '-' + sub : ''}` : 'home'}">Shop ${esc(name.toLowerCase())} with sizes, colours and try-on</a></p>`;
  const ld = [ORG(env), crumbsLd(env, crumbs), { '@context': 'https://schema.org', '@type': 'CollectionPage', name, description: intro, url: site(env) + path, mainEntity: { '@type': 'ItemList', numberOfItems: all.length, itemListElement: shown.slice(0, 30).map((i, k) => ({ '@type': 'ListItem', position: (pg - 1) * per + k + 1, url: `${site(env)}/p/${i.id}`, name: i.n })) } }];
  return page(env, { path: path + (pg > 1 ? `?page=${pg}` : ''), title, desc: intro.slice(0, 158), body, ld, img: shown[0] ? photo(shown[0], 800) : '' });
}

function product(env, id) {
  const it = items(env).find(i => i.id === id); if (!it) return null;
  const prices = REGS.map(([R, n]) => [n, priceOf(it, R)]).filter(x => x[1]);
  const cname = catName(it.cat), sname = it.sub ? subName(it.cat, it.sub) : '';
  const crumbs = [['Home', '/'], ['Shop', '/shop'], [cname, `/shop/${it.cat}`], ...(sname ? [[sname, `/shop/${it.cat}/${it.sub}`]] : []), [it.n, `/p/${id}`]];
  const more = items(env).filter(i => i.id !== id && i.cat === it.cat && (!it.sub || i.sub === it.sub)).sort((a, b) => b.pop - a.pop).slice(0, 8);
  const desc = `${it.n}${it.brand ? ' by ' + it.brand : ''}${prices[0] ? `, ${prices[0][1].txt} in ${prices[0][0]}` : ''}. ${it.desc ? it.desc + ' ' : ''}Order on Nyasa202 and collect in ${CITIES}.`.slice(0, 158);
  const body = `<div class="pp"><div class="ph">${photo(it, 800) ? `<img src="${esc(photo(it, 800))}" alt="${esc(it.n)}" width="800" height="1000">` : ''}</div><div>
<div class="crumb">${crumbs.slice(0, -1).map(([n, p]) => `<a href="${p}">${esc(n)}</a>`).join(' › ')}</div>${it.brand ? `<div class="meta">${esc(it.brand)}</div>` : ''}<h1>${esc(it.n)}</h1>${it.desc ? `<p>${esc(it.desc)}</p>` : ''}
<div class="prices">${prices.map(([n, p]) => `<div><span>Price in ${esc(n)}</span><b>${esc(p.txt)}</b></div>`).join('')}</div>
${it.sizes && it.sizes.length ? `<p class="meta">Sizes: ${esc(it.sizes.join(', '))}</p>` : ''}${it.colors && it.colors.length ? `<p class="meta">Colours: ${esc(it.colors.join(', '))}</p>` : ''}
<p><a class="cta" href="/#p-${id}">${it.sizes && it.sizes.length ? 'Choose your size and add to bag' : 'Add to bag in the shop'}</a></p>
<div class="how"><b>How it works.</b> Order and pay online. We bring it from Istanbul and tell you at every step. Collect it in ${CITIES}, or get it delivered to your door. Prices include delivery to the pickup point.</div></div></div>
${more.length ? `<h2 style="margin:6px 0 0">More ${esc((sname || cname).toLowerCase())}</h2><div class="g">${more.map(i => card(i, env)).join('')}</div>` : ''}`;
  const ld = [crumbsLd(env, crumbs), { '@context': 'https://schema.org', '@type': 'Product', name: it.n, sku: id, url: `${site(env)}/p/${id}`, ...(photo(it, 800) ? { image: [site(env) + photo(it, 800)] } : {}), ...(it.desc ? { description: it.desc } : {}), ...(it.brand ? { brand: { '@type': 'Brand', name: it.brand } } : {}), category: sname ? `${cname} > ${sname}` : cname,
    offers: REGS.map(([R, n]) => { const p = priceOf(it, R); return p && { '@type': 'Offer', price: p.v, priceCurrency: p.cur, availability: 'https://schema.org/InStock', url: `${site(env)}/p/${id}`, eligibleRegion: { '@type': 'Country', name: n }, seller: { '@type': 'Organization', name: 'Nyasa202' } }; }).filter(Boolean) }];
  return page(env, { path: `/p/${id}`, title: `${it.n}${prices[0] ? ` · ${prices[0][1].txt}` : ''} | Nyasa202`, desc, body, ld, img: photo(it, 800) });
}

function sitemap(env) {
  const S = site(env), d = new Date(+CATALOG.v * 1000 || Date.now()).toISOString().slice(0, 10), all = items(env);
  const urls = [['/', '1.0'], ['/shop', '0.8'], ...POLICIES.map(([sl]) => ['/' + sl, '0.3'])];
  for (const [c, , subs] of SEO.list) { if (!all.some(i => i.cat === c)) continue; urls.push([`/shop/${c}`, '0.8']); for (const s of subs) if (all.some(i => i.cat === c && i.sub === s)) urls.push([`/shop/${c}/${s}`, '0.6']); }
  for (const i of all) urls.push([`/p/${i.id}`, '0.5']);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([p, pr]) => `<url><loc>${S}${p}</loc><lastmod>${d}</lastmod><priority>${pr}</priority></url>`).join('\n')}\n</urlset>`;
}

const html = (s, status = 200) => new Response(s, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=600', 'x-content-type-options': 'nosniff' } });
// null when the path isn't one of ours, so the shop's own files are served
export function handle(req, env, url) {
  const p = url.pathname.replace(/\/+$/, '') || '/';
  if (p === '/sitemap.xml') return new Response(sitemap(env), { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
  if (p === '/search') { const q = String(url.searchParams.get('q') || '').slice(0, 80); return Response.redirect(`${site(env)}/${q ? '#q=' + encodeURIComponent(q) : ''}`, 302); }
  if (env.GSC_FILE && p === '/' + env.GSC_FILE) return new Response(`google-site-verification: ${env.GSC_FILE}`, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  let m;
  if (p === '/shop') return html(listing(env, url));
  if ((m = p.match(/^\/shop\/([a-z_]+)(?:\/([a-z0-9_]+))?$/))) { const r = SEO.cats[m[1]] ? listing(env, url, m[1], m[2] || null) : null; return r ? html(r) : html(notFound(env), 404); }
  if ((m = p.match(/^\/p\/([a-z0-9_-]{2,40})$/i))) { const r = product(env, m[1]); return r ? html(r) : html(notFound(env), 404); }
  return null;
}
const notFound = env => page(env, { path: '/shop', title: 'Not found | Nyasa202', desc: ABOUT, body: `<div class="hd"><h1>That item has moved on</h1><p>It may have sold out. Here’s everything we have now.</p><p style="margin-top:16px"><a class="cta" href="/shop">See all departments</a></p></div>` });
