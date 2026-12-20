/* Nyasa202 Team Hub. Every call goes to /api/team, which checks the Cloudflare Access login on the server. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), main = $('#main');
  const IC = {"home":"M4 11l8-7 8 7v9h-5v-6H9v6H4z","bag":"M6 7h12l1 13H5zM9 7V6a3 3 0 0 1 6 0v1","box":"M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9","gift":"M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.2-2.6-4.6-3.6-5.2-1.6C6.2 7.4 9.4 7 12 7zM12 7c1.2-2.6 4.6-3.6 5.2-1.6.6 2-2.6 1.6-5.2 1.6z","refresh":"M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7","user":"M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c1-4 4.5-6 8-6s7 2 8 6","bell":"M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0","check":"M5 12.5l4.5 4.5L19 7.5","x":"M6 6l12 12M18 6L6 18","copy":"M9 9h10v10H9zM5 15V5h10","wa":"M4 20l1.2-3.6A8 8 0 1 1 8.4 19zM9 9.2c0 3 2.6 5.6 5.8 5.8l1.2-1.4-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z","phone":"M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5zM11 18h2","link":"M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7","card":"M3 6h18v12H3zM3 10h18M7 15h4","truck":"M2 6h12v10H2zM14 9.5h4.5L22 13v3h-8M5 17.5a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0M15.5 17.5a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0","plane":"M2 13l8-1 5-8h3l-3 8 5 .5 2-2.5h2l-1 4 1 4h-2l-2-2.5-5 .5 3 8h-3l-5-8-8-1z","sparkle":"M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z","chart":"M4 20V11M10 20V5M16 20v-7M3 20h18","clock":"M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 7v5l3 2","search":"M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM16.5 16.5L21 21","pin":"M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11zM9.8 10a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0","info":"M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 11v5M12 8h.01","lock":"M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3","right":"M9 6l6 6-6 6","left":"M15 6l-6 6 6 6","trash":"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13","eye":"M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0","tag":"M3 12V4h8l10 10-8 8zM7 8h.01","wallet":"M3 7h16v12H3zM3 7l12-3v3M15 13h4","globe":"M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M3 12h18M12 3c3 3.4 3 14.6 0 18M12 3c-3 3.4-3 14.6 0 18","star":"M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z","shield":"M12 3l8 3v6c0 4.6-3.4 8.1-8 9-4.6-.9-8-4.4-8-9V6zM8.5 12l2.5 2.5 4.5-5","send":"M3 11l18-8-8 18-2-8zM11 13l10-10","grid":"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z","camera":"M4 8h3l2-3h6l2 3h3v11H4zM9 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0","users":"M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75","pulse":"M3 12h4l3-8 4 16 3-8h4","mega":"M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a3 3 0 0 1 0 6M18 6a7 7 0 0 1 0 12","gear":"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z","msg":"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z","moon":"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z","sun":"M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4","trend":"M23 6l-9.5 9.5-5-5L1 18M17 6h6v6","swap":"M7 16V4M3 8l4-4 4 4M17 8v12M21 16l-4 4-4-4","pen":"M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z","plus":"M12 5v14M5 12h14","cmd":"M18 3a3 3 0 0 0-3 3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 0 0 0-6z","logout":"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9","upload":"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12","flag":"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7","alert":"M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01","mail":"M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6","heart":"M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z","download":"M12 4v11M7 10l5 5 5-5M5 20h14","up":"M6 15l6-6 6 6","down":"M6 9l6 6 6-6"};
  const I = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n] || IC.info}"/></svg>`;
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^https:\/\//.test(String(u || '')) ? String(u) : '';
  const safeImg = u => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(String(u || '')) ? String(u) : '';
  const PHOTOS = new Set(window.NY_PHOTOS || []);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ST = ['awaiting_payment', 'awaiting_ok', 'paid', 'bought', 'checked', 'on_the_way', 'ready', 'collected', 'cancelled'];
  const FLOW = [['paid', 'Paid'], ['bought', 'Bought'], ['checked', 'Checked'], ['on_the_way', 'On the way'], ['ready', 'Arrived'], ['collected', 'With them']];
  const LBL = { awaiting_payment: 'Waiting for payment', awaiting_ok: 'Waiting for sender', paid: 'Paid · to buy', bought: 'Bought', checked: 'Checked', on_the_way: 'On the way', ready: 'Arrived in city', collected: 'With the customer', cancelled: 'Cancelled' };
  const NEXT = { paid: ['bought', 'Mark bought'], bought: ['checked', 'Mark checked and photographed'], checked: ['on_the_way', 'Mark on the way'], on_the_way: ['ready', 'Mark arrived in the city'], ready: ['collected', 'Mark collected or delivered'] };
  const SETUP = { database: ['Database', 'D1 database connected'], sessionSecret: ['Session secret', 'SESSION_SECRET signs sign-in codes'], email: ['Email', 'RESEND_API_KEY and a verified domain'], telegram: ['Team alerts', 'TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID'], access: ['Team login', 'ACCESS_TEAM_DOMAIN and ACCESS_AUD'], paytr: ['Card payments', 'Paused for now. Orders get payment details on WhatsApp'], turnstile: ['Bot check', 'TURNSTILE_SITE_KEY and TURNSTILE_SECRET'], google: ['Google sign-in', 'GOOGLE_CLIENT_ID'], paychangu: ['Mobile money', 'Optional: PAYCHANGU_SECRET_KEY'], whatsapp: ['WhatsApp messages', 'Optional: WHATSAPP_TOKEN and templates'], apple: ['Apple sign-in', 'Optional: APPLE_SERVICES_ID'], paytrFx: ['Cards in GBP/EUR/USD', 'Only matters once card payments are back'] };
  const OPTIONAL = ['whatsapp', 'paychangu', 'apple', 'paytr', 'paytrFx'];
  const GROUPS = [['Work', [['today', 'Today', 'home', 't'], ['orders', 'Orders', 'box', 'o'], ['buy', 'Buy list', 'bag', 'b'], ['ship', 'Shipments', 'plane', 'h'], ['requests', 'Requests', 'sparkle', 'r'], ['found', 'Finds', 'search', 'f'], ['searches', 'Searches', 'trend', 'w'], ['customers', 'Customers', 'user', 'c']]],
    ['Grow', [['insights', 'Insights', 'trend', 'i'], ['money', 'Money', 'wallet', 'm'], ['products', 'Products', 'tag', 'p'], ['updates', 'Store updates', 'mega', 'u'], ['rates', 'Rates', 'swap', 'x']]],
    ['Run', [['bags', 'Gift bags', 'gift', 'k'], ['returns', 'Returns', 'refresh', 'e'], ['activity', 'Activity', 'pulse', 'a'], ['store', 'Store settings', 'truck', 'l'], ['team', 'Team & setup', 'gear', 's']]]];
  const TABS = GROUPS.flatMap(([g, l]) => l.map(t => [...t, g]));
  const TAB = Object.fromEntries(TABS.map(t => [t[0], t]));
  const tz = { timeZone: 'Europe/Istanbul' };
  const dt = t => t ? new Date(t).toLocaleString('en-GB', { ...tz, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  const day = t => new Date(t).toLocaleDateString('en-GB', { ...tz, weekday: 'long', day: 'numeric', month: 'long' });
  const ago = t => { if (!t) return ''; const m = (Date.now() - t) / 6e4; return m < 1 ? 'just now' : m < 60 ? Math.round(m) + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const wa = (phone, text) => { const d = String(phone || '').replace(/\D/g, ''); return d.length >= 8 ? `https://wa.me/${d}?text=${encodeURIComponent(text)}` : ''; };
  const first = n => String(n || '').trim().split(/\s+/)[0] || '';
  const usd = (v, d = 0) => '$' + Number(v || 0).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const num = (v, d = 0) => Number(v || 0).toLocaleString('en-GB', { maximumFractionDigits: d });
  const thumbs = (ids, n = 3) => `<span class="ths">${(ids.length ? ids : ['']).slice(0, n).map(id => `<span>${PHOTOS.has(id) ? `<img src="/img/p/${esc(id)}-1.webp" alt="" loading="lazy">` : I('bag')}</span>`).join('')}</span>`;
  const pill = (s, txt) => `<span class="st ${esc(s)}">${esc(txt || LBL[s] || s)}</span>`;
  const MARK = (acc, ink) => { let r = ''; for (let a = 196; a <= 344; a += 21.14) { const x = a * Math.PI / 180; r += `<line x1="${(20 + Math.cos(x) * 11.5).toFixed(1)}" y1="${(21 + Math.sin(x) * 11.5).toFixed(1)}" x2="${(20 + Math.cos(x) * 16).toFixed(1)}" y2="${(21 + Math.sin(x) * 16).toFixed(1)}"/>`; } return `<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="${acc}" stroke-width="2.3" stroke-linecap="round">${r}</g><path d="M11.5 21a8.5 8.5 0 0 1 17 0z" fill="${acc}"/><path d="M4 26.5c3-2.2 5.6-2.2 8.6 0s5.6 2.2 8.6 0 5.6-2.2 8.6 0 3.3 1.6 6.2 0" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M9 32c2.5-1.8 4.8-1.8 7.3 0s4.8 1.8 7.3 0 4.8-1.8 7.3 0" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".55"/></svg>`; };
  $('#mark').innerHTML = MARK('#FFC978', '#FFFFFF');

  let S = { tab: 'today', sum: null, me: null, team: [], notes: [], unread: 0, cache: {}, cacheAt: {}, filter: '', q: '', open: null, drawerKind: null, att: null, fx: null };
  try { const t = sessionStorage.getItem('nyteam:tab'); if (TAB[t]) S.tab = t; } catch (e) {}
  const nameOf = email => { const p = S.team.find(x => x.email === email); return (p && p.name) || String(email || '').split('@')[0]; };
  const person = email => S.team.find(x => x.email === email) || { email, name: '', accent: '#2350D8' };
  const av = (p, cls = '', dot) => { p = typeof p === 'string' ? person(p) : (p || {}); const img = safeImg(p.photo), ini = esc((p.name || p.email || '?').trim()[0] || '?').toUpperCase(); return `<span class="av ${cls}${dot === false ? ' off' : ''}" style="--c:${esc(p.accent || '#2350D8')}" title="${esc(p.name || p.email || '')}">${img ? `<img src="${img}" alt="">` : ini}${dot != null ? '<i class="dot"></i>' : ''}</span>`; };
  const custAv = (c, cls = '') => `<span class="av ${cls}" style="--c:#0E7C86">${esc(((c && (c.name || c.email)) || '?').trim()[0] || '?').toUpperCase()}</span>`;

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
  const ERRS = { payments_not_ready: 'That payment method isn’t set up yet', payment_link_failed: 'The payment company refused the link. Try again in a minute', bad_link: 'Paste a full https:// link', telegram_not_set_up: 'Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID first', not_allowed: 'Only the owner or a manager can do that', rate_out_of_range: 'That rate looks wrong', bad_photo: 'Use a JPG, PNG or WebP photo', bad_link: 'Links must start with https://', already_sent: 'That update was already sent', mail_failed: 'Email service refused it. Check RESEND_API_KEY' };
  async function act(fn, ok) { try { const r = await fn(); if (ok) toast(ok); return r; } catch (e) { if (e.code !== 'expired') toast(ERRS[e.code] || ('That didn’t work: ' + (e.detail || e.code || 'error')), true); } }
  function gate(code) {
    bootDone();
    const msg = { not_on_team: 'Your email isn’t on the team list. Ask the owner to add it to TEAM_EMAILS.', team_access_not_configured: 'Team login isn’t set up yet. Add ACCESS_TEAM_DOMAIN and ACCESS_AUD to the worker settings.', offline: 'Can’t reach the server. Check your connection.' }[code];
    main.innerHTML = `<div class="gate card"><span class="seal">${MARK('#FFC978', '#0E2A2D')}</span><h1 style="margin:6px 0 0">Team only</h1><p class="sub">${msg ? esc(msg) : 'Sign in with your team email to continue.'}</p>${msg ? '<button class="btn pri" data-act="reload">Try again</button>' : `<a class="btn pri" href="/api/team/login">${I('lock')}Sign in</a>`}</div>`;
  }

  /* ---------- theme, opening animation ---------- */
  const darkQ = matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    const me = S.me || {}, t = me.theme === 'dark' || (me.theme !== 'light' && darkQ.matches) ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    const acc = /^#[0-9a-f]{6}$/i.test(me.accent || '') ? me.accent : '#2350D8';
    document.documentElement.style.setProperty('--acc', t === 'dark' && acc === '#2350D8' ? '#6B8CF5' : acc);
    document.documentElement.style.setProperty('--acc-soft', `color-mix(in oklab, ${acc} ${t === 'dark' ? 22 : 11}%, transparent)`);
  }
  darkQ.addEventListener && darkQ.addEventListener('change', applyTheme);
  const bootAt = Date.now();
  let booted = false;
  function bootDone() { if (booted) return; booted = true; const b = $('#boot'); if (!b) return; setTimeout(() => { b.classList.add('gone'); setTimeout(() => b.remove(), 700); }, Math.max(0, (reduce ? 0 : 1500) - (Date.now() - bootAt))); }
  setTimeout(() => { const m = $('#bootmsg'); if (m && !booted) m.textContent = 'Checking your team login'; }, 2600);

  /* ---------- navigation ---------- */
  function counts() { const c = (S.sum && S.sum.counts) || {}; return { orders: (c.paid || 0) + (c.awaiting_payment || 0) + (c.awaiting_ok || 0), buy: c.paid || 0, requests: (S.sum && S.sum.newRequests) || 0, returns: (S.sum && S.sum.openReturns) || 0, today: S.att ? S.att.filter(a => a.level === 'high').length : 0 }; }
  function drawNav() {
    const n = counts(), badge = k => n[k] ? `<span class="n">${n[k]}</span>` : '';
    $('#nav').innerHTML = '<span class="pill" id="pill"></span>' + GROUPS.map(([g, l]) => `<h6>${g}</h6>` + l.map(([k, lbl, ic, key]) => `<button data-tab="${k}" ${S.tab === k ? 'aria-current="page"' : ''} title="${lbl} (g then ${key})">${I(ic)}${lbl}${badge(k)}</button>`).join('')).join('');
    movePill(true);
    const main4 = ['today', 'orders', 'buy', 'requests'], inMore = !main4.includes(S.tab);
    $('#tabbar').innerHTML = main4.map(k => { const [, l, ic] = TAB[k]; return `<button data-tab="${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${I(ic)}${l.split(' ')[0]}${badge(k)}</button>`; }).join('') + `<button data-act="more" ${inMore ? 'aria-current="page"' : ''}>${I('grid')}More${n.returns ? `<span class="n">${n.returns}</span>` : ''}</button>`;
  }
  function movePill(instant) {
    const p = $('#pill'), b = $(`#nav [data-tab="${S.tab}"]`); if (!p || !b) return;
    if (instant) p.style.transition = 'none';
    p.style.transform = `translateY(${b.offsetTop}px)`; p.style.height = b.offsetHeight + 'px';
    if (instant) requestAnimationFrame(() => { p.style.transition = ''; });
  }
  function drawTop() {
    const t = TAB[S.tab], others = S.team.filter(p => p.online && p.email !== (S.me && S.me.email));
    $('#top').innerHTML = `<a class="mbrand" href="./">${MARK('#FFC978', '#FFFFFF')}<span>Nyasa<b>202</b></span></a><span class="crumb">${esc(t[4])} <span>/</span> <b>${esc(t[1])}</b></span><span class="sp"></span>
      ${others.length ? `<span class="stackav" title="Here now: ${esc(others.map(p => p.name || p.email).join(', '))}">${others.slice(0, 4).map(p => av(p, 'sm')).join('')}</span>` : ''}
      <button class="ib" data-act="palette" aria-label="Search and commands (Ctrl K)">${I('search')}</button>
      <span style="position:relative"><button class="ib" data-act="bell" aria-label="Mentions">${I('bell')}${S.unread ? `<span class="n">${S.unread}</span>` : ''}</button><span id="bellm"></span></span>
      <button class="ib" data-act="theme" aria-label="Light or dark">${I(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}</button>`;
  }
  function drawCrew() {
    const me = S.me; if (!me) return;
    $('#me').innerHTML = `${av(me, '', true)}<span><b>${esc(me.name || me.email.split('@')[0])}</b>${esc(me.role[0].toUpperCase() + me.role.slice(1))} · edit profile</span>`;
    const list = S.team.filter(p => p.email !== me.email);
    $('#crew').innerHTML = list.length ? `<h6><span>Team</span><span>${S.team.filter(p => p.online).length} here</span></h6><div class="crew-l">${list.map(p => `<div class="crew-p">${av(p, 'sm', p.online)}<span>${esc(p.name || p.email.split('@')[0])}<small>${p.online ? (p.page && TAB[p.page] ? 'On ' + TAB[p.page][1] : 'Online') : p.lastSeen ? 'Seen ' + ago(p.lastSeen) : 'Not signed in yet'}</small></span></div>`).join('')}</div>` : `<h6><span>Team</span></h6><div class="crew-p" style="font-size:12.5px">Add teammates to TEAM_EMAILS and they appear here.</div>`;
  }
  async function people() { try { const r = await api('GET', 'people?page=' + S.tab); S.me = r.me; S.team = r.team; S.notes = r.notes; S.unread = r.unread; drawCrew(); drawTop(); } catch (e) {} }
  async function loadSummary() { S.sum = await api('GET', 'summary'); drawNav(); return S.sum; }

  /* ---------- painting pages: cached view first, then fresh data; skeletons while waiting ---------- */
  const SK = {
    list: () => `<div class="skp"><div class="sk" style="height:54px;width:40%"></div>${'<div class="sk" style="height:76px"></div>'.repeat(6)}</div>`,
    today: () => `<div class="skp"><div class="sk" style="height:250px;border-radius:26px"></div><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px">${'<div class="sk" style="height:84px"></div>'.repeat(6)}</div><div class="cols"><div class="sk" style="height:300px"></div><div class="sk" style="height:300px"></div></div></div>`,
    cards: () => `<div class="skp"><div class="sk" style="height:54px;width:40%"></div><div class="kpis">${'<div class="sk" style="height:104px"></div>'.repeat(4)}</div><div class="sk" style="height:260px"></div><div class="cols even"><div class="sk" style="height:220px"></div><div class="sk" style="height:220px"></div></div></div>`
  };
  const VIEWS = {};
  let seq = 0;
  async function go(tab, opts = {}) {
    if (!TAB[tab]) tab = 'today';
    const same = S.tab === tab && !opts.force; S.tab = tab; const my = ++seq;
    try { sessionStorage.setItem('nyteam:tab', tab); } catch (e) {}
    drawNav(); drawTop(); if (!same) { scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' }); main.focus({ preventScroll: true }); }
    const V = VIEWS[tab], cached = S.cache[tab];
    if (!same && main.firstElementChild && !reduce) { main.classList.add('leave'); await new Promise(r => setTimeout(r, 120)); main.classList.remove('leave'); }
    if (my !== seq) return;
    if (cached) paint(V.render(cached), true); else paint(SK[V.sk || 'list'](), false);
    // fetched a moment ago (hover prefetch): show it as it is, no second trip
    if (cached && !opts.force && Date.now() - (S.cacheAt[tab] || 0) < 6000) { V.after && V.after(cached); return; }
    try {
      const data = await V.load();
      if (my !== seq) return;
      const was = JSON.stringify(cached); S.cache[tab] = data; S.cacheAt[tab] = Date.now();
      if (!cached || JSON.stringify(data) !== was) paint(V.render(data), !cached);
      V.after && V.after(data);
    } catch (e) { if (my === seq && e.code !== 'expired' && !main.querySelector('.gate')) paint(`<div class="empty">${I('alert')}<b>Couldn’t load this</b><span>${esc(e.code || 'Network error')}</span><button class="btn sm" data-act="tab" data-v="${tab}">Try again</button></div>`, true); }
    api('GET', 'people?page=' + tab).then(r => { S.me = r.me; S.team = r.team; S.notes = r.notes; S.unread = r.unread; drawCrew(); drawTop(); }).catch(() => {});
  }
  function paint(html, animate) {
    const y = scrollY; main.innerHTML = html;
    if (animate && !reduce) { main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter'); setTimeout(() => main.classList.remove('enter'), 900); } else scrollTo(0, y);
  }
  const refresh = () => { delete S.cache[S.tab]; return go(S.tab, { force: true }); };
  // pages load before the click lands: hovering, touching or tabbing to a page fetches it
  const PF = {};
  function prefetch(tab) {
    const V = VIEWS[tab]; if (!V || tab === S.tab || PF[tab] || Date.now() - (S.cacheAt[tab] || 0) < 20000) return;
    PF[tab] = V.load().then(d => { S.cache[tab] = d; S.cacheAt[tab] = Date.now(); }).catch(() => {}).finally(() => { delete PF[tab]; });
  }
  const pfFrom = e => { const b = e.target.closest && e.target.closest('[data-tab]'); if (b) prefetch(b.dataset.tab); };
  ['pointerover', 'touchstart', 'focusin'].forEach(k => document.addEventListener(k, pfFrom, { passive: true }));

  /* ---------- Today ---------- */
  VIEWS.today = {
    sk: 'today',
    load: async () => { const [s, a, fx, ins] = await Promise.all([loadSummary(), api('GET', 'attention'), api('GET', 'fx'), api('GET', 'insights?days=7').catch(() => null)]); S.att = a.items; S.fx = fx; drawNav(); return { s, a: a.items, fx, ins }; },
    render: ({ s, a, fx, ins }) => {
      const c = s.counts || {}, h = +new Date().toLocaleString('en-GB', { ...tz, hour: 'numeric', hour12: false }), hi = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
      const flowMax = Math.max(1, ...FLOW.map(([k]) => c[k] || 0)), req = Object.keys(SETUP).filter(k => !OPTIONAL.includes(k)), ready = req.filter(k => s.setup[k]).length, high = a.filter(x => x.level === 'high').length;
      const line = [(c.paid || 0) ? `${c.paid} paid order${c.paid > 1 ? 's' : ''} to buy.` : 'Nothing waiting to be bought.', high ? `${high} thing${high > 1 ? 's' : ''} overdue.` : 'Nothing overdue.'].join(' ');
      const here = S.team.filter(p => p.online);
      const mwk = fx.rates && fx.rates.MWK;
      return `<section class="hero"><span class="eyebrow">${day(Date.now())} · Istanbul</span>
        <h1>${hi}, <em>Nyasa202-Team</em></h1><p class="sub">${esc(line)}</p>
        <div class="glass"><button class="gl ${(c.paid || 0) ? 'hot' : ''}" data-act="tab" data-v="buy">${I('bag')}<b>${c.paid || 0}</b><small>to buy</small></button>
          <button class="gl" data-act="filter" data-v="awaiting_payment">${I('card')}<b>${c.awaiting_payment || 0}</b><small>waiting for payment</small></button>
          <button class="gl ${s.newRequests ? 'hot' : ''}" data-act="tab" data-v="requests">${I('sparkle')}<b>${s.newRequests || 0}</b><small>requests to quote</small></button>
          <button class="gl ${s.openReturns ? 'hot' : ''}" data-act="tab" data-v="returns">${I('refresh')}<b>${s.openReturns || 0}</b><small>returns to answer</small></button></div></section>
        <div class="pipe">${FLOW.map(([k, l]) => `<button class="pst ${k === 'paid' && c[k] ? 'go' : ''}" data-act="filter" data-v="${k}"><small>${l}</small><b>${c[k] || 0}</b><span class="bar"><i style="width:${Math.round((c[k] || 0) / flowMax * 100)}%"></i></span></button>`).join('')}</div>
        <div class="cols"><div class="stack"><section class="card"><h2>${I('flag')}Needs you <span class="tag">${a.length}</span></h2>
          ${a.length ? `<div class="att stg">${a.slice(0, 8).map((x, i) => `<button class="at ${x.level}" style="--i:${i}" data-act="atgo" data-v="${esc(x.ref)}" data-tab="${esc(x.tab)}"><span class="lv">${I(x.level === 'high' ? 'alert' : x.level === 'mid' ? 'clock' : 'info')}</span><span><b>${esc(x.title)}</b><small>${esc(x.why)}</small></span><span class="lvl">${x.level === 'high' ? 'Urgent' : x.level === 'mid' ? 'Soon' : 'FYI'}</span></button>`).join('')}</div>${a.length > 8 ? `<p class="muted small" style="margin:10px 0 0">And ${a.length - 8} more.</p>` : ''}`
            : `<div class="allclear">${I('check')}<span><b>All clear</b>Nothing is late. New things appear here the moment they need someone.</span></div>`}</section>
          ${ins ? `<section class="card"><h2>${I('trend')}This week <button class="hlink btn ghost sm" data-act="tab" data-v="insights">Insights →</button></h2><div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:0">
            <div class="kpi"><small>Paid orders</small><b>${ins.orders}</b>${deltaTag(ins.orders, ins.ordersPrev)}</div>
            <div class="kpi"><small>Dollars in</small><b>${usd(ins.usd)}</b>${deltaTag(ins.usd, ins.usdPrev)}</div>
            <div class="kpi"><small>New customers</small><b>${ins.newCustomers}</b><span class="delta">${ins.repeatCustomers} came back</span></div></div></section>` : ''}</div>
        <div class="stack"><section class="card"><h2>${I('users')}On the team now</h2>${here.length ? here.map(p => `<div class="who" style="margin-bottom:10px">${av(p, '', true)}<span><b>${esc(p.name || p.email.split('@')[0])}${p.email === S.me.email ? ' <span class="muted small">(you)</span>' : ''}</b><small>${p.page && TAB[p.page] ? 'On ' + esc(TAB[p.page][1]) : 'Online'}</small></span></div>`).join('') : '<p class="muted small">Just you.</p>'}</section>
          <section class="card"><h2>${I('swap')}Rates <button class="hlink btn ghost sm" data-act="tab" data-v="rates">Change →</button></h2>
            <div style="font:780 30px/1 var(--display);letter-spacing:-.03em">MK ${num(mwk && mwk.now)} <span class="muted" style="font-size:15px;font-weight:600">per $1</span></div>
            <p class="muted small" style="margin:8px 0 0">${mwk && mwk.set ? 'Set by the team.' : 'Catalog rate. Not set by the team yet.'} Kwacha prices and mobile money use it.</p>
            ${fx.rates && fx.rates.TRY ? `<div class="lmini"><span>${I('swap')}Lira</span><b>₺${num(fx.rates.TRY.now, 2)}</b><span class="tag${fx.lira && fx.lira.on ? ' on' : ''}">${fx.lira && fx.lira.on ? 'Auto · best rate' : fx.rates.TRY.set ? 'By hand' : 'Catalog'}</span></div>` : ''}</section>
          <section class="card"><h2>${I('shield')}Setup <span class="ring" style="--p:${(ready / req.length).toFixed(2)}"><span>${ready}/${req.length}</span></span></h2>
            ${req.filter(k => !s.setup[k]).map(k => `<div class="check no"><i>${I('x')}</i><span><b>${SETUP[k][0]}</b><small>${SETUP[k][1]}</small></span></div>`).join('') || '<p class="muted small" style="margin:0">Everything required is set up.</p>'}
            <button class="btn sm" style="margin-top:12px" data-act="tab" data-v="team">Full setup and team →</button></section></div></div>`;
    }
  };
  const deltaTag = (a, b) => { if (!b && !a) return '<span class="delta">—</span>'; if (!b) return '<span class="delta up">new</span>'; const p = Math.round((a - b) / b * 100); return `<span class="delta ${p > 0 ? 'up' : p < 0 ? 'down' : ''}">${p > 0 ? '▲' : p < 0 ? '▼' : ''} ${Math.abs(p)}% vs before</span>`; };

  /* ---------- Orders ---------- */
  VIEWS.orders = {
    load: async () => { if (!S.sum) await loadSummary().catch(() => {}); const qs = S.q ? 'q=' + encodeURIComponent(S.q) : S.filter ? 'status=' + S.filter : ''; return { orders: (await api('GET', 'orders' + (qs ? '?' + qs : ''))).orders, key: qs }; },
    render: ({ orders }) => {
      const c = (S.sum && S.sum.counts) || {};
      return `<div class="ph"><div><span class="eyebrow">Orders</span><h1>${S.q ? `Search: “${esc(S.q)}”` : S.filter ? esc(LBL[S.filter]) : 'Recent and open'}</h1></div></div>
      <div class="bar-t"><label class="search">${I('search')}<input type="search" placeholder="Order number or customer name" value="${esc(S.q)}" data-in="q" enterkeyhint="search"></label><button class="btn sm ${S.pick ? 'dark' : ''}" data-act="pickmode">${I('check')}${S.pick ? 'Done' : 'Select'}</button></div>
      <div class="chips"><button class="chip-f" data-act="filter" data-v="" aria-pressed="${!S.filter && !S.q}">Recent</button>${ST.map(k => `<button class="chip-f" data-act="filter" data-v="${k}" aria-pressed="${S.filter === k}">${esc(LBL[k])}<span class="n">${c[k] || 0}</span></button>`).join('')}</div>
      <div class="list stg ${S.pick ? 'picking' : ''}">${orders.length ? orders.map(orow).join('') : `<div class="empty">${I('box')}<b>Nothing here</b><span>Orders appear the moment a customer places one.</span></div>`}</div>
      <div class="selbar" id="osel" ${S.pick && S.picked.size ? '' : 'hidden'}><b>${S.picked.size} selected</b><span class="muted small" style="color:inherit;opacity:.7">Move to</span>${['bought', 'checked', 'on_the_way', 'ready', 'collected'].map(k => `<button class="btn sm" data-act="bulkst" data-v="${k}">${esc({ bought: 'Bought', checked: 'Checked', on_the_way: 'On the way', ready: 'Arrived', collected: 'Collected' }[k])}</button>`).join('')}<button class="btn sm ghost" data-act="pickclear">${I('x')}</button></div>`;
    }
  };
  function orow(o, i) {
    const late = o.status === 'awaiting_payment' && Date.now() - o.created > 40 * 36e5, n = o.items.reduce((a, x) => a + x.qty, 0);
    return `<button class="row ${S.pick && S.picked.has(o.no) ? 'picked' : ''}" data-act="${S.pick ? 'pick' : 'open'}" data-v="${esc(o.no)}" style="--i:${i}">${S.pick ? `<span class="pk">${I('check')}</span>` : ''}${thumbs(o.items.map(x => x.id))}
      <span><span class="t"><span class="mono">${esc(o.no)}</span>${pill(o.status)}${o.hold === 'ask' ? '<span class="tag">needs OK</span>' : ''}${o.parts ? '<span class="tag">lay-by</span>' : ''}${o.gift ? '<span class="tag">gift</span>' : ''}</span>
      <span class="m" style="display:block">${esc(o.buyer && o.buyer.name)} · ${esc(o.delivery && o.delivery.where)} · ${n} item${n === 1 ? '' : 's'}</span></span>
      <span class="r"><b>${esc(o.totalText)}</b><span class="line" style="gap:8px">${o.comments ? `<span class="meta">${I('msg')}${o.comments}</span>` : ''}${o.claim ? av(o.claim, 'sm') : ''}<span class="age ${late ? 'late' : ''}">${late ? 'Unpaid ' : ''}${ago(o.created)}</span></span></span></button>`;
  }

  /* ---------- the drawer ---------- */
  function openDrawer(html, kind) { const d = $('#drawer'); d.classList.remove('out'); d.hidden = false; document.body.style.overflow = 'hidden'; $('#dbody').innerHTML = html; S.drawerKind = kind; }
  function closeDrawer() { const d = $('#drawer'); if (d.hidden) return; if (reduce) { d.hidden = true; } else { d.classList.add('out'); setTimeout(() => { d.hidden = true; d.classList.remove('out'); }, 240); } S.open = null; S.drawerKind = null; document.body.style.overflow = ''; }
  const dskel = (no, title) => `<div class="dh"><div class="top-l"><span class="no">${esc(no)}</span><button class="x" data-act="close" aria-label="Close">${I('x')}</button></div><h3>${esc(title || 'Loading…')}</h3></div><div class="dsec"><div class="sk" style="height:56px"></div><div class="sk" style="height:180px"></div><div class="sk" style="height:140px"></div></div>`;

  async function openOrder(no) {
    S.open = no; openDrawer(dskel(no), 'order');
    try { const [D, C] = await Promise.all([api('GET', 'orders/' + encodeURIComponent(no)), api('GET', 'comments/' + encodeURIComponent(no))]); if (S.open === no) renderOrder(D, C); }
    catch (e) { if (e.code !== 'expired') { const d = $('#dbody .dsec'); if (d) d.innerHTML = `<div class="empty">${I('alert')}<b>Couldn’t load this order</b></div>`; } }
  }
  function costCard(D) {
    const o = D.order, k = D.cost, T = D.tryNow || 1, sale = o.usd;
    const M = D.money, other = M ? M.cargo + M.duty + M.fees : 0;
    return `<section class="card"><h2>${I('wallet')}What we paid ${k ? `<span class="tag">${esc(nameOf(k.by))} · ${ago(k.at)}</span>` : ''}</h2>
      <div class="line"><span class="fxin sm" style="width:170px"><span>₺</span><input id="ocost" inputmode="decimal" placeholder="${M && M.supplier ? num(M.supplier * T, 0) : '0'}" value="${k ? esc(k.try) : ''}" data-sale="${sale}" data-rate="${k ? k.rate : T}" data-other="${other}" data-est="${M && !k ? M.supplier : 0}" aria-label="Lira paid to the supplier"></span><button class="btn sm" data-act="savecost" data-v="${esc(o.no)}">Save</button></div>
      <div class="profit" id="oprof">${profitLine(k ? k.try : 0, sale, k ? k.rate : T, other, M && !k ? M.supplier : 0)}</div>
      ${M ? `<div class="kv" style="margin-top:10px"><span>Items from Turkey</span><b>${usd(M.supplier, 2)}${M.supplierActual ? '' : ' <small class="muted">estimate</small>'}</b><span>Air cargo</span><b>${usd(M.cargo, 2)}${M.cargoActual ? '' : ' <small class="muted">estimate</small>'}</b>${M.duty ? `<span>Duty and VAT</span><b>${usd(M.duty, 2)}</b>` : ''}${M.fees ? `<span>Payment fees</span><b>${usd(M.fees, 2)}</b>` : ''}</div>` : ''}
      <p class="muted small" style="margin:8px 0 0">Type the lira you paid the supplier for everything in this order. It turns into dollars at the lira rate of the day you save it. Cargo becomes exact once its shipment has a freight bill. Money shows every order like this.</p></section>`;
  }
  function profitLine(tl, sale, rate, other = 0, estUsd = 0) {
    const has = tl > 0, c = has ? tl / rate : estUsd;
    if (!(c > 0)) return `<span class="muted small">Sold for <b>${usd(sale, 2)}</b>. Add the cost to see the profit.</span>`;
    const p = sale - c - other, m = sale ? p / sale : 0;
    return `<span class="pl ${p < 0 ? 'neg' : m < 0.12 ? 'thin' : 'pos'}"><b>${p < 0 ? '−' : ''}${usd(Math.abs(p), 2)}</b> profit · ${Math.round(m * 100)}%${has ? '' : ' <small class="muted">estimate</small>'}</span><span class="muted small">Sold ${usd(sale, 2)} − items ${usd(c, 2)}${other ? ` − cargo, duty and fees ${usd(other, 2)}` : ''}${has ? ` (₺${num(rate, 2)} per $1)` : ''}</span>`;
  }
  function qrFill(text, D) { const o = D.order, b = D.buyer || {}; return text.replace(/\{name\}/g, first(b.name) || 'there').replace(/\{order\}/g, o.no).replace(/\{total\}/g, o.totals.due || o.totalText).replace(/\{city\}/g, (o.delivery && o.delivery.where) || 'your city'); }
  function qrChips(D) { const R = S.replies; if (!R) return '<span class="muted small">…</span>'; return [...R.mine, ...R.builtin].map(r => { const u = wa((D.buyer || {}).phone, qrFill(r.text, D)); return u ? `<a class="chip-f" href="${esc(u)}" target="_blank" rel="noopener" title="${esc(qrFill(r.text, D))}">${esc(r.title)}</a>` : ''; }).join(''); }
  // how the customer just heard about this update; WhatsApp by hand when the API isn't on
  function toldLine(t, no) {
    if (!t) return '';
    const ch = [t.inbox && 'in their account', t.email && 'by email', t.whatsapp && 'on WhatsApp'].filter(Boolean), first = (t.name || '').split(' ')[0] || 'there';
    const u = !t.whatsapp && wa(t.phone, `Hello ${first}, an update on your Nyasa202 order ${no}: ${t.text}`);
    return `<div class="told enter">${I('check')}<span><b>${esc(first)} was told${ch.length ? ' ' + ch.join(', ').replace(/, ([^,]*)$/, ' and $1') : ''}.</b><small>${esc(t.text)}</small></span>${u ? `<a class="btn sm wa" href="${esc(u)}" target="_blank" rel="noopener">${I('wa')}Send on WhatsApp too</a>` : ''}</div>`;
  }
  function renderOrder(D, C) {
    S.D = D; if (!S.replies) api('GET', 'replies').then(r => { S.replies = r; const q = $('#qrc'); if (q && S.D && q.dataset.no === S.D.order.no) q.innerHTML = qrChips(S.D); }).catch(() => {});
    const o = D.order, b = D.buyer || {}, c = D.customer, nx = NEXT[o.status], open = (D.payments || []).find(p => p.status === 'open' && (!p.expires || p.expires > Date.now()));
    const due = o.totals.due || o.totalText, at = FLOW.findIndex(f => f[0] === o.status);
    const isMob = open && open.link_id === 'paychangu', canMob = S.sum && S.sum.setup && S.sum.setup.paychangu && o.cur === 'MWK';
    const payMsg = open ? (isMob ? `Hello ${first(b.name)}, pay Nyasa202 order ${o.no} (${due}) with Airtel Money or TNM Mpamba here: ${open.url}` : `Hello ${first(b.name)}, here is your secure card payment link for Nyasa202 order ${o.no} (${due}): ${open.url} It works for 48 hours.`) : '';
    const waPay = open ? wa(b.phone, payMsg) : '', waHi = wa(b.phone, `Hello ${first(b.name)}, this is Nyasa202 about your order ${o.no}.`), waCity = wa(b.phone, `Hello ${first(b.name)}, your Nyasa202 order ${o.no} has arrived in ${o.delivery.where}. Would you like to collect it, or shall we deliver it to your door (small fee)?`);
    const tl = [...(o.timeline || []).map(([s, t]) => [t, LBL[s] || s, '']), ...(D.events || []).filter(e => !/^order\.created$|^comment\./.test(e.kind)).map(e => [e.at, e.kind.replace(/[._]/g, ' '), e.actor])].sort((a, z) => z[0] - a[0]);
    $('#dbody').innerHTML = `<div class="dh"><div class="top-l"><span class="no">${esc(o.no)} · ${dt(o.created)}</span><button class="x" data-act="close" aria-label="Close">${I('x')}</button></div>
      <h3>${esc(b.name || 'Customer')} · ${esc(o.totalText)}</h3>
      ${o.status === 'cancelled' ? `<div style="margin-top:12px">${pill('cancelled')}</div>` : `<div class="prog">${FLOW.map(([k, l], i) => `<div class="${i <= at ? 'on' : ''} ${i === at ? 'now' : ''}"><i></i><small>${l}</small></div>`).join('')}</div>`}</div>
    <div class="dsec enter">
      ${toldLine(D.told, o.no)}
      ${claimBar(o.no, C.claim)}
      ${o.status !== 'cancelled' && at < 0 ? `<div>${pill(o.status)}</div>` : ''}
      ${nx ? `<button class="btn go big" data-act="status" data-v="${nx[0]}">${I('check')}${esc(nx[1])}</button>` : ''}
      ${o.status === 'ready' ? `<div class="citycall">${I('phone')}<span><b>Arrived in ${esc(o.delivery.where)}.</b> Call or message ${esc(first(b.name))} to collect it, or to arrange door delivery for a small fee.${waCity ? ` <a href="${esc(waCity)}" target="_blank" rel="noopener">Message on WhatsApp</a>` : ''}</span></div>` : ''}
      ${o.status === 'awaiting_payment' ? `<div class="paycard"><span class="eyebrow" style="color:#8A6100">Waiting for payment</span><b class="big">${esc(due)}</b>${open ? `<span class="muted small">${isMob ? 'Mobile money link (PayChangu). Works for about 40 minutes.' : 'Card link. Works for 48 hours.'}</span><span class="link">${esc(open.url)}</span><div class="line"><button class="btn sm" data-act="copy" data-v="${esc(open.url)}">${I('copy')}Copy link</button>${waPay ? `<a class="btn sm go" href="${esc(waPay)}" target="_blank" rel="noopener">${I('wa')}Send on WhatsApp</a>` : ''}</div>` : '<span class="muted small">No working link yet.</span>'}
        <div class="line"><button class="btn sm ${open ? '' : 'pri'}" data-act="newlink" data-v="card">${I('card')}${open && !isMob ? 'New card link' : 'Card link'}</button>${canMob ? `<button class="btn sm ${open ? '' : 'pri'}" data-act="newlink" data-v="mobile">${I('phone')}${open && isMob ? 'New mobile money link' : 'Mobile money link'}</button>` : ''}</div>
        <div class="fld" style="margin:0"><label for="plink">Or paste a payment link you made elsewhere</label><div class="line"><input id="plink" class="in" type="url" placeholder="https://…" style="flex:1;min-width:200px"><button class="btn sm" data-act="savelink">Save</button></div></div>
        <div class="line"><button class="btn sm" data-act="markpaid">${I('check')}Mark paid by hand</button></div></div>` : ''}
      ${D.parts && D.parts.paidToday && !D.parts.paidRest ? `<div class="paycard"><span class="eyebrow" style="color:#8A6100">Lay-by</span><b class="big">${esc(o.parts.laterText)} left</b><span class="muted small">Due by ${dt(D.parts.due)}</span><div class="line"><button class="btn sm pri" data-act="newlink" data-v="card">${I('link')}Card link for the rest</button>${canMob ? `<button class="btn sm" data-act="newlink" data-v="mobile">${I('phone')}Mobile money link</button>` : ''}<button class="btn sm" data-act="restpaid">Rest paid by hand</button></div></div>` : ''}
      <section class="card"><h2>${I('bag')}Items</h2>${D.items.map(i => { const u = safeUrl(i.source); return `<div class="item">${thumbs([i.id], 1)}<span><b>${esc(i.name)}</b><br><small class="muted">${esc(i.opt || 'One size')} · × ${i.qty}</small></span><b>${esc(i.amtText || '')}</b>${u ? `<span class="src"><a class="btn sm dark" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${I('link')}Buy on ${esc(host(u))}</a><button class="btn sm" data-act="copy" data-v="${esc(u)}">${I('copy')}Copy link</button></span>` : ''}</div>`; }).join('')}
        <div class="kv" style="margin-top:14px"><span>Items</span><b>${esc(o.totals.sub || '')}</b><span>Delivery to city</span><b>${esc(o.totals.del || 'Included')}</b>${o.totals.gift ? `<span>Gift</span><b>−${esc(o.totals.gift)}${o.gift && o.gift.from ? ' from ' + esc(o.gift.from) : ''}</b>` : ''}<span>Total</span><b>${esc(o.totalText)}</b>${o.totals.gift ? `<span>Customer pays</span><b>${esc(o.totals.due || '')}</b>` : ''}${o.parts ? `<span>Lay-by</span><b>${esc(o.parts.todayText)} now${o.parts.paidToday ? ' ✓' : ''}, ${esc(o.parts.laterText)} later${o.parts.paidRest ? ' ✓' : ''}</b>` : ''}
        <span>Dollar value</span><b>${usd(o.usd, 2)}</b>${o.fx && o.cur !== 'USD' ? `<span>Priced at</span><b>${o.cur === 'MWK' ? 'MK ' : o.cur + ' '}${num(o.fx, 2)} per $1${o.fxExact ? '' : ' (approx.)'}</b>` : ''}</div></section>
      ${o.status !== 'awaiting_payment' && o.status !== 'cancelled' ? costCard(D) : ''}
      <section class="card"><h2>${I('msg')}Team notes <span class="tag">${C.comments.length}</span></h2>${thread(C, o.no)}</section>
      <section class="card"><h2>${I('user')}Customer</h2><div class="kv"><span>Name</span><b>${esc(b.name)}</b><span>Phone</span><b>${esc(b.phone || '')} ${waHi ? `<a href="${esc(waHi)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</b>${b.collector ? `<span>Collects</span><b>${esc(b.collector)}</b>` : ''}<span>City</span><b>${esc(o.delivery.where)}</b>${c ? `<span>Email</span><b>${esc(c.email || '')}</b><span>Customer since</span><b>${dt(c.created)}</b>` : `<span>Account</span><b>${D.bag ? 'Gift bag guest' : 'none'}</b>`}</div>${c ? `<button class="btn sm" style="margin-top:12px" data-act="cust" data-v="${esc(c.id)}">${I('user')}Open customer</button>` : ''}
        ${b.phone ? `<div class="qr"><small class="muted">${I('wa')}Quick WhatsApp</small><div class="qrc" id="qrc" data-no="${esc(o.no)}">${qrChips(D)}</div></div>` : ''}</section>
      <section class="card"><h2>${I('card')}Payments</h2>${(D.payments || []).length ? D.payments.map(p => `<div class="item" style="grid-template-columns:1fr auto"><span><b class="mono">${esc(p.currency)} ${esc(p.amount)}</b> <span class="tag">${p.link_id === 'paychangu' ? 'mobile money' : 'card'}</span> ${pill(p.status === 'paid' ? 'ready' : p.status === 'open' ? 'awaiting_payment' : 'collected', p.status)}<br><small class="muted">${esc(String(p.kind).replace('_', ' '))} · made ${dt(p.created)}${p.paid_at ? ' · paid ' + dt(p.paid_at) : ''}</small></span>${safeUrl(p.url) && p.status === 'open' ? `<button class="btn sm" data-act="copy" data-v="${esc(p.url)}">${I('copy')}Copy</button>` : '<span></span>'}</div>`).join('') : '<p class="muted small" style="margin:0">None yet.</p>'}</section>
      <section class="card"><h2>${I('pen')}Corrections</h2><div class="fld"><label for="onote">Private note on the order</label><textarea id="onote" rows="2" maxlength="1000">${esc(D.note)}</textarea></div><div class="line" style="margin:-2px 0 14px"><button class="btn sm" data-act="savenote">Save note</button></div>
        <div class="fld"><label for="ost">Set the status by hand</label><div class="line"><select id="ost" class="in" style="flex:1;min-width:180px">${ST.map(k => `<option value="${k}" ${k === o.status ? 'selected' : ''}>${LBL[k]}</option>`).join('')}</select><button class="btn sm" data-act="setstatus">Save</button></div></div>
        <p class="muted small" style="margin:0">The customer gets an email, a WhatsApp message and a note in their account at each step from Bought onwards.</p></section>
      <section class="card"><h2>${I('clock')}History</h2><div class="tl">${tl.map(([t, w, a]) => `<div><span><b>${esc(w)}</b>${a && a.includes('@') ? ` <small class="muted">· ${esc(nameOf(a))}</small>` : ''}<time>${dt(t)}</time></span></div>`).join('')}</div></section>
    </div>`;
  }
  const claimBar = (ref, cl) => cl ? `<div class="claimbar">${av(cl.email, 'sm')}<span><b>${esc(cl.email === S.me.email ? 'You’re' : nameOf(cl.email) + ' is')}</b> on this ${ago(cl.at)}</span>${cl.email === S.me.email ? `<button class="btn sm" data-act="claim" data-v="${esc(ref)}" data-on="0">Release</button>` : `<button class="btn sm" data-act="claim" data-v="${esc(ref)}" data-on="1">Take over</button>`}</div>`
    : `<div class="claimbar">${I('flag')}<span>Nobody has picked this up yet.</span><button class="btn sm pri" data-act="claim" data-v="${esc(ref)}" data-on="1">I’m on it</button></div>`;
  const hiMention = t => esc(t).replace(/@([\p{L}\d._-]{2,40})/gu, '<span class="men">@$1</span>');
  const thread = (C, ref) => `<div class="thread" id="thread">${C.comments.length ? C.comments.map(cm => `<div class="cm ${cm.author === S.me.email ? 'mine' : ''}">${av(cm.author, 'sm')}<div><div class="by"><b>${esc(nameOf(cm.author))}</b>${ago(cm.at)}</div><div class="bub">${hiMention(cm.body)}</div></div></div>`).join('') : '<p class="muted small" style="margin:0">Only the team sees these. Type @ and a name to ping someone.</p>'}</div>
    <div class="compose"><span id="ment"></span><textarea id="cmt" rows="2" maxlength="1500" placeholder="Write a note for the team. @ to mention"></textarea><div class="line" style="justify-content:flex-end"><button class="btn sm pri" data-act="comment" data-v="${esc(ref)}">${I('send')}Post</button></div></div>`;
  async function postComment(ref) {
    const t = $('#cmt'), v = t.value.trim(); if (!v) return;
    const C = await act(() => api('POST', 'comments/' + encodeURIComponent(ref), { text: v }), 'Posted'); if (!C) return;
    const box = t.closest('.card'); box.querySelector('h2 .tag').textContent = C.comments.length; box.querySelector('#thread').outerHTML = thread(C, ref).split('<div class="compose">')[0]; t.value = '';
    delete S.cache.orders;
  }

  /* ---------- Buy list ---------- */
  const ticks = (() => { try { return JSON.parse(localStorage.getItem('nyteam:ticks') || '{}'); } catch (e) { return {}; } })();
  const saveTicks = () => { try { localStorage.setItem('nyteam:ticks', JSON.stringify(ticks)); } catch (e) {} };
  const bkey = i => i.id + '|' + (i.opt || '') + '|' + i.orders.join(',');
  VIEWS.buy = {
    load: async () => ({ items: (await api('GET', 'buylist')).items }),
    render: ({ items }) => {
      const groups = {}; items.forEach(i => { const g = host(i.source) || 'No supplier link'; (groups[g] = groups[g] || []).push(i); });
      const per = {}; items.forEach(i => i.orders.forEach(n => { (per[n] = per[n] || []).push(bkey(i)); }));
      const ready = Object.entries(per).filter(([, ks]) => ks.every(k => ticks[k])).map(([n]) => n), done = items.filter(i => ticks[bkey(i)]).length;
      return `<div class="ph"><div><span class="eyebrow">Buy list</span><h1>Everything paid, ready to buy</h1><p class="sub">Grouped by where to buy it. Tick as you go, then mark the orders bought in one tap.</p></div>${items.length ? `<span class="tag" style="font-size:13px">${done}/${items.length} ticked</span>` : ''}</div>
        <div class="blist">${items.length ? Object.entries(groups).map(([g, list]) => `<div class="grp">${I('link')}${esc(g)}<span class="tag">${list.reduce((a, i) => a + i.qty, 0)} to buy</span></div><div class="stg">${list.map((i, n) => { const k = bkey(i), u = safeUrl(i.source); return `<label class="buy ${ticks[k] ? 'done' : ''}" style="--i:${n}"><input type="checkbox" data-tick="${esc(k)}" ${ticks[k] ? 'checked' : ''}>${thumbs([i.id], 1)}<span><span class="bn">${esc(i.name)}</span><small>${esc(i.opt || 'One size')} · for ${i.orders.map(esc).join(', ')}</small>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" style="font-size:13px;font-weight:650">Open on ${esc(host(u))} →</a>` : ''}</span><span class="q">×${i.qty}</span></label>`; }).join('')}</div>`).join('') : `<div class="empty">${I('check')}<b>All bought</b><span>Paid orders appear here, grouped by where to buy them.</span></div>`}
        ${ready.length ? `<div class="dock"><button class="btn go big" style="width:auto;box-shadow:var(--lift)" data-act="boughtall" data-v="${ready.join(',')}">${I('check')}Mark ${ready.length} order${ready.length > 1 ? 's' : ''} bought</button></div>` : ''}</div>`;
    }
  };

  /* ---------- Requests ---------- */
  const RQS = { new: 'New', looking: 'Looking', quoted: 'Quoted', accepted: 'Accepted', declined: 'Declined', not_found: 'Not found', done: 'Done' };
  VIEWS.requests = {
    load: async () => ({ requests: (await api('GET', 'requests')).requests }),
    render: ({ requests }) => {
      const wOn = S.sum && S.sum.setup && S.sum.setup.whatsapp;
      return `<div class="ph"><div><span class="eyebrow">Find-it requests</span><h1>Things customers want</h1><p class="sub">Write one delivered price and send. The customer gets it by email, WhatsApp and in their account, and can accept there.</p></div></div>
      <div class="stg">${requests.length ? requests.map((x, i) => {
        const u = safeUrl(x.link), spec = [x.size && 'Size ' + x.size, x.color, x.qty > 1 && x.qty + ' units', x.budget && 'Budget ' + x.budget, x.by_date && 'By ' + x.by_date, x.biz].filter(Boolean).map(esc).join(' · ');
        const photo = /^data:image\/(jpeg|png|webp);base64,/.test(x.photo || '') ? x.photo : '', waq = wa(x.phone, `Hello ${first(x.name)}, your Nyasa202 quote for request ${x.id}: ${x.quote || ''}`);
        return `<section class="card rq" data-rq="${esc(x.id)}" style="--i:${i}"><div class="rqh"><a class="rqp" ${photo ? `href="${esc(photo)}" target="_blank" rel="noopener"` : ''}>${photo ? `<img src="${esc(photo)}" alt="Customer picture">` : I('camera')}</a>
          <div><div class="line"><span class="mono">${esc(x.id)}</span>${pill(x.status, RQS[x.status])}${x.kind === 'bulk' ? '<span class="tag">bulk</span>' : ''}<span class="age">${ago(x.created)}</span></div>
          <p class="ask">${esc(x.descr || '(see the link or picture)')}</p>${spec ? `<div class="spec">${spec}</div>` : ''}${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" style="word-break:break-all;font-size:13px">${esc(u)}</a>` : ''}
          <div class="who-l">${I('user')}<b style="color:var(--ink)">${esc(x.name)}</b> · ${esc(x.phone)}${x.email ? ' · ' + esc(x.email) : ''} ${waq ? `<a href="${esc(waq)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</div></div></div>
          <div class="acts"><div class="fld"><label>Quote: one delivered price, exactly what the customer sees</label><textarea rows="2" maxlength="600" data-rqq placeholder="MK 85,000 delivered to Lilongwe. Flies Friday.">${esc(x.quote || '')}</textarea></div>
          <div class="line"><select data-rqs class="in" style="width:auto">${Object.entries(RQS).map(([k, n]) => `<option value="${k}" ${k === x.status ? 'selected' : ''}>${n}</option>`).join('')}</select><button class="btn sm pri" data-act="rqsave" data-v="${esc(x.id)}" data-wa="${wOn ? '' : esc(x.phone)}" data-name="${esc(first(x.name))}">${I('send')}Save and send</button><button class="btn sm ghost" data-act="rqnotes" data-v="${esc(x.id)}">${I('msg')}Team notes</button></div></div></section>`; }).join('') : `<div class="empty">${I('sparkle')}<b>No requests yet</b><span>When a customer asks you to find something, it lands here.</span></div>`}</div>`;
    }
  };

  /* ---------- Customers ---------- */
  VIEWS.customers = {
    load: async () => ({ customers: (await api('GET', 'customers')).customers }),
    render: ({ customers }) => {
      const q = (S.cq || '').toLowerCase(), list = customers.filter(c => !q || [c.name, c.email, c.phone].join(' ').toLowerCase().includes(q));
      const subs = customers.filter(c => c.mail || c.wa).length;
      return `<div class="ph"><div><span class="eyebrow">Customers</span><h1>People with an account</h1><p class="sub">${customers.length} members · ${subs} want store updates. Gift-bag guests aren’t listed.</p></div>${S.me && ['owner', 'manager'].includes(S.me.role) ? `<a class="btn sm" href="/api/team/export/customers.csv" download>${I('download')}Download sheet</a>` : ''}</div>
      <div class="bar-t"><label class="search">${I('search')}<input type="search" placeholder="Name, email or phone" value="${esc(S.cq || '')}" data-in="cq"></label></div>
      ${list.length ? `<div class="tw"><table class="t"><thead><tr><th>Customer</th><th>Phone</th><th>Orders</th><th>Spent</th><th>Updates</th><th>Joined</th></tr></thead><tbody>${list.map(c => `<tr class="click" data-act="cust" data-v="${esc(c.id)}"><td data-l=""><span class="who">${custAv(c)}<span><b>${esc(c.name || '—')}</b><small>${esc(c.email || '')}</small></span></span></td><td data-l="Phone">${esc(c.phone || '')}</td><td data-l="Orders">${c.orders}</td><td data-l="Spent">${c.spent ? usd(c.spent) : '—'}</td><td data-l="Updates">${c.mail ? '<span class="tag">email</span> ' : ''}${c.wa ? '<span class="tag">WhatsApp</span>' : ''}${!c.mail && !c.wa ? '<span class="muted">—</span>' : ''}</td><td data-l="Joined">${dt(c.created)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${I('user')}<b>${customers.length ? 'No match' : 'No customers yet'}</b><span>People who sign in appear here.</span></div>`}`;
    }
  };
  async function openCustomer(id) {
    S.open = id; openDrawer(dskel('Customer'), 'customer');
    try {
      const D = await api('GET', 'customers/' + encodeURIComponent(id)); if (S.open !== id) return; const c = D.customer, p = D.prefs, img = safeImg(p.photo);
      $('#dbody').innerHTML = `<div class="dh"><div class="top-l"><span class="no">Customer · since ${dt(c.created)}</span><button class="x" data-act="close" aria-label="Close">${I('x')}</button></div>
        <div class="line" style="margin-top:12px;gap:14px">${img ? `<span class="av lg"><img src="${img}" alt=""></span>` : custAv(c, 'lg')}<span><h3 style="margin:0">${esc(c.name || 'No name yet')}</h3><span style="color:rgba(255,255,255,.7);font-size:14px">${esc(c.email || '')}</span></span></div></div>
        <div class="dsec enter">${claimBar(c.id, D.claim)}
          <div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:0"><div class="kpi"><small>Orders</small><b>${D.orders.length}</b></div><div class="kpi"><small>Spent</small><b>${usd(D.spentUsd)}</b></div><div class="kpi"><small>Saved items</small><b>${p.saved}</b></div></div>
          <section class="card"><h2>${I('user')}Contact</h2><div class="kv"><span>Phone</span><b>${esc(c.phone || '—')} ${wa(c.phone, 'Hello ' + first(c.name) + ', this is Nyasa202.') ? `<a href="${esc(wa(c.phone, 'Hello ' + first(c.name) + ', this is Nyasa202.'))}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</b><span>Region</span><b>${c.region === 'ZW' ? 'Zimbabwe' : 'Malawi'}</b><span>Last seen</span><b>${c.last_seen ? ago(c.last_seen) : '—'}</b><span>Store updates</span><b>${[p.mail && 'Email', p.wa && 'WhatsApp'].filter(Boolean).join(' and ') || 'No'}${p.optAt && (p.mail || p.wa) ? ` <small class="muted">since ${dt(p.optAt)}</small>` : ''}</b><span>Interested in</span><b>${p.interests.length ? p.interests.map(i => `<span class="tag">${esc(i)}</span>`).join(' ') : '—'}</b></div></section>
          <section class="card"><h2>${I('box')}Orders</h2>${D.orders.length ? `<div class="list">${D.orders.map(orow).join('')}</div>` : '<p class="muted small" style="margin:0">No orders yet.</p>'}</section>
          ${D.requests.length ? `<section class="card"><h2>${I('sparkle')}Requests</h2>${D.requests.map(r => `<div class="item" style="grid-template-columns:1fr auto"><span><span class="mono">${esc(r.id)}</span> ${pill(r.status, RQS[r.status])}<br><small class="muted">${esc((r.descr || '').slice(0, 90))}</small></span><span class="age">${ago(r.created)}</span></div>`).join('')}</section>` : ''}
          <section class="card"><h2>${I('msg')}Team notes <span class="tag">${D.comments.length}</span></h2>${thread(D, c.id)}</section></div>`;
    } catch (e) { if (e.code !== 'expired') toast('Couldn’t load the customer', true); }
  }

  /* ---------- Insights ---------- */
  VIEWS.insights = {
    sk: 'cards',
    load: async () => api('GET', 'insights?days=' + (S.days || 30)),
    render: d => {
      const max = Math.max(1, ...d.daily.map(x => x.usd)), W = 720, H = 200, bw = W / d.daily.length, topMax = Math.max(1, ...d.top.map(t => t.qty)), cityMax = Math.max(1, ...d.cities.map(c => c[1]));
      const ticksY = [0, .5, 1].map(f => Math.round(max * f));
      const bars = d.daily.map((x, i) => { const h = x.usd / max * (H - 24); return `<rect class="b" style="--i:${i}" data-i="${i}" x="${(i * bw + 1).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${Math.max(1, bw - 2).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="${Math.min(4, bw / 3).toFixed(1)}"/>`; }).join('');
      const hits = d.daily.map((x, i) => `<rect class="hit" data-i="${i}" x="${(i * bw).toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="${H}"/>`).join('');
      S.chart = d.daily;
      return `<div class="ph"><div><span class="eyebrow">Insights</span><h1>How the shop is doing</h1><p class="sub">Paid orders only. Dollar values are what each order is worth at its own rate, so kwacha and card sales add up together.</p>${S.me && ['owner', 'manager'].includes(S.me.role) ? `<a class="btn sm" style="margin-top:12px" href="/api/team/export/orders.csv?days=${d.days}" download>${I('download')}Orders sheet · ${d.days} days</a>` : ''}</div>
        <div class="seg">${[7, 30, 90].map(n => `<button data-act="days" data-v="${n}" aria-pressed="${(S.days || 30) === n}">${n} days</button>`).join('')}</div></div>
      <div class="kpis stg"><div class="kpi" style="--i:0"><small>Paid orders</small><b>${d.orders}</b>${deltaTag(d.orders, d.ordersPrev)}</div><div class="kpi" style="--i:1"><small>Dollars in</small><b>${usd(d.usd)}</b>${deltaTag(d.usd, d.usdPrev)}</div><div class="kpi" style="--i:2"><small>Average order</small><b>${usd(d.aov, 2)}</b><span class="delta">per paid order</span></div><div class="kpi" style="--i:3"><small>Orders that got paid</small><b>${Math.round(d.paidRate * 100)}%</b><span class="delta">${d.cancelled} cancelled unpaid</span></div></div>
      ${d.profit ? `<section class="card profitc" style="margin-bottom:18px"><h2>${I('wallet')}Profit <span class="tag">orders with a cost</span></h2>${d.profit.n ? `<div class="kpis" style="grid-template-columns:repeat(4,minmax(0,1fr));margin:0"><div class="kpi"><small>Profit</small><b class="${d.profit.profit < 0 ? 'neg' : ''}">${usd(d.profit.profit)}</b>${deltaTag(d.profit.profit, d.profitPrev && d.profitPrev.profit)}</div><div class="kpi"><small>Margin</small><b>${Math.round((d.profit.margin || 0) * 100)}%</b><span class="delta">of what customers paid</span></div><div class="kpi"><small>Sales counted</small><b>${usd(d.profit.sales)}</b><span class="delta">${d.profit.n} of ${d.profit.of} orders</span></div><div class="kpi"><small>Paid to suppliers</small><b>${usd(d.profit.cost)}</b><span class="delta">at the lira rate of the day</span></div></div>` : `<p class="muted small" style="margin:0">Open a bought order and type what you paid (₺). Profit and margin show here from then on.</p>`}${d.noCost && d.profit.n ? `<p class="muted small" style="margin:10px 0 0">${d.noCost} paid order${d.noCost === 1 ? '' : 's'} in this period ${d.noCost === 1 ? 'has' : 'have'} no cost yet, so ${d.noCost === 1 ? 'it isn’t' : 'they aren’t'} counted.</p>` : ''}</section>` : ''}
      <section class="card" style="margin-bottom:18px"><h2>${I('chart')}Dollars in per day</h2><div class="chart" id="chart"><svg viewBox="-34 -6 ${W + 40} ${H + 26}" role="img" aria-label="Dollars collected per day for the last ${d.days} days">
        ${ticksY.map(v => `<line class="gl-l" x1="0" x2="${W}" y1="${(H - v / max * (H - 24)).toFixed(1)}" y2="${(H - v / max * (H - 24)).toFixed(1)}"/><text class="ax" x="-6" y="${(H - v / max * (H - 24) + 4).toFixed(1)}" text-anchor="end">${v ? '$' + num(v) : '0'}</text>`).join('')}
        ${bars}${hits}<text class="ax" x="0" y="${H + 18}">${esc(d.daily[0].d.slice(5))}</text><text class="ax" x="${W}" y="${H + 18}" text-anchor="end">${esc(d.daily[d.daily.length - 1].d.slice(5))}</text></svg></div>
        <details style="margin-top:10px"><summary class="muted small" style="cursor:pointer">Show as a table</summary><div class="tw" style="margin-top:10px;max-height:260px;overflow:auto"><table class="t"><thead><tr><th>Day</th><th>Orders</th><th>Dollars</th></tr></thead><tbody>${d.daily.filter(x => x.n).map(x => `<tr><td data-l="Day">${esc(x.d)}</td><td data-l="Orders">${x.n}</td><td data-l="Dollars">${usd(x.usd, 2)}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">No paid orders yet.</td></tr>'}</tbody></table></div></details></section>
      <div class="cols even"><section class="card"><h2>${I('star')}Best sellers</h2>${d.top.length ? d.top.map(t => `<div class="hbar"><span class="line" style="gap:10px;min-width:0">${thumbs([t.id], 1)}<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.name)}</span></span><b>${t.qty} sold</b><span class="tr"><i style="width:${Math.round(t.qty / topMax * 100)}%"></i></span></div>`).join('') : '<p class="muted small">Nothing sold in this period.</p>'}</section>
        <div class="stack"><section class="card"><h2>${I('pin')}Cities</h2>${d.cities.length ? d.cities.map(([c, n]) => `<div class="hbar"><span>${esc(c)}</span><b>${n}</b><span class="tr"><i style="width:${Math.round(n / cityMax * 100)}%"></i></span></div>`).join('') : '<p class="muted small">No deliveries yet.</p>'}</section>
          <section class="card"><h2>${I('sparkle')}Find-it requests</h2><div class="funnel"><div><small>Asked</small><b>${d.requests.total}</b></div><div><small>Quoted</small><b>${d.requests.quoted}</b></div><div><small>Accepted</small><b>${d.requests.accepted}</b></div></div></section>
          <section class="card"><h2>${I('mega')}Audience</h2><div class="kv"><span>New members</span><b>${d.newCustomers}</b><span>Came back to buy again</span><b>${d.repeatCustomers}</b><span>Want email updates</span><b>${d.subscribers.mail}</b><span>Want WhatsApp updates</span><b>${d.subscribers.wa}</b></div>${d.currencies.length ? `<div class="kv" style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line-2)">${d.currencies.map(c => `<span>Paid in ${esc(c.cur)}</span><b>${esc(c.totalText)} · ${c.n} order${c.n === 1 ? '' : 's'}</b>`).join('')}</div>` : ''}</section></div></div>`;
    },
    after: () => wireChart()
  };
  function wireChart() {
    const ch = $('#chart'); if (!ch) return; const tip = $('#tip');
    ch.addEventListener('pointermove', e => { const r = e.target.closest('rect.hit'); ch.querySelectorAll('rect.b.on').forEach(x => x.classList.remove('on')); if (!r) { ch.classList.remove('hov'); tip.hidden = true; return; } const i = +r.dataset.i, d = S.chart[i]; ch.classList.add('hov'); ch.querySelector(`rect.b[data-i="${i}"]`).classList.add('on'); tip.hidden = false; tip.innerHTML = `<b>${usd(d.usd, 2)}</b>${new Date(d.d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} · ${d.n} order${d.n === 1 ? '' : 's'}`; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; });
    ch.addEventListener('pointerleave', () => { ch.classList.remove('hov'); tip.hidden = true; ch.querySelectorAll('rect.b.on').forEach(x => x.classList.remove('on')); });
  }

  /* ---------- Rates ---------- */
  const EX = () => [...PHOTOS].filter(id => id.startsWith('tr-')).slice(0, 40);
  const KIND = { bank: 'Bank', official: 'Central bank', market: 'Open market', yours: 'Your quote' };
  const tl = (v, d = 2) => '₺' + Number(v || 0).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: Math.max(d, 4) });
  function liraSpark(h, now) {
    const pts = [...h.filter(e => e.k === 'TRY').map(e => ({ at: e.at, v: e.to, by: e.by })), { at: Date.now(), v: now, by: 'now' }].slice(-24);
    if (pts.length < 3) return '';
    const W = 320, H = 64, lo = Math.min(...pts.map(p => p.v)), hi = Math.max(...pts.map(p => p.v)), sp = hi - lo || 1, x = i => 6 + i * (W - 12) / (pts.length - 1), y = v => H - 8 - (v - lo) / sp * (H - 16);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ');
    return `<figure class="spark" aria-label="Lira per dollar, last ${pts.length} changes"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}"/>${pts.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="${i === pts.length - 1 ? 4 : 2.5}"><title>${tl(p.v)} · ${p.by === 'now' ? 'now' : new Date(p.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</title></circle>`).join('')}</svg><figcaption><span>${tl(lo)}</span><span>${tl(hi)}</span></figcaption></figure>`;
  }
  function liraCard(fx, can) {
    const t = fx.rates.TRY, L = fx.lira || {}, last = L.last || {}, best = last.best, auto = !!L.on;
    const by = fx.by && /^auto/.test(fx.by) ? 'automatically' : `by <b>${esc(nameOf(fx.by))}</b>`;
    const line = auto ? (best ? `Following the best buyer: <b>${esc(best.name)} ${tl(best.buy)}</b>${L.margin ? `, minus your ${num(L.margin, 2)}% margin` : ''}. Checked ${ago(last.at)}; checks again every hour.` : 'Auto is on. Waiting for the first check.')
      : t.set ? `Set ${by} ${ago(fx.at)}. It stays here until someone changes it or switches Auto on.` : `Using the catalog rate (${tl(t.base)}). Switch Auto on, or type today’s rate.`;
    const held = auto && last.result === 'held' && last.target ? `<div class="note warn" style="margin:0 0 14px">${I('alert')}<span><b>Rates jumped ${((last.target - t.now) / t.now * 100).toFixed(1)}% to ${tl(last.target)}</b> (best: ${esc(best ? best.name : '')}). Big jumps wait for a person.${can ? ` <button class="btn sm pri" data-act="lapply" style="margin-left:6px">Apply ${tl(last.target)}</button>` : ''}</span></div>` : '';
    const miss = last.errors && last.errors.length ? `<p class="muted small" style="margin:8px 0 0">${I('info')} Couldn’t reach ${esc(last.errors.map(e => e.split(':')[0]).join(', '))} on the last check.</p>` : '';
    const ctl = !can ? `<div class="note">${I('lock')}<span>Only the owner or a manager can change rates.</span></div>`
      : auto ? `<div class="lmar"><label for="lmargin">Safety margin under the best rate</label><div class="line"><span class="fxin sm"><input id="lmargin" inputmode="decimal" value="${esc(L.margin || 0)}"><span>%</span></span><button class="btn sm" data-act="lmargin">Save</button><button class="btn sm ghost" data-act="lcheck">${I('refresh')}Check now</button></div><small class="muted">0 uses the best rate as it is. 0.5 keeps half a percent back in case the rate moves before you change the money.</small></div>`
      : `<div class="fxin"><span>$1 =</span><input id="fxtry" inputmode="decimal" value="${esc(Math.round(t.now * 10000) / 10000)}" aria-label="Lira per dollar"><span>₺</span></div>
        <div class="line" style="margin-top:12px"><button class="btn pri" data-act="lsave">${I('check')}Save and update the shop</button>${t.set ? '<button class="btn ghost sm" data-act="lreset">Back to catalog rate</button>' : ''}${best ? `<button class="btn ghost sm" data-act="luse" data-v="${best.buy}">Use best: ${tl(best.buy)}</button>` : ''}</div>`;
    return `<section class="card lira"><h2>${I('swap')}Lira you get for $1<span class="seg" role="group" aria-label="How the lira rate is set" style="margin-left:auto">${[['auto', 'Auto · best rate'], ['hand', 'By hand']].map(([k, l]) => `<button data-act="lmode" data-v="${k}" aria-pressed="${(k === 'auto') === auto}" ${can ? '' : 'disabled'}>${l}</button>`).join('')}</span></h2>
      <div class="lbig"><b>${tl(t.now)}</b><span>per $1</span>${auto ? '<span class="tag on">Auto</span>' : t.set ? '<span class="tag">Fixed</span>' : '<span class="tag">Catalog</span>'}</div>
      <p class="muted small" style="margin:6px 0 14px">${line}</p>${held}${ctl}${miss}
      ${liraSpark(fx.hist || [], t.now)}
      <div class="note good" style="margin-top:14px">${I('shield')}<span>Turkey items are priced from their lira cost at this rate, in Malawi and Zimbabwe, and card payments in lira use it too. ₺1,000 of stock is <b>$${num(1000 / t.now, 2)}</b> right now. India, South Africa and kwacha keep their own rates.</span></div></section>`;
  }
  function liraSources(fx, can) {
    const L = fx.lira || {}, last = L.last || {}, qs = last.quotes || [], best = last.best;
    const lo = Math.min(...qs.map(q => q.buy)), hi = Math.max(...qs.map(q => q.buy)), w = v => qs.length > 1 && hi > lo ? 18 + (v - lo) / (hi - lo) * 82 : 100;
    const rows = qs.map((q, i) => { const isBest = best && q.id === best.id, own = q.kind === 'yours', tg = !own && can;
      const st = isBest ? '<span class="pill best">Best</span>' : q.use === false ? '<span class="muted small">Not counted</span>' : q.odd ? '<span class="muted small" title="More than 8% away from the middle of all quotes">Ignored · far off</span>' : '';
      return `<div class="srow${isBest ? ' best' : ''}${q.use === false ? ' off' : ''}${q.odd ? ' odd' : ''}" style="--i:${i}"><span class="sn"><b>${esc(q.name)}</b><small>${KIND[q.kind] || ''}${q.at ? ' · ' + ago(q.at) : ''}${own && q.by ? ' · ' + esc(nameOf(q.by)) : ''}</small></span><span class="sb"><b>${tl(q.buy)}</b><i style="width:${w(q.buy).toFixed(0)}%"></i></span><span class="ss">${st}</span>
        ${tg ? `<button class="tgl" role="switch" aria-checked="${q.use !== false}" aria-label="Count ${esc(q.name)}" data-act="lsrc" data-v="${esc(q.id)}"><i></i></button>` : own && can ? `<button class="btn sm ghost ic" data-act="lqdel" data-v="${esc(q.name)}" aria-label="Remove ${esc(q.name)}">${I('x')}</button>` : '<span></span>'}</div>`; });
    const add = can ? `<div class="lqadd"><input class="in" id="lqn" placeholder="Where (e.g. SFX)" maxlength="30" value="SFX"><input class="in" id="lqb" inputmode="decimal" placeholder="₺ for $1"><button class="btn sm" data-act="lquote">${I('plus')}Add quote</button></div><p class="muted small" style="margin:6px 0 0">Your quotes count for 26 hours, so add today’s SFX rate when you check it.</p>` : '';
    const banks = L.bankKey ? `<p class="muted small" style="margin:12px 0 0">Bank boards via AllRatesToday, checked every 3 hours${L.bankCalls ? ` · ${L.bankCalls.n} call${L.bankCalls.n === 1 ? '' : 's'} this month` : ''}.</p>`
      : `<div class="note" style="margin-top:12px">${I('info')}<span>Add <span class="mono">ALLRATES_API_KEY</span> in Cloudflare (free key at allratestoday.com) to compare Ziraat, İş Bankası, Akbank, Yapı Kredi and the other banks too. Until then: central bank, open market and your own quotes.</span></div>`;
    return `<section class="card"><h2 class="srch">${I('trend')}Who pays the most for $1 <span class="tag">USD buying rate</span>${can ? `<button class="hlink btn ghost sm" data-act="lcheck" aria-label="Check now">${I('refresh')}<span class="tx">Check now</span></button>` : ''}</h2>
      ${qs.length ? `<div class="srcs stg">${rows.slice(0, 7).join('')}</div>${rows.length > 7 ? `<details class="srcmore"><summary>${I('right')}Show ${rows.length - 7} more</summary><div class="srcs">${rows.slice(7).join('')}</div></details>` : ''}` : `<div class="empty" style="padding:22px">${I('globe')}<b>No rates checked yet</b><span>Tap Check now to compare the central bank, the open market${L.bankKey ? ', the banks' : ''} and your quotes.</span></div>`}${add}${banks}</section>`;
  }
  VIEWS.rates = {
    sk: 'cards',
    load: async () => { const [fx, act] = await Promise.all([api('GET', 'fx'), api('GET', 'activity?kind=fx.set').catch(() => ({ events: [] }))]); S.fx = fx; return { fx, hist: act.events }; },
    render: ({ fx, hist }) => {
      const m = fx.rates.MWK, can = S.me && ['owner', 'manager'].includes(S.me.role), ex = [5, 12, 25, 60];
      const H = (fx.hist || []).slice().reverse(), CN = { MWK: 'Kwacha', TRY: 'Lira', GBP: 'Pound', EUR: 'Euro', ZAR: 'Rand' };
      const changes = H.length ? H.slice(0, 14).map(e => { const bot = /^auto/.test(e.by || ''); return `<div class="ev" style="grid-template-columns:auto 1fr">${bot ? `<span class="av sm botav">${I('refresh')}</span>` : av(e.by, 'sm')}<span><b>${bot ? 'Auto' : esc(nameOf(e.by))}</b> ${esc(CN[e.k] || e.k)} ${e.from ? num(e.from, 2) : '—'} → <b>${num(e.to, 2)}</b>${bot ? ` <span class="muted">· ${esc(String(e.by).replace(/^auto · /, ''))}</span>` : ''}<small>${dt(e.at)}</small></span></div>`; }).join('')
        : hist.length ? hist.map(e => `<div class="ev" style="grid-template-columns:auto 1fr">${av(e.actor, 'sm')}<span><b>${esc(nameOf(e.actor))}</b> ${((e.data && e.data.changes) || []).map(([k, a, b]) => `${esc(CN[k] || k)} ${a ? num(a, 2) : '—'} → <b>${b ? num(b, 2) : 'catalog'}</b>`).join(', ')}<small>${dt(e.at)}</small></span></div>`).join('') : '<p class="muted small" style="margin:0">No changes yet.</p>';
      return `<div class="ph"><div><span class="eyebrow">Rates</span><h1>Exchange rates</h1><p class="sub">Lira decides what Turkey items cost in dollars and what cards pay. Kwacha decides kwacha prices, delivery and mobile money. Customers never see either rate.</p></div></div>
      <div class="fxhero">${liraCard(fx, can)}${liraSources(fx, can)}</div>
      <h3 class="grp" style="margin-top:26px">${I('wallet')}Kwacha</h3>
      <div class="fxhero"><section class="card"><h2>${I('swap')}Kwacha for $1</h2>
        <div class="fxin"><span>$1 =</span><input id="fxmwk" inputmode="decimal" value="${esc(Math.round(m.now * 100) / 100)}" ${can ? '' : 'readonly'} aria-label="Kwacha per dollar"><span>MK</span></div>
        <p class="muted small" style="margin:10px 0 14px">${m.set ? 'Set by the team.' : 'Using the catalog rate. Set today’s rate to take control.'} Catalog rate: MK ${num(m.base)}.</p>
        ${can ? `<div class="line"><button class="btn pri" data-act="fxsave">${I('check')}Save and update the shop</button>${m.set ? '<button class="btn ghost sm" data-act="fxreset">Back to catalog rate</button>' : ''}</div>` : ''}
        <div class="note good" style="margin-top:14px">${I('shield')}<span>Orders already placed keep the price they were placed at. Someone checking out while a rate changes sees the new total before paying.</span></div></section>
      <section class="card"><h2>${I('eye')}What shoppers will see</h2><div class="fxex" id="fxex">${ex.map(v => `<div class="fxr"><span class="tag">$${v} item</span><span></span><span><s data-was="${v}" style="visibility:hidden">MK ${num(Math.ceil(v * m.now / 100) * 100)}</s><b data-v="${v}">MK ${num(Math.ceil(v * m.now / 100) * 100)}</b></span></div>`).join('')}</div>
        <p class="muted small" style="margin:12px 0 0">Prices round up to the next MK 100, like in the shop.</p></section></div>
      <div class="cols" style="margin-top:18px"><section class="card"><h2>${I('clock')}Changes</h2>${changes}</section>
        <section class="card"><h2>${I('globe')}Other currencies <span class="tag">per $1</span></h2>${['GBP', 'EUR', 'ZAR'].map(k => { const r = fx.rates[k]; return `<div class="fld"><label>${k === 'GBP' ? 'British pound' : k === 'EUR' ? 'Euro' : 'South African rand'} ${r.set ? '<span class="tag">set</span>' : ''}</label><div class="line"><input class="in" style="flex:1" inputmode="decimal" data-fx="${k}" value="${esc(Math.round(r.now * 10000) / 10000)}" ${can ? '' : 'readonly'}>${can && r.set ? `<button class="btn sm ghost" data-act="fxone" data-v="${k}" data-reset="1">Reset</button>` : ''}</div></div>`; }).join('')}
          ${can ? `<button class="btn sm" data-act="fxother">Save other rates</button>` : ''}</section></div>`;
    }
  };
  async function liraPost(body, okMsg, path = 'fx/lira') {
    try {
      const r = await api('POST', path, body || {}); S.fx = r; delete S.cache.today; S.sum = null;
      const c = r.check, msg = !c ? okMsg : c.result === 'applied' ? `Lira now ${tl(c.to)} for $1 (best: ${c.best.name}). Prices updated` : c.result === 'held' ? 'Big jump. Check it, then tap Apply' : c.result === 'no_quotes' ? 'No source answered. Try again in a minute' : okMsg || (c.result === 'off' ? 'Checked. Auto is off, so nothing changed' : 'Checked. Already at the best rate');
      if (msg) toast(msg, !!c && ['held', 'no_quotes'].includes(c.result));
      if (S.tab === 'rates') { const d = { ...(S.cache.rates || {}), fx: r, hist: (S.cache.rates && S.cache.rates.hist) || [] }; S.cache.rates = d; paint(VIEWS.rates.render(d), false); }
      return r;
    } catch (e) { toast(ERRS[e.code] || ('Couldn’t save: ' + (e.detail || e.code)), true); }
  }
  function fxPreview() { const v = +String(($('#fxmwk') || {}).value || '').replace(/[^\d.]/g, ''); if (!(v > 0)) return; document.querySelectorAll('#fxex b[data-v]').forEach(b => { b.textContent = 'MK ' + num(Math.ceil(+b.dataset.v * v / 100) * 100); const s = b.previousElementSibling; s.style.visibility = s.textContent === b.textContent ? 'hidden' : 'visible'; }); }
  async function fxSave(rates, el, confirm) {
    try { const r = await api('POST', 'fx', { rates, confirm }); S.fx = r; toast(r.autoOff ? 'Saved. Auto is off now, so your rate stays until you change it' : r.changed && r.changed.length ? 'Saved. The shop shows the new prices now' : 'No change'); delete S.cache.today; refresh(); }
    catch (e) { if (e.code === 'big_change' && !confirm) { el.dataset.sure = 1; el.innerHTML = 'That’s a big jump. Tap again to save'; setTimeout(() => { if (el.isConnected) { el.innerHTML = `${I('check')}Save and update the shop`; delete el.dataset.sure; } }, 4000); return; } toast(ERRS[e.code] || 'Couldn’t save: ' + (e.detail || e.code), true); }
  }

  /* ---------- Products: keep, swap, bring in ---------- */
  const VD = { star: ['star', 'Star', 'good'], rising: ['trend', 'Rising', 'good'], price: ['tag', 'Check price', 'warn'], bagged: ['bag', 'Bagged, not bought', 'warn'], swap: ['refresh', 'Swap out', 'bad'], keep: ['check', 'Keep', ''], learning: ['clock', 'Learning', 'dim'], hidden: ['eye', 'Hidden', 'dim'] };
  const CATN = c => ({ women: 'Women', men: 'Men', kids: 'Kids', shoes: 'Shoes & bags', home: 'Home', beauty: 'Beauty', acc: 'Accessories', modest: 'Modest', sport: 'Sport' }[c] || (c ? c[0].toUpperCase() + c.slice(1) : 'Other'));
  const pc = (v, d = 0) => v == null ? '—' : (v * 100).toFixed(d) + '%';
  const trendTag = (a, b) => { if (!a && !b) return '<span class="muted">—</span>'; if (!b) return '<span class="delta up">new</span>'; const p = Math.round((a - b) / b * 100); return `<span class="delta ${p > 0 ? 'up' : p < 0 ? 'down' : ''}">${p > 0 ? '+' : ''}${p}%</span>`; };
  const PN = () => matchMedia('(max-width: 820px)').matches ? 15 : 40;
  S.pick = false; S.picked = new Set();
  S.pv = { f: 'all', sort: 'score', q: '', n: PN(), sel: new Set() };
  function prodRows(d) {
    const v = S.pv, q = v.q.trim().toLowerCase();
    let rows = d.rows.filter(r => r.open || r.hidden);
    if (v.f !== 'all') rows = rows.filter(r => r.verdict === v.f);
    if (q) rows = rows.filter(r => (r.n + ' ' + r.id + ' ' + r.cat).toLowerCase().includes(q));
    const k = { score: (a, b) => b.score - a.score, views: (a, b) => b.views - a.views, adds: (a, b) => b.adds - a.adds, units: (a, b) => b.units - a.units || b.usd - a.usd, least: (a, b) => (b.enough - a.enough) || a.score - b.score, seen: (a, b) => b.imp - a.imp }[v.sort];
    return rows.sort(k);
  }
  function prodTable(d) {
    const v = S.pv, can = S.me && ['owner', 'manager'].includes(S.me.role), rows = prodRows(d), shown = rows.slice(0, v.n);
    const body = shown.map((r, i) => { const [ic, lb, tone] = VD[r.verdict]; return `<tr class="${r.hidden ? 'hid' : ''}" style="--i:${Math.min(i, 14)}">
      ${can ? `<td data-l=""><input type="checkbox" class="psel" data-v="${esc(r.id)}" ${v.sel.has(r.id) ? 'checked' : ''} aria-label="Select ${esc(r.n)}"></td>` : ''}
      <td data-l="Item"><span class="pitem">${thumbs([r.id], 1)}<span><b>${esc(r.n)}</b><small>${esc(CATN(r.cat))} · ${esc(r.hub)}${r.regions && r.regions.length === 1 ? ' · ' + esc(r.regions[0]) + ' only' : ''}</small></span></span></td>
      <td data-l="Seen" class="num">${num(r.imp)}</td><td data-l="Opened" class="num">${num(r.views)}<small>${pc(r.ctr)}</small></td><td data-l="Saved" class="num">${num(r.saves + r.tries)}</td>
      <td data-l="Bagged" class="num">${num(r.adds)}<small>${pc(r.atc)}</small></td><td data-l="Sold" class="num">${r.units ? `<b>${r.units}</b><small>${usd(r.usd)}</small>` : '<span class="muted">0</span>'}</td>
      <td data-l="Trend">${trendTag(r.views, r.prevViews)}</td>
      <td data-l="Verdict"><span class="vd ${tone}" title="${esc(r.why || d.verdicts[r.verdict])}">${I(ic)}${lb}</span>${r.why ? `<small class="muted" style="display:block;margin-top:3px;max-width:26ch">${esc(r.why)}</small>` : ''}</td>
      <td data-l="">${can ? `<button class="btn sm ghost" data-act="phide" data-v="${esc(r.id)}" data-hide="${r.hidden ? 0 : 1}">${r.hidden ? 'Show' : 'Hide'}</button>` : ''}<a class="btn sm ghost ic" href="/#p-${encodeURIComponent(r.id)}" target="_blank" rel="noopener" aria-label="Open in the shop">${I('eye')}</a></td></tr>`; }).join('');
    return `<div class="tw"><table class="t ptable"><thead><tr>${can ? '<th></th>' : ''}<th>Item</th><th class="num">Seen</th><th class="num">Opened</th><th class="num">Saved</th><th class="num">Bagged</th><th class="num">Sold</th><th>Trend</th><th>Verdict</th><th></th></tr></thead><tbody class="stg">${body || `<tr><td colspan="10"><div class="empty" style="border:0">${I('search')}<b>Nothing here</b><span>Try another filter.</span></div></td></tr>`}</tbody></table></div>
      ${rows.length > shown.length ? `<div class="line" style="justify-content:center;margin-top:12px"><button class="btn sm" data-act="pmore">Show ${Math.min(PN(), rows.length - shown.length)} more of ${rows.length - shown.length}</button></div>` : ''}`;
  }
  function selBar() { const n = S.pv.sel.size; const b = $('#psel'); if (!b) return; b.hidden = !n; b.querySelector('b').textContent = `${n} selected`; }
  VIEWS.products = {
    sk: 'cards',
    load: async () => api('GET', `products?days=${S.pdays || 30}&reg=${S.preg || ''}`),
    render: d => {
      const can = S.me && ['owner', 'manager'].includes(S.me.role), t = d.totals, cnt = {}; d.rows.filter(r => r.open || r.hidden).forEach(r => { cnt[r.verdict] = (cnt[r.verdict] || 0) + 1; });
      const capP = d.cap ? Math.min(1, d.live / d.cap) : 0, byId = Object.fromEntries(d.rows.map(r => [r.id, r]));
      const rot = d.swapOrder.slice(0, Math.max(d.over, 6)).map(id => byId[id]).filter(Boolean);
      const catMax = Math.max(0.01, ...d.cats.map(c => Math.max(c.demand, c.range)));
      const zero = d.searches.filter(x => x.zero).slice(0, 12), top = d.searches.slice(0, 12), qMax = Math.max(1, ...d.searches.map(x => x.n));
      const nodata = !t.imp && !t.views && !t.units;
      return `<div class="ph"><div><span class="eyebrow">Products</span><h1>Keep, swap, bring in</h1><p class="sub">From anonymous shopper signals: seen in a list, opened, saved or tried on, bagged and bought. Hiding an item takes it out of the shop at once, no rebuild.</p></div>
        <div class="line"><div class="seg">${[['', 'All'], ['MW', 'Malawi'], ['ZW', 'Zimbabwe']].map(([k, l]) => `<button data-act="preg" data-v="${k}" aria-pressed="${(S.preg || '') === k}">${l}</button>`).join('')}</div><div class="seg">${[7, 30, 90].map(n => `<button data-act="pdays" data-v="${n}" aria-pressed="${(S.pdays || 30) === n}">${n}d</button>`).join('')}</div></div></div>
      ${nodata ? `<div class="note" style="margin-bottom:16px">${I('info')}<span><b>Collecting signals.</b> Counts start the moment this version is live. Give it a week of visits before acting on Swap out.</span></div>` : ''}
      <div class="kpis stg"><div class="kpi" style="--i:0"><small>Items live</small><b>${num(d.live)}${d.cap ? `<span class="of"> / ${num(d.cap)}</span>` : ''}</b>${d.over ? `<span class="delta down">${d.over} over limit</span>` : d.cap ? `<span class="delta">${num(d.cap - d.live)} free</span>` : `<span class="delta">${d.hidden.length} hidden</span>`}</div>
        <div class="kpi" style="--i:1"><small>Items opened</small><b>${num(t.views)}</b>${deltaTag(t.views, t.prevViews)}</div>
        <div class="kpi" style="--i:2"><small>Bag adds</small><b>${num(t.adds)}</b><span class="delta">${pc(t.views ? t.adds / t.views : null, 1)} of opens</span></div>
        <div class="kpi" style="--i:3"><small>Searches with no result</small><b>${num(t.zero)}</b><span class="delta">${pc(t.searches ? t.zero / t.searches : null)} of ${num(t.searches)}</span></div></div>
      <div class="cols even" style="margin-bottom:18px"><section class="card"><h2>${I('grid')}Room in the shop ${d.cap ? `<span class="tag">limit ${num(d.cap)}</span>` : ''}</h2>
          <div class="capbar ${d.over ? 'over' : ''}"><i style="width:${(capP * 100).toFixed(1)}%"></i></div>
          <p class="muted small" style="margin:8px 0 12px">${d.cap ? (d.over ? `<b>${d.over} over your limit.</b> Hide the weakest first; they are listed below.` : `${num(d.live)} of ${num(d.cap)} places used. ${num(d.cap - d.live)} free for new items.`) : 'No limit set. If your plan caps how many items can run at once, set it and the hub keeps you under it.'}</p>
          ${can ? `<div class="line"><span class="fxin sm" style="width:130px"><input id="pcap" inputmode="numeric" value="${d.cap || ''}" placeholder="No limit"></span><button class="btn sm" data-act="pcap">Save limit</button></div>` : ''}
          ${rot.length ? `<h3 class="grp" style="margin:16px 0 8px">${I('refresh')}First to rotate out</h3><div class="rot">${rot.map(r => `<span class="rotc" title="${esc(d.verdicts[r.verdict])}">${thumbs([r.id], 1)}<small>${esc(r.n)}</small></span>`).join('')}</div>${can ? `<button class="btn sm" style="margin-top:12px" data-act="phideall" data-v="${esc(rot.slice(0, Math.max(d.over, 1)).map(r => r.id).join(','))}">${I('eye')}Hide ${d.over > 1 ? 'these ' + d.over : 'the first one'}</button>` : ''}` : ''}</section>
        <section class="card"><h2>${I('sparkle')}Bring in more</h2>
          ${d.cats.length ? `<div class="legend"><span><i class="lg a"></i>Share of interest</span><span><i class="lg b"></i>Share of items</span></div><div class="cdem">${d.cats.slice(0, 9).map(c => `<div class="crow"><span class="cn">${esc(CATN(c.cat))}<small>${c.products} items</small></span><span class="cb"><i class="a" style="width:${(c.demand / catMax * 100).toFixed(1)}%" title="${pc(c.demand)} of interest"></i><i class="b" style="width:${(c.range / catMax * 100).toFixed(1)}%" title="${pc(c.range)} of items"></i></span><span class="cg">${c.gap > 0.04 ? '<span class="vd good">Add more</span>' : c.gap < -0.06 ? '<span class="vd dim">Plenty</span>' : ''}</span></div>`).join('')}</div>` : '<p class="muted small">No data yet.</p>'}
          <p class="muted small" style="margin:10px 0 0">When a category’s interest is well ahead of its share of items, shoppers want more choice there.</p></section></div>
      <div class="cols even" style="margin-bottom:18px"><section class="card"><h2>${I('search')}Searched, not found <span class="tag">${zero.length}</span></h2>${zero.length ? `<div class="qlist">${zero.map(x => `<div class="qrow"><span>${esc(x.q)}${!x.prev ? ' <span class="tag on">new</span>' : ''}</span><i style="width:${(x.n / qMax * 100).toFixed(0)}%"></i><b>${x.n}</b></div>`).join('')}</div><p class="muted small" style="margin:10px 0 0">What people want and the shop doesn’t have. The best list of what to bring in next.</p>` : '<p class="muted small" style="margin:0">Nobody has come up empty yet.</p>'}</section>
        <section class="card"><h2>${I('trend')}Top searches</h2>${top.length ? `<div class="qlist">${top.map(x => `<div class="qrow"><span>${esc(x.q)}</span><i style="width:${(x.n / qMax * 100).toFixed(0)}%"></i><b>${x.n}</b>${trendTag(x.n, x.prev)}</div>`).join('')}</div>` : '<p class="muted small" style="margin:0">No searches yet.</p>'}
          ${d.requests.length ? `<h3 class="grp" style="margin:16px 0 8px">${I('sparkle')}Find-it requests <button class="hlink btn ghost sm" data-act="tab" data-v="requests">All →</button></h3>${d.requests.slice(0, 5).map(r => `<p class="rq small"><b>${esc(r.text || 'Photo request')}</b> <span class="muted">· ${esc(r.region || '')} · ${ago(r.at)}</span></p>`).join('')}` : ''}</section></div>
      <section class="card ptab"><h2>${I('tag')}Every item <span class="tag">${num(d.rows.filter(r => r.open || r.hidden).length)}</span></h2>
        <div class="chips">${[['all', 'All'], ...Object.keys(VD).map(k => [k, VD[k][1]])].map(([k, l]) => `<button class="chip-f" data-act="pf" data-v="${k}" aria-pressed="${S.pv.f === k}">${l}${k !== 'all' ? ` <span>${cnt[k] || 0}</span>` : ''}</button>`).join('')}</div>
        <div class="line pfil"><input class="in" id="pq" placeholder="Find an item" value="${esc(S.pv.q)}"><select class="in" id="psort" aria-label="Sort">${[['score', 'Most interest'], ['least', 'Least interest'], ['views', 'Most opened'], ['adds', 'Most bagged'], ['units', 'Best selling'], ['seen', 'Most seen']].map(([k, l]) => `<option value="${k}" ${S.pv.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div id="ptbl">${prodTable(d)}</div>
        <p class="muted small" style="margin:12px 0 0">Seen: shown in a list. Opened: item page opened (% of seen). Saved: saved or tried on. Bagged: added to a bag (% of opened). Sold: paid orders. Trend: opens against the previous ${d.days} days.</p></section>
      ${can ? `<div class="selbar" id="psel" hidden><b>0 selected</b><button class="btn sm" data-act="pbulk" data-v="1">${I('eye')}Hide</button><button class="btn sm" data-act="pbulk" data-v="0">Show</button><button class="btn sm ghost" data-act="pclear">Clear</button></div>` : ''}`;
    }
  };
  async function prodSave(ids, hide, el) {
    const r = await act(() => api('POST', 'products/hide', { ids, hide }), hide ? `${ids.length === 1 ? 'Hidden' : ids.length + ' items hidden'}. Gone from the shop now` : `${ids.length === 1 ? 'Back' : ids.length + ' items back'} in the shop`);
    if (r) { S.pv.sel.clear(); delete S.cache.products; go('products', { force: true }); }
  }
  function ptRepaint() { const d = S.cache.products; if (!d) return; const w = $('#ptbl'); if (w) w.innerHTML = prodTable(d); document.querySelectorAll('[data-act=pf]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.pv.f)); selBar(); }
  document.addEventListener('input', e => { if (e.target.id === 'ocost') { const t = e.target, n = +String(t.value).replace(',', '.'); const w = $('#oprof'); if (w) w.innerHTML = profitLine(n, +t.dataset.sale, +t.dataset.rate, +t.dataset.other || 0, +t.dataset.est || 0); } if (e.target.id === 'pq') { S.pv.q = e.target.value; S.pv.n = PN(); ptRepaint(); } });
  document.addEventListener('change', e => { if (e.target.id === 'psort') { S.pv.sort = e.target.value; ptRepaint(); } if (e.target.classList && e.target.classList.contains('psel')) { e.target.checked ? S.pv.sel.add(e.target.dataset.v) : S.pv.sel.delete(e.target.dataset.v); selBar(); } });

  /* ---------- Store updates ---------- */
  const INTL = { women: 'Women', men: 'Men', kids: 'Kids', shoes: 'Shoes', home: 'Home', beauty: 'Beauty', bags: 'Bags', deals: 'Deals', events: 'Events' };
  VIEWS.updates = {
    load: async () => api('GET', 'campaigns'),
    render: d => {
      const can = S.me && ['owner', 'manager'].includes(S.me.role), D = S.draft || (S.draft = { title: '', body: '', cta: 'Shop now', url: location.origin + '/', audience: { region: 'all', interests: [], buyers: 'all' }, channels: ['email'] });
      return `<div class="ph"><div><span class="eyebrow">Store updates</span><h1>Tell customers what’s new</h1><p class="sub">Only people who said yes get these, by email${d.whatsapp ? ' or WhatsApp' : ''}. Every email has a one-tap unsubscribe. Members also see it in their account.</p></div></div>
      ${can ? `<div class="cpg"><section class="card"><h2>${I('pen')}New update${D.id ? ' <span class="tag">editing draft</span>' : ''}</h2>
        <div class="fld"><label for="cp-t">Subject</label><input id="cp-t" class="in" maxlength="90" data-cp="title" value="${esc(D.title)}" placeholder="Christmas gifts are in"></div>
        <div class="fld"><label for="cp-b">Message</label><textarea id="cp-b" rows="6" maxlength="1500" data-cp="body" placeholder="New dresses, gift sets and kids’ shoes just landed. Order by 15 December to have them for Christmas.">${esc(D.body)}</textarea></div>
        <div class="line" style="align-items:flex-start"><div class="fld" style="flex:1;min-width:140px"><label for="cp-c">Button</label><input id="cp-c" class="in" maxlength="30" data-cp="cta" value="${esc(D.cta)}"></div><div class="fld" style="flex:2;min-width:200px"><label for="cp-u">Button opens</label><input id="cp-u" class="in" type="url" data-cp="url" value="${esc(D.url)}"></div></div>
        <span class="lbl">Who gets it</span><div class="line" style="margin:8px 0 10px"><div class="seg">${[['all', 'Everyone'], ['MW', 'Malawi'], ['ZW', 'Zimbabwe']].map(([k, l]) => `<button data-act="cpreg" data-v="${k}" aria-pressed="${D.audience.region === k}">${l}</button>`).join('')}</div><div class="seg">${[['all', 'All'], ['yes', 'Bought before'], ['no', 'Not bought yet']].map(([k, l]) => `<button data-act="cpbuy" data-v="${k}" aria-pressed="${D.audience.buyers === k}">${l}</button>`).join('')}</div></div>
        <div class="chips" style="flex-wrap:wrap">${d.interests.map(k => `<button class="chip-f" data-act="cpint" data-v="${k}" aria-pressed="${D.audience.interests.includes(k)}">${esc(INTL[k] || k)}</button>`).join('')}</div>
        <span class="lbl">Send by</span><div class="line" style="margin:8px 0 14px"><label class="line" style="gap:6px"><input type="checkbox" data-cpch="email" ${D.channels.includes('email') ? 'checked' : ''}> Email</label><label class="line" style="gap:6px;${d.whatsapp ? '' : 'opacity:.5'}"><input type="checkbox" data-cpch="whatsapp" ${D.channels.includes('whatsapp') ? 'checked' : ''} ${d.whatsapp ? '' : 'disabled'}> WhatsApp${d.whatsapp ? '' : ' (set up first)'}</label></div>
        <div class="aud" id="aud"><b>…</b><span class="small">people will get this</span></div>
        <div class="line" style="margin-top:14px"><button class="btn" data-act="cpsave">Save draft</button><button class="btn" data-act="cptest">${I('mail')}Send me a test</button><button class="btn pri" data-act="cpsend">${I('send')}Send</button></div><div id="cpprog"></div></section>
        <div class="preview" aria-label="Email preview"><div class="pv-h"><img src="/img/email/logo-dark.png" alt="Nyasa202"><span class="eb">Nyasa202 news</span><h4 id="pv-t">${esc(D.title || 'Your subject')}</h4></div><div class="pv-b"><b style="color:#0E2A2D">Hello Grace,</b>\n\n<span id="pv-b">${esc(D.body || 'Your message.')}</span>\n<span class="cta" id="pv-c">${esc(D.cta || 'Shop now')} →</span></div><div class="pv-f">You get these because you said yes to store updates. <u>Unsubscribe in one tap</u></div></div></div>` : `<div class="note">${I('lock')}<span>Only the owner or a manager can write and send updates.</span></div>`}
      <section class="card" style="margin-top:18px"><h2>${I('clock')}Sent and drafts</h2>${d.campaigns.length ? d.campaigns.map(c => `<div class="item" style="grid-template-columns:1fr auto"><span><b>${esc(c.title)}</b> ${pill(c.status, c.status)}<br><small class="muted">${c.status === 'draft' ? 'Draft by ' + esc(nameOf(c.by)) + ' · ' + ago(c.created) : `Sent ${ago(c.sent_at)} by ${esc(nameOf(c.by))} · ${c.stats.email || 0} emails${c.stats.whatsapp ? ', ' + c.stats.whatsapp + ' WhatsApp' : ''}`}</small></span>${c.status === 'draft' && can ? `<span class="line"><button class="btn sm" data-act="cpedit" data-v="${c.id}">Edit</button><button class="btn sm ghost warn" data-act="cpdel" data-v="${c.id}">${I('trash')}</button></span>` : c.status === 'sending' && can ? `<button class="btn sm" data-act="cpresume" data-v="${c.id}">Finish sending</button>` : '<span></span>'}</div>`).join('') : '<p class="muted small" style="margin:0">Nothing sent yet.</p>'}</section>`;
    },
    after: () => audCount()
  };
  let audT;
  function audCount() { clearTimeout(audT); audT = setTimeout(async () => { const D = S.draft, el = $('#aud'); if (!D || !el) return; try { const r = await api('POST', 'campaigns/audience', { audience: D.audience }); const n = (D.channels.includes('email') ? r.mail : 0) + (D.channels.includes('whatsapp') ? r.wa : 0); el.innerHTML = `<b>${n}</b><span class="small">${n === 1 ? 'person' : 'people'} will get this${D.channels.includes('email') && D.channels.includes('whatsapp') ? ` (${r.mail} by email, ${r.wa} on WhatsApp)` : ''}. ${r.members - r.mail} more members match but haven’t said yes to updates.</span>`; S.audN = n; } catch (e) {} }, 250); }
  async function cpSave() { const D = S.draft; const r = await act(() => api('POST', 'campaigns' + (D.id ? '/' + D.id : ''), D), 'Draft saved'); if (r) { if (!D.id) D.id = r.campaigns[0].id; S.cache.updates = r; } return r; }
  async function cpSend(id) {
    const box = $('#cpprog'); let total = 0;
    for (let k = 0; k < 40; k++) {
      const r = await act(() => api('POST', `campaigns/${id}/send`, {})); if (!r) return;
      total += r.sent.email + r.sent.whatsapp; const left = r.left.email + r.left.whatsapp;
      if (box) box.innerHTML = `<div style="margin-top:14px"><div class="line" style="justify-content:space-between;margin-bottom:6px"><b>${r.done ? 'Sent' : 'Sending…'}</b><span class="muted small">${total} sent${left ? `, ${left} to go` : ''}</span></div><div class="progbar"><i style="width:${Math.round(total / Math.max(1, total + left) * 100)}%"></i></div></div>`;
      if (r.done || (!r.sent.email && !r.sent.whatsapp)) { toast(`Sent to ${total} ${total === 1 ? 'person' : 'people'}`); S.draft = null; delete S.cache.updates; setTimeout(refresh, 900); return; }
    }
  }

  /* ---------- Bags, returns ---------- */
  VIEWS.bags = {
    load: async () => ({ bags: (await api('GET', 'bags')).bags, rates: (S.sum && S.sum.rates) || {} }),
    render: ({ bags, rates }) => `<div class="ph"><div><span class="eyebrow">Send a bag home</span><h1>Gift bags</h1><p class="sub">Balances in dollars. A payout records money you sent back to the sender by hand.</p></div></div>
      ${bags.length ? `<div class="tw"><table class="t"><thead><tr><th>Bag</th><th>From → to</th><th>Allowance</th><th>Balance</th><th>Status</th><th></th></tr></thead><tbody>${bags.map(b => `<tr><td data-l="Bag"><span class="mono">${esc(b.id)}</span><br><small class="muted">${dt(b.created)}</small></td><td data-l="From → to">${esc(b.from)} → <b>${esc(b.to.name)}</b><br><small class="muted">${esc(b.to.rel || '')} · ${esc(b.to.wa || '')}</small></td><td data-l="Allowance">${esc(b.cur)} ${esc(b.amt)} ${b.freq === 'month' ? 'monthly' : 'once'}${b.paused ? ' · paused' : ''}</td><td data-l="Balance"><b class="mono">$${b.balanceUsd.toFixed(2)}</b>${rates[b.cur] && b.cur !== 'USD' ? `<br><small class="muted">≈ ${esc(b.cur)} ${(b.balanceUsd * rates[b.cur]).toFixed(2)}</small>` : ''}</td><td data-l="Status">${pill(b.status, b.status.replace('_', ' '))}</td><td data-l="Payout">${b.balanceUsd > 0 ? `<span class="line"><input data-payout="${esc(b.id)}" class="in" type="number" min="0" step="0.01" placeholder="USD" style="width:92px"><button class="btn sm" data-act="payout" data-v="${esc(b.id)}">Pay out</button></span>` : ''}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${I('gift')}<b>No gift bags yet</b><span>When someone abroad sets up a bag for family, it shows here.</span></div>`}`
  };
  VIEWS.returns = {
    load: async () => ({ returns: (await api('GET', 'returns')).returns }),
    render: ({ returns }) => `<div class="ph"><div><span class="eyebrow">Returns</span><h1>Return requests</h1><p class="sub">Customers have 14 days after collecting. Approve, then mark received and refunded.</p></div></div>
      ${returns.length ? `<div class="list stg">${returns.map((x, i) => `<div class="row" style="--i:${i}">${thumbs(JSON.parse(x.items || '[]'))}<span><span class="t"><span class="mono">${esc(x.id)}</span>${pill(x.status)}<button class="btn sm" data-act="open" data-v="${esc(x.order_id)}">${esc(x.order_id)}</button></span><span class="m" style="display:block">${(x.names || []).map(esc).join(', ')}${x.reason ? ' · “' + esc(x.reason) + '”' : ''} · ${ago(x.created)}</span></span><span class="r"><select data-ret="${esc(x.id)}" class="in" style="width:auto">${['requested', 'approved', 'received', 'refunded', 'rejected'].map(s => `<option ${s === x.status ? 'selected' : ''}>${s}</option>`).join('')}</select></span></div>`).join('')}</div>` : `<div class="empty">${I('refresh')}<b>No return requests</b><span>Customers ask from their orders; you answer here.</span></div>`}`
  };

  /* ---------- Activity ---------- */
  const EVT = { 'order.created': ['box', '', 'placed an order'], 'payment.paid': ['card', 'pay', 'payment received'], 'team.order_update': ['pen', 'team', 'updated the order'], 'team.request': ['sparkle', 'team', 'updated a request'], 'team.new_link': ['link', 'team', 'made a payment link'], 'fx.set': ['swap', 'team', 'changed the rates'], 'inv.hide': ['eye', 'team', 'hid items from the shop'], 'inv.show': ['eye', 'team', 'put items back in the shop'], 'inv.cap': ['grid', 'team', 'changed the item limit'], 'fx.auto': ['refresh', 'team', 'moved the lira rate to the best buyer'], 'fx.lira': ['swap', 'team', 'changed lira auto settings'], 'comment.added': ['msg', 'team', 'wrote a note'], 'claim.on': ['flag', 'team', 'picked this up'], 'claim.off': ['flag', 'team', 'let this go'], 'campaign.sent': ['mega', 'team', 'sent a store update'], 'team.role': ['users', 'team', 'changed a role'], 'customer.created': ['user', '', 'joined'], 'consent.updates': ['mail', '', 'changed their update settings'], 'consent.unsubscribed': ['mail', 'warn', 'unsubscribed'], 'paychangu.failed': ['alert', 'warn', 'mobile money link failed'], 'order.cancelled': ['x', 'warn', 'order cancelled'], 'return.requested': ['refresh', '', 'asked for a return'], 'request.created': ['sparkle', '', 'asked us to find something'] };
  VIEWS.activity = {
    load: async () => api('GET', 'activity' + (S.aw ? '?who=' + encodeURIComponent(S.aw) : '')),
    render: ({ events }) => {
      let last = '';
      return `<div class="ph"><div><span class="eyebrow">Activity</span><h1>What happened, and who did it</h1><p class="sub">Every change in the hub and every customer action, newest first.</p></div></div>
      <div class="chips">${[['', 'Everyone'], ['team', 'The team'], ['customers', 'Customers'], ...S.team.map(p => [p.email, p.name || p.email.split('@')[0]])].map(([k, l]) => `<button class="chip-f" data-act="aw" data-v="${esc(k)}" aria-pressed="${(S.aw || '') === k}">${esc(l)}</button>`).join('')}</div>
      <section class="card">${events.length ? events.map((e, i) => { const k = EVT[e.kind] || ['pulse', '', e.kind.replace(/[._]/g, ' ')], isTeam = String(e.actor || '').includes('@'), d = new Date(e.at).toLocaleDateString('en-GB', { ...tz, weekday: 'long', day: 'numeric', month: 'long' }), hd = d !== last ? `<div class="day">${esc(d)}</div>` : ''; last = d;
        return `${hd}<div class="ev"><span class="ic ${k[1]}">${isTeam ? av(e.actor, 'sm') : I(k[0])}</span><span><b>${isTeam ? esc(nameOf(e.actor)) : e.actor && /^C/.test(e.actor) ? 'A customer' : e.actor === 'system' ? 'System' : esc(e.actor || 'Someone')}</b> ${esc(k[2])}${e.ref ? ` · ${/^NY-/.test(e.ref) ? `<a href="#" data-act="open" data-v="${esc(e.ref)}">${esc(e.ref)}</a>` : `<span class="mono">${esc(e.ref)}</span>`}` : ''}<small>${e.kind === 'fx.set' && e.data && e.data.changes ? e.data.changes.map(([c, a, b]) => `${c} ${a ? num(a, 2) : '—'} → ${b ? num(b, 2) : 'catalog'}`).join(', ') : ''}</small></span><span class="age">${new Date(e.at).toLocaleTimeString('en-GB', { ...tz, hour: '2-digit', minute: '2-digit' })}</span></div>`; }).join('') : `<div class="empty">${I('pulse')}<b>Nothing yet</b></div>`}</section>`;
    }
  };

  /* ---------- Team & setup ---------- */
  VIEWS.team = {
    load: async () => { const [s, p, dg, rp] = await Promise.all([loadSummary(), api('GET', 'people'), api('GET', 'digest').catch(() => null), api('GET', 'replies').catch(() => null)]); S.me = p.me; S.team = p.team; if (rp) S.replies = rp; return { s, p, dg, rp }; },
    render: ({ s, p, dg, rp }) => {
      const tg = s.telegramLast, wl = s.whatsappLast, isOwner = p.me.role === 'owner';
      const note = k => k === 'telegram' && tg ? (tg.ok ? `Last alert delivered ${ago(tg.at)}` : `${tg.err} · ${ago(tg.at)}`) : k === 'whatsapp' && wl ? (wl.ok ? `Last message delivered ${ago(wl.at)}` : `${wl.err} · ${ago(wl.at)}`) : null;
      const okOf = k => s.setup[k] && !(k === 'telegram' && tg && !tg.ok) && !(k === 'whatsapp' && wl && !wl.ok);
      return `<div class="ph"><div><span class="eyebrow">Team & setup</span><h1>Your team and the shop’s wiring</h1></div></div>
      <div class="cols"><div class="stack"><section class="card"><h2>${I('users')}Team <span class="tag">${p.team.length}</span></h2>
        ${p.team.map(m => `<div class="item" style="grid-template-columns:auto 1fr auto">${av(m, '', m.online)}<span><b>${esc(m.name || m.email.split('@')[0])}${m.email === p.me.email ? ' <span class="muted small">(you)</span>' : ''}</b><br><small class="muted">${esc(m.email)} · ${m.online ? 'online now' : m.lastSeen ? 'seen ' + ago(m.lastSeen) : 'not signed in yet'}</small></span>${isOwner && m.role !== 'owner' ? `<select class="in" style="width:auto" data-role="${esc(m.email)}"><option value="staff" ${m.role === 'staff' ? 'selected' : ''}>Staff</option><option value="manager" ${m.role === 'manager' ? 'selected' : ''}>Manager</option></select>` : `<span class="tag">${esc(m.role)}</span>`}</div>`).join('')}
        <div class="note" style="margin-top:12px">${I('info')}<span><b>Owner</b> can do everything. <b>Managers</b> can also change rates and send store updates. <b>Staff</b> handle orders, buying, requests and returns. Add people in Cloudflare: <span class="mono">TEAM_EMAILS</span> and the Access policy.</span></div></section>
        <section class="card"><h2>${I('cmd')}Shortcuts</h2><div class="kv"><span><kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>/</kbd></span><b>Search and commands</b>${TABS.map(t => `<span><kbd>g</kbd> <kbd>${t[3]}</kbd></span><b>${t[1]}</b>`).join('')}<span><kbd>Esc</kbd></span><b>Close</b></div></section></div>
      <div class="stack"><section class="card"><h2>${I('shield')}Setup</h2>${Object.entries(SETUP).map(([k, [n, d]]) => { const ok = okOf(k), opt = OPTIONAL.includes(k) && !s.setup[k], nt = note(k); return `<div class="check ${ok ? 'ok' : opt ? 'opt' : 'no'}"><i>${I(ok ? 'check' : opt ? 'plus' : 'x')}</i><span><b>${n}</b><small>${esc(nt || (ok ? 'Ready' : d))}</small></span></div>`; }).join('')}
        <button class="btn sm" style="margin-top:12px" data-act="testalert">${I('bell')}Send a test alert</button></section>
        ${dg ? `<section class="card"><h2>${I('sun')}Morning digest <span class="tag ${dg.on ? 'on' : ''}">${dg.on ? 'On · 08:00 Istanbul' : 'Off'}</span></h2><p class="muted small" style="margin:0 0 10px">Every morning on Telegram: yesterday’s sales, what to do today, anything urgent, both rates and what shoppers searched for.</p><pre class="dgp">${esc(dg.preview)}</pre>
          <div class="line" style="margin-top:12px">${['owner', 'manager'].includes(p.me.role) ? `<button class="btn sm" data-act="dgon" data-v="${dg.on ? 0 : 1}">${dg.on ? 'Turn off' : 'Turn on'}</button><button class="btn sm" data-act="dgsend">${I('send')}Send it now</button>` : ''}</div></section>` : ''}
        ${rp ? `<section class="card"><h2>${I('wa')}Quick WhatsApp replies <span class="tag">${rp.mine.length + rp.builtin.length}</span></h2><p class="muted small" style="margin:0 0 10px">One tap in any order opens WhatsApp with the message ready. Use {name}, {order}, {total} and {city}.</p>
          ${rp.mine.map(r => `<div class="item" style="grid-template-columns:1fr auto"><span><b>${esc(r.title)}</b><br><small class="muted">${esc(r.text)}</small></span><button class="btn sm ghost ic" data-act="rpdel" data-v="${esc(r.id)}" aria-label="Delete">${I('trash')}</button></div>`).join('')}
          <details class="srcmore"><summary>${I('right')}${rp.builtin.length} built in</summary>${rp.builtin.map(r => `<p class="small" style="margin:6px 0"><b>${esc(r.title)}:</b> <span class="muted">${esc(r.text)}</span></p>`).join('')}</details>
          <div class="fld" style="margin-top:10px"><input class="in" id="rpt" maxlength="40" placeholder="Name, e.g. Parcel day"><textarea class="in" id="rpx" rows="2" maxlength="600" placeholder="Hello {name}, parcels leave on Friday for {city}." style="margin-top:6px"></textarea></div><button class="btn sm" data-act="rpadd">${I('plus')}Add reply</button></section>` : ''}</div></div>`;
    }
  };

  /* ---------- profile ---------- */
  const ACC = ['#2350D8', '#17804F', '#C4421B', '#7A3FD1', '#0E7C86', '#B7791F', '#D6336C', '#0E2A2D'];
  function openProfile() {
    const m = S.me; S.pdraft = { name: m.name, photo: m.photo, accent: m.accent, theme: m.theme };
    openDrawer(`<div class="dh"><div class="top-l"><span class="no">Your profile</span><button class="x" data-act="close" aria-label="Close">${I('x')}</button></div><h3>How the team sees you</h3></div>
      <div class="dsec enter"><section class="card"><div class="pphoto"><span id="pav">${av({ ...m, ...S.pdraft }, 'xl')}</span><div class="line"><label class="btn sm">${I('upload')}Upload photo<input type="file" accept="image/*" id="pfile" hidden></label>${m.photo ? '<button class="btn sm ghost" data-act="pnophoto">Remove</button>' : ''}</div></div>
        <div class="fld" style="margin-top:16px"><label for="pname">Your name</label><input id="pname" class="in" maxlength="40" value="${esc(m.name)}" placeholder="${esc(m.email.split('@')[0])}"></div>
        <span class="lbl">Your colour</span><div class="swatches" style="margin:8px 0 16px">${ACC.map(c => `<button data-act="pacc" data-v="${c}" style="background:${c}" aria-label="${c}" aria-pressed="${m.accent === c}"></button>`).join('')}</div>
        <span class="lbl">Theme</span><div style="margin-top:8px"><div class="seg">${[['auto', 'Match device'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<button data-act="ptheme" data-v="${k}" aria-pressed="${(m.theme || 'auto') === k}">${l}</button>`).join('')}</div></div>
        <div class="line" style="margin-top:20px"><button class="btn pri" data-act="psave">${I('check')}Save</button><a class="btn ghost" href="/cdn-cgi/access/logout">${I('logout')}Sign out</a></div></section>
        <p class="muted small">Signed in as ${esc(m.email)} · ${esc(m.role)}</p></div>`, 'profile');
  }
  function photoFrom(file) {
    return new Promise((res, rej) => { const img = new Image(), u = URL.createObjectURL(file); img.onload = () => { const s = 256, c = document.createElement('canvas'); c.width = c.height = s; const k = Math.max(s / img.width, s / img.height), w = img.width * k, h = img.height * k; c.getContext('2d').drawImage(img, (s - w) / 2, (s - h) / 2, w, h); URL.revokeObjectURL(u); let d = c.toDataURL('image/webp', .84); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', .84); res(d); }; img.onerror = rej; img.src = u; });
  }

  /* ---------- command palette ---------- */
  let PAL = [], palSel = 0, palT;
  const CMDS = () => [...TABS.map(t => ({ g: 'Go to', ic: t[2], t: t[1], k: 'g ' + t[3], run: () => go(t[0]) })),
    { g: 'Do', ic: 'swap', t: 'Set the kwacha rate', run: () => go('rates') }, { g: 'Do', ic: 'refresh', t: 'Check the best lira rate now', run: () => go('rates').then(() => liraPost(null, null, 'fx/lira/check')) }, { g: 'Do', ic: 'mega', t: 'Write a store update', run: () => go('updates') }, { g: 'Do', ic: 'tag', t: 'What to keep, swap or bring in', run: () => go('products') }, { g: 'Do', ic: 'bell', t: 'Send a test alert', run: () => act(() => api('POST', 'test-alert'), 'Test alert sent') },
    { g: 'Do', ic: 'truck', t: 'Change delivery costs or margins', run: () => go('store') }, { g: 'Do', ic: 'clock', t: 'Pause new orders', run: () => go('store') }, { g: 'Do', ic: 'mega', t: 'Put up an announcement', run: () => go('store') }, { g: 'Do', ic: 'plane', t: 'Pack a shipment', run: () => go('ship') }, { g: 'Do', ic: 'user', t: 'Edit my profile', run: openProfile }, { g: 'Do', ic: 'moon', t: 'Switch light / dark', run: toggleTheme }, { g: 'Do', ic: 'box', t: 'Orders waiting for payment', run: () => { S.filter = 'awaiting_payment'; S.q = ''; go('orders', { force: true }); } }];
  function openPal() { $('#pal').hidden = false; const q = $('#palq'); q.value = ''; drawPal(''); setTimeout(() => q.focus(), 10); }
  function closePal() { $('#pal').hidden = true; $('#palq').blur(); main.focus({ preventScroll: true }); }
  function drawPal(q, extra = []) {
    const ql = q.toLowerCase().trim(), cmds = CMDS().filter(c => !ql || c.t.toLowerCase().includes(ql));
    const cust = ((S.cache.customers && S.cache.customers.customers) || []).filter(c => ql.length > 1 && [c.name, c.email, c.phone].join(' ').toLowerCase().includes(ql)).slice(0, 5).map(c => ({ g: 'Customers', ic: 'user', t: c.name || c.email, k: c.email, run: () => openCustomer(c.id) }));
    PAL = [...extra, ...cust, ...cmds]; palSel = 0;
    let lastG = ''; $('#pall').innerHTML = PAL.length ? PAL.map((c, i) => { const h = c.g !== lastG ? `<h6>${esc(c.g)}</h6>` : ''; lastG = c.g; return `${h}<button role="option" data-pal="${i}" aria-selected="${i === 0}">${I(c.ic)}<span>${esc(c.t)}</span>${c.k ? `<span class="k">${esc(c.k)}</span>` : ''}</button>`; }).join('') : `<p class="muted small" style="padding:14px">No match. Try an order number like NY-12345.</p>`;
    clearTimeout(palT);
    if (ql.length > 1) palT = setTimeout(async () => { try { const r = await api('GET', 'orders?q=' + encodeURIComponent(q.trim())); if ($('#palq').value !== q) return; drawPal(q, r.orders.slice(0, 6).map(o => ({ g: 'Orders', ic: 'box', t: `${o.no} · ${(o.buyer && o.buyer.name) || ''}`, k: o.totalText, run: () => openOrder(o.no) }))); } catch (e) {} }, 220);
  }
  function palMove(d) { const bs = [...document.querySelectorAll('#pall [data-pal]')]; if (!bs.length) return; palSel = (palSel + d + bs.length) % bs.length; bs.forEach((b, i) => b.setAttribute('aria-selected', i === palSel)); bs[palSel].scrollIntoView({ block: 'nearest' }); }
  function palRun(i) { const c = PAL[i]; if (!c) return; closePal(); c.run(); }
  function toggleTheme() { const now = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; S.me.theme = now; applyTheme(); drawTop(); api('POST', 'me', { theme: now }).catch(() => {}); }

  /* ---------- wiring ---------- */
  const sure = (el, label) => { if (el.dataset.sure) return true; el.dataset.sure = 1; const t = el.innerHTML; el.textContent = label; setTimeout(() => { if (el.isConnected) { delete el.dataset.sure; el.innerHTML = t; } }, 3500); return false; };
  const updateOrder = async (body, ok) => { const D = await act(() => api('POST', 'orders/' + S.open, body), ok); if (D) { const C = await api('GET', 'comments/' + S.open).catch(() => ({ comments: [], claim: null })); renderOrder(D, C); S.sum = null; delete S.cache.orders; delete S.cache.today; delete S.cache.buy; loadSummary().catch(() => {}); } };
  document.addEventListener('error', e => { const m = e.target; if (m && m.tagName === 'IMG' && m.closest('.ths')) { const s = m.parentNode; m.remove(); s.innerHTML = I('bag'); } }, true);
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-tab]:not([data-act])'); if (t) { closeDrawer(); go(t.dataset.tab); return; }
    const pl = e.target.closest('[data-pal]'); if (pl) { palRun(+pl.dataset.pal); return; }
    const el = e.target.closest('[data-act]'); if (!el) { const bm = $('#bellm'); if (bm && bm.innerHTML && !e.target.closest('#bellm')) bm.innerHTML = ''; return; }
    const a = el.dataset.act, v = el.dataset.v; if (el.tagName === 'A' && el.getAttribute('href') === '#') e.preventDefault();
    if (a === 'reload') location.reload();
    if (a === 'more') openDrawer(`<div class="dh"><div class="top-l"><span class="no">More</span><button class="x" data-act="close" aria-label="Close">${I('x')}</button></div><h3>Everything else</h3></div><div class="more enter">${TABS.filter(x => !['today', 'orders', 'buy', 'requests'].includes(x[0])).map(([k, l, ic]) => `<button data-tab="${k}">${I(ic)}${l}${k === 'returns' && counts().returns ? `<span class="n">${counts().returns}</span>` : ''}</button>`).join('')}<button data-act="profile">${S.me ? av(S.me, 'sm') : I('user')}Your profile</button><button data-act="palette">${I('search')}Search</button></div>`, 'more');
    if (a === 'tab') { closeDrawer(); go(v); }
    if (a === 'atgo') { if (/^NY-/.test(v)) openOrder(v); else go(el.dataset.tab || 'today'); }
    if (a === 'filter') { S.filter = v; S.q = ''; delete S.cache.orders; go('orders', { force: true }); }
    if (a === 'open') { e.preventDefault(); openOrder(v); }
    if (a === 'cust') openCustomer(v);
    if (a === 'close') closeDrawer();
    if (a === 'profile') openProfile();
    if (a === 'palette') openPal();
    if (a === 'palclose') closePal();
    if (a === 'theme') toggleTheme();
    if (a === 'bell') { const bm = $('#bellm'); if (bm.innerHTML) { bm.innerHTML = ''; return; } bm.innerHTML = `<div class="menu"><h6>Mentions</h6>${S.notes.length ? S.notes.map(n => `<button class="nt ${n.read ? '' : 'unread'}" data-act="noteopen" data-v="${esc(n.ref)}">${av(n.by, 'sm')}<span><b>${esc(nameOf(n.by))}</b> on ${esc(n.ref)}<small>${esc(n.text.slice(0, 110))} · ${ago(n.at)}</small></span></button>`).join('') : '<p class="muted small" style="padding:8px 10px">Nobody has mentioned you yet.</p>'}</div>`; if (S.unread) { api('POST', 'notes/read', {}).then(() => { S.unread = 0; S.notes.forEach(n => { n.read = 1; }); const b = document.querySelector('[data-act=bell] .n'); if (b) b.remove(); }).catch(() => {}); } }
    if (a === 'noteopen') { $('#bellm').innerHTML = ''; if (/^NY-/.test(v)) openOrder(v); else if (/^C/.test(v)) openCustomer(v); else if (/^RQ/.test(v)) go('requests'); }
    if (a === 'copy') { try { await navigator.clipboard.writeText(v); toast('Copied'); } catch (x) { toast('Copy didn’t work. Long-press the link instead', true); } }
    if (a === 'status') { el.disabled = true; await updateOrder({ status: v }, (LBL[v] || v) + '. Customer told'); }
    if (a === 'setstatus') { const st = $('#ost').value; if (st === 'cancelled' && !sure(el, 'Tap again to cancel it')) return; await updateOrder({ status: st }, 'Saved'); }
    if (a === 'savenote') await updateOrder({ note: $('#onote').value }, 'Note saved');
    if (a === 'savelink') { const u = $('#plink').value.trim(); if (!u) return; await updateOrder({ link: u }, 'Link saved. The customer sees it in their orders'); }
    if (a === 'markpaid') { if (!sure(el, 'Only if the money arrived. Tap again')) return; await updateOrder({ markPaid: true }, 'Marked paid'); }
    if (a === 'restpaid') { if (!sure(el, 'Tap again to confirm')) return; await updateOrder({ restPaid: true }, 'Lay-by marked paid'); }
    if (a === 'newlink') { el.disabled = true; const r = await act(() => api('POST', 'orders/' + S.open + '/link', { method: v || 'card' }), v === 'mobile' ? 'Mobile money link made' : 'Card link made'); el.disabled = false; if (r) openOrder(S.open); }
    if (a === 'claim') { const C = await act(() => api('POST', 'claim/' + encodeURIComponent(v), { on: el.dataset.on === '1' }), el.dataset.on === '1' ? 'It’s yours' : 'Released'); if (C) { el.closest('.claimbar').outerHTML = claimBar(v, C.claim); delete S.cache.orders; } }
    if (a === 'comment') postComment(v);
    if (a === 'mention') { const t2 = $('#cmt'); t2.value = t2.value.replace(/@[\p{L}\d._-]*$/u, '@' + v + ' '); $('#ment').innerHTML = ''; t2.focus(); }
    if (a === 'rqnotes') { S.open = v; openDrawer(dskel(v, 'Team notes'), 'rq'); const C = await api('GET', 'comments/' + v).catch(() => null); if (C && S.open === v) $('#dbody .dsec').outerHTML = `<div class="dsec enter">${claimBar(v, C.claim)}<section class="card"><h2>${I('msg')}Team notes <span class="tag">${C.comments.length}</span></h2>${thread(C, v)}</section></div>`; }
    if (a === 'testalert') { el.disabled = true; await act(() => api('POST', 'test-alert'), 'Test alert sent. Check Telegram'); el.disabled = false; }
    if (a === 'payout') { const inp = document.querySelector(`[data-payout="${v}"]`), u = +inp.value; if (!(u > 0)) { toast('Enter the dollar amount you sent back', true); return; } if (!sure(el, `Pay out $${u.toFixed(2)}?`)) return; const r = await act(() => api('POST', `bags/${v}/payout`, { usd: u }), 'Payout recorded'); if (r) refresh(); }
    if (a === 'rqsave') {
      const card = el.closest('[data-rq]'), q = card.querySelector('[data-rqq]').value.trim(), st = card.querySelector('[data-rqs]').value;
      const r = await act(() => api('POST', 'requests/' + v, { quote: q, status: q && st === 'new' ? 'quoted' : st }), q ? 'Quote sent' : 'Saved'); if (!r) return;
      if (q && el.dataset.wa) { const w = wa(el.dataset.wa, `Hello ${el.dataset.name}, your Nyasa202 quote for request ${v} is ready: ${q} Reply here to accept or ask us anything.`); if (w) window.open(w, '_blank', 'noopener'); }
      S.sum = null; refresh();
    }
    if (a === 'boughtall') { el.disabled = true; const list = v.split(','); let n = 0; for (const no of list) { try { await api('POST', 'orders/' + no, { status: 'bought' }); n++; } catch (x) {} } Object.keys(ticks).forEach(k => { if (list.some(no => k.includes(no))) delete ticks[k]; }); saveTicks(); toast(`${n} order${n === 1 ? '' : 's'} marked bought. Customers told`); S.sum = null; refresh(); }
    if (a === 'days') { S.days = +v; delete S.cache.insights; go('insights', { force: true }); }
    if (a === 'aw') { S.aw = v; delete S.cache.activity; go('activity', { force: true }); }
    if (a === 'fxsave') { const n = +String($('#fxmwk').value).replace(/[^\d.]/g, ''); if (!(n > 0)) { toast('Type the kwacha per dollar', true); return; } await fxSave({ MWK: n }, el, !!el.dataset.sure); }
    if (a === 'fxreset') { if (!sure(el, 'Tap again to go back to the catalog rate')) return; await fxSave({ MWK: null }, el, true); }
    if (a === 'fxone') await fxSave({ [v]: null }, el, true);
    if (a === 'savecost') { const raw = String($('#ocost').value).trim(); const r = await act(() => api('POST', 'orders/' + v, { cost: raw === '' ? null : raw }), raw ? 'Cost saved' : 'Cost cleared'); if (r) { const C = await api('GET', 'comments/' + encodeURIComponent(v)).catch(() => ({ comments: [], claim: null })); if (S.open === v) renderOrder(r, C); delete S.cache.insights; } }
    if (a === 'pickmode') { S.pick = !S.pick; S.picked.clear(); paint(VIEWS.orders.render(S.cache.orders), false); }
    if (a === 'pick') { S.picked.has(v) ? S.picked.delete(v) : S.picked.add(v); el.classList.toggle('picked'); const bar = $('#osel'); if (bar) { bar.hidden = !S.picked.size; bar.querySelector('b').textContent = `${S.picked.size} selected`; } }
    if (a === 'pickclear') { S.picked.clear(); paint(VIEWS.orders.render(S.cache.orders), false); }
    if (a === 'bulkst') { const ids = [...S.picked]; if (!sure(el, `${ids.length} → ${el.textContent}? Tap again`)) return; el.disabled = true; const r = await act(() => api('POST', 'orders/bulk', { ids, status: v })); if (r) { toast(`${r.done.length} order${r.done.length === 1 ? '' : 's'} moved. Customers told${r.failed.length ? ` · ${r.failed.length} skipped` : ''}`); S.picked.clear(); S.pick = false; S.sum = null; delete S.cache.today; refresh();
      const hand = (r.told || []).filter(t => !t.whatsapp && wa(t.phone, 'x'));
      if (hand.length) openDrawer(`<div class="dh"><div class="top-l"><span class="no">${hand.length} to message</span><button class="x" data-act="close" aria-label="Close">${I('x')}</button></div><h3>Send the update on WhatsApp</h3><p class="muted small" style="margin:6px 0 0">They already have it by email and in their account. One tap each opens WhatsApp with the message ready.</p></div><div class="dsec enter">${hand.map(t => `<div class="item" style="grid-template-columns:1fr auto"><span><b>${esc(t.no)} · ${esc(t.name || 'Customer')}</b><br><small class="muted">${esc(t.text)}</small></span><a class="btn sm wa" href="${esc(wa(t.phone, `Hello ${(t.name || '').split(' ')[0] || 'there'}, an update on your Nyasa202 order ${t.no}: ${t.text}`))}" target="_blank" rel="noopener">${I('wa')}Send</a></div>`).join('')}</div>`, 'told');
    } }
    if (a === 'dgon') { const r = await act(() => api('POST', 'digest', { on: v === '1' }), v === '1' ? 'Morning digest on' : 'Morning digest off'); if (r) refresh(); }
    if (a === 'dgsend') { el.disabled = true; const r = await act(() => api('POST', 'digest', { send: true })); el.disabled = false; if (r) toast(r.sent ? 'Sent to Telegram' : (r.error || 'Telegram is not set up'), !r.sent); }
    if (a === 'rpadd') { const t = $('#rpt').value.trim(), x = $('#rpx').value.trim(); if (!t || !x) { toast('Give it a name and a message', true); return; } const r = await act(() => api('POST', 'replies', { title: t, text: x }), 'Saved for everyone'); if (r) { S.replies = r; refresh(); } }
    if (a === 'rpdel') { if (!sure(el, 'Delete?')) return; const r = await act(() => api('POST', 'replies', { remove: v }), 'Deleted'); if (r) { S.replies = r; refresh(); } }
    if (a === 'pdays') { S.pdays = +v; delete S.cache.products; go('products', { force: true }); }
    if (a === 'preg') { S.preg = v; delete S.cache.products; go('products', { force: true }); }
    if (a === 'pf') { S.pv.f = v; S.pv.n = PN(); ptRepaint(); }
    if (a === 'pmore') { S.pv.n += PN(); ptRepaint(); }
    if (a === 'pclear') { S.pv.sel.clear(); ptRepaint(); }
    if (a === 'phide') { el.disabled = true; await prodSave([v], el.dataset.hide === '1', el); }
    if (a === 'phideall') { if (!sure(el, 'Tap again to hide them')) return; await prodSave(v.split(','), true, el); }
    if (a === 'pbulk') { const ids = [...S.pv.sel]; if (!ids.length) return; if (v === '1' && !sure(el, `Hide ${ids.length}? Tap again`)) return; await prodSave(ids, v === '1', el); }
    if (a === 'pcap') { const n = Math.floor(+String($('#pcap').value).replace(/[^\d]/g, '') || 0); const r = await act(() => api('POST', 'products/cap', { cap: n }), n ? `Limit set to ${num(n)} items` : 'No limit'); if (r) { delete S.cache.products; go('products', { force: true }); } }
    if (a === 'lmode') { const on = v === 'auto'; if (on === !!(S.fx.lira && S.fx.lira.on)) return; el.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); await liraPost(on ? { on } : { on }, on ? 'Auto is on' : 'Auto is off. The rate stays where it is until you change it'); }
    if (a === 'lmargin') { const n = +String($('#lmargin').value).replace(',', '.'); if (!(n >= -3 && n <= 10)) { toast('Margin between 0 and 10%', true); return; } await liraPost({ margin: n, check: true }, 'Margin saved'); }
    if (a === 'lcheck') { el.disabled = true; el.classList.add('busy'); await liraPost(null, null, 'fx/lira/check'); if (el.isConnected) { el.disabled = false; el.classList.remove('busy'); } }
    if (a === 'lapply') { if (!sure(el, 'Tap again to apply')) return; await liraPost({ confirm: true }, null, 'fx/lira/check'); }
    if (a === 'lquote') { const name = $('#lqn').value.trim(), buy = String($('#lqb').value).trim(); if (!name || !buy) { toast('Add where, and the lira they give for $1', true); return; } await liraPost({ quote: { name, buy } }, `${name} added`); }
    if (a === 'lqdel') await liraPost({ removeQuote: v }, 'Removed');
    if (a === 'lsrc') { const L = S.fx.lira, bank = !!L.bankNames[v]; if (bank) { const on = !L.banks.includes(v); await liraPost({ banks: on ? [...L.banks, v] : L.banks.filter(x => x !== v), check: true }, on ? 'Counted' : 'Not counted any more'); } else { const sk = L.skip || [], off = !sk.includes(v); await liraPost({ skip: off ? [...sk, v] : sk.filter(x => x !== v), check: true }, off ? 'Not counted any more' : 'Counted'); } }
    if (a === 'luse') await fxSave({ TRY: +v }, el, true);
    if (a === 'lsave') { const n = +String($('#fxtry').value).replace(',', '.').replace(/[^\d.]/g, ''); if (!(n > 0)) { toast('Type the lira per dollar', true); return; } await fxSave({ TRY: n }, el, !!el.dataset.sure); }
    if (a === 'lreset') { if (!sure(el, 'Tap again to go back to the catalog rate')) return; await fxSave({ TRY: null }, el, true); }
    if (a === 'fxother') { const r = {}; document.querySelectorAll('[data-fx]').forEach(i => { const n = +i.value; if (n > 0 && Math.abs(n - S.fx.rates[i.dataset.fx].now) > 1e-6) r[i.dataset.fx] = n; }); if (!Object.keys(r).length) { toast('No change'); return; } await fxSave(r, el, !!el.dataset.sure); }
    if (a === 'cpreg') { S.draft.audience.region = v; el.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); audCount(); }
    if (a === 'cpbuy') { S.draft.audience.buyers = v; el.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); audCount(); }
    if (a === 'cpint') { const l = S.draft.audience.interests, on = !l.includes(v); S.draft.audience.interests = on ? [...l, v] : l.filter(x => x !== v); el.setAttribute('aria-pressed', on); audCount(); }
    if (a === 'cpsave') await cpSave();
    if (a === 'cptest') { if (!S.draft.title || !S.draft.body) { toast('Write a subject and a message first', true); return; } const r = await cpSave(); if (r) await act(() => api('POST', `campaigns/${S.draft.id}/send`, { test: true }), 'Test sent to ' + S.me.email); }
    if (a === 'cpsend') { if (!S.draft.title || !S.draft.body) { toast('Write a subject and a message first', true); return; } if (!S.audN) { toast('Nobody matches yet. Widen who gets it', true); return; } if (!sure(el, `Send to ${S.audN} ${S.audN === 1 ? 'person' : 'people'}? Tap again`)) return; el.disabled = true; const r = await cpSave(); if (r) await cpSend(S.draft.id); el.disabled = false; }
    if (a === 'cpresume') await cpSend(v);
    if (a === 'cpedit') { const c = S.cache.updates.campaigns.find(x => String(x.id) === v); if (c) { S.draft = { id: c.id, title: c.title, body: c.body, cta: c.cta, url: c.url, audience: { region: 'all', interests: [], buyers: 'all', ...c.audience }, channels: c.channels }; paint(VIEWS.updates.render(S.cache.updates), true); audCount(); scrollTo({ top: 0, behavior: 'smooth' }); } }
    if (a === 'cpdel') { if (!sure(el, 'Delete?')) return; const r = await act(() => api('DELETE', 'campaigns/' + v), 'Draft deleted'); if (r) { S.cache.updates = r; paint(VIEWS.updates.render(r), false); audCount(); } }
    if (a === 'pacc') { S.pdraft.accent = v; el.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); $('#pav').innerHTML = av({ ...S.me, ...S.pdraft, name: $('#pname').value || S.me.name }, 'xl'); }
    if (a === 'ptheme') { S.pdraft.theme = v; el.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); }
    if (a === 'pnophoto') { S.pdraft.photo = null; $('#pav').innerHTML = av({ ...S.me, ...S.pdraft }, 'xl'); }
    if (a === 'psave') { el.disabled = true; const r = await act(() => api('POST', 'me', { ...S.pdraft, name: $('#pname').value.trim() }), 'Profile saved'); el.disabled = false; if (r) { S.me = r.me; S.team = r.team; applyTheme(); drawCrew(); drawTop(); closeDrawer(); } }
  });
  document.addEventListener('change', async e => {
    const t = e.target;
    if (t.dataset.tick) { if (t.checked) ticks[t.dataset.tick] = Date.now(); else delete ticks[t.dataset.tick]; saveTicks(); paint(VIEWS.buy.render(S.cache.buy), false); }
    if (t.dataset.ret) await act(() => api('POST', 'returns/' + t.dataset.ret, { status: t.value }), 'Return updated');
    if (t.dataset.role) { const r = await act(() => api('POST', `people/${encodeURIComponent(t.dataset.role)}/role`, { role: t.value }), 'Role changed'); if (r) S.team = r.team; }
    if (t.dataset.cpch) { const l = S.draft.channels; S.draft.channels = t.checked ? [...new Set([...l, t.dataset.cpch])] : l.filter(x => x !== t.dataset.cpch); audCount(); }
    if (t.id === 'pfile' && t.files[0]) { try { S.pdraft.photo = await photoFrom(t.files[0]); $('#pav').innerHTML = av({ ...S.me, ...S.pdraft }, 'xl'); } catch (x) { toast('Couldn’t read that picture', true); } }
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'fxmwk') fxPreview();
    if (t.dataset.cp) { S.draft[t.dataset.cp] = t.value; const m = { title: 'pv-t', body: 'pv-b', cta: 'pv-c' }[t.dataset.cp]; if (m) $('#' + m).textContent = (t.value || (m === 'pv-t' ? 'Your subject' : m === 'pv-b' ? 'Your message.' : 'Shop now')) + (m === 'pv-c' ? ' →' : ''); }
    if (t.dataset.in === 'cq') { S.cq = t.value; const pos = t.selectionStart; paint(VIEWS.customers.render(S.cache.customers), false); const n = document.querySelector('[data-in=cq]'); n.focus(); n.setSelectionRange(pos, pos); }
    if (t.id === 'cmt') { const m = t.value.slice(0, t.selectionStart).match(/@([\p{L}\d._-]*)$/u), box = $('#ment'); if (!m) { box.innerHTML = ''; return; } const q = m[1].toLowerCase(), list = S.team.filter(p => p.email !== S.me.email && ((p.name || '').toLowerCase().startsWith(q) || p.email.startsWith(q))).slice(0, 5); box.innerHTML = list.length ? `<div class="mentions">${list.map(p => `<button data-act="mention" data-v="${esc(((p.name || '').split(' ')[0] || p.email.split('@')[0]).toLowerCase())}">${av(p, 'sm')}${esc(p.name || p.email)}</button>`).join('')}</div>` : ''; }
    if (t.id === 'palq') drawPal(t.value);
  });
  let gKey = 0;
  document.addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#pal').hidden ? openPal() : closePal(); return; }
    if (!$('#pal').hidden) { if (e.key === 'Escape') closePal(); if (e.key === 'ArrowDown') { e.preventDefault(); palMove(1); } if (e.key === 'ArrowUp') { e.preventDefault(); palMove(-1); } if (e.key === 'Enter') { e.preventDefault(); palRun(palSel); } return; }
    if (e.key === 'Escape') { if (!$('#drawer').hidden) closeDrawer(); const bm = $('#bellm'); if (bm) bm.innerHTML = ''; }
    if (e.key === 'Enter' && e.target.dataset.in === 'q') { S.q = e.target.value.trim(); S.filter = ''; delete S.cache.orders; go('orders', { force: true }); }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && e.target.id === 'cmt') { const b = document.querySelector('[data-act=comment]'); if (b) b.click(); }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '/') { e.preventDefault(); openPal(); return; }
    if (e.key === 'g') { gKey = Date.now(); return; }
    if (Date.now() - gKey < 900) { const t = TABS.find(x => x[3] === e.key.toLowerCase()); if (t) { gKey = 0; closeDrawer(); go(t[0]); } }
  });
  addEventListener('scroll', () => { const t = $('#top'); if (t) t.classList.toggle('scrolled', scrollY > 6); }, { passive: true });
  addEventListener('resize', () => movePill(true));
  setInterval(() => { if (document.hidden) return; people(); if (!S.open && ['today', 'orders'].includes(S.tab) && !document.querySelector('input:focus, textarea:focus')) go(S.tab, { force: true }); }, 60000);

  /* ===================== v19: store settings, shipments, collection codes, ratings ===================== */
  Object.assign(ERRS, {
    wrong_code: 'That code doesn’t match. Check you have the right order and ask again',
    not_ready: 'Mark the order arrived first', shipment_sent: 'This shipment has left, so it can’t change',
    wrong_route: 'That order goes to another country', not_packable: 'Only paid orders that haven’t left can be packed',
    no_supplier_names: 'Shoppers never see where items come from, so leave out supplier names',
    not_allowed: 'Only the owner or a manager can change this', bad_weight: 'Type the weight in kilos, e.g. 12.5', no_orders: 'Add an order first'
  });
  const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const ROUTE = { MW: 'Malawi', ZW: 'Zimbabwe' };
  const canEdit = () => S.me && ['owner', 'manager'].includes(S.me.role);
  const mk = v => 'MK ' + num(v);
  const usd2 = v => '$' + Number(v || 0).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pct = (v, d = 1) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v * 100).toFixed(d) + '%';
  const dshort = d => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  // the next order-by moment and the collection window, the way the shop works it out
  function nextRun(r) {
    const now = new Date(), d = new Date(now); d.setHours(18, 0, 0, 0); d.setDate(d.getDate() + ((r.cut - d.getDay() + 7) % 7)); if (d <= now) d.setDate(d.getDate() + 7);
    const lag = ((r.dep - r.cut + 7) % 7) || 7, dep = new Date(d); dep.setDate(dep.getDate() + lag);
    const a = new Date(dep), b = new Date(dep); a.setDate(a.getDate() + r.min); b.setDate(b.getDate() + r.max);
    return { cut: d, dep, a, b };
  }

  /* ---------- Store settings ---------- */
  S.stg = 'mw';
  function stDraft(d) {
    const R = d.row, set = {}, runs = {};
    Object.keys(d.pk).forEach(k => { set[k] = String(R.set[k] != null ? R.set[k] : d.defaults[k]); });
    ['MW', 'ZW'].forEach(k => { runs[k] = { ...(R.runs[k] || d.runs[k]) }; });
    const ann = R.ann || {}, pz = R.pause || {};
    const sp = R.spot || {};
    const hb = R.hubs || {};
    return { hubs: { ZA: hb.ZA || 'hidden', IN: hb.IN || 'hidden' }, spot: { title: sp.title || '', picks: [...(sp.picks || [])], badge: { ...(sp.badge || {}) } }, set, kg: {}, runs, ann: { on: !!ann.on, text: ann.text || '', q: ann.q || '', reg: ann.reg || 'all', until: ann.until ? new Date(ann.until).toISOString().slice(0, 10) : '' }, pause: { on: !!pz.on, msg: pz.msg || '', reg: pz.reg || 'all' }, confirm: null };
  }
  function stDirty(d, D = S.sd) {
    if (!D) return { set: {}, kg: {}, runs: {}, ann: false, pause: false, hubs: false, n: 0 };
    const R = d.row, set = {}, kg = {}, runs = {};
    Object.keys(d.pk).forEach(k => { const cur = R.set[k] != null ? R.set[k] : d.defaults[k], v = +String(D.set[k]).replace(',', '.'); if (String(D.set[k]).trim() !== '' && isFinite(v) && v !== cur) set[k] = v; });
    Object.entries(D.kg).forEach(([id, v]) => { const it = d.items.find(x => x[0] === id); if (!it) return; const cur = R.kg[id] || it[2], n = +String(v).replace(',', '.'); if (String(v).trim() !== '' && isFinite(n) && n !== cur) kg[id] = n; });
    ['MW', 'ZW'].forEach(k => { const c = R.runs[k] || d.runs[k], v = D.runs[k]; if (['cut', 'dep', 'min', 'max'].some(f => +v[f] !== +c[f])) runs[k] = { cut: +v.cut, dep: +v.dep, min: +v.min, max: +v.max }; });
    const a0 = R.ann || {}, A = D.ann, ann = !!A.on !== !!a0.on || A.text !== (a0.text || '') || A.q !== (a0.q || '') || A.reg !== (a0.reg || 'all') || A.until !== (a0.until ? new Date(a0.until).toISOString().slice(0, 10) : '');
    const p0 = R.pause || {}, P = D.pause, pause = !!P.on !== !!p0.on || P.msg !== (p0.msg || '') || P.reg !== (p0.reg || 'all');
    const s0 = R.spot || {}, spot = JSON.stringify([D.spot.title, D.spot.picks, D.spot.badge]) !== JSON.stringify([s0.title || '', s0.picks || [], s0.badge || {}]);
    const h0 = R.hubs || {}, hubs = D.hubs && ['ZA', 'IN'].some(k => (D.hubs[k] || 'hidden') !== (h0[k] || 'hidden'));
    return { set, kg, runs, ann, pause, spot, hubs, n: Object.keys(set).length + Object.keys(kg).length + Object.keys(runs).length + (ann ? 1 : 0) + (pause ? 1 : 0) + (spot ? 1 : 0) + (hubs ? 1 : 0) };
  }
  function stField(d, k) {
    const [, label, unit, min, max, def, help] = d.pk[k], v = S.sd.set[k], cur = d.row.set[k] != null ? d.row.set[k] : def, ch = +String(v).replace(',', '.') !== cur, std = +String(v).replace(',', '.') === def;
    return `<div class="stf ${ch ? 'ch' : ''}" data-k="${k}"><label for="st-${k}"><b>${esc(label)}</b>${help ? `<small>${esc(help)}</small>` : ''}</label>
      <div class="stin"><input id="st-${k}" class="in num" inputmode="decimal" data-st="${k}" value="${esc(v)}" ${canEdit() ? '' : 'disabled'} aria-describedby="sth-${k}"><span class="u">${esc(unit)}</span></div>
      <small class="sth" id="sth-${k}">${std ? 'Standard' : `Standard ${esc(def)} <button class="linkbtn" data-act="stdef" data-v="${k}">Use it</button>`}</small></div>`;
  }
  function stPreview(d, p) {
    if (!p) return '<div class="sk" style="height:220px"></div>';
    const g = S.stg === 'zw' ? 'ZW' : 'MW', avg = p.avg[g], rows = p.rows.filter(r => r[g]), cur = g === 'MW' ? mk : usd2;
    const head = Math.abs(avg) < .0005 ? `<span class="tag">No change</span>` : `<span class="delta">${pct(avg)}</span><span class="muted small">average on ${num(p.n[g])} items · ${num(avg > 0 ? p.up[g] : p.down[g])} ${avg > 0 ? 'go up' : 'go down'}</span>`;
    return `<div class="stpv-h"><b>What shoppers pay</b><span class="line" style="gap:8px">${head}</span></div>
      <div class="stpv-l">${rows.map(r => { const [a, b] = r[g], ch = Math.abs(b - a) > .001; return `<div class="stpv-r"><span class="nm">${esc(r.name)}<small>${num(r.kg, 2)} kg${r.kg !== r.kgWas ? ` <span class="tag">was ${num(r.kgWas, 2)}</span>` : ''}</small></span><span class="pr">${ch ? `<s>${cur(a)}</s>` : ''}<b>${cur(b)}</b></span></div>`; }).join('')}</div>
      ${g === 'ZW' ? `<p class="muted small" style="margin:10px 0 0">Delivery at checkout: ${p.zwDel.map(([k, v]) => `${k} kg ${usd2(v)}`).join(' · ')}</p>` : `<p class="muted small" style="margin:10px 0 0">Pickup points: free. Door delivery: ${mk(p.mwDoor[0][1])}, free from ${mk(p.mwDoor[1][1])}.</p>`}`;
  }
  function stKgList(d) {
    const q = (S.kgq || '').toLowerCase().trim(), ch = Object.keys(S.sd.kg).concat(Object.keys(d.row.kg)).filter((x, i, a) => a.indexOf(x) === i);
    const hits = q.length > 1 ? d.items.filter(x => x[1].toLowerCase().includes(q)).slice(0, 6) : [];
    const list = [...new Set([...hits.map(x => x[0]), ...ch])].map(id => d.items.find(x => x[0] === id)).filter(Boolean);
    if (!list.length) return `<p class="muted small" style="margin:8px 0 0">${q.length > 1 ? 'No item matches.' : 'Weigh an item and it isn’t what the shop thinks? Find it here. Its price and freight follow the new weight.'}</p>`;
    return list.map(([id, n, kg0]) => { const v = S.sd.kg[id] != null ? S.sd.kg[id] : String(d.row.kg[id] || kg0); return `<div class="stkg"><span>${thumbs([id], 1)}<b>${esc(n)}</b></span><span class="stin sm"><input class="in num" inputmode="decimal" data-kg="${esc(id)}" value="${esc(v)}" aria-label="Weight of ${esc(n)} in kg" ${canEdit() ? '' : 'disabled'}><span class="u">kg</span></span>${+v !== kg0 ? `<button class="linkbtn" data-act="kgdef" data-v="${esc(id)}">Back to ${num(kg0, 2)}</button>` : '<span></span>'}</div>`; }).join('');
  }
  const segBtns = (act, cur, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-act="${act}" data-v="${v}" aria-pressed="${cur === v}" ${canEdit() || act === 'stg' ? '' : 'disabled'}>${esc(l)}</button>`).join('')}</div>`;
  function stStrip(kind) {
    const D = S.sd; if (kind === 'pause') return `<div class="stpre pause">${I('clock')}<span><b>New orders are paused.</b> ${esc(D.pause.msg || 'Your message shows here.')}</span></div>`;
    return `<div class="stpre">${I('sparkle')}<span><b>${esc(D.ann.text || 'Your announcement shows here')}</b>${D.ann.q ? '<u>Shop now</u>' : ''}</span></div>`;
  }
  VIEWS.store = {
    sk: 'cards',
    load: async () => api('GET', 'store'),
    render: d => {
      if (!S.sd || S.sd.v !== d.row.v) { S.sd = stDraft(d); S.sd.v = d.row.v; S.stp = d.preview; }
      const D = S.sd, g = S.stg, keys = Object.keys(d.pk).filter(k => d.pk[k][0] === g), last = d.row.hist[0];
      const runCard = k => { const r = D.runs[k], n = nextRun(r), sel = f => `<select class="in" data-run="${k}:${f}" ${canEdit() ? '' : 'disabled'}>${WD.map((w, i) => `<option value="${i}" ${+r[f] === i ? 'selected' : ''}>${w}</option>`).join('')}</select>`;
        return `<div class="strun"><h3>${ROUTE[k]}</h3><div class="strun-g"><label>Order by<span class="line">${sel('cut')}<span class="muted small">18:00</span></span></label><label>Leaves<span>${sel('dep')}</span></label><label>Ready to collect<span class="line"><input class="in num" inputmode="numeric" data-run="${k}:min" value="${esc(r.min)}" aria-label="From days" ${canEdit() ? '' : 'disabled'}><span class="muted">to</span><input class="in num" inputmode="numeric" data-run="${k}:max" value="${esc(r.max)}" aria-label="To days" ${canEdit() ? '' : 'disabled'}><span class="muted small">days after it leaves</span></span></label></div>
          <p class="muted small strun-n" data-runn="${k}">Next: order by <b>${dshort(n.cut)}</b>, leaves ${dshort(n.dep)}, ready ${dshort(n.a)} to ${dshort(n.b)}.</p></div>`; };
      return `<div class="ph"><div><span class="eyebrow">Run the store</span><h1>Store settings</h1><p class="sub">Delivery costs, prices, shipment days and what shoppers see. Changes reach the shop within a minute, and checkout charges the same.</p></div>${last ? `<span class="muted small">Last change by ${esc(nameOf(last.by))}, ${ago(last.at)}</span>` : ''}</div>
      ${canEdit() ? '' : `<div class="note" style="margin-bottom:14px">${I('lock')}<span>You can look, but only the owner or a manager can change these.</span></div>`}
      ${D.pause.on && d.row.pause && d.row.pause.on ? `<div class="stwarn">${I('clock')}<span><b>New orders are paused${d.row.pause.reg !== 'all' ? ' in ' + ROUTE[d.row.pause.reg] : ''}.</b> Shoppers see: “${esc(d.row.pause.msg)}”</span><button class="btn sm" data-act="stunpause">Open orders again</button></div>` : ''}
      <section class="card stcard"><div class="stcard-h"><h2>${I('truck')}Prices and delivery</h2>${segBtns('stg', g, [['mw', 'Malawi'], ['zw', 'Zimbabwe'], ['bulk', 'Bulk prices'], ['member', 'Member deals']])}</div>
        <div class="stgrid"><div class="stfields">${keys.map(k => stField(d, k)).join('')}
          ${g === 'mw' ? `<p class="muted small" style="margin:4px 0 0">Every Malawi price already includes delivery to the pickup point, so the shop says “Free delivery”. Raise the freight and prices rise with it.</p>` : g === 'zw' ? `<p class="muted small" style="margin:4px 0 0">In Zimbabwe, freight is split: part inside prices, part charged by weight at checkout, the rest from margin.</p>` : `<p class="muted small" style="margin:4px 0 0">Buying many of one item gets these discounts automatically, never below cost.</p>`}</div>
          <div class="stpv" id="stpv" aria-live="polite">${stPreview(d, S.stp)}</div></div>
        <div class="stkgs"><h3>${I('box')}Item weights</h3><input class="in" id="kgq" placeholder="Find an item to correct its weight" value="${esc(S.kgq || '')}" autocomplete="off"><div id="kgl">${stKgList(d)}</div></div></section>
      <section class="card stcard"><div class="stcard-h"><h2>${I('plane')}Shipment days</h2><span class="muted small">The shop’s countdown and arrival dates come from these</span></div><div class="cols even">${runCard('MW')}${runCard('ZW')}</div></section>
      <div class="cols even">
        <section class="card stcard"><div class="stcard-h"><h2>${I('mega')}Announcement</h2><button class="tgl" role="switch" aria-checked="${D.ann.on}" aria-label="Show the announcement" data-act="anntog" ${canEdit() ? '' : 'disabled'}><i></i></button></div>
          <p class="muted small" style="margin:-4px 0 12px">Replaces the free-delivery line at the top of the shop while it’s on.</p>
          <div class="fld"><label for="ann-t">Text <span class="muted" id="ann-n">${D.ann.text.length}/90</span></label><input id="ann-t" class="in" maxlength="90" data-ann="text" value="${esc(D.ann.text)}" placeholder="New winter coats are in" ${canEdit() ? '' : 'disabled'}></div>
          <div class="fld"><label for="ann-q">When tapped, search for <span class="muted">(optional)</span></label><input id="ann-q" class="in" maxlength="40" data-ann="q" value="${esc(D.ann.q)}" placeholder="coat" ${canEdit() ? '' : 'disabled'}></div>
          <div class="line" style="justify-content:space-between;margin-bottom:12px">${segBtns('annreg', D.ann.reg, [['all', 'Everyone'], ['MW', 'Malawi'], ['ZW', 'Zimbabwe']])}<label class="line small">Ends <input type="date" class="in" style="width:auto" data-ann="until" value="${esc(D.ann.until)}" ${canEdit() ? '' : 'disabled'}></label></div>
          <div id="annpre">${stStrip('ann')}</div></section>
        <section class="card stcard"><div class="stcard-h"><h2>${I('clock')}Pause new orders</h2><button class="tgl warn" role="switch" aria-checked="${D.pause.on}" aria-label="Pause new orders" data-act="pausetog" ${canEdit() ? '' : 'disabled'}><i></i></button></div>
          <p class="muted small" style="margin:-4px 0 12px">For holidays or a missed flight. Shoppers can still browse and fill their bag; checkout shows your message. Orders already placed carry on.</p>
          <div class="fld"><label for="pz-m">Message</label><input id="pz-m" class="in" maxlength="160" data-pz="msg" value="${esc(D.pause.msg)}" placeholder="We’re back on 5 January. Your bag is saved." ${canEdit() ? '' : 'disabled'}></div>
          <div style="margin-bottom:12px">${segBtns('pzreg', D.pause.reg, [['all', 'Everywhere'], ['MW', 'Malawi'], ['ZW', 'Zimbabwe']])}</div>
          <div id="pzpre">${stStrip('pause')}</div></section>
        <section class="card stcard"><div class="stcard-h"><h2>${I('globe')}Stores on the shop</h2></div>
          <p class="muted small" style="margin:-4px 0 12px">Shop Turkey is always on. Hidden: shoppers don’t see the store at all. Coming soon: its button shows but can’t be opened. Open: shoppers can browse and order from it.</p>
          ${[['ZA', 'South Africa'], ['IN', 'India']].map(([k, n]) => `<div class="line" style="justify-content:space-between;margin-bottom:10px"><b>Shop ${n}</b>${segBtns('hubst', k + ':' + (D.hubs[k] || 'hidden'), [[k + ':hidden', 'Hidden'], [k + ':soon', 'Coming soon'], [k + ':open', 'Open']])}</div>`).join('')}</section>
      </div>
      <section class="card stcard"><div class="stcard-h"><h2>${I('star')}Spotlight</h2><span class="muted small">A team-picks row on the shop’s home page, and badges on any item</span></div>
        <div class="fld"><label for="sp-t">Row title <span class="muted">(optional)</span></label><input id="sp-t" class="in" maxlength="40" data-sp="title" value="${esc(D.spot.title)}" placeholder="Picked by our team" ${canEdit() ? '' : 'disabled'}></div>
        <input class="in" id="spq" placeholder="Find an item to pick or badge" value="${esc(S.spq || '')}" autocomplete="off" ${canEdit() ? '' : 'disabled'}><div id="spl">${spList(d)}</div></section>
      ${d.row.hist.length ? `<section class="card"><h2>${I('clock')}Changes</h2><div class="sthist">${d.row.hist.map(h => `<div><span>${av(h.by, 'sm')}</span><span><b>${esc(nameOf(h.by))}</b> <time class="muted small">${dt(h.at)}</time><br><small>${h.changes.map(([k, l, a, n]) => k === 'ann' || k === 'pause' || k === 'spot' || k.startsWith('runs:') ? `${esc(l)}: ${esc(n)}` : `${esc(l)} ${esc(a)} → <b>${esc(n)}</b>`).join(' · ')}</small></span></div>`).join('')}</div></section>` : ''}
      <div class="stbar" id="stbar" hidden></div>`;
    },
    after: d => stBar(d)
  };
  function stBar(d = S.cache.store) {
    const b = $('#stbar'); if (!b || !d) return; const x = stDirty(d), C = S.sd.confirm;
    b.hidden = !x.n && !C;
    b.innerHTML = C ? `<span>${I('alert')}<span><b>Prices would ${C.avg > 0 ? 'rise' : 'fall'} ${pct(Math.abs(C.avg) * (C.avg < 0 ? -1 : 1)).replace(/^[+−]/, '')} on average.</b> Sure? Check the preview first.</span></span><span class="line"><button class="btn sm" data-act="stno">Go back</button><button class="btn sm go" data-act="stsave" data-v="1">Yes, save</button></span>`
      : `<span><b>${x.n} unsaved change${x.n === 1 ? '' : 's'}</b></span><span class="line"><button class="btn sm" data-act="stdiscard">Discard</button><button class="btn sm go" data-act="stsave">${I('check')}Save and go live</button></span>`;
    document.querySelectorAll('.stf').forEach(f => { const k = f.dataset.k, cur = d.row.set[k] != null ? d.row.set[k] : d.defaults[k]; f.classList.toggle('ch', +String(S.sd.set[k]).replace(',', '.') !== cur); });
  }
  let pvT = 0, pvSeq = 0;
  function stPreviewSoon() {
    clearTimeout(pvT); pvT = setTimeout(async () => {
      const d = S.cache.store; if (!d) return; const x = stDirty(d), my = ++pvSeq;
      try { const p = await api('POST', 'store/preview', { set: { ...d.row.set, ...x.set }, kg: { ...d.row.kg, ...x.kg } }); if (my !== pvSeq) return; S.stp = p; const el = $('#stpv'); if (el) el.innerHTML = stPreview(d, p); }
      catch (e) { const el = $('#stpv'); if (el && e.detail) el.insertAdjacentHTML('afterbegin', `<div class="note" style="margin-bottom:8px">${I('alert')}<span>${esc(e.detail)}</span></div>`); }
    }, 280);
  }
  async function stSave(confirm) {
    const d = S.cache.store, x = stDirty(d), D = S.sd, body = {};
    if (Object.keys(x.set).length) body.set = x.set;
    if (Object.keys(x.kg).length) body.kg = x.kg;
    if (Object.keys(x.runs).length) body.runs = x.runs;
    if (x.ann) body.ann = { on: D.ann.on, text: D.ann.text, q: D.ann.q, reg: D.ann.reg, until: D.ann.until ? Date.parse(D.ann.until + 'T23:59:00') : null };
    if (x.pause) body.pause = { ...D.pause };
    if (x.spot) body.spot = { ...D.spot };
    if (x.hubs) body.hubs = { ...D.hubs };
    if (confirm) body.confirm = true;
    const r = await act(() => api('POST', 'store', body));
    if (!r) return;
    if (r.needConfirm) { D.confirm = { avg: Math.abs(r.preview.avg.MW) >= Math.abs(r.preview.avg.ZW) ? r.preview.avg.MW : r.preview.avg.ZW }; S.stp = r.preview; const el = $('#stpv'); if (el) el.innerHTML = stPreview(d, r.preview); stBar(d); return; }
    S.sd = null; S.cache.store = r; S.cacheAt.store = Date.now(); paint(VIEWS.store.render(r), false); stBar(r); toast('Saved. The shop has it now');
  }

  function spList(d) {
    const D = S.sd.spot, q = (S.spq || '').toLowerCase().trim(), it = id => d.items.find(x => x[0] === id), B = d.badges || d.row.badges || [];
    const sel = id => `<select class="in sm" data-spb="${esc(id)}" aria-label="Badge" ${canEdit() ? '' : 'disabled'}><option value="">No badge</option>${B.map(b => `<option ${D.badge[id] === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
    const row = (id, acts) => { const x = it(id); return x ? `<div class="spr"><span>${thumbs([id], 1)}<b>${esc(x[1])}</b></span>${sel(id)}<span class="line">${acts}</span></div>` : ''; };
    const hits = q.length > 1 ? d.items.filter(x => x[1].toLowerCase().includes(q) && !D.picks.includes(x[0])).slice(0, 6) : [];
    const ed = canEdit();
    return `${D.picks.length ? `<h3 class="shg">In the row <span class="tag">${D.picks.length}/16</span></h3>${D.picks.map((id, i) => row(id, ed ? `<button class="btn sm ghost ic" data-act="spmv" data-v="${esc(id)}" data-d="-1" aria-label="Move up" ${i ? '' : 'disabled'}>${I('up')}</button><button class="btn sm ghost ic" data-act="spmv" data-v="${esc(id)}" data-d="1" aria-label="Move down" ${i < D.picks.length - 1 ? '' : 'disabled'}>${I('down')}</button><button class="btn sm ghost ic" data-act="sprm" data-v="${esc(id)}" aria-label="Take out">${I('x')}</button>` : '')).join('')}` : `<p class="muted small" style="margin:10px 0 0">Pick at least 3 items and the shop shows them as a row near the top of the home page.</p>`}
      ${hits.length ? `<h3 class="shg">Found</h3>${hits.map(x => row(x[0], ed && D.picks.length < 16 ? `<button class="btn sm" data-act="sppick" data-v="${esc(x[0])}">${I('plus')}Pick</button>` : '')).join('')}` : ''}
      ${Object.keys(D.badge).filter(id => !D.picks.includes(id)).length ? `<h3 class="shg">Other badges</h3>${Object.keys(D.badge).filter(id => !D.picks.includes(id)).map(id => row(id, '')).join('')}` : ''}`;
  }
  const spRedo = () => { const d = S.cache.store, el = $('#spl'); if (el && d) el.innerHTML = spList(d); stBar(d); };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el || !S.sd || !S.cache.store) return; const a = el.dataset.act, v = el.dataset.v, D = S.sd.spot;
    if (a === 'sppick' && !D.picks.includes(v) && D.picks.length < 16) { D.picks.push(v); spRedo(); }
    if (a === 'sprm') { D.picks = D.picks.filter(x => x !== v); spRedo(); }
    if (a === 'spmv') { const i = D.picks.indexOf(v), j = i + +el.dataset.d; if (i >= 0 && j >= 0 && j < D.picks.length) { [D.picks[i], D.picks[j]] = [D.picks[j], D.picks[i]]; spRedo(); } }
  });
  document.addEventListener('input', e => { const t = e.target; if (!S.sd || !S.cache.store) return; if (t.id === 'spq') { S.spq = t.value; const el = $('#spl'); if (el) el.innerHTML = spList(S.cache.store); } if (t.dataset.sp === 'title') { S.sd.spot.title = t.value; stBar(); } });
  document.addEventListener('change', e => { const t = e.target; if (!t.dataset.spb || !S.sd) return; if (t.value) S.sd.spot.badge[t.dataset.spb] = t.value; else delete S.sd.spot.badge[t.dataset.spb]; spRedo(); });

  /* ---------- Shipments ---------- */
  S.shSel = new Set();
  const SHST = { packing: ['Packing', 'paid'], sent: ['On the way', 'on_the_way'], arrived: ['Arrived', 'ready'] };
  function shCard(s, d) {
    const st = SHST[s.status] || [s.status, ''], packing = s.status === 'packing', ed = s.status !== 'arrived';
    const paid = s.cost != null ? `You paid <b>${usd2(s.cost)}</b>${s.kg ? ` for ${num(s.kg, 1)} kg, <b>${usd2(s.perKg)}</b> a kilo` : ''}.` : 'Add what the freight cost to see if prices cover it.';
    const over = s.perKg && s.perKg > s.rate * 1.03;
    return `<section class="card shcard ${s.status}" id="sh-${esc(s.id)}"><div class="shcard-h"><span><span class="mono">${esc(s.id)}</span> ${pill(st[1], st[0])} <span class="tag">${I('plane')}${esc(s.routeName)}</span></span><span class="muted small">${s.orders.length} order${s.orders.length === 1 ? '' : 's'} · about ${num(s.estKg, 1)} kg · ${s.sent_at ? 'left ' + dt(s.sent_at) : 'started ' + dt(s.created)}${s.arrived_at ? ' · arrived ' + dt(s.arrived_at) : ''}</span></div>
      ${ed ? `<div class="shf"><label>Tracking number<input class="in" data-shf="ref" data-id="${esc(s.id)}" value="${esc(s.ref)}" placeholder="Air waybill or parcel number"></label><label>Carrier<input class="in" data-shf="carrier" data-id="${esc(s.id)}" value="${esc(s.carrier)}" placeholder="Who flies it"></label><label>Weight on the scale<span class="stin"><input class="in num" inputmode="decimal" data-shf="kg" data-id="${esc(s.id)}" value="${s.kg == null ? '' : esc(s.kg)}"><span class="u">kg</span></span></label><label>Freight paid<span class="stin"><input class="in num" inputmode="decimal" data-shf="cost" data-id="${esc(s.id)}" value="${s.cost == null ? '' : esc(s.cost)}"><span class="u">$</span></span></label><button class="btn sm" data-act="shsave" data-v="${esc(s.id)}">Save details</button></div>`
      : `<div class="kv" style="margin:6px 0 12px">${s.ref ? `<span>Tracking</span><b class="mono">${esc(s.ref)}</b>` : ''}${s.carrier ? `<span>Carrier</span><b>${esc(s.carrier)}</b>` : ''}</div>`}
      <div class="shcost ${over ? 'over' : ''}">${I(over ? 'alert' : 'wallet')}<span>Prices cover about <b>${usd2(s.priced)}</b> of freight for this weight (${usd2(s.rate)} a kilo). ${paid}${over ? ` <button class="linkbtn" data-act="tab" data-v="store">Raise the freight in Store settings</button>` : ''}</span></div>
      ${s.orders.length ? `<div class="tw"><table class="t"><thead><tr><th>Order</th><th>Customer</th><th>To</th><th>Items</th><th class="num">kg</th><th>Status</th>${packing ? '<th></th>' : ''}</tr></thead><tbody>${s.orders.map(o => `<tr><td data-l="Order"><a href="#" class="mono" data-act="open" data-v="${esc(o.no)}">${esc(o.no)}</a></td><td data-l="Customer">${esc(o.name)}</td><td data-l="To">${esc(o.where)}${o.door ? ' <span class="tag">door</span>' : ''}</td><td data-l="Items">${o.items.reduce((a, i) => a + (+i.qty || 1), 0)}</td><td data-l="kg" class="num">${num(o.kg, 2)}</td><td data-l="Status">${pill(o.status)}</td>${packing ? `<td><button class="btn sm ghost ic" data-act="shrm" data-v="${esc(s.id)}" data-no="${esc(o.no)}" aria-label="Take ${esc(o.no)} out">${I('x')}</button></td>` : ''}</tr>`).join('')}</tbody></table></div>` : `<p class="muted small">Empty. Tick orders above and add them here.</p>`}
      <div class="line shacts">${s.orders.length ? `<button class="btn sm" data-act="shprint" data-v="${esc(s.id)}">${I('download')}Packing list</button>` : ''}
        ${packing && s.orders.length ? `<button class="btn sm go" data-act="shgo" data-v="${esc(s.id)}" data-s="sent">${I('plane')}Mark sent${s.unchecked ? ` <span class="tag">${s.unchecked} not checked yet</span>` : ''}</button>` : ''}
        ${s.status === 'sent' ? `<button class="btn sm go" data-act="shgo" data-v="${esc(s.id)}" data-s="arrived">${I('pin')}Mark arrived in ${esc(s.routeName)}</button>` : ''}
        ${packing && !s.orders.length ? `<button class="btn sm ghost" data-act="shdel" data-v="${esc(s.id)}">${I('trash')}Delete</button>` : ''}</div>
      <p class="muted small" style="margin:8px 0 0">${packing ? 'Marking it sent moves every order to “On the way” and tells each customer.' : s.status === 'sent' ? 'Marking it arrived tells each customer it’s ready, with their collection code.' : 'Done. Hand each parcel over with the customer’s collection code.'}</p></section>`;
  }
  VIEWS.ship = {
    load: async () => api('GET', 'shipments'),
    render: d => {
      const open = d.shipments.filter(s => s.status !== 'arrived'), done = d.shipments.filter(s => s.status === 'arrived').slice(0, 6);
      const L = d.lastPerKg, warn = L && L.perKg > L.rate * 1.03;
      const groups = ['MW', 'ZW'].map(k => [k, d.waiting.filter(o => o.region === k)]).filter(([, l]) => l.length);
      const sel = [...S.shSel].filter(no => d.waiting.some(o => o.no === no));
      return `<div class="ph"><div><span class="eyebrow">Work</span><h1>Shipments</h1><p class="sub">Pack paid orders into one shipment per country. Marking a shipment sent or arrived moves every order in it and tells each customer.</p></div></div>
      ${warn ? `<div class="stwarn">${I('alert')}<span><b>${esc(L.id)} cost ${usd2(L.perKg)} a kilo.</b> Prices assume ${usd2(L.rate)} for ${ROUTE[L.route]}, so freight is eating margin.</span><button class="btn sm" data-act="tab" data-v="store">Update freight</button></div>` : ''}
      <section class="card"><div class="stcard-h"><h2>${I('box')}Ready to pack <span class="tag">${d.waiting.length}</span></h2>${sel.length ? `<span class="line"><b class="small">${sel.length} ticked</b>${['MW', 'ZW'].map(k => { const ids = sel.filter(no => (d.waiting.find(o => o.no === no) || {}).region === k); if (!ids.length) return ''; const tgt = open.find(s => s.route === k && s.status === 'packing'); return `<button class="btn sm go" data-act="shadd" data-r="${k}" data-v="${tgt ? esc(tgt.id) : ''}">${I('plus')}${tgt ? `Add ${ids.length} to ${esc(tgt.id)}` : `New ${ROUTE[k]} shipment with ${ids.length}`}</button>`; }).join('')}</span>` : ''}</div>
        ${groups.length ? groups.map(([k, l]) => `<h3 class="shg">${ROUTE[k]} <span class="muted small">${l.length} order${l.length === 1 ? '' : 's'}, about ${num(l.reduce((a, o) => a + o.kg, 0), 1)} kg</span> <button class="linkbtn" data-act="shall" data-v="${k}">Tick all</button></h3><div class="list">${l.map(o => `<label class="row shrow"><input type="checkbox" data-shsel="${esc(o.no)}" ${S.shSel.has(o.no) ? 'checked' : ''}><span><span class="t"><span class="mono">${esc(o.no)}</span> ${pill(o.status)}</span><small class="muted">${esc(o.name)} · ${esc(o.where)} · ${o.items.reduce((a, i) => a + (+i.qty || 1), 0)} item${o.items.length === 1 && +o.items[0].qty === 1 ? '' : 's'} · ${num(o.kg, 2)} kg</small></span>${thumbs(o.items.map(i => i.id))}</label>`).join('')}</div>`).join('')
          : `<div class="empty">${I('check')}<b>Nothing waiting</b><span>Paid orders show up here until they’re packed.</span></div>`}</section>
      ${open.map(s => shCard(s, d)).join('')}
      ${['MW', 'ZW'].filter(k => !open.some(s => s.route === k && s.status === 'packing')).length ? `<div class="line" style="margin:0 0 18px">${['MW', 'ZW'].filter(k => !open.some(s => s.route === k && s.status === 'packing')).map(k => `<button class="btn sm" data-act="shnew" data-v="${k}">${I('plus')}Start a ${ROUTE[k]} shipment</button>`).join('')}</div>` : ''}
      ${done.length ? `<h3 class="shg">Arrived</h3>${done.map(s => shCard(s, d)).join('')}` : ''}`;
    }
  };
  function shPrint(s) {
    const w = window.open('', '_blank'); if (!w) { toast('Allow pop-ups to print the packing list', true); return; }
    const rows = s.orders.map(o => `<tr><td class="b">☐</td><td><b>${esc(o.no)}</b><br>${esc(o.name)}${o.phone ? '<br>' + esc(o.phone) : ''}</td><td>${esc(o.where)}${o.door ? '<br><i>door delivery</i>' : ''}</td><td>${o.items.map(i => `${esc(i.name)}${i.opt ? ` <i>(${esc(i.opt)})</i>` : ''} × ${esc(i.qty)}`).join('<br>')}</td><td class="r">${num(o.kg, 2)}</td></tr>`).join('');
    w.document.write(`<!doctype html><meta charset="utf-8"><title>${esc(s.id)} packing list</title><style>body{font:13px/1.45 system-ui,sans-serif;margin:28px;color:#111}h1{font-size:20px;margin:0}p{margin:4px 0 16px;color:#444}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #ccc;padding:8px 6px;text-align:left;vertical-align:top}th{font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:#555}.r{text-align:right}.b{font-size:18px;width:24px}tfoot td{font-weight:700;border:0}@media print{body{margin:12mm}}</style>
      <h1>Nyasa202 · ${esc(s.id)} to ${esc(s.routeName)}</h1><p>${s.orders.length} orders · about ${num(s.estKg, 2)} kg${s.ref ? ' · tracking ' + esc(s.ref) : ''} · printed ${esc(new Date().toLocaleString('en-GB'))}</p>
      <table><thead><tr><th></th><th>Order</th><th>To</th><th>Items</th><th class="r">kg</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td></td><td colspan="3">Total</td><td class="r">${num(s.estKg, 2)}</td></tr></tfoot></table><script>setTimeout(()=>print(),300)<\/script>`);
    w.document.close();
  }
  async function shPost(path, body, okMsg, method = 'POST') {
    const r = await act(() => api(method, path, body), okMsg); if (!r) return null;
    S.cache.ship = r; S.cacheAt.ship = Date.now(); paint(VIEWS.ship.render(r), false); return r;
  }

  /* ---------- order drawer: shipment, collection code, rating ---------- */
  const _ro19 = renderOrder;
  renderOrder = function (D, C) {
    _ro19(D, C); const box = $('#dbody'); if (!box) return; const o = D.order, b = D.buyer || {};
    const nx = o.status === 'ready' && box.querySelector('.dsec [data-act="status"][data-v="collected"].big');
    if (nx) nx.outerHTML = `<div class="codechk"><label for="pcode"><b>${I('shield')}Hand over with their code</b><small>${esc(first(b.name) || 'The customer')} has a 4-digit code in their account and in the arrival message. Type what they show you.</small></label><div class="line"><input id="pcode" class="in mono" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="0000" aria-label="Collection code"><button class="btn go" data-act="codechk">${I('check')}Check and mark collected</button></div><button class="linkbtn small" data-act="status" data-v="collected">Hand over without a code</button></div>`;
    const extra = (D.shipment ? `<div class="note">${I('plane')}<span>In shipment <a href="#" data-act="tab" data-v="ship"><b class="mono">${esc(D.shipment.id)}</b></a>${D.shipment.status === 'sent' ? ' · on the way' : D.shipment.status === 'arrived' ? ' · arrived' : ' · packing'}${D.shipment.ref ? ` · tracking <span class="mono">${esc(D.shipment.ref)}</span>` : ''}</span></div>` : '')
      + (D.rating ? `<div class="note ${D.rating.stars <= 3 ? 'bad' : ''}">${I('star')}<span><b>Rated ${D.rating.stars} out of 5</b>${D.rating.note ? ` · “${esc(D.rating.note)}”` : ''}</span></div>` : '');
    const sec = box.querySelector('.dsec'); if (extra && sec) sec.insertAdjacentHTML('afterbegin', extra);
  };

  /* ---------- insights: how customers rate their orders ---------- */
  const _ins19 = VIEWS.insights.render;
  VIEWS.insights.render = d => {
    const h = _ins19(d), R = d.ratings; if (!R) return h;
    const max = Math.max(1, ...R.dist);
    const card = `<section class="card rtcard"><h2>${I('star')}How customers rate their orders</h2>${R.n ? `<div class="rt"><div class="rt-big"><b>${R.avg.toFixed(1)}</b><span class="rt-st" aria-hidden="true">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= Math.round(R.avg) ? 'f' : ''}">${I('star')}</i>`).join('')}</span><small class="muted">${R.n} rating${R.n === 1 ? '' : 's'}</small></div><div class="rt-d">${[5, 4, 3, 2, 1].map(k => `<div><span>${k}</span><span class="bar"><i style="width:${R.dist[k - 1] / max * 100}%"></i></span><span class="muted">${R.dist[k - 1]}</span></div>`).join('')}</div></div>
      ${R.recent.length ? `<div class="list" style="margin-top:12px">${R.recent.map(x => `<div class="row" data-act="open" data-v="${esc(x.no)}" role="button" tabindex="0"><span class="rt-s ${x.stars <= 3 ? 'low' : ''}">${x.stars}★</span><span><span class="t"><span class="mono">${esc(x.no)}</span> <span class="muted small">${esc(x.name)} · ${ago(x.at)}</span></span><small>${esc(x.note || 'No comment')}</small></span></div>`).join('')}</div>` : ''}` : `<p class="muted small">After customers collect, their order card asks for a quick rating. Scores of 3 or less reach the team chat at once.</p>`}</section>`;
    const i = h.lastIndexOf('</section>'); return i < 0 ? h + card : h.slice(0, i + 10) + card + h.slice(i + 10);
  };

  /* ---------- events ---------- */
  document.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]'); if (!el) return; const a = el.dataset.act, v = el.dataset.v, d = S.cache.store;
    if (a === 'stg') { S.stg = v; paint(VIEWS.store.render(d), false); stBar(d); }
    if (a === 'stdef' && d) { S.sd.set[v] = String(d.defaults[v]); const i = $('#st-' + v); if (i) i.value = S.sd.set[v]; paint(VIEWS.store.render(d), false); stBar(d); stPreviewSoon(); }
    if (a === 'kgdef' && d) { const it = d.items.find(x => x[0] === v); S.sd.kg[v] = String(it[2]); $('#kgl').innerHTML = stKgList(d); stBar(d); stPreviewSoon(); }
    if (a === 'anntog' && d) { S.sd.ann.on = !S.sd.ann.on; el.setAttribute('aria-checked', S.sd.ann.on); stBar(d); }
    if (a === 'pausetog' && d) { S.sd.pause.on = !S.sd.pause.on; el.setAttribute('aria-checked', S.sd.pause.on); stBar(d); if (S.sd.pause.on) { const m = $('#pz-m'); if (m && !m.value) m.focus(); } }
    if (a === 'annreg' && d) { S.sd.ann.reg = v; el.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); stBar(d); }
    if (a === 'hubst' && d) { const [k, st] = String(v).split(':'); if (!S.sd.hubs) S.sd.hubs = { ZA: 'hidden', IN: 'hidden' }; S.sd.hubs[k] = st; el.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); stBar(d); }
    if (a === 'pzreg' && d) { S.sd.pause.reg = v; el.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); stBar(d); }
    if (a === 'stunpause' && d) { S.sd.pause.on = false; await stSave(false); }
    if (a === 'stdiscard' && d) { S.sd = null; paint(VIEWS.store.render(d), false); stBar(d); stPreviewSoon(); }
    if (a === 'stno' && d) { S.sd.confirm = null; stBar(d); }
    if (a === 'stsave' && d) { el.disabled = true; await stSave(v === '1'); el.disabled = false; }
    const sd = S.cache.ship;
    if (a === 'shall' && sd) { sd.waiting.filter(o => o.region === v).forEach(o => S.shSel.add(o.no)); paint(VIEWS.ship.render(sd), false); }
    if (a === 'shnew') await shPost('shipments', { route: v }, `${ROUTE[v]} shipment started`);
    if (a === 'shadd' && sd) { const ids = [...S.shSel].filter(no => (sd.waiting.find(o => o.no === no) || {}).region === el.dataset.r); const r = await shPost(v ? 'shipments/' + v : 'shipments', v ? { add: ids } : { route: el.dataset.r, add: ids }, `${ids.length} added`); if (r) ids.forEach(no => S.shSel.delete(no)); }
    if (a === 'shrm') await shPost('shipments/' + v, { remove: [el.dataset.no] }, `${el.dataset.no} taken out`);
    if (a === 'shdel') { if (!sure(el, 'Delete?')) return; await shPost('shipments/' + v, undefined, 'Shipment deleted', 'DELETE'); }
    if (a === 'shsave') { const f = k => { const i = document.querySelector(`[data-shf="${k}"][data-id="${v}"]`); return i ? i.value.trim() : undefined; }; await shPost('shipments/' + v, { ref: f('ref'), carrier: f('carrier'), kg: f('kg'), cost: f('cost') }, 'Saved'); }
    if (a === 'shprint' && sd) { const s = sd.shipments.find(x => x.id === v); if (s) shPrint(s); }
    if (a === 'shgo' && sd) {
      const s = sd.shipments.find(x => x.id === v), to = el.dataset.s;
      if (!sure(el, to === 'sent' ? `Tell ${s.orders.length} customer${s.orders.length === 1 ? '' : 's'} it’s on the way?` : `Tell ${s.orders.length} customer${s.orders.length === 1 ? '' : 's'} it’s ready?`)) return;
      const f = k => { const i = document.querySelector(`[data-shf="${k}"][data-id="${v}"]`); return i ? i.value.trim() : undefined; };
      const r = await shPost('shipments/' + v, { status: to, ref: f('ref'), carrier: f('carrier'), kg: f('kg'), cost: f('cost') });
      if (r && r.moved) { const m = r.moved; toast(`${m.done.length} order${m.done.length === 1 ? '' : 's'} moved and ${m.told.length ? 'customers told' : 'updated'}${m.failed.length ? `, ${m.failed.length} skipped` : ''}`, !!m.failed.length); delete S.cache.orders; }
    }
    if (a === 'codechk') { const i = $('#pcode'), val = (i && i.value || '').replace(/\D/g, ''); if (val.length !== 4) { toast('Type the 4-digit code', true); if (i) i.focus(); return; } el.disabled = true; await updateOrder({ checkCode: val }, 'Code matches. Marked collected'); el.disabled = false; }
  });
  document.addEventListener('input', e => {
    const t = e.target, d = S.cache.store;
    if (t.dataset.st && d) { S.sd.set[t.dataset.st] = t.value; stBar(d); stPreviewSoon(); }
    if (t.dataset.kg && d) { S.sd.kg[t.dataset.kg] = t.value; stBar(d); stPreviewSoon(); }
    if (t.id === 'kgq' && d) { S.kgq = t.value; $('#kgl').innerHTML = stKgList(d); }
    if (t.dataset.run && d) { const [k, f] = t.dataset.run.split(':'); S.sd.runs[k][f] = t.value; const r = S.sd.runs[k], n = $(`[data-runn="${k}"]`); if (n && +r.min >= 1 && +r.max >= +r.min) { const x = nextRun({ cut: +r.cut, dep: +r.dep, min: +r.min, max: +r.max }); n.innerHTML = `Next: order by <b>${dshort(x.cut)}</b>, leaves ${dshort(x.dep)}, ready ${dshort(x.a)} to ${dshort(x.b)}.`; } stBar(d); }
    if (t.dataset.ann && d) { S.sd.ann[t.dataset.ann] = t.value; if (t.dataset.ann === 'text') { const n = $('#ann-n'); if (n) n.textContent = t.value.length + '/90'; if (t.value && !S.sd.ann.on) { S.sd.ann.on = true; const g = document.querySelector('[data-act=anntog]'); if (g) g.setAttribute('aria-checked', 'true'); } } $('#annpre').innerHTML = stStrip('ann'); stBar(d); }
    if (t.dataset.pz && d) { S.sd.pause.msg = t.value; $('#pzpre').innerHTML = stStrip('pause'); stBar(d); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.shsel) { if (t.checked) S.shSel.add(t.dataset.shsel); else S.shSel.delete(t.dataset.shsel); if (S.cache.ship) { const y = scrollY; paint(VIEWS.ship.render(S.cache.ship), false); scrollTo(0, y); } }
    if (t.dataset.run && t.tagName === 'SELECT') t.dispatchEvent(new Event('input', { bubbles: true }));
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'pcode') { const b = document.querySelector('[data-act=codechk]'); if (b) b.click(); } });
  addEventListener('beforeunload', e => { const d = S.cache.store; if (S.tab === 'store' && d && S.sd && stDirty(d).n) { e.preventDefault(); e.returnValue = ''; } });

  /* ===================== v21: gift-bag payments by hand, and Finds (what shoppers couldn't find, found) ===================== */
  Object.assign(ERRS, {
    payment_not_found: 'That payment was already confirmed or cancelled', already_done: 'Already confirmed', no_email: 'This sender has no email on their account',
    add_a_photo: 'Add at least one photo', bad_photo: 'Upload the photo, or paste an image address from the shop you found it in', bad_price: 'Type the lira price, e.g. 1249.90',
    bad_category: 'Pick a category', offer_not_found: 'That item was removed', request_not_found: 'That request was removed'
  });
  const _counts21 = counts;
  counts = function () { const c = _counts21(); c.bags = (S.sum && S.sum.bagsWaiting) || 0; return c; };

  /* ---------- Gift bags ---------- */
  const bagWa = (b, w, info) => wa(b.phone, `Hello ${first(b.from)}, thanks for setting up a Nyasa202 bag for ${b.to.name}. To pay ${w.cur} ${w.amount}:${info ? '\n' + info : ' reply here and we’ll send the details.'}\nPlease use ${b.id} as the reference. We switch the bag on as soon as it lands.`);
  VIEWS.bags = {
    load: async () => { const r = await api('GET', 'bags'); return { bags: r.bags, payInfo: r.payInfo || '', rates: (S.sum && S.sum.rates) || {} }; },
    render: ({ bags, payInfo, rates }) => {
      const wait = []; bags.forEach(b => (b.waiting || []).forEach(w => wait.push({ b, w })));
      wait.sort((x, y) => (y.w.says - x.w.says) || (x.w.created - y.w.created));
      const waitHtml = wait.length ? `<section class="card bw"><h2>${I('clock')}Waiting for payment <span class="tag">${wait.length}</span></h2><p class="muted small" style="margin:-6px 0 14px">Check the money landed, then tap Payment received. The bag switches on and the sender gets the link by email.</p>
        <div class="bw-list">${wait.map(({ b, w }, i) => { const link = bagWa(b, w, payInfo); return `<div class="bw-row ${w.says ? 'says' : ''}" style="--i:${i}">
          <div class="bw-amt"><b class="mono">${esc(w.cur)} ${num(w.amount, 2)}</b><small>${b.status === 'active' ? 'Top-up' : 'New bag'}</small></div>
          <div class="bw-who"><b>${esc(b.from)} → ${esc(b.to.name)}</b><small><span class="mono">${esc(b.id)}</span> · asked ${ago(w.created)}${b.email ? ' · ' + esc(b.email) : ''}</small>${w.says ? `<span class="st ready">${I('check')}Says they paid${w.sat ? ' ' + ago(w.sat) : ''}${w.sref ? ' · ref ' + esc(w.sref) : ''}</span>` : ''}</div>
          <div class="bw-acts"><label class="bw-in"><span class="muted small">Got</span><input class="in mono" type="number" step="0.01" min="1" data-bwamt="${esc(w.id)}" value="${esc(w.amount)}" aria-label="Amount received"><span class="muted small">${esc(w.cur)}</span></label>
            <button class="btn pri sm" data-act="bwok" data-v="${esc(b.id)}" data-p="${esc(w.id)}">${I('check')}Payment received</button>
            <span class="bw-more">${b.email ? `<button class="btn sm" data-act="bwmail" data-v="${esc(b.id)}" title="Email them how to pay again">${I('mail')}How to pay</button>` : ''}${link ? `<a class="btn sm" href="${link}" target="_blank" rel="noopener" title="Message on WhatsApp">${I('wa')}</a>` : ''}<button class="btn ghost sm" data-act="bwno" data-v="${esc(b.id)}" data-p="${esc(w.id)}" title="It isn't coming">${I('x')}</button></span></div></div>`; }).join('')}</div></section>` : '';
      const infoHtml = `<section class="card bpi ${payInfo ? '' : 'warn'}"><h2>${I('card')}How senders pay you</h2><p class="muted small" style="margin:-6px 0 12px">${payInfo ? 'Senders see this right after they set up a bag, and in their email.' : 'Not set yet, so senders are told to message you on WhatsApp. Add your bank, Wise or mobile money details and they can pay straight away.'}</p>
        <textarea id="bpi" class="in" rows="4" maxlength="600" placeholder="Bank transfer: Nyasa202, Bank name, account number&#10;Or Wise / Mukuru / Airtel Money: number&#10;Use your bag number as the reference" ${canEdit() ? '' : 'disabled'}>${esc(payInfo)}</textarea>
        <div class="line" style="margin-top:10px;justify-content:space-between"><span class="muted small" id="bpin">${payInfo.length}/600</span>${canEdit() ? `<button class="btn pri sm" data-act="bpisave">${I('check')}Save</button>` : '<span class="muted small">Only the owner or a manager can change this</span>'}</div></section>`;
      return `<div class="ph"><div><span class="eyebrow">Send a bag home</span><h1>Gift bags</h1><p class="sub">${wait.length ? `${wait.length} waiting for payment. ` : ''}Balances in dollars. A payout records money you sent back to the sender by hand.</p></div></div>
      ${waitHtml}${infoHtml}
      ${bags.length ? `<div class="tw"><table class="t"><thead><tr><th>Bag</th><th>From → to</th><th>Allowance</th><th>Balance</th><th>Status</th><th></th></tr></thead><tbody>${bags.map(b => `<tr><td data-l="Bag"><span class="mono">${esc(b.id)}</span><br><small class="muted">${dt(b.created)}</small></td><td data-l="From → to">${esc(b.from)} → <b>${esc(b.to.name)}</b><br><small class="muted">${esc(b.to.rel || '')} · ${esc(b.to.wa || '')}</small></td><td data-l="Allowance">${esc(b.cur)} ${esc(b.amt)} ${b.freq === 'month' ? 'monthly' : 'once'}${b.paused ? ' · paused' : ''}</td><td data-l="Balance"><b class="mono">$${b.balanceUsd.toFixed(2)}</b>${rates[b.cur] && b.cur !== 'USD' ? `<br><small class="muted">≈ ${esc(b.cur)} ${(b.balanceUsd * rates[b.cur]).toFixed(2)}</small>` : ''}</td><td data-l="Status">${pill(b.status === 'awaiting_payment' ? 'awaiting_payment' : b.status === 'active' ? 'ready' : b.status, b.status === 'awaiting_payment' ? 'Waiting for payment' : b.status === 'active' ? 'Live' : b.status.replace('_', ' '))}</td><td data-l="Payout">${b.balanceUsd > 0 ? `<span class="line"><input class="in mono" style="width:90px" type="number" step="0.01" min="0" max="${b.balanceUsd}" data-payout="${esc(b.id)}" placeholder="$"><button class="btn sm" data-act="payout" data-v="${esc(b.id)}">Pay out</button></span>` : ''}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${I('gift')}<b>No gift bags yet</b><span>When someone abroad sets up a bag for family, it shows here.</span></div>`}`;
    }
  };

  /* ---------- Finds: what shoppers asked for or searched without luck, found and added ---------- */
  const SUBS = { women: 'dresses, tops, bottoms', modest: 'abayas, hijabs', men: 'shirts, suits, jeans', kids: 'girls, boys, baby', shoes: 'heels, sneakers, bags', beauty: 'skincare, makeup, hair', acc: 'watches, jewellery, eyewear', home: 'kitchen, bedding, decor', sports: 'gym, outdoor', tech: 'chargers, audio, storage', auto: 'holders, interior, care', gifts: 'cute, mugs, party', hobby: 'games, crafts, music' };
  const CATL = { women: 'Women', modest: 'Modest wear', men: 'Men', kids: 'Kids and baby', shoes: 'Shoes and bags', beauty: 'Beauty', acc: 'Accessories', home: 'Home and living', sports: 'Sports', tech: 'Tech and gadgets', auto: 'Car and motor', gifts: 'Gifts and cute finds', hobby: 'Hobbies and play' };
  const SZL = { '': 'No sizes', W: 'Women XS–XL', M: 'Men S–XXL', WN: 'EU 36–44', SH: 'Shoes 36–41', MSH: 'Shoes 40–45', K: 'Kids 2–11y', custom: 'My own list' };
  const fqOf = r => String(r.descr || '').replace(/^Searched for:\s*/i, '').trim();
  VIEWS.found = {
    load: async () => { const [o, rq] = await Promise.all([api('GET', 'offers'), api('GET', 'requests')]); return { ...o, requests: (rq.requests || []).filter(r => ['new', 'looking'].includes(r.status)) }; },
    render: d => {
      const asks = d.requests, zero = (d.zero || []).filter(z => !d.offers.some(o => { const hay = ((o.q || '') + ' ' + o.name + ' ' + (o.brand || '')).toLowerCase(); return z.q.split(/\s+/).every(w => hay.includes(w)); }));
      return `<div class="ph"><div><span class="eyebrow">Never a dead end</span><h1>Finds</h1><p class="sub">What shoppers asked for or searched without luck. Find it, add it here, and they get a message with a photo and a link. Add the good ones to the shop for everyone.</p></div><div><button class="btn pri" data-act="ofnew">${I('plus')}Add an item</button></div></div>
        <div class="cols">
          <div>
            <section class="card"><h2>${I('sparkle')}Asked for <span class="tag">${asks.length}</span></h2>${asks.length ? `<div class="list">${asks.map((r, i) => `<div class="row fq" style="--i:${i}"><span class="fq-ic">${r.photo ? `<img src="${safeImg(r.photo)}" alt="">` : I('search')}</span><span><span class="t"><b>${esc(fqOf(r) || 'See the link')}</b></span><span class="m" style="display:block">${esc(r.name)} · <span class="mono">${esc(r.id)}</span> · ${ago(r.created)}${r.budget ? ' · ' + esc(r.budget) : ''}${r.size ? ' · size ' + esc(r.size) : ''}${r.link ? ` · <a href="${esc(safeUrl(r.link))}" target="_blank" rel="noopener">their link</a>` : ''}</span></span><span class="r"><button class="btn pri sm" data-act="offor" data-v="${esc(r.id)}">${I('check')}Found it</button></span></div>`).join('')}</div>` : `<div class="empty sm">${I('check')}<b>Nothing waiting</b><span>When a shopper taps “Find it for me”, it lands here.</span></div>`}</section>
            <section class="card"><h2>${I('search')}Searched, found nothing <span class="muted small">last 14 days</span></h2>${zero.length ? `<div class="fz">${zero.map(z => `<button class="chip-f fz-c" data-act="ofzero" data-v="${esc(z.q)}"><b>${esc(z.q)}</b><span class="tag">${z.n}×</span>${z.wait ? `<span class="tag acc">${z.wait} waiting</span>` : ''}</button>`).join('')}</div><p class="muted small" style="margin:12px 0 0">Tap one to add an item for it. It goes straight into the shop and comes up for that search, and anyone waiting gets a message. You also hear about it in Telegram when 5 or more searches in a week find nothing.</p>` : `<p class="muted small">Every search found something. Nice.</p>`}</section>
          </div>
          <section class="card"><h2>${I('tag')}Added <span class="tag">${d.offers.length}</span></h2>${d.offers.length ? `<div class="ofl">${d.offers.map((o, i) => `<button class="ofc ${o.status === 'off' ? 'off' : ''}" data-act="ofedit" data-v="${esc(o.id)}" style="--i:${i}"><span class="ofc-ph"><img src="${esc(o.img[0])}&w=400" alt="" loading="lazy"></span><span class="ofc-t"><b>${esc(o.name)}</b><small>${o.px ? esc(o.px.MW) + ' · ' + esc(o.px.ZW) : ''}</small><span class="ofc-m">${pill(o.scope === 'all' ? 'ready' : 'quoted', o.scope === 'all' ? 'In the shop' : 'For one shopper')}${o.status === 'off' ? pill('cancelled', 'Hidden') : ''}${o.sold ? `<span class="tag">${o.sold} sold</span>` : ''}</span></span></button>`).join('')}</div>` : `<div class="empty sm">${I('tag')}<b>Nothing added yet</b><span>Items you add show up in the shop like any other.</span></div>`}</section>
        </div>`;
    }
  };
  // the editor: photos, name, price in lira and weight; the shop price shows as you type
  function ofForm(o) {
    S.of = { id: o.id || '', rq: o.rq || '', photos: (o.img || []).slice(0, 4), scope: o.scope || 'all', status: o.status || 'live' };
    const szk = o.sizes ? (Object.keys(SZL).find(k => k && k !== 'custom' && (S.sizeSets || {})[k] && S.sizeSets[k].join('|') === o.sizes.join('|')) || 'custom') : '';
    const v = (k, d = '') => esc(o[k] != null ? o[k] : d);
    openDrawer(`<div class="dh"><div class="top-l"><span class="no">${o.id ? esc(o.id) : o.rq ? 'For ' + esc(o.rq) : 'New item'}</span><button class="x" data-act="close" aria-label="Close">${I('x')}</button></div><h3>${o.id ? 'Edit item' : o.rq ? 'You found it' : 'Add an item'}</h3>${o.who ? `<p class="muted small" style="margin:4px 0 0">${esc(o.who)} asked for: <b>${esc(o.q || '')}</b></p>` : ''}</div>
      <div class="dsec enter of-f">
        <section class="card"><h2>${I('camera')}Photos <span class="muted small">up to 4, first one leads</span></h2><div class="of-ph" id="ofph"></div>
          <div class="line" style="gap:8px;flex-wrap:wrap"><label class="btn sm">${I('upload')}Upload<input type="file" accept="image/*" multiple id="ofup" hidden></label><input class="in" id="ofurl" placeholder="…or paste an image address" style="flex:1;min-width:180px"><button class="btn sm" data-act="ofurl">${I('plus')}Add</button></div></section>
        <section class="card">
          <div class="fld"><label for="of-n">Name shoppers see</label><input id="of-n" class="in" maxlength="80" value="${v('name')}" placeholder="SanDisk 1TB portable SSD"></div>
          <div class="cols even"><div class="fld"><label for="of-b">Brand <span class="muted">(optional)</span></label><input id="of-b" class="in" maxlength="40" value="${v('brand')}"></div>
            <div class="fld"><label for="of-c">Category</label><select id="of-c" class="in">${Object.keys(CATL).map(k => `<option value="${k}" ${o.cat === k ? 'selected' : ''}>${CATL[k]}</option>`).join('')}</select></div></div>
          <div class="cols even"><div class="fld"><label for="of-s">Aisle <span class="muted">(optional)</span></label><input id="of-s" class="in" maxlength="30" value="${v('sub')}" placeholder="tech"></div>
            <div class="fld"><label for="of-q">Comes up when people search <span class="muted">(words)</span></label><input id="of-q" class="in" maxlength="80" value="${v('q')}" placeholder="ssd 1tb sandisk storage"></div></div>
          <div class="cols even"><div class="fld"><label for="of-p">Price in lira (₺)</label><input id="of-p" class="in mono" type="number" step="0.01" min="20" value="${v('base')}" placeholder="2499.90"></div>
            <div class="fld"><label for="of-k">Weight packed (kg)</label><input id="of-k" class="in mono" type="number" step="0.01" min="0.02" value="${v('kg', '0.3')}"></div></div>
          <div class="of-px" id="ofpx"><span class="muted small">Type the price and weight to see the shop price</span></div>
          <div class="cols even"><div class="fld"><label for="of-d">Deal % <span class="muted">(optional)</span></label><input id="of-d" class="in mono" type="number" min="0" max="60" value="${v('deal', '')}" placeholder="0"></div>
            <div class="fld"><label for="of-z">Sizes</label><select id="of-z" class="in">${Object.keys(SZL).map(k => `<option value="${k}" ${szk === k ? 'selected' : ''}>${SZL[k]}</option>`).join('')}</select></div></div>
          <div class="fld" id="of-zc" ${szk === 'custom' ? '' : 'hidden'}><label for="of-zl">Sizes, separated by commas</label><input id="of-zl" class="in" value="${esc((o.sizes || []).join(', '))}" placeholder="128GB, 256GB"></div>
          <div class="fld"><label for="of-col">Colours, separated by commas <span class="muted">(optional)</span></label><input id="of-col" class="in" value="${esc((o.colors || []).map(c => Array.isArray(c) ? c[0] : c).filter(c => c !== 'As shown').join(', '))}" placeholder="Black, Grey"></div>
          <div class="fld"><label for="of-de">Short description <span class="muted">(optional)</span></label><textarea id="of-de" class="in" rows="2" maxlength="300">${v('desc')}</textarea></div>
          <div class="fld"><label for="of-l">Where you found it <span class="muted">(team only, never shown in the shop)</span></label><input id="of-l" class="in" value="${v('link')}" placeholder="https://…"></div>
        </section>
        <section class="card"><label class="row shrow" style="cursor:pointer"><span><b>Add to the shop for everyone</b><small class="muted" style="display:block">Off: only ${o.rq ? 'the shopper who asked' : 'people with the link'} see it.</small></span><button type="button" class="tgl" role="switch" aria-checked="${S.of.scope === 'all'}" data-act="ofscope"></button></label>
          ${o.id ? `<label class="row shrow" style="cursor:pointer;margin-top:10px"><span><b>Show it</b><small class="muted" style="display:block">Off hides it everywhere. Bags that hold it can't check out.</small></span><button type="button" class="tgl" role="switch" aria-checked="${S.of.status === 'live'}" data-act="ofstatus"></button></label>` : ''}</section>
        <div class="of-bar"><button class="btn pri" data-act="ofsave">${I('check')}${o.id ? 'Save' : o.rq ? 'Add it and tell them' : 'Add to the shop'}</button>${o.id ? `<a class="btn" href="/#p-${esc(o.id)}" target="_blank" rel="noopener">${I('eye')}See it in the shop</a>` : ''}</div>
      </div>`, 'of');
    ofPhotos(); ofPrice();
  }
  function ofPhotos() {
    const el = $('#ofph'); if (!el) return;
    el.innerHTML = S.of.photos.length ? S.of.photos.map((u, i) => `<span class="of-pi" style="--i:${i}"><img src="${esc(u.startsWith('/i/') ? u + (u.includes('?') ? '&' : '?') + 'w=400' : u)}" alt="">${i ? `<button class="of-up" data-act="ofleft" data-v="${i}" aria-label="Move left">${I('left')}</button>` : '<span class="of-lead">Cover</span>'}<button class="of-x" data-act="ofrm" data-v="${i}" aria-label="Remove">${I('x')}</button></span>`).join('') : `<span class="muted small">No photos yet</span>`;
  }
  let ofT = null;
  function ofPrice() {
    clearTimeout(ofT); ofT = setTimeout(async () => {
      const b = +($('#of-p') || {}).value, k = +($('#of-k') || {}).value, el = $('#ofpx'); if (!el) return;
      if (!(b > 0 && k > 0)) { el.innerHTML = '<span class="muted small">Type the price and weight to see the shop price</span>'; return; }
      try { const r = await api('POST', 'offers/preview', { base: b, kg: k, deal: +($('#of-d') || {}).value || 0, cat: ($('#of-c') || {}).value }); if (r.px) el.innerHTML = `<span class="ofpx-l">Shop price</span><b class="mono">${esc(r.px.MW)}</b><span class="muted">Malawi</span><b class="mono">${esc(r.px.ZW)}</b><span class="muted">Zimbabwe</span>`; } catch (e) {}
    }, 280);
  }
  // photos are shrunk in the browser before upload so the database stays light
  const shrink = f => new Promise((res, rej) => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { const s = Math.min(1, 1000 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', .84)); }; im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('bad image')); }; im.src = u; });
  document.addEventListener('change', async e => {
    if (e.target.id === 'ofup') { for (const f of [...e.target.files].slice(0, 4 - S.of.photos.length)) { try { S.of.photos.push(await shrink(f)); } catch (x) { toast('That file isn’t a photo', true); } } e.target.value = ''; ofPhotos(); }
    if (e.target.id === 'of-z') { const c = $('#of-zc'); if (c) c.hidden = e.target.value !== 'custom'; }
    if (['of-c', 'of-d'].includes(e.target.id)) ofPrice();
  });
  document.addEventListener('input', e => {
    if (['of-p', 'of-k', 'of-d'].includes(e.target.id)) ofPrice();
    if (e.target.id === 'bpi') { const n = $('#bpin'); if (n) n.textContent = e.target.value.length + '/600'; }
  });
  const ofOpen = async (seed) => { if (!S.sizeSets) S.sizeSets = { W: ['XS', 'S', 'M', 'L', 'XL'], M: ['S', 'M', 'L', 'XL', 'XXL'], WN: ['36', '38', '40', '42', '44'], SH: ['36', '37', '38', '39', '40', '41'], MSH: ['40', '41', '42', '43', '44', '45'], K: ['2–3y', '4–5y', '6–7y', '8–9y', '10–11y'] }; ofForm(seed); };

  document.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]'); if (!el) return; const a = el.dataset.act, v = el.dataset.v;
    /* gift bags */
    if (a === 'bwok') {
      const inp = document.querySelector(`[data-bwamt="${el.dataset.p}"]`), amt = +(inp && inp.value);
      if (!(amt > 0)) { toast('Type the amount that arrived', true); return; }
      if (!sure(el, `Confirm ${amt.toFixed(2)} arrived?`)) return;
      el.disabled = true; const r = await act(() => api('POST', `bags/${v}/received`, { pay: el.dataset.p, amount: amt }), 'Done. The bag is on and the sender has the link');
      if (r) { const row = el.closest('.bw-row'); if (row) row.classList.add('bw-done'); S.sum = null; setTimeout(refresh, 650); } else el.disabled = false;
    }
    if (a === 'bwmail') { el.disabled = true; await act(() => api('POST', `bags/${v}/remind`), 'Emailed them how to pay'); el.disabled = false; }
    if (a === 'bwno') { if (!sure(el, 'Not coming?')) return; const r = await act(() => api('POST', `bags/${v}/pays/${el.dataset.p}/cancel`), 'Cleared'); if (r) { S.sum = null; refresh(); } }
    if (a === 'bpisave') { const t = $('#bpi').value; el.disabled = true; const r = await act(() => api('POST', 'store', { payInfo: t }), 'Saved. Senders see it from now on'); el.disabled = false; if (r) { delete S.cache.store; refresh(); } }
    /* finds */
    if (a === 'ofnew') ofOpen({});
    if (a === 'ofzero') ofOpen({ q: v, name: v.replace(/^./, c => c.toUpperCase()), scope: 'all' });
    if (a === 'offor') { const d = S.cache.found, r = d && d.requests.find(x => x.id === v); ofOpen({ rq: v, q: r ? fqOf(r) : '', who: r ? r.name : '', name: r ? fqOf(r).replace(/^./, c => c.toUpperCase()).slice(0, 80) : '', scope: 'one' }); }
    if (a === 'ofedit') { const d = S.cache.found, o = d && d.offers.find(x => x.id === v); if (o) ofOpen(o); }
    if (a === 'ofscope') { S.of.scope = S.of.scope === 'all' ? 'one' : 'all'; el.setAttribute('aria-checked', S.of.scope === 'all'); }
    if (a === 'ofstatus') { S.of.status = S.of.status === 'live' ? 'off' : 'live'; el.setAttribute('aria-checked', S.of.status === 'live'); }
    if (a === 'ofurl') { const i = $('#ofurl'), u = i.value.trim(); if (!/^https:\/\//.test(u)) { toast('Paste a full image address starting with https://', true); return; } if (S.of.photos.length >= 4) { toast('Four photos at most', true); return; } S.of.photos.push(u); i.value = ''; ofPhotos(); }
    if (a === 'ofrm') { S.of.photos.splice(+v, 1); ofPhotos(); }
    if (a === 'ofleft') { const i = +v, p = S.of.photos; [p[i - 1], p[i]] = [p[i], p[i - 1]]; ofPhotos(); }
    if (a === 'ofsave') {
      const g = id => ($('#' + id) || {}).value || '', z = g('of-z');
      const body = { id: S.of.id || undefined, rq: S.of.rq || undefined, name: g('of-n'), brand: g('of-b'), cat: g('of-c'), sub: g('of-s'), q: g('of-q'), base: +g('of-p'), kg: +g('of-k'), deal: +g('of-d') || 0,
        sizes: z === 'custom' ? g('of-zl').split(',').map(s => s.trim()).filter(Boolean) : z || null, colors: g('of-col').split(',').map(s => s.trim()).filter(Boolean), desc: g('of-de'), link: g('of-l'), scope: S.of.scope, status: S.of.status, photos: S.of.photos };
      if (!body.name) { toast('Give it a name', true); $('#of-n').focus(); return; }
      if (!body.photos.length) { toast('Add at least one photo', true); return; }
      el.disabled = true; el.innerHTML = '<span class="spin"></span>Saving…';
      const r = await act(() => api('POST', 'offers', body));
      if (r) toast(r.told ? `Added. ${r.told} ${r.told === 1 ? 'shopper who searched for it was' : 'shoppers who searched for it were'} told` : S.of.rq && !S.of.id ? 'Added. They’ve been told it’s ready' : 'Saved. It’s in the shop');
      el.disabled = false; el.innerHTML = `${I('check')}Save`;
      if (r) { closeDrawer(); delete S.cache.found; S.sum = null; go('found', { force: true }); }
    }
  });
  /* ===================== v23: Searches (what shoppers look for, signed in or not), next round, problems ===================== */
  Object.assign(ERRS, { bad_query: 'Type a search term first' });
  const DEPT = { women: 'Women', modest: 'Modest wear', men: 'Men', kids: 'Kids and baby', shoes: 'Shoes and bags', beauty: 'Beauty', acc: 'Accessories', home: 'Home and living', sports: 'Sports', tech: 'Tech and gadgets', auto: 'Car and motor', gifts: 'Gifts', hobby: 'Hobbies and play', other: 'Not sure yet' };
  const sqState = r => r.now === 0 ? ['none', 'Shop has nothing'] : r.now < 3 ? ['few', `Only ${r.now}`] : ['ok', `${r.now} in shop`];
  const trendOf = r => { if (!r.prev) return r.n >= 3 ? `<span class="sq-up">${I('up')}new</span>` : ''; const d = Math.round((r.n - r.prev) / r.prev * 100); return d >= 20 ? `<span class="sq-up">${I('up')}${d}%</span>` : d <= -20 ? `<span class="sq-down">${I('down')}${-d}%</span>` : ''; };
  const sqCsv = d => {
    const rows = [['search', 'department', 'searches', 'previous period', 'people', 'not signed in %', 'shop has now', 'waiting to hear', 'next round']].concat(d.terms.map(r => [r.q, DEPT[r.cat] || r.cat, r.n, r.prev, r.people ?? '', r.guest ?? '', r.now, r.waiting, r.next ? 'yes' : '']));
    return rows.map(r => r.map(v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v).join(',')).join('\n');
  };
  const sqSeg = (act, cur, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-act="${act}" data-v="${v}" aria-pressed="${cur === v}">${esc(l)}</button>`).join('')}</div>`;
  VIEWS.searches = {
    load: async () => api('GET', `searches?days=${S.sqd || 30}${S.sqr ? '&reg=' + S.sqr : ''}`),
    render: d => {
      S.sqData = d;
      const f = S.sqf || 'all', dep = S.sqc || '';
      const terms = d.terms.filter(r => (!dep || r.cat === dep) && (f === 'all' || (f === 'none' && r.now === 0) || (f === 'few' && r.now > 0 && r.now < 3) || (f === 'ok' && r.now >= 3) || (f === 'next' && r.next)));
      const max = Math.max(1, ...d.depts.map(x => x.n)), t = d.totals;
      return `<div class="ph"><div><span class="eyebrow">What shoppers look for</span><h1>Searches</h1><p class="sub">Every search in the shop, signed in or not. Mark what to load in the next round; shoppers waiting to hear are told the moment it lands.</p></div>
        <div class="line sq-ctl">${sqSeg('sqd', String(d.days), [['7', '7 days'], ['30', '30 days'], ['90', '90 days']])}${sqSeg('sqr', d.reg || '', [['', 'Both'], ['MW', 'Malawi'], ['ZW', 'Zimbabwe']])}<button class="btn sm" data-act="sqcsv">${I('download')}CSV</button></div></div>
      <div class="kpis">
        <div class="kpi"><small>Searches</small><b>${num(t.searches)}</b><span class="muted small">${num(t.terms)} different things</span></div>
        <div class="kpi"><small>People searching</small><b>${t.people ? num(t.people) : '—'}</b><span class="muted small">${t.guestPct != null ? `${t.guestPct}% not signed in` : 'Counting from today'}</span></div>
        <div class="kpi ${t.unmet ? 'warn' : ''}"><small>Shop had little or nothing</small><b>${num(t.unmet)}</b><span class="muted small">${t.searches ? Math.round(100 * t.unmet / t.searches) : 0}% of searches</span></div>
        <div class="kpi"><small>Waiting to hear</small><b>${num(t.waiting)}</b><span class="muted small">Signed in, or by email</span></div>
      </div>
      <div class="cols even">
        <section class="card"><h2>${I('chart')}By department</h2><p class="muted small" style="margin:-6px 0 12px">Dark: searches the shop answered. Gold: searches it couldn’t (fewer than 3 items). Tap one to filter.</p>
          <div class="sq-deps">${d.depts.length ? d.depts.map(x => `<button class="sq-dep ${dep === x.cat ? 'on' : ''}" data-act="sqc" data-v="${x.cat}"><span class="sq-dl">${esc(DEPT[x.cat] || x.cat)}</span><span class="sq-bar"><i style="width:${Math.round((x.n - x.unmet) / max * 100)}%"></i><i class="u" style="width:${Math.round(x.unmet / max * 100)}%"></i></span><b class="mono">${num(x.n)}</b></button>`).join('') : '<p class="muted">No searches yet in this period.</p>'}</div></section>
        <section class="card sq-next"><h2>${I('flag')}Next round <span class="tag">${d.next.length}</span></h2><p class="muted small" style="margin:-6px 0 12px">What you’ve marked to add next. Copy it into the product round.</p>
          ${d.next.length ? `<ul class="sq-nl">${d.next.map(x => `<li><b>${esc(x.q)}</b><span class="muted small">${esc(DEPT[x.cat] || x.cat)} · ${x.now ? `shop has ${x.now} now` : 'not in the shop yet'}</span><button class="ib sm" data-act="sqnext" data-v="${esc(x.q)}" data-on="0" title="Remove">${I('x')}</button></li>`).join('')}</ul><button class="btn sm" data-act="sqcopy">${I('copy')}Copy the list</button>` : '<p class="muted">Tap the flag on any search below to add it here.</p>'}</section>
      </div>
      <section class="card"><div class="line" style="justify-content:space-between;flex-wrap:wrap;gap:10px"><h2 style="margin:0">${I('search')}What people searched${dep ? ` · ${esc(DEPT[dep] || dep)} <button class="btn ghost sm" data-act="sqc" data-v="">Show all</button>` : ''}</h2>
        ${sqSeg('sqf', f, [['all', 'All'], ['none', 'Nothing in shop'], ['few', 'Only a few'], ['ok', 'Found'], ['next', 'Next round']])}</div>
        ${terms.length ? `<div class="tw"><table class="t sq-t"><thead><tr><th>Search</th><th>Department</th><th class="r">Searches</th><th class="r">People</th><th class="r">Not signed in</th><th>Shop now</th><th class="r">Waiting</th><th></th></tr></thead><tbody>
          ${terms.slice(0, 200).map(r => { const [k, l] = sqState(r); return `<tr><td data-l="Search"><b>${esc(r.q)}</b> ${trendOf(r)}</td><td data-l="Department">${esc(DEPT[r.cat] || r.cat)}</td><td data-l="Searches" class="r mono">${num(r.n)}</td><td data-l="People" class="r mono">${r.people ?? '—'}</td><td data-l="Not signed in" class="r mono">${r.guest != null ? r.guest + '%' : '—'}</td><td data-l="Shop now"><span class="sq-st ${k}">${l}</span></td><td data-l="Waiting" class="r mono">${r.waiting || ''}</td><td><button class="btn sm ${r.next ? 'dark' : ''}" data-act="sqnext" data-v="${esc(r.q)}" data-on="${r.next ? 0 : 1}" ${canEdit() ? '' : 'disabled'}>${I('flag')}${r.next ? 'In next round' : 'Next round'}</button></td></tr>`; }).join('')}
        </tbody></table></div>` : '<p class="muted">Nothing here for this filter.</p>'}</section>
      ${d.oops && d.oops.length ? `<section class="card"><h2>${I('alert')}Problems shoppers hit <span class="muted small">last 14 days</span></h2><p class="muted small" style="margin:-6px 0 12px">Errors the shop showed people, grouped. No names or emails are kept.</p>
        <div class="tw"><table class="t"><thead><tr><th>Where</th><th>What</th><th>Device</th><th class="r">Times</th><th>Last</th></tr></thead><tbody>${d.oops.map(o => `<tr><td data-l="Where">${esc(o.w)}</td><td data-l="What"><span class="mono small">${esc(o.c || '')}</span>${o.m ? `<br><span class="muted small">${esc(o.m)}</span>` : ''}</td><td data-l="Device">${esc(o.ua || '')}</td><td data-l="Times" class="r mono">${o.n}</td><td data-l="Last">${ago(o.last)}</td></tr>`).join('')}</tbody></table></div></section>` : ''}`;
    }
  };
  document.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]'); if (!el) return; const a = el.dataset.act, v = el.dataset.v;
    if (a === 'sqd') { S.sqd = v; S.cache.searches = null; go('searches', { force: true }); }
    else if (a === 'sqr') { S.sqr = v; S.cache.searches = null; go('searches', { force: true }); }
    else if (a === 'sqf') { S.sqf = v; go('searches'); }
    else if (a === 'sqc') { S.sqc = S.sqc === v ? '' : v; go('searches'); }
    else if (a === 'sqnext') { el.disabled = true; await act(() => api('POST', 'searches/next', { q: v, on: el.dataset.on === '1' }), el.dataset.on === '1' ? 'Added to the next round' : 'Removed'); S.cache.searches = null; go('searches', { force: true }); }
    else if (a === 'sqcsv') { const d = S.sqData; if (!d) return; const b = new Blob([sqCsv(d)], { type: 'text/csv' }), u = URL.createObjectURL(b), x = document.createElement('a'); x.href = u; x.download = `nyasa202-searches-${d.days}d.csv`; document.body.appendChild(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); }
    else if (a === 'sqcopy') { const d = S.sqData; if (!d) return; const txt = d.next.map(x => `${x.q} (${DEPT[x.cat] || x.cat})`).join('\n'); try { await navigator.clipboard.writeText(txt); toast('Copied'); } catch (x) { toast('Couldn’t copy here', true); } }
  });
  /* ---------- money: profit on every order and product, the cash position, business expenses ---------- */
  const mpc = (v, d = 0) => v == null || !isFinite(v) ? '—' : (v < 0 ? '−' : '') + Math.abs(v * 100).toFixed(d) + '%';
  const msgn = (v, d = 0) => (v < 0 ? '−' : '') + usd(Math.abs(v), d);
  const mcl = m => m == null ? '' : m < 0 ? 'neg' : m < .12 ? 'thin' : 'pos';
  const mpic = id => /^tr-n/.test(id) ? `<span class="ths"><span><img src="/i/${esc(id)}/1.jpg?w=120" alt="" loading="lazy"></span></span>` : thumbs([id], 1);
  const MKIND = { ads: 'Ads and promotion', wages: 'Wages and helpers', rent: 'Rent and storage', data: 'Phone, data and apps', transport: 'Local transport', packaging: 'Packaging', fees: 'Bank and transfer fees', other: 'Other' };
  const MPARTS = [['supplier', 'Items from Turkey', '#2350D8'], ['cargo', 'Air cargo', '#7A5AF0'], ['duty', 'Duty and VAT', '#C2362F'], ['fees', 'Payment fees', '#B7791F'], ['profit', 'Profit', '#17804F']];
  S.mf = S.mf || { show: 'all', pq: '', psort: 'margin', pn: 40 };
  VIEWS.money = {
    sk: 'cards',
    load: async () => api('GET', 'finance?days=' + (S.mdays || 30)),
    render: d => {
      const T = d.total, B = d.before, F = S.mf, can = S.me && ['owner', 'manager'].includes(S.me.role);
      const split = MPARTS.map(([k, l, c]) => [k, l, c, Math.max(0, T[k] || 0)]), whole = split.reduce((a, x) => a + x[3], 0) || 1;
      const ords = d.orders.filter(o => F.show === 'loss' ? o.profit < 0 : F.show === 'thin' ? o.margin != null && o.margin < .12 : F.show === 'est' ? o.est : true);
      const W = 720, H = 180, mx = Math.max(1, ...d.daily.map(x => x.sales)), bw = W / d.daily.length;
      const C = d.cash;
      return `<div class="ph"><div><span class="eyebrow">Grow</span><h1>Money</h1><p class="sub">What the shop earns after every cost, order by order and item by item. Dollars at each order’s own rate. Figures marked <span class="tag">est.</span> use the catalogue price and the freight rate until you type what you paid on the order and the freight bill on its shipment.</p></div>
        <div class="seg">${[[7, '7 days'], [30, '30 days'], [90, '90 days'], [365, 'A year']].map(([n, l]) => `<button data-mact="days" data-v="${n}" aria-pressed="${(S.mdays || 30) === n}">${l}</button>`).join('')}</div></div>
      <div class="kpis stg"><div class="kpi" style="--i:0"><small>Sales</small><b>${usd(T.sales)}</b>${deltaTag(T.sales, B.sales)}</div>
        <div class="kpi" style="--i:1"><small>Costs</small><b>${usd(T.cost)}</b><span class="delta">items, cargo, duty and fees</span></div>
        <div class="kpi" style="--i:2"><small>Profit on orders</small><b class="${T.profit < 0 ? 'neg' : ''}">${msgn(T.profit, Math.abs(T.profit) < 100 ? 2 : 0)}</b>${deltaTag(T.profit, B.profit)}</div>
        <div class="kpi" style="--i:3"><small>Margin</small><b>${mpc(T.margin, 1)}</b><span class="delta">of every sale · ${mpc(T.markup)} on cost</span></div></div>
      <div class="kpis stg" style="margin-top:-4px"><div class="kpi" style="--i:4"><small>Paid orders</small><b>${T.n}</b>${deltaTag(T.n, B.n)}</div>
        <div class="kpi" style="--i:5"><small>Average order</small><b>${usd(T.aov, 2)}</b><span class="delta">${usd(T.perOrder, 2)} profit each</span></div>
        <div class="kpi" style="--i:6"><small>Business expenses</small><b>${usd(d.expenses.total)}</b><span class="delta">${d.expenses.list.length} in this period</span></div>
        <div class="kpi" style="--i:7"><small>Net profit</small><b class="${d.net < 0 ? 'neg' : ''}">${msgn(d.net, Math.abs(d.net) < 100 ? 2 : 0)}</b>${deltaTag(d.net, d.netPrev)}</div></div>
      ${T.n ? `<section class="card" style="margin-bottom:18px"><h2>${I('wallet')}Where each dollar of sales goes</h2>
        <div class="mbar" role="img" aria-label="${split.map(x => `${x[1]} ${mpc(x[3] / whole)}`).join(', ')}">${split.filter(x => x[3] > 0).map(([k, l, c, v]) => `<i style="flex:${v};background:${c}" title="${esc(l)} ${usd(v)}"></i>`).join('')}</div>
        <div class="mleg">${split.map(([k, l, c, v]) => `<span><i style="background:${c}"></i>${esc(l)} <b>${usd(v)}</b> <span class="muted">${mpc(v / whole)}</span></span>`).join('')}</div>
        ${T.est ? `<p class="muted small" style="margin:10px 0 0">${I('info')} ${T.est} of ${T.n} orders still use estimates. Type what you paid on each order (Orders → open one → Cost) and the freight bill on each shipment, and these become exact.</p>` : ''}</section>` : ''}
      <section class="card" style="margin-bottom:18px"><h2>${I('card')}Where the money is now</h2>
        <div class="mcash">
          <div><small>Waiting for customers to pay</small><b>${usd(C.toCollect.usd)}</b><span>${C.toCollect.n} order${C.toCollect.n === 1 ? '' : 's'} in the last 30 days</span></div>
          <div><small>Second payments still owed</small><b>${usd(C.restDue.usd)}</b><span>${C.restDue.n} order${C.restDue.n === 1 ? '' : 's'} paid in two parts</span></div>
          <div class="hot"><small>Needed now to buy paid orders</small><b>${usd(C.toBuy.usd)}</b><span>about ₺${num(C.toBuy.lira)} for ${C.toBuy.n} order${C.toBuy.n === 1 ? '' : 's'}, plus ${usd(C.toBuy.cargo)} cargo later</span></div>
          <div><small>On their way to customers</small><b>${usd(C.moving.sales)}</b><span>${C.moving.n} order${C.moving.n === 1 ? '' : 's'} · ${msgn(C.moving.profit)} profit to come${C.moving.cargo ? ` · set aside ${usd(C.moving.cargo)} for cargo` : ''}</span></div>
          <div><small>Held for gift bags</small><b>${usd(C.bagsHeld)}</b><span>family money not spent yet; it isn’t yours to spend</span></div>
        </div></section>
      <section class="card" style="margin-bottom:18px"><h2>${I('chart')}Sales and profit per day</h2><div class="chart"><svg viewBox="-34 -6 ${W + 40} ${H + 26}" role="img" aria-label="Sales and profit per day">
        ${[0, .5, 1].map(f => `<line class="gl-l" x1="0" x2="${W}" y1="${(H - f * (H - 20)).toFixed(1)}" y2="${(H - f * (H - 20)).toFixed(1)}"/><text class="ax" x="-6" y="${(H - f * (H - 20) + 4).toFixed(1)}" text-anchor="end">${f ? '$' + num(mx * f) : '0'}</text>`).join('')}
        ${d.daily.map((x, i) => { const h = x.sales / mx * (H - 20), p = Math.max(0, x.profit) / mx * (H - 20); return `<rect class="b" x="${(i * bw + 1).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${Math.max(1, bw - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="2"><title>${x.d}: ${usd(x.sales)} sales, ${msgn(x.profit)} profit</title></rect><rect x="${(i * bw + 1).toFixed(1)}" y="${(H - p).toFixed(1)}" width="${Math.max(1, bw - 2).toFixed(1)}" height="${p.toFixed(1)}" rx="2" fill="#17804F" opacity=".85"/>`; }).join('')}
        <text class="ax" x="0" y="${H + 18}">${esc(d.daily[0].d.slice(5))}</text><text class="ax" x="${W}" y="${H + 18}" text-anchor="end">${esc(d.daily[d.daily.length - 1].d.slice(5))}</text></svg></div>
        <div class="mleg"><span><i style="background:var(--bar)"></i>Sales</span><span><i style="background:#17804F"></i>Profit</span></div></section>
      <section class="card" style="margin-bottom:18px"><h2>${I('box')}Profit on each order <span class="seg" style="margin-left:auto">${[['all', 'All'], ['loss', 'Losing money'], ['thin', 'Under 12%'], ['est', 'Estimated']].map(([k, l]) => `<button data-mact="show" data-v="${k}" aria-pressed="${F.show === k}">${l}</button>`).join('')}</span></h2>
        ${ords.length ? `<div class="tw"><table class="t mt"><thead><tr><th>Order</th><th>Sales</th><th>Items</th><th>Cargo</th><th>Duty and fees</th><th>Profit</th><th>Margin</th></tr></thead><tbody>${ords.map(o => `<tr data-act="open" data-v="${esc(o.id)}" class="rowlink" style="cursor:pointer"><td data-l="Order"><b>${esc(o.id)}</b> ${o.est ? '<span class="tag">est.</span>' : ''}<small class="muted" style="display:block">${dt(o.created)} · ${o.region === 'ZW' ? 'Zimbabwe' : 'Malawi'} · ${o.units} item${o.units === 1 ? '' : 's'}</small></td><td data-l="Sales">${usd(o.sales, 2)}</td><td data-l="Items">${usd(o.supplier, 2)}${o.supplierActual ? '' : '<small class="muted"> est.</small>'}</td><td data-l="Cargo">${usd(o.cargo, 2)}${o.cargoActual ? '' : '<small class="muted"> est.</small>'}</td><td data-l="Duty and fees">${usd(o.duty + o.fees, 2)}</td><td data-l="Profit" class="pl ${mcl(o.margin)}"><b style="font-size:15px">${msgn(o.profit, 2)}</b></td><td data-l="Margin">${mpc(o.margin)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="muted small" style="margin:0">${d.orders.length ? 'No orders match.' : 'No paid orders in this period yet. Profit shows here as soon as one is paid.'}</p>`}</section>
      <div class="cols even"><section class="card"><h2>${I('star')}What sold, and what it earned</h2>
        ${d.products.length ? d.products.slice(0, 25).map(p => `<div class="mrow">${mpic(p.id)}<span class="mnm"><b>${esc(p.name)}</b><small class="muted">${p.units} sold · ${usd(p.sales)} sales</small></span><span class="pl ${mcl(p.margin)}"><b style="font-size:15px">${msgn(p.profit)}</b><small class="muted" style="display:block;text-align:right">${mpc(p.margin)}</small></span></div>`).join('') : '<p class="muted small">Nothing sold in this period.</p>'}</section>
        <section class="card"><h2>${I('grid')}By department</h2>${d.depts.length ? d.depts.map(x => `<div class="hbar"><span>${esc(DEPT[x.cat] || x.cat)}</span><b>${usd(x.sales)} · <span class="${x.profit < 0 ? 'neg' : ''}">${msgn(x.profit)}</span> <span class="muted">${mpc(x.margin)}</span></b><span class="tr"><i style="width:${Math.round(x.sales / Math.max(1, d.depts[0].sales) * 100)}%"></i></span></div>`).join('') : '<p class="muted small">No sales in this period.</p>'}</section></div>
      <section class="card" style="margin:18px 0">${priceCard()}</section>
      <section class="card"><h2>${I('pen')}Business expenses <span class="muted small" style="font-weight:500;margin-left:8px">costs that aren’t part of one order</span></h2>
        ${can ? `<div class="mexp"><input class="in" id="mx-what" maxlength="80" placeholder="What it was, e.g. Facebook ads"><select class="in" id="mx-kind">${Object.entries(MKIND).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select><span class="line" style="gap:6px"><input class="in" id="mx-amt" inputmode="decimal" placeholder="Amount" style="width:120px"><select class="in" id="mx-cur" style="width:auto"><option>USD</option><option>MWK</option><option>TRY</option></select></span><input class="in" type="date" id="mx-day" value="${new Date().toISOString().slice(0, 10)}" style="width:auto"><button class="btn sm go" data-mact="addx">${I('plus')}Add</button></div>` : '<p class="muted small">Owners and managers can add expenses.</p>'}
        ${Object.keys(d.expenses.byKind).length ? `<div class="mleg" style="margin:12px 0">${Object.entries(d.expenses.byKind).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span>${esc(MKIND[k] || k)} <b>${usd(v)}</b></span>`).join('')}</div>` : ''}
        ${d.expenses.list.length ? `<div class="list">${d.expenses.list.map(e => `<div class="item" style="grid-template-columns:1fr auto auto;align-items:center"><span><b>${esc(e.what)}</b><small class="muted" style="display:block">${esc(MKIND[e.kind] || e.kind)} · ${new Date(e.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}${e.cur !== 'USD' ? ` · ${esc(e.cur)} ${num(e.amount, 2)}` : ''}</small></span><b>${usd(e.usd, 2)}</b>${can ? `<button class="btn ghost sm" data-mact="delx" data-v="${e.id}" aria-label="Remove ${esc(e.what)}">${I('trash')}</button>` : '<span></span>'}</div>`).join('')}</div>` : '<p class="muted small" style="margin:8px 0 0">No expenses in this period. Add ads, wages, data bundles and the like to see your real net profit.</p>'}
        <p class="muted small" style="margin:12px 0 0">Net profit = profit on orders ${msgn(T.profit)} − expenses ${usd(d.expenses.total)} = <b>${msgn(d.net)}</b>.</p></section>
      <details class="card" style="margin-top:18px"><summary style="cursor:pointer"><b>How these numbers are worked out</b></summary><div class="muted small" style="margin-top:10px;line-height:1.6">
        <p><b>Sales</b> is what customers paid, turned into dollars at each order’s own rate.</p>
        <p><b>Items from Turkey</b> is the lira you typed on the order, or else the catalogue lira price at today’s rate of ₺${num(d.lira, 2)} to $1.</p>
        <p><b>Air cargo</b> is the order’s share of its shipment’s freight bill by weight, or else its kilos at $${num(d.rates.frTr, 2)} a kilo to Malawi and $${num(d.rates.frZw, 2)} to Zimbabwe (Store settings).</p>
        <p><b>Duty and VAT</b> apply to Zimbabwe when prices include them. <b>Payment fees</b> are ${num(d.fees.MW, 1)}% in Malawi and ${num(d.fees.ZW, 1)}% in Zimbabwe; set the Malawi one in Store settings → Malawi → Payment fees.</p>
        <p><b>Margin</b> is profit as a share of the sale; <b>on cost</b> is profit as a share of what you spent.</p></div></details>`;
    }
  };
  function priceCard() {
    const P = S.mprices;
    if (!P) return `<h2>${I('tag')}Margin on every item in the shop</h2><p class="muted small" style="margin:0 0 12px">What each item sells for today, what it costs you to bring in, and what you keep, before anyone orders it.</p><button class="btn sm" data-mact="prices">${I('chart')}Check every price</button>`;
    const F = S.mf, q = F.pq.trim().toLowerCase();
    let rows = P.rows.filter(r => r.MW && (!q || r.name.toLowerCase().includes(q) || (DEPT[r.cat] || r.cat || '').toLowerCase().includes(q)));
    const key = { margin: r => r.MW[3], profit: r => -r.MW[2], price: r => -r.MW[0] }[F.psort] || (r => r.MW[3]);
    rows = rows.sort((a, b) => key(a) - key(b));
    const shown = rows.slice(0, F.pn);
    return `<h2>${I('tag')}Margin on every item in the shop <span class="seg" style="margin-left:auto">${[['margin', 'Lowest margin'], ['profit', 'Most profit'], ['price', 'Priciest']].map(([k, l]) => `<button data-mact="psort" data-v="${k}" aria-pressed="${F.psort === k}">${l}</button>`).join('')}</span></h2>
      <div class="kpis" style="grid-template-columns:repeat(4,minmax(0,1fr));margin:0 0 14px"><div class="kpi"><small>Items priced</small><b>${num(P.n)}</b></div><div class="kpi"><small>Average margin, Malawi</small><b>${mpc(P.avgMargin, 1)}</b></div><div class="kpi"><small>Under 10% margin</small><b class="${P.low ? 'neg' : ''}">${num(P.low)}</b></div><div class="kpi"><small>Deals at the price floor</small><b>${num(P.floor)}</b><span class="delta">can’t go lower</span></div></div>
      <input class="in" id="mpq" placeholder="Find an item or department" value="${esc(F.pq)}" autocomplete="off" style="margin-bottom:10px">
      <div class="tw"><table class="t mt"><thead><tr><th>Item</th><th>Lira cost</th><th>Malawi price</th><th>Your cost</th><th>You keep</th><th>Margin</th><th>Zimbabwe margin</th></tr></thead><tbody>${shown.map(r => `<tr><td data-l="Item"><span class="mit">${mpic(r.id)}<span style="min-width:0"><b>${esc(r.name)}</b><small class="muted" style="display:block">${esc(DEPT[r.cat] || r.cat)} · ${num(r.kg, 2)} kg${r.deal ? ` · ${r.deal}% deal` : ''}</small></span></span></td><td data-l="Lira cost">₺${num(r.base, 2)}</td><td data-l="Malawi price">${usd(r.MW[0], 2)}</td><td data-l="Your cost">${usd(r.MW[1], 2)}</td><td data-l="You keep" class="pl ${mcl(r.MW[3])}"><b style="font-size:15px">${msgn(r.MW[2], 2)}</b></td><td data-l="Margin">${mpc(r.MW[3])}${r.MW[4] ? ' <span class="tag">floor</span>' : ''}</td><td data-l="Zimbabwe margin">${r.ZW ? mpc(r.ZW[3]) : '—'}</td></tr>`).join('')}</tbody></table></div>
      ${rows.length > shown.length ? `<button class="btn ghost sm" style="margin-top:10px" data-mact="pmore">Show more (${rows.length - shown.length} left)</button>` : ''}
      <p class="muted small" style="margin:10px 0 0">At ₺${num(P.lira, 2)} to $1. Your cost is the item, its air cargo, duty where it applies and payment fees. “Floor” means a deal has reached the lowest price allowed (cost plus 5%).</p>`;
  }
  const mRefresh = () => { delete S.cache.money; go('money', { force: true }); };
  const pRedraw = () => { const c = document.querySelector('[data-mact="psort"]') ? document.querySelector('[data-mact="psort"]').closest('section') : null; if (c) { const f = document.activeElement && document.activeElement.id === 'mpq'; c.innerHTML = priceCard(); if (f) { const i = $('#mpq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } };
  document.addEventListener('click', async e => {
    const el = e.target.closest('[data-mact]'); if (!el) return;
    const a = el.dataset.mact, v = el.dataset.v;
    if (a === 'days') { S.mdays = +v; mRefresh(); }
    if (a === 'show') { S.mf.show = v; if (S.cache.money) paint(VIEWS.money.render(S.cache.money), false); }
    if (a === 'prices') { el.disabled = true; const r = await act(() => api('GET', 'finance/prices')); el.disabled = false; if (r) { S.mprices = r; pRedraw(); const sec = el.closest('section'); if (sec) sec.innerHTML = priceCard(); } }
    if (a === 'psort') { S.mf.psort = v; pRedraw(); }
    if (a === 'pmore') { S.mf.pn += 60; pRedraw(); }
    if (a === 'addx') {
      const b = { what: $('#mx-what').value.trim(), kind: $('#mx-kind').value, amount: $('#mx-amt').value.trim(), cur: $('#mx-cur').value, day: $('#mx-day').value };
      if (!b.what || !b.amount) { toast('Type what it was and how much', true); return; }
      el.disabled = true; const r = await act(() => api('POST', 'expenses', b), 'Expense added'); el.disabled = false; if (r) mRefresh();
    }
    if (a === 'delx') { const r = await act(() => api('DELETE', 'expenses/' + v), 'Removed'); if (r) mRefresh(); }
  });
  document.addEventListener('input', e => { if (e.target && e.target.id === 'mpq') { S.mf.pq = e.target.value; S.mf.pn = 40; pRedraw(); } });

  /* ---------- start ---------- */
  drawNav();
  api('GET', 'whoami?page=' + S.tab).then(async r => {
    S.me = r.me; S.team = r.team; S.notes = r.notes; S.unread = r.unread; applyTheme(); drawCrew(); drawTop();
    const m = $('#bootmsg'); if (m) m.textContent = `Welcome back${r.me.name ? ', ' + first(r.me.name) : ''}`;
    await go(S.tab, { force: true }); bootDone();
  }).catch(() => bootDone());
})();
