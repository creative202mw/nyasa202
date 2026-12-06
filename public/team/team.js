/* Nyasa202 team dashboard. Every call goes to /api/team, which checks the Cloudflare Access login again on the server. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), main = $('#main');
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^https:\/\//.test(String(u || '')) ? String(u) : '';
  const ST = ['awaiting_payment', 'awaiting_ok', 'paid', 'bought', 'checked', 'on_the_way', 'ready', 'collected', 'cancelled'];
  const LBL = { awaiting_payment: 'Waiting for payment', awaiting_ok: 'Waiting for sender', paid: 'Paid · to buy', bought: 'Bought', checked: 'Checked', on_the_way: 'On the way', ready: 'Ready to collect', collected: 'Collected', cancelled: 'Cancelled' };
  const NEXT = { paid: ['bought', 'Mark bought'], bought: ['checked', 'Mark checked and photographed'], checked: ['on_the_way', 'Mark on the way'], on_the_way: ['ready', 'Mark ready to collect'], ready: ['collected', 'Mark collected'] };
  const SETUP = { database: ['Database', 'D1 database connected'], sessionSecret: ['Session secret', 'SESSION_SECRET signs sign-in codes'], google: ['Google sign-in', 'GOOGLE_CLIENT_ID'], email: ['Email', 'RESEND_API_KEY and a verified sending domain'], turnstile: ['Bot check', 'TURNSTILE_SITE_KEY and TURNSTILE_SECRET'], paytr: ['PayTR links', 'PAYTR_MERCHANT_ID, _KEY and _SALT'], telegram: ['Team alerts', 'TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID'], access: ['Team login', 'ACCESS_TEAM_DOMAIN and ACCESS_AUD'], paytrFx: ['Charge in GBP/EUR/USD', 'Optional: PAYTR_FX=1 once PayTR allows foreign currency'] };
  const tz = { timeZone: 'Europe/Istanbul' };
  const dt = t => t ? new Date(t).toLocaleString('en-GB', { ...tz, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  const ago = t => { const m = (Date.now() - t) / 6e4; return m < 1 ? 'just now' : m < 60 ? Math.round(m) + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const wa = (phone, text) => { const d = String(phone || '').replace(/\D/g, ''); return d.length >= 8 ? `https://wa.me/${d}?text=${encodeURIComponent(text)}` : ''; };
  let S = { tab: 'today', sum: null, orders: null, filter: '', q: '', who: '', open: null };
  try { const t = sessionStorage.getItem('nyteam:tab'); if (t) S.tab = t; } catch (e) {}

  function toast(msg, bad) { const t = $('#toast'); t.textContent = msg; t.className = 'toast on' + (bad ? ' bad' : ''); clearTimeout(toast.t); toast.t = setTimeout(() => { t.className = 'toast'; }, 2600); }
  async function api(method, path, data) {
    let r;
    try { r = await fetch('/api/team/' + path, { method, credentials: 'same-origin', headers: data ? { 'content-type': 'application/json' } : {}, body: data ? JSON.stringify(data) : undefined, redirect: 'manual' }); }
    catch (e) { gate('offline'); throw e; }
    if (r.type === 'opaqueredirect' || r.status === 0) { gate('expired'); throw new Error('expired'); }
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j) {
      const code = (j && j.error) || 'error';
      if (['team_signin_required', 'not_on_team', 'bad_audience', 'bad_issuer', 'expired', 'bad_signature', 'unknown_key', 'team_access_not_configured'].includes(code)) { gate(code); }
      const e = new Error(code); e.code = code; e.detail = j && j.detail; throw e;
    }
    return j;
  }
  function gate(code) {
    const msg = { not_on_team: 'Your email isn’t on the team list. Ask the owner to add it to TEAM_EMAILS.', team_access_not_configured: 'Team login isn’t set up yet. Add ACCESS_TEAM_DOMAIN and ACCESS_AUD to the worker settings.', offline: 'Can’t reach the server. Check your connection.' }[code] || 'Your team session has ended or this page isn’t behind the team login. Reload to sign in again.';
    const signIn = !['not_on_team', 'team_access_not_configured', 'offline'].includes(code);
    main.innerHTML = `<div class="gate card"><h1>Team only</h1><p class="sub">${signIn ? 'Sign in with your team email to continue.' : esc(msg)}</p>${signIn ? '<a class="btn pri" href="/api/team/login">Sign in</a>' : '<button class="btn pri" data-act="reload">Reload</button>'}</div>`;
  }

  /* ---------- today ---------- */
  async function loadSummary() { S.sum = await api('GET', 'summary'); badge(); return S.sum; }
  function badge() {
    const c = (S.sum && S.sum.counts) || {}, toBuy = c.paid || 0, waiting = c.awaiting_payment || 0;
    document.querySelectorAll('.tabs button').forEach(b => { b.querySelector('.n') && b.querySelector('.n').remove(); });
    const add = (tab, n) => { if (!n) return; const b = document.querySelector(`.tabs [data-tab="${tab}"]`); if (b) b.insertAdjacentHTML('beforeend', `<span class="n">${n}</span>`); };
    add('orders', toBuy + waiting + (c.awaiting_ok || 0)); add('buy', toBuy); add('returns', S.sum && S.sum.openReturns); add('requests', S.sum && S.sum.newRequests);
  }
  async function today() {
    const s = await loadSummary(), c = s.counts || {};
    const h = new Date().toLocaleString('en-GB', { ...tz, hour: 'numeric', hour12: false }), hi = +h < 12 ? 'Good morning' : +h < 18 ? 'Good afternoon' : 'Good evening';
    const tiles = [['paid', 'to buy', 'go'], ['awaiting_payment', 'waiting for payment', 'hot'], ['awaiting_ok', 'waiting for sender', ''], ['bought', 'bought', ''], ['checked', 'checked', ''], ['on_the_way', 'on the way', ''], ['ready', 'ready to collect', '']];
    const missing = Object.keys(SETUP).filter(k => k !== 'paytrFx' && !s.setup[k]);
    main.innerHTML = `<h1>${hi}${S.who ? ', ' + esc(S.who.split('@')[0]) : ''}</h1><p class="sub">${new Date().toLocaleDateString('en-GB', { ...tz, weekday: 'long', day: 'numeric', month: 'long' })} in Istanbul${missing.length ? ` · <b style="color:var(--red)">${missing.length} setup step${missing.length > 1 ? 's' : ''} left</b>` : ''}</p>
      <div class="tiles">${tiles.map(([k, l, cls]) => `<button class="tile ${(c[k] || 0) ? cls : ''}" data-act="filter" data-v="${k}"><b>${c[k] || 0}</b><small>${l}</small></button>`).join('')}
        <button class="tile ${s.openReturns ? 'hot' : ''}" data-act="tab" data-v="returns"><b>${s.openReturns}</b><small>returns to answer</small></button>
        <button class="tile ${s.newRequests ? 'hot' : ''}" data-act="tab" data-v="requests"><b>${s.newRequests || 0}</b><small>requests to quote</small></button>
        <button class="tile" data-act="tab" data-v="bags"><b>${s.activeBags}</b><small>live gift bags</small></button>
        <button class="tile" data-act="tab" data-v="customers"><b>${s.customers}</b><small>customers</small></button></div>
      <div class="two"><section class="card"><h2>Setup</h2>${Object.entries(SETUP).map(([k, [n, d]]) => { const tg = k === 'telegram' && s.telegramLast, bad = tg && !tg.ok, ok = s.setup[k] && !bad; return `<div class="check ${ok ? 'ok' : 'no'}"><i>${ok ? '✓' : '!'}</i><span><b>${n}</b><small>${bad ? esc(tg.err) + ' · ' + ago(tg.at) : tg ? 'Last alert delivered ' + ago(tg.at) : s.setup[k] ? 'Ready' : esc(d)}</small></span></div>`; }).join('')}
          <div class="bar" style="margin:12px 0 0"><button class="btn sm" data-act="testalert">Send a test alert</button></div></section>
        <div class="grid"><section class="card"><h2>Last 30 days</h2>${(s.revenue30 || []).length ? s.revenue30.map(r => `<div class="check ok"><i>${r.n}</i><span><b class="mono">${esc(r.cur)} ${Number(r.t).toLocaleString('en-GB', { maximumFractionDigits: 2 })}</b><small>${r.n} paid order${r.n === 1 ? '' : 's'}</small></span></div>`).join('') : '<p class="sub" style="margin:0">No paid orders yet.</p>'}</section>
          <section class="card"><h2>Rates in the shop</h2><p class="sub" style="margin:-4px 0 10px;font-size:13px">Team only. Per 1 USD. Catalog ${esc(s.catalogVersion || '')}.</p><div class="rates">${Object.entries(s.rates || {}).map(([k, v]) => `<div><b>${esc(k === 'usdTry' ? 'USD→TRY' : k)}</b>${Number(v).toLocaleString('en-GB', { maximumFractionDigits: 4 })}</div>`).join('')}</div></section></div></div>`;
  }

  /* ---------- orders ---------- */
  async function orders() {
    if (!S.sum) await loadSummary().catch(() => {});
    const qs = S.q ? 'q=' + encodeURIComponent(S.q) : S.filter ? 'status=' + S.filter : '';
    main.innerHTML = ordersShell() + '<div class="loading"><span class="spin"></span>Loading orders</div>';
    const r = await api('GET', 'orders' + (qs ? '?' + qs : '')); S.orders = r.orders;
    const box = main.querySelector('.loading'); if (box) box.outerHTML = `<div class="list">${S.orders.length ? S.orders.map(orow).join('') : '<div class="empty">Nothing here.</div>'}</div>`;
  }
  function ordersShell() {
    const c = (S.sum && S.sum.counts) || {};
    return `<h1>Orders</h1><p class="sub">Tap an order to see items, supplier links, payments and actions.</p>
      <div class="bar"><input class="search" type="search" placeholder="Order number or name" value="${esc(S.q)}" data-in="q" enterkeyhint="search"></div>
      <div class="chips" style="margin-bottom:14px"><button class="chip" data-act="filter" data-v="" aria-pressed="${!S.filter && !S.q}">Open</button>${ST.map(k => `<button class="chip" data-act="filter" data-v="${k}" aria-pressed="${S.filter === k}">${LBL[k]}<span class="n">${c[k] || 0}</span></button>`).join('')}</div>`;
  }
  function orow(o) {
    const late = o.status === 'awaiting_payment' && Date.now() - o.created > 40 * 36e5, n = o.items.reduce((a, i) => a + i.qty, 0);
    return `<button class="row" data-act="open" data-v="${esc(o.no)}"><span class="t"><span class="mono">${esc(o.no)}</span><span class="pill ${esc(o.status)}">${esc(LBL[o.status] || o.status)}</span>${o.hold === 'ask' ? '<span class="pill awaiting_ok">needs OK</span>' : ''}${o.parts ? '<span class="pill">lay-by</span>' : ''}${o.gift ? '<span class="pill">gift</span>' : ''}</span>
      <span class="m">${esc(o.buyer && o.buyer.name)} · ${n} item${n === 1 ? '' : 's'} · ${esc(o.delivery && o.delivery.where)}</span>
      <span class="r"><b>${esc(o.totalText)}</b><span class="age ${late ? 'late' : ''}">${ago(o.created)}</span></span></button>`;
  }

  /* ---------- one order ---------- */
  async function openOrder(no) {
    S.open = no; const d = $('#drawer'); d.hidden = false; document.body.style.overflow = 'hidden';
    $('#dbody').innerHTML = `<div class="dh"><h2>${esc(no)}</h2><button class="x" data-act="close" aria-label="Close">×</button></div><div class="loading"><span class="spin"></span></div>`;
    try { renderOrder(await api('GET', 'orders/' + encodeURIComponent(no))); } catch (e) { if (e.code !== 'expired') $('#dbody').querySelector('.loading').textContent = 'Couldn’t load this order.'; }
  }
  function renderOrder(D) {
    const o = D.order, b = D.buyer || {}, c = D.customer, nx = NEXT[o.status], open = (D.payments || []).find(p => p.status === 'open' && (!p.expires || p.expires > Date.now()));
    const due = o.totals.due || o.totalText, payMsg = open ? `Hello ${b.name || ''}, here is your secure PayTR link for order ${o.no} (${due}): ${open.url} It works for 48 hours.` : '';
    const waPay = open ? wa(b.phone, payMsg) : '', waHi = wa(b.phone, `Hello ${b.name || ''}, this is Nyasa202 about your order ${o.no}.`);
    const tl = [...(o.timeline || []).map(([s, t]) => [t, LBL[s] || s, '']), ...(D.events || []).filter(e => !/^order\.created$/.test(e.kind)).map(e => [e.at, e.kind.replace(/[._]/g, ' '), e.actor])].sort((a, z) => z[0] - a[0]);
    $('#dbody').innerHTML = `<div class="dh"><h2>${esc(o.no)}</h2><span class="pill ${esc(o.status)}">${esc(LBL[o.status] || o.status)}</span><button class="x" data-act="close" aria-label="Close">×</button></div>
    <div class="dsec">
      ${nx ? `<button class="btn go big" data-act="status" data-v="${nx[0]}">${esc(nx[1])}</button>` : ''}
      ${o.status === 'awaiting_payment' ? `<div class="card acts"><b>Waiting for ${esc(due)}</b>${open ? `<span class="mono" style="word-break:break-all;font-size:12.5px">${esc(open.url)}</span><div class="line"><button class="btn sm" data-act="copy" data-v="${esc(open.url)}">Copy link</button>${waPay ? `<a class="btn sm go" href="${esc(waPay)}" target="_blank" rel="noopener">Send on WhatsApp</a>` : ''}<button class="btn sm" data-act="newlink">Make a new link</button></div>` : `<span class="sub" style="margin:0">No working link.</span><div class="line"><button class="btn sm pri" data-act="newlink">Make a PayTR link</button></div>`}
        <div class="fld"><label for="plink">Or paste a link you made in the PayTR panel</label><div class="line"><input id="plink" type="url" placeholder="https://www.paytr.com/link/…" style="flex:1;min-width:200px;border:1px solid var(--line);border-radius:12px;padding:9px 12px"><button class="btn sm" data-act="savelink">Save</button></div></div>
        <div class="line"><button class="btn sm" data-act="markpaid">Mark paid by hand</button></div></div>` : ''}
      ${D.parts && D.parts.paidToday && !D.parts.paidRest ? `<div class="card acts"><b>Lay-by: ${esc(o.parts.laterText)} left by ${dt(D.parts.due)}</b><div class="line"><button class="btn sm pri" data-act="newlink">Make the link for the rest</button><button class="btn sm" data-act="restpaid">Rest paid by hand</button></div></div>` : ''}
      <section class="card"><h2>Items</h2>${D.items.map(i => { const u = safeUrl(i.source); return `<div class="item"><span><b>${esc(i.name)}</b><br><small>${esc(i.opt || '')}${i.opt ? ' · ' : ''}× ${i.qty}</small></span><b class="mono">${esc(i.amtText || '')}</b>${u ? `<span class="src"><a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Open on ${esc(host(u))}</a><button class="btn sm" data-act="copy" data-v="${esc(u)}">Copy</button></span>` : ''}</div>`; }).join('')}
        <div class="kv" style="margin-top:10px"><span>Items</span><b>${esc(o.totals.sub || '')}</b><span>Delivery</span><b>${esc(o.totals.del || '')}</b>${o.totals.gift ? `<span>Gift</span><b>−${esc(o.totals.gift)}${o.gift && o.gift.from ? ' from ' + esc(o.gift.from) : ''}</b>` : ''}<span>Total</span><b>${esc(o.totalText)}</b>${o.totals.gift ? `<span>Customer pays</span><b>${esc(o.totals.due || '')}</b>` : ''}${o.parts ? `<span>Lay-by</span><b>${esc(o.parts.todayText)} today${o.parts.paidToday ? ' ✓' : ''}, ${esc(o.parts.laterText)} later${o.parts.paidRest ? ' ✓' : ''}</b>` : ''}</div></section>
      <section class="card"><h2>Customer</h2><div class="kv"><span>Name</span><b>${esc(b.name)}</b><span>Phone</span><b>${esc(b.phone || '')} ${waHi ? `<a href="${esc(waHi)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</b>${b.collector ? `<span>Collects</span><b>${esc(b.collector)}</b>` : ''}<span>Delivery</span><b>${esc(o.delivery.where)}</b>${c ? `<span>Email</span><b>${esc(c.email || '')}</b><span>Customer since</span><b>${dt(c.created)}</b>` : `<span>Account</span><b>${D.bag ? 'Gift bag guest (' + esc(D.bag) + ')' : 'none'}</b>`}<span>Ordered</span><b>${dt(o.created)}</b></div></section>
      <section class="card"><h2>Payments</h2>${(D.payments || []).length ? D.payments.map(p => `<div class="item"><span><b class="mono">${esc(p.currency)} ${esc(p.amount)}</b> <span class="pill ${p.status === 'paid' ? 'ready' : p.status === 'open' ? 'awaiting_payment' : ''}">${esc(p.status)}</span><br><small>${esc(p.kind.replace('_', ' '))} · made ${dt(p.created)}${p.paid_at ? ' · paid ' + dt(p.paid_at) : ''}</small></span>${safeUrl(p.url) && p.status === 'open' ? `<button class="btn sm" data-act="copy" data-v="${esc(p.url)}">Copy</button>` : '<span></span>'}</div>`).join('') : '<p class="sub" style="margin:0">None yet.</p>'}</section>
      <section class="card acts"><h2>Notes and corrections</h2><div class="fld"><label for="onote">Team note (customers never see this)</label><textarea id="onote" rows="3" maxlength="1000">${esc(D.note)}</textarea></div><div class="line"><button class="btn sm" data-act="savenote">Save note</button></div>
        <div class="fld"><label for="ost">Set status by hand</label><div class="line"><select id="ost" style="flex:1;min-width:180px">${ST.map(k => `<option value="${k}" ${k === o.status ? 'selected' : ''}>${LBL[k]}</option>`).join('')}</select><button class="btn sm" data-act="setstatus">Save</button></div></div>
        <p class="sub" style="margin:0;font-size:12.5px">Customers get an email at each step from Bought onwards.</p></section>
      <section class="card"><h2>History</h2><div class="tl">${tl.map(([t, w, a]) => `<div><time>${dt(t)}</time><span>${esc(w)}${a && !/^C/.test(a) ? ` <small style="color:var(--faint)">· ${esc(a)}</small>` : ''}</span></div>`).join('')}</div></section>
    </div>`;
  }
  async function act(fn, ok) { try { const r = await fn(); if (ok) toast(ok); return r; } catch (e) { if (e.code !== 'expired') toast(e.code === 'payments_not_ready' ? 'PayTR isn’t set up yet' : e.code === 'paytr_links_only' ? 'Only paytr.com links' : e.code === 'telegram_not_set_up' ? 'Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID first' : 'That didn’t work: ' + (e.detail || e.code || 'error'), true); } }
  const updateOrder = async (body, ok) => { const D = await act(() => api('POST', 'orders/' + S.open, body), ok); if (D) { renderOrder(D); S.sum = null; refreshList(); } };
  function refreshList() { if (S.tab === 'orders') orders().catch(() => {}); else if (S.tab === 'today') today().catch(() => {}); else if (S.tab === 'buy') buy().catch(() => {}); }

  /* ---------- buy list ---------- */
  const ticks = (() => { try { return JSON.parse(localStorage.getItem('nyteam:ticks') || '{}'); } catch (e) { return {}; } })();
  const saveTicks = () => { try { localStorage.setItem('nyteam:ticks', JSON.stringify(ticks)); } catch (e) {} };
  let BUY = [];
  async function buy() {
    main.innerHTML = '<h1>Buy list</h1><p class="sub">Everything paid and not bought yet, grouped by where to buy it. Tick items as you go.</p><div class="loading"><span class="spin"></span></div>';
    BUY = (await api('GET', 'buylist')).items;
    drawBuy();
  }
  function drawBuy() {
    const key = i => i.id + '|' + (i.opt || '') + '|' + i.orders.join(',');
    const groups = {}; BUY.forEach(i => { const g = host(i.source) || 'No link'; (groups[g] = groups[g] || []).push(i); });
    const ordersAll = {}; BUY.forEach(i => i.orders.forEach(n => { (ordersAll[n] = ordersAll[n] || []).push(key(i)); }));
    const ready = Object.entries(ordersAll).filter(([, ks]) => ks.every(k => ticks[k])).map(([n]) => n);
    const box = main.querySelector('.loading') || main.querySelector('.blist');
    const html = `<div class="blist">${BUY.length ? Object.entries(groups).map(([g, list]) => `<div class="grp">${esc(g)} · ${list.reduce((a, i) => a + i.qty, 0)}</div><div class="list">${list.map(i => { const k = key(i), u = safeUrl(i.source); return `<label class="buy ${ticks[k] ? 'done' : ''}"><input type="checkbox" data-tick="${esc(k)}" ${ticks[k] ? 'checked' : ''}><span><span class="bn">${esc(i.name)}</span><small>${esc(i.opt || 'One size')} · for ${i.orders.map(esc).join(', ')}</small>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" style="font-size:13px">Open on ${esc(host(u))}</a>` : ''}</span><span class="q">×${i.qty}</span></label>`; }).join('')}</div>`).join('') : '<div class="empty">Nothing to buy right now.</div>'}
      ${ready.length ? `<div class="sticky-go"><button class="btn go" data-act="boughtall" data-v="${ready.join(',')}">Mark ${ready.length} order${ready.length > 1 ? 's' : ''} bought</button></div>` : ''}</div>`;
    if (box) box.outerHTML = html;
  }

  /* ---------- bags, returns, customers ---------- */
  async function bags() {
    main.innerHTML = '<h1>Gift bags</h1><p class="sub">Balances are in USD. A payout records money you sent back to the sender by hand.</p><div class="loading"><span class="spin"></span></div>';
    const r = await api('GET', 'bags'), rates = (S.sum && S.sum.rates) || {};
    main.querySelector('.loading').outerHTML = r.bags.length ? `<div class="tw"><table><thead><tr><th>Bag</th><th>From → to</th><th>Allowance</th><th>Balance</th><th>Status</th><th></th></tr></thead><tbody>${r.bags.map(b => `<tr><td class="mono">${esc(b.id)}<br><small style="color:var(--faint)">${dt(b.created)}</small></td><td>${esc(b.from)} → <b>${esc(b.to.name)}</b><br><small>${esc(b.to.rel || '')} · ${esc(b.to.wa || '')}</small></td><td>${esc(b.cur)} ${esc(b.amt)} ${b.freq === 'month' ? 'monthly' : 'once'}${b.paused ? ' · paused' : ''}</td><td class="mono">$${b.balanceUsd.toFixed(2)}${rates[b.cur] && b.cur !== 'USD' ? `<br><small>≈ ${esc(b.cur)} ${(b.balanceUsd * rates[b.cur]).toFixed(2)}</small>` : ''}</td><td><span class="pill ${esc(b.status)}">${esc(b.status.replace('_', ' '))}</span></td><td>${b.balanceUsd > 0 ? `<span class="line" style="display:flex;gap:6px"><input data-payout="${esc(b.id)}" type="number" min="0" step="0.01" placeholder="USD" style="width:84px;border:1px solid var(--line);border-radius:10px;padding:6px 8px"><button class="btn sm" data-act="payout" data-v="${esc(b.id)}">Pay out</button></span>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No gift bags yet.</div>';
  }
  async function returns() {
    main.innerHTML = '<h1>Returns</h1><p class="sub">Customers have 14 days after collecting. Approve, then mark received and refunded.</p><div class="loading"><span class="spin"></span></div>';
    const r = await api('GET', 'returns');
    main.querySelector('.loading').outerHTML = r.returns.length ? `<div class="list">${r.returns.map(x => { const items = x.names || []; return `<div class="row" style="grid-template-columns:1fr auto"><span class="t"><span class="mono">${esc(x.id)}</span><span class="pill ${esc(x.status)}">${esc(x.status)}</span><button class="btn sm" data-act="open" data-v="${esc(x.order_id)}">${esc(x.order_id)}</button></span><span class="m">${items.map(esc).join(', ')}${x.reason ? ' · “' + esc(x.reason) + '”' : ''} · ${ago(x.created)}</span><span class="r"><select data-ret="${esc(x.id)}" style="border:1px solid var(--line);border-radius:10px;padding:6px 8px">${['requested', 'approved', 'received', 'refunded', 'rejected'].map(s => `<option ${s === x.status ? 'selected' : ''}>${s}</option>`).join('')}</select></span></div>`; }).join('')}</div>` : '<div class="empty">No return requests.</div>';
  }
  async function customers() {
    main.innerHTML = '<h1>Customers</h1><p class="sub">People with an account. Gift-bag guests aren’t listed.</p><div class="loading"><span class="spin"></span></div>';
    const r = await api('GET', 'customers');
    main.querySelector('.loading').outerHTML = r.customers.length ? `<div class="tw"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Joined</th><th>Last seen</th></tr></thead><tbody>${r.customers.map(c => `<tr><td>${esc(c.name || '—')}</td><td>${esc(c.email || '')}</td><td>${esc(c.phone || '')}</td><td>${c.orders}</td><td>${dt(c.created)}</td><td>${c.last_seen ? ago(c.last_seen) : ''}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No customers yet.</div>';
  }

  /* ---------- find-it requests ---------- */
  const RQS = { new: 'New', looking: 'Looking', quoted: 'Quoted', accepted: 'Accepted', declined: 'Declined', not_found: 'Not found', done: 'Done' };
  async function requests() {
    main.innerHTML = '<h1>Requests</h1><p class="sub">Things customers asked us to find. Quote one delivered price; customers with an account also get it by email.</p><div class="loading"><span class="spin"></span></div>';
    const r = await api('GET', 'requests');
    main.querySelector('.loading').outerHTML = r.requests.length ? `<div class="list">${r.requests.map(x => {
      const u = safeUrl(x.link), spec = [x.size && 'Size ' + x.size, x.color, x.qty > 1 && x.qty + ' units', x.budget && 'Budget ' + x.budget, x.by_date && 'By ' + x.by_date, x.biz].filter(Boolean).map(esc).join(' · ');
      const photo = /^data:image\/(jpeg|png|webp);base64,/.test(x.photo || '') ? x.photo : '';
      const waq = wa(x.phone, `Hello ${x.name}, about your Nyasa202 request ${x.id}: ${x.quote || ''}`);
      return `<div class="card rq" data-rq="${esc(x.id)}"><div class="rqh">${photo ? `<a class="rqp" href="${esc(photo)}" target="_blank" rel="noopener"><img src="${esc(photo)}" alt="Customer picture"></a>` : ''}<div><div class="t" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="mono">${esc(x.id)}</span><span class="pill ${x.status === 'new' ? 'awaiting_payment' : x.status === 'quoted' ? 'paid' : x.status === 'accepted' || x.status === 'done' ? 'ready' : x.status === 'not_found' ? 'cancelled' : ''}">${esc(RQS[x.status] || x.status)}</span>${x.kind === 'bulk' ? '<span class="pill">bulk</span>' : ''}<span class="age">${ago(x.created)}</span></div>
        <p style="margin:6px 0 2px;font-weight:600">${esc(x.descr || '(see link or picture)')}</p>${spec ? `<small style="color:var(--soft)">${spec}</small><br>` : ''}${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" style="word-break:break-all;font-size:13px">${esc(u)}</a>` : x.link ? `<span class="mono" style="font-size:12px">${esc(x.link)}</span>` : ''}
        <p style="margin:6px 0 0;font-size:13.5px">${esc(x.name)} · ${esc(x.phone)}${x.email ? ' · ' + esc(x.email) : ''} ${waq ? `<a href="${esc(waq)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</p></div></div>
        <div class="acts" style="margin-top:10px"><div class="fld"><label>Quote (one delivered price, what the customer sees)</label><textarea rows="2" maxlength="600" data-rqq placeholder="MK 85,000 delivered to Lilongwe, Area 47. Arrives on the next flight.">${esc(x.quote || '')}</textarea></div>
        <div class="line"><select data-rqs style="border:1px solid var(--line);border-radius:10px;padding:7px 10px">${Object.entries(RQS).map(([k, n]) => `<option value="${k}" ${k === x.status ? 'selected' : ''}>${n}</option>`).join('')}</select><button class="btn sm pri" data-act="rqsave" data-v="${esc(x.id)}">Save</button></div></div></div>`; }).join('')}</div>` : '<div class="empty">No requests yet.</div>';
  }

  /* ---------- wiring ---------- */
  const VIEWS = { today, orders, buy, requests, bags, returns, customers };
  function go(tab) {
    S.tab = tab; try { sessionStorage.setItem('nyteam:tab', tab); } catch (e) {}
    document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
    main.innerHTML = '<div class="loading"><span class="spin"></span>Loading</div>';
    VIEWS[tab]().catch(e => { if (e.code !== 'expired' && !main.querySelector('.gate')) main.innerHTML = `<div class="empty">Couldn’t load this. <button class="btn sm" data-act="tab" data-v="${tab}">Try again</button></div>`; });
  }
  const closeDrawer = () => { $('#drawer').hidden = true; S.open = null; document.body.style.overflow = ''; };
  const sure = (el, label) => { if (el.dataset.sure) return true; el.dataset.sure = 1; const t = el.textContent; el.textContent = label; setTimeout(() => { if (el.isConnected) { delete el.dataset.sure; el.textContent = t; } }, 3500); return false; };
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-tab]'); if (t) { go(t.dataset.tab); return; }
    const el = e.target.closest('[data-act]'); if (!el) return; const a = el.dataset.act, v = el.dataset.v;
    if (a === 'reload') location.reload();
    if (a === 'tab') go(v);
    if (a === 'filter') { S.filter = v; S.q = ''; go('orders'); }
    if (a === 'open') openOrder(v);
    if (a === 'close') closeDrawer();
    if (a === 'copy') { try { await navigator.clipboard.writeText(v); toast('Copied'); } catch (x) { toast('Copy didn’t work. Long-press the link instead', true); } }
    if (a === 'status') { el.disabled = true; await updateOrder({ status: v }, LBL[v] + '. Customer emailed'); }
    if (a === 'setstatus') { const st = $('#ost').value; if (st === 'cancelled' && !sure(el, 'Tap again to cancel it')) return; await updateOrder({ status: st }, 'Saved'); }
    if (a === 'savenote') await updateOrder({ note: $('#onote').value }, 'Note saved');
    if (a === 'savelink') { const u = $('#plink').value.trim(); if (!u) return; await updateOrder({ link: u }, 'Link saved. The customer sees it in their orders'); }
    if (a === 'markpaid') { if (!sure(el, 'Only if the money arrived. Tap again')) return; await updateOrder({ markPaid: true }, 'Marked paid'); }
    if (a === 'restpaid') { if (!sure(el, 'Tap again to confirm')) return; await updateOrder({ restPaid: true }, 'Lay-by marked paid'); }
    if (a === 'newlink') { el.disabled = true; const r = await act(() => api('POST', 'orders/' + S.open + '/link'), 'New PayTR link made'); el.disabled = false; if (r) openOrder(S.open); }
    if (a === 'rqsave') { const card = el.closest('[data-rq]'), q = card.querySelector('[data-rqq]').value.trim(), st = card.querySelector('[data-rqs]').value; const r = await act(() => api('POST', 'requests/' + v, { quote: q, status: q && st === 'new' ? 'quoted' : st }), 'Saved'); if (r) requests(); }
    if (a === 'testalert') { el.disabled = true; await act(() => api('POST', 'test-alert'), 'Test alert sent. Check Telegram'); el.disabled = false; }
    if (a === 'payout') { const inp = document.querySelector(`[data-payout="${v}"]`), usd = +inp.value; if (!(usd > 0)) { toast('Enter the USD amount you sent back', true); return; } if (!sure(el, `Pay out $${usd.toFixed(2)}?`)) return; const r = await act(() => api('POST', `bags/${v}/payout`, { usd }), 'Payout recorded'); if (r) go('bags'); }
    if (a === 'boughtall') { el.disabled = true; const list = v.split(','); let n = 0; for (const no of list) { try { await api('POST', 'orders/' + no, { status: 'bought' }); n++; } catch (x) {} } Object.keys(ticks).forEach(k => { if (list.some(no => k.includes(no))) delete ticks[k]; }); saveTicks(); toast(`${n} order${n === 1 ? '' : 's'} marked bought. Customers emailed`); S.sum = null; buy(); loadSummary().catch(() => {}); }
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
  api('GET', 'whoami').then(r => { S.who = r.email; $('#who').innerHTML = `<span>${esc(r.email)}</span><a href="/cdn-cgi/access/logout">Sign out</a>`; go(S.tab); }).catch(() => {});
})();
