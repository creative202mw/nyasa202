/* Nyasa202 team dashboard. Every call goes to /api/team, which checks the Cloudflare Access login again on the server. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), main = $('#main');
  const IC = {"home":"M4 11l8-7 8 7v9h-5v-6H9v6H4z","bag":"M6 7h12l1 13H5zM9 7V6a3 3 0 0 1 6 0v1","box":"M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9","gift":"M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.2-2.6-4.6-3.6-5.2-1.6C6.2 7.4 9.4 7 12 7zM12 7c1.2-2.6 4.6-3.6 5.2-1.6.6 2-2.6 1.6-5.2 1.6z","refresh":"M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7","user":"M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c1-4 4.5-6 8-6s7 2 8 6","bell":"M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0","check":"M5 12.5l4.5 4.5L19 7.5","x":"M6 6l12 12M18 6L6 18","copy":"M9 9h10v10H9zM5 15V5h10","wa":"M4 20l1.2-3.6A8 8 0 1 1 8.4 19zM9 9.2c0 3 2.6 5.6 5.8 5.8l1.2-1.4-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z","phone":"M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5zM11 18h2","link":"M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7","card":"M3 6h18v12H3zM3 10h18M7 15h4","truck":"M2 6h12v10H2zM14 9.5h4.5L22 13v3h-8M5 17.5a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0M15.5 17.5a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0","plane":"M2 13l8-1 5-8h3l-3 8 5 .5 2-2.5h2l-1 4 1 4h-2l-2-2.5-5 .5 3 8h-3l-5-8-8-1z","sparkle":"M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z","chart":"M4 20V11M10 20V5M16 20v-7M3 20h18","clock":"M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 7v5l3 2","search":"M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM16.5 16.5L21 21","pin":"M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11zM9.8 10a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0","info":"M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 11v5M12 8h.01","lock":"M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3","right":"M9 6l6 6-6 6","left":"M15 6l-6 6 6 6","trash":"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13","eye":"M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0","tag":"M3 12V4h8l10 10-8 8zM7 8h.01","wallet":"M3 7h16v12H3zM3 7l12-3v3M15 13h4","globe":"M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M3 12h18M12 3c3 3.4 3 14.6 0 18M12 3c-3 3.4-3 14.6 0 18","star":"M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z","shield":"M12 3l8 3v6c0 4.6-3.4 8.1-8 9-4.6-.9-8-4.4-8-9V6zM8.5 12l2.5 2.5 4.5-5","send":"M3 11l18-8-8 18-2-8zM11 13l10-10","grid":"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z","camera":"M4 8h3l2-3h6l2 3h3v11H4zM9 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0"};
  const I = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n] || IC.info}"/></svg>`;
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^https:\/\//.test(String(u || '')) ? String(u) : '';
  const PHOTOS = new Set(window.NY_PHOTOS || []);
  const ST = ['awaiting_payment', 'awaiting_ok', 'paid', 'bought', 'checked', 'on_the_way', 'ready', 'collected', 'cancelled'];
  const FLOW = [['paid', 'Paid'], ['bought', 'Bought'], ['checked', 'Checked'], ['on_the_way', 'On the way'], ['ready', 'Arrived'], ['collected', 'With them']];
  const LBL = { awaiting_payment: 'Waiting for payment', awaiting_ok: 'Waiting for sender', paid: 'Paid · to buy', bought: 'Bought', checked: 'Checked', on_the_way: 'On the way', ready: 'Arrived in city', collected: 'With the customer', cancelled: 'Cancelled' };
  const NEXT = { paid: ['bought', 'Mark bought'], bought: ['checked', 'Mark checked and photographed'], checked: ['on_the_way', 'Mark on the way'], on_the_way: ['ready', 'Mark arrived in the city'], ready: ['collected', 'Mark collected or delivered'] };
  const SETUP = { database: ['Database', 'D1 database connected'], sessionSecret: ['Session secret', 'SESSION_SECRET signs sign-in codes'], email: ['Email', 'RESEND_API_KEY and a verified domain'], telegram: ['Team alerts', 'TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID'], access: ['Team login', 'ACCESS_TEAM_DOMAIN and ACCESS_AUD'], paytr: ['PayTR card links', 'PAYTR_MERCHANT_ID, _KEY and _SALT'], turnstile: ['Bot check', 'TURNSTILE_SITE_KEY and TURNSTILE_SECRET'], google: ['Google sign-in', 'GOOGLE_CLIENT_ID'], whatsapp: ['WhatsApp messages', 'Optional: WHATSAPP_TOKEN, WHATSAPP_PHONE_ID and 3 templates'], paychangu: ['Kwacha payments', 'Optional: PAYCHANGU_SECRET_KEY'], apple: ['Apple sign-in', 'Optional: APPLE_SERVICES_ID'], paytrFx: ['Charge in GBP/EUR/USD', 'Optional: PAYTR_FX=1 once PayTR allows it'] };
  const OPTIONAL = ['whatsapp', 'paychangu', 'apple', 'paytrFx'];
  const TABS = [['today', 'Today', 'home'], ['orders', 'Orders', 'box'], ['buy', 'Buy list', 'bag'], ['requests', 'Requests', 'sparkle'], ['bags', 'Gift bags', 'gift'], ['returns', 'Returns', 'refresh'], ['customers', 'Customers', 'user']];
  const tz = { timeZone: 'Europe/Istanbul' };
  const dt = t => t ? new Date(t).toLocaleString('en-GB', { ...tz, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  const ago = t => { const m = (Date.now() - t) / 6e4; return m < 1 ? 'just now' : m < 60 ? Math.round(m) + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const wa = (phone, text) => { const d = String(phone || '').replace(/\D/g, ''); return d.length >= 8 ? `https://wa.me/${d}?text=${encodeURIComponent(text)}` : ''; };
  const first = n => String(n || '').trim().split(/\s+/)[0] || '';
  const thumbs = (ids, n = 3) => `<span class="ths">${(ids.length ? ids : ['']).slice(0, n).map(id => `<span>${PHOTOS.has(id) ? `<img src="/img/p/${esc(id)}-1.webp" alt="" loading="lazy">` : I('bag')}</span>`).join('')}</span>`;
  const pill = (s, txt) => `<span class="st ${esc(s)}">${esc(txt || LBL[s] || s)}</span>`;
  const MARK = (acc, ink) => { let r = ''; for (let a = 196; a <= 344; a += 21.14) { const x = a * Math.PI / 180; r += `<line x1="${(20 + Math.cos(x) * 11.5).toFixed(1)}" y1="${(21 + Math.sin(x) * 11.5).toFixed(1)}" x2="${(20 + Math.cos(x) * 16).toFixed(1)}" y2="${(21 + Math.sin(x) * 16).toFixed(1)}"/>`; } return `<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="${acc}" stroke-width="2.3" stroke-linecap="round">${r}</g><path d="M11.5 21a8.5 8.5 0 0 1 17 0z" fill="${acc}"/><path d="M4 26.5c3-2.2 5.6-2.2 8.6 0s5.6 2.2 8.6 0 5.6-2.2 8.6 0 3.3 1.6 6.2 0" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M9 32c2.5-1.8 4.8-1.8 7.3 0s4.8 1.8 7.3 0 4.8-1.8 7.3 0" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".55"/></svg>`; };
  $('#mark').innerHTML = $('#mark2').innerHTML = MARK('#FFC978', '#FFFFFF');
  let S = { tab: 'today', sum: null, orders: null, filter: '', q: '', who: '', open: null };
  try { const t = sessionStorage.getItem('nyteam:tab'); if (TABS.some(x => x[0] === t)) S.tab = t; } catch (e) {}

  function toast(msg, bad) { const t = $('#toast'); t.textContent = msg; t.className = 'toast on' + (bad ? ' bad' : ''); clearTimeout(toast.t); toast.t = setTimeout(() => { t.className = 'toast'; }, 2800); }
  async function api(method, path, data) {
    let r;
    try { r = await fetch('/api/team/' + path, { method, credentials: 'same-origin', headers: data ? { 'content-type': 'application/json' } : {}, body: data ? JSON.stringify(data) : undefined, redirect: 'manual' }); }
    catch (e) { gate('offline'); throw e; }
    if (r.type === 'opaqueredirect' || r.status === 0) { gate('expired'); const e = new Error('expired'); e.code = 'expired'; throw e; }
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j) {
      const code = (j && j.error) || 'error';
      if (['team_signin_required', 'not_on_team', 'bad_audience', 'bad_issuer', 'expired', 'bad_signature', 'unknown_key', 'team_access_not_configured'].includes(code)) gate(code);
      const e = new Error(code); e.code = code; e.detail = j && j.detail; throw e;
    }
    return j;
  }
  function gate(code) {
    const msg = { not_on_team: 'Your email isn’t on the team list. Ask the owner to add it to TEAM_EMAILS.', team_access_not_configured: 'Team login isn’t set up yet. Add ACCESS_TEAM_DOMAIN and ACCESS_AUD to the worker settings.', offline: 'Can’t reach the server. Check your connection.' }[code];
    main.innerHTML = `<div class="gate card"><span class="seal">${MARK('#FFC978', '#FFFFFF')}</span><h1 style="margin:6px 0 0">Team only</h1><p class="sub">${msg ? esc(msg) : 'Sign in with your team email to continue.'}</p>${msg ? '<button class="btn pri" data-act="reload">Try again</button>' : `<a class="btn pri" href="/api/team/login">${I('lock')}Sign in</a>`}</div>`;
  }

  /* ---------- navigation ---------- */
  function counts() { const c = (S.sum && S.sum.counts) || {}; return { orders: (c.paid || 0) + (c.awaiting_payment || 0) + (c.awaiting_ok || 0), buy: c.paid || 0, requests: (S.sum && S.sum.newRequests) || 0, returns: (S.sum && S.sum.openReturns) || 0 }; }
  function drawNav() {
    const n = counts(), badge = k => n[k] ? `<span class="n">${n[k]}</span>` : '';
    $('#nav').innerHTML = TABS.map(([k, l, ic]) => `<button data-tab="${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${I(ic)}${l}${badge(k)}</button>`).join('');
    const main5 = TABS.slice(0, 4), inMore = !main5.some(t => t[0] === S.tab), moreN = n.returns;
    $('#tabbar').innerHTML = main5.map(([k, l, ic]) => `<button data-tab="${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${I(ic)}${l.split(' ')[0]}${badge(k)}</button>`).join('') + `<button data-act="more" ${inMore ? 'aria-current="page"' : ''}>${I('grid')}More${moreN ? `<span class="n">${moreN}</span>` : ''}</button>`;
  }
  async function loadSummary() { S.sum = await api('GET', 'summary'); drawNav(); return S.sum; }

  /* ---------- today ---------- */
  async function today() {
    const s = await loadSummary(), c = s.counts || {};
    const h = +new Date().toLocaleString('en-GB', { ...tz, hour: 'numeric', hour12: false }), hi = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    const flowMax = Math.max(1, ...FLOW.map(([k]) => c[k] || 0));
    const req = Object.keys(SETUP).filter(k => !OPTIONAL.includes(k)), ready = req.filter(k => s.setup[k]).length;
    const tg = s.telegramLast, wl = s.whatsappLast;
    const note = k => k === 'telegram' && tg ? (tg.ok ? `Last alert delivered ${ago(tg.at)}` : `${tg.err} · ${ago(tg.at)}`) : k === 'whatsapp' && wl ? (wl.ok ? `Last message delivered ${ago(wl.at)}` : `${wl.err} · ${ago(wl.at)}`) : null;
    const okOf = k => s.setup[k] && !(k === 'telegram' && tg && !tg.ok) && !(k === 'whatsapp' && wl && !wl.ok);
    main.innerHTML = `<section class="hero"><span class="eyebrow">${new Date().toLocaleDateString('en-GB', { ...tz, weekday: 'long', day: 'numeric', month: 'long' })} · Istanbul</span>
      <h1>${hi}${S.who ? ', ' + esc(first(S.who.split('@')[0].replace(/[._-]+/g, ' '))) : ''}</h1><p class="sub">${(c.paid || 0) ? `${c.paid} paid order${c.paid > 1 ? 's' : ''} waiting to be bought.` : 'Nothing waiting to be bought right now.'}${ready < req.length ? ` ${req.length - ready} setup step${req.length - ready > 1 ? 's' : ''} left.` : ''}</p>
      <div class="glass"><button class="gl ${(c.paid || 0) ? 'hot' : ''}" data-act="tab" data-v="buy">${I('bag')}<b>${c.paid || 0}</b><small>to buy</small></button>
        <button class="gl" data-act="filter" data-v="awaiting_payment">${I('card')}<b>${c.awaiting_payment || 0}</b><small>waiting for payment</small></button>
        <button class="gl ${s.newRequests ? 'hot' : ''}" data-act="tab" data-v="requests">${I('sparkle')}<b>${s.newRequests || 0}</b><small>requests to quote</small></button>
        <button class="gl ${s.openReturns ? 'hot' : ''}" data-act="tab" data-v="returns">${I('refresh')}<b>${s.openReturns || 0}</b><small>returns to answer</small></button></div></section>
      <div class="pipe">${FLOW.map(([k, l]) => `<button class="pst ${k === 'paid' && c[k] ? 'go' : ''}" data-act="filter" data-v="${k}"><small>${l}</small><b>${c[k] || 0}</b><span class="bar"><i style="width:${Math.round((c[k] || 0) / flowMax * 100)}%"></i></span></button>`).join('')}</div>
      <div class="cols"><section class="card"><h2>${I('shield')}Setup <span class="ring" style="--p:${(ready / req.length).toFixed(2)}"><span>${ready}/${req.length}</span></span></h2>
          ${Object.entries(SETUP).map(([k, [n, d]]) => { const ok = okOf(k), opt = OPTIONAL.includes(k) && !s.setup[k], nt = note(k); return `<div class="check ${ok ? 'ok' : opt ? 'opt' : 'no'}"><i>${I(ok ? 'check' : opt ? 'plus' in IC ? 'plus' : 'info' : 'x')}</i><span><b>${n}</b><small>${esc(nt || (ok ? 'Ready' : d))}</small></span></div>`; }).join('')}
          <div class="line" style="margin-top:14px"><button class="btn sm" data-act="testalert">${I('bell')}Send a test alert</button></div></section>
        <div class="stack"><section class="card"><h2>${I('chart')}Last 30 days</h2>${(s.revenue30 || []).length ? s.revenue30.map(r => `<div class="rev"><span><b>${esc(r.cur)} ${Number(r.t).toLocaleString('en-GB', { maximumFractionDigits: 0 })}</b></span><small>${r.n} paid order${r.n === 1 ? '' : 's'}</small></div>`).join('') : '<p class="sub" style="margin:0">No paid orders yet. They show up here as money comes in.</p>'}
          <div class="rev"><span><b>${s.customers}</b></span><small>customers</small></div><div class="rev"><span><b>${s.activeBags}</b></span><small>live gift bags</small></div></section>
          <section class="card"><h2>${I('globe')}Rates in the shop</h2><p class="sub" style="margin:-6px 0 12px;font-size:13px">Team only. Per 1 USD. Catalog ${esc(s.catalogVersion || '')}.</p><div class="rates">${Object.entries(s.rates || {}).map(([k, v]) => `<div><b>${esc(k === 'usdTry' ? 'USD → TRY' : k)}</b>${Number(v).toLocaleString('en-GB', { maximumFractionDigits: 4 })}</div>`).join('')}</div></section></div></div>`;
  }

  /* ---------- orders ---------- */
  async function orders() {
    if (!S.sum) await loadSummary().catch(() => {});
    const c = (S.sum && S.sum.counts) || {}, qs = S.q ? 'q=' + encodeURIComponent(S.q) : S.filter ? 'status=' + S.filter : '';
    main.innerHTML = `<div class="ph"><div><span class="eyebrow">Orders</span><h1>${S.q ? `Search: “${esc(S.q)}”` : S.filter ? esc(LBL[S.filter]) : 'Recent and open orders'}</h1></div></div>
      <div class="bar"><label class="search">${I('search')}<input type="search" placeholder="Order number or customer name" value="${esc(S.q)}" data-in="q" enterkeyhint="search"></label></div>
      <div class="chips"><button class="chip-f" data-act="filter" data-v="" aria-pressed="${!S.filter && !S.q}">Recent</button>${ST.map(k => `<button class="chip-f" data-act="filter" data-v="${k}" aria-pressed="${S.filter === k}">${esc(LBL[k])}<span class="n">${c[k] || 0}</span></button>`).join('')}</div>
      <div class="loading"><span class="spin"></span>Loading orders</div>`;
    const r = await api('GET', 'orders' + (qs ? '?' + qs : '')); S.orders = r.orders;
    const box = main.querySelector('.loading'); if (box) box.outerHTML = `<div class="list">${S.orders.length ? S.orders.map(orow).join('') : `<div class="empty">${I('box')}<b>Nothing here</b><span>Orders appear the moment a customer places one.</span></div>`}</div>`;
  }
  function orow(o, i) {
    const late = o.status === 'awaiting_payment' && Date.now() - o.created > 40 * 36e5, n = o.items.reduce((a, x) => a + x.qty, 0);
    return `<button class="row" data-act="open" data-v="${esc(o.no)}" style="animation-delay:${Math.min(i, 12) * 25}ms">${thumbs(o.items.map(x => x.id))}
      <span><span class="t"><span class="mono">${esc(o.no)}</span>${pill(o.status)}${o.hold === 'ask' ? '<span class="tag">needs OK</span>' : ''}${o.parts ? '<span class="tag">lay-by</span>' : ''}${o.gift ? '<span class="tag">gift</span>' : ''}</span>
      <span class="m" style="display:block">${esc(o.buyer && o.buyer.name)} · ${esc(o.delivery && o.delivery.where)} · ${n} item${n === 1 ? '' : 's'}</span></span>
      <span class="r"><b>${esc(o.totalText)}</b><span class="age ${late ? 'late' : ''}">${late ? 'Unpaid ' : ''}${ago(o.created)}</span></span></button>`;
  }

  /* ---------- one order ---------- */
  async function openOrder(no) {
    S.open = no; $('#drawer').hidden = false; document.body.style.overflow = 'hidden';
    $('#dbody').innerHTML = `<div class="dh"><div class="top"><span class="no">${esc(no)}</span><button class="x" data-act="close" aria-label="Close">${I('x')}</button></div><h3>Loading…</h3></div><div class="loading"><span class="spin"></span></div>`;
    try { renderOrder(await api('GET', 'orders/' + encodeURIComponent(no))); } catch (e) { if (e.code !== 'expired') { const l = $('#dbody .loading'); if (l) l.textContent = 'Couldn’t load this order.'; } }
  }
  function renderOrder(D) {
    const o = D.order, b = D.buyer || {}, c = D.customer, nx = NEXT[o.status], open = (D.payments || []).find(p => p.status === 'open' && (!p.expires || p.expires > Date.now()));
    const due = o.totals.due || o.totalText, at = FLOW.findIndex(f => f[0] === o.status);
    const isMob = open && open.link_id === 'paychangu', canMob = S.sum && S.sum.setup && S.sum.setup.paychangu && o.cur === 'MWK';
    const payMsg = open ? (isMob ? `Hello ${first(b.name)}, pay Nyasa202 order ${o.no} (${due}) with Airtel Money or TNM Mpamba here: ${open.url}` : `Hello ${first(b.name)}, here is your secure card payment link for Nyasa202 order ${o.no} (${due}): ${open.url} It works for 48 hours.`) : '';
    const waPay = open ? wa(b.phone, payMsg) : '', waHi = wa(b.phone, `Hello ${first(b.name)}, this is Nyasa202 about your order ${o.no}.`), waCity = wa(b.phone, `Hello ${first(b.name)}, your Nyasa202 order ${o.no} has arrived in ${o.delivery.where}. Would you like to collect it, or shall we deliver it to your door (small fee)?`);
    const tl = [...(o.timeline || []).map(([s, t]) => [t, LBL[s] || s, '']), ...(D.events || []).filter(e => !/^order\.created$/.test(e.kind)).map(e => [e.at, e.kind.replace(/[._]/g, ' '), e.actor])].sort((a, z) => z[0] - a[0]);
    $('#dbody').innerHTML = `<div class="dh"><div class="top"><span class="no">${esc(o.no)} · ${dt(o.created)}</span><button class="x" data-act="close" aria-label="Close">${I('x')}</button></div>
      <h3>${esc(b.name || 'Customer')} · ${esc(o.totalText)}</h3>
      ${o.status === 'cancelled' ? `<div style="margin-top:12px">${pill('cancelled')}</div>` : `<div class="prog">${FLOW.map(([k, l], i) => `<div class="${i <= at ? 'on' : ''} ${i === at ? 'now' : ''}"><i></i><small>${l}</small></div>`).join('')}</div>`}</div>
    <div class="dsec">
      ${o.status !== 'cancelled' && at < 0 ? `<div>${pill(o.status)}</div>` : ''}
      ${nx ? `<button class="btn go big" data-act="status" data-v="${nx[0]}">${I('check')}${esc(nx[1])}</button>` : ''}
      ${o.status === 'ready' ? `<div class="citycall">${I('phone')}<span><b>Arrived in ${esc(o.delivery.where)}.</b> Call or message ${esc(first(b.name))} to collect it, or to arrange door delivery for a small fee.${waCity ? ` <a href="${esc(waCity)}" target="_blank" rel="noopener">Message on WhatsApp</a>` : ''}</span></div>` : ''}
      ${o.status === 'awaiting_payment' ? `<div class="paycard"><span class="eyebrow" style="color:#8A6100">Waiting for payment</span><b class="big">${esc(due)}</b>${open ? `<span class="sub" style="margin:0">${isMob ? 'Mobile money link (PayChangu). It works for about 40 minutes.' : 'Card link (PayTR). It works for 48 hours.'}</span><span class="link">${esc(open.url)}</span><div class="line"><button class="btn sm" data-act="copy" data-v="${esc(open.url)}">${I('copy')}Copy link</button>${waPay ? `<a class="btn sm go" href="${esc(waPay)}" target="_blank" rel="noopener">${I('wa')}Send on WhatsApp</a>` : ''}</div>` : `<span class="sub" style="margin:0">No working link yet.</span>`}
        <div class="line"><button class="btn sm ${open ? '' : 'pri'}" data-act="newlink" data-v="card">${I('card')}${open && !isMob ? 'New card link' : 'Card link'}</button>${canMob ? `<button class="btn sm ${open ? '' : 'pri'}" data-act="newlink" data-v="mobile">${I('phone')}${open && isMob ? 'New mobile money link' : 'Mobile money link'}</button>` : ''}</div>
        <div class="fld"><label for="plink">Or paste a link you made in the PayTR panel</label><div class="line"><input id="plink" class="in" type="url" placeholder="https://www.paytr.com/link/…" style="flex:1;min-width:200px"><button class="btn sm" data-act="savelink">Save</button></div></div>
        <div class="line"><button class="btn sm" data-act="markpaid">${I('check')}Mark paid by hand</button></div></div>` : ''}
      ${D.parts && D.parts.paidToday && !D.parts.paidRest ? `<div class="paycard"><span class="eyebrow" style="color:#8A6100">Lay-by</span><b class="big">${esc(o.parts.laterText)} left</b><span class="sub" style="margin:0">Due by ${dt(D.parts.due)}</span><div class="line"><button class="btn sm pri" data-act="newlink" data-v="card">${I('link')}Card link for the rest</button>${canMob ? `<button class="btn sm" data-act="newlink" data-v="mobile">${I('phone')}Mobile money link</button>` : ''}<button class="btn sm" data-act="restpaid">Rest paid by hand</button></div></div>` : ''}
      <section class="card"><h2>${I('bag')}Items</h2>${D.items.map(i => { const u = safeUrl(i.source); return `<div class="item">${thumbs([i.id], 1)}<span><b>${esc(i.name)}</b><br><small>${esc(i.opt || 'One size')} · × ${i.qty}</small></span><b>${esc(i.amtText || '')}</b>${u ? `<span class="src"><a class="btn sm dark" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${I('link')}Buy on ${esc(host(u))}</a><button class="btn sm" data-act="copy" data-v="${esc(u)}">${I('copy')}Copy link</button></span>` : ''}</div>`; }).join('')}
        <div class="kv" style="margin-top:14px"><span>Items</span><b>${esc(o.totals.sub || o.totals.subText || '')}</b><span>Delivery to city</span><b>${esc(o.totals.del || o.totals.delText || 'Included')}</b>${o.totals.gift ? `<span>Gift</span><b>−${esc(o.totals.gift)}${o.gift && o.gift.from ? ' from ' + esc(o.gift.from) : ''}</b>` : ''}<span>Total</span><b>${esc(o.totalText)}</b>${o.totals.gift ? `<span>Customer pays</span><b>${esc(o.totals.due || '')}</b>` : ''}${o.parts ? `<span>Lay-by</span><b>${esc(o.parts.todayText)} now${o.parts.paidToday ? ' ✓' : ''}, ${esc(o.parts.laterText)} later${o.parts.paidRest ? ' ✓' : ''}</b>` : ''}</div></section>
      <section class="card"><h2>${I('user')}Customer</h2><div class="kv"><span>Name</span><b>${esc(b.name)}</b><span>Phone</span><b>${esc(b.phone || '')} ${waHi ? `<a href="${esc(waHi)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</b>${b.collector ? `<span>Collects</span><b>${esc(b.collector)}</b>` : ''}<span>City</span><b>${esc(o.delivery.where)}</b>${c ? `<span>Email</span><b>${esc(c.email || '')}</b><span>Customer since</span><b>${dt(c.created)}</b>` : `<span>Account</span><b>${D.bag ? 'Gift bag guest (' + esc(D.bag) + ')' : 'none'}</b>`}</div></section>
      <section class="card"><h2>${I('card')}Payments</h2>${(D.payments || []).length ? D.payments.map(p => `<div class="item" style="grid-template-columns:1fr auto"><span><b class="mono">${esc(p.currency)} ${esc(p.amount)}</b> <span class="tag">${p.link_id === 'paychangu' ? 'mobile money' : 'card'}</span> ${pill(p.status === 'paid' ? 'ready' : p.status === 'open' ? 'awaiting_payment' : 'collected', p.status)}<br><small>${esc(String(p.kind).replace('_', ' '))} · made ${dt(p.created)}${p.paid_at ? ' · paid ' + dt(p.paid_at) : ''}</small></span>${safeUrl(p.url) && p.status === 'open' ? `<button class="btn sm" data-act="copy" data-v="${esc(p.url)}">${I('copy')}Copy</button>` : '<span></span>'}</div>`).join('') : '<p class="sub" style="margin:0">None yet.</p>'}</section>
      <section class="card"><h2>${I('pen' in IC ? 'pen' : 'info')}Notes and corrections</h2><div class="fld"><label for="onote">Team note. Customers never see this.</label><textarea id="onote" rows="3" maxlength="1000">${esc(D.note)}</textarea></div><div class="line" style="margin:10px 0 16px"><button class="btn sm" data-act="savenote">Save note</button></div>
        <div class="fld"><label for="ost">Set the status by hand</label><div class="line"><select id="ost" class="in" style="flex:1;min-width:180px">${ST.map(k => `<option value="${k}" ${k === o.status ? 'selected' : ''}>${LBL[k]}</option>`).join('')}</select><button class="btn sm" data-act="setstatus">Save</button></div></div>
        <p class="sub" style="font-size:12.5px">The customer gets an email and a WhatsApp message at each step from Bought onwards.</p></section>
      <section class="card"><h2>${I('clock')}History</h2><div class="tl">${tl.map(([t, w, a]) => `<div><span><b>${esc(w)}</b>${a && !/^C/.test(a) ? ` <small style="color:var(--faint)">· ${esc(a)}</small>` : ''}<time>${dt(t)}</time></span></div>`).join('')}</div></section>
    </div>`;
  }
  async function act(fn, ok) { try { const r = await fn(); if (ok) toast(ok); return r; } catch (e) { if (e.code !== 'expired') toast(e.code === 'payments_not_ready' ? 'That payment method isn’t set up yet' : e.code === 'payment_link_failed' ? 'The payment company refused the link. Try again in a minute' : e.code === 'paytr_links_only' ? 'Only paytr.com links' : e.code === 'telegram_not_set_up' ? 'Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID first' : 'That didn’t work: ' + (e.detail || e.code || 'error'), true); } }
  const updateOrder = async (body, ok) => { const D = await act(() => api('POST', 'orders/' + S.open, body), ok); if (D) { renderOrder(D); S.sum = null; refreshList(); } };
  function refreshList() { if (S.tab === 'orders') orders().catch(() => {}); else if (S.tab === 'today') today().catch(() => {}); else if (S.tab === 'buy') buy().catch(() => {}); else loadSummary().catch(() => {}); }

  /* ---------- buy list ---------- */
  const ticks = (() => { try { return JSON.parse(localStorage.getItem('nyteam:ticks') || '{}'); } catch (e) { return {}; } })();
  const saveTicks = () => { try { localStorage.setItem('nyteam:ticks', JSON.stringify(ticks)); } catch (e) {} };
  let BUY = [];
  async function buy() {
    main.innerHTML = `<div class="ph"><div><span class="eyebrow">Buy list</span><h1>Everything paid, ready to buy</h1><p class="sub">Grouped by where to buy it. Tick items as you go, then mark the orders bought in one tap.</p></div></div><div class="loading"><span class="spin"></span></div>`;
    BUY = (await api('GET', 'buylist')).items; drawBuy();
  }
  function drawBuy() {
    const key = i => i.id + '|' + (i.opt || '') + '|' + i.orders.join(',');
    const groups = {}; BUY.forEach(i => { const g = host(i.source) || 'No supplier link'; (groups[g] = groups[g] || []).push(i); });
    const per = {}; BUY.forEach(i => i.orders.forEach(n => { (per[n] = per[n] || []).push(key(i)); }));
    const ready = Object.entries(per).filter(([, ks]) => ks.every(k => ticks[k])).map(([n]) => n);
    const box = main.querySelector('.loading') || main.querySelector('.blist');
    const html = `<div class="blist">${BUY.length ? Object.entries(groups).map(([g, list]) => `<div class="grp">${I('link')}${esc(g)}<span class="tag">${list.reduce((a, i) => a + i.qty, 0)} to buy</span></div>${list.map(i => { const k = key(i), u = safeUrl(i.source); return `<label class="buy ${ticks[k] ? 'done' : ''}"><input type="checkbox" data-tick="${esc(k)}" ${ticks[k] ? 'checked' : ''}>${thumbs([i.id], 1)}<span><span class="bn">${esc(i.name)}</span><small>${esc(i.opt || 'One size')} · for ${i.orders.map(esc).join(', ')}</small>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" style="font-size:13px;font-weight:650">Open on ${esc(host(u))} →</a>` : ''}</span><span class="q">×${i.qty}</span></label>`; }).join('')}`).join('') : `<div class="empty">${I('check')}<b>All bought</b><span>Paid orders appear here, grouped by where to buy them.</span></div>`}
      ${ready.length ? `<div class="dock"><button class="btn go big" style="width:auto" data-act="boughtall" data-v="${ready.join(',')}">${I('check')}Mark ${ready.length} order${ready.length > 1 ? 's' : ''} bought</button></div>` : ''}</div>`;
    if (box) box.outerHTML = html;
  }

  /* ---------- requests ---------- */
  const RQS = { new: 'New', looking: 'Looking', quoted: 'Quoted', accepted: 'Accepted', declined: 'Declined', not_found: 'Not found', done: 'Done' };
  async function requests() {
    main.innerHTML = `<div class="ph"><div><span class="eyebrow">Find-it requests</span><h1>Things customers want</h1><p class="sub">Write one delivered price and save. The customer gets it by email and WhatsApp, and can accept in their account.</p></div></div><div class="loading"><span class="spin"></span></div>`;
    const r = await api('GET', 'requests'), wOn = S.sum && S.sum.setup && S.sum.setup.whatsapp;
    main.querySelector('.loading').outerHTML = r.requests.length ? `<div>${r.requests.map((x, i) => {
      const u = safeUrl(x.link), spec = [x.size && 'Size ' + x.size, x.color, x.qty > 1 && x.qty + ' units', x.budget && 'Budget ' + x.budget, x.by_date && 'By ' + x.by_date, x.biz].filter(Boolean).map(esc).join(' · ');
      const photo = /^data:image\/(jpeg|png|webp);base64,/.test(x.photo || '') ? x.photo : '';
      const waq = wa(x.phone, `Hello ${first(x.name)}, your Nyasa202 quote for request ${x.id}: ${x.quote || ''}`);
      return `<section class="card rq" data-rq="${esc(x.id)}" style="animation-delay:${Math.min(i, 10) * 30}ms"><div class="rqh"><a class="rqp" ${photo ? `href="${esc(photo)}" target="_blank" rel="noopener"` : ''}>${photo ? `<img src="${esc(photo)}" alt="Customer picture">` : I('camera')}</a>
        <div><div class="line"><span class="mono">${esc(x.id)}</span>${pill(x.status === 'new' ? 'new' : x.status, RQS[x.status])}${x.kind === 'bulk' ? '<span class="tag">bulk</span>' : ''}<span class="age">${ago(x.created)}</span></div>
        <p class="ask">${esc(x.descr || '(see the link or picture)')}</p>${spec ? `<div class="spec">${spec}</div>` : ''}${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" style="word-break:break-all;font-size:13px">${esc(u)}</a>` : x.link ? `<span class="mono" style="font-size:12px">${esc(x.link)}</span>` : ''}
        <div class="who">${I('user')}<b style="color:var(--ink)">${esc(x.name)}</b> · ${esc(x.phone)}${x.email ? ' · ' + esc(x.email) : ''} ${waq ? `<a href="${esc(waq)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</div></div></div>
        <div class="acts"><div class="fld"><label>Quote: one delivered price, exactly what the customer sees</label><textarea rows="2" maxlength="600" data-rqq placeholder="MK 85,000 delivered to Lilongwe. Flies Friday.">${esc(x.quote || '')}</textarea></div>
        <div class="line"><select data-rqs class="in" style="width:auto">${Object.entries(RQS).map(([k, n]) => `<option value="${k}" ${k === x.status ? 'selected' : ''}>${n}</option>`).join('')}</select><button class="btn sm pri" data-act="rqsave" data-v="${esc(x.id)}" data-wa="${wOn ? '' : esc(x.phone)}" data-name="${esc(first(x.name))}">${I('send')}Save and send</button></div></div></section>`; }).join('')}</div>` : `<div class="empty">${I('sparkle')}<b>No requests yet</b><span>When a customer asks you to find something, it lands here.</span></div>`;
  }

  /* ---------- bags, returns, customers ---------- */
  async function bags() {
    main.innerHTML = `<div class="ph"><div><span class="eyebrow">Send a bag home</span><h1>Gift bags</h1><p class="sub">Balances in USD. A payout records money you sent back to the sender by hand.</p></div></div><div class="loading"><span class="spin"></span></div>`;
    const r = await api('GET', 'bags'), rates = (S.sum && S.sum.rates) || {};
    main.querySelector('.loading').outerHTML = r.bags.length ? `<div class="tw"><table class="t"><thead><tr><th>Bag</th><th>From → to</th><th>Allowance</th><th>Balance</th><th>Status</th><th></th></tr></thead><tbody>${r.bags.map(b => `<tr><td data-l="Bag"><span class="mono">${esc(b.id)}</span><br><small>${dt(b.created)}</small></td><td data-l="From → to">${esc(b.from)} → <b>${esc(b.to.name)}</b><br><small>${esc(b.to.rel || '')} · ${esc(b.to.wa || '')}</small></td><td data-l="Allowance">${esc(b.cur)} ${esc(b.amt)} ${b.freq === 'month' ? 'monthly' : 'once'}${b.paused ? ' · paused' : ''}</td><td data-l="Balance"><b class="mono">$${b.balanceUsd.toFixed(2)}</b>${rates[b.cur] && b.cur !== 'USD' ? `<br><small>≈ ${esc(b.cur)} ${(b.balanceUsd * rates[b.cur]).toFixed(2)}</small>` : ''}</td><td data-l="Status">${pill(b.status, b.status.replace('_', ' '))}</td><td data-l="Payout">${b.balanceUsd > 0 ? `<span class="line"><input data-payout="${esc(b.id)}" class="in" type="number" min="0" step="0.01" placeholder="USD" style="width:92px"><button class="btn sm" data-act="payout" data-v="${esc(b.id)}">Pay out</button></span>` : ''}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${I('gift')}<b>No gift bags yet</b><span>When someone abroad sets up a bag for family, it shows here.</span></div>`;
  }
  async function returns() {
    main.innerHTML = `<div class="ph"><div><span class="eyebrow">Returns</span><h1>Return requests</h1><p class="sub">Customers have 14 days after collecting. Approve, then mark received and refunded.</p></div></div><div class="loading"><span class="spin"></span></div>`;
    const r = await api('GET', 'returns');
    main.querySelector('.loading').outerHTML = r.returns.length ? `<div class="list">${r.returns.map((x, i) => `<div class="row" style="animation-delay:${Math.min(i, 10) * 25}ms">${thumbs(JSON.parse(x.items || '[]'))}<span><span class="t"><span class="mono">${esc(x.id)}</span>${pill(x.status)}<button class="btn sm" data-act="open" data-v="${esc(x.order_id)}">${esc(x.order_id)}</button></span><span class="m" style="display:block">${(x.names || []).map(esc).join(', ')}${x.reason ? ' · “' + esc(x.reason) + '”' : ''} · ${ago(x.created)}</span></span><span class="r"><select data-ret="${esc(x.id)}" class="in" style="width:auto">${['requested', 'approved', 'received', 'refunded', 'rejected'].map(s => `<option ${s === x.status ? 'selected' : ''}>${s}</option>`).join('')}</select></span></div>`).join('')}</div>` : `<div class="empty">${I('refresh')}<b>No return requests</b><span>Customers ask from their orders; you answer here.</span></div>`;
  }
  async function customers() {
    main.innerHTML = `<div class="ph"><div><span class="eyebrow">Customers</span><h1>People with an account</h1><p class="sub">Gift-bag guests aren’t listed.</p></div></div><div class="loading"><span class="spin"></span></div>`;
    const r = await api('GET', 'customers');
    main.querySelector('.loading').outerHTML = r.customers.length ? `<div class="tw"><table class="t"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Joined</th><th>Last seen</th></tr></thead><tbody>${r.customers.map(c => `<tr><td data-l="Name"><b>${esc(c.name || '—')}</b></td><td data-l="Email">${esc(c.email || '')}</td><td data-l="Phone">${esc(c.phone || '')}</td><td data-l="Orders">${c.orders}</td><td data-l="Joined">${dt(c.created)}</td><td data-l="Last seen">${c.last_seen ? ago(c.last_seen) : ''}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${I('user')}<b>No customers yet</b><span>People who sign in appear here.</span></div>`;
  }

  /* ---------- wiring ---------- */
  const VIEWS = { today, orders, buy, requests, bags, returns, customers };
  function go(tab) {
    S.tab = tab; try { sessionStorage.setItem('nyteam:tab', tab); } catch (e) {}
    drawNav(); scrollTo(0, 0);
    main.innerHTML = '<div class="loading"><span class="spin"></span>Loading</div>';
    VIEWS[tab]().catch(e => { if (e.code !== 'expired' && !main.querySelector('.gate')) main.innerHTML = `<div class="empty">${I('info')}<b>Couldn’t load this</b><button class="btn sm" data-act="tab" data-v="${tab}">Try again</button></div>`; });
  }
  const openSheet = html => { $('#drawer').hidden = false; document.body.style.overflow = 'hidden'; $('#dbody').innerHTML = html; };
  const closeDrawer = () => { $('#drawer').hidden = true; S.open = null; document.body.style.overflow = ''; };
  const sure = (el, label) => { if (el.dataset.sure) return true; el.dataset.sure = 1; const t = el.innerHTML; el.textContent = label; setTimeout(() => { if (el.isConnected) { delete el.dataset.sure; el.innerHTML = t; } }, 3500); return false; };
  document.addEventListener('error', e => { const m = e.target; if (m && m.tagName === 'IMG' && m.closest('.ths')) { const s = m.parentNode; m.remove(); s.innerHTML = I('bag'); } }, true);
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-tab]'); if (t) { closeDrawer(); go(t.dataset.tab); return; }
    const el = e.target.closest('[data-act]'); if (!el) return; const a = el.dataset.act, v = el.dataset.v;
    if (a === 'reload') location.reload();
    if (a === 'more') openSheet(`<div class="dh"><div class="top"><span class="no">More</span><button class="x" data-act="close" aria-label="Close">${I('x')}</button></div><h3>Everything else</h3></div><div class="more">${TABS.slice(4).map(([k, l, ic]) => `<button data-tab="${k}">${I(ic)}${l}${k === 'returns' && counts().returns ? `<span class="n">${counts().returns}</span>` : ''}</button>`).join('')}${S.who ? `<a class="btn" href="/cdn-cgi/access/logout" style="justify-content:center;margin-top:8px">Sign out ${esc(S.who)}</a>` : ''}</div>`);
    if (a === 'tab') go(v);
    if (a === 'filter') { S.filter = v; S.q = ''; go('orders'); }
    if (a === 'open') openOrder(v);
    if (a === 'close') closeDrawer();
    if (a === 'copy') { try { await navigator.clipboard.writeText(v); toast('Copied'); } catch (x) { toast('Copy didn’t work. Long-press the link instead', true); } }
    if (a === 'status') { el.disabled = true; await updateOrder({ status: v }, (LBL[v] || v) + '. Customer told'); }
    if (a === 'setstatus') { const st = $('#ost').value; if (st === 'cancelled' && !sure(el, 'Tap again to cancel it')) return; await updateOrder({ status: st }, 'Saved'); }
    if (a === 'savenote') await updateOrder({ note: $('#onote').value }, 'Note saved');
    if (a === 'savelink') { const u = $('#plink').value.trim(); if (!u) return; await updateOrder({ link: u }, 'Link saved. The customer sees it in their orders'); }
    if (a === 'markpaid') { if (!sure(el, 'Only if the money arrived. Tap again')) return; await updateOrder({ markPaid: true }, 'Marked paid'); }
    if (a === 'restpaid') { if (!sure(el, 'Tap again to confirm')) return; await updateOrder({ restPaid: true }, 'Lay-by marked paid'); }
    if (a === 'newlink') { el.disabled = true; const r = await act(() => api('POST', 'orders/' + S.open + '/link', { method: v || 'card' }), v === 'mobile' ? 'Mobile money link made' : 'Card link made'); el.disabled = false; if (r) openOrder(S.open); }
    if (a === 'testalert') { el.disabled = true; await act(() => api('POST', 'test-alert'), 'Test alert sent. Check Telegram'); el.disabled = false; S.sum = null; }
    if (a === 'payout') { const inp = document.querySelector(`[data-payout="${v}"]`), usd = +inp.value; if (!(usd > 0)) { toast('Enter the USD amount you sent back', true); return; } if (!sure(el, `Pay out $${usd.toFixed(2)}?`)) return; const r = await act(() => api('POST', `bags/${v}/payout`, { usd }), 'Payout recorded'); if (r) go('bags'); }
    if (a === 'rqsave') {
      const card = el.closest('[data-rq]'), q = card.querySelector('[data-rqq]').value.trim(), st = card.querySelector('[data-rqs]').value;
      const r = await act(() => api('POST', 'requests/' + v, { quote: q, status: q && st === 'new' ? 'quoted' : st }), q ? 'Quote sent' : 'Saved'); if (!r) return;
      // without the WhatsApp API, open a chat with the quote ready to send by hand
      if (q && el.dataset.wa) { const w = wa(el.dataset.wa, `Hello ${el.dataset.name}, your Nyasa202 quote for request ${v} is ready: ${q} Reply here to accept or ask us anything.`); if (w) window.open(w, '_blank', 'noopener'); }
      S.sum = null; loadSummary().then(() => requests()).catch(() => {});
    }
    if (a === 'boughtall') { el.disabled = true; const list = v.split(','); let n = 0; for (const no of list) { try { await api('POST', 'orders/' + no, { status: 'bought' }); n++; } catch (x) {} } Object.keys(ticks).forEach(k => { if (list.some(no => k.includes(no))) delete ticks[k]; }); saveTicks(); toast(`${n} order${n === 1 ? '' : 's'} marked bought. Customers told`); S.sum = null; buy(); loadSummary().catch(() => {}); }
  });
  document.addEventListener('change', async e => {
    const t = e.target;
    if (t.dataset.tick) { if (t.checked) ticks[t.dataset.tick] = Date.now(); else delete ticks[t.dataset.tick]; saveTicks(); drawBuy(); }
    if (t.dataset.ret) await act(() => api('POST', 'returns/' + t.dataset.ret, { status: t.value }), 'Return updated');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('#drawer').hidden) closeDrawer();
    if (e.key === 'Enter' && e.target.dataset.in === 'q') { S.q = e.target.value.trim(); S.filter = ''; go('orders'); }
  });
  setInterval(() => { if (!document.hidden && !S.open && ['today', 'orders'].includes(S.tab)) { S.sum = null; refreshList(); } }, 60000);
  drawNav();
  api('GET', 'whoami').then(r => {
    S.who = r.email; const av = esc((r.email || '?')[0].toUpperCase());
    $('#me').innerHTML = `<span class="av">${av}</span><span><b>${esc(r.email)}</b><a href="/cdn-cgi/access/logout">Sign out</a></span>`;
    $('#mme').innerHTML = `<span class="av">${av}</span>`;
    go(S.tab);
  }).catch(() => {});
})();
