(function () {
  var q = new URLSearchParams(location.search), s = q.get('s'), o = (q.get('o') || '').replace(/[^A-Z0-9-]/g, '').slice(0, 12);
  var T = {
    ok: ['Payment received', 'Thank you. We’re buying your things now and will send you a photo before they fly.', '<path d="M8 12.5l3 3 5-6"/><circle cx="12" cy="12" r="9.5"/>'],
    wait: ['Checking your payment', 'If you finished paying, it shows in your orders within a few minutes. Nothing more to do.', '<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3 2"/>'],
    unsub: ['You’re unsubscribed', 'You won’t get store updates from us any more. Order messages still reach you. You can switch updates back on in your account.', '<circle cx="12" cy="12" r="9.5"/><path d="M8 12.5l3 3 5-6"/>'],
    unsubfail: ['That link didn’t work', 'It may be old or cut short. Sign in and turn updates off in your account, or message us on WhatsApp.', '<circle cx="12" cy="12" r="9.5"/><path d="M12 8v5M12 16v.5"/>'],
    fail: ['Payment not completed', 'Nothing was taken. You can try again from your orders, by mobile money or by card.', '<circle cx="12" cy="12" r="9.5"/><path d="M9 9l6 6M15 9l-6 6"/>']
  }, t = T[s] || T.wait;
  document.getElementById('c').className = 'card ' + (s === 'unsub' ? 'ok' : s === 'unsubfail' ? 'fail' : T[s] ? s : 'wait');
  document.getElementById('h').textContent = t[0]; document.getElementById('t').textContent = t[1];
  document.getElementById('m').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + t[2] + '</svg>';
  if (o) document.getElementById('o').textContent = 'ORDER ' + o;
  if (/^unsub/.test(s)) { document.getElementById('s').textContent = ''; document.querySelector('a.btn').setAttribute('href', '/#account'); }
  document.title = 'Nyasa202 · ' + t[0];
})();
