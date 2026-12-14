
/* ===================== 1. utilities, haptics, icons, art ===================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const isPhone = () => window.matchMedia && matchMedia('(max-width: 760px)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const KEY = 'ny202v4:';
const mem = {
  get(k, d) { try { const v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};

/* haptics: vibration where the browser allows it, the iOS switch tap elsewhere; always paired with a visual response */
let hapOn = mem.get('hap', true), iosSw = null;
function buzz(kind = 'light') {
  if (!hapOn) return;
  const pat = { light: 8, medium: 14, heavy: 22, success: [12, 60, 18], error: [30, 50, 30] }[kind] || 8;
  try { if (navigator.vibrate && navigator.vibrate(pat)) return; } catch (e) {}
  try {
    if (!iosSw) { iosSw = document.createElement('label'); iosSw.setAttribute('aria-hidden', 'true'); iosSw.style.cssText = 'position:fixed;left:-200px;top:0;width:1px;height:1px;overflow:hidden;opacity:0'; iosSw.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.appendChild(iosSw); }
    iosSw.click();
  } catch (e) {}
}

const IC = {
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM16.5 16.5L21 21',
  heart: 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z',
  bag: 'M6 7h12l1 13H5zM9 7V6a3 3 0 0 1 6 0v1',
  x: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5',
  right: 'M9 6l6 6-6 6', left: 'M15 6l-6 6 6 6', down: 'M6 9l6 6 6-6', up: 'M6 15l6-6 6 6', arrow: 'M5 12h14M13 6l6 6-6 6',
  truck: 'M2 6h12v10H2zM14 9.5h4.5L22 13v3h-8M5 17.5a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0M15.5 17.5a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0',
  box: 'M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9',
  store: 'M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M10 20v-6h4v6',
  shield: 'M12 3l8 3v6c0 4.6-3.4 8.1-8 9-4.6-.9-8-4.4-8-9V6zM8.5 12l2.5 2.5 4.5-5',
  clock: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 7v5l3 2',
  phone: 'M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5zM11 18h2',
  card: 'M3 6h18v12H3zM3 10h18M7 15h4',
  bank: 'M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18',
  pin: 'M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11zM9.8 10a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0',
  user: 'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c1-4 4.5-6 8-6s7 2 8 6',
  brief: 'M3 7h18v13H3zM9 7V4.5h6V7M3 12.5h18',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  globe: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M3 12h18M12 3c3 3.4 3 14.6 0 18M12 3c-3 3.4-3 14.6 0 18',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3',
  sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  chart: 'M4 20V11M10 20V5M16 20v-7M3 20h18',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
  info: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 11v5M12 8h.01',
  send: 'M3 11l18-8-8 18-2-8zM11 13l10-10',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM9 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3',
  tag: 'M3 12V4h8l10 10-8 8zM7 8h.01',
  sparkle: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  hanger: 'M12 7a2 2 0 1 1 2-2c0 1.2-2 1.6-2 3.2M12 8.2L3 15.5a1.5 1.5 0 0 0 1 2.5h16a1.5 1.5 0 0 0 1-2.5z',
  swap: 'M4 8h15l-3.5-3.5M20 16H5l3.5 3.5',
  upload: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4',
  ruler: 'M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2',
  plane: 'M2 13l8-1 5-8h3l-3 8 5 .5 2-2.5h2l-1 4 1 4h-2l-2-2.5-5 .5 3 8h-3l-5-8-8-1z',
  thumb: 'M7 11v9H3v-9zM7 11l4-7c1.7 0 2.6 1.2 2.2 2.8L12.6 10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7',
  chat: 'M4 5h16v11H9l-5 4z',
  wallet: 'M3 7h16v12H3zM3 7l12-3v3M15 13h4',
  percent: 'M5 19L19 5M7 7h.01M17 17h.01M4 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M14 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  compare: 'M4 4h7v16H4zM13 4h7v16h-7z',
  filter: 'M4 5h16l-6 8v6l-4 2v-8z',
  star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z',
  move: 'M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3',
  copy: 'M9 9h10v10H9zM5 15V5h10', bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0', play: 'M8 5l11 7-11 7z'
};
const I = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n] || IC.info}"/></svg>`;

const FLAG = {
  MW: '<rect width="20" height="4.7" fill="#111"/><rect y="4.7" width="20" height="4.6" fill="#CE1126"/><rect y="9.3" width="20" height="4.7" fill="#339E35"/><path d="M7.4 4.7a2.6 2.6 0 0 1 5.2 0z" fill="#CE1126"/><path d="M10 1.3v1.2M8.1 2l.6 1M11.9 2l-.6 1M6.9 3.4l1 .6M13.1 3.4l-1 .6" stroke="#CE1126" stroke-width=".6"/>',
  ZW: '<rect width="20" height="14" fill="#319208"/><rect y="2" width="20" height="2" fill="#FFD200"/><rect y="4" width="20" height="2" fill="#DE2010"/><rect y="6" width="20" height="2" fill="#111"/><rect y="8" width="20" height="2" fill="#DE2010"/><rect y="10" width="20" height="2" fill="#FFD200"/><path d="M0 0l9 7-9 7z" fill="#fff" stroke="#111" stroke-width=".6"/><path d="M3 5.6l.6 1.4 1.5.1-1.2.9.4 1.5L3 8.7l-1.3.8.4-1.5-1.2-.9 1.5-.1z" fill="#DE2010"/>',
  ZA: '<rect width="20" height="7" fill="#DE3831"/><rect y="7" width="20" height="7" fill="#002395"/><path d="M0 0l9 7-9 7z" fill="#FFB612"/><path d="M0 1.6L7 7 0 12.4z" fill="#111"/><path d="M0 0l9 7h11M0 14l9-7" stroke="#fff" stroke-width="3.4" fill="none"/><path d="M0 0l9 7h11M0 14l9-7" stroke="#007A4D" stroke-width="2" fill="none"/>',
  GB: '<rect width="20" height="14" fill="#012169"/><path d="M0 0l20 14M20 0L0 14" stroke="#fff" stroke-width="2.8"/><path d="M0 0l20 14M20 0L0 14" stroke="#C8102E" stroke-width="1"/><path d="M10 0v14M0 7h20" stroke="#fff" stroke-width="4.4"/><path d="M10 0v14M0 7h20" stroke="#C8102E" stroke-width="2.4"/>',
  US: '<rect width="20" height="14" fill="#fff"/><path d="M0 1h20M0 5h20M0 9h20M0 13h20" stroke="#B22234" stroke-width="2"/><path d="M0 3h20M0 7h20M0 11h20" stroke="#B22234" stroke-width="0" /><rect width="8.5" height="7.5" fill="#3C3B6E"/>',
  IN: '<rect width="20" height="4.7" fill="#FF9933"/><rect y="4.7" width="20" height="4.6" fill="#fff"/><rect y="9.3" width="20" height="4.7" fill="#138808"/><circle cx="10" cy="7" r="1.7" fill="none" stroke="#000080" stroke-width=".5"/>',
  TR: '<rect width="20" height="14" fill="#E30A17"/><circle cx="8" cy="7" r="3.6" fill="#fff"/><circle cx="8.9" cy="7" r="2.9" fill="#E30A17"/><path d="M12.3 7l-1.5.5.9-1.3v1.6l-.9-1.3z" fill="#fff"/>'
};
const flag = c => `<span class="flag" aria-hidden="true"><svg viewBox="0 0 20 14">${FLAG[c] || ''}</svg></span>`;

function logoSVG() {
  let rays = '';
  for (let a = 196; a <= 344; a += 21.14) {
    const r = a * Math.PI / 180;
    rays += `<line x1="${(20 + Math.cos(r) * 11.5).toFixed(1)}" y1="${(21 + Math.sin(r) * 11.5).toFixed(1)}" x2="${(20 + Math.cos(r) * 16).toFixed(1)}" y2="${(21 + Math.sin(r) * 16).toFixed(1)}"/>`;
  }
  return `<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><g style="stroke:var(--accent)" stroke-width="2.3" stroke-linecap="round">${rays}</g><path d="M11.5 21a8.5 8.5 0 0 1 17 0z" style="fill:var(--accent)"/><path d="M4 26.5c3-2.2 5.6-2.2 8.6 0s5.6 2.2 8.6 0 5.6-2.2 8.6 0 3.3 1.6 6.2 0" style="stroke:var(--ink)" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M9 32c2.5-1.8 4.8-1.8 7.3 0s4.8 1.8 7.3 0 4.8-1.8 7.3 0" style="stroke:var(--ink)" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".55"/></svg><span>Nyasa<b>202</b></span>`;
}

/* ---------- product illustrations (original vector art, one per product type) ---------- */
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
const lum = hex => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
let uidN = 0;
function shapes(kind, c) {
  const d = shade(c, -0.28), l = shade(c, 0.42), u = 'u' + (++uidN);
  const dots = (x0, y0, x1, y1, step, col, r = 4) => { let s = ''; for (let y = y0; y <= y1; y += step) for (let x = x0 + ((y / step) % 2 ? step / 2 : 0); x <= x1; x += step) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`; return s; };
  const TEE = `<path d="M74 44l26 7 26-7 32 20-11 23-17-8v86H70V79l-17 8-11-23z" fill="${c}"/>`;
  const SHIRT = `<path d="M78 42l22 8 22-8 30 18-10 22-14-8v92H72V74l-14 8-10-22z" fill="${c}"/>`;
  const S = {
    dress: `<path d="M84 40h32l-2 22 30 104H56l30-104z" fill="${c}"/><path d="M86 40l-6-14M114 40l6-14" stroke="${d}" stroke-width="4" stroke-linecap="round"/><rect x="83" y="62" width="34" height="8" rx="3" fill="${d}"/><path d="M100 70l-7 96h12z" fill="${l}" opacity=".35"/><path d="M110 70l18 96h-8z" fill="${d}" opacity=".25"/>`,
    abaya: `<path d="M88 34h24l10 10 34 40-12 10-20-22 8 100H68l8-100-20 22-12-10 34-40z" fill="${c}"/><path d="M100 46v120" stroke="${l}" stroke-width="2" opacity=".5"/><path d="M90 34q10 16 20 0" fill="${d}"/><path d="M76 120l-8 46h10z" fill="${l}" opacity=".18"/>`,
    suit: `<path d="M68 46l32-10 32 10 18 26-6 96H56l-6-96z" fill="${c}"/><path d="M100 36l-13 5 13 52 13-52z" fill="#F4F4F1"/><path d="M100 48l-5 6 5 36 5-36z" fill="${shade(c, 0.25)}"/><path d="M87 41l-15 10 26 44zM113 41l15 10-26 44z" fill="${d}"/><circle cx="100" cy="116" r="3.2" fill="${l}"/><circle cx="100" cy="132" r="3.2" fill="${l}"/><rect x="118" y="88" width="16" height="3" rx="1.5" fill="${l}" opacity=".7"/>`,
    shirt: `${SHIRT}<path d="M100 50l-14 10-8-18 22 8 22-8-8 18z" fill="${l}"/><path d="M100 60v104" stroke="${d}" stroke-width="2"/><circle cx="104" cy="80" r="2" fill="${d}"/><circle cx="104" cy="100" r="2" fill="${d}"/><circle cx="104" cy="120" r="2" fill="${d}"/>`,
    cshirt: `<clipPath id="${u}"><path d="M78 42l22 8 22-8 30 18-10 22-14-8v92H72V74l-14 8-10-22z"/></clipPath>${SHIRT}<g clip-path="url(#${u})">${dots(50, 46, 156, 170, 22, '#F7E3B5', 6)}${dots(61, 57, 156, 170, 22, d, 2.5)}</g><path d="M100 50l-14 10-8-18 22 8 22-8-8 18z" fill="${d}"/><path d="M100 60v104" stroke="${d}" stroke-width="2"/>`,
    tee: `${TEE}<path d="M86 45q14 15 28 0" fill="none" stroke="${d}" stroke-width="4"/><path d="M76 92v66" stroke="${l}" stroke-width="5" stroke-linecap="round" opacity=".3"/>`,
    polo: `${TEE}<path d="M84 44l16 16 16-16-6-6-10 8-10-8z" fill="${l}"/><rect x="97" y="58" width="6" height="26" rx="2" fill="${d}" opacity=".5"/><circle cx="100" cy="66" r="1.8" fill="${l}"/><circle cx="100" cy="76" r="1.8" fill="${l}"/><path d="M76 92v66" stroke="${l}" stroke-width="5" stroke-linecap="round" opacity=".3"/>`,
    jersey: `${TEE}<path d="M88 46l12 16 12-16" fill="none" stroke="#fff" stroke-width="4"/><path d="M46 70l9 17M154 70l-9 17" stroke="#fff" stroke-width="5"/><text x="100" y="130" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="40" fill="#fff" opacity=".92">10</text><rect x="70" y="152" width="60" height="5" fill="#fff" opacity=".5"/>`,
    jeans: `<path d="M74 30h52l7 142h-28l-5-100-5 100H67z" fill="${c}"/><rect x="73" y="30" width="54" height="10" rx="2" fill="${d}"/><path d="M100 40v30" stroke="${l}" stroke-width="2" opacity=".6"/><path d="M78 44q8 14 18 12M122 44q-8 14-18 12" stroke="${l}" stroke-width="2" fill="none" opacity=".6"/><rect x="96" y="31" width="8" height="8" rx="2" fill="${l}" opacity=".8"/><path d="M68 164h27M105 164h27" stroke="${l}" stroke-width="3" opacity=".4"/>`,
    trousers: `<path d="M74 30h52l7 142h-28l-5-100-5 100H67z" fill="${c}"/><rect x="73" y="30" width="54" height="9" rx="2" fill="${d}"/><path d="M87 40l-3 128M113 40l3 128" stroke="${l}" stroke-width="1.6" opacity=".4"/>`,
    set: `<path d="M72 34l28 6 28-6 24 16-9 18-13-6v34H70V62l-13 6-9-18z" fill="${c}"/><path d="M88 35q12 10 24 0" fill="none" stroke="${d}" stroke-width="3"/><rect x="74" y="98" width="52" height="7" rx="2" fill="${d}"/><path d="M75 105h50l6 67h-24l-7-52-7 52H69z" fill="${c}"/><path d="M100 105v12" stroke="${d}" stroke-width="2" opacity=".4"/><path d="M78 70v24" stroke="${l}" stroke-width="4" stroke-linecap="round" opacity=".3"/>`,
    skirt: `<rect x="70" y="40" width="60" height="10" rx="3" fill="${d}"/><path d="M72 50h56l24 112H48z" fill="${c}"/><path d="M86 50l-10 112M100 50v112M114 50l10 112" stroke="${d}" stroke-width="2" opacity=".3"/><path d="M62 120l-8 42h10z" fill="${l}" opacity=".25"/>`,
    jacket: `<path d="M72 44q28-14 56 0l26 22-6 74-14-4v34H66v-34l-14 4-6-74z" fill="${c}"/><path d="M84 40q16 10 32 0v12q-16 8-32 0z" fill="${d}"/><path d="M66 70h68M66 94h68M66 118h68M66 142h68M52 82l-3 50M148 82l3 50" stroke="${d}" stroke-width="2.5" opacity=".35"/><path d="M100 52v118" stroke="${l}" stroke-width="2.5"/>`,
    track: `<path d="M76 42q24-10 48 0l30 26-10 62-12-4v44H70v-44l-12 4-10-62z" fill="${c}"/><path d="M88 40q12 12 24 0" fill="none" stroke="${l}" stroke-width="3"/><path d="M128 48l24 22-8 56M72 48l-24 22 8 56" fill="none" stroke="#fff" stroke-width="2.5" opacity=".85"/><path d="M100 48v122" stroke="${l}" stroke-width="2.5"/><rect x="70" y="162" width="60" height="8" fill="${d}"/>`,
    hoodie: `<path d="M76 46q24-16 48 0l26 22-10 22-14-10v84H74V80l-14 10-10-22z" fill="${c}"/><path d="M84 46q16 28 32 0" fill="${d}" opacity=".4"/><rect x="82" y="112" width="36" height="22" rx="7" fill="${d}" opacity=".28"/><path d="M95 62v18M105 62v18" stroke="${l}" stroke-width="2.5" stroke-linecap="round"/><rect x="74" y="156" width="52" height="8" rx="3" fill="${d}" opacity=".35"/>`,
    onesie: `<path d="M84 40q16 12 32 0l28 18-9 18-15-7v43l-6 36h-10l-4-18-4 18h-10l-6-36V69l-15 7-9-18z" fill="${c}"/><path d="M90 41q10 8 20 0" stroke="${d}" stroke-width="3" fill="none"/><circle cx="100" cy="90" r="8" fill="${l}" opacity=".7"/><circle cx="94" cy="142" r="2" fill="${d}"/><circle cx="106" cy="142" r="2" fill="${d}"/>`,
    robe: `<path d="M72 44l28 14 28-14 26 30-12 12-14-12v94H72V74l-14 12-12-12z" fill="${c}"/><path d="M100 58l-18 44h36z" fill="${d}" opacity=".2"/><path d="M100 58l-10 108" stroke="${d}" stroke-width="2" opacity=".4"/><rect x="70" y="104" width="60" height="8" rx="4" fill="${d}"/><path d="M88 112l-7 24M112 112l7 24" stroke="${d}" stroke-width="6" stroke-linecap="round"/><rect x="78" y="128" width="16" height="16" rx="3" fill="${l}" opacity=".5"/>`,
    towels: `<rect x="48" y="122" width="104" height="30" rx="9" fill="${d}"/><rect x="48" y="128" width="104" height="5" fill="${l}" opacity=".6"/><rect x="52" y="92" width="96" height="30" rx="9" fill="${c}"/><rect x="52" y="98" width="96" height="5" fill="${l}" opacity=".7"/><rect x="58" y="62" width="84" height="30" rx="9" fill="${l}"/><rect x="58" y="68" width="84" height="5" fill="${c}" opacity=".6"/><path d="M128 62v-8h10v8" fill="none" stroke="${d}" stroke-width="3"/>`,
    bedding: `<rect x="44" y="72" width="52" height="30" rx="11" fill="${l}"/><rect x="104" y="72" width="52" height="30" rx="11" fill="${l}"/><rect x="34" y="96" width="132" height="64" rx="12" fill="${c}"/><clipPath id="${u}"><rect x="34" y="96" width="132" height="64" rx="12"/></clipPath><g clip-path="url(#${u})" stroke="${l}" stroke-width="3" opacity=".45">${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${20 + i * 26} 170l40-80"/>`).join('')}</g><rect x="34" y="150" width="132" height="10" rx="4" fill="${d}" opacity=".5"/>`,
    rug: `<path d="M40 150l30-80h100l-30 80z" fill="${c}"/><path d="M56 141l22-62h78l-22 62z" fill="none" stroke="${l}" stroke-width="3" opacity=".7"/><path d="M106 92l13 18-13 18-13-18z" fill="${d}"/><path d="M80 102l7 9-7 9-7-9zM132 102l7 9-7 9-7-9z" fill="${l}" opacity=".7"/><path d="M44 152v8M54 152v8M64 152v8M74 152v8M84 152v8M94 152v8M104 152v8M114 152v8M124 152v8M134 152v8" stroke="${d}" stroke-width="2"/>`,
    vase: `<path d="M66 52h22v10c14 10 18 30 14 56-4 26-10 40-24 44h-6c-14-4-20-18-24-44-4-26 0-46 14-56z" fill="${c}"/><path d="M118 92h20v6c12 8 16 22 13 40-3 18-9 26-19 28h-8c-10-2-16-10-19-28-3-18 1-32 13-40z" fill="${l}"/><path d="M68 72q-8 30 2 70" stroke="${l}" stroke-width="3" fill="none" opacity=".45"/>`,
    teaglass: `<ellipse cx="100" cy="152" rx="48" ry="11" fill="${c}"/><ellipse cx="100" cy="149" rx="38" ry="7" fill="${l}" opacity=".6"/><path d="M80 60c-6 30 14 44 6 86h28c-8-42 12-56 6-86z" fill="#fff" opacity=".55"/><path d="M83 88c2 14 9 24 4 56h26c-5-32 2-42 4-56z" fill="#A8361C"/><path d="M80 60c-6 30 14 44 6 86h28c-8-42 12-56 6-86z" fill="none" stroke="${c}" stroke-width="3"/><rect x="78" y="56" width="44" height="6" rx="3" fill="${c}"/><path d="M92 46q-6-8 0-16M104 46q-6-8 0-16" stroke="${d}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".5"/>`,
    plates: `<ellipse cx="100" cy="148" rx="70" ry="16" fill="#DEDBD3"/><ellipse cx="100" cy="136" rx="70" ry="16" fill="#ECEAE4"/><ellipse cx="100" cy="124" rx="70" ry="16" fill="#FAF9F6"/><ellipse cx="100" cy="124" rx="62" ry="12" fill="none" stroke="${c}" stroke-width="2.5"/><ellipse cx="100" cy="124" rx="40" ry="7" fill="none" stroke="${c}" stroke-width="1.5" opacity=".6"/><path d="M118 72h34v16a17 17 0 0 1-34 0z" fill="#FAF9F6"/><path d="M118 72h34" stroke="${c}" stroke-width="2.5"/><path d="M152 78q10 2 6 10" stroke="#ECEAE4" stroke-width="4" fill="none"/>`,
    cezve: `<path d="M74 72h52l-6 22 8 62H72l8-62z" fill="${c}"/><path d="M66 68h68" stroke="${d}" stroke-width="7" stroke-linecap="round"/><path d="M127 104h48" stroke="${d}" stroke-width="9" stroke-linecap="round"/><path d="M80 122h40M78 136h44" stroke="${l}" stroke-width="3" opacity=".6"/>`,
    pot: `<path d="M50 92h100v54a14 14 0 0 1-14 14H64a14 14 0 0 1-14-14z" fill="${c}"/><path d="M44 94h112" stroke="${d}" stroke-width="7" stroke-linecap="round"/><path d="M56 82q44-30 88 0z" fill="${d}"/><rect x="93" y="58" width="14" height="12" rx="5" fill="${l}"/><rect x="28" y="104" width="22" height="9" rx="4.5" fill="${d}"/><rect x="150" y="104" width="22" height="9" rx="4.5" fill="${d}"/><path d="M62 112v34" stroke="${l}" stroke-width="5" stroke-linecap="round" opacity=".35"/>`,
    bag: `<path d="M58 76h84l10 86H48z" fill="${c}"/><path d="M80 76V62a20 20 0 0 1 40 0v14" fill="none" stroke="${d}" stroke-width="7"/><path d="M58 76h84l2 16H56z" fill="${d}" opacity=".3"/><rect x="88" y="102" width="24" height="7" rx="3.5" fill="${d}"/><path d="M58 92l-6 70h8z" fill="${l}" opacity=".3"/>`,
    clutch: `<path d="M44 92h112v58a10 10 0 0 1-10 10H54a10 10 0 0 1-10-10z" fill="${c}"/><path d="M44 92h112l-56 40z" fill="${d}"/><circle cx="100" cy="128" r="6" fill="${l}"/>`,
    backpack: `<path d="M80 52v-10a20 20 0 0 1 40 0v10" fill="none" stroke="${d}" stroke-width="6"/><rect x="60" y="50" width="80" height="116" rx="24" fill="${c}"/><rect x="72" y="104" width="56" height="50" rx="12" fill="${d}" opacity=".55"/><path d="M78 116h44" stroke="${l}" stroke-width="3" opacity=".7"/><path d="M64 70q36-12 72 0" stroke="${l}" stroke-width="3" fill="none" opacity=".5"/>`,
    sneaker: `<path d="M38 128c0-20 14-38 36-40l20 18 32 6c22 4 36 10 38 26v8H38z" fill="${c}"/><rect x="34" y="138" width="134" height="16" rx="8" fill="${lum(c) > .7 ? shade(c, -0.12) : shade(c, 0.55)}"/><path d="M78 100l12 10M86 95l12 10M94 92l12 10" stroke="${d}" stroke-width="3.5" stroke-linecap="round"/><path d="M116 120q20 0 38 8" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>`,
    heels: `<path d="M36 150c0-14 10-22 24-22 22 0 44 14 64 14 10 0 18-8 24-20l6 4c-2 12-6 22-12 28H36z" fill="${c}"/><path d="M142 138l8 2v26h-8z" fill="${d}"/><rect x="36" y="150" width="104" height="5" rx="2.5" fill="${d}"/><path d="M48 138q20-6 40 2" stroke="${l}" stroke-width="3" fill="none" opacity=".5"/>`,
    loafer: `<path d="M34 146c0-22 18-36 42-36h36c26 0 50 14 54 32v8H34z" fill="${c}"/><rect x="32" y="148" width="138" height="10" rx="5" fill="${d}"/><path d="M88 118q22 10 44 0" stroke="${d}" stroke-width="5" fill="none"/><rect x="104" y="120" width="12" height="6" rx="2" fill="${l}" opacity=".6"/><path d="M44 136q16-16 38-18" stroke="${l}" stroke-width="3" fill="none" opacity=".45"/>`,
    watch: `<rect x="84" y="28" width="32" height="46" rx="8" fill="${d}"/><rect x="84" y="126" width="32" height="46" rx="8" fill="${d}"/><circle cx="100" cy="100" r="38" fill="${c}"/><circle cx="100" cy="100" r="30" fill="#F7F5F0"/><path d="M100 72v5M100 123v5M72 100h5M123 100h5" stroke="#333" stroke-width="2"/><path d="M100 100V80M100 100l14 8" stroke="#222" stroke-width="3.5" stroke-linecap="round"/><circle cx="100" cy="100" r="3" fill="${c}"/><rect x="136" y="96" width="8" height="8" rx="2" fill="${c}"/>`,
    shades: `<path d="M28 92h144" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M36 92h50q2 34-24 34-26 0-26-34zM114 92h50q0 34-26 34-26 0-24-34z" fill="${shade(c, -0.55)}"/><path d="M36 92h50q2 34-24 34-26 0-26-34zM114 92h50q0 34-26 34-26 0-24-34z" fill="none" stroke="${c}" stroke-width="5"/><path d="M86 96q14-8 28 0" stroke="${c}" stroke-width="5" fill="none"/><path d="M44 100q10 0 16 10M122 100q10 0 16 10" stroke="#fff" stroke-width="3" opacity=".35" fill="none"/>`,
    necklace: `<path d="M56 54q44 70 88 0" fill="none" stroke="${c}" stroke-width="3"/><path d="M62 54q38 92 76 0" fill="none" stroke="${c}" stroke-width="3"/><circle cx="100" cy="130" r="9" fill="${c}"/><circle cx="100" cy="130" r="4" fill="${l}"/><circle cx="100" cy="101" r="4" fill="${c}"/>`,
    ball: `<circle cx="100" cy="100" r="58" fill="#F4F4F2"/><path d="M100 76l22 16-8 26h-28l-8-26z" fill="${c}"/><path d="M100 42v34M122 92l32-8M114 118l20 26M86 118l-20 26M78 92l-32-8" stroke="${c}" stroke-width="3"/><circle cx="100" cy="100" r="58" fill="none" stroke="${d}" stroke-width="2" opacity=".35"/>`,
    serum: `<rect x="76" y="80" width="48" height="84" rx="13" fill="${c}"/><rect x="88" y="58" width="24" height="24" rx="4" fill="${d}"/><rect x="94" y="36" width="12" height="24" rx="6" fill="${d}"/><rect x="83" y="104" width="34" height="34" rx="5" fill="#fff" opacity=".8"/><circle cx="100" cy="121" r="8" fill="${c}"/><path d="M80 92v60" stroke="${l}" stroke-width="4" stroke-linecap="round" opacity=".45"/>`,
    haircare: `<rect x="56" y="72" width="42" height="92" rx="11" fill="${c}"/><rect x="66" y="56" width="22" height="18" rx="3" fill="${d}"/><rect x="104" y="94" width="42" height="70" rx="11" fill="${l}"/><rect x="113" y="80" width="24" height="16" rx="4" fill="${d}"/><rect x="62" y="104" width="30" height="26" rx="4" fill="#fff" opacity=".75"/><rect x="110" y="116" width="30" height="20" rx="4" fill="#fff" opacity=".75"/><path d="M71 112c4 6 8 6 12 0" stroke="${c}" stroke-width="3" fill="none"/>`,
    scarves: `<rect x="46" y="126" width="108" height="26" rx="7" fill="${d}"/><path d="M46 132l20 20h-20z" fill="${l}" opacity=".3"/><rect x="50" y="100" width="100" height="26" rx="7" fill="${c}"/><path d="M150 106l-20 20h20z" fill="${l}" opacity=".35"/><rect x="56" y="74" width="88" height="26" rx="7" fill="${l}"/><path d="M56 80l18 20H56z" fill="${c}" opacity=".35"/>`,
    sauce: `<path d="M88 50h24v18l10 14v76a8 8 0 0 1-8 8H86a8 8 0 0 1-8-8V82l10-14z" fill="${c}"/><rect x="86" y="36" width="28" height="15" rx="3" fill="#2B2B2B"/><rect x="82" y="98" width="36" height="42" rx="4" fill="#FFF6E5"/><path d="M90 128c3-14 14-19 20-16-2 11-10 18-20 16z" fill="${c}"/><path d="M110 112l5-6" stroke="#2F6B3A" stroke-width="3" stroke-linecap="round"/>`,
    teabox: `<rect x="60" y="68" width="78" height="96" rx="5" fill="${c}"/><path d="M60 68l12-14h78l-12 14z" fill="${l}" opacity=".6"/><path d="M138 68l12-14v96l-12 14z" fill="${d}"/><path d="M82 128c0-24 16-36 36-36 0 24-15 36-36 36z" fill="${l}"/><path d="M85 125l28-28" stroke="${c}" stroke-width="2.5"/><rect x="70" y="140" width="58" height="6" rx="3" fill="${l}" opacity=".5"/>`,
    coffee: `<path d="M64 62h72l6 102H58z" fill="${c}"/><path d="M64 62l6-16h60l6 16z" fill="${d}"/><ellipse cx="100" cy="114" rx="15" ry="20" fill="${l}" transform="rotate(20 100 114)"/><path d="M95 97q12 17 0 34" stroke="${c}" stroke-width="3.5" fill="none"/>`,
    sack: `<path d="M64 74q36-12 72 0l12 80q-48 14-96 0z" fill="${c}"/><path d="M76 74q24-30 48 0z" fill="${d}" opacity=".35"/><path d="M84 66h32" stroke="${d}" stroke-width="5" stroke-linecap="round"/><rect x="74" y="104" width="52" height="30" rx="5" fill="#fff" opacity=".7"/><path d="M82 119h36" stroke="${d}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
    flour: `<rect x="62" y="58" width="76" height="106" rx="6" fill="${c}"/><path d="M62 58l8-14h60l8 14z" fill="${shade(c, -0.12)}"/><rect x="62" y="94" width="76" height="34" fill="#E3B32F"/><path d="M84 111c4-12 12-12 16 0s12 12 16 0" stroke="#2F6B3A" stroke-width="3" fill="none"/>`,
    fish: `<ellipse cx="100" cy="148" rx="62" ry="16" fill="${shade(c, -0.15)}"/><ellipse cx="100" cy="144" rx="54" ry="11" fill="${l}" opacity=".5"/>${[[58, 132], [88, 124], [104, 138], [70, 116], [112, 114]].map(([x, y]) => `<path d="M${x} ${y}q18-11 36 0q-18 11-36 0z" fill="${c}"/><path d="M${x + 36} ${y}l9-6v12z" fill="${c}"/><circle cx="${x + 7}" cy="${y - 1}" r="1.6" fill="#222"/>`).join('')}`,
    jar: `<rect x="64" y="72" width="72" height="90" rx="15" fill="#fff" opacity=".5"/><rect x="68" y="80" width="64" height="78" rx="12" fill="${c}"/><rect x="62" y="56" width="76" height="20" rx="5" fill="${d}"/><rect x="74" y="104" width="52" height="30" rx="4" fill="#FFF6E5"/><path d="M86 119c4-6 8-6 12 0s8 6 12 0" stroke="${d}" stroke-width="3" fill="none"/>`,
    honey: `<rect x="62" y="74" width="72" height="88" rx="15" fill="${c}"/><rect x="58" y="58" width="80" height="20" rx="5" fill="${d}"/><rect x="72" y="104" width="52" height="30" rx="4" fill="#FFF6E5"/><path d="M90 112l8 5v9l-8 5-8-5v-9z" fill="${c}"/><path d="M144 54l-10 60" stroke="${shade(c, -0.45)}" stroke-width="5" stroke-linecap="round"/><ellipse cx="134" cy="118" rx="7" ry="10" fill="${shade(c, -0.45)}"/>`,
    bowl: `<path d="M42 104h116a58 54 0 0 1-116 0z" fill="${c}"/><ellipse cx="100" cy="104" rx="58" ry="11" fill="${d}"/><path d="M58 126q42 16 84 0M70 144q30 11 60 0" stroke="${l}" stroke-width="3.5" fill="none" opacity=".55"/><rect x="88" y="156" width="24" height="8" rx="3" fill="${d}"/>`,
    basket: `<clipPath id="${u}"><path d="M50 92h100l-10 68H60z"/></clipPath><path d="M50 92h100l-10 68H60z" fill="${c}"/><g clip-path="url(#${u})" stroke="${d}" stroke-width="3" opacity=".55">${[100, 112, 124, 136, 148].map(y => `<path d="M40 ${y}h120"/>`).join('')}${[58, 72, 86, 100, 114, 128, 142].map(x => `<path d="M${x} 90l-2 72"/>`).join('')}</g><path d="M68 92q32-46 64 0" stroke="${d}" stroke-width="6" fill="none"/><rect x="46" y="88" width="108" height="8" rx="4" fill="${d}"/>`,
    chitenje: `<clipPath id="${u}"><rect x="44" y="80" width="112" height="80" rx="6"/></clipPath><rect x="44" y="80" width="112" height="80" rx="6" fill="${c}"/><g clip-path="url(#${u})">${dots(44, 92, 160, 160, 24, '#F7E3B5', 8)}${dots(44, 92, 160, 160, 24, c, 4)}${[56, 80, 104, 128, 152].map(x => `<path d="M${x} 80l6 8-6 8-6-8z" fill="${d}"/>`).join('')}</g><path d="M44 80h112l-12-18H56z" fill="${d}"/><path d="M60 62h80" stroke="#F7E3B5" stroke-width="3" opacity=".7"/>`
  };
  return S[kind] || S.bag;
}
function art(kind, c, bare) {
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${bare ? '' : '<ellipse cx="100" cy="172" rx="56" ry="7" fill="#000" opacity=".09"/>'}${shapes(kind, c)}</svg>`;
}
/* product photo when we have one, drawn art otherwise (Taste of Home, seller drafts) */
function thumb(p, c, big) {
  if (p.photo) return `<img class="ph" src="${p.photo}" alt="" decoding="async">`;
  if (p.custom) return rqArt();
  if (!p.img) return art(p.art, c || p.colors[0][1]);
  const m = p.img[0];
  return big ? `<img class="ph" src="${m}" alt="" decoding="async">` : `<img class="ph" src="${m}" alt="" loading="lazy" decoding="async">`;
}
/* mirror layers: shoes become a pair, everything else is the same art without its floor shadow */
const SHOE = ['sneaker', 'heels', 'loafer'];
function wearArt(kind, c) {
  if (SHOE.includes(kind)) { const s = shapes(kind, c); return `<svg viewBox="0 0 200 200" aria-hidden="true"><g transform="translate(100,60) scale(-.5,.5)">${s}</g><g transform="translate(100,60) scale(.5)">${s}</g></svg>`; }
  return art(kind, c, true);
}
function mannequin(shape = 'regular', tone = '#8D5A3B') {
  const W = { slim: [74, 70], regular: [71, 66], curvy: [73, 59] }[shape] || [71, 66];
  const wl = W[0], wr = 200 - W[0], hl = W[1], hr = 200 - W[1], suit = '#D8D2C7', sd = '#C9C2B5';
  return `<svg class="mq" viewBox="0 0 200 420" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
    <ellipse cx="100" cy="410" rx="58" ry="6" fill="#000" opacity=".12"/>
    <path d="M66 90Q54 94 52 124L46 236Q45 248 53 248Q60 248 60 238L69 130Z" fill="${tone}"/><path d="M134 90Q146 94 148 124L154 236Q155 248 147 248Q140 248 140 238L131 130Z" fill="${tone}"/>
    <path d="M${hl + 4} 226L99 226L97 390Q97 398 89 398L82 398Q76 398 76 390Z" fill="${tone}"/><path d="M101 226L${hr - 4} 226L124 390Q124 398 118 398L111 398Q103 398 103 390Z" fill="${tone}"/>
    <ellipse cx="86" cy="402" rx="13" ry="6" fill="${tone}"/><ellipse cx="114" cy="402" rx="13" ry="6" fill="${tone}"/>
    <rect x="91" y="58" width="18" height="28" rx="7" fill="${tone}"/>
    <path d="M66 94Q66 82 82 80L118 80Q134 82 134 94L${wr} 188Q${hr} 214 ${hr} 234L${hl} 234Q${hl} 214 ${wl} 188Z" fill="${suit}"/>
    <path d="M${hl} 234L${hr} 234L${hr - 2} 250L102 250L100 244L98 250L${hl + 2} 250Z" fill="${sd}"/>
    <ellipse cx="100" cy="42" rx="21" ry="25" fill="${tone}"/>
    <path d="M79 40q2-27 21-27t21 27q-5-13-21-13t-21 13z" fill="#2A211C"/>
  </svg>`;
}

/* ===================== 2. data, state, pricing, dates ===================== */
const REG = {
  MW: { name: 'Malawi', city: 'Lilongwe', status: 'live', cur: ['MWK', 'USD', 'GBP', 'EUR'], arr: [8, 10], phone: '+265 99 123 4567',
    pay: [['airtel', 'phone', 'Airtel Money', 'Approve with your PIN on your phone'], ['mpamba', 'phone', 'TNM Mpamba', 'Approve with your PIN on your phone'], ['bank', 'bank', 'Bank transfer', 'Best for business orders. Ships once funds clear.']],
    pickups: [['ll', 'Lilongwe, Area 47', 'Nyasa202 hub'], ['bt', 'Blantyre, Limbe', 'Partner pickup point'], ['mz', 'Mzuzu, Katoto', 'Partner pickup point']], door: 'Lilongwe, Blantyre, Mzuzu and Zomba', tz: 'Africa/Blantyre', who: 'Chikondi Banda', area: 'Area 18, plot 214', hello: 'Moni', thanks: 'Zikomo kwambiri', langs: 'English or Chichewa' },
  ZW: { name: 'Zimbabwe', city: 'Harare', status: 'pilot', cur: ['USD'], arr: [6, 9], phone: '+263 77 123 4567', tz: 'Africa/Harare', who: 'Tendai Moyo', area: 'Avondale, 12 Kew Drive', hello: 'Mhoro', thanks: 'Ndatenda', langs: 'English, Shona or Ndebele',
    pay: [['ecocash', 'phone', 'EcoCash USD', 'Approve the prompt with your PIN'], ['innbucks', 'phone', 'InnBucks', 'Approve in the app or pay with your code'], ['omari', 'phone', 'Omari', 'Approve with your PIN'], ['onemoney', 'phone', 'OneMoney', 'Approve with your PIN'], ['zimswitch', 'bank', 'ZimSwitch bank card', 'Any local bank card. Your bank approves it'], ['card', 'card', 'Visa or Mastercard', 'US dollar cards, local or international'], ['cash', 'coins', 'US dollar cash', 'Pay at a pickup point before the flight closes']],
    pickups: [['hre', 'Harare, Avondale', 'Nyasa202 pickup point'], ['hcb', 'Harare, CBD', 'Partner pickup point'], ['byo', 'Bulawayo, CBD', 'Partner pickup point'], ['bus', 'Any other town, by coach parcel', 'Collect at your town’s bus terminus']], door: 'Harare and Bulawayo',
    runs: { TR: { cut: 1, lag: 3, arr: [6, 9] } } },
};
const LATER = ['Zambia', 'Mozambique'];
const DEST = { ZA: { name: 'South Africa', city: 'Johannesburg', cur: 'ZAR', eta: '6–9 days' }, GB: { name: 'United Kingdom', city: 'London', cur: 'GBP', eta: '10–14 days' }, US: { name: 'United States', city: 'New York', cur: 'USD', eta: '10–14 days' }, TR: { name: 'Turkey', city: 'Istanbul', cur: 'TRY', eta: '8–12 days' } };

/* shopping hubs. Malawi is the only delivery country for now. */
const HUBS = {
  TR: { ph: 'Search dresses, suits, towels, shops', name: 'Turkey', city: 'Istanbul', iata: 'IST', cur: 'TRY', sym: '₺', hero: 'ist', cap: 'Süleymaniye Mosque, Istanbul', tz: 'Europe/Istanbul', mode: 'flight', cut: 2, lag: 3, arr: [8, 10], rate: 'tryUsd', fr: 'frTr', mk: 'mkTr', lp: null, greet: 'Merhaba',
    h1: 'Istanbul’s best,', lead: 'Fashion, home and beauty from Turkey’s favourite brands.', tag: 'Fashion, home, beauty' },
  ZA: { ph: 'Search school shoes, solar lights, wigs, pots', name: 'South Africa', city: 'Johannesburg', iata: 'JNB', cur: 'ZAR', sym: 'R', hero: 'cpt', cap: 'Table Mountain, Cape Town · Photo: Danie van der Merwe, CC BY 2.0, colour edited', tz: 'Africa/Johannesburg', mode: 'truck', cut: 4, lag: 2, arr: [5, 8], rate: 'zarSrc', fr: 'frZa', mk: 'mkZa', lp: 'lpZa', lpName: 'EFT or instant bank pay', greet: 'Sawubona',
    h1: 'Mzansi’s favourites,', lead: 'Solar lights, school shoes, workwear, wigs and the brands you ask relatives to bring back from Joburg.', tag: 'School, work, everyday' },
  IN: { ph: 'Search sarees, kurtas, diyas, cookers', name: 'India', city: 'Mumbai', iata: 'BOM', cur: 'INR', sym: '₹', hero: 'taj', cap: 'Taj Mahal, Agra · Photo: Yann, edited by Jim Carter, CC BY-SA 4.0, colour edited', tz: 'Asia/Kolkata', mode: 'flight', cut: 1, lag: 3, arr: [10, 14], rate: 'inrUsd', fr: 'frIn', mk: 'mkIn', lp: 'lpIn', lpName: 'UPI or an Indian bank account', greet: 'Namaste',
    h1: 'India’s finest,', lead: 'Sarees, kurtas, beauty, festive décor and kitchenware for weddings, Diwali, Eid and every day.', tag: 'Occasion wear, festive, home' }
};
const hubOf = p => (p && p.hub) || 'TR';
/* seasons and festivals per hub. Lunar dates move each year: check them every January. */
const SEASONS = {
  IN: [
    { id: 'wedding', name: 'Wedding season', when: 'November to February', col: 'wedding', line: 'Lehengas, sherwanis, sarees and jewellery for every function.' },
    { id: 'xmas', name: 'Christmas', date: [2026, 12, 25], col: 'gift', line: 'Gifts, lights and party outfits.' },
    { id: 'pongal', name: 'Pongal and Sankranti', date: [2027, 1, 14], col: 'festive', line: 'New clothes for the harvest festival.' },
    { id: 'eid', name: 'Eid al-Fitr', date: [2027, 3, 10], approx: 1, col: 'eid', line: 'Kurta sets, dupattas and mojaris.' },
    { id: 'holi', name: 'Holi', date: [2027, 3, 22], col: 'festive', line: 'Whites and brights for the festival of colour.' },
    { id: 'rakhi', name: 'Raksha Bandhan', date: [2027, 8, 17], col: 'gift', line: 'Gifts for brothers and sisters.' },
    { id: 'diwali', name: 'Diwali', date: [2027, 10, 29], col: 'diwali', line: 'Diyas, lights, sweets boxes and new outfits.' },
    { id: 'halloween', name: 'Halloween', date: [2027, 10, 31], rq: 1, line: 'Costumes and décor on request.' }
  ],
  ZA: [
    { id: 'bf', name: 'Black Friday', date: [2026, 11, 27], v: 'deals', line: 'South Africa’s biggest sale week. We pass the savings on.' },
    { id: 'xmas', name: 'Christmas', date: [2026, 12, 25], col: 'gift', line: 'Gifts and Christmas clothes for the family.' },
    { id: 'school', name: 'Back to school', date: [2027, 1, 4], approx: 1, col: 'school', line: 'Leather school shoes and uniform basics.' },
    { id: 'val', name: 'Valentine’s Day', date: [2027, 2, 14], col: 'gift', line: 'Something small that says a lot.' },
    { id: 'easter', name: 'Easter', date: [2027, 3, 28], col: 'church', line: 'Sunday best for the long weekend.' },
    { id: 'mothers', name: 'Mother’s Day', date: [2027, 5, 9], col: 'gift', line: 'Towels, skincare and treats for mum.' }
  ],
  TR: [
    { id: 'wedding', name: 'Wedding season', when: 'August to December', col: 'wedding', line: 'Suits, dresses, heels and gifts for the couple.' },
    { id: 'xmas', name: 'Christmas', date: [2026, 12, 25], col: 'gift', line: 'Outfits and gifts for the holidays.' },
    { id: 'school', name: 'Back to school', date: [2027, 1, 4], approx: 1, col: 'school', line: 'Bags, shoes and basics.' },
    { id: 'eid', name: 'Eid al-Fitr', date: [2027, 3, 10], approx: 1, col: 'eid', line: 'Modest wear and gifts.' },
    { id: 'easter', name: 'Easter', date: [2027, 3, 28], col: 'church', line: 'Sunday best.' }
  ]
};

const CAT = [
  { id: 'ethnic', name: 'Indian wear', subs: [['sarees', 'Sarees'], ['suits', 'Kurta sets and suits'], ['kurtas', 'Kurtas and anarkalis'], ['lehengas', 'Lehengas'], ['menethnic', 'Men’s kurtas and sherwanis'], ['kidsethnic', 'Kids’ festive wear'], ['dupattas', 'Dupattas'], ['ejewel', 'Bangles and jewellery'], ['juttis', 'Juttis and mojaris']] },
  { id: 'festive', name: 'Festive and puja', subs: [['diyas', 'Diyas and lamps'], ['lights', 'Festive lights'], ['fdecor', 'Décor and gifts']] },
  { id: 'women', name: 'Women', subs: [['dresses', 'Dresses'], ['tops', 'Tops and shirts'], ['blazers', 'Blazers'], ['wsuits', 'Suits and sets'], ['bottoms', 'Jeans and trousers'], ['jackets', 'Jackets and coats'], ['knitwear', 'Knitwear'], ['skirts', 'Skirts'], ['nightwear', 'Pyjamas']] },
  { id: 'modest', name: 'Modest wear', subs: [['abayas', 'Abayas and ferace'], ['tunics', 'Tunics and capes'], ['hijabs', 'Hijabs and shawls'], ['msets', 'Modest sets']] },
  { id: 'men', name: 'Men', subs: [['suits', 'Suits'], ['blazers', 'Blazers'], ['shirts', 'Shirts'], ['tees', 'T-shirts and polos'], ['trousers', 'Jeans and trousers'], ['tracksuits', 'Tracksuits'], ['sweats', 'Sweatshirts'], ['jackets', 'Jackets and coats'], ['nightwear', 'Pyjamas'], ['basics', 'Socks and underwear']] },
  { id: 'kids', name: 'Kids and baby', subs: [['baby', 'Baby'], ['girls', 'Girls'], ['boys', 'Boys'], ['kshoes', 'Kids’ shoes'], ['school', 'School']] },
  { id: 'tech', name: 'Solar and tech', subs: [['solar', 'Solar lighting'], ['power', 'Power banks and fans'], ['audio', 'Speakers and earbuds'], ['calc', 'Calculators'], ['tools', 'Tools']] },
  { id: 'home', name: 'Home and living', subs: [['bath', 'Bath and towels'], ['bedding', 'Bedding'], ['kitchen', 'Cookware'], ['tea', 'Tea and dining'], ['decor', 'Rugs and décor'], ['nets', 'Mosquito nets']] },
  { id: 'beauty', name: 'Beauty', subs: [['skincare', 'Skincare'], ['makeup', 'Makeup'], ['haircare', 'Hair care'], ['hairext', 'Wigs and braids'], ['fragrance', 'Perfume'], ['bodycare', 'Body care'], ['grooming', 'Clippers and grooming']] },
  { id: 'shoes', name: 'Shoes and bags', subs: [['sneakers', 'Sneakers'], ['flats', 'Flats and slip-ons'], ['sandals', 'Sandals and slides'], ['heels', 'Heels and mules'], ['boots', 'Boots'], ['mshoes', 'Men’s shoes'], ['handbags', 'Handbags'], ['backpacks', 'Backpacks and work bags']] },
  { id: 'acc', name: 'Accessories', subs: [['watches', 'Watches'], ['ties', 'Ties and cufflinks'], ['sunglasses', 'Eyewear'], ['wallets', 'Wallets and belts'], ['jewellery', 'Jewellery']] },
  { id: 'sports', name: 'Sports', subs: [['football', 'Football'], ['running', 'Running'], ['gym', 'Gym wear']] },
  { id: 'pantry_za', name: 'Food cupboard', subs: [['snacks', 'Rusks and snacks']] }
];
const CAT_MW = [{ id: 'pantry', name: 'Pantry' }, { id: 'tea', name: 'Tea and coffee' }, { id: 'fashion', name: 'Chitenje and fashion' }, { id: 'crafts', name: 'Crafts' }];
const catOf = id => CAT.find(c => c.id === id) || CAT_MW.find(c => c.id === id) || (id === 'custom' ? { id: 'custom', name: 'Requested items', subs: [] } : undefined);
const subName = (c, s) => { const C = CAT.find(x => x.id === c); const t = C && C.subs.find(x => x[0] === s); return t ? t[1] : ''; };

const SELLERS = {
  ny: { name: 'Nyasa202', color: '#2350D8', from: 'Istanbul', official: true, blurb: 'Our own selection from Istanbul brands and workshops. Checked and photographed by our team.' },
  linga: { name: 'Linga Closet', color: '#B4532A', from: 'Istanbul', example: true, blurb: 'Womenswear and occasion dresses picked in Istanbul. Ships with the Nyasa202 weekly flight.' },
  tonde: { name: 'Tonde Gents', color: '#22336B', from: 'Istanbul', example: true, blurb: 'Suits, shirts and shoes for weddings and the office.' },
  mwayi: { name: 'Mwayi Kids', color: '#C28A12', from: 'Istanbul', example: true, blurb: 'Kids’ clothes, school wear and baby sets.' },
  home: { name: 'Nyasa202 Home Makers', color: '#C4421B', from: 'Lilongwe', official: true, blurb: 'Malawian producers we work with directly.' }
};
const SZ = { KS: ['13', '1', '2', '3', '4', '5', '6', '7', '8'], BRA: ['32B', '34B', '34C', '36B', '36C', '38C'], W: ['XS', 'S', 'M', 'L', 'XL'], WN: ['36', '38', '40', '42', '44'], M: ['S', 'M', 'L', 'XL', 'XXL'], MS: ['46', '48', '50', '52', '54'], MJ: ['30', '32', '34', '36', '38'], SH: ['36', '37', '38', '39', '40', '41'], MSH: ['40', '41', '42', '43', '44', '45'], U: ['36', '38', '40', '42', '44'], K: ['2–3y', '4–5y', '6–7y', '8–9y', '10–11y'], B: ['0–3m', '3–6m', '6–12m', '12–18m'], AB: ['52', '54', '56', '58'], R: ['S/M', 'L/XL'], BED: ['Double', 'King'], RUG: ['120×170', '160×230'], B2: ['6–9m', '9–12m', '12–18m'], K2: ['5–6y', '7–8y', '9–10y', '11–12y'], KSH: ['24', '26', '28', '30', '32', '34'] };
const CL = { Black: '#26282C', White: '#E7EAEE', Navy: '#22336B', Emerald: '#127A5E', Rust: '#B4532A', Sand: '#C8B48F', Sage: '#8FA58A', Ivory: '#EFE8DA', Blush: '#E3A9A6', Cream: '#E9E1D0', Mocha: '#7A5A45', Beige: '#CDB998', Olive: '#6F7449', Rose: '#D49AA0', 'Mid blue': '#4C6E9C', Ecru: '#E6DFCF', Caramel: '#B07A45', Plum: '#6B3557', Champagne: '#CDB48A', Wine: '#6E1F33', Teal: '#11616A', Charcoal: '#3A4049', Royal: '#263C8C', Sky: '#8DB7E3', Lilac: '#B8A6D9', 'Pale blue': '#A9C3DE', Pink: '#E4B9C0', Bottle: '#1F5B40', Clay: '#B4664A', Indigo: '#2E3F66', Grey: '#6D737B', Stone: '#B9AE95', Maroon: '#6A2333', Sunshine: '#E8C35E', Mint: '#9CCFB7', Cloud: '#D9DEE5', Gold: '#D2A84A', Red: '#C83A3A', Blue: '#2F64C8', Yellow: '#D9A82A', Sea: '#2E8B8B', Terracotta: '#B5603F', Turquoise: '#2A9DA5', Coral: '#E07A5F', 'Gold rim': '#C9A227', 'Silver rim': '#9AA4AD', Copper: '#B8692E', Nude: '#D8B49A', Tan: '#B98A5E', Brown: '#6B4428', Burgundy: '#5C2131', Camel: '#B07A45', Silver: '#A9B0B7', 'Rose gold': '#C99A86', Tortoise: '#6B4A2B', Green: '#2F8A4A', Earth: '#A0715A', Ocean: '#2F6F86', 'Dusty blue': '#7E97B5', Khaki: '#A39A72', Amber: '#C98A2E', Rosewater: '#D87C93', Pearl: '#E8E2D6', Cocoa: '#6B4A35', Natural: '#C9A26A', Mahogany: '#8A5A34', Sunrise: '#D9532B', Lake: '#1F6FA8', Leaf: '#3B8A3E' };
const col = n => [n, CL[n] || '#888888'];
const P = [];
function add(id, cat, sub, name, artk, colors, sz, base, kg, x = {}) {
  P.push(Object.assign({ id, dir: id.startsWith('mw') ? 'mw' : 'tr', hub: id.startsWith('mw') ? null : id.startsWith('in-') ? 'IN' : id.startsWith('za-') ? 'ZA' : 'TR', cat, sub, name, art: artk, colors: colors.map(c => Array.isArray(c) ? c : col(c)), sizes: sz ? SZ[sz] : null, szk: sz, base, kg, tags: [], pop: 60, seller: 'ny', desc: '' }, x));
}

add("tr-scubadress", "women", "dresses", "Embellished off-shoulder maxi dress", "dress", ["Black"], "W", 699.32, 0.5, {"tags": ["wedding"], "deal": 12, "left": 14, "brand": "Modafeminen", "img": ["img/p/tr-scubadress-1.webp", "img/p/tr-scubadress-2.webp"], "pop": 84, "desc": "Stretch scuba fabric with stone embellishment and an off-shoulder neckline. Made for receptions and evenings out."});
add("tr-panimaxi", "women", "dresses", "Long-sleeve dress with flared skirt", "dress", ["Black"], "W", 756.45, 0.5, {"tags": ["church", "wedding"], "brand": "Grimelange", "img": ["img/p/tr-panimaxi-1.webp", "img/p/tr-panimaxi-2.webp"], "pop": 88, "desc": "Stretch viscose bodice with a long, flared woven poplin skirt."});
add("tr-ruffle", "women", "dresses", "Long-sleeve tiered ruffle dress", "dress", ["Burgundy"], "W", 664.05, 0.4, {"seller": "linga", "brand": "JE-TU", "img": ["img/p/tr-ruffle-1.webp", "img/p/tr-ruffle-2.webp"], "pop": 83, "desc": "Layered ruffle skirt in a deep burgundy."});
add("tr-dropblouse", "women", "tops", "Off-shoulder long-sleeve top", "shirt", ["Black"], "W", 574, 0.25, {"tags": ["office", "church"], "isNew": true, "brand": "Esra Helvacı", "img": ["img/p/tr-dropblouse-1.webp", "img/p/tr-dropblouse-2.webp"], "pop": 76, "desc": "A soft, fitted top with an asymmetric off-shoulder neckline."});
add("tr-polotop", "women", "tops", "Striped-collar ribbed knit top", "tee", [["Black and white", "#26282C"]], "W", 199, 0.2, {"brand": "Chicup Aura", "img": ["img/p/tr-polotop-1.webp"], "pop": 74, "desc": "Fine rib knit with a striped polo collar and cuffs."});
add("tr-palazzo", "women", "bottoms", "High-waist wide-leg jeans", "jeans", [["Dark wash", "#2F3A4F"]], "WN", 599, 0.6, {"deal": 10, "left": 20, "brand": "Macharel Jeans", "img": ["img/p/tr-palazzo-1.webp", "img/p/tr-palazzo-2.webp"], "pop": 87, "desc": "High waist and a wide leg that skims the floor."});
add("tr-flareskirt", "women", "skirts", "High-waist flared knee skirt", "skirt", ["Black"], "W", 633.15, 0.3, {"tags": ["church", "office"], "brand": "Jument", "img": ["img/p/tr-flareskirt-1.webp", "img/p/tr-flareskirt-2.webp"], "pop": 87, "desc": "Light stretch fabric with a flared, knee-length cut."});
add("tr-pyjama", "women", "nightwear", "Cotton long-sleeve pyjama set", "set", ["Burgundy"], "W", 1016, 0.4, {"tags": ["gift"], "isNew": true, "brand": "Penti", "img": ["img/p/tr-pyjama-1.webp", "img/p/tr-pyjama-2.webp"], "pop": 73, "desc": "Soft cotton top with printed trousers."});
add("tr-poncho", "modest", "tunics", "Belted cape poncho", "abaya", ["Black"], "W", 651, 0.5, {"tags": ["eid"], "brand": "Giyim Gezegeni", "img": ["img/p/tr-poncho-1.webp"], "pop": 86, "desc": "A loose cape with a slim belt. Sits over dresses and trousers."});
add("tr-knittunic", "modest", "tunics", "Crew-neck knit tunic", "abaya", ["Brown"], "W", 485.99, 0.45, {"tags": ["eid", "church"], "brand": "İmaj Butik", "img": ["img/p/tr-knittunic-1.webp", "img/p/tr-knittunic-2.webp"], "pop": 84, "desc": "Mercerised knit with a relaxed, longline fit."});
add("tr-knitset", "modest", "msets", "Knit poncho and trouser set", "set", ["Ecru"], "W", 809.52, 0.7, {"tags": ["eid", "office"], "brand": "Cloudy", "img": ["img/p/tr-knitset-1.webp", "img/p/tr-knitset-2.webp"], "pop": 82, "desc": "Two-piece knit set. Wear together or apart."});
add("tr-shawl", "modest", "hijabs", "Floral cotton shawl", "scarves", ["Dusty blue"], null, 197.99, 0.15, {"tags": ["eid", "gift"], "brand": "Mira İpek", "img": ["img/p/tr-shawl-1.webp", "img/p/tr-shawl-2.webp"], "pop": 88, "desc": "Soft cotton with a watercolour floral print. Drapes without slipping."});
add("tr-bone", "modest", "hijabs", "Non-slip stretch underscarf", "scarves", ["Black"], null, 180.82, 0.08, {"brand": "Nanak", "img": ["img/p/tr-bone-1.webp", "img/p/tr-bone-2.webp"], "pop": 87, "desc": "A stretchy cap that keeps your hijab in place all day."});
add("tr-suitnavy", "men", "suits", "Slim-fit stretch suit", "suit", ["Navy"], "MS", 6499, 1.4, {"tags": ["wedding", "office"], "fit": "slim", "deal": 10, "left": 9, "brand": "D'S Damat", "img": ["img/p/tr-suitnavy-1.webp", "img/p/tr-suitnavy-2.webp"], "pop": 84, "desc": "Lined jacket with a double vent and stretch trousers. Ready for weddings and interviews."});
add("tr-suitblack", "men", "suits", "Slim-fit black suit", "suit", ["Black"], "MS", 3600.71, 1.4, {"tags": ["wedding", "office"], "fit": "slim", "isNew": true, "seller": "tonde", "brand": "Altınyıldız Classics", "img": ["img/p/tr-suitblack-1.webp", "img/p/tr-suitblack-2.webp"], "pop": 80, "desc": "Narrow cut with a classic notch lapel."});
add("tr-whiteshirt", "men", "shirts", "Easy-iron slim-fit dress shirt", "shirt", ["White"], "M", 399.95, 0.3, {"tags": ["office", "church", "wedding", "school"], "brand": "Tudors", "img": ["img/p/tr-whiteshirt-1.webp", "img/p/tr-whiteshirt-2.webp"], "pop": 93, "desc": "Easy to iron and breathable. Takes a tie."});
add("tr-shirt2", "men", "shirts", "Easy-iron shirts, 2-pack", "shirt", [["Black and white", "#26282C"]], "M", 673.99, 0.55, {"tags": ["office"], "deal": 15, "left": 25, "brand": "Tudors", "img": ["img/p/tr-shirt2-1.webp", "img/p/tr-shirt2-2.webp"], "pop": 86, "desc": "One black and one white. Slim fit and easy to iron."});
add("tr-whitetee", "men", "tees", "Pure cotton crew-neck T-shirt", "tee", ["White"], "M", 315.9, 0.2, {"isNew": true, "brand": "Altınyıldız Classics", "img": ["img/p/tr-whitetee-1.webp", "img/p/tr-whitetee-2.webp"], "pop": 94, "desc": "A slim-fit basic tee in 100% cotton."});
add("tr-organictee", "men", "tees", "Heavy organic cotton T-shirt", "tee", ["Black"], "M", 254.5, 0.25, {"deal": 15, "left": 30, "brand": "Grimelange", "img": ["img/p/tr-organictee-1.webp", "img/p/tr-organictee-2.webp"], "pop": 91, "desc": "Thick organic cotton in a comfortable fit."});
add("tr-mavijeans", "men", "trousers", "Jake dark comfort jeans", "jeans", ["Indigo"], "MJ", 1299.99, 0.7, {"isNew": true, "brand": "Mavi", "img": ["img/p/tr-mavijeans-1.webp", "img/p/tr-mavijeans-2.webp"], "pop": 78, "desc": "Dark wash denim with comfort stretch."});
add("tr-tracksuit", "men", "tracksuits", "Piped tracksuit set", "track", ["Black"], "M", 991.63, 0.8, {"deal": 10, "left": 18, "brand": "Fors Life", "img": ["img/p/tr-tracksuit-1.webp", "img/p/tr-tracksuit-2.webp"], "pop": 77, "desc": "Zip top and joggers with contrast piping."});
add("tr-rainjacket", "men", "jackets", "Fleece-lined waterproof jacket", "jacket", ["Black"], "M", 1182.58, 0.8, {"brand": "Fluend", "img": ["img/p/tr-rainjacket-1.webp", "img/p/tr-rainjacket-2.webp"], "pop": 83, "desc": "Keeps out rain and wind, with a warm fleece lining and a hood."});
add("tr-newborn", "kids", "baby", "Bee print newborn set, 3 pieces", "onesie", ["Sunshine"], "B", 184.85, 0.2, {"tags": ["gift"], "brand": "Minibird Baby", "img": ["img/p/tr-newborn-1.webp", "img/p/tr-newborn-2.webp"], "pop": 81, "desc": "Hat, bodysuit and striped trousers in soft cotton."});
add("tr-teddyset", "kids", "baby", "Teddy hoodie and jogger set", "onesie", ["Stone"], "B2", 599, 0.35, {"tags": ["gift"], "seller": "mwayi", "brand": "Civil Baby", "img": ["img/p/tr-teddyset-1.webp", "img/p/tr-teddyset-2.webp"], "pop": 72, "desc": "Two-piece set with a teddy print, for 6 to 18 months."});
add("tr-partydress", "kids", "girls", "Girls’ sequin tulle party dress", "dress", ["Navy"], "K", 849, 0.35, {"tags": ["wedding", "church"], "seller": "mwayi", "brand": "Rumi Kids", "img": ["img/p/tr-partydress-1.webp", "img/p/tr-partydress-2.webp"], "pop": 71, "desc": "Sequin top, layered tulle skirt and a satin bow."});
add("tr-boysuit", "kids", "boys", "Boys’ three-piece suit", "suit", ["Black"], "K", 1500, 0.7, {"tags": ["wedding", "church"], "brand": "Hikko Kids", "img": ["img/p/tr-boysuit-1.webp", "img/p/tr-boysuit-2.webp"], "pop": 84, "desc": "Jacket, waistcoat and trousers for weddings and church."});
add("tr-kidtrack", "kids", "boys", "Kids’ fleece hoodie tracksuit", "hoodie", ["Navy"], "K2", 349, 0.5, {"tags": ["school"], "brand": "", "img": ["img/p/tr-kidtrack-1.webp", "img/p/tr-kidtrack-2.webp"], "pop": 70, "desc": "A warm unisex tracksuit for ages 5 to 12."});
add("tr-schoolbag", "kids", "school", "School bag set with lunch bag", "backpack", ["Blush"], null, 924.27, 0.9, {"tags": ["school", "gift"], "brand": "Royal Glow", "img": ["img/p/tr-schoolbag-1.webp", "img/p/tr-schoolbag-2.webp"], "pop": 76, "desc": "Backpack, insulated lunch bag and pencil case."});
add("tr-towels", "home", "bath", "Cotton bath towel set, 4 pieces", "towels", [["Grey", "#6D737B"]], null, 728.04, 1.8, {"tags": ["hotel", "gift", "wedding"], "deal": 15, "left": 16, "brand": "Mürdüm Home", "img": ["img/p/tr-towels-1.webp", "img/p/tr-towels-2.webp"], "pop": 87, "desc": "Bath and hand towels in 100% cotton."});
add("tr-robe", "home", "bath", "Hooded cotton bathrobe", "robe", ["Charcoal"], "R", 650, 1.1, {"tags": ["hotel"], "brand": "Dnz Gülcan", "img": ["img/p/tr-robe-1.webp", "img/p/tr-robe-2.webp"], "pop": 84, "desc": "Pure cotton with a hood. Dries fast and fits men and women."});
add("tr-duvet", "home", "bedding", "Double duvet set with fitted sheet", "bedding", [["Burgundy and grey", "#5C2131"]], null, 630.99, 1.6, {"tags": ["hotel", "wedding"], "isNew": true, "deal": 10, "left": 12, "brand": "İqon", "img": ["img/p/tr-duvet-1.webp", "img/p/tr-duvet-2.webp"], "pop": 88, "desc": "Duvet cover, fitted sheet and pillowcases for a double bed."});
add("tr-pots", "home", "kitchen", "Cemre steel cookware set, 8 pieces", "pot", ["Silver"], null, 2733.94, 5.0, {"tags": ["hotel", "wedding"], "isNew": true, "brand": "Emsan", "img": ["img/p/tr-pots-1.webp"], "pop": 91, "desc": "Stainless steel pots with lids. Works on gas, electric and induction."});
add("tr-teapot", "home", "tea", "Double teapot set, 4 pieces", "cezve", ["Silver"], null, 1126.82, 1.6, {"tags": ["gift", "wedding", "hotel"], "brand": "Taç", "img": ["img/p/tr-teapot-1.webp"], "pop": 84, "desc": "Stainless steel stacking teapots, 1.25 L and 2 L."});
add("tr-dinner", "home", "tea", "Çisil porcelain dinner set, 24 pieces", "plates", ["White"], null, 1899, 6.0, {"tags": ["wedding", "gift", "hotel"], "deal": 10, "left": 10, "brand": "Kütahya Porselen", "img": ["img/p/tr-dinner-1.webp", "img/p/tr-dinner-2.webp"], "pop": 86, "desc": "Porcelain plates and bowls for six."});
add("tr-niacinamide", "beauty", "skincare", "Niacinamide 10% + Zinc 1% serum, 30 ml", "serum", [["30 ml", "#E9E1D0"]], null, 445, 0.1, {"brand": "The Ordinary", "img": ["img/p/tr-niacinamide-1.webp"], "pop": 90, "desc": "Targets the look of dark spots and large pores."});
add("tr-spf", "beauty", "skincare", "Glow Primer SPF 50, 80 ml", "serum", [["80 ml", "#E8B4B0"]], null, 499.9, 0.15, {"deal": 10, "left": 30, "brand": "Calliel", "img": ["img/p/tr-spf-1.webp"], "pop": 95, "desc": "A tinted primer with SPF 50 that evens out skin tone."});
add("tr-hairmask", "beauty", "haircare", "Keratin and argan hair mask, 2 × 300 ml", "haircare", [["2 × 300 ml", "#C98A2E"]], null, 374.49, 0.7, {"brand": "Restorex", "img": ["img/p/tr-hairmask-1.webp"], "pop": 81, "desc": "A repairing mask for dry and damaged hair."});
add("tr-q10", "beauty", "bodycare", "Q10 firming body lotion, 250 ml", "jar", [["250 ml", "#E8E2D6"]], null, 129.46, 0.3, {"tags": ["gift"], "brand": "NIVEA", "img": ["img/p/tr-q10-1.webp"], "pop": 92, "desc": "Firming body lotion with Q10 and vitamin C."});
add("tr-anton", "shoes", "sneakers", "Anton sneakers", "sneaker", ["Black"], "MSH", 1212.84, 0.9, {"isNew": true, "deal": 12, "left": 15, "brand": "Lufian", "img": ["img/p/tr-anton-1.webp", "img/p/tr-anton-2.webp"], "pop": 80, "desc": "Everyday low-tops with a cushioned sole."});
add("tr-wsneak", "shoes", "sneakers", "Women’s canvas platform sneakers", "sneaker", ["Black"], "SH", 683.45, 0.7, {"brand": "Pasyone", "img": ["img/p/tr-wsneak-1.webp", "img/p/tr-wsneak-2.webp"], "pop": 91, "desc": "Light, casual sneakers for every day."});
add("tr-heels", "shoes", "heels", "Leather slingback heels with buckle", "heels", ["Black"], "SH", 899.9, 0.7, {"tags": ["wedding", "office", "church"], "brand": "Camaiore", "img": ["img/p/tr-heels-1.webp", "img/p/tr-heels-2.webp"], "pop": 84, "desc": "Pointed toe, slim heel and a buckle strap."});
add("tr-derby", "shoes", "mshoes", "Leather derby shoes", "loafer", ["Black"], "MSH", 1831.09, 1.0, {"tags": ["office", "wedding", "church"], "seller": "tonde", "brand": "Lusive", "img": ["img/p/tr-derby-1.webp", "img/p/tr-derby-2.webp"], "pop": 72, "desc": "100% genuine leather for the office and weddings."});
add("tr-loafer", "shoes", "mshoes", "Leather boat shoes", "loafer", [["Black and brown", "#3B2A20"]], "MSH", 1001.9, 0.9, {"tags": ["wedding", "office"], "brand": "Liarca", "img": ["img/p/tr-loafer-1.webp", "img/p/tr-loafer-2.webp"], "pop": 71, "desc": "Hand-finished leather boat shoes in black and brown."});
add("tr-shoulderbag", "shoes", "handbags", "Soft faux-leather shoulder bag", "bag", ["Black"], null, 349, 0.5, {"deal": 12, "left": 22, "seller": "linga", "brand": "Hapbuy", "img": ["img/p/tr-shoulderbag-1.webp", "img/p/tr-shoulderbag-2.webp"], "pop": 91, "desc": "Soft textured faux leather with plenty of room inside."});
add("tr-boxbag", "shoes", "handbags", "Silver glitter clutch", "clutch", ["Silver"], null, 293.82, 0.3, {"tags": ["wedding", "gift"], "brand": "Moom Bag", "img": ["img/p/tr-boxbag-1.webp", "img/p/tr-boxbag-2.webp"], "pop": 88, "desc": "A sparkly evening clutch for weddings and parties."});
add("tr-lenovo", "shoes", "backpacks", "B210 15.6\" laptop backpack", "backpack", ["Black"], null, 564, 0.7, {"tags": ["office", "school"], "brand": "Lenovo", "img": ["img/p/tr-lenovo-1.webp", "img/p/tr-lenovo-2.webp"], "pop": 86, "desc": "A padded sleeve for laptops up to 15.6 inches."});
add("tr-casio", "acc", "watches", "MTP-V001D steel watch", "watch", ["Silver"], null, 1369.64, 0.2, {"tags": ["gift", "office"], "brand": "Casio", "img": ["img/p/tr-casio-1.webp", "img/p/tr-casio-2.webp"], "pop": 88, "desc": "A classic analogue Casio on a steel bracelet."});
add("tr-casiow", "acc", "watches", "LTP-V007G gold-tone watch", "watch", ["Gold"], null, 2399, 0.2, {"tags": ["gift", "wedding"], "brand": "Casio", "img": ["img/p/tr-casiow-1.webp"], "pop": 82, "desc": "A slim gold-tone Casio for women."});
add("tr-glasses", "acc", "sunglasses", "Pilot-frame blue-light glasses", "shades", ["Black"], null, 316.68, 0.15, {"brand": "TomyHelf", "img": ["img/p/tr-glasses-1.webp", "img/p/tr-glasses-2.webp"], "pop": 82, "desc": "Blue-light lenses for screens in a light pilot frame."});
add("tr-necklace", "acc", "jewellery", "Pearl and enamel layered necklace set", "necklace", ["Gold"], null, 149, 0.05, {"tags": ["gift", "wedding"], "deal": 10, "left": 40, "brand": "MagicStone", "img": ["img/p/tr-necklace-1.webp", "img/p/tr-necklace-2.webp"], "pop": 87, "desc": "Three necklaces to wear together or alone."});
add("tr-turf", "sports", "football", "Deportivo III turf football boots", "sneaker", ["Black"], "MSH", 2549, 1.0, {"isNew": true, "brand": "adidas", "img": ["img/p/tr-turf-1.webp", "img/p/tr-turf-2.webp"], "pop": 80, "desc": "Rubber studs for artificial turf and hard pitches."});
add("tr-leggings", "sports", "gym", "High-waist sculpting leggings", "trousers", ["Black"], "W", 197.65, 0.25, {"deal": 10, "left": 35, "brand": "BiavSi", "img": ["img/p/tr-leggings-1.webp"], "pop": 91, "desc": "A high waist and a firm hold, for the gym or every day."});

add("tr-retrosneak", "shoes", "sneakers", "Retro suede sneakers", "sneaker", ["Brown"], "SH", 776.0, 0.8, {"brand": "Daxtors", "img": ["img/p/tr-retrosneak-1.webp"], "pop": 79, "desc": "Soft suede upper with retro stripes and a cushioned orthopaedic insole."});
add("tr-beigesneak", "shoes", "sneakers", "Chunky everyday sneakers", "sneaker", ["Beige"], "SH", 738.75, 0.8, {"brand": "Pasyone", "img": ["img/p/tr-beigesneak-1.webp"], "pop": 89, "desc": "Cream and beige panels on a thick, comfortable sole."});
add("tr-comfyflats", "shoes", "flats", "Non-slip comfort slip-ons", "loafer", ["Black"], "SH", 620.62, 0.6, {"tags": ["office", "church"], "brand": "Aymood", "img": ["img/p/tr-comfyflats-1.webp"], "pop": 81, "desc": "Orthopaedic insole and a non-slip sole for long days on your feet."});
add("tr-maryjane", "shoes", "flats", "Tweed Mary Jane flats", "loafer", ["Beige"], "SH", 328.87, 0.5, {"tags": ["church", "office"], "brand": "Beyond", "img": ["img/p/tr-maryjane-1.webp"], "pop": 81, "desc": "Tweed with a gold buckle strap and a soft sole."});
add("tr-fishsandal", "shoes", "sandals", "Suede fisherman sandals", "loafer", ["Brown"], "SH", 729.0, 0.6, {"isNew": true, "brand": "Scarpebutik", "img": ["img/p/tr-fishsandal-1.webp"], "pop": 80, "desc": "Woven suede straps, a buckle ankle strap and a cushioned footbed."});
add("tr-archfit", "shoes", "sandals", "Arch Fit Footsteps sandals", "loafer", ["Black"], "SH", 1773.7, 0.6, {"brand": "Skechers", "img": ["img/p/tr-archfit-1.webp"], "pop": 73, "desc": "Skechers Arch Fit support in a two-strap sandal."});
add("tr-evaslides", "shoes", "sandals", "Cloud EVA slides", "sneaker", ["Pink"], "SH", 199.9, 0.35, {"deal": 15, "left": 40, "brand": "Sunyoga", "img": ["img/p/tr-evaslides-1.webp"], "pop": 80, "desc": "A thick, soft EVA sole. Light, waterproof and easy to clean."});
add("tr-silverheels", "shoes", "heels", "Silver glitter ankle-strap heels", "heels", ["Silver"], "SH", 678.43, 0.6, {"tags": ["wedding"], "brand": "Savves", "img": ["img/p/tr-silverheels-1.webp"], "pop": 78, "desc": "Pointed toe, slim heel and a sparkly finish for receptions."});
add("tr-ankleboots", "shoes", "boots", "Leather pointed ankle boots", "heels", ["Black"], "SH", 1252.18, 1.0, {"tags": ["office"], "brand": "Camaiore", "img": ["img/p/tr-ankleboots-1.webp"], "pop": 88, "desc": "Real leather with a block heel and a side zip, for the cold season."});
add("tr-trailsneak", "shoes", "sneakers", "Trail-style men’s sneakers", "sneaker", ["Black"], "MSH", 812.68, 0.9, {"brand": "Pro Jack", "img": ["img/p/tr-trailsneak-1.webp"], "pop": 79, "desc": "A grippy sole and a breathable upper for everyday wear."});
add("tr-courtsneak", "shoes", "sneakers", "White court sneakers", "sneaker", ["White"], "MSH", 739.99, 0.9, {"isNew": true, "brand": "Pro Jack", "img": ["img/p/tr-courtsneak-1.webp"], "pop": 75, "desc": "Clean white court style. Runs small, so order one size up."});
add("tr-puma", "shoes", "sneakers", "Court Classic Vulc sneakers", "sneaker", [["Black and white", "#26282C"]], "MSH", 2291.0, 0.9, {"brand": "Puma", "img": ["img/p/tr-puma-1.webp"], "pop": 85, "desc": "Canvas Puma classic with a vulcanised sole. Unisex sizing."});
add("tr-chunkyderby", "shoes", "mshoes", "Chunky leather derby shoes", "loafer", ["Black"], "MSH", 1233.56, 1.1, {"tags": ["office", "church", "school"], "brand": "Mhoda Shoes", "img": ["img/p/tr-chunkyderby-1.webp"], "pop": 74, "desc": "Lace-up leather with a thick, grippy sole."});
add("tr-mensandal", "shoes", "sandals", "Orthopaedic strap sandals", "loafer", ["Cream"], "MSH", 335.0, 0.5, {"brand": "Gezer", "img": ["img/p/tr-mensandal-1.webp"], "pop": 77, "desc": "Adjustable buckle straps and an orthopaedic footbed."});
add("tr-menslides", "shoes", "sandals", "Men’s EVA slides", "sneaker", ["Black"], "MSH", 144.0, 0.35, {"deal": 10, "left": 50, "brand": "Gezer", "img": ["img/p/tr-menslides-1.webp"], "pop": 77, "desc": "Light slides for the house, the beach and wet floors."});
add("tr-leatherpack", "shoes", "backpacks", "Washed leather-look backpack", "backpack", ["Black"], null, 682.47, 0.7, {"brand": "Demy", "img": ["img/p/tr-leatherpack-1.webp"], "pop": 85, "desc": "A soft washed finish with plenty of zip pockets."});
add("tr-kidsneak", "kids", "kshoes", "Kids’ velcro school sneakers", "sneaker", [["Black and white", "#26282C"]], "KSH", 346.04, 0.5, {"tags": ["school"], "brand": "Jackers", "img": ["img/p/tr-kidsneak-1.webp"], "pop": 75, "desc": "Easy velcro straps, smart enough for school."});
add("tr-kidsandal", "kids", "kshoes", "Girls’ closed-toe sandals", "sneaker", ["Grey"], "KSH", 573.11, 0.4, {"brand": "Moda Lime", "img": ["img/p/tr-kidsandal-1.webp"], "pop": 78, "desc": "Velcro fastening, a closed toe and an orthopaedic sole."});
add("tr-runfalcon", "sports", "running", "Runfalcon 5 running shoes", "sneaker", ["Black"], "SH", 2518.08, 0.7, {"isNew": true, "brand": "adidas", "img": ["img/p/tr-runfalcon-1.webp"], "pop": 87, "desc": "Light, cushioned running shoes from adidas."});
add("tr-wallet", "acc", "wallets", "Card and cash wallet in a gift box", "clutch", ["Black"], null, 899.0, 0.2, {"tags": ["gift"], "brand": "Kiğılı", "img": ["img/p/tr-wallet-1.webp"], "pop": 91, "desc": "A slim wallet with card slots and a note section. Arrives gift-boxed."});
add("tr-gloveddress", "women", "dresses", "Strapless gown with gloves and scarf", "dress", ["Burgundy"], "W", 1500.0, 0.5, {"tags": ["wedding"], "brand": "Tayt Vegas", "img": ["img/p/tr-gloveddress-1.webp"], "pop": 80, "desc": "A fitted strapless gown with matching sheer gloves and neck scarf."});
add("tr-slitgown", "women", "dresses", "Crepe evening gown with side slit", "dress", ["Burgundy"], "W", 649.0, 0.5, {"tags": ["wedding"], "deal": 10, "left": 18, "brand": "Lacase", "img": ["img/p/tr-slitgown-1.webp"], "pop": 81, "desc": "Flowing crepe with thin straps and a high side slit."});
add("tr-starsweater", "women", "knitwear", "Oversize star knit jumper", "tee", ["Black"], "W", 444.15, 0.5, {"brand": "STF Moda", "img": ["img/p/tr-starsweater-1.webp"], "pop": 83, "desc": "A soft oversize knit with a red star on the front."});
add("tr-cropcardigan", "women", "knitwear", "Ribbed crop cardigan", "shirt", ["Grey"], "W", 649.0, 0.35, {"isNew": true, "brand": "Noi Belis", "img": ["img/p/tr-cropcardigan-1.webp"], "pop": 79, "desc": "Soft rib knit with a wide collar and buttons."});
add("tr-suedebomber", "women", "jackets", "Oversize suede bomber jacket", "jacket", ["Cream"], "W", 1448.78, 0.9, {"brand": "Moda Armanc", "img": ["img/p/tr-suedebomber-1.webp"], "pop": 78, "desc": "A suede-look bomber with a zip front and shoulder tabs."});
add("tr-joggers3", "women", "bottoms", "Wide-leg joggers, 3-pack", "trousers", [["Black, grey and navy", "#3A4049"]], "W", 849.99, 1.0, {"deal": 12, "left": 25, "brand": "Kimstyle", "img": ["img/p/tr-joggers3-1.webp"], "pop": 75, "desc": "Three pairs of soft straight-leg joggers in black, grey and navy."});
add("tr-relaxedtee", "women", "tops", "Relaxed organic cotton tee", "tee", ["White"], "W", 280.68, 0.2, {"brand": "Grimelange", "img": ["img/p/tr-relaxedtee-1.webp"], "pop": 92, "desc": "Relaxed fit in 100% organic cotton, with side slits."});
add("tr-greycape", "modest", "tunics", "Belted cape poncho, grey", "abaya", ["Grey"], "W", 651.0, 0.5, {"tags": ["eid"], "brand": "Giyim Gezegeni", "img": ["img/p/tr-greycape-1.webp"], "pop": 81, "desc": "The best-selling belted cape in a soft grey."});
add("tr-blacktunic", "modest", "tunics", "Longline knit tunic, black", "abaya", ["Black"], "W", 502.39, 0.45, {"tags": ["eid", "church"], "brand": "İmaj Butik", "img": ["img/p/tr-blacktunic-1.webp"], "pop": 85, "desc": "A relaxed longline knit with side slits."});
add("tr-ribtunic", "modest", "tunics", "Ribbed polo-collar tunic", "abaya", ["Sage"], "W", 444.38, 0.45, {"tags": ["eid"], "brand": "N.S Neva Style", "img": ["img/p/tr-ribtunic-1.webp"], "pop": 72, "desc": "Fine rib knit with a polo collar and side slits."});
add("tr-zipjacket", "men", "jackets", "Wool-blend zip jacket", "jacket", ["Black"], "M", 1360.45, 1.0, {"brand": "Boymen", "img": ["img/p/tr-zipjacket-1.webp"], "pop": 70, "desc": "A shirt collar, zip front and a warm wool-blend feel."});
add("tr-uspashirt", "men", "shirts", "Button-down cotton shirt", "shirt", ["White"], "M", 1999.95, 0.3, {"tags": ["office", "church"], "brand": "U.S. Polo Assn.", "img": ["img/p/tr-uspashirt-1.webp"], "pop": 85, "desc": "Crisp white cotton with the embroidered logo."});
add("tr-halfzip", "men", "sweats", "Fleece-lined half-zip sweatshirt", "hoodie", ["Black"], "M", 738.16, 0.6, {"brand": "Tudors", "img": ["img/p/tr-halfzip-1.webp"], "pop": 92, "desc": "Cotton outside, fleece inside, with a half zip."});
add("tr-wovencoat", "men", "jackets", "Slim-fit wool-blend coat", "jacket", ["Black"], "M", 2336.0, 1.6, {"tags": ["office", "wedding"], "brand": "Delpino", "img": ["img/p/tr-wovencoat-1.webp"], "pop": 84, "desc": "A long slim coat with a stand collar, for cold mornings and smart days."});
add("tr-mpyjama", "men", "nightwear", "Cotton pyjama set", "set", ["Black"], "M", 1389.0, 0.6, {"tags": ["gift"], "brand": "D'S Damat", "img": ["img/p/tr-mpyjama-1.webp"], "pop": 89, "desc": "Pure cotton top and trousers with a button neck."});
add("tr-babyskirtset", "kids", "baby", "Baby houndstooth skirt set with bow", "onesie", ["Brown"], "B", 290.03, 0.25, {"tags": ["gift"], "brand": "Bahnur", "img": ["img/p/tr-babyskirtset-1.webp"], "pop": 84, "desc": "A ruffled heart top, houndstooth skirt and matching bow."});
add("tr-schoolbag2", "kids", "school", "Lilac school backpack with teddy", "backpack", ["Lilac"], null, 815.0, 0.9, {"tags": ["school", "gift"], "brand": "GreandBags", "img": ["img/p/tr-schoolbag2-1.webp"], "pop": 73, "desc": "Two big compartments, a tablet sleeve and a teddy charm."});
add("tr-babyblanket", "kids", "baby", "Fluffy baby blanket, 80 × 100 cm", "bedding", ["Ecru"], null, 330.81, 0.5, {"tags": ["gift"], "brand": "Hamur", "img": ["img/p/tr-babyblanket-1.webp"], "pop": 87, "desc": "Soft sherpa on one side, printed on the other. Fits cots and pushchairs."});
add("tr-sofablanket", "home", "bedding", "Wellsoft blanket, 140 × 190 cm", "bedding", ["Champagne"], null, 619.9, 1.2, {"tags": ["hotel", "gift"], "brand": "Yataş", "img": ["img/p/tr-sofablanket-1.webp"], "pop": 82, "desc": "Thick, soft wellsoft for the sofa or the bed."});
add("tr-bedspread", "home", "bedding", "Merve bedspread set, double, 3 pieces", "bedding", ["Cream"], null, 875.0, 2.2, {"tags": ["hotel", "wedding"], "brand": "Diabella", "img": ["img/p/tr-bedspread-1.webp"], "pop": 85, "desc": "A textured chevron bedspread with two pillow covers."});
add("tr-flask", "home", "kitchen", "Double-wall steel flask, 750 ml", "serum", ["Black"], null, 598.14, 0.5, {"brand": "Cooker", "img": ["img/p/tr-flask-1.webp"], "pop": 89, "desc": "Keeps tea and coffee hot for hours, with a leak-proof cup lid."});
add("tr-glasses6", "home", "tea", "Stemmed glasses, 6 pieces, 330 ml", "teaglass", [["Clear", "#E7EAEE"]], null, 910.95, 2.0, {"tags": ["hotel", "wedding"], "brand": "LAV", "img": ["img/p/tr-glasses6-1.webp"], "pop": 79, "desc": "Six tall glasses for drinks at weddings, lodges and dinners."});
add("tr-xmasduvet", "home", "bedding", "Christmas duvet set, double", "bedding", [["Red and green", "#2F8A4A"]], null, 606.63, 1.6, {"tags": ["gift"], "isNew": true, "brand": "MyStory Home", "img": ["img/p/tr-xmasduvet-1.webp"], "pop": 83, "desc": "A festive snowflake print with a fitted sheet and pillowcases."});
add("tr-hairdryer", "beauty", "haircare", "2500 W professional hair dryer", "haircare", ["Black"], null, 1109.0, 1.0, {"brand": "Powertec", "img": ["img/p/tr-hairdryer-1.webp"], "pop": 95, "desc": "Two heat and two cool settings, two nozzles and a 2.7 m cable. European plug, so use a 3-pin adapter."});
add("tr-straightener", "beauty", "haircare", "S8540 Keratin Protect straightener", "haircare", [["Bronze", "#8A6A55"]], null, 2082.0, 0.6, {"tags": ["gift"], "brand": "Remington", "img": ["img/p/tr-straightener-1.webp"], "pop": 92, "desc": "Keratin-infused plates help protect hair from heat. European plug, so use a 3-pin adapter."});
add("tr-elseve", "beauty", "haircare", "Extraordinary Oil leave-in cream, 150 ml", "haircare", [["150 ml", "#E0A12A"]], null, 199.0, 0.2, {"brand": "L'Oréal Elseve", "img": ["img/p/tr-elseve-1.webp"], "pop": 93, "desc": "A jojoba oil leave-in cream for dry, coarse hair."});
add("tr-vanillagel", "beauty", "bodycare", "Bourbon vanilla shower gel, 400 ml", "jar", [["400 ml", "#3B6B4A"]], null, 359.92, 0.5, {"tags": ["gift"], "brand": "Yves Rocher", "img": ["img/p/tr-vanillagel-1.webp"], "pop": 84, "desc": "A moisturising vanilla shower gel. Vegan, free from SLS and SLES."});
add("tr-redmiwatch", "acc", "watches", "Redmi Watch 6 Active", "watch", ["Black"], null, 2039.0, 0.2, {"tags": ["gift"], "isNew": true, "brand": "Xiaomi", "img": ["img/p/tr-redmiwatch-1.webp"], "pop": 79, "desc": "A 1.85-inch AMOLED screen and up to 18 days of battery."});
add("tr-uspawatch", "acc", "watches", "Men’s steel watch, navy dial", "watch", ["Silver"], null, 2464.63, 0.2, {"tags": ["gift", "office", "wedding"], "brand": "U.S. Polo Assn.", "img": ["img/p/tr-uspawatch-1.webp"], "pop": 83, "desc": "A steel bracelet and a deep navy dial."});
add("tr-belts4", "acc", "wallets", "Gold-buckle belts, 4-pack", "clutch", [["Mixed", "#B07A45"]], null, 190.75, 0.3, {"tags": ["gift"], "deal": 10, "left": 45, "brand": "Fiori", "img": ["img/p/tr-belts4-1.webp"], "pop": 91, "desc": "Four slim belts in cream, brown, white and black with oval gold buckles."});
add("tr-shellnecklace", "acc", "jewellery", "Sea-shell pendant necklaces, 3 pieces", "necklace", ["Gold"], null, 174.69, 0.05, {"tags": ["gift"], "brand": "Alexis Carrel", "img": ["img/p/tr-shellnecklace-1.webp"], "pop": 74, "desc": "Three gold-tone necklaces with a pearl shell, a stone and a starfish."});
add("tr-colortrack", "sports", "gym", "Colour-block hooded tracksuit", "track", [["Grey and mint", "#9CCFB7"]], "W", 1697.82, 0.9, {"brand": "Tommy Life", "img": ["img/p/tr-colortrack-1.webp"], "pop": 82, "desc": "A cotton hoodie and joggers in soft grey with mint panels."});
add("tr-gymbag", "sports", "gym", "Gym bag with shoe compartment", "bag", ["Black"], null, 329.8, 0.7, {"brand": "", "img": ["img/p/tr-gymbag-1.webp"], "pop": 74, "desc": "A front pocket, a separate shoe compartment and a shoulder strap."});
add("tr-kidboots", "kids", "kshoes", "Kids’ fleece-lined winter boots", "sneaker", [["Black and orange", "#26282C"]], "KSH", 632.56, 0.7, {"tags": ["school"], "brand": "Nazenin", "img": ["img/p/tr-kidboots-1.webp"], "pop": 83, "desc": "A warm lining, a velcro strap and a grippy sole for cold mornings."});

add("tr-3pcsuit", "men", "suits", "Three-piece slim-fit suit with waistcoat", "suit", ["Black"], "MS", 3799.0, 1.5, {"tags": ["wedding", "church"], "isNew": true, "brand": "Terzi Ayhan", "img": ["img/p/tr-3pcsuit-1.webp"], "pop": 79, "desc": "Jacket, five-button waistcoat and trousers in deep black. A favourite for weddings and big occasions. Runs small, so go one size up."});
add("tr-morvensuit", "men", "suits", "Slim-fit double-vent suit", "suit", ["Black"], "MS", 3199.9, 1.3, {"tags": ["office", "wedding", "church"], "brand": "Morven", "img": ["img/p/tr-morvensuit-1.webp"], "pop": 84, "desc": "A sharp, everyday black suit with a double vent. Easy to wear to work, church and weddings."});
add("tr-navysuit2", "men", "suits", "Slim-fit navy suit", "suit", ["Navy"], "MS", 3740.66, 1.3, {"tags": ["office", "church"], "brand": "Altınyıldız Classics", "img": ["img/p/tr-navysuit2-1.webp"], "pop": 83, "desc": "Navy two-piece in a smooth, light fabric. Pairs with a white or pale blue shirt."});
add("tr-greysuit", "men", "suits", "Stretch slim-fit charcoal suit", "suit", ["Charcoal"], "MS", 6499.0, 1.3, {"tags": ["office"], "brand": "D'S Damat", "img": ["img/p/tr-greysuit-1.webp"], "pop": 79, "desc": "Charcoal suit with a little stretch for all-day comfort. Fully lined."});
add("tr-dbsuit", "men", "suits", "Pinstripe double-breasted suit", "suit", ["Navy"], "MS", 2810.57, 1.4, {"tags": ["wedding", "office"], "deal": 10, "left": 9, "brand": "Plus Scorpion", "img": ["img/p/tr-dbsuit-1.webp"], "pop": 74, "desc": "Navy pinstripe, double-breasted, with a shaped Italian cut. Made to be noticed."});
add("tr-navyshirt", "men", "shirts", "Easy-iron slim-fit shirt", "shirt", ["Navy"], "M", 391.12, 0.3, {"tags": ["office", "church"], "brand": "Tudors", "img": ["img/p/tr-navyshirt-1.webp"], "pop": 90, "desc": "Deep navy, long sleeve, cut to wear with a tie. Easy to iron and comfortable in the heat."});
add("tr-latteshirt", "men", "shirts", "Slim-fit shirt in latte", "shirt", [["Latte", "#C8B39A"]], "M", 577.57, 0.3, {"tags": ["office", "church"], "brand": "Etikmen", "img": ["img/p/tr-latteshirt-1.webp"], "pop": 83, "desc": "A soft coffee-with-milk shade that works with navy, black or stone trousers."});
add("tr-overshirt", "men", "jackets", "Two-pocket overshirt", "jacket", ["Grey"], "M", 686.79, 0.6, {"brand": "Tudors", "img": ["img/p/tr-overshirt-1.webp"], "pop": 75, "desc": "A relaxed, brushed overshirt with two chest pockets. Layer it over a tee at the weekend."});
add("tr-blacktrousers", "men", "trousers", "Slim-fit stretch dress trousers", "trousers", ["Black"], "MJ", 1298.15, 0.5, {"tags": ["office", "church"], "brand": "AC&Co / Altınyıldız Classics", "img": ["img/p/tr-blacktrousers-1.webp"], "pop": 80, "desc": "Classic black trousers with stretch. Wear them with any suit jacket or shirt."});
add("tr-navychinos", "men", "trousers", "Easy-iron navy chinos", "trousers", ["Navy"], "MJ", 799.39, 0.5, {"tags": ["office"], "brand": "Etikmen", "img": ["img/p/tr-navychinos-1.webp"], "pop": 73, "desc": "Smart-casual navy trousers that stay crisp with very little ironing."});
add("tr-stonetrousers", "men", "trousers", "Drawstring smart trousers", "trousers", ["Stone"], "MJ", 696.58, 0.5, {"isNew": true, "brand": "Tudors", "img": ["img/p/tr-stonetrousers-1.webp"], "pop": 77, "desc": "A tailored look with an elastic drawstring waist. Comfortable for long days."});
add("tr-harrington", "men", "jackets", "Collared zip jacket", "jacket", ["Brown"], "M", 1634.63, 0.8, {"brand": "Bossago", "img": ["img/p/tr-harrington-1.webp"], "pop": 77, "desc": "A short zip jacket in rich brown. Smart over a roll-neck or a shirt."});
add("tr-tweedblazer", "men", "blazers", "Textured slim-fit blazer", "jacket", ["Charcoal"], "MS", 1039.0, 0.9, {"tags": ["office", "church"], "brand": "Value", "img": ["img/p/tr-tweedblazer-1.webp"], "pop": 73, "desc": "Charcoal textured blazer. Dress it up with trousers or down with jeans."});
add("tr-leatherjacket", "men", "jackets", "Faux-leather zip jacket", "jacket", ["Black"], "M", 3029.99, 1.1, {"brand": "Mavi", "img": ["img/p/tr-leatherjacket-1.webp"], "pop": 72, "desc": "A relaxed black faux-leather jacket with a zip front and ribbed collar."});
add("tr-diplomat", "shoes", "mshoes", "Leather lace-up dress shoes", "loafer", ["Black"], "MSH", 1377.08, 1.0, {"tags": ["office", "church", "wedding"], "brand": "Fine", "img": ["img/p/tr-diplomat-1.webp"], "pop": 81, "desc": "Genuine leather derby shoes on a comfortable last. Polished black for suits."});
add("tr-patentshoes", "shoes", "mshoes", "Patent lace-up wedding shoes", "loafer", ["Black"], "MSH", 709.0, 1.0, {"tags": ["wedding"], "brand": "Rayvora", "img": ["img/p/tr-patentshoes-1.webp"], "pop": 74, "desc": "High-shine patent leather, made for the groom and his groomsmen."});
add("tr-tieset", "acc", "ties", "Tie, pocket square and cufflinks gift set", "scarves", ["Black"], null, 1199.0, 0.35, {"tags": ["gift", "wedding", "office"], "brand": "Kiğılı", "img": ["img/p/tr-tieset-1.webp"], "pop": 75, "desc": "A boxed three-piece set: patterned tie, matching pocket square and cufflinks."});
add("tr-paisleytie", "acc", "ties", "Paisley tie and pocket square", "scarves", ["Navy"], null, 300.82, 0.2, {"tags": ["gift", "wedding"], "brand": "Elegante Cravatte", "img": ["img/p/tr-paisleytie-1.webp"], "pop": 77, "desc": "Woven paisley tie with a matching pocket square, in a gift box."});
add("tr-skinnytie", "acc", "ties", "Slim black tie", "scarves", ["Black"], null, 186.82, 0.1, {"tags": ["office", "wedding"], "brand": "Tudors", "img": ["img/p/tr-skinnytie-1.webp"], "pop": 84, "desc": "A slim, plain black tie. The one every wardrobe needs."});
add("tr-belts3", "acc", "wallets", "Casual belts, 3-pack", "scarves", [["Black, brown and navy", "#3B2F2A"]], null, 617.78, 0.6, {"brand": "Tudors", "img": ["img/p/tr-belts3-1.webp"], "pop": 82, "desc": "Three 4 cm belts in black, brown and navy. One for every outfit."});
add("tr-dressbelt", "acc", "wallets", "Classic dress belt", "scarves", ["Black"], null, 256.82, 0.3, {"tags": ["office"], "brand": "Tudors", "img": ["img/p/tr-dressbelt-1.webp"], "pop": 84, "desc": "A 3.5 cm black belt with a brushed buckle, for suits and work trousers."});
add("tr-bamboosocks", "men", "basics", "Bamboo dress socks, 6 pairs", "scarves", ["Black"], null, 568.99, 0.4, {"tags": ["office", "gift"], "brand": "Kardeşler", "img": ["img/p/tr-bamboosocks-1.webp"], "pop": 85, "desc": "Soft, breathable bamboo socks in black, boxed. They stay fresh in the heat."});
add("tr-socks8", "men", "basics", "Everyday cotton socks, 8 pairs", "scarves", [["Black, grey and white", "#8A8F96"]], null, 199.99, 0.4, {"brand": "BGK", "img": ["img/p/tr-socks8-1.webp"], "pop": 93, "desc": "Ankle socks in black, grey and white. Fits most adult sizes."});
add("tr-boxers6", "men", "basics", "Cotton boxer shorts, 6-pack", "scarves", [["Black, navy and grey", "#3A4049"]], "M", 629.36, 0.5, {"deal": 15, "left": 40, "brand": "Tutku", "img": ["img/p/tr-boxers6-1.webp"], "pop": 92, "desc": "Soft cotton jersey boxers in black, navy and grey."});
add("tr-laptopbag", "shoes", "backpacks", "Water-resistant laptop bag", "bag", ["Black"], null, 446.79, 0.7, {"tags": ["office"], "brand": "D'Vers", "img": ["img/p/tr-laptopbag-1.webp"], "pop": 87, "desc": "Organiser pockets, a padded sleeve and a shoulder strap. Fits most laptops up to 16.9 inches."});
add("tr-tees3", "men", "tees", "Heavyweight organic cotton tees, 3-pack", "tee", [["Black, white and grey", "#6D737B"]], "M", 601.77, 0.7, {"brand": "Grimelange", "img": ["img/p/tr-tees3-1.webp"], "pop": 90, "desc": "Thick organic cotton in black, white and grey. Everyday basics that last."});
add("tr-hltjeans", "men", "trousers", "Regular-fit stretch jeans", "jeans", ["Mid blue"], "MJ", 990.11, 0.7, {"brand": "HLT Jeans", "img": ["img/p/tr-hltjeans-1.webp"], "pop": 86, "desc": "A straight leg in stone-washed blue, with a little stretch."});
add("tr-beltmaxi", "women", "dresses", "Draped maxi dress with gold buckle", "dress", ["Black"], "W", 611.14, 0.5, {"tags": ["church", "wedding"], "brand": "Edela", "img": ["img/p/tr-beltmaxi-1.webp"], "pop": 80, "desc": "Sleeveless and fitted, with a draped side and a gold buckle that shapes the waist."});
add("tr-puffmidi", "women", "dresses", "Puff-sleeve midi dress", "dress", ["Black"], "W", 682.97, 0.5, {"tags": ["church", "office"], "deal": 10, "left": 18, "brand": "Afiş", "img": ["img/p/tr-puffmidi-1.webp"], "pop": 88, "desc": "Fitted bodice, puff sleeves and a full midi skirt."});
add("tr-bowdress", "women", "dresses", "Off-shoulder bow midi dress", "dress", [["Black and white", "#26282C"]], "W", 665.1, 0.5, {"tags": ["wedding"], "isNew": true, "brand": "Alfudo", "img": ["img/p/tr-bowdress-1.webp"], "pop": 85, "desc": "A black fitted midi with an oversized white bow across the shoulder."});
add("tr-buckledress", "women", "dresses", "High-neck bell-sleeve mini dress", "dress", ["Black"], "W", 399.0, 0.4, {"tags": ["wedding"], "brand": "WFT", "img": ["img/p/tr-buckledress-1.webp"], "pop": 83, "desc": "Bell sleeves, a high neck and a draped skirt with a silver buckle."});
add("tr-glitterhalter", "women", "dresses", "Glitter halter maxi dress", "dress", ["Black"], "W", 1070.51, 0.5, {"tags": ["wedding"], "brand": "Verabelle", "img": ["img/p/tr-glitterhalter-1.webp"], "pop": 74, "desc": "A shimmering halter-neck maxi with a gold brooch. Made for weddings and evening events."});
add("tr-asymtop", "women", "tops", "Asymmetric-neck organic cotton top", "tee", ["Black"], "W", 376.01, 0.2, {"brand": "Grimelange", "img": ["img/p/tr-asymtop-1.webp"], "pop": 85, "desc": "An off-the-shoulder neckline in soft, stretchy organic cotton."});
add("tr-tops3", "women", "tops", "Long-sleeve basic tops, 3-pack", "tee", [["Black, white and burgundy", "#6E1F33"]], "W", 549.0, 0.45, {"deal": 12, "left": 30, "brand": "Macharel", "img": ["img/p/tr-tops3-1.webp"], "pop": 86, "desc": "Fitted long-sleeve tops in black, white and burgundy. Layer them all week."});
add("tr-lacetop", "women", "tops", "Lace-trim V-neck top", "tee", ["Black"], "W", 363.84, 0.2, {"tags": ["church"], "brand": "JE-TU", "img": ["img/p/tr-lacetop-1.webp"], "pop": 82, "desc": "A soft long-sleeve top with an eyelash-lace V-neck."});
add("tr-widejeans", "women", "bottoms", "Straight wide-leg jeans", "jeans", ["Mid blue"], "WN", 1890.0, 0.6, {"brand": "Stradivarius", "img": ["img/p/tr-widejeans-1.webp"], "pop": 87, "desc": "A relaxed straight, wide leg in a vintage mid-blue wash."});
add("tr-flarejeans", "women", "bottoms", "Slim flare jeans with split hem", "jeans", [["Dark wash", "#2F3A4F"]], "WN", 1790.0, 0.6, {"isNew": true, "brand": "Stradivarius", "img": ["img/p/tr-flarejeans-1.webp"], "pop": 84, "desc": "Dark wash, slim through the leg, with a flared split hem."});
add("tr-mollyjeans", "women", "bottoms", "Everyday bootcut jeans", "jeans", ["Indigo"], "WN", 1599.99, 0.6, {"tags": ["office"], "brand": "Mavi", "img": ["img/p/tr-mollyjeans-1.webp"], "pop": 81, "desc": "A dark, inky blue that dresses up for work and down for weekends."});
add("tr-cropblazer", "women", "blazers", "Cropped double-breasted blazer", "jacket", ["Black"], "W", 710.91, 0.5, {"tags": ["office"], "brand": "Saade", "img": ["img/p/tr-cropblazer-1.webp"], "pop": 81, "desc": "A short, sharp double-breasted blazer. Perfect over dresses and high-waist trousers."});
add("tr-brownblazer", "women", "blazers", "Relaxed lined blazer", "jacket", [["Dark brown", "#4A3021"]], "W", 1291.94, 0.6, {"tags": ["office", "church"], "brand": "Jaste", "img": ["img/p/tr-brownblazer-1.webp"], "pop": 79, "desc": "A relaxed blazer in rich brown, with striped lining on the turned-up cuffs."});
add("tr-laserblazer", "women", "blazers", "Tailored single-button blazer", "jacket", ["Black"], "W", 2199.0, 0.6, {"tags": ["office", "church"], "brand": "Nadrina", "img": ["img/p/tr-laserblazer-1.webp"], "pop": 75, "desc": "A clean, tailored black blazer with neat laser-cut edges."});
add("tr-vestset", "women", "wsuits", "Waistcoat and wide-leg trouser set", "set", ["Brown"], "W", 999.0, 0.7, {"tags": ["office"], "isNew": true, "brand": "Macharel", "img": ["img/p/tr-vestset-1.webp"], "pop": 83, "desc": "A brown waistcoat with matching wide-leg trousers. On trend and office-ready."});
add("tr-palazzo2", "women", "bottoms", "Stretch palazzo trousers", "trousers", ["Black"], "W", 582.0, 0.4, {"tags": ["office", "church"], "brand": "Ritnice", "img": ["img/p/tr-palazzo2-1.webp"], "pop": 95, "desc": "Flowing wide-leg trousers with a flat, adjustable waist. Flattering, comfortable and easy to dress up."});
add("tr-pleatedtrousers", "women", "bottoms", "Pleated tapered dress trousers", "trousers", ["Black"], "W", 590.74, 0.4, {"tags": ["office"], "brand": "Macharel", "img": ["img/p/tr-pleatedtrousers-1.webp"], "pop": 91, "desc": "High-waisted, pleated and belted. Smart enough for any office."});
add("tr-whiteshirtw", "women", "tops", "Classic white cotton shirt", "shirt", ["White"], "W", 1999.95, 0.3, {"tags": ["office"], "brand": "U.S. Polo Assn.", "img": ["img/p/tr-whiteshirtw-1.webp"], "pop": 90, "desc": "A crisp long-sleeve shirt with a small embroidered logo."});
add("tr-satinshirt", "women", "tops", "Satin shirt", "shirt", ["Black"], "W", 650.84, 0.3, {"tags": ["office", "wedding"], "brand": "Trend Butik", "img": ["img/p/tr-satinshirt-1.webp"], "pop": 83, "desc": "Fluid satin with a soft sheen. Tuck it into tailored trousers."});
add("tr-slingback", "shoes", "heels", "Patent slingback kitten heels", "heels", ["Black"], "SH", 1890.0, 0.7, {"tags": ["office", "church"], "brand": "Bershka", "img": ["img/p/tr-slingback-1.webp"], "pop": 86, "desc": "Pointed patent pumps on a low heel. Comfortable enough for work."});
add("tr-glitterheels", "shoes", "heels", "Glitter slingback heels", "heels", ["Silver"], "SH", 950.0, 0.7, {"tags": ["wedding"], "brand": "Duxal", "img": ["img/p/tr-glitterheels-1.webp"], "pop": 85, "desc": "Sparkling silver slingbacks for weddings and parties."});
add("tr-workbag", "shoes", "handbags", "Tote with wallet and pouch", "bag", ["Black"], null, 430.0, 0.8, {"tags": ["office"], "brand": "Shaka", "img": ["img/p/tr-workbag-1.webp"], "pop": 95, "desc": "A soft faux-leather tote that comes with a matching wallet and make-up pouch."});
add("tr-wsuitlaser", "women", "wsuits", "Tailored trouser suit", "suit", ["Black"], "WN", 2590.38, 1.0, {"tags": ["office", "church"], "brand": "Nadrina", "img": ["img/p/tr-wsuitlaser-1.webp"], "pop": 82, "desc": "A single-button blazer with matching straight trousers. Made for work and events."});
add("tr-wsuitpower", "women", "wsuits", "Long-line blazer suit", "suit", ["Black"], "WN", 2756.16, 1.0, {"tags": ["office", "wedding"], "brand": "Vuntal", "img": ["img/p/tr-wsuitpower-1.webp"], "pop": 81, "desc": "Strong shoulders, a long-line blazer and wide trousers. Power dressing done right."});
add("tr-beltedleather", "women", "jackets", "Belted cropped faux-leather jacket", "jacket", ["Black"], "W", 991.69, 0.9, {"brand": "Ekim", "img": ["img/p/tr-beltedleather-1.webp"], "pop": 88, "desc": "An oversized biker jacket with a belted hem and cuffs."});
add("tr-blackshirt", "men", "shirts", "Easy-iron slim-fit black shirt", "shirt", ["Black"], "M", 405.44, 0.3, {"tags": ["office", "wedding"], "brand": "Tudors", "img": ["img/p/tr-blackshirt-1.webp"], "pop": 93, "desc": "Long sleeve, cut to wear with a tie. Easy to iron, and sharp under a grey or black suit."});
add("tr-chunkyoxford", "shoes", "mshoes", "Leather lace-ups with a chunky sole", "loafer", ["Black"], "MSH", 1579.0, 1.1, {"tags": ["office"], "isNew": true, "brand": "Ventro", "img": ["img/p/tr-chunkyoxford-1.webp"], "pop": 74, "desc": "Genuine leather with a cushioned orthopaedic footbed and a modern lug sole."});
add("tr-ribbedshirt", "women", "tops", "Fitted ribbed button-up top", "shirt", ["Black"], "W", 492.66, 0.25, {"tags": ["office"], "brand": "Grimelange", "img": ["img/p/tr-ribbedshirt-1.webp"], "pop": 83, "desc": "A slim, stretchy ribbed top with a button front. Tuck it in or wear it loose."});
add("tr-cableset", "women", "wsuits", "Cable-knit jumper and knit skirt set", "set", ["Stone"], "W", 572.74, 0.8, {"brand": "Cloudy", "img": ["img/p/tr-cableset-1.webp"], "pop": 80, "desc": "A chunky cable-knit cropped jumper with a ribbed midi skirt."});

add("in-readysaree", "ethnic", "sarees", "Ready-to-wear silk blend saree", "dress", [["Antique gold", "#B8892B"]], null, 990, 0.6, {"tags": ["wedding", "festive", "gift"], "pop": 94, "brand": "Kasee", "img": ["img/p/in-readysaree-m.webp"], "desc": "Pre-stitched, so it goes on in a minute. Embroidered border, blouse piece included."});
add("in-georgettesaree", "ethnic", "sarees", "Sequinned georgette saree", "dress", [["Purple", "#4B2A8C"]], null, 1319, 0.6, {"tags": ["wedding", "festive"], "isNew": true, "pop": 92, "brand": "Saree Mall", "img": ["img/p/in-georgettesaree-m.webp"], "desc": "Light georgette with scattered sequins and a scalloped zari border."});
add("in-anarkaliset", "ethnic", "suits", "Cotton anarkali set with dupatta", "dress", [["Rust", "#B4532A"]], "W", 1450, 0.7, {"tags": ["festive", "church", "eid"], "pop": 96, "brand": "Anayna", "img": ["img/p/in-anarkaliset-m.webp"], "desc": "Pure cotton anarkali kurta, trousers and a printed dupatta. The most reviewed set in the store."});
add("in-reddress", "ethnic", "kurtas", "Printed flared kurta dress", "dress", [["Maroon", "#8C1D2C"]], "W", 632, 0.4, {"tags": ["church", "office"], "pop": 94, "brand": "GoSriKi", "img": ["img/p/in-reddress-m.webp"], "desc": "Easy flared cut in soft printed fabric. Works for the office and Sunday."});
add("in-kurtatrouser", "ethnic", "suits", "Sequinned kurta with trousers", "dress", [["Magenta", "#B0125A"]], "W", 619, 0.5, {"tags": ["festive", "eid"], "deal": 10, "pop": 94, "brand": "Kalini", "img": ["img/p/in-kurtatrouser-m.webp"], "desc": "Straight kurta with light sequin work and matching trousers."});
add("in-lehenga", "ethnic", "lehengas", "Banarasi lehenga with blouse and dupatta", "dress", [["Purple and pink", "#6A2C91"]], null, 1480, 1.3, {"tags": ["wedding", "festive"], "pop": 85, "brand": "Purvaja", "img": ["img/p/in-lehenga-m.webp"], "desc": "Ready-to-wear woven lehenga, unstitched blouse piece and dupatta. Free size with drawstring waist."});
add("in-anarkalikurta", "ethnic", "kurtas", "Georgette anarkali kurta", "dress", [["Pink", "#C2185B"]], "W", 1014, 0.45, {"tags": ["festive", "wedding"], "pop": 93, "brand": "Poshak Hub", "img": ["img/p/in-anarkalikurta-m.webp"], "desc": "Floor-skimming flare with thread work on the yoke."});
add("in-floralanarkali", "ethnic", "kurtas", "Floral printed anarkali kurta", "dress", [["Pink", "#E79AB5"]], "W", 1146, 0.45, {"tags": ["church", "gift"], "pop": 91, "brand": "Anouk", "img": ["img/p/in-floralanarkali-m.webp"], "desc": "Soft floral print with a flared hem. Pair with white trousers."});
add("in-menkurta", "ethnic", "menethnic", "Embroidered cotton kurta", "shirt", [["Cream", "#E9E1D0"]], "M", 995, 0.35, {"tags": ["wedding", "eid", "festive"], "pop": 93, "brand": "Jompers", "img": ["img/p/in-menkurta-m.webp"], "desc": "Chikankari-style embroidery on breathable cotton. Mandarin collar."});
add("in-kurtapyjama", "ethnic", "menethnic", "Sequinned kurta with pyjamas", "shirt", [["Mustard", "#C8941F"]], "M", 1299, 0.6, {"tags": ["wedding", "festive"], "pop": 88, "brand": "Jompers", "img": ["img/p/in-kurtapyjama-m.webp"], "desc": "Printed kurta with sequin detail and white pyjamas. A full outfit in one order."});
add("in-sherwani", "ethnic", "menethnic", "Mirror-work sherwani set", "suit", [["Lilac", "#9B8BC4"]], "M", 3484, 1.3, {"tags": ["wedding"], "pop": 82, "brand": "Vastramay", "img": ["img/p/in-sherwani-m.webp"], "desc": "Front-open sherwani jacket over kurta and pyjama. Made for the groom’s side."});
add("in-indowestern", "ethnic", "menethnic", "Embroidered indo-western sherwani", "suit", [["Ivory", "#EFE8DA"]], "M", 5547, 1.4, {"tags": ["wedding"], "pop": 82, "brand": "Vastramay", "img": ["img/p/in-indowestern-m.webp"], "desc": "Tonal embroidery, long cut, churidar included. Our pick for a wedding day."});
add("in-nehrujacket", "ethnic", "menethnic", "Woven Nehru jacket", "jacket", [["Navy", "#22336B"]], "M", 1279, 0.4, {"tags": ["wedding", "office", "festive"], "pop": 84, "brand": "Jompers", "img": ["img/p/in-nehrujacket-m.webp"], "desc": "Wear over a kurta or a plain shirt. Lined, with five buttons."});
add("in-boysherwani", "ethnic", "kidsethnic", "Boys’ embroidered sherwani set", "suit", [["Lavender", "#A69AB8"]], "K", 1089, 0.6, {"tags": ["wedding", "festive"], "pop": 81, "brand": "Ahhaaaa", "img": ["img/p/in-boysherwani-m.webp"], "desc": "Kurta, jacket and trousers for ages 2 to 8."});
add("in-girllehenga", "ethnic", "kidsethnic", "Girls’ lehenga set with dupatta", "dress", [["Green", "#A7D08C"]], "K", 899, 0.5, {"tags": ["wedding", "festive", "gift"], "pop": 80, "brand": "Nauti Nati", "img": ["img/p/in-girllehenga-m.webp"], "desc": "Lightweight lehenga and top with a contrast pink dupatta."});
add("in-girllehenga2", "ethnic", "kidsethnic", "Girls’ embroidered lehenga choli", "dress", [["Green", "#4E9A57"]], "K", 673, 0.5, {"tags": ["wedding", "festive"], "pop": 86, "brand": "Baesd", "img": ["img/p/in-girllehenga2-m.webp"], "desc": "Georgette lehenga with floral embroidery, ready to wear."});
add("in-boydhoti", "ethnic", "kidsethnic", "Boys’ kurta and dhoti set", "shirt", [["Red", "#B4272D"]], "K", 1155, 0.4, {"tags": ["festive", "gift"], "pop": 83, "brand": "AJ Dezines", "img": ["img/p/in-boydhoti-m.webp"], "desc": "Printed cotton kurta with ready-stitched dhoti pants."});
add("in-partydress", "ethnic", "kidsethnic", "Baby girls’ silk-look party dress", "dress", [["Violet", "#5B3FA8"]], "B", 488, 0.25, {"tags": ["gift", "festive"], "pop": 82, "brand": "UFB", "img": ["img/p/in-partydress-m.webp"], "desc": "Pattu-style frock with a woven border. From 3 months to 3 years."});
add("in-silkdupatta", "ethnic", "dupattas", "Bandhani silk dupatta", "scarf", [["Red", "#A81E22"]], null, 1095, 0.25, {"tags": ["wedding", "gift"], "pop": 79, "brand": "Taavi", "img": ["img/p/in-silkdupatta-m.webp"], "desc": "Gajji silk with bandhani print and a gold zari border."});
add("in-kundanset", "ethnic", "ejewel", "Kundan necklace, earrings and ring", "gift", [["Gold and lilac", "#C9A227"]], null, 566, 0.2, {"tags": ["wedding", "gift"], "deal": 10, "pop": 91, "brand": "Zaveri Pearls", "img": ["img/p/in-kundanset-m.webp"], "desc": "Gold-plated kundan set that carries a plain saree on its own."});
add("in-chokerset", "ethnic", "ejewel", "Gold-plated choker set", "gift", [["Gold", "#C9A227"]], null, 1082, 0.2, {"tags": ["wedding", "gift"], "pop": 90, "brand": "Rubans", "img": ["img/p/in-chokerset-m.webp"], "desc": "Ruby and emerald-tone stones on a 24K gold-plated choker with matching studs."});
add("in-bangles", "ethnic", "ejewel", "Kashmiri bangles, pack of 2", "gift", [["Gold", "#C9A227"]], null, 643, 0.15, {"tags": ["wedding", "gift"], "pop": 86, "brand": "Karatcart", "img": ["img/p/in-bangles-m.webp"], "desc": "Enamel and stone work with pearl drops. Sizes 2.4, 2.6 and 2.8."});
add("in-mojari", "ethnic", "juttis", "Embroidered mojaris", "sneaker", [["Cream", "#EADCC5"]], "SH", 654, 0.45, {"tags": ["wedding", "festive"], "pop": 88, "brand": "Anouk", "img": ["img/p/in-mojari-m.webp"], "desc": "Hand-embroidered floral uppers with a cushioned insole."});
add("in-menmojari", "ethnic", "juttis", "Men’s leather mojaris", "sneaker", [["Black", "#26282C"]], "MSH", 561, 0.6, {"tags": ["wedding"], "pop": 84, "brand": "Bata", "img": ["img/p/in-menmojari-m.webp"], "desc": "Plain leather mojaris that go with a kurta or a sherwani."});
add("in-formalshirt", "men", "shirts", "Cotton formal shirt", "shirt", [["Teal", "#0F4C4A"]], "M", 772, 0.3, {"tags": ["office"], "pop": 94, "brand": "Mischief Monkey", "img": ["img/p/in-formalshirt-m.webp"], "desc": "Solid cotton with a spread collar. Sized 38 to 46."});
add("in-formaltrouser", "men", "trousers", "Stretch-waist formal trousers", "trousers", [["Black", "#26282C"]], "MJ", 1590, 0.5, {"tags": ["office"], "pop": 93, "brand": "The Pant Project", "img": ["img/p/in-formaltrouser-m.webp"], "desc": "Slim fit with a hidden stretch waistband for long days."});
add("in-tote", "shoes", "handbags", "Floral office tote", "bag", [["Black floral", "#2B2B26"]], null, 1599, 0.8, {"tags": ["office", "gift"], "pop": 94, "brand": "Zouk", "img": ["img/p/in-tote-m.webp"], "desc": "Indian block-print style fabric with vegan leather trim. Fits a 15-inch laptop."});
add("in-bedsheet", "home", "bedding", "King bedsheet with 2 pillow covers", "bedding", [["Cream floral", "#EFE3B8"]], null, 359, 1.0, {"tags": ["hotel", "gift"], "pop": 94, "brand": "Klotthe", "img": ["img/p/in-bedsheet-m.webp"], "desc": "250 × 225 cm flat sheet in a bright floral print."});
add("in-cooker", "home", "kitchen", "Stainless steel pressure cooker, 3 L", "pot", [["Steel", "#B9BDC4"]], null, 1779, 1.9, {"tags": ["gift"], "pop": 80, "brand": "Butterfly", "img": ["img/p/in-cooker-m.webp"], "desc": "Induction base, works on gas too. The size for beans, dal and stews."});
add("in-dinnerset", "home", "tea", "Opalware dinner set, 34 pieces", "pot", [["White and grey", "#E7EAEE"]], null, 2353, 9, {"tags": ["hotel", "wedding", "gift"], "pop": 90, "brand": "Larah by Borosil", "img": ["img/p/in-dinnerset-m.webp"], "desc": "Toughened opalware that is light, chip-resistant and microwave safe. Serves six."});
add("in-akhanddiya", "festive", "diyas", "Brass akhand diya with glass cover", "gift", [["Brass", "#C9A227"]], null, 299, 0.5, {"tags": ["diwali", "festive", "gift"], "pop": 80, "brand": "Heaven Decor", "img": ["img/p/in-akhanddiya-m.webp"], "desc": "Wind-safe lamp for the puja room."});
add("in-crystaldiyas", "festive", "diyas", "Crystal lotus diyas, set of 4", "gift", [["Gold and crystal", "#D9B24A"]], null, 548, 0.6, {"tags": ["diwali", "festive", "gift"], "pop": 74, "brand": "CraftVatika", "img": ["img/p/in-crystaldiyas-m.webp"], "desc": "Tealight holders that throw light across the table."});
add("in-tiffin", "home", "kitchen", "Insulated tiffin, 5 pieces with bag", "pot", [["Black", "#26282C"]], null, 799, 1.1, {"tags": ["office", "school"], "pop": 92, "brand": "Milton", "img": ["img/p/in-tiffin-m.webp"], "desc": "Four containers, a steel bottle and an insulated carry bag."});
add("in-casserole", "home", "kitchen", "Insulated casseroles, set of 3", "pot", [["Maroon", "#7A1730"]], null, 1060, 1.8, {"tags": ["hotel", "gift"], "pop": 82, "brand": "Milton", "img": ["img/p/in-casserole-m.webp"], "desc": "Steel-lined hot pots that keep nsima, rice and chapati warm for hours."});
add("in-fairylights", "festive", "lights", "Warm teardrop string lights", "gift", [["Warm white", "#F2D27A"]], null, 99, 0.15, {"tags": ["diwali", "festive"], "pop": 93, "brand": "Quace", "img": ["img/p/in-fairylights-m.webp"], "desc": "Plug-in fairy lights for Diwali, Christmas and weddings."});
add("in-titanwatch", "acc", "watches", "Workwear steel watch", "watch", [["Steel and black", "#8D949E"]], null, 1995, 0.2, {"tags": ["office", "gift"], "pop": 92, "brand": "Titan", "img": ["img/p/in-titanwatch-m.webp"], "desc": "India’s best-known watchmaker. Black dial, steel bracelet."});
add("in-batasandal", "shoes", "sandals", "Men’s buckle sandals", "loafer", [["Brown", "#4A332A"]], "MSH", 1299, 0.7, {"tags": [], "pop": 87, "brand": "Bata", "img": ["img/p/in-batasandal-m.webp"], "desc": "Cork-style footbed with two adjustable straps."});
add("in-mochiflats", "shoes", "flats", "Chain-detail flats", "loafer", [["Black", "#26282C"]], "SH", 894, 0.4, {"tags": ["office"], "pop": 92, "brand": "Mochi", "img": ["img/p/in-mochiflats-m.webp"], "desc": "Open-toe slides with a gold chain trim."});
add("in-folkart", "festive", "fdecor", "Framed folk art, set of 7", "gift", [["Multi", "#D98A2B"]], null, 1349, 1.6, {"tags": ["gift", "diwali"], "pop": 82, "brand": "Art Street", "img": ["img/p/in-folkart-m.webp"], "desc": "Peacock and floral prints in ready-to-hang frames."});
add("in-cottondupatta", "ethnic", "dupattas", "Crinkled cotton dupatta", "scarf", [["White", "#E7EAEE"]], null, 299, 0.15, {"tags": ["eid"], "pop": 83, "brand": "Rangmanch", "img": ["img/p/in-cottondupatta-m.webp"], "desc": "Soft cotton with tasselled ends. Goes with every kurta."});

add("za-schoolshoes", "kids", "school", "Leather school shoes, older boys", "sneaker", [["Black", "#26282C"]], "KS", 479, 0.8, {"tags": ["school"], "pop": 92, "brand": "", "img": ["img/p/za-schoolshoes-m.webp"], "desc": "Real leather uppers with a stitched sole. UK sizes 2 to 10."});
add("za-tbarshoes", "kids", "school", "T-bar leather school shoes, girls", "sneaker", [["Black", "#26282C"]], "KS", 429, 0.7, {"tags": ["school"], "pop": 74, "brand": "Walkmates", "img": ["img/p/za-tbarshoes-m.webp"], "desc": "Classic T-bar with a buckle and cut-out detail. Leather, so they last the year."});
add("za-laceschool", "kids", "school", "Lace-up leather school shoes", "sneaker", [["Black", "#26282C"]], "KS", 429, 0.8, {"tags": ["school"], "pop": 74, "brand": "Walkmates", "img": ["img/p/za-laceschool-m.webp"], "desc": "Lace-up school shoes with a chunky grip sole."});
add("za-chinoshort", "men", "trousers", "Stretch chino shorts", "trousers", [["Stone", "#B9A98A"]], "MJ", 399, 0.35, {"pop": 95, "deal": 10, "brand": "Country Road", "img": ["img/p/za-chinoshort-m.webp"], "desc": "The best-reviewed item in the South Africa store. Cotton with a little stretch."});
add("za-chino", "men", "trousers", "Stretch chinos, standard fit", "trousers", [["Black", "#26282C"]], "MJ", 1399, 0.55, {"tags": ["office"], "pop": 81, "brand": "Country Road", "img": ["img/p/za-chino-m.webp"], "desc": "Australian cotton chinos that hold their shape through the working week."});
add("za-polo", "men", "tees", "Cotton pique polo", "shirt", [["Burgundy", "#7A2B3C"]], "M", 599, 0.3, {"tags": ["office", "gift"], "pop": 79, "brand": "Country Road", "img": ["img/p/za-polo-m.webp"], "desc": "Heavyweight pique with a neat embroidered logo."});
add("za-travelshirt", "men", "shirts", "Gingham travel shirt", "shirt", [["Green check", "#6F8F7C"]], "M", 1399, 0.3, {"tags": ["office"], "pop": 77, "brand": "", "img": ["img/p/za-travelshirt-m.webp"], "desc": "Crease-resistant cotton that comes out of a suitcase ready to wear."});
add("za-oxford", "men", "shirts", "Slim Oxford shirt", "shirt", [["Sage", "#8FA58A"]], "M", 1199, 0.3, {"tags": ["office", "church"], "pop": 73, "brand": "Country Road", "img": ["img/p/za-oxford-m.webp"], "desc": "Soft washed Oxford cotton in a slim cut."});
add("za-denimjean", "men", "trousers", "Standard fit denim jeans", "trousers", [["Mid blue", "#3D5A80"]], "MJ", 999, 0.75, {"pop": 73, "brand": "Country Road", "img": ["img/p/za-denimjean-m.webp"], "desc": "Straight leg, mid rise, proper weight denim."});
add("za-leathersneak", "shoes", "mshoes", "Men’s leather sneakers", "sneaker", [["Navy", "#1E2A44"]], "MSH", 1799, 0.9, {"tags": ["office"], "pop": 71, "brand": "Country Road", "img": ["img/p/za-leathersneak-m.webp"], "desc": "Pebbled leather on a clean white sole. Smart enough for the office."});
add("za-wedges", "shoes", "heels", "Ankle strap espadrille wedges", "heels", [["Black", "#26282C"]], "SH", 384.3, 0.7, {"tags": ["church"], "deal": 10, "pop": 72, "brand": "", "img": ["img/p/za-wedges-m.webp"], "desc": "Platform wedge with a rope trim and padded footbed."});
add("za-blazer", "women", "blazers", "Soft single-breasted blazer", "jacket", [["Black", "#26282C"]], "WN", 1999, 0.7, {"tags": ["office"], "pop": 71, "brand": "Country Road", "img": ["img/p/za-blazer-m.webp"], "desc": "Relaxed tailoring that works over a dress or with trousers."});
add("za-sateenjean", "women", "bottoms", "Sateen skinny jeans", "trousers", [["Olive", "#3D4630"]], "WN", 699, 0.5, {"pop": 93, "brand": "Country Road", "img": ["img/p/za-sateenjean-m.webp"], "desc": "Smooth sateen finish with plenty of stretch."});
add("za-skinnyjean", "women", "bottoms", "Mid-rise skinny jeans", "trousers", [["Indigo", "#1F2A44"]], "WN", 499, 0.55, {"pop": 74, "brand": "Country Road", "img": ["img/p/za-skinnyjean-m.webp"], "desc": "Dark rinse denim that sits on the waist."});
add("za-courtney", "shoes", "sneakers", "White leather sneakers", "sneaker", [["White", "#E7EAEE"]], "SH", 1399, 0.8, {"pop": 77, "brand": "Country Road", "img": ["img/p/za-courtney-m.webp"], "desc": "All-white leather trainers that go with everything."});
add("za-cufftee", "women", "tops", "Cotton cuff tee", "shirt", [["Red", "#C2182B"]], "W", 700, 0.2, {"isNew": true, "pop": 71, "brand": "Trenery", "img": ["img/p/za-cufftee-m.webp"], "desc": "Boxy cotton tee with a rolled cuff."});
add("za-softbras", "women", "nightwear", "Non-wire bras, 2 pack", "gift", [["Black and blush", "#D9A79B"]], "BRA", 449, 0.2, {"pop": 75, "brand": "", "img": ["img/p/za-softbras-m.webp"], "desc": "Medium support with no underwire. One black, one blush."});
add("za-tshirtbras", "women", "nightwear", "Plunge T-shirt bras, 2 pack", "gift", [["Mocha and black", "#9A867C"]], "BRA", 199, 0.2, {"deal": 10, "pop": 73, "brand": "", "img": ["img/p/za-tshirtbras-m.webp"], "desc": "Smooth padded cups that disappear under a T-shirt."});
add("za-lipstick", "beauty", "skincare", "Super Lustrous lipstick", "gift", [["Nude", "#A46B58"]], null, 179.95, 0.05, {"tags": ["gift"], "pop": 94, "brand": "Revlon", "img": ["img/p/za-lipstick-m.webp"], "desc": "The classic creamy lipstick."});
add("za-bathtowel", "home", "bath", "Striped cotton bath towel", "towels", [["Clay", "#C98B82"]], null, 499, 0.7, {"tags": ["hotel", "gift"], "pop": 74, "brand": "Country Road", "img": ["img/p/za-bathtowel-m.webp"], "desc": "Thick ribbed Australian cotton."});
add("za-handtowel", "home", "bath", "Striped cotton hand towel", "towels", [["Clay", "#C98B82"]], null, 299, 0.3, {"tags": ["hotel"], "pop": 74, "brand": "Country Road", "img": ["img/p/za-handtowel-m.webp"], "desc": "Matches the bath towel."});
add("za-duvetset", "home", "bedding", "Silky soft duvet cover set", "bedding", [["White", "#E7EAEE"]], "BED", 379, 1.4, {"tags": ["hotel"], "pop": 72, "brand": "", "img": ["img/p/za-duvetset-m.webp"], "desc": "Duvet cover and pillowcases in brushed microfibre. Dries fast."});
add("za-sheetset", "home", "bedding", "Silky soft fitted sheet set", "bedding", [["White", "#E7EAEE"]], "BED", 209, 0.9, {"tags": ["hotel"], "pop": 70, "brand": "", "img": ["img/p/za-sheetset-m.webp"], "desc": "Fitted sheet and pillowcases. Good value for guesthouses."});
add("za-niveasoft", "beauty", "bodycare", "Nivea Soft cream, 200 ml", "gift", [["White", "#E7EAEE"]], null, 64.99, 0.25, {"pop": 96, "brand": "Nivea", "img": ["img/p/za-niveasoft-m.webp"], "desc": "Light moisturiser for face, hands and body."});
add("za-nivealotion", "beauty", "bodycare", "Nivea Rich Nourishing lotion, 400 ml", "gift", [["Blue", "#1B2E8C"]], null, 89.99, 0.45, {"pop": 79, "brand": "Nivea", "img": ["img/p/za-nivealotion-m.webp"], "desc": "Almond oil body lotion for dry skin."});
add("za-sunscreen", "beauty", "skincare", "Nivea Sun SPF 50, 200 ml", "gift", [["Blue", "#1B4FA0"]], null, 289.99, 0.25, {"pop": 78, "brand": "Nivea", "img": ["img/p/za-sunscreen-m.webp"], "desc": "Water-resistant, very high protection."});
add("za-kidsun", "beauty", "skincare", "Nivea Sun Kids SPF 50+, 200 ml", "gift", [["Blue", "#1B4FA0"]], null, 299.99, 0.25, {"tags": ["school"], "pop": 75, "brand": "Nivea", "img": ["img/p/za-kidsun-m.webp"], "desc": "Extra water-resistant sunscreen made for children."});
add("za-rusks", "pantry_za", "snacks", "Muesli rusks, 800 g", "gift", [["Muesli", "#B98A52"]], null, 119.99, 0.85, {"tags": ["gift"], "pop": 71, "brand": "", "img": ["img/p/za-rusks-m.webp"], "desc": "A South African breakfast habit. Dunk in tea or coffee."});
add("za-jeanbelt", "acc", "wallets", "Leather jean belt", "gift", [["Tan", "#8E3B26"]], "R", 999, 0.25, {"tags": ["gift"], "pop": 72, "brand": "Country Road", "img": ["img/p/za-jeanbelt-m.webp"], "desc": "Thick leather with a brushed steel buckle."});
add("za-wovenbelt", "acc", "wallets", "Stretch woven belt", "gift", [["Chocolate", "#3B2A27"]], "R", 799, 0.2, {"pop": 71, "brand": "Country Road", "img": ["img/p/za-wovenbelt-m.webp"], "desc": "Elastic weave, so it fits any notch."});
add("za-mules", "shoes", "sandals", "Double buckle mules", "loafer", [["Natural", "#D9C7A8"]], "SH", 209.3, 0.5, {"deal": 10, "pop": 71, "brand": "", "img": ["img/p/za-mules-m.webp"], "desc": "Soft footbed slides with two adjustable straps."});
add("za-slippers", "shoes", "flats", "Smart foam mule slippers", "loafer", [["Black", "#26282C"]], "MSH", 299, 0.35, {"tags": ["gift"], "pop": 69, "brand": "", "img": ["img/p/za-slippers-m.webp"], "desc": "Cushioned house slippers with a suede feel."});
add("za-knitpolo", "men", "tees", "Cotton silk knit polo", "shirt", [["Pistachio", "#A9B48E"]], "M", 699, 0.25, {"isNew": true, "pop": 70, "brand": "Country Road", "img": ["img/p/za-knitpolo-m.webp"], "desc": "Fine-gauge knit that looks smart without a jacket."});
/* Shop Turkey, second wave: kids, modest and smart trousers. */
add("tr-ferace", "modest", "abayas", "Everyday full-length ferace", "dress", [["Black", "#26282C"]], "U", 984.66, 0.9, {"tags": ["eid"], "pop": 82, "brand": "Oktayusta", "img": ["img/p/tr-ferace-d.webp#1", "img/p/tr-ferace-d.webp#2"], "desc": "Plain, long and easy to wear over anything. Hidden button placket."});
add("tr-tartandress", "kids", "baby", "Baby girls’ tartan dress with beret", "dress", [["Red tartan", "#8C1D2C"]], "B", 849.9, 0.3, {"tags": ["gift", "church"], "pop": 93, "brand": "Moda Lina", "img": ["img/p/tr-tartandress-d.webp#1", "img/p/tr-tartandress-d.webp#2"], "desc": "Lace-trimmed tartan pinafore, blouse and matching beret."});
add("tr-unicorndress", "kids", "girls", "Girls’ rainbow tulle party dress", "dress", [["Pink", "#E4B9C0"]], "K", 710, 0.35, {"tags": ["gift"], "pop": 82, "brand": "Mnk", "img": ["img/p/tr-unicorndress-d.webp#1", "img/p/tr-unicorndress-d.webp#2"], "desc": "Layers of rainbow tulle with a unicorn bodice and headband."});
add("tr-cherrydress", "kids", "girls", "Girls’ cherry sweatshirt tulle dress", "dress", [["Lilac", "#B8A6D9"]], "K", 691.94, 0.35, {"pop": 75, "brand": "Minipodyum", "img": ["img/p/tr-cherrydress-d.webp#1", "img/p/tr-cherrydress-d.webp#2"], "desc": "A cosy sweatshirt top on a pink tulle skirt."});
add("tr-heartset", "kids", "girls", "Girls’ heart sweatshirt and leggings", "set", [["Lilac and cream", "#B8A6D9"]], "K", 444.54, 0.4, {"pop": 79, "brand": "My Kids Wear", "img": ["img/p/tr-heartset-m.webp"], "desc": "Cotton sweatshirt with big hearts and ribbed leggings."});
add("tr-plumset", "kids", "girls", "Kids’ sweatshirt and joggers set", "set", [["Plum", "#7A2B4F"]], "K", 620.25, 0.45, {"pop": 74, "brand": "Cigit", "img": ["img/p/tr-plumset-d.webp#1", "img/p/tr-plumset-d.webp#2"], "desc": "Soft fleece-back set for ages 3 to 8."});
add("tr-bearset", "kids", "boys", "Boys’ striped bear tracksuit", "shirt", [["Grey stripe", "#A9B0BA"]], "K", 629, 0.45, {"pop": 74, "brand": "Melodikids", "img": ["img/p/tr-bearset-d.webp#1", "img/p/tr-bearset-d.webp#2"], "desc": "Pure cotton sweatshirt and joggers."});
add("tr-tigerset", "kids", "boys", "Boys’ tiger tracksuit, pure cotton", "shirt", [["Navy", "#22336B"]], "K", 690.19, 0.5, {"tags": ["school"], "pop": 70, "brand": "Rony Pony", "img": ["img/p/tr-tigerset-d.webp#1", "img/p/tr-tigerset-d.webp#2"], "desc": "Piped tracksuit with a tiger print."});
add("tr-avvajogger", "men", "trousers", "Elastic-waist smart joggers", "trousers", [["Black", "#26282C"]], "MJ", 1525.99, 0.5, {"tags": ["office"], "pop": 89, "brand": "Avva", "img": ["img/p/tr-avvajogger-d.webp#1", "img/p/tr-avvajogger-d.webp#2"], "desc": "Smart trousers with a drawstring waist."});
add("tr-acchinos", "men", "trousers", "Slim fit stretch canvas trousers", "trousers", [["Navy", "#22336B"]], "MJ", 859.98, 0.5, {"tags": ["office"], "pop": 83, "brand": "AC&Co", "img": ["img/p/tr-acchinos-d.webp#1", "img/p/tr-acchinos-d.webp#2"], "desc": "Crease-resistant stretch canvas for the working week."});

add("za-solarkit", "tech", "solar", "Solar home lighting kit, 3 bulbs", "gift", [["Black", "#26282C"]], null, 268, 1.2, {"pop": 95, "tags": ["gift"], "brand": "", "img": ["img/p/za-solarkit-m.webp"], "desc": "A panel, a battery box and three LED bulbs on long cables. Light for a whole house when ESCOM goes off. Charges phones by USB."});
add("za-solarlight", "tech", "solar", "Portable solar light system", "gift", [["Black", "#26282C"]], null, 267, 1.0, {"pop": 82, "brand": "GDlite", "img": ["img/p/za-solarlight-m.webp"], "desc": "Solar panel, rechargeable lamp unit and bulbs. Packs away for travel and camping."});
add("za-solarfairy", "tech", "solar", "Solar fairy lights, 100 LED", "gift", [["Cool white", "#DDE7F0"]], null, 226, 0.4, {"tags": ["gift", "festive"], "pop": 83, "brand": "", "img": ["img/p/za-solarfairy-m.webp"], "desc": "Charge in the sun, glow all night. For the garden, a wedding or Christmas."});
add("za-floodlight", "tech", "solar", "Solar security flood lights, pair", "gift", [["Black", "#26282C"]], null, 234, 1.2, {"deal": 10, "pop": 82, "brand": "", "img": ["img/p/za-floodlight-m.webp"], "desc": "Motion-sensor floodlights with three heads. No wiring, no electricity bill."});
add("za-pb10", "tech", "power", "10,000mAh power bank", "gift", [["White", "#E7EAEE"]], null, 149, 0.25, {"pop": 80, "brand": "WINX", "img": ["img/p/za-pb10-m.webp"], "desc": "Two full phone charges in a slim pocket size."});
add("za-pb40", "tech", "power", "40,000mAh fast-charging power bank", "gift", [["Black", "#26282C"]], null, 379, 0.8, {"pop": 92, "brand": "Redisson", "img": ["img/p/za-pb40-m.webp"], "desc": "Big enough for a weekend of load shedding. Fast charges phones and tablets."});
add("za-pb20", "tech", "power", "20,000mAh power bank", "gift", [["Black", "#26282C"]], null, 299, 0.45, {"pop": 78, "brand": "Volkano", "img": ["img/p/za-pb20-m.webp"], "desc": "Four phone charges with a digital display."});
add("za-solarfan", "tech", "power", "12-inch rechargeable fan with LED light", "gift", [["White", "#E7EAEE"]], null, 448, 2.2, {"tags": ["hotel"], "pop": 77, "brand": "", "img": ["img/p/za-solarfan-m.webp"], "desc": "Runs for hours on its battery and charges from solar or mains. A light built in."});
add("za-minifan", "tech", "power", "Rechargeable mini fan", "gift", [["White", "#E7EAEE"]], null, 599, 0.4, {"tags": ["office"], "pop": 77, "brand": "Xiaomi", "img": ["img/p/za-minifan-m.webp"], "desc": "Quiet desk fan that charges by USB-C."});
add("za-pcooker", "home", "kitchen", "Stainless steel pressure cooker, 7 L", "pot", [["Steel", "#B9BDC4"]], null, 899, 3.2, {"tags": ["gift"], "pop": 73, "brand": "Bon Voyage", "img": ["img/p/za-pcooker-m.webp"], "desc": "Stovetop, works on gas, electric and induction. Beans in 30 minutes."});
add("za-pcooker11", "home", "kitchen", "Pressure cooker, 11 L", "pot", [["Steel", "#B9BDC4"]], null, 1379, 4.2, {"tags": ["hotel"], "pop": 72, "brand": "Tedelex", "img": ["img/p/za-pcooker11-m.webp"], "desc": "Family and catering size stovetop pressure cooker."});
add("za-epcooker", "home", "kitchen", "Electric pressure cooker, 6 L", "pot", [["Black", "#26282C"]], null, 1499, 5.5, {"pop": 94, "tags": ["gift"], "brand": "Russell Hobbs", "img": ["img/p/za-epcooker-m.webp"], "desc": "Set it and walk away. Comes with a South African plug, so you will need an adapter."});
add("za-castiron", "home", "kitchen", "Cast iron pot set, 7 pieces", "pot", [["Red", "#A8262B"]], null, 757, 13, {"pop": 93, "tags": ["hotel"], "brand": "", "img": ["img/p/za-castiron-m.webp"], "desc": "Dutch ovens and pots that last for generations. Heavy, so it ships by road."});
add("za-cateringpots", "home", "kitchen", "Heavy-duty catering pot set", "pot", [["Aluminium", "#B9BDC4"]], null, 849, 7, {"tags": ["hotel", "wedding"], "pop": 81, "brand": "Bon Voyage", "img": ["img/p/za-cateringpots-m.webp"], "desc": "Big pots for funerals, weddings and restaurants."});
add("za-wahlbasic", "beauty", "grooming", "Hair clipper kit, 8 pieces", "gift", [["Black", "#26282C"]], null, 149, 0.7, {"pop": 94, "brand": "Wahl", "img": ["img/p/za-wahlbasic-m.webp"], "desc": "The barber’s favourite home kit. South African plug, adapter needed."});
add("za-usbclipper", "beauty", "grooming", "Rechargeable USB hair clipper", "gift", [["Gold", "#C9A227"]], null, 98, 0.3, {"pop": 96, "deal": 10, "brand": "", "img": ["img/p/za-usbclipper-m.webp"], "desc": "Cordless clipper that charges from a phone charger."});
add("za-schoolbag", "kids", "school", "School bag, 18 L", "backpack", [["Black", "#26282C"]], null, 290, 0.6, {"tags": ["school"], "pop": 78, "brand": "Red Mountain", "img": ["img/p/za-schoolbag-m.webp"], "desc": "Padded straps and a bottle pocket. Fits A4 books."});
add("za-trendbag", "kids", "school", "School bag, grades 1 to 7", "backpack", [["Navy and green", "#22336B"]], null, 131, 0.5, {"tags": ["school"], "pop": 81, "brand": "", "img": ["img/p/za-trendbag-m.webp"], "desc": "Budget school bag with two compartments."});
add("za-casiofx", "tech", "calc", "Casio FX-991ZA Plus II calculator", "gift", [["Black", "#26282C"]], null, 729, 0.2, {"tags": ["school", "gift"], "pop": 83, "brand": "Casio", "img": ["img/p/za-casiofx-m.webp"], "desc": "The exam-approved scientific calculator for secondary school and university."});
add("za-sharpcalc", "tech", "calc", "Scientific calculator, 12 digit", "gift", [["White", "#E7EAEE"]], null, 129, 0.15, {"tags": ["school"], "pop": 80, "brand": "Sharp", "img": ["img/p/za-sharpcalc-m.webp"], "desc": "Reliable and cheap. Good for primary and junior secondary."});
add("za-lunchbox", "kids", "school", "Lunch box with water bottle", "pot", [["Teal", "#11616A"]], null, 123, 0.4, {"tags": ["school"], "pop": 74, "brand": "", "img": ["img/p/za-lunchbox-m.webp"], "desc": "Leak-proof compartments with a matching bottle."});
add("za-flask", "home", "kitchen", "Vacuum flask, 3.2 L", "pot", [["Steel", "#B9BDC4"]], null, 422, 1.6, {"tags": ["hotel", "office"], "pop": 74, "brand": "", "img": ["img/p/za-flask-m.webp"], "desc": "Keeps tea hot all day. Glass inner."});
add("za-cutlery", "home", "tea", "Stainless steel cutlery set, 24 pieces", "pot", [["Black and gold", "#26282C"]], null, 223, 1.4, {"tags": ["wedding", "gift"], "pop": 85, "brand": "", "img": ["img/p/za-cutlery-m.webp"], "desc": "Service for six."});
add("za-mosnet", "home", "nets", "Large mosquito net canopy", "bedding", [["White", "#E7EAEE"]], null, 399, 0.8, {"pop": 79, "brand": "Mix Box", "img": ["img/p/za-mosnet-m.webp"], "desc": "Fits single to king beds. Hangs from one hook."});
add("za-babynet", "kids", "baby", "Folding baby mosquito net", "bedding", [["White", "#E7EAEE"]], null, 137, 0.5, {"tags": ["gift"], "pop": 84, "brand": "", "img": ["img/p/za-babynet-m.webp"], "desc": "Pops open over a baby on a bed or the floor."});
add("za-fleece", "home", "bedding", "Fleece blanket, 210 × 180 cm", "bedding", [["Royal blue", "#263C8C"]], null, 230, 1.5, {"tags": ["gift"], "pop": 81, "brand": "Rainbow", "img": ["img/p/za-fleece-m.webp"], "desc": "Thick, warm and cheap. For June and July nights."});
add("za-gumboot", "shoes", "boots", "Gumboots", "sneaker", [["Black", "#26282C"]], "MSH", 219, 1.6, {"pop": 75, "brand": "Dromex", "img": ["img/p/za-gumboot-m.webp"], "desc": "Proper South African gumboots for the rainy season and the farm."});
add("za-ladiesgum", "shoes", "boots", "Ladies’ gumboots", "sneaker", [["Black", "#26282C"]], "SH", 169, 1.2, {"pop": 72, "brand": "Neptun", "img": ["img/p/za-ladiesgum-m.webp"], "desc": "Lighter gumboots cut for women."});
add("za-toolset", "tech", "tools", "85-piece tool set in metal box", "gift", [["Red", "#B4272D"]], null, 828, 6, {"tags": ["gift"], "pop": 78, "brand": "UMI", "img": ["img/p/za-toolset-m.webp"], "desc": "Sockets, spanners, screwdrivers and pliers for home and car."});
add("za-speaker", "tech", "audio", "Bluetooth speaker", "gift", [["Black", "#26282C"]], null, 219, 0.5, {"pop": 93, "brand": "Volkano", "img": ["img/p/za-speaker-m.webp"], "desc": "Loud for its size, with FM radio and a memory card slot."});
add("za-earbuds", "tech", "audio", "Wireless earbuds", "gift", [["Black", "#26282C"]], null, 239, 0.15, {"pop": 94, "brand": "Volkano", "img": ["img/p/za-earbuds-m.webp"], "desc": "True wireless with a charging case."});
add("za-bobwig", "beauty", "hairext", "Glueless bob wig, 8 inch, human hair", "gift", [["Natural black", "#1B1B1B"]], null, 430, 0.3, {"tags": ["wedding", "church"], "pop": 80, "brand": "Golden Perfect", "img": ["img/p/za-bobwig-m.webp"], "desc": "Wear and go. No glue, no salon."});
add("za-hdwig", "beauty", "hairext", "HD lace glueless wig, 16 inch, human hair", "gift", [["Natural black", "#1B1B1B"]], null, 999, 0.4, {"tags": ["wedding"], "pop": 73, "brand": "Beau Diva", "img": ["img/p/za-hdwig-m.webp"], "desc": "Invisible HD lace with a pre-plucked hairline."});
add("za-braids", "beauty", "hairext", "London braid, 100 inch, pack of 4", "gift", [["Black #1", "#111111"]], null, 275, 0.5, {"pop": 72, "brand": "Londie", "img": ["img/p/za-braids-m.webp"], "desc": "Long braiding hair for box braids and knotless."});
add("za-bluseal", "beauty", "bodycare", "Vaseline Blue Seal petroleum jelly", "gift", [["Clear", "#E7EAEE"]], null, 49, 0.3, {"pop": 74, "brand": "Vaseline", "img": ["img/p/za-bluseal-m.webp"], "desc": "The original jelly for dry skin, lips and heels."});
add("za-babyjelly", "kids", "baby", "Baby jelly, 500 ml", "gift", [["Pink", "#E4B9C0"]], null, 79, 0.6, {"pop": 74, "brand": "Johnson’s", "img": ["img/p/za-babyjelly-m.webp"], "desc": "Gentle petroleum jelly for nappy rash and dry skin."});
add("za-carrier", "kids", "baby", "Baby carrier", "dress", [["Red", "#B4272D"]], null, 179, 0.7, {"pop": 92, "tags": ["gift"], "brand": "Mix Box", "img": ["img/p/za-carrier-m.webp"], "desc": "Front or back carry with padded straps."});
add("za-diaperbag", "kids", "baby", "Diaper bag that opens into a bed", "backpack", [["Grey", "#8D949E"]], null, 239, 0.9, {"pop": 93, "tags": ["gift"], "brand": "", "img": ["img/p/za-diaperbag-m.webp"], "desc": "A backpack for nappies and bottles that unfolds into a travel cot."});
add("za-f91w", "acc", "watches", "Casio F-91W digital watch", "watch", [["Black", "#26282C"]], null, 410, 0.1, {"tags": ["gift", "school"], "pop": 82, "brand": "Casio", "img": ["img/p/za-f91w-m.webp"], "desc": "The classic. Alarm, stopwatch, light and a seven-year battery."});
add("za-a168gold", "acc", "watches", "Casio gold illuminator watch", "watch", [["Gold", "#C9A227"]], null, 999, 0.12, {"tags": ["gift", "wedding"], "pop": 73, "brand": "Casio", "img": ["img/p/za-a168gold-m.webp"], "desc": "Retro gold digital with a backlight."});
add("za-rooibos", "pantry_za", "snacks", "Rooibos tea gift box", "gift", [["Red", "#8C2F1E"]], null, 180, 0.4, {"tags": ["gift"], "pop": 76, "brand": "Wild and Ancient", "img": ["img/p/za-rooibos-m.webp"], "desc": "South Africa’s caffeine-free red tea, boxed as a gift."});
add("za-downshifter", "shoes", "mshoes", "Downshifter 14 running shoes", "sneaker", [["Black", "#26282C"]], "MSH", 1399, 0.9, {"isNew": true, "pop": 70, "brand": "Nike", "img": ["img/p/za-downshifter-m.webp"], "desc": "Light road runners for training and everyday wear."});
add("za-soviet", "shoes", "mshoes", "Hollywood low-cut sneakers", "sneaker", [["White", "#E7EAEE"]], "MSH", 550, 0.9, {"pop": 70, "brand": "Soviet", "img": ["img/p/za-soviet-m.webp"], "desc": "South African street classic."});
add("za-denimdress", "women", "dresses", "Sleeveless denim button-down dress", "dress", [["Indigo", "#1F2A44"]], "W", 199.99, 0.5, {"isNew": true, "tags": ["church"], "pop": 84, "brand": "", "img": ["img/p/za-denimdress-d.webp#1", "img/p/za-denimdress-d.webp#2"], "desc": "Dark denim with snap buttons and patch pockets."});
add("za-dropdress", "women", "dresses", "Drop-waist dress", "dress", [["Beige", "#CDB998"]], "W", 99.99, 0.35, {"deal": 10, "pop": 84, "brand": "", "img": ["img/p/za-dropdress-d.webp#1", "img/p/za-dropdress-d.webp#2"], "desc": "Easy, flowy and light enough for the hottest days."});
add("za-leafdress", "women", "dresses", "Leaf print dress", "dress", [["Olive", "#6F7449"]], "W", 99.99, 0.35, {"tags": ["church"], "pop": 83, "brand": "", "img": ["img/p/za-leafdress-d.webp#1", "img/p/za-leafdress-d.webp#2"], "desc": "Elastic neck and flutter sleeves."});
add("za-navytop", "women", "tops", "Long-sleeve cotton top", "tee", [["Navy", "#22336B"]], "W", 69.99, 0.2, {"tags": ["office"], "pop": 83, "brand": "", "img": ["img/p/za-navytop-d.webp#1", "img/p/za-navytop-d.webp#2"], "desc": "A plain basic that goes under everything."});
add("za-blacktrousers", "women", "bottoms", "Tailored black trousers", "trousers", [["Black", "#26282C"]], "WN", 199.99, 0.4, {"tags": ["office"], "pop": 82, "brand": "", "img": ["img/p/za-blacktrousers-d.webp#1", "img/p/za-blacktrousers-d.webp#2"], "desc": "Work trousers on a tight budget."});
add("za-capri", "women", "bottoms", "Black capri denims", "trousers", [["Black", "#26282C"]], "WN", 189.99, 0.45, {"pop": 82, "brand": "", "img": ["img/p/za-capri-m.webp"], "desc": "Cropped stretch denim."});
add("za-canvaswhite", "shoes", "sneakers", "White canvas lace-up sneakers", "sneaker", [["White", "#E7EAEE"]], "SH", 89.99, 0.5, {"tags": ["school"], "pop": 81, "brand": "", "img": ["img/p/za-canvaswhite-d.webp#1", "img/p/za-canvaswhite-d.webp#2"], "desc": "Cheap, cheerful and goes with everything."});
add("za-blacksneak", "shoes", "sneakers", "Black sneakers", "sneaker", [["Black", "#26282C"]], "SH", 169.99, 0.6, {"pop": 81, "brand": "", "img": ["img/p/za-blacksneak-d.webp#1", "img/p/za-blacksneak-d.webp#2"], "desc": "Everyday trainers in all black."});
add("za-navygolfer", "men", "tees", "Navy golfer", "polo", [["Navy", "#22336B"]], "M", 109.99, 0.3, {"tags": ["office"], "pop": 80, "brand": "", "img": ["img/p/za-navygolfer-m.webp"], "desc": "The Friday-at-work golf shirt."});
add("za-stripegolfer", "men", "tees", "Striped golfer", "polo", [["Navy stripe", "#2D3A5C"]], "M", 129.99, 0.3, {"pop": 80, "brand": "", "img": ["img/p/za-stripegolfer-d.webp#1", "img/p/za-stripegolfer-d.webp#2"], "desc": "Short-sleeve golfer with a bold stripe."});
add("za-slimjeans", "men", "trousers", "Slim fit blue jeans", "jeans", [["Mid blue", "#4C6E9C"]], "MJ", 219.99, 0.7, {"pop": 79, "brand": "", "img": ["img/p/za-slimjeans-d.webp#1", "img/p/za-slimjeans-d.webp#2"], "desc": "Budget denim that fits well."});
add("za-blacktee", "men", "tees", "Black crew neck T-shirt", "tee", [["Black", "#26282C"]], "M", 69.99, 0.2, {"pop": 79, "brand": "", "img": ["img/p/za-blacktee-d.webp#1", "img/p/za-blacktee-d.webp#2"], "desc": "Plain cotton tee. Buy five."});
add("za-schooltrousers", "kids", "school", "Grey school trousers", "trousers", [["Charcoal", "#3A4049"]], "K", 64.99, 0.35, {"tags": ["school"], "pop": 78, "brand": "", "img": ["img/p/za-schooltrousers-m.webp"], "desc": "Hard-wearing uniform trousers."});
add("za-schoolsocks", "kids", "school", "Grey school socks, 2 pack", "gift", [["Grey", "#8D949E"]], "K", 32.99, 0.1, {"tags": ["school"], "pop": 78, "brand": "", "img": ["img/p/za-schoolsocks-m.webp"], "desc": "Knee-high uniform socks."});
add("za-bodyvests", "kids", "baby", "Cotton baby bodyvests, 2 pack", "dress", [["White", "#E7EAEE"]], "B", 59.99, 0.2, {"tags": ["gift"], "pop": 77, "brand": "", "img": ["img/p/za-bodyvests-d.webp#1", "img/p/za-bodyvests-d.webp#2"], "desc": "Long-sleeve cotton vests with poppers."});
add("za-fleecegrow", "kids", "baby", "Hooded fleece babygrow", "dress", [["Blue", "#4C6E9C"]], "B", 89.99, 0.3, {"tags": ["gift"], "pop": 77, "brand": "", "img": ["img/p/za-fleecegrow-m.webp"], "desc": "Warm all-in-one for cold mornings."});
add("za-kidshorts", "kids", "boys", "Kids’ black shorts", "trousers", [["Black", "#26282C"]], "K", 49.99, 0.2, {"pop": 76, "brand": "", "img": ["img/p/za-kidshorts-m.webp"], "desc": "Play shorts with an elastic waist."});
add("za-heartpjs", "women", "nightwear", "Hooded pyjama set", "set", [["Purple", "#6B4A8C"]], "W", 229.99, 0.5, {"tags": ["gift"], "pop": 76, "brand": "", "img": ["img/p/za-heartpjs-d.webp#1", "img/p/za-heartpjs-d.webp#2"], "desc": "Cosy hooded top with long pants."});
add("za-lspjs", "women", "nightwear", "Long-sleeve pyjama set", "set", [["Purple and plaid", "#5E4A7A"]], "W", 199.99, 0.45, {"pop": 75, "brand": "", "img": ["img/p/za-lspjs-d.webp#1", "img/p/za-lspjs-d.webp#2"], "desc": "Purple long-sleeve top with plaid pants. Soft and cotton-rich."});
add("za-crossbody", "shoes", "handbags", "Crossbody handbag", "bag", [["Rose", "#C98B8F"], ["Black", "#26282C"]], null, 169.99, 0.4, {"pop": 75, "brand": "", "img": ["img/p/za-crossbody-d.webp#1", "img/p/za-crossbody-d.webp#2"], "desc": "Small and hands-free, in rose or black."});
add("za-printbag", "shoes", "handbags", "Geometric print handbag", "bag", [["Navy geometric", "#2D3A5C"]], null, 169.99, 0.4, {"pop": 74, "brand": "", "img": ["img/p/za-printbag-d.webp#1", "img/p/za-printbag-d.webp#2"], "desc": "Roomy everyday handbag."});

add("in-kajal", "beauty", "makeup", "Smudge-proof kajal", "gift", [["Black", "#1B1B1B"]], null, 151, 0.05, {"tags": ["gift"], "pop": 95, "brand": "Maybelline", "img": ["img/p/in-kajal-m.webp"], "desc": "Deep black kajal that lasts all day. One of India’s best-selling eye pencils."});
add("in-hairoil", "beauty", "haircare", "Ayurvedic hair oil, 100 ml", "gift", [["Gold", "#C9A227"]], null, 374, 0.2, {"pop": 95, "brand": "Indulekha", "img": ["img/p/in-hairoil-m.webp"], "desc": "Herbal Bringha oil with its own comb applicator for the scalp."});
add("in-wildbag", "shoes", "backpacks", "Padded laptop backpack, small", "backpack", [["Orange print", "#C2541F"]], null, 751, 0.6, {"tags": ["school", "office"], "pop": 93, "brand": "Wildcraft", "img": ["img/p/in-wildbag-d.webp#1", "img/p/in-wildbag-d.webp#2"], "desc": "Light, padded and sized for a 14-inch laptop."});
add("in-thbag", "shoes", "backpacks", "Laptop backpack", "backpack", [["Black", "#26282C"]], null, 1823, 0.8, {"tags": ["office", "gift"], "pop": 95, "brand": "Tommy Hilfiger", "img": ["img/p/in-thbag-d.webp#1", "img/p/in-thbag-d.webp#2"], "desc": "Structured backpack with a padded laptop sleeve and organiser pockets."});
add("in-stripeshirt", "men", "shirts", "Striped slim fit casual shirt", "shirt", [["Sky stripe", "#A9C3DE"]], "M", 661, 0.3, {"tags": ["office"], "pop": 95, "brand": "Mast & Harbour", "img": ["img/p/in-stripeshirt-d.webp#1", "img/p/in-stripeshirt-d.webp#2"], "desc": "Crisp cotton stripes with a button-down collar."});
add("in-oliveshirt", "men", "shirts", "Olive cotton casual shirt", "shirt", [["Olive", "#3D4630"]], "M", 599, 0.3, {"pop": 92, "brand": "Roadster", "img": ["img/p/in-oliveshirt-d.webp#1", "img/p/in-oliveshirt-d.webp#2"], "desc": " Soft washed cotton."});
add("in-sunnies", "acc", "sunglasses", "Square metal sunglasses", "shades", [["Silver and black", "#8D949E"]], null, 810, 0.1, {"tags": ["gift"], "pop": 91, "brand": "Voyage", "img": ["img/p/in-sunnies-d.webp#1", "img/p/in-sunnies-d.webp#2"], "desc": "UV-protected lenses with side shields."});
add("in-mbllipstick", "beauty", "makeup", "Creamy matte lipstick, nude", "gift", [["Nude", "#B5634F"]], null, 246, 0.05, {"tags": ["gift"], "pop": 95, "brand": "Maybelline", "img": ["img/p/in-mbllipstick-m.webp"], "desc": "Soft matte finish in an everyday nude."});
add("in-lakme", "beauty", "makeup", "16-hour matte lipstick, deep wine", "gift", [["Wine", "#6E1F33"]], null, 409, 0.05, {"pop": 96, "brand": "Lakmé", "img": ["img/p/in-lakme-m.webp"], "desc": "India’s favourite long-wear lipstick."});
add("in-thwallet", "acc", "wallets", "Leather two-fold wallet", "gift", [["Brown", "#4A332A"]], null, 1399, 0.15, {"tags": ["gift"], "pop": 95, "brand": "Tommy Hilfiger", "img": ["img/p/in-thwallet-d.webp#1", "img/p/in-thwallet-d.webp#2"], "desc": "Genuine leather with card slots and a coin pocket."});
add("in-glassjars", "home", "kitchen", "Glass storage jars, set of 6", "pot", [["Clear", "#DDE7EA"]], null, 349, 2.0, {"pop": 92, "brand": "Home Centre", "img": ["img/p/in-glassjars-m.webp"], "desc": "Air-tight ribbed glass jars for spices, sugar and beans."});
add("in-sutasaree", "ethnic", "sarees", "Handloom cotton saree", "dress", [["Maroon and sage", "#7A1F2B"]], null, 4158, 0.7, {"tags": ["wedding", "festive"], "pop": 88, "brand": "Suta", "img": ["img/p/in-sutasaree-d.webp#1", "img/p/in-sutasaree-d.webp#2"], "desc": "Soft handloom cotton with a contrast pallu and pom-pom edge."});
add("in-jamdani", "ethnic", "sarees", "Jamdani cotton saree with zari", "dress", [["Turquoise", "#4FB3B0"]], null, 907, 0.7, {"tags": ["festive", "gift"], "deal": 10, "pop": 87, "brand": "Silk Land", "img": ["img/p/in-jamdani-d.webp#1", "img/p/in-jamdani-d.webp#2"], "desc": "Woven floral jamdani motifs with a gold zari border."});
add("in-cushions", "home", "decor", "Floral cushion covers, set of 5", "bedding", [["Green and peach", "#9FBF8F"]], null, 459, 0.5, {"tags": ["gift"], "pop": 82, "brand": "Stitchnest", "img": ["img/p/in-cushions-m.webp"], "desc": "Cotton covers for 16-inch cushions."});
add("in-cetaphil", "beauty", "skincare", "Gentle skin cleanser, 236 ml", "gift", [["White", "#E7EAEE"]], null, 735, 0.3, {"pop": 94, "brand": "Cetaphil", "img": ["img/p/in-cetaphil-m.webp"], "desc": "Mild, soap-free cleanser for sensitive skin."});
add("in-sequintee", "kids", "boys", "Reversible sequin Spider-Man T-shirt", "tee", [["Navy", "#22336B"]], "K", 650, 0.2, {"tags": ["gift"], "pop": 85, "brand": "Nap Chief", "img": ["img/p/in-sequintee-d.webp#1", "img/p/in-sequintee-d.webp#2"], "desc": "Brush the sequins to flip the picture. Pure cotton."});
add("in-lpshoes", "shoes", "mshoes", "Leather formal slip-ons", "loafer", [["Coffee", "#4A332A"]], "MSH", 1919, 0.9, {"tags": ["office", "wedding"], "pop": 90, "brand": "Louis Philippe", "img": ["img/p/in-lpshoes-d.webp#1", "img/p/in-lpshoes-d.webp#2"], "desc": "Soft leather with an anti-slip sole. No laces to tie."});
add("in-curtain", "home", "decor", "Velvet door curtain, 7 ft", "rug", [["Brown", "#3B2A27"]], null, 499, 0.8, {"pop": 90, "brand": "Cortina", "img": ["img/p/in-curtain-m.webp"], "desc": "Heavy velvet with eyelets. Blocks light and keeps rooms cool."});
add("in-palazzo", "women", "bottoms", "Relaxed woven palazzos", "trousers", [["Black", "#26282C"]], "WN", 599, 0.35, {"tags": ["office"], "pop": 88, "brand": "Twin Birds", "img": ["img/p/in-palazzo-d.webp#1", "img/p/in-palazzo-d.webp#2"], "desc": "Wide, comfortable and smart enough for work."});
add("in-timexw", "acc", "watches", "Rose gold bracelet watch", "watch", [["Rose gold", "#C9967E"]], null, 1481, 0.15, {"tags": ["gift"], "pop": 93, "brand": "Timex", "img": ["img/p/in-timexw-d.webp#1", "img/p/in-timexw-d.webp#2"], "desc": "Floral printed dial on a slim bracelet."});
add("in-koskii", "ethnic", "suits", "Embroidered art silk suit fabric, unstitched", "dress", [["Mustard", "#C8941F"]], null, 2443, 0.8, {"tags": ["wedding", "festive", "eid"], "pop": 75, "brand": "Koskii", "img": ["img/p/in-koskii-d.webp#1", "img/p/in-koskii-d.webp#2"], "desc": "Kurta, bottom and dupatta fabric. Take it to your tailor for a perfect fit."});
add("in-cottonsuit", "ethnic", "suits", "Printed cotton suit fabric, unstitched", "dress", [["Cream floral", "#EFE3CF"]], null, 724, 0.7, {"tags": ["church"], "pop": 77, "brand": "FashionsEye", "img": ["img/p/in-cottonsuit-d.webp#1", "img/p/in-cottonsuit-d.webp#2"], "desc": "Three-piece cotton suit material, ready for your tailor."});
add("in-miltoncook", "home", "kitchen", "Non-stick cookware set, 5 pieces", "pot", [["Maroon", "#7A1730"]], null, 1799, 3.5, {"tags": ["gift", "wedding"], "pop": 84, "brand": "Milton", "img": ["img/p/in-miltoncook-m.webp"], "desc": "Kadhai with lid, fry pan, tawa, ladle and spatula."});
add("in-kundanstuds", "ethnic", "ejewel", "Kundan stud earrings, set of 4", "gift", [["Gold", "#C9A227"]], null, 271, 0.1, {"tags": ["wedding", "gift"], "pop": 90, "brand": "Karatcart", "img": ["img/p/in-kundanstuds-m.webp"], "desc": "Four pairs for every outfit and every function."});
add("in-dropearrings", "ethnic", "ejewel", "Gold-plated drop earrings", "gift", [["Gold", "#C9A227"]], null, 97, 0.05, {"tags": ["gift", "festive"], "deal": 10, "pop": 88, "brand": "Anouk", "img": ["img/p/in-dropearrings-d.webp#1", "img/p/in-dropearrings-d.webp#2"], "desc": "Statement chandelier drops with crystal edging."});
add("in-wrapdress", "women", "dresses", "Georgette maxi wrap dress", "dress", [["Sky blue", "#A9C3DE"]], "W", 742, 0.4, {"tags": ["church", "wedding"], "pop": 94, "brand": "aayu", "img": ["img/p/in-wrapdress-d.webp#1", "img/p/in-wrapdress-d.webp#2"], "desc": "Floaty georgette with a wrap neckline."});
add("in-blouse", "ethnic", "sarees", "Sleeveless saree blouse", "dress", [["Black", "#26282C"]], "W", 998, 0.2, {"tags": ["wedding"], "pop": 93, "brand": "Soch", "img": ["img/p/in-blouse-d.webp#1", "img/p/in-blouse-d.webp#2"], "desc": "Ready-made blouse that goes with any saree or lehenga."});
add("in-lpjpolo", "men", "tees", "Tipped polo T-shirt", "polo", [["Black", "#26282C"]], "M", 1094, 0.25, {"tags": ["office"], "pop": 95, "brand": "Louis Philippe Jeans", "img": ["img/p/in-lpjpolo-d.webp#1", "img/p/in-lpjpolo-d.webp#2"], "desc": "Slim fit pique polo with contrast tipping."});
add("in-hmtee", "men", "tees", "Cotton round-neck T-shirt", "tee", [["Dark brown", "#3B2A27"]], "M", 499, 0.2, {"pop": 95, "brand": "H&M", "img": ["img/p/in-hmtee-d.webp#1", "img/p/in-hmtee-d.webp#2"], "desc": "Heavy cotton basic tee."});
add("in-maryjane", "shoes", "heels", "Mary Jane block heels", "heels", [["Cherry", "#6E1F33"]], "SH", 2570, 0.7, {"tags": ["church", "office"], "pop": 90, "brand": "Theater", "img": ["img/p/in-maryjane-d.webp#1", "img/p/in-maryjane-d.webp#2"], "desc": "Patent slingback with a comfortable block heel."});
add("in-angrakha", "ethnic", "kidsethnic", "Girls’ angrakha sharara set with dupatta", "dress", [["Yellow", "#E2B23A"]], "K", 1653, 0.5, {"tags": ["eid", "festive", "wedding"], "pop": 90, "brand": "Bitiya by Bhama", "img": ["img/p/in-angrakha-d.webp#1", "img/p/in-angrakha-d.webp#2"], "desc": "Floral angrakha kurta with gotta trim, sharara and dupatta."});
add("in-gottaset", "ethnic", "kidsethnic", "Girls’ cotton anarkali sharara set", "dress", [["Yellow", "#D9A520"]], "K", 899, 0.4, {"tags": ["festive"], "pop": 85, "brand": "Superminis", "img": ["img/p/in-gottaset-d.webp#1", "img/p/in-gottaset-d.webp#2"], "desc": "Block-print cotton for hot days and festivals."});
add("in-towel", "home", "bath", "Pure cotton bath towel, 400 GSM", "towels", [["Grey", "#6F7883"]], null, 339, 0.5, {"tags": ["hotel"], "pop": 94, "brand": "Mytrident", "img": ["img/p/in-towel-m.webp"], "desc": "Soft and absorbent. A good everyday towel."});
add("in-bellavita", "beauty", "fragrance", "Men’s eau de parfum, 100 ml", "gift", [["Black", "#1B1B1B"]], null, 220, 0.3, {"tags": ["gift"], "pop": 94, "brand": "Bella Vita", "img": ["img/p/in-bellavita-m.webp"], "desc": "Long-lasting fragrance at a budget price."});
add("in-beardo", "beauty", "fragrance", "Whisky Smoke eau de parfum, 20 ml", "gift", [["Amber", "#8C3B1E"]], null, 349, 0.1, {"tags": ["gift"], "pop": 95, "brand": "Beardo", "img": ["img/p/in-beardo-m.webp"], "desc": "Warm, smoky pocket perfume."});
add("in-skechers", "shoes", "mshoes", "Go Run running shoes", "sneaker", [["Black", "#26282C"]], "MSH", 4234, 0.8, {"pop": 93, "brand": "Skechers", "img": ["img/p/in-skechers-d.webp#1", "img/p/in-skechers-d.webp#2"], "desc": "Light, cushioned trainers for walking and running."});
add("in-pumaindoor", "sports", "running", "Indoor court shoes", "sneaker", [["Black", "#26282C"]], "MSH", 2249, 0.8, {"pop": 94, "brand": "Puma", "img": ["img/p/in-pumaindoor-d.webp#1", "img/p/in-pumaindoor-d.webp#2"], "desc": "Grippy gum sole for badminton, netball and the gym."});
add("in-rapidrise", "sports", "running", "Rebound running shoes", "sneaker", [["Sky blue", "#8DB7E3"]], "MSH", 3719, 0.7, {"isNew": true, "pop": 89, "brand": "Puma", "img": ["img/p/in-rapidrise-m.webp"], "desc": "Springy foam for road runs."});
add("in-levis511", "men", "trousers", "511 slim fit jeans", "jeans", [["Indigo", "#1F2A44"]], "MJ", 2309, 0.7, {"pop": 95, "brand": "Levi’s", "img": ["img/p/in-levis511-d.webp#1", "img/p/in-levis511-d.webp#2"], "desc": "The classic slim taper in dark rinse."});
add("in-highlander", "men", "trousers", "Straight fit stretch jeans", "jeans", [["Light blue", "#7DA3C7"]], "MJ", 839, 0.7, {"deal": 10, "pop": 91, "brand": "Highlander", "img": ["img/p/in-highlander-d.webp#1", "img/p/in-highlander-d.webp#2"], "desc": "Faded straight-leg denim with stretch."});
add("in-ajrakshirt", "women", "tops", "Ethnic print shirt-style top", "tee", [["Multi", "#7A3B2B"]], "W", 687, 0.25, {"pop": 92, "brand": "Anouk", "img": ["img/p/in-ajrakshirt-d.webp#1", "img/p/in-ajrakshirt-d.webp#2"], "desc": "Ajrak-inspired patchwork print with a lapel collar."});
add("in-stripetop", "women", "tops", "Striped cotton shirt-style top", "tee", [["Red stripe", "#D46A6A"]], "W", 586, 0.25, {"tags": ["office"], "pop": 91, "brand": "Roadster", "img": ["img/p/in-stripetop-d.webp#1", "img/p/in-stripetop-d.webp#2"], "desc": "Seersucker stripes with a pleated front."});
add("in-linenpants", "men", "trousers", "Linen relaxed trousers", "trousers", [["Black", "#26282C"]], "MJ", 713, 0.4, {"pop": 95, "brand": "Roadster", "img": ["img/p/in-linenpants-d.webp#1", "img/p/in-linenpants-d.webp#2"], "desc": "Breathable linen with a drawstring."});
add("in-tissuesaree", "ethnic", "sarees", "Tissue saree with stone border", "dress", [["Antique gold", "#B8892B"]], null, 880, 0.6, {"tags": ["wedding", "festive"], "pop": 94, "brand": "Kasee", "img": ["img/p/in-tissuesaree-d.webp#1", "img/p/in-tissuesaree-d.webp#2"], "desc": "Shimmering tissue fabric edged with beads and stones."});
add("in-printsaree", "ethnic", "sarees", "Printed georgette saree", "dress", [["Black and gold", "#26282C"]], null, 460, 0.5, {"tags": ["church"], "pop": 91, "brand": "Kalini", "img": ["img/p/in-printsaree-d.webp#1", "img/p/in-printsaree-d.webp#2"], "desc": "Budget saree with a bold folk print."});
add("in-keitraset", "ethnic", "suits", "Block print kurta with palazzos", "dress", [["Off white", "#EFE8DA"]], "W", 626, 0.5, {"tags": ["church", "office"], "pop": 94, "brand": "Keitra", "img": ["img/p/in-keitraset-d.webp#1", "img/p/in-keitraset-d.webp#2"], "desc": "Pure cotton, sleeveless kurta and matching palazzos."});
add("in-fridgebox", "home", "kitchen", "Fridge storage boxes, set of 6", "pot", [["White", "#E7EAEE"]], null, 394, 1.2, {"pop": 84, "brand": "Story@home", "img": ["img/p/in-fridgebox-m.webp"], "desc": "Stackable boxes with a drain plate. Keeps fish and vegetables fresh."});
add("in-steelbottle", "home", "kitchen", "Steel water bottle, 950 ml", "pot", [["Blue ombre", "#3D5A80"]], null, 299, 0.3, {"tags": ["school", "office"], "pop": 95, "brand": "Go24", "img": ["img/p/in-steelbottle-m.webp"], "desc": "Single-wall steel bottle for the fridge."});
add("in-anklesocks", "men", "basics", "Ankle socks, pack of 5", "gift", [["Assorted", "#8D949E"]], null, 147, 0.15, {"tags": ["school"], "pop": 95, "brand": "", "img": ["img/p/in-anklesocks-m.webp"], "desc": "Five pairs of cotton-rich trainer socks."});
add("in-widejeans", "women", "bottoms", "High-rise wide-leg jeans", "jeans", [["Indigo", "#2B3F6B"]], "WN", 799, 0.6, {"pop": 95, "brand": "Aadvi", "img": ["img/p/in-widejeans-d.webp#1", "img/p/in-widejeans-d.webp#2"], "desc": "Relaxed wide leg in a dark wash."});
add("in-peplumkurti", "ethnic", "kurtas", "Ajrak print peplum kurti", "dress", [["Rust", "#8C2F1E"]], "W", 414, 0.25, {"deal": 10, "pop": 93, "brand": "Youthnic", "img": ["img/p/in-peplumkurti-d.webp#1", "img/p/in-peplumkurti-d.webp#2"], "desc": "Short peplum kurti with tassel ties. Wear it with jeans."});
add("in-rustickurti", "ethnic", "kurtas", "Block print cotton kurti", "dress", [["Brown", "#6B3A26"]], "W", 558, 0.25, {"isNew": true, "pop": 91, "brand": "Anouk Rustic", "img": ["img/p/in-rustickurti-d.webp#1", "img/p/in-rustickurti-d.webp#2"], "desc": "Square neck and flared sleeves in pure cotton."});
add("in-ganesha", "festive", "fdecor", "Ganesha tealight holder", "gift", [["Gold", "#C9A227"]], null, 542, 0.8, {"tags": ["diwali", "gift", "festive"], "pop": 72, "brand": "Kuber Industries", "img": ["img/p/in-ganesha-m.webp"], "desc": "Gold-toned Ganesha flanked by peacocks, with two tealight cups."});
add("in-sambrani", "festive", "diyas", "Sambrani incense burner", "gift", [["Black", "#26282C"]], null, 399, 0.5, {"tags": ["diwali"], "pop": 77, "brand": "Heaven Decor", "img": ["img/p/in-sambrani-m.webp"], "desc": "Carved burner with a wooden handle for loban and sambrani."});
add("in-hmboytee", "kids", "boys", "Boys’ printed cotton T-shirt", "tee", [["Green", "#2E6B4E"]], "K", 499, 0.15, {"pop": 84, "brand": "H&M", "img": ["img/p/in-hmboytee-d.webp#1", "img/p/in-hmboytee-d.webp#2"], "desc": "Soft cotton tee with a crocodile print."});
add("in-embdress", "kids", "girls", "Girls’ embroidered chiffon dress", "dress", [["Cream", "#EFE8DA"]], "K", 538, 0.25, {"tags": ["church", "gift"], "pop": 81, "brand": "Katalyn", "img": ["img/p/in-embdress-d.webp#1", "img/p/in-embdress-d.webp#2"], "desc": "Floral embroidery and a beaded neckline."});
add("in-bowdress", "kids", "baby", "Baby bow-print cotton dress", "dress", [["Red", "#B4272D"]], "B", 499, 0.15, {"tags": ["gift"], "pop": 87, "brand": "H&M", "img": ["img/p/in-bowdress-d.webp#1", "img/p/in-bowdress-d.webp#2"], "desc": "Flutter sleeves and a bow print. Christmas ready."});
/* Taste of Home */
const MWP = { seller: 'home', ships: ['ZA', 'GB', 'US', 'TR'] };
add('mw-chilli', 'pantry', null, 'Hot chilli sauce, 375 ml', 'sauce', [['Original', '#C8321F']], null, 3500, .5, { ...MWP, pop: 90, desc: 'The bird’s eye chilli sauce that goes on everything back home.' });
add('mw-tea', 'tea', null, 'Thyolo black tea, 250 g', 'teabox', [['Black tea', '#2F6B3A']], null, 6000, .3, { ...MWP, pop: 88, deal: 10, left: 40, desc: 'Strong, bright estate tea from the Thyolo highlands.' });
add('mw-coffee', 'tea', null, 'Highland Arabica coffee, 250 g', 'coffee', [['Medium roast', '#5B3A24']], null, 9500, .3, { ...MWP, pop: 77, isNew: true, desc: 'Ground Arabica from the northern highlands.' });
add('mw-rice', 'pantry', null, 'Kilombero rice, 2 kg', 'sack', [['Kilombero', '#D2BF94']], null, 7000, 2.1, { ...MWP, ships: ['ZA', 'GB', 'TR'], pop: 79, desc: 'Fragrant Malawian rice. Cheapest by road to South Africa.' });
add('mw-ufa', 'pantry', null, 'White maize flour, 2 kg', 'flour', [['White', '#ECE4CF']], null, 4000, 2.0, { ...MWP, ships: ['ZA', 'TR'], pop: 81, desc: 'Refined white maize flour for proper nsima.' });
add('mw-usipa', 'pantry', null, 'Dried usipa, 500 g', 'fish', [['Sun-dried', '#9C8461']], null, 6500, .5, { ...MWP, ships: ['ZA'], stock: 'low', pop: 74, desc: 'Small lake fish, sun-dried on the shore. South Africa only for now.' });
add('mw-nuts', 'pantry', null, 'Roasted groundnuts, 1 kg', 'jar', [['Salted', '#B9864A']], null, 5000, 1.0, { ...MWP, pop: 72, desc: 'Small, sweet groundnuts, roasted and lightly salted.' });
add('mw-honey', 'pantry', null, 'Wild forest honey, 500 g', 'honey', [['Raw', '#E0A12A']], null, 7500, .7, { ...MWP, pop: 70, deal: 15, left: 25, desc: 'Raw honey from beekeepers in the northern hills.' });
add('mw-chitenje', 'fashion', null, 'Chitenje fabric, 2 yards', 'chitenje', ['Sunrise', 'Lake', 'Leaf'], null, 9000, .5, { ...MWP, pop: 86, deal: 20, left: 30, desc: 'Bold wax print cotton for wrapping, sewing or gifting.' });
add('mw-cshirt', 'fashion', null, 'Tailored chitenje shirt', 'cshirt', ['Sunrise', 'Lake'], 'M', 25000, .4, { ...MWP, pop: 76, isNew: true, desc: 'Cut and sewn by tailors in Lilongwe’s Old Town.' });
add('mw-bowl', 'crafts', null, 'Hand-carved wooden bowl', 'bowl', ['Mahogany'], null, 18000, .8, { ...MWP, pop: 65, desc: 'Carved from one piece and heat-treated for export.' });
add('mw-basket', 'crafts', null, 'Woven palm basket', 'basket', ['Natural'], null, 12000, .6, { ...MWP, pop: 63, desc: 'Hand-woven palm leaf from the lakeshore.' });
const byId = id => P.find(p => p.id === id);

const COLS = [
  { id: 'new', name: 'New in', test: p => p.isNew },
  { id: 'wedding', name: 'Wedding season', test: p => p.tags.includes('wedding') },
  { id: 'church', name: 'Sunday best', test: p => p.tags.includes('church') },
  { id: 'office', name: 'Office ready', test: p => p.tags.includes('office') },
  { id: 'eid', name: 'Eid edit', test: p => p.cat === 'modest' || p.tags.includes('eid') },
  { id: 'school', name: 'Back to school', test: p => p.tags.includes('school') },
  { id: 'hotel', name: 'Lodge and guesthouse', test: p => p.tags.includes('hotel') },
  { id: 'gift', name: 'Gifts', test: p => p.tags.includes('gift') },
  { id: 'festive', name: 'Festive wear', test: p => p.tags.includes('festive') },
  { id: 'diwali', name: 'Diwali and festive home', test: p => p.tags.includes('diwali') },
  { id: 'budget', name: 'Budget picks', test: null }
];
const VOTES = [['v-baobab', 'Baobab (malambe) powder', 'Pantry', 212], ['v-kondowole', 'Cassava flour for kondowole', 'Pantry', 187], ['v-nkhwani', 'Dried pumpkin leaves (nkhwani)', 'Pantry', 164], ['v-bawo', 'Hand-carved bawo board', 'Crafts', 141], ['v-jam', 'Strawberry jam from Zomba', 'Pantry', 96], ['v-tote', 'Chitenje tote bags', 'Fashion', 88], ['v-green', 'Thyolo green tea', 'Tea and coffee', 73], ['v-mandasi', 'Mandasi mix', 'Pantry', 61]];
const BATCH0 = { ZA: [34, 50, 5], GB: [18, 40, 9], US: [12, 40, 12], TR: [9, 25, 7] };

/* ---------- state ---------- */
const DEF = { tryMwk: 83, tryUsd: 0.021, usdTry: 47.62, mwkUsd: 3952.38, gbpUsd: 0.76, eurUsd: 0.88, zarUsd: 18, frTr: 9, frZw: 10, mkTr: 25, tryInr: 1.87, tryZar: 0.326, zarSrc: 0.0644, inrUsd: 0.01123, frZa: 4, frIn: 10, mkZa: 25, mkIn: 25, lpZa: 0, lpIn: 0, frMw: 8, mkMw: 30, t1q: 10, t1p: 5, t2q: 50, t2p: 10 };
const S = {
  dir: mem.get('dir', 'tr'), hub: mem.get('hub', 'TR'), region: (mem.get('region', 'MW') === 'ZW' ? 'ZW' : 'MW'), dest: mem.get('dest', 'GB'),
  cur: mem.get('cur', { MW: 'MWK', ZW: 'USD', TOH: 'GBP' }), acct: mem.get('acct', 'personal'), p13nOn: mem.get('p13nOn', true),
  set: { ...DEF, ...mem.get('set', {}) }, cart: mem.get('cart', { tr: [], mw: [] }), wish: mem.get('wish', []), orders: mem.get('orders', []),
  flags: mem.get('flags', null), seq: mem.get('seq', 24811), fit: mem.get('fit', { height: 170, top: 'M', waist: '32', dress: '40', shoe: '42', pref: 'regular' }),
  mir: mem.get('mir', { mode: 'model', shape: 'regular', tone: '#8D5A3B', calib: { h: .06, f: .95, cx: .5 }, layers: [], looks: [] }),
  sellers: mem.get('sellers', {}), listings: mem.get('listings', []), follows: mem.get('follows', []), votes: mem.get('votes', {}), myvotes: mem.get('myvotes', []), batch: mem.get('batch', BATCH0),
  seenStories: mem.get('seenStories', []), apps: mem.get('apps', []), alerts: mem.get('alerts', true),
  requests: mem.get('requests', []), rqx: mem.get('rqx', null), rqseq: mem.get('rqseq', 3107), me: mem.get('me', {}), waitlist: mem.get('waitlist', null), makers: mem.get('makers', null), notify: mem.get('notify', []), perkDoor: mem.get('perkDoor', false), avatar: mem.get('avatar', null),
  view: 'home', arg: null, pm: null, co: null, filters: {}, sort: 'rec', q: '', hubTab: 'overview', mtab: 'all'
};
let PHOTO = null; try { PHOTO = localStorage.getItem(KEY + 'photo'); } catch (e) {}
if (!S.cart || !S.cart.tr) S.cart = { tr: [], mw: [] };
if (!HUBS[S.hub]) S.hub = 'TR';
Object.assign(SELLERS, S.sellers);
S.listings.forEach(l => { if (!byId(l.id)) P.push(l); });
/* 1 lira = 83 kwacha for Malawi prices; 1 lira = 0.021 US dollars for every other currency */
/* rupee and rand items are paid for with lira changed at the bank, so ₹1 = (1 / rupees per lira) × kwacha per lira */
function syncRates(s = S.set) { if (s.tryUsd > 0) { s.usdTry = 1 / s.tryUsd; if (s.tryMwk > 0) s.mwkUsd = s.tryMwk / s.tryUsd; if (s.tryInr > 0) s.inrUsd = s.tryUsd / s.tryInr; if (s.tryZar > 0) s.zarSrc = s.tryUsd / s.tryZar; } }
syncRates();
if (!S.rqx) S.rqx = RQX0(); if (!S.makers) S.makers = MK0();
S.requests.filter(r => r.quote).forEach(reqProduct);
function save() { let ok = true; ['dir', 'hub', 'region', 'dest', 'cur', 'acct', 'p13nOn', 'set', 'cart', 'wish', 'orders', 'flags', 'seq', 'fit', 'mir', 'sellers', 'listings', 'follows', 'votes', 'myvotes', 'batch', 'seenStories', 'apps', 'alerts', 'requests', 'rqx', 'rqseq', 'me', 'waitlist', 'makers', 'notify', 'perkDoor', 'avatar'].forEach(k => { if (!mem.set(k, S[k])) ok = false; }); return ok; }

if (!S.flags) S.flags = [
  { id: 'tr-niacinamide', type: 'up', from: 445, to: 489, state: 'pending', when: 'Tonight, 02:10' },
  { id: 'tr-robe', type: 'oos', state: 'auto', when: 'Tonight, 02:11' },
  { id: 'tr-duvet', type: 'down', from: 630.99, to: 599, state: 'auto', when: 'Tonight, 02:11' }
];

const SHEETS = {"in-01": [480, 720, 3, 3], "in-02": [480, 720, 3, 3], "in-03": [480, 720, 3, 3], "in-04": [480, 720, 3, 3], "in-05": [480, 720, 3, 3], "in-06": [480, 720, 3, 3], "in-07": [480, 720, 3, 3], "in-08": [480, 720, 3, 2], "tr-01": [800, 1200, 3, 3], "tr-02": [800, 1200, 3, 3], "tr-03": [800, 1200, 3, 3], "tr-04": [800, 1200, 3, 3], "tr-05": [800, 1200, 3, 3], "tr-06": [800, 1200, 3, 3], "tr-07": [800, 1200, 3, 3], "tr-08": [800, 1200, 3, 3], "tr-09": [800, 1200, 3, 3], "tr-10": [800, 1200, 3, 3], "tr-11": [800, 1200, 3, 3], "tr-12": [800, 1200, 3, 3], "tr-13": [800, 1200, 3, 3], "tr-14": [800, 1200, 3, 3], "tr-15": [800, 1200, 3, 3], "tr-16": [800, 1200, 3, 1], "za-01": [800, 1200, 3, 3], "za-02": [800, 1200, 3, 3], "za-03": [800, 1200, 3, 3], "za-04": [800, 1200, 3, 3], "za-05": [800, 1200, 3, 3], "za-06": [800, 1200, 3, 3], "za-07": [800, 1200, 3, 3]};
add("tr-crepemaxi", "women", "dresses", "Long-sleeve crepe maxi dress", "dress", [["Chocolate", "#5A3A2B"]], "W", 1164.36, 0.5, {"tags": ["wedding", "church"], "pop": 82, "brand": "Deafox", "img": ["sheet:tr-01:2", "sheet:tr-01:3"], "desc": "Knot front and double side slits. Smart enough for church and weddings."});
add("tr-buttonmidi", "women", "dresses", "Button-front stretch midi dress", "dress", [["Black", "#1E1E22"]], "W", 591.81, 0.4, {"tags": ["office"], "pop": 80, "brand": "Olalook", "img": ["sheet:tr-01:4", "sheet:tr-01:5"], "desc": "Stretchy, easy to move in and good for the office."});
add("tr-lacemidi", "women", "dresses", "Lace-trim midi occasion dress", "dress", [["Black", "#1E1E22"]], "W", 2819.99, 0.45, {"tags": ["wedding", "church"], "pop": 79, "brand": "Lafaba", "img": ["sheet:tr-01:6", "sheet:tr-01:7"], "desc": "Fine lace details on a fitted midi. An evening dress that is not over the top."});
add("tr-beltsuit", "women", "wsuits", "Double-breasted belted suit set", "suit", [["Black", "#1E1E22"]], "W", 969.46, 0.9, {"tags": ["office", "wedding"], "pop": 84, "brand": "verabelle", "img": ["sheet:tr-02:4", "sheet:tr-02:5"], "desc": "Padded shoulders and a belted waist."});
add("tr-lotusbra", "women", "lingerie", "Strapless support bra, unpadded", "tee", [["Black", "#1E1E22"]], "BRA", 749.66, 0.1, {"tags": [], "pop": 97, "brand": "Penti", "img": ["sheet:tr-03:1"], "desc": "Underwired and strapless, for off-shoulder dresses. One of the best-rated bras in Turkey."});
add("tr-bra3pack", "women", "lingerie", "Strapless support bras, 3-pack", "tee", [["Mixed colours", "#C9A79A"]], "BRA", 874.28, 0.25, {"tags": [], "pop": 89, "brand": "Cottonhill", "img": ["sheet:tr-03:2"], "desc": "Three everyday strapless bras."});
add("tr-lacebra2", "women", "lingerie", "Padded lace bras, 2-pack", "tee", [["Lilac and pink", "#C7A3C9"]], "BRA", 349.9, 0.2, {"tags": [], "pop": 86, "brand": "MAANGE", "img": ["sheet:tr-03:3"], "desc": "Light padding with lace detail."});
add("tr-strapless2", "women", "lingerie", "Ultra-light strapless bras, 2-pack", "tee", [["Black and nude", "#B88E77"]], "BRA", 869.9, 0.2, {"tags": [], "pop": 94, "brand": "Pierre Cardin", "img": ["sheet:tr-03:4"], "desc": "Seamless micro fabric that disappears under clothes."});
add("tr-ribbriefs5", "women", "lingerie", "Ribbed cotton briefs, 5-pack", "tee", [["Brown tones", "#9C7A63"]], "W", 396.4, 0.2, {"tags": [], "pop": 88, "brand": "missblue moon", "img": ["sheet:tr-03:5"], "desc": "Soft ribbed cotton, five to a pack."});
add("tr-hibriefs5", "women", "lingerie", "High-waist cotton briefs, 5-pack", "tee", [["Black", "#1E1E22"]], "W", 412.11, 0.25, {"tags": [], "pop": 96, "brand": "Nicoletta", "img": ["sheet:tr-03:6"], "desc": "Full coverage cotton with stretch. Generous sizing."});
add("tr-rosepj", "women", "nightwear", "Rose-print button pyjama set", "set", [["Rose print", "#C98C93"]], "W", 380.17, 0.4, {"tags": ["gift"], "pop": 92, "brand": "ELİTOL", "img": ["sheet:tr-03:7", "sheet:tr-03:8"], "desc": "Light knit with a button top."});
add("tr-dotpj", "women", "nightwear", "Polka-dot cotton pyjama set", "set", [["Blue", "#5E7FB1"]], "W", 999.0, 0.45, {"tags": ["gift"], "pop": 77, "brand": "Penti", "img": ["sheet:tr-04:0", "sheet:tr-04:1"], "desc": "Cotton shirt and trousers. A nice Christmas gift."});
add("tr-noniron", "men", "shirts", "Non-iron cotton slim fit shirt", "shirt", [["White", "#F2F2EE"]], "M", 899.0, 0.35, {"tags": ["office", "wedding"], "pop": 91, "brand": "Kiğılı", "img": ["sheet:tr-04:4", "sheet:tr-04:5"], "desc": "Comes out of the wash ready to wear."});
add("tr-oxfordkhaki", "men", "shirts", "Oxford button-down shirt", "shirt", [["Khaki", "#8A8763"]], "M", 759.99, 0.35, {"tags": ["office"], "pop": 92, "brand": "AC&Co / Altınyıldız Classics", "img": ["sheet:tr-04:6", "sheet:tr-04:7"], "desc": "Cotton oxford that keeps you cool."});
add("tr-damatsuit", "men", "suits", "Slim fit stretch suit", "suit", [["Black", "#1E1E22"]], "MS", 4289.35, 1.5, {"tags": ["wedding"], "pop": 90, "brand": "D'S Damat", "img": ["sheet:tr-04:8", "sheet:tr-05:0"], "desc": "Fully lined with a stretch weave. A wedding favourite."});
add("tr-boxers8", "men", "basics", "Cotton boxers, 8-pack", "tee", [["Mixed colours", "#5A6A7E"]], "M", 695.05, 0.5, {"tags": [], "pop": 97, "brand": "Tutku", "img": ["sheet:tr-05:3"], "desc": "Eight pairs with a soft towelling waistband."});
add("tr-boxers3", "men", "basics", "Premium cotton boxers, 3-pack", "tee", [["Grey and navy", "#55606E"]], "M", 419.99, 0.25, {"tags": ["gift"], "pop": 91, "brand": "AC&Co / Altınyıldız Classics", "img": ["sheet:tr-05:4"], "desc": "Soft stretch cotton in a gift box."});
add("tr-socks10", "men", "basics", "Black trainer socks, 10 pairs", "gift", [["Black", "#1E1E22"]], null, 159.9, 0.3, {"tags": [], "pop": 94, "brand": "UZARLAR ÇORAP", "img": ["sheet:tr-05:5"], "desc": "Ten pairs of ankle socks for every day."});
add("tr-xmassocks", "men", "basics", "Christmas socks, 10 pairs", "gift", [["Multicolour", "#B4272D"]], null, 690.0, 0.35, {"tags": ["gift"], "pop": 85, "brand": "KRC & GLOBAL TEKSTİL", "img": ["sheet:tr-05:6"], "desc": "Ten festive pairs. A stocking filler for the whole family."});
add("tr-stripetrack", "men", "tracksuits", "Embroidered stripe tracksuit", "track", [["Black", "#1E1E22"]], "M", 999.9, 0.9, {"tags": [], "pop": 85, "brand": "RDR-X", "img": ["sheet:tr-05:7", "sheet:tr-05:8"], "desc": "Regular fit with stripe detail on the sleeves and legs."});
add("tr-crewtrack", "men", "tracksuits", "Cotton crew-neck tracksuit", "track", [["Anthracite", "#3B3F45"]], "M", 744.99, 0.8, {"tags": [], "pop": 80, "brand": "Tudors", "img": ["sheet:tr-06:0", "sheet:tr-06:1"], "desc": "Soft cotton sweatshirt and joggers."});
add("tr-slimpolo", "men", "tees", "Slim fit cotton polo", "polo", [["Black", "#1E1E22"]], "M", 435.28, 0.25, {"tags": [], "pop": 97, "brand": "Tudors", "img": ["sheet:tr-06:2", "sheet:tr-06:3"], "desc": "A collar that stays flat."});
add("tr-greypolo", "men", "tees", "Non-curl collar polo", "polo", [["Grey", "#8E9399"]], "M", 289.99, 0.25, {"tags": [], "pop": 95, "brand": "AC&Co / Altınyıldız Classics", "img": ["sheet:tr-06:4"], "desc": "Cotton that keeps its shape after washing."});
add("tr-pleattrousers", "men", "trousers", "Pleated relaxed-fit trousers", "trousers", [["Black", "#1E1E22"]], "MJ", 1099.9, 0.6, {"tags": ["office"], "pop": 89, "brand": "HYMAN", "img": ["sheet:tr-06:5", "sheet:tr-06:6"], "desc": "Roomy, smart and on trend."});
add("tr-linenshirt", "men", "shirts", "Oversized linen-look summer shirt", "shirt", [["Dark navy", "#1F2A44"]], "M", 669.33, 0.3, {"tags": [], "pop": 86, "brand": "Hazhers", "img": ["sheet:tr-06:7", "sheet:tr-06:8"], "desc": "Light and airy for hot days."});
add("tr-schoolbag5", "kids", "school", "Five-compartment school backpack", "backpack", [["Black", "#1E1E22"]], null, 1175.99, 0.7, {"tags": ["school"], "pop": 92, "brand": "Çantaland", "img": ["sheet:tr-07:0"], "desc": "Room for books, lunch and a laptop. Comes with a keyring."});
add("tr-orthobag", "kids", "school", "Orthopaedic school backpack with laptop sleeve", "backpack", [["Black", "#1E1E22"]], null, 1349.0, 0.9, {"tags": ["school"], "pop": 89, "brand": "POLOGRAND London", "img": ["sheet:tr-07:1"], "desc": "Padded back support and adjustable straps, for primary to university."});
add("tr-ergobag", "kids", "school", "Ergonomic multi-pocket school bag", "backpack", [["Black", "#1E1E22"]], null, 662.37, 0.8, {"tags": ["school"], "pop": 85, "brand": "VIATOX", "img": ["sheet:tr-07:2"], "desc": "Breathable back panel and plenty of pockets."});
add("tr-boyspatent", "kids", "kshoes", "Boys’ classic patent shoes", "loafer", [["Black patent", "#151518"]], "KSH", 849.9, 0.6, {"tags": ["school", "wedding"], "pop": 78, "brand": "Bircan", "img": ["sheet:tr-07:3"], "desc": "For school, church and weddings."});
add("tr-lunchbag", "kids", "school", "Insulated lunch bag", "bag", [["Black", "#1E1E22"]], null, 249.0, 0.3, {"tags": ["school"], "pop": 89, "brand": "Cambridge Polo Club", "img": ["sheet:tr-07:4"], "desc": "Keeps lunch cool until break time."});
add("tr-thermalbag", "kids", "school", "Thermal food bag, 8 litres", "bag", [["Cat print", "#C9B7A1"]], null, 251.72, 0.35, {"tags": ["school"], "pop": 91, "brand": "DysCase", "img": ["sheet:tr-07:5"], "desc": "Hot or cold, for school lunches or baby food."});
add("tr-teddyromper", "kids", "baby", "Teddy-print cotton romper", "onesie", [["White", "#F2F2EE"]], "B", 199.99, 0.15, {"tags": ["gift"], "pop": 81, "brand": "hobbe baby", "img": ["sheet:tr-07:6"], "desc": "100% cotton, soft on new skin."});
add("tr-bodysuit5", "kids", "baby", "White cotton bodysuits, 5-pack", "onesie", [["Ecru", "#EDE6D6"]], "B", 519.9, 0.3, {"tags": ["gift"], "pop": 75, "brand": "bebeqon", "img": ["sheet:tr-07:7"], "desc": "Envelope neck and snap buttons. A baby shower staple."});
add("tr-denimdress", "kids", "girls", "Girls’ denim dress with collar", "dress", [["Denim blue", "#5C7EA8"]], "K", 607.67, 0.3, {"tags": [], "pop": 78, "brand": "Çipil", "img": ["sheet:tr-07:8"], "desc": "Soft denim with a contrast collar."});
add("tr-cherrytutu", "kids", "girls", "Cherry-print tutu dress", "dress", [["Red", "#B4272D"]], "K", 246.06, 0.25, {"tags": ["gift"], "pop": 82, "brand": "dg kids", "img": ["sheet:tr-08:0"], "desc": "Tulle skirt and cherry print. Ready for Christmas parties."});
add("tr-stripeset", "kids", "girls", "Striped top and shorts set", "set", [["Black stripe", "#2B2B2B"]], "K", 196.01, 0.2, {"tags": [], "pop": 86, "brand": "BAHNUR", "img": ["sheet:tr-08:2"], "desc": "Cool for summer, easy to wash."});
add("tr-kidsandalb", "kids", "kshoes", "Kids’ everyday sandals", "sneaker", [["White", "#F2F2EE"]], "KSH", 312.19, 0.4, {"tags": [], "pop": 84, "brand": "Ponchiq", "img": ["sheet:tr-08:3"], "desc": "Velcro straps and a soft sole."});
add("tr-girlsandal", "kids", "kshoes", "Girls’ velcro sandals", "sneaker", [["Blush", "#E3A9A6"]], "KSH", 512.98, 0.4, {"tags": [], "pop": 77, "brand": "Kiko Kids", "img": ["sheet:tr-08:4"], "desc": "Easy on, easy off."});
add("tr-beigesneaker", "shoes", "sneakers", "Lace-up women’s sneakers", "sneaker", [["Beige and brown", "#B49A7E"]], "SH", 842.28, 0.8, {"tags": [], "pop": 82, "brand": "Tonny Black", "img": ["sheet:tr-08:7", "sheet:tr-08:8"], "desc": "Relaxed fit with a rubber sole."});
add("tr-patentheels", "shoes", "heels", "Patent pumps", "heels", [["Black", "#1E1E22"]], "SH", 1890.0, 0.7, {"tags": ["wedding"], "pop": 85, "brand": "Pull & Bear", "img": ["sheet:tr-09:8", "sheet:tr-10:0"], "desc": "Glossy patent finish."});
add("tr-orthosandal", "shoes", "sandals", "Single-strap comfort sandals", "sneaker", [["Black", "#1E1E22"]], "SH", 399.9, 0.5, {"tags": [], "pop": 80, "brand": "Khayt", "img": ["sheet:tr-10:1", "sheet:tr-10:2"], "desc": "Anatomic footbed for long days."});
add("tr-gelsandal", "shoes", "sandals", "Leather sandals with gel heel", "sneaker", [["Black", "#1E1E22"]], "SH", 749.99, 0.6, {"tags": [], "pop": 79, "brand": "ISPARTALILAR", "img": ["sheet:tr-10:3", "sheet:tr-10:4"], "desc": "Real leather and a cushioned heel."});
add("tr-slides", "shoes", "sandals", "Lightweight washable slides", "sneaker", [["Black", "#1E1E22"]], "MSH", 141.33, 0.35, {"tags": [], "pop": 86, "brand": "Modafırsat", "img": ["sheet:tr-10:5"], "desc": "For the house, the bathroom or the pool."});
add("tr-bagset3", "shoes", "handbags", "Three-piece handbag set", "bag", [["Multicolour", "#8C6A55"]], null, 535.28, 0.9, {"tags": ["gift"], "pop": 82, "brand": "AZERÇANTA", "img": ["sheet:tr-10:6", "sheet:tr-10:7"], "desc": "Handbag, shoulder bag and purse in one set."});
add("tr-chainbag", "shoes", "handbags", "Glitter chain shoulder bag", "clutch", [["Glitter black", "#262626"]], null, 349.0, 0.4, {"tags": ["wedding"], "pop": 79, "brand": "SHAKA", "img": ["sheet:tr-10:8", "sheet:tr-11:0"], "desc": "Small, sparkly and right for evenings out."});
add("tr-sidetiedress", "modest", "abayas", "Side-tie crepe modest dress", "abaya", [["Olive", "#5E6B3C"]], "U", 1799.0, 0.7, {"tags": ["eid"], "pop": 79, "brand": "VeraTrend", "img": ["sheet:tr-11:1", "sheet:tr-11:2"], "desc": "Long and flowing with a tie at the side."});
add("tr-modestblack", "modest", "abayas", "Cotton-viscose modest dress", "abaya", [["Black", "#1E1E22"]], "U", 1378.33, 0.7, {"tags": ["eid"], "pop": 78, "brand": "MR MODAMİRA", "img": ["sheet:tr-11:3", "sheet:tr-11:4"], "desc": "Breathable fabric for every season."});
add("tr-pebblescarf", "modest", "hijabs", "Soft pebble-print scarf", "scarves", [["Black and mink", "#5B4E47"]], null, 297.0, 0.12, {"tags": ["gift"], "pop": 85, "brand": "JAWEL", "img": ["sheet:tr-11:5"], "desc": "Soft and easy to style."});
add("tr-cottonscarf", "modest", "hijabs", "Non-slip cotton scarf", "scarves", [["Olive", "#5E6B3C"]], null, 254.15, 0.12, {"tags": [], "pop": 79, "brand": "moiré", "img": ["sheet:tr-11:6"], "desc": "Cotton blend that stays in place."});
add("tr-bargello122", "beauty", "fragrance", "Oriental eau de parfum 122, 50 ml", "gift", [["Gold", "#C9A24B"]], null, 600.0, 0.3, {"tags": ["gift"], "pop": 97, "brand": "Bargello", "img": ["sheet:tr-11:7"], "desc": "Warm oriental scent."});
add("tr-avontrio", "beauty", "fragrance", "Wish of Love perfume trio, 3 × 50 ml", "gift", [["Pink", "#E3A9A6"]], null, 699.9, 0.45, {"tags": ["gift"], "pop": 97, "brand": "AVON", "img": ["sheet:tr-11:8"], "desc": "Three bottles in a set. A ready-made Christmas present."});
add("tr-narcotic", "beauty", "fragrance", "Bergamot eau de parfum for men, 100 ml", "gift", [["Blue", "#2F4B7C"]], null, 457.31, 0.4, {"tags": ["gift"], "pop": 95, "brand": "TDRS", "img": ["sheet:tr-12:0"], "desc": "Long-lasting and fresh."});
add("tr-kissme", "beauty", "fragrance", "Kiss Me eau de parfum for men, 50 ml", "gift", [["Black", "#1E1E22"]], null, 1550.0, 0.3, {"tags": ["gift"], "pop": 94, "brand": "Jeven Brus", "img": ["sheet:tr-12:1"], "desc": "A popular evening scent."});
add("tr-vitcserum", "beauty", "skincare", "Vitamin C brightening serum, 30 ml", "serum", [["Amber", "#D49A3A"]], null, 219.92, 0.1, {"tags": [], "pop": 96, "brand": "The Ceel", "img": ["sheet:tr-12:2"], "desc": "Helps even out dark spots."});
add("tr-spf50", "beauty", "skincare", "Moisturising sunscreen SPF 50, 50 ml", "serum", [["White", "#F2F2EE"]], null, 309.61, 0.1, {"tags": [], "pop": 96, "brand": "The Purest Solutions", "img": ["sheet:tr-12:3"], "desc": "High protection for strong sun, light enough for daily wear."});
add("tr-haircomplex", "beauty", "haircare", "Strengthening herbal hair complex", "haircare", [["Green", "#3F6B47"]], null, 569.0, 0.2, {"tags": [], "pop": 97, "brand": "HC Care", "img": ["sheet:tr-12:4"], "desc": "For breakage and slow growth."});
add("tr-rosemaryoil", "beauty", "haircare", "Rosemary and argan hair oil, 100 ml", "haircare", [["Amber", "#B0752C"]], null, 425.0, 0.15, {"tags": [], "pop": 91, "brand": "Arifoğlu", "img": ["sheet:tr-12:5"], "desc": "For growth and a healthy scalp."});
add("tr-yrshampoo", "beauty", "haircare", "Strengthening shampoo for hair fall, 300 ml", "haircare", [["Green", "#5F8A4E"]], null, 677.0, 0.35, {"tags": [], "pop": 93, "brand": "Yves Rocher", "img": ["sheet:tr-12:6"], "desc": "Sulphate-free and gentle."});
add("tr-tintspf", "beauty", "makeup", "Tinted moisturiser SPF 50", "serum", [["Medium", "#C99A78"]], null, 344.0, 0.1, {"tags": [], "pop": 97, "brand": "NOTE", "img": ["sheet:tr-12:7"], "desc": "Light coverage with sun protection."});
add("tr-eyelinertrio", "beauty", "makeup", "Gel eyeliner trio", "serum", [["Black", "#1E1E22"]], null, 840.61, 0.08, {"tags": ["gift"], "pop": 92, "brand": "Flormar", "img": ["sheet:tr-12:8"], "desc": "Smudge-proof gel liners in three shades."});
add("tr-baobablotion", "beauty", "bodycare", "Baobab oil body lotion, 350 ml", "jar", [["Cream", "#EADFC8"]], null, 128.0, 0.4, {"tags": [], "pop": 80, "brand": "Pierre Cardin", "img": ["sheet:tr-13:0"], "desc": "Rich and nourishing, with baobab oil."});
add("tr-vanillalotion", "beauty", "bodycare", "Exotic vanilla body lotion, 390 ml", "jar", [["Vanilla", "#E8D7B5"]], null, 584.92, 0.45, {"tags": ["gift"], "pop": 94, "brand": "Yves Rocher", "img": ["sheet:tr-13:1"], "desc": "Soft skin and a warm vanilla scent."});
add("tr-dkwatch", "acc", "watches", "Stainless steel watch with bracelet", "watch", [["Two-tone", "#B59A5A"]], null, 2266.22, 0.2, {"tags": ["gift"], "pop": 85, "brand": "Daniel Klein", "img": ["sheet:tr-13:3"], "desc": "Comes with a matching bracelet in a gift box."});
add("tr-casiolady", "acc", "watches", "Classic leather-strap watch for women", "watch", [["Brown", "#6B4A35"]], null, 1410.82, 0.1, {"tags": ["gift"], "pop": 88, "brand": "Casio", "img": ["sheet:tr-13:4"], "desc": "Small face and a slim leather strap."});
add("tr-squarewatch", "acc", "watches", "Square mesh-strap watch", "watch", [["Gold", "#C9A24B"]], null, 432.91, 0.1, {"tags": ["gift"], "pop": 87, "brand": "CLUPPOLOON", "img": ["sheet:tr-13:5"], "desc": "Minimal and light."});
add("tr-starnecklace", "acc", "jewellery", "Star pendant steel necklace", "necklace", [["Gold", "#C9A24B"]], null, 199.0, 0.05, {"tags": ["gift"], "pop": 89, "brand": "TREND COLLECTİON", "img": ["sheet:tr-13:6"], "desc": "Stainless steel, so it won’t tarnish."});
add("tr-coinwallet", "acc", "wallets", "Leather wallet with coin pocket", "gift", [["Black", "#1E1E22"]], null, 649.9, 0.15, {"tags": ["gift"], "pop": 95, "brand": "Garbalia", "img": ["sheet:tr-13:7"], "desc": "Genuine leather."});
add("tr-belt35", "acc", "wallets", "Leather belt, 3.5 cm", "gift", [["Black", "#1E1E22"]], null, 447.63, 0.2, {"tags": ["office"], "pop": 83, "brand": "Tudors", "img": ["sheet:tr-14:0"], "desc": "100% leather for suits and chinos."});
add("tr-pilotshades", "acc", "sunglasses", "Pilot sunglasses, UV400", "shades", [["Clear brown", "#8C6A4E"]], null, 511.2, 0.08, {"tags": [], "pop": 87, "brand": "REN EYEWEAR", "img": ["sheet:tr-14:1"], "desc": "Full UV protection."});
add("tr-ranforce", "home", "bedding", "Cotton duvet cover set, double", "bedding", [["Beige", "#D9CBB2"]], null, 1799.9, 1.8, {"tags": ["gift"], "pop": 80, "brand": "Puffy", "img": ["sheet:tr-14:2"], "desc": "Soft ranforce cotton."});
add("tr-heartduvet", "home", "bedding", "Ruffled heart-print duvet set, double", "bedding", [["Red hearts", "#B4272D"]], null, 899.11, 1.7, {"tags": ["gift"], "pop": 85, "brand": "Ricco Lifes", "img": ["sheet:tr-14:3"], "desc": "Cotton with a ruffle trim."});
add("tr-karacapike", "home", "bedding", "Cotton summer blanket set, double", "bedding", [["Red", "#B4272D"]], null, 999.98, 1.6, {"tags": ["gift"], "pop": 88, "brand": "Karaca Home", "img": ["sheet:tr-14:4"], "desc": "A light pike blanket for hot nights."});
add("tr-samirapike", "home", "bedding", "Three-piece summer blanket set, double", "bedding", [["Cream", "#EFE8DA"]], null, 911.78, 1.5, {"tags": ["gift"], "pop": 86, "brand": "Çeyiz Diyarı", "img": ["sheet:tr-14:5"], "desc": "Blanket and two pillowcases."});
add("tr-hammam4", "home", "bath", "Hammam towel set, 4 pieces", "towels", [["Plum and anthracite", "#5B3A4A"]], null, 690.0, 1.2, {"tags": ["gift"], "pop": 89, "brand": "Mürdüm Home", "img": ["sheet:tr-14:6"], "desc": "Thick Turkish cotton."});
add("tr-elysiatea", "home", "tea", "Tea glasses and saucers, 12 pieces", "teaglass", [["Clear", "#D7E3E8"]], null, 435.0, 1.6, {"tags": ["gift", "wedding"], "pop": 86, "brand": "Paşabahçe", "img": ["sheet:tr-14:8"], "desc": "Classic Turkish tea glasses."});
add("tr-demettea", "home", "tea", "Glass tea set for six", "teaglass", [["Clear", "#D7E3E8"]], null, 299.0, 1.4, {"tags": ["gift"], "pop": 84, "brand": "LAV", "img": ["sheet:tr-15:0"], "desc": "Six glasses and six saucers."});
add("tr-sakuracups", "home", "tea", "Coffee cup set for six", "cezve", [["Multicolour", "#C98C93"]], null, 1285.0, 1.2, {"tags": ["gift", "wedding"], "pop": 89, "brand": "ACAR", "img": ["sheet:tr-15:1"], "desc": "Porcelain cups with saucers."});
add("tr-prayermat", "home", "decor", "Non-slip prayer mat, 75 × 120 cm", "rug", [["Navy", "#22336B"]], null, 449.99, 0.6, {"tags": ["eid", "gift"], "pop": 84, "brand": "aymira home", "img": ["sheet:tr-15:2"], "desc": "Printed with a grip backing."});
add("tr-learnmat", "home", "decor", "Children’s learn-to-pray mat", "rug", [["Pink", "#E3A9A6"]], null, 750.0, 0.6, {"tags": ["eid", "gift"], "pop": 79, "brand": "dekorug", "img": ["sheet:tr-15:3"], "desc": "Shows each step of the prayer."});
add("tr-shapetights", "sports", "gym", "High-waist shaping leggings", "track", [["Black", "#1E1E22"]], "W", 432.99, 0.25, {"tags": [], "pop": 90, "brand": "BARUCCA", "img": ["sheet:tr-15:4"], "desc": "Smooths and supports. For the gym or every day."});
add("tr-summermaxi", "women", "dresses", "Adjustable-strap summer maxi dress", "dress", [["Blue", "#4F79B8"]], "W", 939.51, 0.35, {"tags": [], "pop": 84, "brand": "ORZUQLIFE", "img": ["sheet:tr-15:5", "sheet:tr-15:6"], "desc": "Light, floaty and made for the heat."});
add("tr-halterback", "women", "dresses", "Halter-neck open-back maxi dress", "dress", [["Black", "#1E1E22"]], "W", 853.02, 0.35, {"tags": [], "pop": 78, "brand": "MEGOMEL", "img": ["sheet:tr-15:7", "sheet:tr-15:8"], "desc": "Stretch fabric with a side slit."});
add("tr-rococo", "women", "dresses", "Rococo cotton dress", "dress", [["Cream", "#EFE3CC"]], "W", 2050.0, 0.5, {"tags": ["church"], "pop": 85, "brand": "SAGAZA", "img": ["sheet:tr-16:0", "sheet:tr-16:1"], "desc": "Soft cotton with romantic details."});
add("za-saltonfan", "tech", "power", "Rechargeable pedestal fan, 30 cm", "gift", [["Black", "#1E1E22"]], null, 2299.0, 4.5, {"tags": [], "pop": 80, "brand": "Salton", "img": ["sheet:za-01:2"], "desc": "Keeps going through power cuts. Rated 4.9 by its buyers."});
add("za-pb20k", "tech", "power", "Power bank 20,000 mAh with display", "gift", [["Black", "#1E1E22"]], null, 259.0, 0.45, {"tags": [], "pop": 85, "brand": "Redisson", "img": ["sheet:za-01:3"], "desc": "Charges a phone four or five times. Shows the charge left."});
add("za-xiaomipb", "tech", "power", "Power bank 20,000 mAh with built-in cable", "gift", [["Grey", "#6E737A"]], null, 449.0, 0.45, {"tags": [], "pop": 83, "brand": "Xiaomi", "img": ["sheet:za-01:4"], "desc": "No cable to lose. Rated 4.8."});
add("za-lantern", "tech", "solar", "Rechargeable LED camping lantern", "gift", [["White", "#F2F2EE"]], null, 173.0, 0.4, {"tags": [], "pop": 80, "brand": "Smiling Shark", "img": ["sheet:za-01:5"], "desc": "Bright, light and USB rechargeable."});
add("za-lantern2", "tech", "solar", "Ultra-bright rechargeable lantern, pack of 2", "gift", [["White", "#F2F2EE"]], null, 479.0, 1.2, {"tags": [], "pop": 82, "brand": "Magneto", "img": ["sheet:za-01:6"], "desc": "One for each room when the power goes."});
add("za-gizzuups", "tech", "power", "Mini UPS for your Wi-Fi router, 21,600 mAh", "gift", [["White", "#F2F2EE"]], null, 628.0, 0.6, {"tags": ["office"], "pop": 89, "brand": "Gizzu", "img": ["sheet:za-01:7"], "desc": "Keeps the internet on for hours during power cuts."});
add("za-andowlups", "tech", "power", "Mini UPS for routers, 12,000 mAh", "gift", [["Black", "#1E1E22"]], null, 378.0, 0.5, {"tags": ["office"], "pop": 80, "brand": "Andowl", "img": ["sheet:za-01:8"], "desc": "A smaller backup for your router or ONT."});
add("za-surgeplug", "tech", "power", "Surge protector plug adaptor", "gift", [["Red", "#B4272D"]], null, 130.0, 0.2, {"tags": [], "pop": 79, "brand": "", "img": ["sheet:za-02:0"], "desc": "Protects TVs and fridges when the power comes back with a spike."});
add("za-ellies8", "tech", "power", "Eight-way surge-protected multiplug", "gift", [["White", "#F2F2EE"]], null, 259.0, 0.6, {"tags": ["office"], "pop": 86, "brand": "Ellies", "img": ["sheet:za-02:1"], "desc": "Eight sockets, all protected."});
add("za-rechbulb3", "tech", "solar", "Rechargeable LED bulbs, 3-pack", "gift", [["White", "#F2F2EE"]], null, 149.0, 0.45, {"tags": [], "pop": 78, "brand": "Switched", "img": ["sheet:za-02:2"], "desc": "Screw-in bulbs that keep shining in a blackout."});
add("za-magbulb", "tech", "solar", "Rechargeable 7 W LED bulb", "gift", [["White", "#F2F2EE"]], null, 99.0, 0.15, {"tags": [], "pop": 79, "brand": "Magneto", "img": ["sheet:za-02:3"], "desc": "Bayonet fitting with a 2,000 mAh battery inside."});
add("za-panel100", "tech", "solar", "Solar panel, 100 W", "gift", [["Black", "#1E1E22"]], null, 1799.0, 8.0, {"tags": [], "pop": 76, "brand": "", "img": ["sheet:za-02:4"], "desc": "For bigger home solar setups. Comes by road."});
add("za-ceilinglight", "tech", "solar", "Solar ceiling light with remote", "gift", [["White", "#F2F2EE"]], null, 305.0, 1.3, {"tags": [], "pop": 81, "brand": "", "img": ["sheet:za-02:5"], "desc": "Panel outside, light inside, no wiring to the grid."});
add("za-torch20k", "tech", "solar", "Rechargeable high-power torch", "gift", [["Black", "#1E1E22"]], null, 139.0, 0.3, {"tags": ["gift"], "pop": 82, "brand": "", "img": ["sheet:za-02:6"], "desc": "Very bright, with a zoom head."});
add("za-sharktorch", "tech", "solar", "Rechargeable 7,000-lumen torch", "gift", [["Black", "#1E1E22"]], null, 260.0, 0.35, {"tags": [], "pop": 80, "brand": "Smiling Shark", "img": ["sheet:za-02:7"], "desc": "Tough aluminium body."});
add("za-megavibe", "tech", "audio", "Dual 4-inch Bluetooth party speaker", "gift", [["Black", "#1E1E22"]], null, 349.0, 1.5, {"tags": ["gift"], "pop": 85, "brand": "Amplify", "img": ["sheet:za-03:0"], "desc": "Built for parties. Rated 4.9."});
add("za-soundcore", "tech", "audio", "Smart-touch wireless earbuds", "gift", [["Black", "#1E1E22"]], null, 289.0, 0.1, {"tags": ["gift"], "pop": 90, "brand": "Soundcore", "img": ["sheet:za-03:2"], "desc": "Clear calls and long battery life."});
add("za-chroma", "acc", "watches", "Smartwatch with Bluetooth calling", "watch", [["Black", "#1E1E22"]], null, 349.0, 0.15, {"tags": ["gift"], "pop": 90, "brand": "Volkano", "img": ["sheet:za-03:3"], "desc": "Take calls from your wrist. Works with Android and iPhone."});
add("za-wallplug", "tech", "power", "67 W fast charger, 3 ports", "gift", [["Black", "#1E1E22"]], null, 399.0, 0.15, {"tags": [], "pop": 80, "brand": "Mix Box", "img": ["sheet:za-03:4"], "desc": "Charges a laptop and two phones at once."});
add("za-airfryer9", "home", "appliances", "Digital air fryer, 9 litres", "pot", [["Silver", "#A8ADB4"]], null, 999.0, 6.5, {"tags": ["gift"], "pop": 93, "brand": "Russell Hobbs", "img": ["sheet:za-03:5"], "desc": "Family size."});
add("za-hisensefryer", "home", "appliances", "Dual-heat air fryer, 10 litres, with window", "pot", [["Black", "#1E1E22"]], null, 1099.0, 7.0, {"tags": ["gift"], "pop": 89, "brand": "Hisense", "img": ["sheet:za-03:6"], "desc": "Watch it cook through the window. Rated 4.9."});
add("za-glasskettle", "home", "appliances", "Glass cordless kettle, 1.8 litres", "pot", [["Black", "#1E1E22"]], null, 199.0, 1.2, {"tags": [], "pop": 91, "brand": "Mellerware", "img": ["sheet:za-03:7"], "desc": "Fast boil and easy to clean."});
add("za-rhiron", "home", "appliances", "Steam iron", "gift", [["Blue", "#2F64C8"]], null, 399.0, 1.3, {"tags": ["office"], "pop": 89, "brand": "Russell Hobbs", "img": ["sheet:za-03:8"], "desc": "Smooth soleplate and strong steam."});
add("za-steamer", "home", "appliances", "Handheld garment steamer", "gift", [["White", "#F2F2EE"]], null, 235.0, 0.8, {"tags": [], "pop": 79, "brand": "", "img": ["sheet:za-04:0"], "desc": "Quick touch-ups without an ironing board."});
add("za-kenwoodblend", "home", "appliances", "Blender with mill, 500 W", "pot", [["White", "#F2F2EE"]], null, 499.0, 2.6, {"tags": [], "pop": 87, "brand": "Kenwood", "img": ["sheet:za-04:1"], "desc": "Smoothies, sauces and a mill for spices."});
add("za-potset14", "home", "kitchen", "Stainless steel pot set, 14 pieces", "pot", [["Silver", "#A8ADB4"]], null, 709.0, 7.5, {"tags": ["wedding", "gift"], "pop": 81, "brand": "", "img": ["sheet:za-04:2"], "desc": "Sizes from small to large, with lids."});
add("za-storage16", "home", "kitchen", "Food storage containers with lids, 16 pieces", "jar", [["Clear", "#D7E3E8"]], null, 349.0, 2.0, {"tags": [], "pop": 80, "brand": "Aus Pets", "img": ["sheet:za-04:3"], "desc": "Stackable and airtight."});
add("za-airtight7", "home", "kitchen", "Airtight pantry containers, 7 pieces", "jar", [["White", "#F2F2EE"]], null, 267.0, 2.4, {"tags": [], "pop": 84, "brand": "", "img": ["sheet:za-04:4"], "desc": "Keeps flour, sugar and rice dry and bug-free."});
add("za-dreyerduvet", "home", "bedding", "Egyptian cotton duvet cover set, 400 thread count", "bedding", [["White", "#F2F2EE"]], "BED", 675.0, 1.6, {"tags": ["gift"], "pop": 82, "brand": "Dreyer Linen", "img": ["sheet:za-04:5"], "desc": "Hotel-quality cotton."});
add("za-babynetb", "home", "nets", "Pop-up baby mosquito net tent", "gift", [["Blue", "#8FB8E0"]], null, 86.0, 0.4, {"tags": [], "pop": 77, "brand": "", "img": ["sheet:za-04:7"], "desc": "Folds flat, pops open in seconds."});
add("za-raidrefill", "home", "nets", "Liquid electric mosquito killer refills, 2-pack", "jar", [["Blue", "#2F64C8"]], null, 75.0, 0.2, {"tags": [], "pop": 87, "brand": "Raid", "img": ["sheet:za-04:8"], "desc": "All-night protection."});
add("za-repellent", "home", "nets", "Gentle insect repellent spray, 100 ml", "serum", [["White", "#F2F2EE"]], null, 89.0, 0.15, {"tags": [], "pop": 80, "brand": "Pure Beginnings", "img": ["sheet:za-05:0"], "desc": "Natural ingredients, kind to children’s skin."});
add("za-hankshoes", "kids", "school", "Lace-up school shoes, older boys", "loafer", [["Black", "#1E1E22"]], "KS", 479.0, 0.9, {"tags": ["school"], "pop": 81, "brand": "Toughees", "img": ["sheet:za-05:1"], "desc": "Built to survive the playground. Rated 4.9."});
add("za-schoolbagb", "kids", "school", "Waterproof multi-compartment school bag", "backpack", [["Navy", "#22336B"]], null, 169.0, 0.7, {"tags": ["school"], "pop": 85, "brand": "", "img": ["sheet:za-05:2"], "desc": "Light on the back with room for everything."});
add("za-fx82", "tech", "calc", "Scientific calculator, school edition", "gift", [["Black", "#1E1E22"]], null, 359.0, 0.15, {"tags": ["school"], "pop": 94, "brand": "Casio", "img": ["sheet:za-05:3"], "desc": "The exam calculator most schools ask for."});
add("za-bento", "kids", "school", "Kids’ bento lunch box", "jar", [["Blue", "#2F64C8"]], null, 375.0, 0.5, {"tags": ["school"], "pop": 79, "brand": "Bum Bum Baby", "img": ["sheet:za-05:5"], "desc": "Separate sections keep food apart."});
add("za-flask400", "kids", "school", "Insulated kids’ bottle with straw, 400 ml", "jar", [["Navy print", "#22336B"]], null, 288.0, 0.35, {"tags": ["school"], "pop": 79, "brand": "PEISKOS", "img": ["sheet:za-05:6"], "desc": "Keeps drinks cold for hours. Leak-proof."});
add("za-rccrawler", "kids", "toys", "Four-wheel-drive remote control car", "gift", [["Black", "#1E1E22"]], null, 379.0, 1.2, {"tags": ["gift"], "pop": 79, "brand": "", "img": ["sheet:za-05:7"], "desc": "Off-road tyres and two motors."});
add("za-blocks250", "kids", "toys", "Building blocks, 250+ pieces", "gift", [["Multicolour", "#D9A82A"]], null, 159.0, 1.0, {"tags": ["gift"], "pop": 79, "brand": "RGS Group", "img": ["sheet:za-05:8"], "desc": "Hours of building. Works with the big brands."});
add("za-talkcards", "kids", "toys", "Talking flash cards, 510 words", "gift", [["Blue", "#2F64C8"]], null, 168.0, 0.4, {"tags": ["gift", "school"], "pop": 78, "brand": "Redisson", "img": ["sheet:za-06:0"], "desc": "Learn words, animals and numbers out loud. Ages 3 to 8."});
add("za-countbox", "kids", "toys", "Wooden counting and maths box", "gift", [["Multicolour", "#D9A82A"]], null, 128.0, 0.8, {"tags": ["gift", "school"], "pop": 77, "brand": "", "img": ["sheet:za-06:1"], "desc": "Hands-on numbers for little learners."});
add("za-ballerina", "kids", "toys", "Ballerina doll", "gift", [["Pink", "#E3A9A6"]], null, 165.0, 0.3, {"tags": ["gift"], "pop": 77, "brand": "Barbie", "img": ["sheet:za-06:2"], "desc": "A favourite Christmas present."});
add("za-proteapuzzle", "kids", "toys", "Pink proteas jigsaw, 1,000 pieces", "gift", [["Pink", "#E3A9A6"]], null, 179.0, 0.6, {"tags": ["gift"], "pop": 79, "brand": "RGS Group", "img": ["sheet:za-06:3"], "desc": "A beautiful South African puzzle."});
add("za-twist20", "beauty", "hairext", "Natural twist braids, 20-inch, 2-pack", "haircare", [["Natural black", "#1B1B1B"]], null, 210.0, 0.25, {"tags": [], "pop": 78, "brand": "Darling", "img": ["sheet:za-06:4"], "desc": "Soft, light and easy to install."});
add("za-waterwig", "beauty", "hairext", "Glueless water-wave curly wig", "haircare", [["Natural black", "#1B1B1B"]], null, 169.0, 0.3, {"tags": [], "pop": 73, "brand": "Magic", "img": ["sheet:za-06:6"], "desc": "Beginner-friendly, no glue needed."});
add("za-cocoaglow", "beauty", "bodycare", "Cocoa glow body lotion, 400 ml", "jar", [["Cocoa", "#7A4B2E"]], null, 65.0, 0.45, {"tags": [], "pop": 83, "brand": "Vaseline", "img": ["sheet:za-06:7"], "desc": "Deep moisture for dry skin."});
add("za-niveanourish", "beauty", "bodycare", "Rich nourishing body lotion, 625 ml", "jar", [["Blue", "#1F3F8A"]], null, 90.0, 0.7, {"tags": [], "pop": 91, "brand": "NIVEA", "img": ["sheet:za-06:8"], "desc": "A big bottle that lasts."});
add("za-biooil", "beauty", "skincare", "Skincare oil for marks and stretch marks, 60 ml", "serum", [["Orange", "#E87A2F"]], null, 150.0, 0.12, {"tags": [], "pop": 81, "brand": "Bio-Oil", "img": ["sheet:za-07:0"], "desc": "The bottle people always ask relatives to bring."});
add("za-celltone", "beauty", "skincare", "Tissue oil, 60 ml", "serum", [["Gold", "#C9A24B"]], null, 69.0, 0.12, {"tags": [], "pop": 82, "brand": "Celltone", "img": ["sheet:za-07:1"], "desc": "Budget favourite for even skin tone."});
add("za-wahlmulti", "beauty", "grooming", "Multi-cut hair clipper kit", "gift", [["Black", "#1E1E22"]], null, 749.0, 0.9, {"tags": ["gift"], "pop": 88, "brand": "WAHL", "img": ["sheet:za-07:2"], "desc": "Full kit with guards."});
add("za-wahldryer", "beauty", "haircare", "Professional hair dryer, 2,000 W", "haircare", [["Black", "#1E1E22"]], null, 399.0, 0.8, {"tags": [], "pop": 91, "brand": "WAHL", "img": ["sheet:za-07:3"], "desc": "Salon power at home."});
add("za-philipsstraight", "beauty", "haircare", "Ceramic hair straightener with ions", "haircare", [["Black", "#1E1E22"]], null, 599.0, 0.4, {"tags": ["gift"], "pop": 86, "brand": "Philips", "img": ["sheet:za-07:4"], "desc": "Protects hair from heat damage."});
add("za-freshpak", "pantry_za", "drinks", "Rooibos tea, 160 bags", "jar", [["Red", "#B4272D"]], null, 149.0, 0.45, {"tags": ["gift"], "pop": 79, "brand": "Freshpak", "img": ["sheet:za-07:5"], "desc": "South Africa’s favourite caffeine-free tea."});
add("za-milo750", "pantry_za", "drinks", "Malt energy drink powder, 750 g", "jar", [["Green", "#1F7A3F"]], null, 119.0, 0.8, {"tags": [], "pop": 82, "brand": "Nestlé", "img": ["sheet:za-07:6"], "desc": "The breakfast drink kids love."});
add("za-safetyboots", "shoes", "boots", "Steel-toe Chelsea safety boots", "loafer", [["Black", "#1E1E22"]], "MSH", 499.0, 1.6, {"tags": ["office"], "pop": 83, "brand": "BSJEA", "img": ["sheet:za-07:7"], "desc": "For building sites, farms and workshops."});
add("za-dromex", "shoes", "boots", "Men’s safety boots", "loafer", [["Black", "#1E1E22"]], "MSH", 428.0, 1.6, {"tags": ["office"], "pop": 77, "brand": "Dromex", "img": ["sheet:za-07:8"], "desc": "Steel toe and slip-resistant sole."});
add("in-floralkurta", "ethnic", "kurtas", "Floral print straight kurta", "dress", [["Wine", "#6A2333"]], "W", 214.0, 0.3, {"tags": [], "pop": 84, "brand": "AVAASA MIX N' MATCH", "img": ["sheet:in-01:0", "sheet:in-01:1"], "desc": "Easy cotton kurta for every day."});
add("in-patialaset", "ethnic", "suits", "Floral kurta and patiala pants set", "set", [["Indigo", "#3E4A7A"]], "W", 392.0, 0.5, {"tags": ["festive"], "pop": 81, "brand": "AVAASA MIX N' MATCH", "img": ["sheet:in-01:2", "sheet:in-01:3"], "desc": "Matching kurta and gathered patiala pants."});
add("in-pocketkurta", "ethnic", "kurtas", "Floral kurta with pockets", "dress", [["Indigo", "#3E4A7A"]], "W", 214.0, 0.3, {"tags": [], "pop": 83, "brand": "SIYAHI", "img": ["sheet:in-01:4", "sheet:in-01:5"], "desc": "Pockets, at last. Light cotton."});
add("in-anarkalisetb", "ethnic", "suits", "Printed anarkali kurta set", "dress", [["Red", "#A82B2B"]], "W", 594.0, 0.6, {"tags": ["wedding", "festive"], "pop": 85, "brand": "BERRYLICIOUS", "img": ["sheet:in-01:6", "sheet:in-01:7"], "desc": "Flared anarkali with matching dupatta."});
add("in-anarkali", "ethnic", "kurtas", "Embroidered anarkali kurta", "dress", [["Mustard", "#C9A24B"]], "W", 535.0, 0.4, {"tags": ["festive"], "pop": 77, "brand": "AVAASA MIX N' MATCH", "img": ["sheet:in-01:8", "sheet:in-02:0"], "desc": "Fine embroidery at the yoke."});
add("in-chanderisaree", "ethnic", "sarees", "Floral chanderi cotton saree", "dress", [["Ivory", "#EFE8DA"]], null, 398.0, 0.6, {"tags": ["festive"], "pop": 73, "brand": "Ri-wah", "img": ["sheet:in-02:1", "sheet:in-02:2"], "desc": "Light chanderi with a soft floral print."});
add("in-kalamkari", "ethnic", "sarees", "Woven kalamkari-design saree", "dress", [["Rust", "#B4532A"]], null, 2000.0, 0.7, {"tags": ["wedding"], "pop": 73, "brand": "Saree mall", "img": ["sheet:in-02:3", "sheet:in-02:4"], "desc": "Rich traditional motifs."});
add("in-kanjivaram", "ethnic", "sarees", "Banarasi silk-blend kanjivaram saree", "dress", [["Gold", "#C9A24B"]], null, 777.0, 0.8, {"tags": ["wedding"], "pop": 72, "brand": "Anjaneya Sarees", "img": ["sheet:in-02:5", "sheet:in-02:6"], "desc": "Woven zari border for weddings."});
add("in-banarasi", "ethnic", "sarees", "Banarasi silk saree", "dress", [["Yellow", "#D9A82A"]], null, 445.0, 0.8, {"tags": ["wedding", "festive"], "pop": 70, "brand": "Ri-wah", "img": ["sheet:in-02:7", "sheet:in-02:8"], "desc": "A classic for ceremonies and Holi."});
add("in-sharara", "ethnic", "suits", "Embroidered kurta with sharara and dupatta", "set", [["Rust", "#B4532A"]], "W", 1120.0, 0.8, {"tags": ["eid", "wedding"], "pop": 70, "brand": "Nyrika", "img": ["sheet:in-03:0", "sheet:in-03:1"], "desc": "A three-piece for Eid and weddings."});
add("in-chiffondupatta", "ethnic", "dupattas", "Printed chiffon dupatta", "scarves", [["Multicolour", "#C98C93"]], null, 142.0, 0.15, {"tags": [], "pop": 80, "brand": "AVAASA MIX N' MATCH", "img": ["sheet:in-03:2"], "desc": "Light, floaty and goes with plain kurtas."});
add("in-palazzob", "women", "bottoms", "Ankle-length cotton palazzos", "trousers", [["Black", "#1E1E22"]], "W", 178.0, 0.3, {"tags": [], "pop": 83, "brand": "AVAASA MIX N' MATCH", "img": ["sheet:in-03:3"], "desc": "Cool and comfortable in the heat."});
add("in-shapewear", "ethnic", "sarees", "Saree shapewear petticoat", "skirt", [["Skin", "#D8B48E"]], "W", 295.0, 0.2, {"tags": [], "pop": 77, "brand": "LYRA", "img": ["sheet:in-03:4"], "desc": "Smooth under any saree."});
add("in-ombreset", "ethnic", "menethnic", "Men’s ombre kurta pyjama set", "shirt", [["Yellow ombre", "#E0B84B"]], "M", 586.0, 0.6, {"tags": ["festive"], "pop": 74, "brand": "JOMPERS", "img": ["sheet:in-03:5", "sheet:in-03:6"], "desc": "Bright and festive, perfect for Holi and haldi."});
add("in-nehrujacketb", "ethnic", "menethnic", "Slim fit Nehru jacket", "jacket", [["Charcoal", "#3B3F45"]], "M", 1913.0, 0.6, {"tags": ["wedding"], "pop": 78, "brand": "JOHN PLAYERS", "img": ["sheet:in-03:7", "sheet:in-03:8"], "desc": "Over a kurta or a shirt. Rated 4.4."});
add("in-nehru2", "ethnic", "menethnic", "Nehru jacket with welt pockets", "jacket", [["Brown", "#5A3A2B"]], "M", 1099.0, 0.6, {"tags": ["wedding"], "pop": 72, "brand": "DEIFIC", "img": ["sheet:in-04:0", "sheet:in-04:1"], "desc": "Smart and simple."});
add("in-floralmenkurta", "ethnic", "menethnic", "Men’s floral print straight kurta", "shirt", [["Beige", "#D9CBB2"]], "M", 470.0, 0.35, {"tags": ["festive"], "pop": 77, "brand": "CELLUX", "img": ["sheet:in-04:2", "sheet:in-04:3"], "desc": "Cotton kurta for celebrations."});
add("in-pathani", "ethnic", "menethnic", "Cotton pathani kurta and pyjama set", "shirt", [["Brown", "#5A3A2B"]], "M", 918.0, 0.7, {"tags": ["eid"], "pop": 77, "brand": "SOJANYA", "img": ["sheet:in-04:4", "sheet:in-04:5"], "desc": "A clean classic for Eid and Friday prayers."});
add("in-boysdhoti", "ethnic", "kidsethnic", "Boys’ embroidered kurta and dhoti set", "set", [["Ivory", "#EFE8DA"]], "K", 749.0, 0.35, {"tags": ["festive", "wedding"], "pop": 77, "brand": "Pspeaches", "img": ["sheet:in-04:6"], "desc": "Festive set for little boys."});
add("in-boyskurta", "ethnic", "kidsethnic", "Boys’ embellished kurta and pyjama set", "set", [["Lime", "#9BBF3A"]], "K", 730.0, 0.35, {"tags": ["festive", "eid"], "pop": 77, "brand": "Pspeaches", "img": ["sheet:in-04:7"], "desc": "For Eid, weddings and parties."});
add("in-girlslehenga", "ethnic", "kidsethnic", "Girls’ floral lehenga choli with dupatta", "dress", [["Pink floral", "#E3A9A6"]], "K", 483.0, 0.4, {"tags": ["festive", "wedding"], "pop": 79, "brand": "NAUTI NATI", "img": ["sheet:in-04:8"], "desc": "Twirly skirt and matching top."});
add("in-girlslehenga2", "ethnic", "kidsethnic", "Girls’ lehenga choli with dupatta", "dress", [["Yellow", "#E0C14B"]], "K", 544.0, 0.4, {"tags": ["festive", "eid"], "pop": 75, "brand": "Pspeaches", "img": ["sheet:in-05:0"], "desc": "Bright and festive."});
add("in-partygown", "kids", "girls", "Girls’ embellished party gown", "dress", [["Mint", "#9CCFB7"]], "K", 630.0, 0.4, {"tags": ["gift", "wedding"], "pop": 72, "brand": "TOY BALLOON KIDS", "img": ["sheet:in-05:1"], "desc": "Tulle gown for parties and weddings."});
add("in-flaredress", "kids", "girls", "Girls’ fit and flare dress", "dress", [["Black", "#1E1E22"]], "K", 240.0, 0.25, {"tags": ["gift"], "pop": 71, "brand": "AARIKA GIRLS ETHNIC", "img": ["sheet:in-05:2"], "desc": "Smart little party dress."});
add("in-juttis", "ethnic", "juttis", "Women’s round-toe juttis", "loafer", [["Brown", "#8C6A4E"]], "SH", 400.0, 0.4, {"tags": ["festive"], "pop": 76, "brand": "Shoetopia", "img": ["sheet:in-05:3"], "desc": "Soft leather-look juttis that go with kurtas and jeans."});
add("in-embjuttis", "ethnic", "juttis", "Women’s embellished juttis", "loafer", [["Gold", "#C9A24B"]], "SH", 439.0, 0.4, {"tags": ["wedding"], "pop": 72, "brand": "JM LOOKS", "img": ["sheet:in-05:4"], "desc": "Sparkle for weddings."});
add("in-mochisandal", "shoes", "sandals", "Men’s braided toe-ring sandals", "sneaker", [["Brown", "#5A3A2B"]], "MSH", 1143.0, 0.6, {"tags": [], "pop": 74, "brand": "Mochi", "img": ["sheet:in-05:5"], "desc": "Kolhapuri-style, with a modern sole."});
add("in-pumasandal", "shoes", "sandals", "Men’s sport sandals", "sneaker", [["Black", "#1E1E22"]], "MSH", 1349.0, 0.6, {"tags": [], "pop": 83, "brand": "Puma", "img": ["sheet:in-05:6"], "desc": "Cushioned and quick-drying."});
add("in-batasandalb", "shoes", "sandals", "Men’s open-toe slip-on sandals", "sneaker", [["Brown", "#5A3A2B"]], "MSH", 800.0, 0.6, {"tags": [], "pop": 80, "brand": "Bata", "img": ["sheet:in-05:7"], "desc": "Comfortable everyday sandals from a trusted brand."});
add("in-buckleflats", "shoes", "flats", "Women’s dual-strap flat sandals", "sneaker", [["Pink", "#E3A9A6"]], "SH", 243.0, 0.4, {"tags": [], "pop": 85, "brand": "MAX", "img": ["sheet:in-05:8"], "desc": "Light and comfy."});
add("in-oxidised3", "ethnic", "ejewel", "Oxidised drop earrings, 3 pairs", "necklace", [["Silver", "#A8ADB4"]], null, 446.0, 0.05, {"tags": ["gift"], "pop": 78, "brand": "Oomph", "img": ["sheet:in-06:0"], "desc": "Three pairs to wear with kurtas and sarees."});
add("in-pearldrop", "ethnic", "ejewel", "Oxidised pearl-beaded drop earrings", "necklace", [["Silver", "#A8ADB4"]], null, 487.0, 0.05, {"tags": ["gift"], "pop": 74, "brand": "Oomph", "img": ["sheet:in-06:1"], "desc": "Silver-plated with pearl beads."});
add("in-bangles2", "ethnic", "ejewel", "Gold-plated bangles, set of 2", "necklace", [["Gold", "#C9A24B"]], null, 218.0, 0.08, {"tags": ["gift", "wedding"], "pop": 76, "brand": "Rubans", "img": ["sheet:in-06:2"], "desc": "Slip-on bangles with stone detail."});
add("in-jhumka", "ethnic", "ejewel", "Gold-plated zirconia jhumka earrings", "necklace", [["Gold", "#C9A24B"]], null, 623.0, 0.05, {"tags": ["wedding", "gift"], "pop": 70, "brand": "Rubans", "img": ["sheet:in-06:3"], "desc": "Classic bell-shaped jhumkas."});
add("in-mangalsutra", "ethnic", "ejewel", "Stone-studded mangalsutra", "necklace", [["Gold and black", "#2B2B2B"]], null, 279.0, 0.05, {"tags": ["wedding"], "pop": 73, "brand": "Zeraki Jewels", "img": ["sheet:in-06:4"], "desc": "Delicate black-bead mangalsutra."});
add("in-bedsheetb", "home", "bedding", "Cotton-blend double bedsheet with 2 pillow covers", "bedding", [["Grey print", "#8E9399"]], null, 300.0, 0.8, {"tags": [], "pop": 76, "brand": "KLOTTHE", "img": ["sheet:in-06:5"], "desc": "Bright prints, easy care."});
add("in-leafbedsheet", "home", "bedding", "Leaf print cotton double bedsheet set", "bedding", [["Blue", "#5E7FB1"]], null, 333.0, 0.8, {"tags": [], "pop": 74, "brand": "KLOTTHE", "img": ["sheet:in-06:6"], "desc": "210 thread count with two pillow covers."});
add("in-floralpj", "women", "nightwear", "Floral top and pyjama set", "set", [["Blue floral", "#5E7FB1"]], "W", 459.0, 0.35, {"tags": ["gift"], "pop": 87, "brand": "ICHAA", "img": ["sheet:in-06:7"], "desc": "Soft cotton."});
add("in-stripepj", "women", "nightwear", "Striped pyjama set", "set", [["Navy", "#22336B"]], "W", 367.0, 0.35, {"tags": ["gift"], "pop": 83, "brand": "MAX", "img": ["sheet:in-06:8"], "desc": "Relaxed and breathable."});
add("in-mencotton", "men", "shirts", "Men’s patterned cotton shirt", "shirt", [["White", "#F2F2EE"]], "M", 175.0, 0.25, {"tags": [], "pop": 76, "brand": "YOUSTA", "img": ["sheet:in-07:0"], "desc": "A crisp cotton shirt at a small price."});
add("in-tees5", "kids", "boys", "Boys’ graphic T-shirts, 5-pack", "tee", [["Multicolour", "#3E7BC4"]], "K", 450.0, 0.5, {"tags": ["school"], "pop": 85, "brand": "Trampoline", "img": ["sheet:in-07:1"], "desc": "Five tees for the week."});
add("in-vest3", "men", "basics", "Combed cotton vests, 3-pack", "tee", [["White", "#F2F2EE"]], "M", 826.0, 0.3, {"tags": [], "pop": 79, "brand": "Jockey", "img": ["sheet:in-07:2"], "desc": "Stays fresh in the heat."});
add("in-babyset", "kids", "baby", "Baby cotton cartoon set", "onesie", [["Multicolour", "#8FB8E0"]], "B", 207.0, 0.15, {"tags": ["gift"], "pop": 80, "brand": "BUMZEE", "img": ["sheet:in-07:3"], "desc": "Soft cotton top and pants."});
add("in-salicylic", "beauty", "skincare", "2% salicylic acid face wash", "serum", [["White", "#F2F2EE"]], null, 188.0, 0.15, {"tags": [], "pop": 86, "brand": "Minimalist", "img": ["sheet:in-07:4"], "desc": "For oily and acne-prone skin."});
add("in-ricewash", "beauty", "skincare", "Rice water brightening cleanser", "serum", [["Pink", "#E3A9A6"]], null, 620.0, 0.2, {"tags": [], "pop": 85, "brand": "The Face Shop", "img": ["sheet:in-07:5"], "desc": "Gentle foaming wash for glowing skin."});
add("in-redensyl", "beauty", "haircare", "Hair growth serum with Redensyl", "serum", [["White", "#F2F2EE"]], null, 477.0, 0.1, {"tags": [], "pop": 87, "brand": "WishCare", "img": ["sheet:in-07:6"], "desc": "Clinically tested for hair growth."});
add("in-coconutoil", "beauty", "haircare", "Cold-pressed virgin coconut oil", "jar", [["Clear", "#D7E3E8"]], null, 195.0, 0.3, {"tags": [], "pop": 86, "brand": "MAX CARE", "img": ["sheet:in-07:7"], "desc": "For hair, skin and cooking."});
add("in-lakmeliner", "beauty", "makeup", "Smudge-proof liquid eyeliner", "serum", [["Black", "#1E1E22"]], null, 90.0, 0.03, {"tags": [], "pop": 89, "brand": "LAKME", "img": ["sheet:in-07:8"], "desc": "Waterproof, lasts all day."});
add("in-colossal", "beauty", "makeup", "Colossal kajal", "serum", [["Black", "#1E1E22"]], null, 187.0, 0.03, {"tags": [], "pop": 86, "brand": "Maybelline New York", "img": ["sheet:in-08:0"], "desc": "India’s best-loved kajal."});
add("in-wildstone", "beauty", "fragrance", "Edge eau de parfum for men", "gift", [["Blue", "#2F4B7C"]], null, 256.0, 0.25, {"tags": ["gift"], "pop": 86, "brand": "WILD STONE", "img": ["sheet:in-08:1"], "desc": "Long-lasting at a small price."});
add("in-godfather", "beauty", "fragrance", "Godfather eau de parfum", "gift", [["Red", "#B4272D"]], null, 393.0, 0.25, {"tags": ["gift"], "pop": 82, "brand": "Beardo", "img": ["sheet:in-08:2"], "desc": "Bold and warm."});
add("in-minimalistspf", "beauty", "skincare", "SPF 50 sunscreen, no white cast", "serum", [["White", "#F2F2EE"]], null, 251.0, 0.08, {"tags": [], "pop": 85, "brand": "Minimalist", "img": ["sheet:in-08:3"], "desc": "Made for darker skin tones too."});
add("in-deconstruct", "beauty", "skincare", "Gel sunscreen SPF 50", "serum", [["Yellow", "#E0C14B"]], null, 251.0, 0.08, {"tags": [], "pop": 86, "brand": "Deconstruct", "img": ["sheet:in-08:4"], "desc": "Light and non-greasy."});
add("in-mattelip", "beauty", "makeup", "Creamy matte lipstick, burgundy blush", "serum", [["Burgundy", "#6A2333"]], null, 197.0, 0.03, {"tags": ["gift"], "pop": 83, "brand": "Maybelline New York", "img": ["sheet:in-08:5"], "desc": "Rich colour that stays."});
const BASE0 = Object.fromEntries(P.map(p => [p.id, p.base]));
function applyFlags() {
  P.forEach(p => { p.oos = false; if (BASE0[p.id] != null) p.base = BASE0[p.id]; });
  for (const f of S.flags) {
    const p = byId(f.id); if (!p) continue;
    if (f.type === 'oos' && f.state !== 'restocked') p.oos = true;
    if ((f.type === 'up' || f.type === 'down') && (f.state === 'auto' || f.state === 'approved')) p.base = f.to;
    if (f.state === 'paused') p.oos = true;
  }
}
applyFlags();

/* ---------- pricing (internal: never shown to shoppers) ---------- */
const CUR = {
  MWK: { sym: 'MK ', rate: () => S.set.mwkUsd, dec: 0, step: 100, name: 'Kwacha' },
  USD: { sym: '$', rate: () => 1, dec: 2, step: 0.01, name: 'US dollars' },
  GBP: { sym: '£', rate: () => S.set.gbpUsd, dec: 2, step: 0.01, name: 'Pounds' },
  EUR: { sym: '€', rate: () => S.set.eurUsd, dec: 2, step: 0.01, name: 'Euros' },
  ZAR: { sym: 'R ', rate: () => (1 / S.set.zarSrc) * (1 + S.set.lpZa / 100), dec: 0, step: 1, name: 'Rand' },
  INR: { sym: '₹', rate: () => (1 / S.set.inrUsd) * (1 + S.set.lpIn / 100), dec: 0, step: 1, name: 'Rupees' },
  TRY: { sym: '₺', rate: () => S.set.usdTry, dec: 0, step: 1, name: 'Lira' }
};
const curKey = (dir = S.dir) => dir === 'tr' ? S.region : 'TOH';
const hubCurs = () => REG[S.region].cur.concat(S.region === 'MW' && HUBS[S.hub].lp ? [HUBS[S.hub].cur] : []);
const curNow = (dir = S.dir) => { const c = S.cur[curKey(dir)]; if (dir === 'tr') { const l = hubCurs(); return l.includes(c) ? c : l[0]; } return CUR[c] ? c : 'USD'; };
const rnd = (v, c) => { const st = CUR[c].step; return Math.round(Math.ceil(v / st - 1e-9) * st * 100) / 100; };
const cv = (usd, c) => rnd(usd * CUR[c].rate(), c);
const fmt = (v, c) => CUR[c].sym + Number(v).toLocaleString('en-GB', { minimumFractionDigits: CUR[c].dec, maximumFractionDigits: CUR[c].dec });
const usdFmt = v => '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function unit(p) {
  const s = S.set;
  if (p.sellerMwk) { const price = p.sellerMwk / s.mwkUsd; return { src: price * .9, fr: 0, cost: price * .9, mk: 0, price, deal: price, floor: price * .9 }; }
  const h = HUBS[hubOf(p)];
  const src = p.dir === 'tr' ? p.base * s[h.rate] : p.base / s.mwkUsd;
  const fr = p.kg * (p.dir === 'tr' ? s[h.fr] : s.frMw);
  const cost = src + fr, mk = p.dir === 'tr' ? s[h.mk] : s.mkMw, price = cost * (1 + mk / 100), floor = cost * 1.05;
  const deal = p.deal ? Math.max(price * (1 - p.deal / 100), floor) : price;
  return { src, fr, cost, mk, price, deal, floor };
}
const tierPct = q => { const s = S.set; return q >= s.t2q ? s.t2p : q >= s.t1q ? s.t1p : 0; };
function lineAmt(p, qty, c) {
  const u = unit(p), pct = tierPct(qty), each = cv(u.deal, c);
  const raw = Math.max(each * qty * (1 - pct / 100), cv(u.floor, c) * qty);
  return { amt: rnd(raw, c), full: cv(u.price, c) * qty, pct, usd: Math.max(u.deal * qty * (1 - pct / 100), u.floor * qty) };
}
function cartTotals(dir, c, opts = {}) {
  let sub = 0, full = 0, usd = 0, cost = 0, kg = 0, n = 0;
  for (const it of S.cart[dir]) { const p = byId(it.id); if (!p) continue; const l = lineAmt(p, it.qty, c); sub += l.amt; full += l.full; n += it.qty; kg += p.kg * it.qty; cost += unit(p).cost * it.qty; usd += l.usd; }
  sub = rnd(sub, c);
  const freeAt = dir === 'tr' ? (S.set.mwDoorFree ?? 65) : 60, fee = dir === 'tr' ? (S.set.mwDoor ?? 1.6) : 6;
  let del = 0; if ((dir === 'mw' || opts.door) && usd < freeAt && n && !(dir === 'tr' && S.perkDoor)) del = cv(fee, c);
  return { sub, save: Math.max(0, rnd(full - sub, c)), del, total: rnd(sub + del, c), usd, cost, kg, n, freeAt: cv(freeAt, c), toFree: Math.max(0, rnd(cv(freeAt, c) - sub, c)), fee: cv(fee, c) };
}

/* ---------- delivery dates: weekly flight, order by Tuesday 18:00, departs Friday ---------- */
function flight(hub = S.hub) {
  const k = HUBS[hub] ? hub : 'TR', h = HUBS[k], now = new Date(), d = new Date(now); d.setHours(18, 0, 0, 0);
  d.setDate(d.getDate() + ((h.cut - d.getDay() + 7) % 7)); if (d <= now) d.setDate(d.getDate() + 7);
  const dep = new Date(d); dep.setDate(dep.getDate() + h.lag);
  const a = new Date(dep), b = new Date(dep); a.setDate(a.getDate() + h.arr[0]); b.setDate(b.getDate() + h.arr[1]);
  return { cutoff: d, dep, from: a, to: b, hub: k, mode: h.mode };
}
/* last order moment for something to arrive before a date */
function orderBy(hub, date) { const h = HUBS[hub], d = new Date(date); d.setDate(d.getDate() - h.arr[1] - h.lag - 1); d.setHours(18, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() - h.cut + 7) % 7)); return d; }
const tripW = (hub = S.hub) => HUBS[hub].mode === 'truck' ? 'truck' : 'flight';
const hubCats = () => { const L = live('tr'); return CAT.filter(c => L.some(p => p.cat === c.id)); };
const ordHub = o => [...new Set((o.items || []).map(i => HUBS[hubOf(byId(i[0]))].name))].join(' + ') || 'Turkey';
const dfmt = (d, o = { day: 'numeric', month: 'short' }) => d.toLocaleDateString('en-GB', o);
const wday = d => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
function range(a, b) { return a.getMonth() === b.getMonth() ? `${a.getDate()}–${dfmt(b)}` : `${dfmt(a)} – ${dfmt(b)}`; }
function countdown(to) { let s = Math.max(0, Math.floor((to - new Date()) / 1000)); const dd = Math.floor(s / 86400); s %= 86400; const h = Math.floor(s / 3600); s %= 3600; const m = Math.floor(s / 60); s %= 60; return `${dd ? dd + 'd ' : ''}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; }
const TR_ST = ['Paid', 'Reserved for you', 'Checked and photographed', 'On the way', 'Ready to collect', 'Collected'];
const MW_ST = ['Reserved in batch', 'Packed in Lilongwe', 'Export cleared', 'On the way', 'Out for delivery', 'Delivered'];


let PZ = mem.get('pz', { cat: {}, sub: {}, seller: {}, recent: [], searches: [] });
PZ.views = PZ.views || {}; PZ.adds = PZ.adds || {}; PZ.zero = PZ.zero || [];
function track(type, x) {
  if (!S.p13nOn || !x || x.custom) return;
  const w = { view: 3, add: 6, save: 5, try: 5, cat: 2 }[type] || 1;
  const bump = (o, k, v) => { if (k) o[k] = (o[k] || 0) + v; };
  if (x.id) {
    bump(PZ.cat, x.cat, w); bump(PZ.sub, x.cat + '/' + x.sub, w * 1.4); bump(PZ.seller, x.seller, w * .5);
    if (type === 'view') PZ.recent = [x.id, ...PZ.recent.filter(i => i !== x.id)].slice(0, 16);
    if (type === 'view') PZ.views[x.id] = (PZ.views[x.id] || 0) + 1;
    if (type === 'add') PZ.adds[x.id] = (PZ.adds[x.id] || 0) + 1;
  } else if (type === 'cat') bump(PZ.cat, x, w);
  else if (type === 'search') {
    PZ.searches = [x, ...PZ.searches.filter(q => q.toLowerCase() !== x.toLowerCase())].slice(0, 6);
    P.filter(p => matches(p, x)).slice(0, 6).forEach(p => { bump(PZ.cat, p.cat, 1); bump(PZ.sub, p.cat + '/' + p.sub, 1); });
  }
  mem.set('pz', PZ);
}
const hasSignal = () => S.p13nOn && Object.values(PZ.cat).some(v => v >= 3);
function score(p) {
  if (!S.p13nOn) return p.pop;
  const seen = PZ.recent.indexOf(p.id);
  return (PZ.cat[p.cat] || 0) + (PZ.sub[p.cat + '/' + p.sub] || 0) * 1.2 + (PZ.seller[p.seller] || 0) * .4 + p.pop * .08 + (p.deal ? 2 : 0) + (p.isNew ? 1.2 : 0) - (seen > -1 && seen < 3 ? 6 : 0);
}
const topKeys = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(e => e[0]);
const live = (dir = S.dir) => P.filter(p => p.dir === dir && !p.oos && !p.custom && (dir === 'mw' ? regOK(p) : (hubOf(p) === S.hub && regOK(p))));
const byScore = l => [...l].sort((a, b) => score(b) - score(a));
function matches(p, q) {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean); if (!words.length) return true;
  const c = catOf(p.cat); const hay = [p.name, c ? c.name : '', subName(p.cat, p.sub), p.tags.join(' '), p.colors.map(x => x[0]).join(' '), (SELLERS[p.seller] || {}).name, p.brand || '', p.desc].join(' ').toLowerCase();
  return words.every(w => hay.includes(w.replace(/s$/, '')));
}

/* ---------- cards ---------- */
function badges(p) {
  if (p.dir === 'mw') return '<div class="badges"><span class="bdg soon">Coming soon</span></div>';
  const b = [];
  if (p.deal) b.push(`<span class="bdg deal">−${p.deal}%</span>`);
  if (p.isNew) b.push('<span class="bdg new">New</span>');
  if (!p.deal && !p.isNew && p.pop >= 86) b.push('<span class="bdg best">Bestseller</span>');
  if (p.stock === 'low') b.push('<span class="bdg low">Low stock</span>');
  if (p.ships && p.ships.length === 1) b.push('<span class="bdg za">South Africa only</span>');
  return `<div class="badges">${b.join('')}</div>`;
}
function soldBy(p) { const s = SELLERS[p.seller] || SELLERS.ny; return s.official ? `${I('shield')}Nyasa202` : `${I('store')}${esc(s.name)}`; }
function etaLine(p) { if (p.dir === 'tr') { const f = flight(hubOf(p)); return `${hubOf(p) !== S.hub ? flag(hubOf(p)) + ' From ' + HUBS[hubOf(p)].name + ' · arrives' : I('truck') + 'Arrives'} ${range(f.from, f.to)}`; } return `${I('clock')}Coming soon`; }
function card(p, mode) {
  const c = curNow(p.dir), u = unit(p), co = p.colors[0][1], wish = S.wish.includes(p.id);
  const soon = p.dir === 'mw', now = cv(soon ? u.price : u.deal, c), was = p.deal && !soon ? cv(u.price, c) : 0;
  const tiers = S.acct === 'business' && p.dir === 'tr' ? `<div class="tiers num">${S.set.t1q}+ ${fmt(rnd(now * (1 - S.set.t1p / 100), c), c)} · ${S.set.t2q}+ ${fmt(rnd(now * (1 - S.set.t2p / 100), c), c)}</div>` : '';
  const stock = mode === 'deal' && p.left ? `<div class="bar gold"><i style="width:${clamp(p.left / 45 * 100, 12, 100)}%"></i></div><div class="stock-l">${p.left} left at this price</div>` : '';
  const dts = p.colors.length > 1 ? `<div class="dots">${p.colors.map((x, i) => `<button data-a="cdot" data-id="${p.id}" data-v="${i}" class="${i ? '' : 'on'}" style="background:${x[1]}" aria-label="${esc(x[0])}"></button>`).join('')}</div>` : '';
  return `<article class="card" data-a="open" data-id="${p.id}" tabindex="0" aria-label="${esc(p.name)}">
    <div class="art" style="--pc:${co}">${thumb(p, co)}${badges(p)}<button class="heart ${wish ? 'on' : ''}" data-a="wish" data-id="${p.id}" aria-label="${wish ? 'Remove from saved' : 'Save'}" aria-pressed="${wish}">${I('heart')}</button></div>
    <div class="cb"><div class="sold">${p.brand ? `<b class="brand">${esc(p.brand)}</b>` : soldBy(p)}</div><div class="nm">${esc(p.name)}</div>${dts}<div class="meta">${etaLine(p)}</div>${tiers}${stock}
      <div class="row"><div>${soon ? '<small class="expl">Expected price</small>' : ''}<div class="price">${fmt(now, c)}</div>${was ? `<div class="was">${fmt(was, c)}</div>` : ''}</div>
      ${soon ? `<button class="add bell" data-a="notify" data-id="${p.id}" aria-pressed="${S.notify.includes(p.id)}" aria-label="Tell me when ${esc(p.name)} is ready">${I('bell')}</button>` : `<button class="add" data-a="quick" data-id="${p.id}" aria-label="Add ${esc(p.name)} to bag">${I('plus')}</button>`}</div></div></article>`;
}
const rail = (l, mode) => `<div class="rail">${l.map(p => card(p, mode)).join('')}</div>`;
const grid = (l, cls = '') => `<div class="grid ${cls}">${l.map(p => card(p)).join('')}</div>`;
const head = (h, p, right = '') => `<div class="sec-head"><div><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}</div>${right}</div>`;

/* ---------- header, nav, tab bar, footer ---------- */
function renderHeader() {
  document.body.dataset.dir = S.dir; document.body.dataset.hub = S.dir === 'tr' ? S.hub : '';
  hubBar(); if (S.dir === 'tr' && document.activeElement !== $('#q')) $('#q').placeholder = HUBS[S.hub].ph;
  $('#logo').innerHTML = logoSVG(); $('#flogo').innerHTML = logoSVG();
  const n = S.cart[S.dir].reduce((a, b) => a + b.qty, 0) + S.cart[S.dir === 'tr' ? 'mw' : 'tr'].reduce((a, b) => a + b.qty, 0);
  $('#mirbtn').innerHTML = I('hanger');
  $('#wishbtn').innerHTML = I('heart') + `<span class="ct">${S.wish.length || ''}</span>`;
  $('#accbtn').innerHTML = I('user') + `<span class="ct">${S.orders.filter(o => o.status < 5).length || ''}</span>`;
  $('#cartbtn').innerHTML = I('bag') + `<span class="ct">${n || ''}</span>`;
  const reg = S.dir === 'tr' ? S.region : S.dest, nm = S.dir === 'tr' ? REG[S.region].name : ({ GB: 'UK', US: 'USA' }[S.dest] || DEST[S.dest].name);
  $('#deliver').innerHTML = `${flag(reg)}<span><small>Deliver to</small><b>${nm}</b></span>${S.acct === 'business' && S.dir === 'tr' ? '<span class="biz-dot">Business</span>' : ''}${I('down')}`;
  $$('.dirsw button[data-v="tr"]').forEach(b => { b.innerHTML = `Shop ${HUBS[S.hub].name}<span>${HUBS[S.hub].city} → ${REG[S.region].name}</span>`; b.setAttribute('aria-pressed', S.dir === 'tr'); });
  $$('.dirsw button[data-v="mw"]').forEach(b => { b.innerHTML = 'Taste of Home<span>Coming soon</span>'; b.setAttribute('aria-pressed', S.dir === 'mw'); });
  const cats = S.dir === 'tr' ? hubCats() : CAT_MW;
  $('#catnav').innerHTML = cats.map(c => `<button data-a="go" data-v="c-${c.id}" data-mega="${S.dir === 'tr' ? c.id : ''}" class="${S.view === 'listing' && S.arg && S.arg.cat === c.id ? 'on' : ''}">${c.name}</button>`).join('')
    + (S.dir === 'tr' ? `<button class="hot" data-a="go" data-v="deals">Flash deals</button><button data-a="go" data-v="col-new">New in</button><button data-a="request" data-v="one">Request anything</button><button data-a="go" data-v="sell">Sell with us</button>` : `<button class="hot" data-a="waitlist">Join the waitlist</button><button data-a="go" data-v="home" data-scroll="vote">Vote what’s next</button><button data-a="maker">Sell with us</button>`);
  $('#fcats').innerHTML = cats.slice(0, 6).map(c => `<li><button class="linkbtn" data-a="go" data-v="c-${c.id}">${c.name}</button></li>`).join('');
  $('#fpay').innerHTML = (S.dir === 'tr' ? REG[S.region].pay.map(x => x[2]) : ['Visa and Mastercard', 'Apple Pay and Google Pay']).map(x => `<li>${x}</li>`).join('') + (S.dir === 'tr' ? '<li>Cards for family paying from abroad</li>' : '');
  renderTabs();
}
function renderTabs() {
  const n = S.cart.tr.reduce((a, b) => a + b.qty, 0) + S.cart.mw.reduce((a, b) => a + b.qty, 0);
  const cur = { home: 'home', listing: 'cats', cats: 'cats', mirror: 'mirror', account: 'account', hub: 'account', sell: 'account' }[S.view] || 'home';
  $('#tabbar').innerHTML = [['home', 'home', 'Home'], ['cats', 'grid', 'Categories'], ['mirror', 'hanger', 'Mirror'], ['bag', 'bag', 'Bag'], ['account', 'user', 'Account']]
    .map(([k, ic, t]) => `<button data-a="${k === 'bag' ? 'cart' : 'go'}" data-v="${k}" ${cur === k ? 'aria-current="page"' : ''}>${I(ic)}<span>${t}</span>${k === 'bag' ? `<span class="ct">${n || ''}</span>` : ''}</button>`).join('');
}
let megaT;
function openMega(id) {
  const C = CAT.find(c => c.id === id), m = $('#mega'); if (!C || isPhone()) return;
  const items = live('tr').filter(p => p.cat === id), cur = curNow('tr');
  const cols = COLS.filter(k => k.test && items.some(k.test)).slice(0, 5);
  const shops = [...new Set(items.map(p => p.seller))].map(k => [k, SELLERS[k]]);
  const top = byScore(items).slice(0, 5), f = byScore(items.filter(p => p.deal))[0] || top[0];
  m.innerHTML = `<div class="wrap">
    <div><h4>Shop by type</h4><ul>${C.subs.map(s => `<li><button data-a="go" data-v="c-${id}-${s[0]}">${s[1]}</button></li>`).join('')}<li><button data-a="go" data-v="c-${id}" style="color:var(--accent);font-weight:650">All ${C.name.toLowerCase()}</button></li></ul></div>
    <div><h4>Occasions</h4><ul>${cols.map(k => `<li><button data-a="go" data-v="col-${k.id}">${k.name}</button></li>`).join('') || '<li class="meta">Coming soon</li>'}</ul></div>
    <div><h4>Popular now</h4><ul>${top.map(p => `<li><button data-a="open" data-id="${p.id}">${esc(p.name)}</button></li>`).join('')}</ul></div>
    <div><h4>Shops</h4><ul>${shops.map(([k, s]) => `<li><button data-a="go" data-v="s-${k}">${esc(s.name)}</button></li>`).join('')}</ul></div>
    ${f ? `<button class="feat" data-a="open" data-id="${f.id}"><div class="art" style="--pc:${f.colors[0][1]}">${thumb(f)}</div><b>${esc(f.name)}</b><span class="price" style="font-size:18px">${fmt(cv(unit(f).deal, cur), cur)}</span></button>` : ''}</div>`;
  m.hidden = false;
}
const closeMega = () => { clearTimeout(megaT); $('#mega').hidden = true; };

/* ---------- region and settings popover ---------- */
function regionPop() {
  const b = $('#deliver').getBoundingClientRect(), tr = S.dir === 'tr', cur = curNow();
  const curOpts = tr ? hubCurs() : ['GBP', 'USD', 'EUR', 'ZAR', 'TRY'];
  const list = tr
    ? Object.entries(HUBS).map(([k, h]) => `<button data-a="sethub" data-v="${k}" aria-pressed="${S.hub === k}">${flag(k)}<span><b>Shop ${h.name}</b><small>${h.city} to Lilongwe · weekly ${h.mode} · ${h.arr[0]}–${h.arr[1]} days</small></span>${S.hub === k ? I('check') : ''}</button>`).join('')
      + `<button disabled>${flag('MW')}<span><b>Delivering to Malawi</b><small>${LATER.join(', ')} coming later</small></span></button>`
    : Object.entries(DEST).map(([k, d]) => `<button data-a="setdest" data-v="${k}" aria-pressed="${S.dest === k}">${flag(k)}<span><b>${d.name}</b><small>${d.eta} after the batch ships</small></span>${S.dest === k ? I('check') : ''}</button>`).join('');
  const el = document.createElement('div'); el.className = 'pop'; el.id = 'regpop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Delivery and shopping settings');
  el.innerHTML = `<div><h4>${tr ? 'Shop from' : 'Taste of Home delivers to'}</h4></div><div class="reg">${list}</div>
    ${curOpts.length > 1 ? `<div class="fld"><label for="cur">Show prices in</label><select id="cur">${curOpts.map(k => `<option value="${k}" ${cur === k ? 'selected' : ''}>${CUR[k].name}</option>`).join('')}</select></div>` : ''}
    ${tr ? `<div><h4 style="margin-bottom:8px">Shopping as</h4><div class="seg" role="group" aria-label="Account type"><button data-a="acct" data-v="personal" aria-pressed="${S.acct === 'personal'}">${I('user')}Personal</button><button data-a="acct" data-v="business" aria-pressed="${S.acct === 'business'}">${I('brief')}Business</button></div></div>` : ''}
    <button class="btn sec sm" data-a="closepop">Done</button>`;
  closePop(); $('#popwrap').appendChild(el);
  if (isPhone()) { el.style.left = '16px'; el.style.right = '16px'; el.style.width = 'auto'; el.style.top = Math.min(b.bottom + 8, innerHeight - el.offsetHeight - 16) + 'px'; }
  else { el.style.top = (b.bottom + 8) + 'px'; el.style.left = clamp(b.right - el.offsetWidth, 16, innerWidth - el.offsetWidth - 16) + 'px'; }
  buzz('light');
}
const closePop = () => { $('#popwrap').innerHTML = ''; };

/* ---------- photo hero: day, dusk and night with a departing flight ---------- */
const IATA = { MW: 'LLW', ZW: 'HRE', ZA: 'JNB', GB: 'LHR', US: 'JFK', TR: 'IST' };
function heroPhoto(dir) {
  const tr = dir === 'tr', f = flight(), r = REG[S.region], d = DEST[S.dest], b = S.batch[S.dest], HB = HUBS[S.hub];
  const set = tr ? [HB.hero + '-day', HB.hero + '-dusk', HB.hero + '-night'] : ['mw-day', 'mw-dusk'];
  const imgs = set.map((k, i) => `<img class="hp hp${i}" ${i ? 'data-' : ''}src="img/h/${k}.webp" ${i ? 'data-' : ''}srcset="img/h/${k}-m.webp 960w, img/h/${k}.webp 1600w" sizes="(max-width: 760px) 100vw, 1240px" alt="" decoding="async"${i ? '' : ' fetchpriority="high"'}>`).join('');
  const copy = tr
    ? `<span class="eyebrow">${flag(S.hub)} ${HB.city} → ${r.name}</span><h1>${HB.h1} <em>delivered to ${r.name}.</em></h1>
       <p class="lead">${HB.lead} ${regLead()}</p>
       <div class="ctas"><button class="btn pri press" data-a="go" data-v="col-new">Shop new in</button><button class="btn sec press" data-a="go" data-v="mirror">${I('hanger')}Try it on</button></div>`
    : `<span class="eyebrow"><span class="soon-dot"></span>Coming soon · Malawi → the world</span><h1>A taste of home, <em>wherever you are.</em></h1>
       <p class="lead">Thyolo tea, chilli sauce, chitenje and crafts from Malawian makers, shipped in batches to Malawians abroad. We’re opening city by city.</p>
       <div class="ctas"><button class="btn pri press" data-a="waitlist">${I('bell')}${S.waitlist ? 'You’re on the list' : 'Join the waitlist'}</button><button class="btn sec press" data-a="maker">${I('store')}Sell with us</button></div>`;
  const route = tr
    ? `<span class="rt"><b>${HB.iata}</b><span class="rline">${I(HB.mode === 'truck' ? 'truck' : 'plane')}</span><b>${IATA[S.region]}</b></span><span class="rsep"></span><span class="rlong">Next ${tripW()} to ${r.city} <b>${wday(f.dep)}</b><br>Order within <b class="num" data-cd="flight">${countdown(f.cutoff)}</b></span><span class="rshort">${wday(f.dep).split(' ')[0].replace(',', '')} ${tripW()} · <b class="num" data-cd="flight">${countdown(f.cutoff)}</b></span>`
    : `<span class="rt"><b>LLW</b><span class="rline">${I('plane')}</span><b>${IATA[S.dest]}</b></span><span class="rsep"></span><span class="rlong"><b>${d.city}</b> · coming soon<br><span class="num">${b[0]} of ${b[1]} people waiting</span></span><span class="rshort num">${b[0]}/${b[1]} waiting</span><span class="bar acc"><i style="width:${Math.min(100, b[0] / b[1] * 100)}%"></i></span>`;
  return `<section class="hero3 fade-in" id="hero" data-dir="${dir}"><div class="hstage" aria-hidden="true"><div class="hpics">${imgs}${tr && S.hub === 'TR' ? '<canvas class="hlights"></canvas>' : ''}</div><canvas class="hfx"></canvas><div class="hshade"></div></div>
    <div class="hcopy">${copy}</div><div class="hroute">${route}</div><span class="hcap" aria-hidden="true">${tr ? HB.cap : 'Lake Malawi'}</span></section>`;
}
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function heroMix(u, n) {
  const back = sstep(.88, 1, u);
  if (n === 3) { const a = sstep(.2, .4, u) * (1 - back), b = sstep(.4, .6, u) * (1 - back); return [a, b, b, sstep(.36, .7, u) * (1 - sstep(.84, .95, u))]; }
  const a = sstep(.4, .52, u) * (1 - sstep(.88, 1, u)); return [a, 0, a * .6];
}
function drawPlane(ctx, x, y, ang, L, night, t) {
  const k = L / 100, px = 1 / k;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k);
  const mix = (a, b) => night > .5 ? b : a;
  const body = mix('#3B434D', '#0B0E12'), far = mix('#2A3038', '#07090C');
  ctx.fillStyle = far;
  ctx.beginPath(); ctx.moveTo(6, -3); ctx.lineTo(-10, -11); ctx.lineTo(-15, -11); ctx.lineTo(-5, -3); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-38, -4); ctx.lineTo(-47, -8); ctx.lineTo(-50, -8); ctx.lineTo(-45, -3.5); ctx.fill();
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(-33, -4.5); ctx.lineTo(-44, -20); ctx.lineTo(-49.5, -20); ctx.lineTo(-48, -5); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(50, 1); ctx.bezierCurveTo(49, -3.6, 44, -4.8, 38, -4.8); ctx.lineTo(-30, -4.8); ctx.lineTo(-48, -6); ctx.lineTo(-50, -4); ctx.lineTo(-42, 2.6); ctx.lineTo(-30, 4.4); ctx.lineTo(40, 4.6); ctx.bezierCurveTo(46, 4.6, 50, 3.4, 50, 1); ctx.closePath(); ctx.fill();
  if (night < .5) { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-30, -4.6, 72, 1.6); }
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(10, 2.5); ctx.lineTo(-12, 16); ctx.lineTo(-19, 16); ctx.lineTo(-6, 2.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = far; ctx.beginPath(); ctx.ellipse(2, 7.6, 7, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(-38, 1); ctx.lineTo(-48, 5); ctx.lineTo(-51, 5); ctx.lineTo(-45, .5); ctx.fill();
  if (night > .05) {
    const glow = (lx, ly, rgb, r, a) => { const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, r, 0, 7); ctx.fill(); };
    glow(-18.5, 16, '90,255,150', 5 * px, .95 * night); glow(-14.5, -11, '255,70,70', 4 * px, .8 * night); glow(-50, -4, '255,255,255', 3.5 * px, .75 * night);
    if (t % 1300 < 70) { glow(-18.5, 16, '255,255,255', 12 * px, night); glow(-14.5, -11, '255,255,255', 8 * px, .8 * night); }
    if (t % 1000 < 120) glow(0, -5.5, '255,50,50', 7 * px, night);
  }
  ctx.restore();
}
/* city lights, found in the day photo: x, y, w, h, kind (0 window, 1 lamp, 2 boat), switch-on order */
const LIGHTS = '2hi3lec70h4em3mn77054sz3nf79055ii3t3cf0s0xs3vfc90j7he3vufc0g1or3wz990v0vh3y9lf0o1sp3xk770w16o3yh9c071s6400li064dl3zs9c014r9416l90650v40xf70t57k40zc70q76y41olc022ad42ucf0s2j642o97032kx42kl70a6zy43q77022ez452790m2kp44r970g2aa45l970d2i045z790z2ip45z79095zk45ul70u65145sl90h2cw46b790l2la46377045lz45zi70b5uh45zi7032jk47mli0s42346xc70g43s47ill0s2ga47jc70e52m484f90b62e48ilc055l5494lf0v4s74a0fi0j1o14bjll0v3no4bccl0m52t4abf70m3m74bqli0i5584bj79000504c6990g0he4cdcc0z0mn4d8co0f2574c1cc0p2bi4d3970659l4cwc7020it4dx77021pt4f5fo0k1qx4f07l0n5cv4ebl70w1nd4fk7f0a2274fif70h26z4fk970x09e4gvlf0l2qh4gd9f015yc4hhcf0s5iv4hfi70g0e24ic79001rf4ihlc013z04ic9i041k64iwf90k1pg4in790d5lk4ixff0j1iz4kk97012p54k9l70e2mm4lgff0o2nh4l499090js4mbcf090ke4m77c0s0mr4m77c0y2o94m1c70e3pr4nhil083o44oo9c065s44o3970v3hc4p4970g5yf4q29l0m1u54qnlf0t3mh4rkif0i4ef4solo0x7ik4rli70o3484sil7063f04s7c7053np4szlf0x4k34te990a1oi4u57c001pu4un7l0u7h64u8cf0a0dx4vvlo0j75s4uzf70m2le4wdfi0v4al4xd9o044o34x1il0g50d4wj9c0c53d4wzil0a74u4wj7f0v07k4wuc70q0jz4xu9c0u5ef4y27l014bf4yjcf024wq4xrf70s0ap4yyi70k2r64yul9093394yll70g3dp4yel7034k74ytl70858z4ysl70309n4z0c7083ex4zm79033gt4zm790h3i94zm79013j94zjl90f3l64zm79092wl505c90730x4zu790l32q4ztl90036h4zx790l3ae4zx790j3ax4zx790j4dm503970a4yc51ull027cs51gfc097nz51al90g1um53b790o4wn52pi70b0an53j770j4w754k7o0w2u356klo042wp56jlo067g6560lo0e39056k7o0f3yv55679024n054k970e7lj556ii0g7pc56dfo0s41d56r9o0v40s56q970h75n588co0a78457yco0l7ah584co087ct57s7o0x5u159tlo09728589co0l7fg58cci0i7oj57s7i0c55c57zic0o6qq57tl90k6t457v970u4r658v790a2gw59y7i0n4vc58v970m3zl5b8970q6wg5cdci0b7105byc9007ea5dfio067gq5dcio0j7hy5bnf90q7j85btfi073b05cac70u4205cmlc0d4mt5chf90c6hh5by970d6zx5ecco0h75q5eafo0q7ak5e6fo0f7k95co770b3fs5dt970k2yl5efl70r40i5en770473h5f0cc0r3g15g4i70q2yi5gll7015v75h0lf020js5hi970o0b95jbfl0226h5ig970d1un5jzfc082845ko7f093285jzl70c1zj5ld7c0m22b5ld7c0i24e5ld7c0524t5ld7c0f3yf5lp9i070nb5ln77091ol5lj790a0gu5luf70n2u55orlo0s3zs5o897076cz5p8lf056o65oxlc0r7665qalo036nq5pec90p0jq5q2770h0l15qif7026ou5s97o010jq5sbfi0m0lv5re970s6lr5t8io0v7kk5rp970j65k5s8l90b7nk5sdf70e0n65svc70p2335t3770h76u5tjli0l79p5sxc70o0lg5tri70l0nq5u6lf0r79r5vulo0q7nr5vx9o0j07h5ve970x19b5v3970a1rg5wilo0c2d95vecc0x5o75vi770x5z05v7l70y60z5vnic0p1bh5w1i7025xt5x1lo0m6ih5vsl70v6si5wsli067095wmlc0l0685wmlc0s17x5wc970361y5x59f056hu5woc9086kv5x39l0w6u15woc90m6yo5wsc90y1l85z2lo0s6e25xj990436c5y4l90v6uo5xui90q6w25xui90e6x75xuc90u7325xui90p02h5yn970l12n5z5ll0714s5zall091qp5ylc70n2o45yql90k3kz5y697030675zu9l090nu5z1970j4fl5zwli0157g5yz970a5dm60bco0y7pf5zf790u08660n7l0b75k5zsf70l7ew5zq790g07t60c790u50q60yll0t66n60ci70720q60n970g2nj616i90n4dd60yc70h0rs61l97070vp619i7035jk61f770h7iz61i990s3ym6347f0p73j630l70e2e063nl90j2pl63rlf0w5hr63yli0v6gs63al70f6iz649l90g6v5644l90773m642l90b7ku64mfc080bg64q970y0ld64df70m5ap65279055wg64vc70f5yy64kl90e69j64ll90s1h666f9o0y36x64zl7097bq65d970d05m669il0g7gz65tl70k7lb65ql7017nn65qf70v01466w790y7b966o770p1vg66tc70225y675970a28m67c770q4d766ti70u1kb67vcc0a2lr67rl7011wz68o7i0v24368k770v1ip68zf70q2dh69s9c0s5bz69yl90u6xu69d97071rr6a3f70t1v06a8970w1yn6a8970p77v50ua90a24q58kca0k3i153maa025x65l8bc0j4n064dba0b0js5v3e90m74l5vece0f4c84j9dd0b5es3qkcf0p4qt5wndc0v1tg5m58f006fr67gd90a1yn5t9c90b2ag5m5cf0f4ly60ya80g3zk60n8a0946v5rpda060gu4o7cb0e5gv516ab0b4k24459d042an404d90f56g4dp9b0i03h5o0af0i3t562tbe0u3mk641bb0321f4bvba0f4bq67rbd0t39p4traf0l7jv4vxac005m95mg8b0m2e45npb90a4cl4rlcf0t7dm67gc90p4774nlad0n5rm3wqd90j4z55uhdd0b56s667be0037a675cd0t1tt5irba0370f5igce0s6q060cda0n2x1601d80p1qi66ibd0s6uc5z4ba0751f4e0ea0t5es5eqba0n62e4dp8b0u3kh5kae90b46v5hidf0930i5z4db0e52m5t9b8096os5a4bd036n865l990m3lv4p48b022qf4t5af057nu4tgde0h0ar4iyab0y1ui5pjcd0u2c75qsac0l5as516cb0m4yz5bcag006th404ca0v46i5638c075dx5foeb0t2s6556cd0m7fi5nd8b0q0294ghcb0h3hv4eb9d0w4mb66icf0u30i4h3ca010hj5cled064ih3vi880v6r742aab0u54d3tc8d026w946bac055584u2be0n73j4ab9b0i2qm67gba0t2dx5bycf0c0al5bna90m5fb4i18a075m947udf0t1of412cd0f5uk508aa0p0wh5joac0u5wn5ka9c0r44f42wcf0o6613u99c0h42i58vab0i04v3tc8e0k54p3q9ec0k33m65a8b0r0l65v3ea0n5tp4fk990m0hd5jzbe096ks5dte90k5em4u2da0s3oz5aqa8053vr49eba063bm4dp8f0866d4gs8d0q4se5mgb90t3ti523bf077ds53yab0h7f05wnbf0z35w54kab0878r4l4bb031l45i5cf0y2op4qo9b042o64otbc0w3to5o0990h03b6bg99150ba6bg99190jz69l99150r367r99180z967g991417e68z99131ep68d99141m668299141ui69x991522t68299132bc6b5991a2jb6aj99192qs68299132xw6au991636266i99163ek64z99113m7667991b3ve64z991842668299184ai62799194j062i99144rp63499134zi64o991257b67g99155e363499195m263f99145tp62i991962q65l99166bl64z99136i065w99126qv66i991a6zd65w991b77065l991b7eh64z99137ly65w991a2wt5kwc72e34f5lac72d3m75nrc72e3zv5pac72s41h5n9c72p5oz5mhc72t2zs5o1c72731f5p4c72o3h45ogc72u3k95ogc7296qi5qyc72b6tm5qyc7256va5rbc72674i5rbc72p7865ugc72t7b55ugc72i7fr5wrc72c5lg5u7c7241o95z1c72f1pv63uc72e1t063uc72p1um5z1c72a1wb63uc72g2aa5z1c7282br63uc72g2de5z1c72j2py5z1c72h2yo5suc72a6s15wbc7276td5upc72v6v55wbc72i6325v7c72j64p5wrc7266695v7c72b0g05ujc72702e5woc72o05k5woc72g4xz5xtc72q52z60jc72f54g5xtc72n57f5xtc72a5ap5xtc72t6hd5w9c7256it5xac72j3c15wic72u3dn5wvc72h3f65wic72l3gu5wvc72u3ig5wic7243k15wvc72u3if5zkc72j3lr5zkc72l3na60ic7255wa650c72l5xq663c72t643663c72v65u650c72v68v650c7246a7663c72f6dn663c7266f1650c7276q764xc72e6wk64xc72c71865xc72v72i64xc72c74e65xc72b75t64xc72u07x67lc7267bl66oc7247et66oc72b7l166oc72o66y6aic72c6a36aic72j6bn69rc72v6d66aic72m6ge6aic72o6hx69rc72g6jb6aic72d6qq69kc72q71j6a6c72r74p6a6c7297fb6axc7297gr6bec72d7jq6bec72h21y6eyc72b23h6eec72k2ee6eyc72b2mc6f8c72f';
let LGT = null, GLOW = null;
function lightsData() {
  if (LGT) return LGT; LGT = [];
  for (let i = 0; i + 10 <= LIGHTS.length; i += 10) { const q = (a, n) => parseInt(LIGHTS.substr(i + a, n), 36); LGT.push([q(0, 3) / 9999, q(3, 3) / 9999, q(6, 1) / 3, q(7, 1) / 3, +LIGHTS[i + 8], q(9, 1) / 35]); }
  return LGT;
}
function glowSprites() {
  if (GLOW) return GLOW;
  const mk = (r, g, b) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(.22, `rgba(${r},${g},${b},.42)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; };
  GLOW = { warm: mk(255, 186, 104), white: mk(255, 232, 196), cool: mk(206, 226, 255) }; return GLOW;
}
function drawLights(cv, img, lv, now, pos) {
  const ctx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  if (lv <= 0.001) return;
  const iw = 1600, ih = 900, k = Math.max(W / iw, H / ih), ox = (W - iw * k) * pos[0], oy = (H - ih * k) * pos[1], G = glowSprites(), Ls = lightsData();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < Ls.length; i++) {
    const [nx, ny, w, h, kind, t] = Ls[i]; let a = clamp((lv - t * .86) / .1, 0, 1); if (!a) continue;
    const x = ox + nx * iw * k, y = oy + ny * ih * k; if (x < -30 || x > W + 30 || y < -30 || y > H + 120) continue;
    if (i % 11 === 0) a *= .8 + .2 * Math.sin(now / 380 + i);
    if (kind === 1) {
      const s = 24 * k; ctx.globalAlpha = a * .85; ctx.drawImage(G.white, x - s / 2, y - s / 2, s, s);
      ctx.globalAlpha = a * (.2 + .06 * Math.sin(now / 260 + i * 1.7)); ctx.drawImage(G.warm, x - 5 * k, y + 26 * k, 10 * k, 110 * k);
      ctx.globalAlpha = a; ctx.fillStyle = '#FFF4DE'; ctx.fillRect(x - 1.4 * k, y - 1.4 * k, 2.8 * k, 2.8 * k);
    } else {
      const g = kind === 2 ? G.cool : G.warm, s = Math.max(w, h) * k * 6; ctx.globalAlpha = a * .45; ctx.drawImage(g, x - s / 2, y - s / 2, s, s);
      ctx.globalAlpha = a * .92; ctx.fillStyle = kind === 2 ? '#EAF1FF' : i % 4 ? '#FFCF8A' : '#FFE6BE'; ctx.fillRect(x - w * k / 2, y - h * k / 2, w * k, h * k);
      if (kind === 2) { ctx.globalAlpha = a * .18; ctx.drawImage(G.cool, x - 2 * k, y + 8 * k, 4 * k, 40 * k); }
    }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
let HX = null;
function startHero() {
  if (HX) { cancelAnimationFrame(HX.raf); if (HX.io) HX.io.disconnect(); HX = null; }
  const h = $('#hero'); if (!h) return;
  const layers = $$('.hp', h), pics = $('.hpics', h), cv = $('.hfx', h), ctx = cv.getContext('2d'), n = layers.length;
  const lazy = () => layers.slice(1).forEach(im => { if (im.dataset.src) { im.srcset = im.dataset.srcset; im.src = im.dataset.src; delete im.dataset.src; } });
  if (layers[0].complete) setTimeout(lazy, 500); else layers[0].addEventListener('load', () => setTimeout(lazy, 500), { once: true });
  const lc = $('.hlights', h), posOf = () => (getComputedStyle(layers[0]).objectPosition || '50% 50%').split(' ').map(v => (parseFloat(v) || 50) / 100);
  let pos = posOf(), lastLv = -1, lastDraw = 0;
  const apply = u => { const [a, b] = heroMix(u, n); if (layers[1]) layers[1].style.opacity = a; if (layers[2]) layers[2].style.opacity = b; };
  const lights = (u, now, force) => { if (!lc) return; const lv = heroMix(u, n)[3] || 0; if (!force && Math.abs(lv - lastLv) < .002 && (lv < .02 || now - lastDraw < 90)) return; lastLv = lv; lastDraw = now; drawLights(lc, layers[0], lv, now, pos); };
  if (reduced()) {
    const hr = +new Date().toLocaleString('en-GB', { timeZone: h.dataset.dir === 'tr' ? HUBS[S.hub].tz : 'Africa/Blantyre', hour: 'numeric', hour12: false });
    const u0 = hr >= 7 && hr < 17 ? .1 : hr >= 17 && hr < 19 ? .45 : .75; apply(u0); lazy(); setTimeout(() => { pos = posOf(); lights(u0, 0, true); }, 60); return;
  }
  addEventListener('resize', () => { pos = posOf(); lastLv = -1; }, { passive: true });
  const CYCLE = 32000, FL = h.dataset.dir === 'tr' && HUBS[S.hub].mode === 'truck' ? [] : n === 3 ? [[.04, .32], [.6, .88]] : [[.06, .34], [.56, .84]];
  const PX = [-.06, .3, .64, 1.08], PY = [.46, .37, .19, .06];
  const bz = (t, q) => { const m = 1 - t; return m * m * m * q[0] + 3 * m * m * t * q[1] + 3 * m * t * t * q[2] + t * t * t * q[3]; };
  HX = { raf: 0, t0: performance.now(), trail: [], vis: true };
  if ('IntersectionObserver' in window) { HX.io = new IntersectionObserver(es => { if (HX) HX.vis = es[0].isIntersecting; }); HX.io.observe(h); }
  const loop = now => {
    if (!HX) return;
    if (!document.contains(cv)) { startHero.stop(); return; }
    HX.raf = requestAnimationFrame(loop);
    if (!HX.vis) return;
    const u = ((now - HX.t0) % CYCLE) / CYCLE, mixv = heroMix(u, n), night = mixv[2];
    apply(u); lights(u, now); pics.style.transform = `scale(${(1.04 + .035 * Math.sin(u * 6.2832)).toFixed(4)})`;
    const dpr = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const fl = FL.find(([a, b]) => u >= a && u <= b);
    if (fl) {
      const s = (u - fl[0]) / (fl[1] - fl[0]), x = bz(s, PX) * W, y = bz(s, PY) * H;
      const x2 = bz(Math.min(1, s + .01), PX) * W, y2 = bz(Math.min(1, s + .01), PY) * H, ang = Math.atan2(y2 - y, x2 - x);
      const L = clamp(W * .075, 44, 96) * (1 - .55 * s);
      const ex = x - Math.cos(ang) * L * .46, ey = y - Math.sin(ang) * L * .46;
      HX.trail.push([ex, ey, L, now]);
      drawPlane(ctx, x, y, ang, L, night, now);
    }
    HX.trail = HX.trail.filter(p => now - p[3] < 2400);
    if (HX.trail.length > 1) {
      ctx.lineCap = 'round';
      for (let i = 1; i < HX.trail.length; i++) { const p = HX.trail[i - 1], q = HX.trail[i], age = (now - q[3]) / 2400; ctx.strokeStyle = `rgba(255,255,255,${((1 - age) * .5 * (1 - night * .8)).toFixed(3)})`; ctx.lineWidth = Math.max(.6, q[2] * .03 * (1 + age * 1.6)); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    }
  };
  HX.raf = requestAnimationFrame(loop);
}
startHero.stop = () => { if (HX) { cancelAnimationFrame(HX.raf); if (HX.io) HX.io.disconnect(); HX = null; } };

/* ---------- home: Shop Turkey ---------- */
function sceneTR() {
  return `<svg viewBox="0 0 560 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect class="sky" width="560" height="360"/><circle class="sun1" cx="430" cy="112" r="44"/>
    <g class="plane-g"><path class="plane" transform="translate(40 70) scale(1.2)" d="M2 13l8-1 5-8h3l-3 8 5 .5 2-2.5h2l-1 4 1 4h-2l-2-2.5-5 .5 3 8h-3l-5-8-8-1z"/></g>
    <path class="gull wl" style="stroke:var(--ink-faint)" d="M90 112q7-6 14 0q7-6 14 0M140 132q5-4 10 0q5-4 10 0"/>
    <rect class="sil3" x="300" y="200" width="250" height="52"/>
    <g class="sil2"><rect x="376" y="196" width="104" height="56"/><path d="M392 196a36 36 0 0 1 72 0z"/><rect x="368" y="120" width="7" height="132"/><path d="M368 120l3.5-26 3.5 26z"/><rect x="482" y="128" width="7" height="124"/><path d="M482 128l3.5-24 3.5 24z"/></g>
    <g class="sil"><rect x="40" y="168" width="30" height="84"/><path d="M36 168l19-44 19 44z"/><rect x="88" y="214" width="40" height="38"/><rect x="132" y="206" width="26" height="46"/><rect x="170" y="206" width="170" height="46"/><path d="M196 206a59 59 0 0 1 118 0z"/><rect x="250" y="138" width="10" height="14" rx="3"/><path d="M176 212a20 20 0 0 1 40 0zM294 212a20 20 0 0 1 40 0z"/><rect x="160" y="100" width="9" height="152"/><path d="M160 100l4.5-32 4.5 32z"/><rect x="156" y="136" width="17" height="5" rx="2"/><rect x="341" y="104" width="9" height="148"/><path d="M341 104l4.5-32 4.5 32z"/><rect x="337" y="140" width="17" height="5" rx="2"/></g>
    <rect class="water" y="250" width="560" height="110"/><path class="wl" d="M30 280h60M120 296h80M300 284h70M420 300h90M60 330h110M250 340h90"/>
    <rect class="glint" x="400" y="262" width="60" height="4" rx="2"/>
    <g class="ferry"><path class="sil" d="M190 296h136l-14 18H204z"/><rect class="sil" x="212" y="280" width="92" height="17" rx="4"/><rect class="sky" x="220" y="285" width="10" height="6" rx="2"/><rect class="sky" x="236" y="285" width="10" height="6" rx="2"/><rect class="sky" x="252" y="285" width="10" height="6" rx="2"/><rect class="sil" x="282" y="266" width="11" height="15" rx="2"/><rect x="282" y="266" width="11" height="4" style="fill:var(--home)"/></g></svg>`;
}
function sceneMW() {
  let rays = ''; for (let a = 190; a <= 350; a += 10) { const r = a * Math.PI / 180; rays += `<line x1="${(280 + Math.cos(r) * 74).toFixed(1)}" y1="${(236 + Math.sin(r) * 74).toFixed(1)}" x2="${(280 + Math.cos(r) * 98).toFixed(1)}" y2="${(236 + Math.sin(r) * 98).toFixed(1)}"/>`; }
  return `<svg viewBox="0 0 560 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect class="sky" width="560" height="360"/><g class="rays">${rays}</g><path class="sun2" d="M218 236a62 62 0 0 1 124 0z"/>
    <path class="sil3" d="M0 240c60-30 120-24 170-34s80-4 110 2 90-26 150-16 90 26 130 32v16H0z"/><rect class="water" y="236" width="560" height="124"/>
    <rect class="glint" x="236" y="246" width="88" height="5" rx="2.5"/><rect class="glint" x="250" y="260" width="60" height="4" rx="2"/><path class="wl" d="M40 270h70M150 300h90M360 280h80M430 310h90M80 336h120"/>
    <g class="sil"><path d="M0 236h110c-10 20-30 30-60 34H0z"/><rect x="36" y="150" width="22" height="90" rx="9"/><circle cx="20" cy="120" r="16"/><circle cx="72" cy="112" r="18"/><circle cx="10" cy="152" r="12"/><circle cx="84" cy="150" r="13"/><circle cx="46" cy="104" r="14"/></g>
    <path d="M47 160l-26-36M47 156l24-40M47 168l-34-12M47 166l34-14" style="stroke:color-mix(in oklab, var(--ink) 84%, var(--accent))" stroke-width="7" stroke-linecap="round" fill="none"/>
    <g class="canoe"><path class="sil" d="M330 304q60 14 120 0l-8 9q-52 12-104 0z"/><rect class="sil" x="384" y="274" width="6" height="30" rx="3"/><circle class="sil" cx="387" cy="268" r="6.5"/></g>
    <path class="gull wl" style="stroke:var(--ink-faint)" d="M420 120q7-6 14 0q7-6 14 0M460 96q5-4 10 0q5-4 10 0"/></svg>`;
}
function storiesRow() {
  const cols = COLS.map(k => { const l = colItems(k.id); return [k, l]; }).filter(x => x[1].length >= 3), used = new Set();
  return `<div class="stories" role="list">${cols.map(([k, l]) => { const p = l.find(x => !used.has(x.art)) || l[0], seen = S.seenStories.includes(k.id); used.add(p.art); return `<button class="story ${seen ? 'seen' : ''}" role="listitem" data-a="story" data-v="${k.id}"><span class="ring"><span class="in" style="background:color-mix(in oklab, ${p.colors[0][1]} 20%, var(--tile))">${thumb(p, p.colors[0][1])}</span></span>${k.name}</button>`; }).join('')}</div>`;
}
function colItems(id) {
  const k = COLS.find(c => c.id === id), l = live('tr');
  if (!k) return [];
  if (!k.test) return [...l].sort((a, b) => unit(a).deal - unit(b).deal).slice(0, 10);
  return byScore(l.filter(k.test));
}
const trustRow = items => `<div class="trust">${items.map(([ic, b, s]) => `<div><span class="ti">${I(ic)}</span><span><b>${b}</b><small>${s}</small></span></div>`).join('')}</div>`;
function bentoTile(id, big, line, cta) {
  const k = COLS.find(c => c.id === id), l = colItems(id); if (!k || l.length < 2) return '';
  const soft = p => ['home', 'beauty'].includes(p.cat) ? 1 : 0, l2 = id === 'hotel' ? l : [...l].sort((a, b) => soft(a) - soft(b));
  const seen = new Set(), pick = l2.filter(p => !seen.has(p.art) && seen.add(p.art)).slice(0, 3).concat(l2).filter((p, i, a) => a.indexOf(p) === i).slice(0, 3), bc = pick[0].colors[0][1];
  return `<article class="bt ${big ? 'big' : ''}" style="--bc:${bc}" data-a="go" data-v="col-${id}" tabindex="0" aria-label="${esc(k.name)}">
    <button class="bt-play" data-a="story" data-v="${id}" aria-label="Watch ${esc(k.name)}">${I('play')}Watch</button>
    <div class="arts" aria-hidden="true">${pick.map((p, i) => thumb(p, p.colors[0][1]).replace('class="ph"', `class="ph a${i + 1}"`).replace('<svg ', `<svg class="a${i + 1}" `)).join('')}</div>
    <div class="tx"><h3>${esc(k.name)}</h3><p>${line}</p><span class="go">${cta}${I('arrow')}</span></div></article>`;
}
/* ---------- hubs: seasons, pay-locally band, cross-hub hints ---------- */
function hubIntro() {
  const k = S.hub, h = HUBS[k], now = new Date(), f = flight();
  const list = (SEASONS[k] || []).map(e => ({ ...e, d: e.date ? new Date(e.date[0], e.date[1] - 1, e.date[2], 23, 59) : null })).filter(e => !e.d || e.d > now).sort((a, b) => (a.d ? a.d - now : 0) - (b.d ? b.d - now : 0)).slice(0, 6);
  const cards = list.map(e => {
    const ob = e.d ? orderBy(k, e.d) : null, late = ob && ob < now, days = e.d ? Math.ceil((e.d - now) / 864e5) : 0;
    const act = e.rq ? 'data-a="request" data-v="one"' : e.v ? `data-a="go" data-v="${e.v}"` : `data-a="go" data-v="col-${e.col}"`;
    return `<button class="sn press ${e.d ? '' : 'now'}" ${act}><span class="sn-top"><b>${e.name}</b>${e.d ? `<span class="sn-d num">${days} ${days === 1 ? 'day' : 'days'}</span>` : '<span class="sn-d">On now</span>'}</span>
      <span class="sn-when">${e.d ? `${e.approx ? 'Around ' : ''}${dfmt(e.d, { weekday: 'short', day: 'numeric', month: 'short', year: e.d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined })}` : e.when}</span><span class="sn-line">${e.line}</span>
      <span class="sn-by">${!e.d ? `Order by ${wday(f.cutoff)} for the next ${tripW()}` : late ? 'Too late for standard delivery. Ask us about express.' : `Order by <b>${wday(ob)}</b> to have it in time`}</span></button>`; }).join('');
  const lp = h.lp && S.region === 'MW' ? `<div class="lpband"><span class="lp-ic">${flag(k)}</span><div><b>Paying from ${h.name}?</b><p>Family or your own account in ${h.name} can soon pay in ${CUR[h.cur].name.toLowerCase()} by ${h.lpName}. You can already see every price in ${CUR[h.cur].name.toLowerCase()}.</p></div>
      <div class="lp-acts"><button class="btn sec sm" data-a="lpcur" data-v="${curNow('tr') === h.cur ? 'MWK' : h.cur}">${curNow('tr') === h.cur ? 'Back to kwacha' : `Show prices in ${h.sym}`}</button><button class="btn sec sm" data-a="lpnotify" ${S.notify.includes('lp-' + k) ? 'disabled' : ''}>${I('bell')}${S.notify.includes('lp-' + k) ? 'We’ll tell you' : 'Tell me when it opens'}</button></div></div>` : '';
  return `<section class="blk hubintro">${head(`What’s coming up`, `Dates that matter when you shop ${h.name}, with the last day to order for each.`, nbChip())}<div class="seasons">${cards}</div>${lp}</section>`;
}
function hubHints(q, cls) {
  if (S.dir !== 'tr' || !q) return '';
  return Object.keys(HUBS).filter(k => k !== S.hub && hubLive(k)).map(k => { const n = P.filter(p => p.dir === 'tr' && hubOf(p) === k && !p.oos && !p.custom && regOK(p) && matches(p, q)).length; if (!n) return '';
    return cls === 'sug' ? `<button class="sug" data-a="sethub" data-v="${k}" data-keepq="1"><span class="th" style="background:var(--surface-2)">${flag(k)}</span><span><b style="font-weight:620">${n} in Shop ${HUBS[k].name}</b><small>Switch country</small></span>${I('right', 'go')}</button>`
      : `<button class="btn pri sm" style="margin:0 6px 6px 0" data-a="sethub" data-v="${k}" data-keepq="1">See ${n} in Shop ${HUBS[k].name}</button>`; }).join('');
}
function lpNote(co) {
  if (co.dir !== 'tr') return ''; const hs = [...new Set(S.cart.tr.map(l => hubOf(byId(l.id))))]; if (hs.length !== 1 || !HUBS[hs[0]].lp) return '';
  const h = HUBS[hs[0]], t = cartTotals('tr', h.cur, { door: co.del === 'door' });
  return `<div class="lpnote">${flag(hs[0])}<span><b>Pay in ${h.name}: <span class="num">${fmt(t.total, h.cur)}</span></b><small>By ${h.lpName}. Opening soon.</small></span><span class="tag">Soon</span></div>`;
}
/* ---------- moving between countries: one continuous store ---------- */
function hubBar() {
  const hb = $('#hubbar'); if (!hb) return;
  hb.hidden = S.dir !== 'tr'; if (hb.hidden) return;
  if (!hb.dataset.built) {
    hb.innerHTML = `<span class="hl">Shop from</span><div class="hubs" role="group" aria-label="Country to shop from"><span class="hknob" aria-hidden="true"></span>${Object.entries(HUBS).map(([k, h]) => `<button data-a="sethub" data-v="${k}">${flag(k)}<span>${h.name}<small>${h.tag}</small></span></button>`).join('')}</div>`;
    hb.dataset.built = '1';
  }
  $$('.hubs button', hb).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.hub));
  knob();
}
function knob() {
  const hb = $('#hubbar'), k = hb && $('.hknob', hb), b = hb && $('.hubs button[aria-pressed="true"]', hb); if (!k || !b || hb.hidden) return;
  k.style.width = b.offsetWidth + 'px'; k.style.transform = `translateX(${b.offsetLeft}px)`;
}
addEventListener('resize', () => knob(), { passive: true });
/* where to land in the next store: stay on the same page when it exists there */
function hubTarget(v) {
  const base = (location.hash || '#home').startsWith('#p-') ? baseHash : (location.hash || '#home').slice(1), r = parseHash(base);
  if (r.view !== 'listing') return base;
  const a = r.arg;
  if (a.kind === 'cat') return P.some(p => p.dir === 'tr' && hubOf(p) === v && !p.oos && p.cat === a.cat && (!a.sub || p.sub === a.sub)) ? base : P.some(p => p.dir === 'tr' && hubOf(p) === v && p.cat === a.cat) ? 'c-' + a.cat : 'home';
  if (a.kind === 'seller') return 'home';
  return base;
}
let hubBusy = false;
function setHub(v, keepQ, el) {
  if (!HUBS[v] || hubBusy) return; closePop(); closeMega();
  if (v === S.hub && !keepQ) return;
  if (S.dir !== 'tr') { S.dir = 'tr'; }
  const target = keepQ ? 'search' : hubTarget(v), stayY = ['account', 'mirror', 'hub', 'sell'].includes(target) ? scrollY : 0;
  const r0 = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2, width: 0, top: 80, height: 0 };
  const de = document.documentElement; de.style.setProperty('--vx', Math.round(r0.left + r0.width / 2) + 'px'); de.style.setProperty('--vy', Math.round(r0.top + r0.height / 2) + 'px');
  const apply = async () => {
    S.hub = v; S.filters = {}; S.catSel = null; save();
    if ($('#modal').classList.contains('open') || ('#' + target) !== (location.hash || '#home')) {
      await new Promise(res => { let done = false; const fin = () => { if (!done) { done = true; requestAnimationFrame(() => res()); } }; addEventListener('hashchange', fin, { once: true }); setTimeout(fin, 400); if (('#' + target) === (location.hash || '#home')) { route(); fin(); } else nav(target); });
    } else render(true);
    window.scrollTo(0, stayY);
    const im = $('#hero .hp0'); if (im && im.decode) await Promise.race([im.decode().catch(() => {}), new Promise(r => setTimeout(r, 650))]);
  };
  hubBusy = true; buzz('medium');
  const done = () => { hubBusy = false; de.classList.remove('hubswitch'); knob(); toast(`${HUBS[v].greet}! Now shopping ${HUBS[v].name}.`, 'globe'); preloadHubs(); };
  if (document.startViewTransition && !reduced()) {
    de.classList.add('hubswitch');
    const t = document.startViewTransition(apply); t.finished.then(done, done); t.ready.catch(() => {}); t.updateCallbackDone.catch(() => {});
  } else { apply().then(() => { const m = $('#main'); m.classList.remove('hubfade'); void m.offsetWidth; m.classList.add('hubfade'); done(); }); }
}
/* warm the other stores so a switch never shows an empty frame */
let preloaded = {};
function preloadHubs() {
  const go = () => Object.keys(HUBS).filter(k => k !== S.hub && !preloaded[k]).forEach(k => {
    preloaded[k] = 1; const big = innerWidth > 760, h = HUBS[k];
    const im = new Image(); im.src = `img/h/${h.hero}-day${big ? '' : '-m'}.webp`;
    byScore(P.filter(p => p.dir === 'tr' && hubOf(p) === k && !p.oos && p.img)).slice(0, 8).forEach(p => { const t = new Image(); t.src = p.img[0]; });
  });
  (window.requestIdleCallback || (f => setTimeout(f, 1800)))(go);
}
function hubStep(d, el) { const ks = Object.keys(HUBS), i = ks.indexOf(S.hub); setHub(ks[(i + d + ks.length) % ks.length], false, el); }
(() => {
  let sx = 0, sy = 0, st = 0;
  document.addEventListener('touchstart', e => { if (!e.target.closest('#hero') || S.dir !== 'tr') return; const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
  document.addEventListener('touchend', e => { if (!st || !e.target.closest('#hero')) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; st = 0;
    if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) hubStep(dx < 0 ? 1 : -1, { getBoundingClientRect: () => ({ left: t.clientX, top: t.clientY, width: 0, height: 0 }) }); }, { passive: true });
  document.addEventListener('keydown', e => { const b = e.target.closest && e.target.closest('.hubs button'); if (!b || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return; e.preventDefault(); hubStep(e.key === 'ArrowRight' ? 1 : -1, b); setTimeout(() => { const n = $('.hubs button[aria-pressed="true"]'); if (n) n.focus(); }, 60); });
})();
function homeTR() {
  const r = REG[S.region], L = live('tr'), f = flight();
  const recent = PZ.recent.map(byId).filter(p => p && p.dir === 'tr' && !p.oos && hubOf(p) === S.hub).slice(0, 10);
  const sig = hasSignal(), tc = topKeys(PZ.cat, 2).filter(k => CAT.find(x => x.id === k)), ts = topKeys(PZ.sub, 2);
  const forYou = byScore(L).filter(p => !recent.slice(0, 2).includes(p)).slice(0, 8), deals = byScore(L.filter(p => p.deal));
  const why = sig ? `<div class="why-chips">${ts.map(k => { const [a, b] = k.split('/'); const n = subName(a, b) || (catOf(a) || {}).name; return n ? `<span class="tag acc">${esc(n)}</span>` : ''; }).join('')}<button class="linkbtn" style="padding:0 4px" data-a="go" data-v="account" data-scroll="feed">${I('sliders')}Your feed</button></div>` : '';
  const pickups = pickTowns(r);
  return `<div class="wrap">
    ${heroPhoto('tr')}
    ${hubIntro()}
    ${trustRow([trustFirst(pickups), ['wallet', 'Pay your way', `${r.pay.slice(0, 2).map(x => x[2]).join(', ')} or card`], ['camera', 'Checked before it ships', 'We send you a photo first'], ['shield', 'Buyer protection', 'Replacement or your money back']])}
    ${poolBand()}
    <section class="blk">${head('Shop by department')}<div class="depts">${hubCats().map(C => { const p = byScore(L.filter(x => x.cat === C.id))[0]; return p ? `<button class="dept press" data-a="go" data-v="c-${C.id}"><span class="ci" style="background:color-mix(in oklab, ${p.colors[0][1]} 18%, var(--tile))">${thumb(p, p.colors[0][1])}</span>${C.name}</button>` : ''; }).join('')}</div></section>
    ${labsBand()}
    ${recent.length >= 2 ? `<section class="blk fade-in">${head('Continue shopping', '', '<button class="linkbtn" data-a="clearrecent">Clear</button>')}${rail(recent)}</section>` : ''}
    ${recent.length ? becauseRail(recent[0]) : ''}
    <section class="blk" id="deals-b"><div class="deal-panel">${head('Flash deals', 'New prices every midnight.', `<span class="cd num">${I('bolt')}<span>Ends in <b data-cd="midnight">--:--:--</b></span></span>`)}${rail(deals, 'deal')}</div></section>
    ${rqBand()}
    ${hubRail(L)}
    <section class="blk">${head(sig ? 'Picked for you' : `Popular in ${r.name}`, sig ? `Based on what you’ve been looking at${tc.length ? ': ' + tc.map(k => catOf(k).name.toLowerCase()).join(' and ') : ''}.` : 'Browse a little and this becomes yours.', why)}${grid(forYou, 'g4')}</section>
    ${(() => { const w = colItems('office').filter((p, i, a) => a.indexOf(p) === i).slice(0, 14); return w.length >= 4 ? `<section class="blk">${head('Dress for work', 'Suits, shirts, blazers, trousers and shoes for the working week. Bulk prices for uniforms and teams.', '<button class="linkbtn" data-a="go" data-v="col-office">See all' + I('right') + '</button>')}${rail(w)}</section>` : ''; })()}
    <section class="blk">${head('Collections', 'Edits for the moments that matter.')}<div class="bento">${S.hub === 'IN' ? bentoTile('wedding', true, 'Lehengas, sherwanis, sarees and jewellery for every function.', 'Shop the edit') + bentoTile('festive', false, 'Kurtas and sets for Diwali, Eid and Sunday.', 'Shop') + bentoTile('diwali', false, 'Diyas, lights and décor for the home.', 'Shop') : S.hub === 'ZA' ? bentoTile('office', true, 'Chinos, shirts, blazers and leather sneakers for the working week.', 'Shop the edit') + bentoTile('school', false, 'Leather school shoes that last the year.', 'Shop') + bentoTile('hotel', false, `Towels and bedding. Bulk prices from ${S.set.t1q} units.`, 'Shop for business') : bentoTile('wedding', true, 'Suits, occasion dresses, heels and gifts for the couple.', 'Shop the edit') + bentoTile('church', false, 'Dresses, shirts and shoes for Sunday.', 'Shop') + bentoTile('hotel', false, `Towels, bedding and cookware. Bulk prices from ${S.set.t1q} units.`, 'Shop for business')}</div></section>
  </div>`;
}

/* one rail per store for what it does best */
function hubRail(L) {
  const R = { ZA: ['When ESCOM goes off', 'Solar lights, power banks and rechargeable fans. Small, light and ready for the next blackout.', p => p.cat === 'tech' && ['solar', 'power'].includes(p.sub), 'c-tech'],
    IN: ['Beauty from India', 'Kajal, lipstick, hair oil and perfume. Tiny parcels, so they cost little to send.', p => p.cat === 'beauty', 'c-beauty'],
    TR: ['For the little ones', 'Party dresses, tracksuits and sets for babies to ten-year-olds.', p => p.cat === 'kids', 'c-kids'] }[S.hub];
  if (!R) return ''; const l = byScore(L.filter(R[2])).slice(0, 14);
  return l.length >= 4 ? `<section class="blk">${head(R[0], R[1], `<button class="linkbtn" data-a="go" data-v="${R[3]}">See all${I('right')}</button>`)}${rail(l)}</section>` : '';
}

/* ---------- home: Taste of Home: see section 6c (coming soon) ---------- */


function baseList(a) {
  const L = live(a.dir || S.dir);
  if (a.kind === 'cat') return L.filter(p => p.cat === a.cat && (!a.sub || p.sub === a.sub));
  if (a.kind === 'col') return colItems(a.id);
  if (a.kind === 'seller') return P.filter(p => p.seller === a.id && !p.oos && !p.custom && regOK(p));
  if (a.kind === 'search') return P.filter(p => !p.oos && !p.custom && p.dir === S.dir && regOK(p) && matches(p, S.q));
  if (a.kind === 'deals') return L.filter(p => p.deal);
  if (a.kind === 'saved') return P.filter(p => S.wish.includes(p.id) && !p.oos && regOK(p));
  return L;
}
function priceBands(list, c) {
  const v = list.map(p => cv(unit(p).deal, c)).sort((a, b) => a - b); if (v.length < 4) return [];
  const q = i => v[Math.floor(v.length * i)], r = x => { const m = Math.pow(10, Math.max(0, String(Math.round(x)).length - 2)); return Math.round(x / m) * m; };
  const a = r(q(.33)), b = r(q(.66));
  return [['lo', `Under ${fmt(a, c)}`, x => x < a], ['mid', `${fmt(a, c)} to ${fmt(b, c)}`, x => x >= a && x <= b], ['hi', `Over ${fmt(b, c)}`, x => x > b]];
}
function applyFilters(list, c) {
  const F = S.filters;
  if (F.size && F.size.length) list = list.filter(p => p.sizes && p.sizes.some(s => F.size.includes(s)));
  if (F.color && F.color.length) list = list.filter(p => p.colors.some(x => F.color.includes(x[0])));
  if (F.deal) list = list.filter(p => p.deal);
  if (F.seller === 'ny') list = list.filter(p => (SELLERS[p.seller] || {}).official); else if (F.seller === 'mk') list = list.filter(p => !(SELLERS[p.seller] || {}).official);
  if (F.price) { const b = priceBands(list.length ? list : [], c).find(x => x[0] === F.price); if (b) list = list.filter(p => b[2](cv(unit(p).deal, c))); }
  const k = S.sort;
  if (k === 'lo') return [...list].sort((a, b) => unit(a).deal - unit(b).deal);
  if (k === 'hi') return [...list].sort((a, b) => unit(b).deal - unit(a).deal);
  if (k === 'best') return [...list].sort((a, b) => b.pop - a.pop);
  if (k === 'new') return [...list].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || score(b) - score(a));
  return byScore(list);
}
function listing(a) {
  const c = curNow(), all = baseList(a), list = applyFilters(all, c), F = S.filters;
  let title = 'Everything', crumbs = [['home', 'Home']], subs = '', banner = '';
  if (a.kind === 'cat') {
    const C = catOf(a.cat); crumbs.push([`c-${a.cat}`, C.name]); title = a.sub ? subName(a.cat, a.sub) : C.name; if (a.sub) crumbs.push([`c-${a.cat}-${a.sub}`, title]);
    if (C.subs) subs = `<div class="subchips" role="group" aria-label="${esc(C.name)} types"><button class="subchip" data-a="go" data-v="c-${a.cat}" aria-pressed="${!a.sub}"><span class="dot" style="background:var(--surface-2)">${I('grid')}</span>All</button>${C.subs.map(([k, n]) => { const p = byScore(live('tr').filter(x => x.cat === a.cat && x.sub === k))[0]; return p ? `<button class="subchip" data-a="go" data-v="c-${a.cat}-${k}" aria-pressed="${a.sub === k}"><span class="dot" style="background:color-mix(in oklab, ${p.colors[0][1]} 18%, var(--tile))">${thumb(p, p.colors[0][1])}</span>${n}</button>` : ''; }).join('')}</div>`;
  } else if (a.kind === 'col') { const k = COLS.find(x => x.id === a.id); title = k ? k.name : 'Collection'; crumbs.push(['', title]); }
  else if (a.kind === 'seller') {
    const s = SELLERS[a.id] || SELLERS.ny, fol = S.follows.includes(a.id); title = s.name; crumbs.push(['', 'Shops'], ['', s.name]);
    banner = `<div class="store-banner fade-in" style="--sb:${s.color}"><span class="avatar">${esc(s.name[0])}</span><div style="min-width:0"><h1>${esc(s.name)}</h1><p class="meta" style="margin:4px 0 0">${esc(s.blurb || '')}</p><div class="facts">${s.official ? `<span class="tag acc">Nyasa202</span>` : '<span class="tag acc">Verified seller</span>'}<span class="meta">${I('pin')}Ships from ${s.from}</span><span class="meta">${I('truck')}On the Nyasa202 weekly flight</span>${s.example ? '<span class="tag">Example shop</span>' : ''}${s.mine ? '<span class="tag">Your shop</span>' : ''}</div></div>${s.mine ? '' : `<button class="btn ${fol ? 'sec' : 'pri'} sm" data-a="follow" data-v="${a.id}">${fol ? I('check') + 'Following' : I('plus') + 'Follow'}</button>`}</div>${sellerTools(a.id)}`;
  }
  else if (a.kind === 'search') { title = `Results for “${esc(S.q)}”`; crumbs.push(['', 'Search']); }
  else if (a.kind === 'deals') { title = 'Flash deals'; crumbs.push(['', title]); }
  else if (a.kind === 'saved') { title = 'Saved'; crumbs.push(['', title]); }
  const nf = (F.size || []).length + (F.color || []).length + (F.price ? 1 : 0) + (F.seller ? 1 : 0);
  const chips = [...(F.size || []).map(v => ['size', v, `Size ${v}`]), ...(F.color || []).map(v => ['color', v, v]), F.price ? ['price', F.price, (priceBands(all, c).find(x => x[0] === F.price) || [0, 'Price'])[1]] : null, F.seller ? ['seller', F.seller, F.seller === 'ny' ? 'Sold by Nyasa202' : 'Marketplace shops'] : null].filter(Boolean);
  const other = a.kind === 'search' ? P.filter(p => p.dir !== S.dir && !p.oos && matches(p, S.q)).length : 0;
  return `<div class="wrap">${banner}
    <nav class="crumbs" aria-label="Breadcrumb">${crumbs.map(([h, t], i) => `${i ? I('right') : ''}${h && i < crumbs.length - 1 ? `<button data-a="go" data-v="${h}">${t}</button>` : `<span>${t}</span>`}`).join('')}</nav>
    ${a.kind === 'seller' ? '' : `<div class="lhead"><h1>${title}</h1><span class="meta num">${list.length} ${list.length === 1 ? 'product' : 'products'}</span></div>`}
    ${subs}
    <div class="fbar" id="fbar"><button class="chip" data-a="filters">${I('filter')}Filters${nf ? ` (${nf})` : ''}</button><button class="chip" data-a="fdeal" aria-pressed="${!!F.deal}">${I('bolt')}Deals</button>${list.filter(p => p.img && p.dir === 'tr').length >= 5 ? `<button class="chip" data-a="deckl">${I('cards')}Swipe these</button>` : ''}${chips.map(([k, v, t]) => `<button class="fchip" data-a="unf" data-k="${k}" data-v="${esc(v)}">${esc(t)}${I('x')}</button>`).join('')}<span class="sp"></span>
      <label class="sr" for="sort">Sort</label><select id="sort" class="pill-select"><option value="rec" ${S.sort === 'rec' ? 'selected' : ''}>Recommended for you</option><option value="best" ${S.sort === 'best' ? 'selected' : ''}>Bestsellers</option><option value="new" ${S.sort === 'new' ? 'selected' : ''}>Newest</option><option value="lo" ${S.sort === 'lo' ? 'selected' : ''}>Price: low to high</option><option value="hi" ${S.sort === 'hi' ? 'selected' : ''}>Price: high to low</option></select></div>
    ${list.length ? grid(list) : `<div class="empty"><h3>${a.kind === 'saved' ? 'Nothing saved yet' : 'No matches'}</h3><p>${a.kind === 'saved' ? 'Tap the heart on anything you like and it waits for you here.' : nf || F.deal ? 'Try removing a filter.' : (a.kind === 'search' && S.dir === 'tr' ? `We don’t stock it in Shop ${HUBS[S.hub].name} yet, but we can find it for you.` : 'Try another word or browse the categories.')}</p>${a.kind === 'search' && S.dir === 'tr' && !nf && !F.deal ? `<button class="btn pri sm" style="margin:0 6px 6px 0" data-a="request" data-v="one" data-q="${esc(S.q)}">${I('sparkle')}Request it from ${HUBS[S.hub].name}</button>` : ''}${a.kind === 'search' ? hubHints(S.q) : ''}${nf || F.deal ? '<button class="btn sec sm" data-a="clearf">Clear filters</button>' : ''}${other ? `<button class="btn pri sm" style="margin-left:6px" data-a="dir" data-v="${S.dir === 'tr' ? 'mw' : 'tr'}" data-keepq="1">See ${other} in ${S.dir === 'tr' ? 'Taste of Home' : 'Shop ' + HUBS[S.hub].name}</button>` : ''}</div>`}
    ${list.length && S.dir === 'tr' && !['saved', 'seller'].includes(a.kind) ? rqMini() : ''}
  </div>`;
}
function filterSheet() {
  const a = S.arg, all = baseList(a), c = curNow(), F = S.filters;
  const sizes = [...new Set(all.flatMap(p => p.sizes || []))], colors = [...new Map(all.flatMap(p => p.colors).map(x => [x[0], x[1]])).entries()], bands = priceBands(all, c);
  const cnt = applyFilters(all, c).length;
  $('#sheet').innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co"><h2>Filters</h2>
    ${sizes.length ? `<div><div class="lbl">Size</div><div class="sizes">${sizes.map(s => `<button class="size" data-a="tf" data-k="size" data-v="${esc(s)}" aria-pressed="${(F.size || []).includes(s)}">${s}</button>`).join('')}</div></div>` : ''}
    ${colors.length > 1 ? `<div><div class="lbl">Colour</div><div class="sws">${colors.map(([n, h]) => `<button class="sw" style="background:${h}" data-a="tf" data-k="color" data-v="${esc(n)}" aria-pressed="${(F.color || []).includes(n)}" aria-label="${esc(n)}" title="${esc(n)}"></button>`).join('')}</div></div>` : ''}
    ${bands.length ? `<div><div class="lbl">Price</div><div class="sizes">${bands.map(b => `<button class="size" data-a="tf" data-k="price" data-v="${b[0]}" aria-pressed="${F.price === b[0]}">${b[1]}</button>`).join('')}</div></div>` : ''}
    <div><div class="lbl">Sold by</div><div class="sizes"><button class="size" data-a="tf" data-k="seller" data-v="ny" aria-pressed="${F.seller === 'ny'}">Nyasa202</button><button class="size" data-a="tf" data-k="seller" data-v="mk" aria-pressed="${F.seller === 'mk'}">Marketplace shops</button></div></div>
    <div class="co-foot"><button class="btn sec" data-a="clearf">Clear all</button><button class="btn pri" data-a="close">Show ${cnt} ${cnt === 1 ? 'product' : 'products'}</button></div></div>`;
}

/* ---------- mobile categories browser ---------- */
function catsView() {
  const tr = S.dir === 'tr', HC = tr ? hubCats() : [], sel = tr ? (S.catSel === '_col' || HC.some(c => c.id === S.catSel) ? S.catSel : (HC[0] || {}).id) : (S.catSel || 'pantry');
  if (!tr) return `<div class="wrap"><div class="page-head"><h1>Categories</h1></div><div class="tiles">${CAT_MW.map(C => { const p = byScore(live('mw').filter(x => x.cat === C.id))[0]; return `<button class="tile" data-a="mwcatgo" data-v="${C.id}"><span class="ci" style="background:color-mix(in oklab, ${p.colors[0][1]} 18%, var(--tile))">${thumb(p, p.colors[0][1])}</span>${C.name}</button>`; }).join('')}</div></div>`;
  const C = CAT.find(c => c.id === sel), L = live('tr');
  return `<div class="wrap"><div class="page-head"><h1>Categories</h1></div>
    <div class="cb2"><div class="rail-l" role="group" aria-label="Departments">${HC.map(c => `<button data-a="catsel" data-v="${c.id}" aria-pressed="${c.id === sel}">${c.name}</button>`).join('')}<button data-a="catsel" data-v="_col" aria-pressed="${sel === '_col'}">Occasions</button></div>
    <div class="pane">${sel === '_col'
      ? `<div class="tiles">${COLS.map(k => { const p = colItems(k.id)[0]; return p ? `<button class="tile" data-a="go" data-v="col-${k.id}"><span class="ci" style="background:color-mix(in oklab, ${p.colors[0][1]} 18%, var(--tile))">${thumb(p, p.colors[0][1])}</span>${k.name}</button>` : ''; }).join('')}</div>`
      : `<button class="btn sec sm" data-a="go" data-v="c-${C.id}" style="justify-self:start">All ${C.name.toLowerCase()}${I('right')}</button><div class="tiles">${C.subs.map(([k, n]) => { const p = byScore(L.filter(x => x.cat === C.id && x.sub === k))[0]; return p ? `<button class="tile" data-a="go" data-v="c-${C.id}-${k}"><span class="ci" style="background:color-mix(in oklab, ${p.colors[0][1]} 18%, var(--tile))">${thumb(p, p.colors[0][1])}</span>${n}</button>` : ''; }).join('')}</div>`}</div></div></div>`;
}

/* ---------- search suggestions ---------- */
let sugIdx = -1;
const TRENDS = ['suit', 'blazer', 'wedding dress', 'jeans', 'heels', 'tie', 'sneakers', 'towels'];
function renderSuggest() {
  const box = $('#suggest'), q = S.q.trim(), c = curNow();
  if (!q) {
    box.innerHTML = `${PZ.searches.length ? `<div class="sg-h">Recent</div><div class="sg-chips">${PZ.searches.map(s => `<button class="chip" data-a="dosearch" data-v="${esc(s)}">${I('clock')}${esc(s)}</button>`).join('')}</div>` : ''}
      <div class="sg-h">Trending now</div><div class="sg-chips">${TRENDS.map(s => `<button class="chip" data-a="dosearch" data-v="${s}">${s}</button>`).join('')}</div>
      <div class="sg-h">Departments</div><div class="sg-chips">${(S.dir === 'tr' ? CAT : CAT_MW).map(C => `<button class="chip" data-a="go" data-v="c-${C.id}">${C.name}</button>`).join('')}</div>`;
    box.hidden = false; return;
  }
  const ql = q.toLowerCase();
  const subs = S.dir === 'tr' ? CAT.flatMap(C => C.subs.filter(s => s[1].toLowerCase().includes(ql) || C.name.toLowerCase().includes(ql)).map(s => [C, s])).slice(0, 3) : [];
  const shops = Object.entries(SELLERS).filter(([k, s]) => s.name.toLowerCase().includes(ql)).slice(0, 2);
  const hits = byScore(P.filter(p => p.dir === S.dir && !p.oos && !p.custom && regOK(p) && matches(p, q))).slice(0, 5), other = P.filter(p => p.dir !== S.dir && !p.oos && matches(p, q)).length;
  box.innerHTML = `<button class="sug" data-a="dosearch" data-v="${esc(q)}"><span class="th" style="background:var(--surface-2)">${I('search')}</span><span><b style="font-weight:620">Search for “${esc(q)}”</b><small>${hits.length ? 'See all results' : 'No exact matches yet'}</small></span></button>`
    + subs.map(([C, s]) => `<button class="sug" data-a="go" data-v="c-${C.id}-${s[0]}"><span class="th" style="background:var(--surface-2)">${I('grid')}</span><span><b style="font-weight:620">${s[1]}</b><small>in ${C.name}</small></span></button>`).join('')
    + shops.map(([k, s]) => `<button class="sug" data-a="go" data-v="s-${k}"><span class="th" style="background:${s.color};color:#fff;font-weight:750">${esc(s.name[0])}</span><span><b style="font-weight:620">${esc(s.name)}</b><small>Shop</small></span></button>`).join('')
    + hits.map(p => `<button class="sug" data-a="open" data-id="${p.id}"><span class="th" style="background:color-mix(in oklab, ${p.colors[0][1]} 16%, var(--tile))">${thumb(p, p.colors[0][1])}</span><span><b style="font-weight:620">${esc(p.name)}</b><small class="num">${fmt(cv(unit(p).deal, c), c)}</small></span></button>`).join('')
    + hubHints(q, 'sug')
    + (other ? `<button class="sug" data-a="dir" data-v="${S.dir === 'tr' ? 'mw' : 'tr'}" data-keepq="1"><span class="th" style="background:var(--surface-2)">${I('swap')}</span><span><b style="font-weight:620">${other} more in ${S.dir === 'tr' ? 'Taste of Home' : 'Shop ' + HUBS[S.hub].name}</b><small>Switch direction</small></span>${I('right', 'go')}</button>` : '')
    + (S.dir === 'tr' ? `<button class="sug" data-a="request" data-v="one" data-q="${esc(q)}"><span class="th" style="background:color-mix(in oklab, var(--accent) 12%, var(--surface));color:var(--accent)">${I('sparkle')}</span><span><b style="font-weight:620">Request “${esc(q)}” from ${HUBS[S.hub].name}</b><small>We find it and send you a price</small></span>${I('right', 'go')}</button>` : '');
  box.hidden = false;
}

/* ===================== 4. product sheet, stories, bag, checkout, account ===================== */
function recSize(p) {
  if (!p.sizes) return null; const f = S.fit;
  const up = (f.pref === 'relaxed' ? 1 : 0) + (p.fit === 'slim' ? 1 : 0);
  const step = (arr, v) => { const i = arr.indexOf(v); return i < 0 ? null : arr[clamp(i + up, 0, arr.length - 1)]; };
  const k = p.szk, t = f.top;
  const m = { W: () => step(SZ.W, t === 'XXL' ? 'XL' : t), M: () => step(SZ.M, t === 'XS' ? 'S' : t), MS: () => step(SZ.MS, { XS: '46', S: '46', M: '48', L: '50', XL: '52', XXL: '54' }[t]), WN: () => step(SZ.WN, f.dress), MJ: () => step(SZ.MJ, f.waist), SH: () => SZ.SH.includes(f.shoe) ? f.shoe : null, MSH: () => SZ.MSH.includes(f.shoe) ? f.shoe : null, U: () => SZ.U.reduce((a, b) => Math.abs(b - f.shoe) < Math.abs(a - f.shoe) ? b : a), AB: () => f.height < 160 ? '52' : f.height < 168 ? '54' : f.height < 176 ? '56' : '58', R: () => ['XS', 'S', 'M'].includes(t) ? 'S/M' : 'L/XL' }[k];
  const s = m ? m() : null;
  return s ? { size: s, why: p.fit === 'slim' ? 'Slim cut, so we went one size up from your usual.' : f.pref === 'relaxed' ? 'One size up for the relaxed fit you prefer.' : 'Matches your fit profile.' } : null;
}
const SIZE_GUIDE = { W: [['XS', '80–84', '62–66'], ['S', '84–88', '66–70'], ['M', '88–94', '70–76'], ['L', '94–100', '76–82'], ['XL', '100–106', '82–88']], M: [['S', '88–94', '74–80'], ['M', '94–100', '80–86'], ['L', '100–106', '86–92'], ['XL', '106–112', '92–98'], ['XXL', '112–118', '98–104']] };
const wearable = p => p && p.dir === 'tr' && p.cat !== 'kids' && !p.custom && !!mirrorParts(p);
function lookFor(p) {
  const g = p.cat === 'men' || p.sub === 'mshoes' || (p.sub === 'watches' && p.id === 'tr-casio') ? 'm' : (['women', 'modest'].includes(p.cat) || ['heels', 'handbags', 'jewellery'].includes(p.sub)) ? 'w' : null;
  if (!g || p.dir !== 'tr') return [];
  const want = g === 'w' ? [['shoes', 'heels'], ['shoes', 'handbags'], ['acc', 'jewellery'], ['women', 'dresses']] : [['shoes', 'mshoes'], ['acc', 'ties'], ['men', 'shirts'], ['acc', 'watches']];
  return want.filter(([c, s]) => !(p.cat === c && p.sub === s)).map(([c, s]) => byScore(live('tr').filter(x => x.cat === c && x.sub === s))[0]).filter(Boolean).slice(0, 3);
}
function openProduct(id, from, ci) {
  const p = byId(id); if (!p) return;
  track('view', p); closeMega(); $('#suggest').hidden = true;
  const r = recSize(p);
  const go = instant => { S.pm = { id, ci: ci != null ? +ci : 0, size: p.sizes ? (r && p.sizes.includes(r.size) ? r.size : p.sizes[Math.min(1, p.sizes.length - 1)]) : null, qty: 1 }; renderPM(); showModal('wide', instant); };
  const src = from && from.querySelector ? from.querySelector('.art svg, .art img') : null;
  if (document.startViewTransition && src && !reduced() && !$('#modal').classList.contains('open')) {
    src.style.viewTransitionName = 'pmart'; document.body.classList.add('vt');
    try {
      const t = document.startViewTransition(() => { src.style.viewTransitionName = ''; go(true); const dst = $('#pmg .slide svg, #pmg .slide img'); if (dst) dst.style.viewTransitionName = 'pmart'; });
      t.finished.finally(() => { const dst = $('#pmg .slide svg, #pmg .slide img'); if (dst) dst.style.viewTransitionName = ''; $('#modal').classList.remove('instant'); document.body.classList.remove('vt'); });
    } catch (e) { src.style.viewTransitionName = ''; document.body.classList.remove('vt'); go(); }
  } else go();
}
function renderPM() {
  const p = byId(S.pm.id), c = curNow(p.dir), u = unit(p), co = p.colors[S.pm.ci] || p.colors[0], s = S.set, q = S.pm.qty;
  const l = lineAmt(p, q, c), each = cv(p.dir === 'mw' ? u.price : u.deal, c), wish = S.wish.includes(p.id), sel = SELLERS[p.seller] || SELLERS.ny, rs = recSize(p);
  const slides = p.img ? p.img.map((src, i) => `<div class="slide phs"><img class="ph${/#[12]$/.test(src) ? ' dz d' + src.slice(-1) : ''}" src="${src}" alt="${esc(p.name)}${i ? ', another view' : ''}" ${i ? 'loading="lazy"' : ''} decoding="async"></div>`) : [`<div class="slide">${thumb(p, co[1])}</div>`, `<div class="slide zoom">${thumb(p, co[1], true)}</div>`];
  if (wearable(p)) slides.push(`<div class="slide onyou"><div class="mini">${stageHTML(withProduct(p.id, S.pm.ci), 190)}</div><span class="cap">On ${PHOTO && S.mir.mode === 'photo' ? 'you' : 'your model'} · <button class="linkbtn" style="display:inline;padding:0;color:var(--accent)" data-a="tryon">Open the Mirror</button></span></div>`);
  const rung = (from, to, pct) => { const on = q >= from && (to == null || q < to); return `<div class="rung ${on ? 'on' : ''}"><b>${fmt(rnd(each * (1 - pct / 100), c), c)}</b>${to ? `${from}–${to - 1}` : `${from}+`}${pct ? ` · ${pct}% off` : ' each'}</div>`; };
  const nextT = q < s.t1q ? [s.t1q - q, s.t1p] : q < s.t2q ? [s.t2q - q, s.t2p] : null;
  const f = p.dir === 'tr' ? flight(hubOf(p)) : null, b = S.batch[S.dest], r = REG[S.region];
  const dlv = p.dir === 'tr'
    ? `<div class="r">${I('truck')}<span><b>Ready to collect ${range(f.from, f.to)}</b><small>${pickTowns(r)} or door delivery · order within <span class="num" data-cd="flight">${countdown(f.cutoff)}</span> for the ${wday(f.dep)} flight</small></span></div><div class="r">${I('camera')}<span><b>Checked and photographed</b><small>We send you a photo of your item before it ships.</small></span></div><div class="r">${I('shield')}<span><b>Buyer protection</b><small>Wrong or damaged item? You get a replacement or your money back.</small></span></div>`
    : `<div class="r">${I('clock')}<span><b>Coming soon to ${DEST[S.dest].city}</b><small class="num">${b[0]} of ${b[1]} people waiting. The city opens at ${b[1]}.</small></span></div><div class="r">${I('plane')}<span><b>Batched to your city</b><small>Orders to the same city fly together, so delivery costs less. About ${DEST[S.dest].eta}.</small></span></div>${S.waitlist ? '' : `<div class="r">${I('bell')}<span><b>Be first in line</b><small><button class="linkbtn" style="display:inline;padding:0;color:var(--accent)" data-a="waitlist">Join the waitlist</button> and we’ll tell you the day it opens.</small></span></div>`}`;
  const look = lookFor(p), sim = byScore(live(p.dir).filter(x => x.id !== p.id && (x.sub === p.sub || x.cat === p.cat))).slice(0, 8);
  const guide = SIZE_GUIDE[p.szk];
  $('#sheet').innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button>
  <div class="pm"><div class="pm-g" id="pmg" style="--pc:${co[1]}">${badges(p)}<div class="pm-slides" id="pmslides">${slides.join('')}</div>${p.dir === 'tr' ? `<button class="ib pm-share" data-a="statuscard" aria-label="Share to WhatsApp Status">${I('share')}</button>` : ''}<div class="gdots">${slides.map((_, i) => `<button data-a="slide" data-v="${i}" class="${i ? '' : 'on'}" aria-label="Image ${i + 1}"></button>`).join('')}</div></div>
  <div class="pm-info">
    <div class="sellerrow"><span class="av" style="background:${sel.color}">${esc(sel.name[0])}</span><span>${sel.official ? 'Sold by' : 'Sold by'} <button class="linkbtn" style="padding:0;display:inline;color:var(--ink);font-weight:650" data-a="go" data-v="s-${p.seller}">${esc(sel.name)}</button>${sel.official ? '' : ' · fulfilled by Nyasa202'}</span></div>
    ${p.brand ? `<div class="pm-brand">${esc(p.brand)}</div>` : ''}<h2>${esc(p.name)}</h2>
    <div class="pm-price"><span class="price">${fmt(each, c)}</span>${p.dir === 'mw' ? '<span class="tag acc">Expected price</span>' : ''}${p.deal && p.dir !== 'mw' ? `<span class="was">${fmt(cv(u.price, c), c)}</span><span class="tag acc">Deal ends in <span class="num" data-cd="midnight">--:--</span></span>` : ''}</div>
    <p class="desc">${esc(p.desc)}</p>${p.custom ? `<div class="note">${I('sparkle')}<span>Your custom request ${p.rq}. Found for you, with delivery included.</span></div>` : ''}
    ${p.colors.length > 1 ? `<div><div class="lbl">Colour <b>${esc(co[0])}</b></div><div class="sws">${p.colors.map((cc, i) => `<button class="sw" style="background:${cc[1]}" data-a="pmc" data-v="${i}" aria-pressed="${i === S.pm.ci}" aria-label="${esc(cc[0])}"></button>`).join('')}</div></div>` : ''}
    ${p.sizes ? `<div><div class="lbl">Size <span><b>${S.pm.size}</b>${guide ? ` · <button class="linkbtn" data-a="sizeguide">${I('ruler')}Size guide</button>` : ''}</span></div><div class="sizes">${p.sizes.map(z => `<button class="size" data-a="pms" data-v="${z}" aria-pressed="${z === S.pm.size}">${z}${rs && rs.size === z ? '<span class="yours">Your size</span>' : ''}</button>`).join('')}</div>
      <div class="note" style="margin-top:8px">${I('user')}<span>${rs ? esc(rs.why) : 'Add your sizes once and we’ll suggest the right fit.'} <button class="linkbtn" style="display:inline;padding:0;color:var(--accent)" data-a="go" data-v="account" data-scroll="fit">${rs ? 'Edit fit profile' : 'Set up'}</button></span></div>
      <div id="sg" hidden>${guide ? `<table class="sizetbl"><thead><tr><th>Size</th><th>Chest, cm</th><th>Waist, cm</th></tr></thead><tbody>${guide.map(g => `<tr><td>${g[0]}</td><td>${g[1]}</td><td>${g[2]}</td></tr>`).join('')}</tbody></table>` : ''}</div></div>` : ''}
    ${p.dir === 'mw' ? '' : `<div><div class="lbl">Quantity <b class="num">${q} · ${fmt(l.amt, c)}</b></div><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div class="qty lg"><button data-a="pmq" data-v="-1" aria-label="One fewer">${I('minus')}</button><span class="num">${q}</span><button data-a="pmq" data-v="1" aria-label="One more">${I('plus')}</button></div>${p.dir === 'tr' && q < s.t1q ? `<button class="chip" data-a="pmq" data-v="${s.t1q - q}">Make it ${s.t1q}</button>` : ''}</div></div>`}
    ${p.dir === 'tr' && (S.acct === 'business' || q > 1) ? `<div><div class="ladder">${rung(1, s.t1q, 0)}${rung(s.t1q, s.t2q, s.t1p)}${rung(s.t2q, null, s.t2p)}</div><div class="hint" style="margin-top:8px">${nextT ? `Add ${nextT[0]} more to save ${nextT[1]}% on this item` : `Top bulk price unlocked. You save ${fmt(rnd(l.full - l.amt, c), c)}.`}</div></div>` : ''}
    <div class="dlv">${dlv}</div>${pmExtras(p)}
    <div class="pm-cta">${p.dir === 'mw' ? `<button class="btn pri press" data-a="notify" data-id="${p.id}" aria-pressed="${S.notify.includes(p.id)}">${I('bell')}${S.notify.includes(p.id) ? 'We’ll let you know' : 'Notify me'}</button>` : `<button class="btn pri press" data-a="pmadd" id="pmadd">${I('bag')}Add to bag · ${fmt(l.amt, c)}</button>`}${wearable(p) ? `<button class="btn sec press" data-a="tryon">${I('hanger')}Try on</button>` : ''}<button class="ib heart ${wish ? 'on' : ''}" style="position:static;border:1px solid var(--line)" data-a="wish" data-id="${p.id}" aria-label="Save" aria-pressed="${wish}">${I('heart')}</button></div>
  </div></div>
  <div class="pm-more">${look.length ? `<div><h3>Complete the look</h3>${rail(look)}</div>` : ''}${sim.length ? `<div><h3>You may also like</h3>${rail(sim)}</div>` : ''}</div>
  <div class="sticky-buy"><div class="p"><small>${p.dir === 'mw' ? 'Expected price' : isZW() ? 'Price, duty included' : 'Delivered price'}</small><span class="price" style="font-size:19px">${fmt(p.dir === 'mw' ? each : l.amt, c)}</span></div>${wearable(p) ? `<button class="ib" style="border:1px solid var(--line)" data-a="tryon" aria-label="Try on">${I('hanger')}</button>` : ''}${p.dir === 'mw' ? `<button class="btn pri press" data-a="notify" data-id="${p.id}" aria-pressed="${S.notify.includes(p.id)}">${I('bell')}${S.notify.includes(p.id) ? 'We’ll let you know' : 'Notify me'}</button>` : `<button class="btn pri press" data-a="pmadd">${I('bag')}Add to bag</button>`}</div>`;
  const sl = $('#pmslides');
  if (sl) sl.addEventListener('scroll', () => { const i = Math.round(sl.scrollLeft / sl.clientWidth); $$('.gdots button').forEach((d, k) => d.classList.toggle('on', k === i)); }, { passive: true });
  tickAll();
}

/* ---------- overlays ---------- */
let lastFocus = null;
function showModal(kind, instant) {
  if (!$('#modal').classList.contains('open')) lastFocus = document.activeElement;
  $('#sheet').className = 'sheet' + (kind === 'narrow' ? ' narrow' : kind === 'mid' ? ' mid' : kind === 'wide' && isPhone() ? ' full' : '');
  if (instant) $('#modal').classList.add('instant');
  $('#modal').classList.add('open'); $('#modal').setAttribute('aria-hidden', 'false'); $('#scrim').classList.add('on'); document.body.classList.add('locked');
  $('#sheet').scrollTop = 0; setTimeout(() => { $('#sheet .x')?.focus({ preventScroll: true }); if (!instant) $('#modal').classList.remove('instant'); }, 60);
}
function closeAll(keepHash) {
  $('#modal').classList.remove('open', 'instant'); $('#modal').setAttribute('aria-hidden', 'true');
  $('#cart').classList.remove('open'); $('#cart').setAttribute('aria-hidden', 'true');
  $('#scrim').classList.remove('on'); document.body.classList.remove('locked'); closePop();
  const wasP = !!S.pm; S.pm = null; S.co = null; S.rq = null; S.wl = null; S.mk = null; S.av = null;
  if (wasP && !keepHash && location.hash.startsWith('#p-')) closeProductNav();
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}

/* ---------- stories ---------- */
let SV = null, svRaf = 0;
function openStory(id) {
  const order = COLS.filter(k => colItems(k.id).length >= 3).map(k => k.id);
  SV = { order, ci: Math.max(0, order.indexOf(id)), i: 0, t0: performance.now(), paused: 0 };
  $('#sv').classList.add('open'); $('#sv').setAttribute('aria-hidden', 'false'); document.body.classList.add('locked');
  renderStory(); cancelAnimationFrame(svRaf); svRaf = requestAnimationFrame(storyTick); buzz('light');
}
function renderStory() {
  const id = SV.order[SV.ci], k = COLS.find(x => x.id === id), items = colItems(id).slice(0, 5), p = items[SV.i], c = curNow('tr');
  if (!S.seenStories.includes(id)) { S.seenStories.push(id); save(); }
  $('#sv').innerHTML = `<div class="sv-card" style="background:color-mix(in oklab, ${p.colors[0][1]} 70%, #0B1F22)">
    <div class="sv-bars">${items.map((_, j) => `<span><i style="width:${j < SV.i ? 100 : 0}%"></i></span>`).join('')}</div>
    <div class="sv-top"><span>${esc(k.name)}</span><button class="x2" data-a="svclose" aria-label="Close">${I('x')}</button></div>
    <div class="sv-art">${thumb(p, p.colors[0][1])}</div>
    <div class="sv-tap"><button data-a="svprev" aria-label="Previous"></button><button data-a="svnext" aria-label="Next"></button></div>
    <div class="sv-bot"><div style="font-size:13px;opacity:.85">${esc((SELLERS[p.seller] || {}).name || 'Nyasa202')}</div><h3>${esc(p.name)}</h3><div class="price" style="font-size:22px">${fmt(cv(unit(p).deal, c), c)}</div>
      <div style="display:flex;gap:8px"><button class="btn pri" style="flex:1" data-a="svshop" data-id="${p.id}">Shop this</button><button class="btn" style="background:rgba(255,255,255,.16);color:#fff" data-a="svall" data-v="${id}">See all</button></div></div></div>`;
  SV.t0 = performance.now();
}
function storyTick(t) {
  if (!SV) return;
  const dur = 4800, bar = $$('#sv .sv-bars i')[SV.i];
  if (SV.paused) SV.t0 += t - (SV.last || t);
  SV.last = t;
  const k = clamp((t - SV.t0) / dur, 0, 1); if (bar) bar.style.width = (k * 100) + '%';
  if (k >= 1 && !reduced()) storyStep(1);
  svRaf = requestAnimationFrame(storyTick);
}
function storyStep(d) {
  const n = colItems(SV.order[SV.ci]).slice(0, 5).length;
  SV.i += d;
  if (SV.i >= n) { SV.ci++; SV.i = 0; if (SV.ci >= SV.order.length) { closeStory(); return; } }
  if (SV.i < 0) { SV.ci = Math.max(0, SV.ci - 1); SV.i = 0; }
  renderStory(); buzz('light');
}
function closeStory() { SV = null; cancelAnimationFrame(svRaf); $('#sv').classList.remove('open'); $('#sv').setAttribute('aria-hidden', 'true'); document.body.classList.remove('locked'); if (S.view === 'home') { const st = $('.stories'); if (st) st.outerHTML = storiesRow(); } }

/* ---------- bag ---------- */
const sameLine = (a, b) => a.id === b.id && a.ci === b.ci && a.size === b.size;
function addToCart(id, ci, size, qty, fromEl) {
  if ((byId(id) || {}).dir === 'mw') { H.notify({ dataset: { id } }); return; }
  const p = byId(id), d = p.dir, line = { id, ci, size, qty }, list = S.cart[d];
  const ex = list.find(l => sameLine(l, line)); if (ex) ex.qty += qty; else list.push(line);
  save(); fly(fromEl, p, ci); track('add', p); buzz('medium');
  setTimeout(() => { renderHeader(); ['#cartbtn', '#tabbar [data-a=cart]'].forEach(s => { const b = $(s); if (b) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } }); if ($('#cart').classList.contains('open')) renderCart(); }, reduced() ? 0 : 560);
  const pct = p.dir === 'tr' ? tierPct((ex || line).qty) : 0;
  toast(pct ? `Added. Bulk price applied: ${pct}% off` : `${p.dir === 'mw' ? 'Pre-ordered' : 'Added'} ${esc(p.name)}`, 'bag', { label: 'View bag', a: 'cart' });
}
function renderCart() {
  const d = S.dir, c = curNow(d), items = S.cart[d], t = cartTotals(d, c), s = S.set, hs = d === 'tr' ? [...new Set(items.map(l => hubOf(byId(l.id))))] : [], f = d === 'tr' ? flight(hs[0] || S.hub) : null;
  const otherD = d === 'tr' ? 'mw' : 'tr', otherN = S.cart[otherD].reduce((a, b) => a + b.qty, 0);
  const groups = {}; items.forEach((it, i) => { const p = byId(it.id); if (!p) return; (groups[p.seller] = groups[p.seller] || []).push([it, i, p]); });
  const lines = Object.entries(groups).map(([sk, arr]) => `<div class="grp">${I(SELLERS[sk] && !SELLERS[sk].official ? 'store' : 'shield')}${esc((SELLERS[sk] || SELLERS.ny).name)}</div>` + arr.map(([it, i, p]) => {
    const co = p.colors[it.ci] || p.colors[0], l = lineAmt(p, it.qty, c);
    const nx = d === 'tr' ? (it.qty < s.t1q ? [s.t1q - it.qty, s.t1p] : it.qty < s.t2q ? [s.t2q - it.qty, s.t2p] : null) : null;
    return `<div class="line"><button class="th" style="background:color-mix(in oklab, ${co[1]} 16%, var(--tile))" data-a="open" data-id="${p.id}" aria-label="${esc(p.name)}">${thumb(p, co[1])}</button>
      <div style="min-width:0"><div class="nm">${esc(p.name)}</div><div class="vr">${[p.colors.length > 1 ? co[0] : '', it.size].filter(Boolean).join(' · ') || 'One size'}</div>
      ${l.pct ? `<div class="vr" style="color:var(--leaf);font-weight:650">Bulk price, ${l.pct}% off</div>` : nx && nx[0] <= 4 ? `<div class="vr" style="color:var(--accent);font-weight:600">${nx[0]} more for ${nx[1]}% off</div>` : ''}
      <div class="lr"><div class="qty"><button data-a="cq" data-i="${i}" data-v="-1" aria-label="One fewer">${it.qty === 1 ? I('trash') : I('minus')}</button><span>${it.qty}</span><button data-a="cq" data-i="${i}" data-v="1" aria-label="One more">${I('plus')}</button></div><b class="num">${fmt(l.amt, c)}</b></div>${d === 'tr' ? swapHint(p, it, i, c) : ''}</div></div>`;
  }).join('')).join('');
  const extras = items.length ? byScore(live(d).filter(p => !items.some(l => l.id === p.id) && !p.sizes && unit(p).deal < 25)).slice(0, 3) : [];
  const freeTxt = d === 'tr' && S.perkDoor ? 'Door delivery is free with your avatar perk' : t.toFree > 0 ? `${fmt(t.toFree, c)} more for free ${d === 'tr' ? 'door delivery' : 'delivery'}` : `Free ${d === 'tr' ? 'door delivery' : 'delivery'} unlocked`;
  $('#cart').innerHTML = `<div class="dh"><div><h3>Your bag</h3><div class="meta">${d === 'tr' ? (hs.length > 1 ? `${I('globe')}From ${hs.map(k => HUBS[k].name).join(' and ')}. Each ships on its own weekly run.` : `${I(f.mode === 'truck' ? 'truck' : 'plane')}Ships on the ${wday(f.dep)} ${f.mode} to ${REG[S.region].city}`) : `${I('clock')}Taste of Home is coming soon`}</div></div><button class="ib" data-a="close" aria-label="Close bag">${I('x')}</button></div>
  <div class="db">${items.length ? lines : `<div class="empty" style="margin-top:20px"><h3>Your bag is empty</h3><p>${d === 'tr' ? 'Flash deals reset at midnight.' : 'Taste of Home opens soon. Join the waitlist and you’ll hear first.'}</p>${d === 'tr' ? '<button class="btn pri sm" data-a="go" data-v="deals">Browse deals</button>' : '<button class="btn pri sm" data-a="waitlist">Join the waitlist</button>'}</div>`}
  ${extras.length ? `<div class="grp" style="margin-top:6px">${I('sparkle')}Add a little extra</div>${extras.map(p => `<div class="line"><span class="th" style="background:color-mix(in oklab, ${p.colors[0][1]} 16%, var(--tile));width:56px;height:56px">${thumb(p, p.colors[0][1])}</span><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;min-width:0"><span style="min-width:0"><div class="nm">${esc(p.name)}</div><div class="vr num">${fmt(cv(unit(p).deal, c), c)}</div></span><button class="add" style="width:36px;height:36px" data-a="quick" data-id="${p.id}" aria-label="Add ${esc(p.name)}">${I('plus')}</button></div></div>`).join('')}` : ''}
  ${otherN ? `<button class="chip" style="align-self:flex-start" data-a="dir" data-v="${otherD}" data-stay="1">${I('swap')}${otherN} ${otherN === 1 ? 'item' : 'items'} in your ${otherD === 'tr' ? 'Shop Turkey' : 'Taste of Home'} bag</button>` : ''}</div>
  ${items.length ? `<div class="df">${d === 'tr' ? bagByNote(items) : ''}${S.region === 'ZW' && d === 'tr' ? poolMini(t, c) : `<div class="prog">${freeTxt}<div class="bar"><i style="width:${Math.min(100, t.sub / t.freeAt * 100)}%"></i></div></div>`}
    <div class="sumrow"><span>${S.region === 'ZW' && d === 'tr' ? 'Subtotal, import duty included' : 'Subtotal, delivery to pickup included'}</span><span>${fmt(t.sub, c)}</span></div>${S.region === 'ZW' && d === 'tr' && t.del ? `<div class="sumrow"><span>${delName(t)}</span><span>${fmt(t.del, c)}</span></div>` : ''}${t.save > 0 ? `<div class="sumrow save"><span>You save</span><span>${fmt(t.save, c)}</span></div>` : ''}
    <div class="sumrow tot"><span>Total</span><span>${fmt(t.total, c)}</span></div><button class="btn pri full press" data-a="checkout">${I('lock')}Checkout</button>${d === 'tr' ? `<button class="btn sec full press" data-a="askpay">${I('gift')}Ask family abroad to pay</button>` : ''}<div class="note" style="justify-content:center">${I('shield')}<span>Test mode. No money moves.</span></div></div>` : ''}`;
}
function openCart() { closeMega(); closePop(); renderCart(); $('#cart').classList.add('open'); $('#cart').setAttribute('aria-hidden', 'false'); $('#scrim').classList.add('on'); document.body.classList.add('locked'); buzz('light'); setTimeout(() => $('#cart .ib')?.focus({ preventScroll: true }), 60); }

/* ---------- checkout ---------- */
function startCheckout() {
  const d = S.dir, r = REG[S.region];
  S.co = { step: 0, dir: d, payer: 'local', method: d === 'tr' ? r.pay[0][0] : 'card', del: 'pickup', pickup: r.pickups[0][0], name: 'Chikondi Banda', phone: r.phone, city: r.door.split(',')[0], area: 'Area 18, plot 214', mm: r.phone,
    cname: 'Grace Mbewe', cphone: '+44 7700 900123', addr: '14 Grove Road', town: DEST[S.dest].city, zip: 'LE2 1AB', card: '4242 4242 4242 4242', exp: '12 / 28', cvc: '123', err: {} };
  $('#cart').classList.remove('open'); renderCO(); showModal('narrow');
}
const payCur = () => { const co = S.co, c = curNow(co.dir); if (co.dir === 'tr') return co.payer === 'local' ? (S.region === 'ZW' ? 'USD' : 'MWK') : (['MWK', 'INR', 'ZAR'].includes(c) ? 'USD' : c); return c === 'MWK' ? 'USD' : c; };
const fld = (k, label, type = 'text', wide) => `<div class="fld ${wide ? 'wide' : ''}"><label for="co-${k}">${label}</label><input id="co-${k}" data-co="${k}" type="${type}" value="${esc(S.co[k])}" autocomplete="off">${S.co.err[k] ? `<span class="err">${S.co.err[k]}</span>` : ''}</div>`;
const stepsBar = n => `<div class="steps">${['Delivery', 'Payment', 'Review'].map((x, i) => `${i ? '<span class="sep"></span>' : ''}<span class="${i === n ? 'on' : i < n ? 'done' : ''}"><i>${i < n ? '✓' : i + 1}</i>${x}</span>`).join('')}</div>`;
const shipIssues = () => S.co.dir !== 'mw' ? [] : S.cart.mw.map(l => byId(l.id)).filter(p => p && p.ships && !p.ships.includes(S.dest));
const mobileMethod = m => !['card', 'bank', 'cash', 'zimswitch'].includes(m);
function renderCO() {
  const co = S.co, d = co.dir, pc = payCur(), t = cartTotals(d, pc, coOpts(co)), r = REG[S.region];
  let body = '';
  if (co.step === 0) {
    if (d === 'tr') {
      const td = cartTotals(d, pc, { door: true });
      body = `<div class="opts">${r.pickups.map(([k, n, s]) => `<label class="opt"><input type="radio" name="del" data-co="pickup" value="${k}" ${co.del === 'pickup' && co.pickup === k ? 'checked' : ''}><span class="oi">${I('pin')}</span><span><b>${n}</b><small>${s}</small></span><span class="r">${pickLabel(k, pc)}</span></label>`).join('')}
        <label class="opt"><input type="radio" name="del" data-co="del" value="door" ${co.del === 'door' ? 'checked' : ''}><span class="oi">${I('truck')}</span><span><b>Door delivery</b><small>${r.door}${S.perkDoor ? ' · free with your avatar perk' : ''}</small></span><span class="r num">${S.region === 'ZW' ? fmt(cartTotals(d, pc, { door: true }).del, pc) : td.del ? fmt(td.del, pc) : 'Free'}</span></label></div>
        <div class="fields">${fld('name', 'Who collects it')}${fld('phone', 'Their phone, for the pickup SMS', 'tel')}${co.del === 'door' ? fld('city', 'Town') + fld('area', 'Area and plot') : ''}</div>`;
    } else {
      const bad = shipIssues();
      body = `<div class="fields"><div class="fld wide"><label for="co-dest">Deliver to</label><select id="co-dest" data-co="dest">${Object.entries(DEST).map(([k, x]) => `<option value="${k}" ${S.dest === k ? 'selected' : ''}>${x.name} · ${x.city} batch</option>`).join('')}</select></div>${fld('cname', 'Full name')}${fld('cphone', 'Phone', 'tel')}${fld('addr', 'Street address', 'text', true)}${fld('town', 'Town or city')}${fld('zip', 'Postcode')}</div>
        ${bad.length ? `<div class="testnote" style="background:color-mix(in oklab, var(--danger) 12%, var(--surface))">${I('info')}<span>${bad.map(p => esc(p.name)).join(', ')} can’t ship to ${DEST[S.dest].name} yet.</span><button class="btn sec sm" style="margin-left:auto" data-a="cofix">Remove</button></div>` : ''}`;
    }
    body += `<div class="note">${I('info')}<span>Sample details are filled in so you can click straight through.</span></div>`;
  } else if (co.step === 1) {
    const cardF = `<div class="fields">${fld('card', 'Card number')}${fld('exp', 'Expiry')}${fld('cvc', 'Security code')}<div class="fld"><label for="co-chg">Charged in</label><input id="co-chg" value="${CUR[pc].name}" disabled></div></div>`;
    if (d === 'tr') {
      body = `<div><div class="lbl">Who is paying?</div><div class="seg" role="group" aria-label="Who is paying"><button data-a="copayer" data-v="local" aria-pressed="${co.payer === 'local'}">${I('pin')}I’m in ${r.name}</button><button data-a="copayer" data-v="abroad" aria-pressed="${co.payer === 'abroad'}">${I('globe')}Paying from abroad</button></div></div>${lpNote(co)}`;
      if (co.payer === 'local') body += `<div class="opts">${r.pay.map(([k, ic, n, s]) => `<label class="opt"><input type="radio" name="pm" data-co="method" value="${k}" ${co.method === k ? 'checked' : ''}><span class="oi">${I(ic)}</span><span><b>${n}</b><small>${s}</small></span></label>`).join('')}</div>`
        + (co.method === 'bank' ? `<div class="panel" style="padding:14px;display:grid;gap:6px;font-size:13.5px"><div class="sumrow"><span>Account name</span><span style="color:var(--ink)">Nyasa202 Ltd</span></div><div class="sumrow"><span>Reference</span><span class="mono" style="color:var(--ink)">NY-${S.seq}</span></div><div class="note">${I('info')}<span>Bank details appear here once accounts are open.</span></div></div>` : co.method === 'card' ? cardF : co.method === 'cash' || co.method === 'zimswitch' ? zwPayPanel(co, t, pc) : `<div class="fields">${fld('mm', `${r.pay.find(x => x[0] === co.method)[2]} number`, 'tel', true)}</div>`);
      else body += `<p class="note" style="margin:0">${I('info')}<span>You pay by card in ${CUR[pc].name.toLowerCase()}. ${esc(co.name)} collects in ${r.name}.</span></p>` + cardF;
    } else body = cardF;
    body += `<div class="testnote">${I('lock')}<span>Test mode. ${mobileMethod(co.method) && co.payer === 'local' && d === 'tr' ? 'No prompt is sent to any phone.' : 'The sample card is a payment-provider test card.'}</span></div>`;
  } else if (co.step === 2) {
    const where = d === 'tr' ? (co.del === 'pickup' ? r.pickups.find(x => x[0] === co.pickup)[1] : `${co.area}, ${co.city}`) : `${co.town}, ${DEST[S.dest].name}`;
    const meth = d === 'mw' || co.payer === 'abroad' || co.method === 'card' ? `Card ending ${co.card.replace(/\D/g, '').slice(-4)}` : co.method === 'bank' ? 'Bank transfer' : ['cash', 'zimswitch'].includes(co.method) ? r.pay.find(x => x[0] === co.method)[2] : `${r.pay.find(x => x[0] === co.method)[2]} ${co.mm}`;
    const f = flight();
    body = `<div class="mini-lines">${S.cart[d].map(l => { const p = byId(l.id), cc = p.colors[l.ci] || p.colors[0]; return `<div class="ml"><span class="th" style="background:color-mix(in oklab, ${cc[1]} 16%, var(--tile))">${thumb(p, cc[1])}</span><span>${esc(p.name)} <span class="meta" style="display:inline">× ${l.qty}</span></span><span>${fmt(lineAmt(p, l.qty, pc).amt, pc)}</span></div>`; }).join('')}</div>
      <div class="panel" style="padding:14px;display:grid;gap:8px"><div class="sumrow"><span>${d === 'tr' ? 'Collect at' : 'Deliver to'}</span><span style="color:var(--ink);text-align:right">${esc(where)}</span></div><div class="sumrow"><span>${d === 'tr' ? 'Ready' : 'Ships'}</span><span style="color:var(--ink)">${d === 'tr' ? range(f.from, f.to) : `With the ${DEST[S.dest].city} batch`}</span></div><div class="sumrow"><span>Pay with</span><span style="color:var(--ink);text-align:right">${esc(meth)}</span></div></div>
      <div style="display:grid;gap:8px"><div class="sumrow"><span>Subtotal</span><span>${fmt(t.sub, pc)}</span></div>${t.save > 0 ? `<div class="sumrow save"><span>You save</span><span>${fmt(t.save, pc)}</span></div>` : ''}<div class="sumrow"><span>${delName(t)}</span><span>${t.del ? fmt(t.del, pc) : 'Free'}</span></div>${t.credit ? `<div class="sumrow save"><span>Flight Pool credit</span><span>−${fmt(t.credit, pc)}</span></div>` : ''}<div class="sumrow tot"><span>Total</span><span>${fmt(t.total, pc)}</span></div></div>`;
  } else if (co.step === 3) {
    const mm = d === 'tr' && co.payer === 'local' && mobileMethod(co.method);
    $('#sheet').innerHTML = `<div class="co"><div class="wait"><div class="spin"></div><h2 style="padding:0">${mm ? 'Check your phone' : 'Confirming payment'}</h2><p class="meta" style="justify-content:center;text-align:center">${mm ? `Approve ${fmt(t.total, pc)} on ${esc(co.mm)}.` : 'Talking to the payment provider in test mode.'}</p></div></div>`; return;
  } else if (co.step === 4) {
    const o = co.order, f = flight();
    $('#sheet').innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co"><div class="wait"><svg class="okmark" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="42"/><path d="M26 43l11 11 22-24"/></svg>
      <h2 style="padding:0">${d === 'tr' ? 'Order placed' : 'You’re in the batch'}</h2><span class="ordno">${o.no}</span>
      <p style="margin:0;max-width:44ch;color:var(--ink-soft)">${d === 'tr' ? `We reserve it within 24 hours and send you a photo before it flies on ${wday(f.dep)}. Ready to collect ${range(f.from, f.to)}.` : `Your order joins the ${DEST[o.dest].city} batch. We charge your card when the batch ships and send tracking from Lilongwe.`}</p></div>
      <div class="co-foot" style="justify-content:center"><button class="btn sec" data-a="close">Keep shopping</button><button class="btn pri" data-a="track">${I('truck')}Track order</button></div></div>`; return;
  }
  const titles = [d === 'tr' ? 'Where should it go?' : 'Where are you?', 'How would you like to pay?', 'Check and pay'];
  $('#sheet').innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co">${stepsBar(co.step)}<h2>${titles[co.step]}</h2>${body}
    <div class="co-foot">${co.step ? `<button class="btn sec" data-a="coback">${I('left')}Back</button>` : `<span class="meta num">${t.n} ${t.n === 1 ? 'item' : 'items'} · ${fmt(t.total, pc)}</span>`}<button class="btn pri press" data-a="${co.step === 2 ? 'copay' : 'conext'}">${co.step === 2 ? `${I('lock')}Pay ${fmt(t.total, pc)}` : `Continue${I('right')}`}</button></div></div>`;
}
function validate() {
  const co = S.co, e = {}, need = (k, m) => { if (!String(co[k] || '').trim()) e[k] = m; }, phone = v => /^\+?[\d\s]{9,}$/.test(v || '');
  if (co.step === 0) {
    if (co.dir === 'tr') { need('name', 'Add a name for the pickup SMS'); if (!phone(co.phone)) e.phone = `Use a full number, like ${REG[S.region].phone}`; if (co.del === 'door') { need('city', 'Add the town'); need('area', 'Add the area and plot'); } }
    else { need('cname', 'Add your name'); need('cphone', 'Add a phone number'); need('addr', 'Add the street address'); need('town', 'Add the town or city'); need('zip', 'Add the postcode'); if (shipIssues().length) e._ship = 1; }
  }
  if (co.step === 1) {
    const card = co.dir === 'mw' || co.payer === 'abroad' || co.method === 'card';
    if (card) { if (co.card.replace(/\D/g, '').length !== 16) e.card = 'Card numbers have 16 digits'; if (!/^\d{2}\s?\/\s?\d{2}$/.test(co.exp)) e.exp = 'Use MM / YY'; if (!/^\d{3,4}$/.test(co.cvc)) e.cvc = '3 or 4 digits'; }
    else if (!['bank', 'cash', 'zimswitch'].includes(co.method) && !phone(co.mm)) e.mm = 'Use the full mobile money number';
  }
  co.err = e; const ok = !Object.keys(e).length; if (!ok) buzz('error'); return ok;
}
function placeOrder() {
  const co = S.co, d = co.dir, pc = payCur(), t = cartTotals(d, pc, coOpts(co)), r = REG[S.region];
  const o = { no: 'NY-' + S.seq++, dir: d, region: S.region, dest: S.dest, items: S.cart[d].map(l => [l.id, l.qty, l.size || null, l.ci || 0]), cur: pc, amount: t.total, usd: t.usd + (t.del ? t.del / CUR[pc].rate() : 0), cost: t.cost,
    who: d === 'tr' ? co.name : co.cname, where: d === 'tr' ? (co.del === 'pickup' ? r.pickups.find(x => x[0] === co.pickup)[1] : `${co.area}, ${co.city}`) : `${co.town}, ${DEST[S.dest].name}`,
    method: d === 'mw' || co.payer === 'abroad' || co.method === 'card' ? 'Card' : co.method === 'bank' ? 'Bank transfer' : r.pay.find(x => x[0] === co.method)[2], status: 0, at: Date.now(), mine: true };
  if (d === 'tr' && co.del === 'door' && S.perkDoor && t.usd < 65) { S.perkDoor = false; o.perk = true; }
  S.orders.unshift(o); S.cart[d] = []; save(); co.order = o; co.step = 4; renderCO(); renderHeader(); confetti(); buzz('success'); setTimeout(() => teamAlert(o), 2600);
}

/* ---------- account: orders, fit profile, settings ---------- */
const stName = o => (o.dir === 'tr' ? TR_ST : MW_ST)[o.status];
function timeline(o) { const st = o.dir === 'tr' ? TR_ST : MW_ST; return `<div class="tl">${st.map((x, i) => `<div class="ts ${i < o.status ? 'done' : i === o.status ? (o.status === 5 ? 'done' : 'now') : ''}"><span class="d"></span><span>${x}</span></div>`).join('')}</div>`; }
function ocard(o, ex) {
  const m = money(o);
  return `<div class="ocard fade-in"><div class="oh"><div><h3>${o.no} ${ex ? '<span class="tag">Example</span>' : ''}</h3><p>${o.dir === 'tr' ? 'Shop ' + ordHub(o) : 'Taste of Home'} · ${new Date(o.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · ${esc(o.where)}</p></div><b class="price" style="font-size:20px">${fmt(m.amt, m.cur)}</b></div>
    <div class="meta" style="flex-wrap:wrap">${o.items.map(([id, q]) => `${esc((byId(id) || {}).name || 'Item')} × ${q}`).join(' · ')}</div>${timeline(o)}
    ${o.dir === 'tr' && o.status >= 2 && o.status < 5 ? `<div class="note">${I('camera')}<span>Photo taken at our hub before it shipped. Your item matches the listing.</span></div>` : ''}
    <div class="co-foot"><span class="meta">${o.status === 5 ? 'Done. Enjoy it.' : `Now: ${stName(o)}`}</span>${o.status < 5 ? `<button class="btn sec sm" data-a="sim" data-no="${o.no}">${I('refresh')}Simulate next update</button>` : ''}</div></div>`;
}
function accountView() {
  const f = S.fit, sel = (k, arr, v) => `<select id="fit-${k}" data-fit="${k}">${arr.map(x => `<option ${String(x) === String(v) ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
  const mine = Object.entries(SELLERS).filter(([k, s]) => s.mine);
  const sample = EX.find(o => o.no === (S.region === 'ZW' ? 'NY-24813' : 'NY-24799')) || EX.find(o => o.no === 'NY-24799');
  return `<div class="wrap"><div class="page-head"><div><h1>Your account</h1><p class="meta" style="margin-top:8px">Orders, sizes and how Nyasa202 works for you.</p></div></div>
    <div class="stack">
      <section class="panel" id="orders"><h3>Orders</h3><p>Live tracking from payment to your hands.</p><div class="stack">${S.orders.length ? S.orders.map(o => ocard(o)).join('') : `<div class="empty"><h3>No orders yet</h3><p>Orders you place show up here. This is what tracking looks like:</p></div>${ocard(sample, true)}`}</div></section>
      ${myRequests()}
      <section class="panel" id="fit"><h3>Fit profile</h3><p>We use this to mark your size on every product and in the Mirror. It stays on this device.</p>
        <div class="fields"><div class="fld"><label for="fit-height">Height, cm</label><input id="fit-height" type="number" min="120" max="220" data-fit="height" value="${f.height}"></div><div class="fld"><label for="fit-top">Usual top size</label>${sel('top', ['XS', 'S', 'M', 'L', 'XL', 'XXL'], f.top)}</div><div class="fld"><label for="fit-waist">Jeans waist</label>${sel('waist', SZ.MJ, f.waist)}</div><div class="fld"><label for="fit-dress">Dress size (EU)</label>${sel('dress', SZ.WN, f.dress)}</div><div class="fld"><label for="fit-shoe">Shoe size (EU)</label>${sel('shoe', ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'], f.shoe)}</div>
        <div class="fld"><label>How you like clothes to fit</label><div class="seg" role="group" aria-label="Fit preference">${[['fitted', 'Fitted'], ['regular', 'Regular'], ['relaxed', 'Relaxed']].map(([k, t]) => `<button data-a="fitpref" data-v="${k}" aria-pressed="${f.pref === k}">${t}</button>`).join('')}</div></div></div></section>
      <section class="panel" id="feed"><h3>Your feed and settings</h3>
        <div class="toggle"><span><b>Personalised home page</b><small>Learns from what you view, save and add, on this device only.</small></span><button class="sw-t" role="switch" aria-checked="${S.p13nOn}" data-a="tp13n" aria-label="Personalised home page"></button></div>
        <div class="toggle"><span><b>Haptic feedback</b><small>A light tap when you add, save or switch. Works on phones that support it.</small></span><button class="sw-t" role="switch" aria-checked="${hapOn}" data-a="thap" aria-label="Haptic feedback"></button></div>
        <div class="toggle"><span><b>Reset what we’ve learned</b><small>${Object.keys(PZ.cat).length ? `Right now your feed leans towards ${topKeys(PZ.cat, 2).map(k => (catOf(k) || {}).name || k).join(' and ').toLowerCase()}.` : 'Nothing learned yet.'}</small></span><button class="btn sec sm" data-a="resetfeed">Reset</button></div>
        <div class="toggle"><span><b>Deliver to and currency</b><small>${REG[S.region].name} · ${CUR[curNow('tr')].name}</small></span><button class="btn sec sm" data-a="regionpop">Change</button></div>
        <div class="toggle"><span><b>Business account</b><small>Bulk prices on every product, bank transfer and VAT invoices.</small></span><button class="sw-t" role="switch" aria-checked="${S.acct === 'business'}" data-a="tbiz" aria-label="Business account"></button></div>${S.perkDoor ? `<div class="toggle"><span><b>Your perks</b><small>Free door delivery on your next order, for making your avatar.</small></span><span class="tag acc">Ready</span></div>` : ''}</section>
      <section class="panel"><h3>Selling</h3><p>${mine.length ? 'Your shop on Nyasa202.' : 'Already selling to Malawi from abroad? Bring your customers here.'}</p>${mine.length ? mine.map(([k, s]) => `<button class="sellercard" data-a="go" data-v="s-${k}"><span class="avatar" style="--sb:${s.color}">${esc(s.name[0])}</span><span><b>${esc(s.name)}</b><small>${P.filter(p => p.seller === k).length} listings</small></span></button>`).join('') : `<button class="btn pri sm" data-a="go" data-v="sell">${I('store')}Sell on Nyasa202</button>`}</section>
      <section class="panel"><h3>Team</h3><p></p><button class="btn sec sm" data-a="go" data-v="hub">${I('lock')}Team login</button></section>
    </div></div>`;
}

/* ===================== 5. Mirror fitting room ===================== */
/* placement on a 200 x 420 body: [scale, art anchor x, art anchor y, body x, body y] */
const MP = { shirt: [.9, 100, 42, 100, 78], cshirt: [.9, 100, 42, 100, 78], tee: [.85, 100, 44, 100, 78], polo: [.85, 100, 44, 100, 78], jersey: [.85, 100, 44, 100, 78], hoodie: [.95, 100, 34, 100, 70], jacket: [.92, 100, 40, 100, 76], track: [.92, 100, 42, 100, 76], suit: [1.25, 100, 36, 100, 80], dress: [2.0, 100, 40, 100, 96], abaya: [2.2, 100, 34, 100, 78], robe: [1.7, 100, 44, 100, 80], jeans: [1.35, 100, 30, 100, 192], trousers: [1.35, 100, 30, 100, 192], skirt: [1.13, 100, 40, 100, 192], sneaker: [.4, 100, 104, 100, 388], heels: [.4, 100, 104, 100, 388], loafer: [.4, 100, 104, 100, 388], bag: [.5, 100, 52, 160, 206], clutch: [.42, 100, 92, 160, 226], backpack: [.55, 100, 40, 160, 196], shades: [.34, 100, 92, 100, 34], necklace: [.42, 100, 54, 100, 78] };
const ZI = { shoes: 1, bottom: 2, full: 3, top: 4, neck: 5, eyes: 6, bag: 7 };
function mirrorParts(p) {
  if (!p) return null; const k = p.art;
  if (k === 'suit') return [['top', 'suit'], ['bottom', 'trousers']];
  if (k === 'set') return [['top', 'tee'], ['bottom', 'trousers']];
  if (k === 'track') return [['top', 'track'], ['bottom', 'trousers']];
  if (['dress', 'abaya', 'robe'].includes(k)) return [['full', k]];
  if (['shirt', 'cshirt', 'tee', 'polo', 'jersey', 'hoodie', 'jacket'].includes(k)) return [['top', k]];
  if (['jeans', 'trousers', 'skirt'].includes(k)) return [['bottom', k]];
  if (SHOE.includes(k)) return [['shoes', k]];
  if (['bag', 'clutch', 'backpack'].includes(k)) return [['bag', k]];
  if (k === 'shades') return [['eyes', k]];
  if (k === 'necklace') return [['neck', k]];
  return null;
}
function putOn(layers, pid, ci) {
  const p = byId(pid), parts = mirrorParts(p); if (!parts) return layers;
  const slots = parts.map(x => x[0]); let out = layers.filter(L => L.pid !== pid);
  out = out.filter(L => !slots.includes(L.slot) && !(slots.includes('full') && ['top', 'bottom'].includes(L.slot)) && !((slots.includes('top') || slots.includes('bottom')) && L.slot === 'full'));
  parts.forEach(([slot, part]) => out.push({ slot, pid, ci: ci || 0, part, dx: 0, dy: 0, sc: 1 }));
  return out;
}
function withProduct(pid, ci) { return { ...S.mir, layers: putOn(S.mir.layers, pid, ci) }; }
function layerBox(L, look) {
  const m = MP[L.part]; if (!m) return null;
  const [s, ax, ay, mx, my] = m;
  let size = 200 * s * (L.sc || 1); const cxm = mx + (100 - ax) * s + (L.dx || 0), cym = my + (100 - ay) * s + (L.dy || 0);
  let X = cxm, Y = cym;
  if (look.mode === 'photo' && PHOTO) { const c = look.calib, k = ((c.f - c.h) * 420) / 394; X = c.cx * 200 + (cxm - 100) * k; Y = c.h * 420 + (cym - 14) * k; size *= k; }
  return { l: (X - size / 2) / 2, t: (Y - size / 2) / 4.2, w: size / 2 };
}
function stageHTML(look, w, opts = {}) {
  const bg = look.mode === 'photo' && PHOTO ? `<img src="${PHOTO}" alt="">` : mannequin(look.shape, look.tone);
  const lays = look.layers.map((L, i) => [L, i]).sort((a, b) => ZI[a[0].slot] - ZI[b[0].slot]).map(([L, i]) => {
    const p = byId(L.pid), b = layerBox(L, look); if (!p || !b) return '';
    return `<div class="lay ${opts.sel === i ? 'sel' : ''}" data-li="${i}" style="left:${b.l}%;top:${b.t}%;width:${b.w}%;aspect-ratio:1;z-index:${ZI[L.slot]}">${wearArt(L.part, (p.colors[L.ci] || p.colors[0])[1])}</div>`;
  }).join('');
  const cal = opts.cal ? `<div class="cal" style="top:${look.calib.h * 100}%"><span data-cal="h">Top of head</span></div><div class="cal" style="top:${look.calib.f * 100}%"><span data-cal="f">Feet</span></div><div class="calx" style="left:${look.calib.cx * 100}%"><span data-cal="cx">Centre</span></div>` : '';
  return `<div class="stage" ${opts.id ? `id="${opts.id}"` : ''} style="${w ? `width:${w}px;max-width:100%;margin-inline:auto` : ''}">${bg}${lays}${cal}${opts.badge ? `<span class="badge">${opts.badge}</span>` : ''}</div>`;
}
const TONES = ['#F1D3B8', '#D9A97E', '#B57B52', '#8D5A3B', '#6A4128', '#4A2C1C'];
const MTABS = [['all', 'All'], ['top', 'Tops'], ['full', 'Dresses and suits'], ['bottom', 'Bottoms'], ['shoes', 'Shoes'], ['bag', 'Bags'], ['extra', 'Extras']];
function outfitItems(look) { const seen = new Set(); return look.layers.filter(L => !seen.has(L.pid) && seen.add(L.pid)).map(L => [byId(L.pid), L.ci]).filter(x => x[0]); }
function mirrorView() {
  const M = S.mir, c = curNow('tr'), sel = M.sel != null && M.layers[M.sel] ? M.sel : null, L = sel != null ? M.layers[sel] : null, sp = L ? byId(L.pid) : null;
  const items = outfitItems(M), total = items.reduce((a, [p]) => a + cv(unit(p).deal, c), 0);
  const pool = live('tr').filter(wearable), order = p => (S.wish.includes(p.id) ? 100 : 0) + (PZ.recent.includes(p.id) ? 50 : 0) + score(p);
  const list = pool.filter(p => { if (S.mtab === 'all') return true; const sl = mirrorParts(p).map(x => x[0]); return S.mtab === 'extra' ? sl.some(s => ['eyes', 'neck'].includes(s)) : S.mtab === 'full' ? (sl.includes('full') || p.art === 'suit') : sl.includes(S.mtab); }).sort((a, b) => order(b) - order(a));
  const photo = M.mode === 'photo';
  return `<div class="wrap"><div class="page-head"><div><h1>Mirror</h1><p class="meta" style="margin-top:8px">See it on you before you buy. Mix pieces, compare looks, then add the whole outfit.</p></div><div class="seg" role="group" aria-label="Who is in the mirror"><button data-a="mmode" data-v="model" aria-pressed="${!photo}">${I('user')}Model</button><button data-a="mmode" data-v="photo" aria-pressed="${photo}">${I('camera')}My photo</button></div></div>
    ${avatarBand()}<div class="mir">
      <div class="stage-col"><div style="display:grid;gap:10px">${stageHTML(M, 0, { id: 'mstage', sel, cal: S.calibrating, badge: S.calibrating ? 'Drag the lines to match your photo' : photo && PHOTO ? 'Your photo stays on this device' : '' })}
        ${S.calibrating ? `<button class="btn pri" data-a="caldone">${I('check')}Done lining up</button>` : `<div class="note" style="justify-content:center">${I('move')}<span>Drag a piece to move it. Tap it to change colour or size.</span></div>`}</div></div>
      <div class="mir-panel">
        ${photo ? (PHOTO ? `<div class="panel"><h3>Your photo</h3><p>Stand straight, full length, plain background. It never leaves this device in this prototype.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sec sm" data-a="calib">${I('ruler')}Line up</button><button class="btn sec sm" data-a="photo">${I('upload')}Replace photo</button><button class="btn sec sm" data-a="rmphoto">${I('trash')}Remove</button></div></div>`
          : `<div class="panel drop" id="drop"><h3 style="margin:0">Add a full-length photo</h3><p class="meta" style="margin:0">Stand straight against a plain wall. Your photo stays on this device and is never uploaded in this prototype.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri sm" data-a="photo">${I('upload')}Choose a photo</button><button class="btn sec sm" data-a="mmode" data-v="model">Use a model instead</button></div></div>`)
        : `<div class="panel"><h3>Your model</h3><p>Pick a shape and skin tone close to yours.</p><div style="display:grid;gap:12px"><div class="seg" role="group" aria-label="Body shape">${[['slim', 'Slim'], ['regular', 'Regular'], ['curvy', 'Curvy']].map(([k, t]) => `<button data-a="mshape" data-v="${k}" aria-pressed="${M.shape === k}">${t}</button>`).join('')}</div><div class="tones" role="group" aria-label="Skin tone">${TONES.map(t => `<button style="background:${t}" data-a="mtone" data-v="${t}" aria-pressed="${M.tone === t}" aria-label="Skin tone"></button>`).join('')}</div></div></div>`}
        ${sp ? `<div class="panel"><div class="lbl" style="margin-bottom:10px"><b>${esc(sp.name)}</b><button class="linkbtn" data-a="open" data-id="${sp.id}">Details${I('right')}</button></div>
          ${sp.colors.length > 1 ? `<div class="sws" style="margin-bottom:12px">${sp.colors.map((x, i) => `<button class="sw" style="background:${x[1]}" data-a="mcol" data-v="${i}" aria-pressed="${L.ci === i}" aria-label="${esc(x[0])}"></button>`).join('')}</div>` : ''}
          <label class="meta" for="msize" style="margin-bottom:4px">Size on the body</label><input type="range" id="msize" min="0.7" max="1.4" step="0.01" value="${L.sc}">
          <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn sec sm" data-a="mreset">${I('refresh')}Reset position</button><button class="btn sec sm" data-a="mremove">${I('x')}Take off</button></div></div>` : ''}
        <div class="panel"><div class="lbl" style="margin-bottom:6px"><b>This outfit</b><span class="num" style="text-transform:none;letter-spacing:0;color:var(--ink);font-weight:700">${items.length ? fmt(rnd(total, c), c) : ''}</span></div>
          ${items.length ? `<div class="mini-lines">${items.map(([p, ci]) => `<div class="ml"><span class="th" style="background:color-mix(in oklab, ${(p.colors[ci] || p.colors[0])[1]} 16%, var(--tile))">${thumb(p, (p.colors[ci] || p.colors[0])[1])}</span><span>${esc(p.name)}</span><span>${fmt(cv(unit(p).deal, c), c)}</span></div>`).join('')}</div>
          <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn pri sm press" data-a="maddall">${I('bag')}Add outfit to bag</button><button class="btn sec sm press" data-a="msave">${I('plus')}Save look</button><button class="btn sec sm" data-a="mclear">Clear</button></div>` : '<p class="meta" style="margin:0">Pick pieces below to start an outfit.</p>'}</div>
        ${M.looks.length ? `<div class="panel"><div class="lbl" style="margin-bottom:10px"><b>Saved looks</b>${M.looks.length > 1 ? `<button class="btn pri sm" data-a="mcompare">${I('compare')}Compare</button>` : ''}</div><div class="looks">${M.looks.slice(-6).reverse().map(lk => `<div class="look">${stageHTML({ ...M, layers: lk.layers }, 0)}<div style="display:flex;gap:6px"><button class="btn sec sm" style="flex:1" data-a="mwear" data-v="${lk.id}">Wear</button><button class="ib" style="width:38px;height:38px" data-a="mdel" data-v="${lk.id}" aria-label="Delete look">${I('trash')}</button></div></div>`).join('')}</div></div>` : ''}
        <div class="panel"><div class="subchips" role="group" aria-label="Filter pieces">${MTABS.map(([k, t]) => `<button class="chip" data-a="mtab" data-v="${k}" aria-pressed="${S.mtab === k}">${t}</button>`).join('')}</div>
          <div class="pick">${list.slice(0, S.mpickAll ? list.length : 24).map(p => { const on = M.layers.some(x => x.pid === p.id); return `<button class="${on ? 'on' : ''}" data-a="mput" data-id="${p.id}" aria-pressed="${on}"><span class="art" style="--pc:${p.colors[0][1]}">${thumb(p, p.colors[0][1])}</span>${on ? `<span class="on-badge">${I('check')}</span>` : ''}<span>${esc(p.name)}</span></button>`; }).join('')}</div>${list.length > 24 && !S.mpickAll ? `<button class="btn sec sm full" style="margin-top:12px" data-a="mpickall">Show all ${list.length} pieces</button>` : ''}</div>
      </div>
    </div></div>`;
}
function renderMirror() { if (S.view !== 'mirror') return; const y = scrollY; $('#main').innerHTML = mirrorView(); window.scrollTo(0, y); }
function refreshStage() { const st = $('#mstage'); if (!st) return; st.outerHTML = stageHTML(S.mir, 0, { id: 'mstage', sel: S.mir.sel, cal: S.calibrating, badge: S.calibrating ? 'Drag the lines to match your photo' : S.mir.mode === 'photo' && PHOTO ? 'Your photo stays on this device' : '' }); }
function mirrorPut(pid, ci, quiet) {
  const p = byId(pid), on = S.mir.layers.some(L => L.pid === pid);
  if (on && !quiet) { S.mir.layers = S.mir.layers.filter(L => L.pid !== pid); S.mir.sel = null; }
  else { S.mir.layers = putOn(S.mir.layers, pid, ci != null ? ci : (S.mir.layers.find(L => L.pid === pid) || {}).ci || 0); S.mir.sel = S.mir.layers.findIndex(L => L.pid === pid); track('try', p); }
  save(); buzz('light');
}
function compareSheet() {
  const c = curNow('tr'), looks = S.mir.looks.slice(-3);
  $('#sheet').innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co"><h2>Which one?</h2><p class="meta" style="margin:0">Your last ${looks.length} looks side by side. Pick one and we’ll add the whole outfit.</p>
    <div class="looks" style="grid-template-columns:repeat(${looks.length}, minmax(0, 1fr))">${looks.map(lk => { const it = outfitItems({ layers: lk.layers }), tot = it.reduce((a, [p]) => a + cv(unit(p).deal, c), 0); return `<div class="look">${stageHTML({ ...S.mir, layers: lk.layers }, 0)}<div class="meta" style="display:block">${it.map(([p]) => esc(p.name)).join(', ')}</div><b class="price" style="font-size:18px">${fmt(rnd(tot, c), c)}</b><button class="btn pri sm" data-a="mpick" data-v="${lk.id}">Choose this</button></div>`; }).join('')}</div></div>`;
  showModal('mid');
}
function addOutfit(layers) {
  const it = outfitItems({ layers }); if (!it.length) return;
  it.forEach(([p, ci]) => { const r = recSize(p); const line = { id: p.id, ci, size: p.sizes ? (r && p.sizes.includes(r.size) ? r.size : p.sizes[1] || p.sizes[0]) : null, qty: 1 }; const ex = S.cart.tr.find(l => sameLine(l, line)); if (ex) ex.qty++; else S.cart.tr.push(line); track('add', p); });
  save(); renderHeader(); buzz('success'); toast(`Outfit added: ${it.length} ${it.length === 1 ? 'piece' : 'pieces'} in your sizes`, 'bag', { label: 'View bag', a: 'cart' });
}
function loadPhoto(file) {
  if (!file || !/^image\//.test(file.type)) { toast('Choose an image file, like a JPG or PNG', 'info'); return; }
  const fr = new FileReader();
  fr.onload = () => { const img = new Image(); img.onload = () => {
    const H = Math.min(1100, img.height), W = Math.round(img.width * H / img.height), cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H;
    cv2.getContext('2d').drawImage(img, 0, 0, W, H); PHOTO = cv2.toDataURL('image/jpeg', .82);
    let ok = false; try { localStorage.setItem(KEY + 'photo', PHOTO); ok = true; } catch (e) {}
    S.mir.mode = 'photo'; S.calibrating = true; save(); renderMirror(); buzz('success');
    toast(ok ? 'Photo added. Line up your head and feet.' : 'Photo added for this visit. It’s too large to keep after you leave.', 'camera');
  }; img.onerror = () => toast('That image couldn’t be opened. Try another one.', 'info'); img.src = fr.result; };
  fr.readAsDataURL(file);
}
/* drag pieces and calibration lines */
let drag = null;
document.addEventListener('pointerdown', e => {
  const st = e.target.closest('#mstage'); if (!st) return;
  const cal = e.target.closest('[data-cal]');
  if (cal) { drag = { cal: cal.dataset.cal, st }; e.preventDefault(); cal.setPointerCapture?.(e.pointerId); return; }
  const lay = e.target.closest('.lay'); if (!lay) return;
  const i = +lay.dataset.li; if (S.mir.sel !== i) { S.mir.sel = i; renderMirror(); buzz('light'); }
  const L = S.mir.layers[i], el = $(`#mstage .lay[data-li="${i}"]`); if (!L || !el) return;
  drag = { i, x: e.clientX, y: e.clientY, dx: L.dx, dy: L.dy, el, st: $('#mstage') }; el.classList.add('drag'); e.preventDefault();
});
document.addEventListener('pointermove', e => {
  if (!drag) return; const st = drag.st, r = st.getBoundingClientRect();
  if (drag.cal) { const c = S.mir.calib; if (drag.cal === 'cx') c.cx = clamp((e.clientX - r.left) / r.width, .15, .85); else { const v = clamp((e.clientY - r.top) / r.height, .01, .99); if (drag.cal === 'h') c.h = Math.min(v, c.f - .2); else c.f = Math.max(v, c.h + .2); } refreshStage(); drag.st = $('#mstage'); return; }
  const k = S.mir.mode === 'photo' && PHOTO ? ((S.mir.calib.f - S.mir.calib.h) * 420) / 394 : 1, upp = 200 / r.width / k, L = S.mir.layers[drag.i];
  L.dx = drag.dx + (e.clientX - drag.x) * upp; L.dy = drag.dy + (e.clientY - drag.y) * upp;
  const b = layerBox(L, S.mir); drag.el.style.left = b.l + '%'; drag.el.style.top = b.t + '%';
});
document.addEventListener('pointerup', () => { if (!drag) return; if (drag.el) drag.el.classList.remove('drag'); drag = null; save(); });


const SAMPLE_POST = '🔥 NEW IN 🔥\nLadies 2-piece linen set\nSizes: S M L XL\nColours: beige, black, olive\nPrice: MK 65,000\nDelivery 2 weeks to Lilongwe & Blantyre\nDM to order 📩';
const GUESS = [[/abaya/i, 'modest', 'abayas', 'abaya'], [/hijab|scarf/i, 'modest', 'hijabs', 'scarves'], [/2[- ]?piece|two[- ]?piece|co-?ord|\bset\b/i, 'women', 'sets', 'set'], [/dress/i, 'women', 'dresses', 'dress'], [/suit/i, 'men', 'suits', 'suit'], [/shirt|blouse/i, 'men', 'shirts', 'shirt'], [/jean|trouser|pant/i, 'women', 'bottoms', 'jeans'], [/skirt/i, 'women', 'skirts', 'skirt'], [/sneaker|trainer/i, 'shoes', 'sneakers', 'sneaker'], [/heel|shoe|sandal/i, 'shoes', 'heels', 'heels'], [/bag|handbag|purse/i, 'shoes', 'handbags', 'bag'], [/watch/i, 'acc', 'watches', 'watch'], [/towel/i, 'home', 'bath', 'towels'], [/duvet|bedding|sheet/i, 'home', 'bedding', 'bedding'], [/t-?shirt|\btee\b|polo/i, 'men', 'tees', 'tee'], [/tracksuit|joggers/i, 'men', 'tracksuits', 'track']];
function parsePost(t) {
  const strip = s => s.replace(/[\u{1F000}-\u{1FAFF}☀-➿️‍]/gu, '').replace(/[*_~]+/g, '').trim();
  const lines = t.split(/\n/).map(strip).filter(Boolean), hype = /^(new|new in|new arrivals?|hot|sale|restock(ed)?|available( now)?|in stock|just landed)\W*$/i;
  let name = lines.find(l => !hype.test(l) && /[a-z]{3}/i.test(l) && !/price|size|colou?r|deliver|\bdm\b|order|whatsapp|call|inbox/i.test(l)) || 'New product';
  name = name.charAt(0).toUpperCase() + name.slice(1);
  let mwk = 0; const m1 = t.match(/(?:MK|MWK|\bK)\s?(\d[\d,\.]*)/i), m2 = t.match(/(?:\$|USD)\s?(\d+(?:\.\d+)?)/i);
  if (m1) mwk = parseInt(m1[1].replace(/[,\.](?=\d{3}\b)/g, '').replace(/[,\.].*$/, ''), 10); else if (m2) mwk = Math.round(parseFloat(m2[1]) * S.set.mwkUsd / 100) * 100;
  const sm = t.match(/sizes?\s*[:\-]?\s*([^\n]+)/i), sizes = sm ? [...new Set((sm[1].toUpperCase().match(/\b(XXS|XS|S|M|L|XL|XXL|3XL|\d{2})\b/g) || []))] : [];
  const cm = t.match(/colou?rs?\s*[:\-]?\s*([^\n]+)/i), names = cm ? cm[1].split(/,|&|\/|\band\b/i).map(s => strip(s)).filter(Boolean).slice(0, 5) : [];
  const colors = (names.length ? names : ['Black']).map(n => { const k = Object.keys(CL).find(x => x.toLowerCase() === n.toLowerCase()); const nn = n.charAt(0).toUpperCase() + n.slice(1).toLowerCase(); return [nn, k ? CL[k] : ({ green: '#2F8A4A', brown: '#6B4428', orange: '#D9752B', purple: '#6B3557', yellow: '#D9A82A', maroon: '#6A2333' }[n.toLowerCase()] || '#8A8F94')]; });
  let g = GUESS.find(x => x[0].test(t)) || [null, 'women', 'dresses', 'dress'];
  let cat = g[1]; if (/ladies|women|girls/i.test(t) && ['men'].includes(cat)) cat = 'women'; if (/\bmen\b|gents/i.test(t) && cat === 'women') cat = 'men';
  return { name, mwk, sizes, colors, cat, sub: g[2], art: g[3] };
}
const SELL_COLORS = ['#2350D8', '#B4532A', '#127A5E', '#6B3557', '#C28A12', '#11616A'];
function sellView() { return ''; }
function sellerTools(id) { return ''; }
function createShop(f) {
  const id = 'sh' + Date.now().toString(36), color = SELL_COLORS[Object.keys(SELLERS).length % SELL_COLORS.length];
  const s = { name: f.name, color, from: f.from, mine: true, payout: f.pay, contact: f.tg, to: f.to, blurb: `Ships from ${f.from}. Delivers to ${f.to.join(' and ')}.` };
  SELLERS[id] = s; S.sellers[id] = s; S.apps.push({ id, status: 'pending', at: Date.now() }); save(); return id;
}
function publishDraft(sid) {
  const d = S.draft; if (!d) return;
  const p = { id: 'mk-' + Date.now().toString(36), dir: 'tr', cat: d.cat, sub: d.sub, name: d.name, art: d.art, colors: d.colors, sizes: d.sizes.length ? d.sizes : null, szk: null, base: 0, kg: .5, sellerMwk: Math.max(1000, +d.mwk || 0), tags: [], pop: 72, isNew: true, seller: sid, desc: `Listed by ${SELLERS[sid].name}.` };
  P.push(p); S.listings.push(p); S.draft = null; save(); return p;
}


const EXS = mem.get('exs', {});
const EX = [
  { no: 'NY-24808', dir: 'tr', region: 'MW', who: 'Mphatso K., paying from Dallas', where: 'Mzuzu, Katoto', items: [['tr-suitnavy', 1, '50', 0]], cur: 'USD', method: 'Card', status: 0, ago: 0 },
  { no: 'NY-24805', dir: 'mw', who: 'Thoko N.', where: 'Johannesburg, South Africa', items: [['mw-chilli', 4], ['mw-usipa', 2]], cur: 'ZAR', method: 'Card', status: 0, ago: 1 },
  { no: 'NY-24801', dir: 'tr', region: 'MW', who: 'Kondwani P., boutique owner', where: 'Blantyre, Limbe', items: [['tr-whiteshirt', 12, 'L', 0]], cur: 'MWK', method: 'Bank transfer', status: 1, ago: 2 },
  { no: 'NY-24799', dir: 'tr', region: 'MW', who: 'Esther L.', where: 'Lilongwe, Area 47', items: [['tr-scubadress', 2, 'M', 0], ['tr-shawl', 1, null, 0]], cur: 'MWK', method: 'TNM Mpamba', status: 2, ago: 4 },
  { no: 'NY-24796', dir: 'mw', who: 'Grace M.', where: 'Leicester, United Kingdom', items: [['mw-tea', 3], ['mw-chitenje', 2]], cur: 'GBP', method: 'Card', status: 1, ago: 3 },
  { no: 'NY-24790', dir: 'tr', region: 'MW', who: 'Chikondi B.', where: 'Lilongwe, Area 47', items: [['tr-towels', 1, null, 0], ['tr-teapot', 2, null, 0]], cur: 'MWK', method: 'Airtel Money', status: 3, ago: 5 }
];
EX.forEach(o => { o.example = true; o.at = Date.now() - o.ago * 864e5 - 3600e3 * (o.ago + 2); if (EXS[o.no] != null) o.status = EXS[o.no]; });
function money(o) {
  if (!o.example) return { usd: o.usd, cost: o.cost, amt: o.amount, cur: o.cur };
  let usd = 0, cost = 0, amt = 0; for (const [id, q] of o.items) { const p = byId(id); if (!p) continue; const l = lineAmt(p, q, o.cur); usd += l.usd; cost += unit(p).cost * q; amt += l.amt; }
  return { usd, cost, amt: rnd(amt, o.cur), cur: o.cur };
}
const allOrders = () => [...S.orders, ...EX].sort((a, b) => b.at - a.at);
const TR_NEXT = ['Mark bought', 'Mark checked at hub', 'Add to shipment', 'Mark arrived', 'Mark collected'];
const MW_NEXT = ['Mark packed', 'Mark export cleared', 'Hand to freight', 'Mark out for delivery', 'Mark delivered'];
function advance(o) { if (o.status >= 5) return; o.status++; if (o.example) { EXS[o.no] = o.status; mem.set('exs', EXS); } save(); }

const SRCH = '';
const SRCB = { IN: '', ZA: '', TA: '', PEP: '' };
const srcUrl = p => p && p.link ? p.link : p && p.sid && SRCB[p.sk || p.hub] ? SRCB[p.sk || p.hub] + p.sid : p && p.src ? SRCH + p.src : '';
const risk = p => !p.n ? ['Unknown', 'mid'] : p.n >= 1000 ? ['Low', 'ok'] : p.n >= 150 ? ['Medium', 'mid'] : ['Watch', 'hi'];
const lineSpec = (p, size, ci) => ({ size: p.custom ? (size || 'As requested') : p.sizes ? (size || 'Ask customer') : 'One size', col: (p.colors[ci || 0] || p.colors[0])[0] });
function buyListPanel(all) { return ''; }
function healthPanel() { return ''; }
function alertsPanel() { return ''; }
function teamAlert(o) { return ''; }
function hubView() { return ''; }
function renderPreview() {
  const el = $('#pv'); if (!el) return;
  const rows = ['tr-towels', 'tr-suitnavy', 'za-chinoshort', 'za-schoolshoes', 'in-anarkaliset', 'in-sherwani', 'mw-tea'].map(byId).filter(Boolean).map(p => { const u = unit(p), c = p.dir === 'tr' ? (S.region === 'MW' ? 'MWK' : 'USD') : 'GBP'; return `<div class="preview-row"><span>${esc(p.name)}<div class="dirt">${p.dir === 'tr' ? `From ${HUBS[hubOf(p)].name} · costs ${HUBS[hubOf(p)].sym}${p.base.toLocaleString('en-GB')}` : 'Sells in the UK'} · margin ${usdFmt(u.deal - u.cost)}</div></span><b class="num">${fmt(cv(u.deal, c), c)}</b></div>`; }).join('');
  el.innerHTML = `<h3>Live preview</h3><p>What shoppers see with these numbers.</p><div class="note" style="margin:0 0 6px">${I('globe')}<span class="num">Working rates: ₺1 = MK ${S.set.tryMwk} = $${S.set.tryUsd} · so $1 = ₺${S.set.usdTry.toFixed(2)} = MK ${Math.round(S.set.mwkUsd).toLocaleString('en-GB')} · R1 = ₺${(1 / S.set.tryZar).toFixed(2)} = MK ${Math.round(S.set.tryMwk / S.set.tryZar)} · ₹1 = ₺${(1 / S.set.tryInr).toFixed(3)} = MK ${(S.set.tryMwk / S.set.tryInr).toFixed(1)}</span></div>${rows}<div class="note" style="margin-top:12px">${I('shield')}<span>Deals and bulk discounts never take a price below cost plus 5%.</span></div>`;
}
function runCheck() { return ''; }

/* ===================== 6b. custom and bulk requests ===================== */
const OKMARK = '<svg class="okmark" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="42"/><path d="M26 43l11 11 22-24"/></svg>';
const RQ_ST = { new: ['Looking for it', 's1'], quoted: ['Quote ready', 's3'], accepted: ['Accepted', 's5'], declined: ['Declined', 's0'], none: ['Couldn’t find it', 's0'] };
function RQX0() {
  const h = 36e5;
  return [
    { no: 'RQ-3104', kind: 'one', who: 'Thoko Phiri', wa: '+265 88 412 0931', link: 'Instagram video from a boutique in Laleli', photo: 'img/p/tr-slitgown-1.webp', desc: 'This dress but in emerald green. Long enough for 1.72 m, please.', size: 'M', color: 'Emerald', qty: 1, budget: 'MK 120,000', at: Date.now() - 5 * h, status: 'new', region: 'MW', example: true },
    { no: 'RQ-3105', kind: 'bulk', who: 'Mercy Banda', biz: 'Mercy Lodge, Salima', wa: '+265 99 870 2214', link: '', desc: 'White hotel towels: 40 bath and 40 hand. Thick cotton, with “ML” embroidered if possible.', qty: 80, by: '2026-12-01', at: Date.now() - 26 * h, status: 'quoted', quote: { base: 165, kg: .45, at: Date.now() - 20 * h }, region: 'MW', example: true },
    { no: 'RQ-3106', kind: 'one', who: 'Kondwani Mvula', wa: '+265 99 301 7720', link: '', desc: 'Tan leather loafers with a tassel, like the ones my cousin sent from Istanbul.', size: '43', color: 'Tan', qty: 1, at: Date.now() - 50 * h, status: 'accepted', quote: { base: 1150, kg: .9, at: Date.now() - 40 * h }, region: 'MW', example: true }
  ];
}
function MK0() {
  return [
    { id: 'mk-ex1', name: 'Grace Chirwa', biz: 'Mama Grace’s Chilli', what: 'Food and pantry', where: 'Lilongwe', wa: '+265 99 555 0142', about: 'Bird’s eye chilli sauce in 375 ml bottles. Already in three supermarkets.', cap: '20 to 100 a month', at: Date.now() - 2 * 864e5, status: 'pending', example: true },
    { id: 'mk-ex2', name: 'Yohane Banda', biz: 'Nkhata Bay Carvers', what: 'Crafts and décor', where: 'Nkhata Bay', wa: '+265 88 220 3311', about: 'Hand-carved bowls, bawo boards and spoons. A group of six carvers.', cap: 'Under 20 a month', at: Date.now() - 5 * 864e5, status: 'approved', example: true }
  ];
}
function shortTitle(s) { const t = String(s || 'Custom request').split(/[.,:\n]/)[0].trim() || 'Custom request'; return t.length > 52 ? t.slice(0, 50).trim() + '…' : t; }
function ago(t) { const m = Math.round((Date.now() - t) / 6e4); return m < 60 ? `${Math.max(1, m)} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; }
function allReqs() { return [...S.requests, ...S.rqx].sort((a, b) => b.at - a.at); }
function findRq(no) { return allReqs().find(r => r.no === no); }
function rqArt() { return `<svg viewBox="0 0 200 200" aria-hidden="true"><rect x="44" y="86" width="112" height="76" rx="10" style="fill:color-mix(in oklab, var(--accent) 20%, var(--tile))"/><rect x="36" y="68" width="128" height="26" rx="8" style="fill:color-mix(in oklab, var(--accent) 34%, var(--tile))"/><rect x="93" y="68" width="14" height="94" style="fill:var(--accent)"/><path d="M100 68c-12-22-38-22-34-6 3 10 22 8 34 6zm0 0c12-22 38-22 34-6-3 10-22 8-34 6z" style="fill:none;stroke:var(--accent);stroke-width:7;stroke-linejoin:round"/></svg>`; }
function rqLine(r, c, q = r.quote) {
  if (!q) return null; const p = { dir: 'tr', base: q.base, kg: q.kg }, l = lineAmt(p, r.qty, c);
  return { each: rnd(l.amt / r.qty, c), total: l.amt, pct: l.pct, usd: l.usd, cost: unit(p).cost * r.qty };
}
function reqProduct(r) {
  const id = 'rq-' + r.no.slice(3); let p = byId(id);
  if (!p) { p = { id, dir: 'tr', cat: 'custom', sub: null, name: shortTitle(r.desc), art: 'bag', colors: [[r.color || 'As requested', '#8A94A0']], sizes: null, szk: null, base: r.quote.base, kg: r.quote.kg, tags: [], pop: 0, seller: 'ny', desc: r.desc || 'Your custom request, found and checked by our team.', custom: true, link: /^https?:\/\//.test(r.link || '') ? r.link : '', rq: r.no, photo: r.photo || null }; P.push(p); }
  else { p.base = r.quote.base; p.kg = r.quote.kg; }
  return p;
}
function openRequest(kind, pre) {
  closeMega(); $('#suggest').hidden = true;
  S.rq = { kind: kind === 'bulk' ? 'bulk' : 'one', link: '', photo: null, desc: '', size: '', color: '', qty: kind === 'bulk' ? 20 : 1, budget: '', by: '', biz: '', name: S.me.name || '', wa: S.me.wa || '', err: {}, ...(pre || {}) };
  renderRequest(); showModal('narrow');
}
function renderRequest() {
  const r = S.rq; if (!r) return; const sh = $('#sheet'), y = sh.scrollTop, bulk = r.kind === 'bulk', c = curNow('tr');
  const x = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button>`;
  if (r.done) {
    const q = r.done, f = flight();
    sh.innerHTML = `${x}<div class="co rq-done">${OKMARK}<div><h2>Request sent</h2><p class="meta" style="margin:8px 0 0">Reference <b class="mono">${q.no}</b>. We’ll find it and send a delivered price to <b>${esc(q.wa)}</b> on WhatsApp and to your account, usually within a day.</p></div>
      <ol class="rq-flow"><li class="done"><span class="n">${I('check')}</span><span><b>You asked</b><small>Just now</small></span></li><li><span class="n">2</span><span><b>We find it and quote</b><small>One delivered price, nothing to add</small></span></li><li><span class="n">3</span><span><b>You accept, it flies</b><small>Next flight ${wday(f.dep)}</small></span></li></ol>
      <div class="co-foot"><button class="btn sec" data-a="close">Keep shopping</button><button class="btn pri" data-a="rqmine">${I('receipt')}See my requests</button></div></div>`;
    return;
  }
  const e = k => r.err[k] ? `<span class="err">${r.err[k]}</span>` : '', opt = '<span class="opt-l">optional</span>';
  const inp = (k, label, ph, type = 'text', wide, extra = '') => `<div class="fld ${wide ? 'wide' : ''}"><label for="rq-${k}">${label}</label><input id="rq-${k}" type="${type}" data-rq="${k}" value="${esc(r[k] ?? '')}" placeholder="${esc(ph)}" ${extra}>${e(k)}</div>`;
  sh.innerHTML = `${x}<form class="co rq" data-form="request" novalidate>
    <div><span class="eyebrow">Request anything</span><h2>${bulk ? 'Bulk and business supply' : 'Seen something in ' + HUBS[S.hub].name + '?'}</h2><p class="meta" style="margin:6px 0 0">${bulk ? 'Tell us what you need and how many. We find it, quote one price with bulk savings, and ship it on the weekly flight.' : 'Send a link, a screenshot or just describe it. We find it for you and send you one price, usually within a day.'}</p></div>
    <div class="seg" role="group" aria-label="Request type"><button type="button" data-a="rqkind" data-v="one" aria-pressed="${!bulk}">${I('sparkle')}One item</button><button type="button" data-a="rqkind" data-v="bulk" aria-pressed="${bulk}">${I('box')}Bulk or business</button></div>
    <div class="fields">
      ${inp('link', `Link to it ${opt}`, 'Paste from Instagram, TikTok or any shop', 'text', true, 'inputmode="url" autocomplete="off"')}
      <div class="fld wide"><label>Photo or screenshot ${opt}</label><div class="rq-drop" id="rqdrop">${r.photo ? `<img src="${r.photo}" alt="Your picture"><span><b>Picture added</b><small>We’ll match it exactly</small></span><span class="rq-dacts"><button type="button" class="btn sec sm" data-a="rqphoto">Replace</button><button type="button" class="ib" data-a="rqnophoto" aria-label="Remove picture">${I('trash')}</button></span>` : `<span class="ri">${I('camera')}</span><span><b>Add a screenshot</b><small>Drop it here, paste it, or choose a file</small></span><button type="button" class="btn sec sm" data-a="rqphoto">${I('upload')}Choose</button>`}</div></div>
      <div class="fld wide"><label for="rq-desc">${bulk ? 'What do you need?' : 'Describe it'}</label><textarea id="rq-desc" data-rq="desc" maxlength="600" style="min-height:96px" placeholder="${bulk ? 'White hotel towels, 40 bath and 40 hand. Plus 20 king duvet covers.' : 'The emerald satin abaya with pearl cuffs from the video.'}">${esc(r.desc)}</textarea>${e('desc')}</div>
      ${bulk ? inp('biz', `Business name ${opt}`, 'Mercy Lodge, Salima') + inp('qty', 'Quantity', '50', 'number', false, 'min="2" inputmode="numeric"') + inp('by', `Needed by ${opt}`, '', 'date') + inp('budget', `Budget per unit ${opt}`, c === 'MWK' ? 'MK 25,000' : '$12')
        : inp('size', `Size ${opt}`, 'M, 42 or 38 EU') + inp('color', `Colour ${opt}`, 'Emerald') + inp('qty', 'Quantity', '1', 'number', false, 'min="1" inputmode="numeric"') + inp('budget', `Budget ${opt}`, c === 'MWK' ? 'MK 80,000' : '$50')}
      ${inp('name', 'Your name', REG[S.region].who, 'text', false, 'autocomplete="name"')}${inp('wa', 'WhatsApp number', REG[S.region].phone, 'tel', false, 'autocomplete="tel"')}
    </div>
    <div class="note">${I('shield')}<span>No payment now. You only pay if you accept the quote, and ${quoteNote()}.</span></div>
    <div class="co-foot"><span class="meta">${bulk ? 'Business quotes within 24 hours' : 'Most quotes arrive within a day'}</span><button class="btn pri press" type="submit">${I('send')}Send request</button></div>
  </form>`;
  sh.scrollTop = y;
}
function rqPhoto(file) {
  if (!file || !/^image\//.test(file.type)) { toast('Choose an image, like a screenshot', 'info'); return; }
  const fr = new FileReader();
  fr.onload = () => { const img = new Image(); img.onload = () => {
    const H = Math.min(520, img.height), W = Math.round(img.width * H / img.height), c = document.createElement('canvas'); c.width = W; c.height = H;
    c.getContext('2d').drawImage(img, 0, 0, W, H); if (S.rq) { S.rq.photo = c.toDataURL('image/jpeg', .78); renderRequest(); buzz('light'); }
  }; img.onerror = () => toast('That image couldn’t be opened', 'info'); img.src = fr.result; };
  fr.readAsDataURL(file);
}
function submitRequest() {
  const r = S.rq; if (!r) return; r.err = {};
  const desc = (r.desc || '').trim(), link = (r.link || '').trim();
  if (desc.length < 6 && !r.photo && !link) r.err.desc = 'Describe it, or add a link or a picture';
  if (!(r.name || '').trim()) r.err.name = 'Add your name';
  if ((r.wa || '').replace(/\D/g, '').length < 7) r.err.wa = `Use a full number, like ${REG[S.region].phone}`;
  if (r.kind === 'bulk' && !(+r.qty >= 2)) r.err.qty = 'Bulk starts at 2 units';
  if (Object.keys(r.err).length) { renderRequest(); buzz('error'); const f = $('#sheet .err'); if (f) f.closest('.fld').scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); return; }
  const q = { no: 'RQ-' + S.rqseq++, kind: r.kind, who: r.name.trim(), biz: (r.biz || '').trim(), wa: r.wa.trim(), link, photo: r.photo, desc: desc || (link ? 'Item from the link' : 'Item in the picture'), size: (r.size || '').trim(), color: (r.color || '').trim(), qty: clamp(Math.round(+r.qty) || 1, 1, 9999), budget: (r.budget || '').trim(), by: r.by, at: Date.now(), status: 'new', mine: true, region: S.region };
  S.requests.unshift(q); S.me = { name: q.who, wa: q.wa }; r.done = q;
  if (!save()) { q.photo = null; save(); }
  renderRequest(); $('#sheet').scrollTop = 0; buzz('success');
  setTimeout(() => teamPing(`New ${q.kind === 'bulk' ? 'bulk request' : 'custom request'}: ${q.no} · ${esc(shortTitle(q.desc))}${q.qty > 1 ? ` × ${q.qty}` : ''}. Tap to quote it.`, 'requests', q.photo ? `<img src="${q.photo}" alt="">` : rqArt()), 2200);
}
function teamPing(msg, tab, th) { return ''; }
/* shopper side: account panel */
function rqCard(r) {
  const c = curNow('tr'), st = RQ_ST[r.status] || RQ_ST.new, l = rqLine(r, c), f = flight();
  let body = '', acts = '';
  if (r.status === 'new') { body = `<p>We’re looking for it. You’ll get one delivered price here and on WhatsApp, usually within a day.</p>`; acts = `<button class="btn sec sm" data-a="rqsim" data-no="${r.no}">${I('refresh')}Simulate our quote</button>`; }
  else if (r.status === 'quoted' && l) { body = `<div class="rq-quote"><span><small>${isZW() ? 'Price, duty included' : 'Delivered price'}${r.qty > 1 ? ', each' : ''}</small><b class="num">${fmt(l.each, c)}</b></span>${r.qty > 1 ? `<span><small>${r.qty} units${l.pct ? `, ${l.pct}% bulk saving` : ''}</small><b class="num">${fmt(l.total, c)}</b></span>` : ''}<span class="meta">${I('plane')}Flies ${wday(f.dep)} if you accept within <span class="num" data-cd="flight">${countdown(f.cutoff)}</span></span></div>`; acts = `<button class="btn pri sm press" data-a="rqaccept" data-no="${r.no}">${I('bag')}Accept and add to bag</button><button class="btn sec sm" data-a="rqdecline" data-no="${r.no}">Decline</button>`; }
  else if (r.status === 'accepted' && l) { body = `<p>Accepted at ${fmt(l.total, c)}${r.qty > 1 ? ` for ${r.qty}` : ''}. It’s in your bag and flies once you check out.</p>`; acts = `<button class="btn sec sm" data-a="cart">${I('bag')}View bag</button>`; }
  else if (r.status === 'declined') body = `<p>You declined this quote. Send a new request any time.</p>`;
  else body = `<p>We couldn’t find this one at a fair price. We’ve sent you close alternatives on WhatsApp.</p>`;
  const spec = [r.kind === 'bulk' ? 'Bulk' : '', r.size && 'Size ' + r.size, r.color, r.qty > 1 && r.qty + ' units'].filter(Boolean).map(esc).join(' · ');
  return `<div class="rq-card fade-in"><span class="rq-th">${r.photo ? `<img src="${r.photo}" alt="">` : rqArt()}</span><div class="rq-main"><div class="rq-top"><b>${esc(shortTitle(r.desc))}</b><span class="st ${st[1]}">${st[0]}</span></div><div class="dirt">${r.no} · ${ago(r.at)}${spec ? ' · ' + spec : ''}</div>${body}${acts ? `<div class="rq-acts">${acts}</div>` : ''}</div></div>`;
}
function myRequests() {
  const L = S.requests;
  return `<section class="panel" id="requests"><div class="sec-head" style="margin-bottom:10px"><div><h3>Your requests</h3><p class="meta" style="margin:0">Things you’ve asked us to find abroad, with live quotes.</p></div><button class="btn sec sm" data-a="request" data-v="one">${I('plus')}New request</button></div>
    ${L.length ? `<div class="stack" style="gap:10px">${L.map(rqCard).join('')}</div>` : `<div class="rq-empty"><span class="rq-th">${rqArt()}</span><span><b>Seen something you love?</b><small>Send a link or screenshot from any shop or video and we’ll quote you a delivered price.</small></span><span class="rq-acts"><button class="btn pri sm" data-a="request" data-v="one">${I('sparkle')}Request an item</button><button class="btn sec sm" data-a="request" data-v="bulk">Bulk order</button></span></div>`}</section>`;
}
/* shopper side: entry points */
function rqBand() {
  const ex = (S.hub === 'TR' && byId('tr-slitgown')) || byScore(live('tr'))[0], c = curNow('tr'), r = REG[S.region], f = flight();
  return `<section class="blk"><div class="rqband">
    <div class="rqb-copy"><span class="eyebrow">Request anything</span><h2>Seen it in ${HUBS[S.hub].name}? <em>We’ll get it.</em></h2>
      <p>Send a link or a screenshot from Instagram, TikTok or any shop. We find it in ${HUBS[S.hub].city} and quote you one delivered price, usually within a day.</p>
      <ul class="rqb-pts"><li>${I('check')}Nothing to pay until you accept the quote</li><li>${I('check')}Bulk supply for shops, salons, lodges and schools</li></ul>
      <div class="ctas"><button class="btn pri press" data-a="request" data-v="one">${I('sparkle')}Request an item</button><button class="btn sec press" data-a="request" data-v="bulk">${I('box')}Bulk and business</button></div></div>
    <div class="rqb-chat" aria-hidden="true"><div class="rqb-head"><span class="av">${logoSVG().split('</svg>')[0]}</svg></span><span><b>Nyasa202</b><small>Usually replies within a day</small></span></div>
      <div class="bub me b1"><span class="shot">${ex ? thumb(ex) : ''}</span><span>Can you get this in emerald, size M?</span></div>
      <div class="bub them b2"><span class="typing"><i></i><i></i><i></i></span></div>
      <div class="bub them b3"><b>Found it in ${HUBS[S.hub].city} ${I('check')}</b><span>Delivered to ${esc(r.pickups[0][1].split(',')[0])}: <b class="num">${ex ? fmt(cv(unit(ex).deal, c), c) : ''}</b></span><small>On the ${wday(f.dep)} ${tripW()}</small></div>
      <div class="bub me b4">Perfect, yes please!</div></div>
  </div></section>`;
}
const rqMini = () => `<section class="blk"><div class="minicta"><span><b>Not quite what you’re after?</b><br><span>Send us a link or screenshot of anything from ${HUBS[S.hub].name} and we’ll quote you a delivered price.</span></span><button class="btn sec sm" data-a="request" data-v="one">${I('sparkle')}Request anything</button></div></section>`;
/* team side */
function quoteOut(r) { return ''; }
function waText(r, l, c) { return `Hi ${r.who.split(' ')[0]}, it’s Nyasa202 about your request ${r.no}. We found it. ${isZW() ? 'Price with duty' : 'Delivered price'}: ${fmt(l.each, c)}${r.qty > 1 ? ` each, ${fmt(l.total, c)} for ${r.qty}` : ''}, collected from your pickup point. Accept it in your Nyasa202 account and it flies on the next flight.`; }
function rqHubRow(r) { return ''; }
function requestsHub() { return ''; }

/* ===================== 6c. Taste of Home: coming soon ===================== */
const EXPECT = [['grid', 'Order from home', 'Food, tea, fabric and crafts from Malawian makers, priced in your currency.'], ['box', 'Packed in Lilongwe', 'We check every item, pack it for the journey and handle the export paperwork.'], ['plane', 'Batched to your city', 'Orders to the same city fly together, so delivery costs a fraction of a parcel sent alone.'], ['pin', 'At your door', 'About 6 to 14 days, depending on the city. You’re only charged when your batch ships.']];
function routeMap() {
  const N = { MW: [508, 235], ZA: [484, 272], TR: [488, 76], GB: [366, 46], US: [55, 76] }, LAB = { MW: ['LLW', 'Lilongwe', 'r'], ZA: ['JNB', 'Johannesburg', 'l'], TR: ['IST', 'Istanbul', 'l'], GB: ['LHR', 'London', 't'], US: ['JFK', 'New York', 'b'] };
  const [ox, oy] = N.MW, anim = !reduced(), plane = IC.plane;
  const arcs = Object.keys(DEST).map((k, i) => {
    const [x, y] = N[k], dx = x - ox, dy = y - oy, len = Math.hypot(dx, dy); let nx = -dy / len, ny = dx / len; if (ny > 0) { nx = -nx; ny = -ny; }
    const bend = k === 'ZA' ? .55 : k === 'TR' ? .3 : .22, cx = (ox + x) / 2 + nx * len * bend, cy = (oy + y) / 2 + ny * len * bend, d = `M${ox} ${oy}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x} ${y}`, dur = 5 + i * .9, beg = (-i * 1.7).toFixed(1);
    return `<path class="arc" d="${d}"/><path class="arc-flow" d="${d}" style="animation-delay:${-i * .6}s"/>${anim ? `<g class="mplane" opacity="0"><path d="${plane}" transform="scale(-.62 .62) translate(-12 -14)"/><animateMotion dur="${dur}s" repeatCount="indefinite" begin="${beg}s" rotate="auto" path="${d}" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".42 0 .35 1"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.86;1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></g>` : ''}`;
  }).join('');
  const nodes = Object.keys(N).map(k => `<circle class="node ${k === 'MW' ? 'hub' : ''}" cx="${N[k][0]}" cy="${N[k][1]}" r="${k === 'MW' ? 6 : 4.5}"/>`).join('');
  const labs = Object.entries(LAB).map(([k, [code, city, side]]) => { const b = S.batch[k]; return `<span class="mlab ${side}" style="left:${N[k][0] / 6}%;top:${N[k][1] / 3}%"><b>${code}</b><small>${city}${b ? ` · ${b[0]}/${b[1]}` : ' · our hub'}</small></span>`; }).join('');
  return `<svg viewBox="0 0 600 300" aria-hidden="true"><defs><pattern id="rdots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="1.3" class="gd"/></pattern><radialGradient id="rfade" cx="70%" cy="55%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="rmask"><rect width="600" height="300" fill="url(#rfade)"/></mask></defs>
    <rect width="600" height="300" fill="url(#rdots)" mask="url(#rmask)"/><path class="eq" d="M0 194H600"/>${arcs}${nodes}<circle class="pulse" cx="${ox}" cy="${oy}" r="6"/></svg>${labs}<span class="eqlab">Equator</span>`;
}
function homeMW() {
  const L = live('mw'), d = DEST[S.dest], w = S.waitlist, sig = Object.keys(PZ.cat).some(k => CAT_MW.find(c => c.id === k));
  const votes = VOTES.map(v => [v[0], v[1], v[2], v[3] + (S.votes[v[0]] || 0)]).concat(Object.entries(S.votes).filter(([k]) => k.startsWith('u-')).map(([k, n]) => [k, k.slice(2).replace(/_/g, ' '), 'Your idea', n])).sort((a, b) => b[3] - a[3]);
  const shown = S.voteAll ? votes : votes.slice(0, 6), mk = S.makers.some(m => m.mine);
  const part = [['plane', 'Living abroad?', 'Join the waitlist for your city. Each city opens when enough people sign up.', w ? `${I('check')}You’re on the list` : 'Join the waitlist', 'waitlist', ''],
    ['thumb', 'Miss something from home?', 'Vote for what we stock first, or suggest something we haven’t thought of.', 'Vote and suggest', 'scrollto', 'vote'],
    ['store', 'Make or sell in Malawi?', 'Food, tea, fabric, crafts or beauty. Reach Malawians in four countries while we handle export, packing and payment.', mk ? `${I('check')}Application received` : 'Apply as a maker', 'maker', '']];
  const strip = `<span>${I('clock')}Coming soon</span><span>${I('plane')}First batches to Johannesburg, London, New York and Istanbul</span><span>${I('store')}Makers wanted</span><span>${I('thumb')}You choose the first shelf</span>`;
  return `<div class="wrap">
    ${heroPhoto('mw')}
    <div class="soon-strip" aria-hidden="true"><div class="ss-track">${strip}${strip}</div></div>
    <section class="blk">${head('Be part of it', 'Taste of Home is being built with the people who’ll use it.')}<div class="part">${part.map(([ic, h, p, cta, a, v], i) => `<article class="pcard"><span class="pi">${I(ic)}</span><h3>${h}</h3><p>${p}</p><button class="btn ${i ? 'sec' : 'pri'} sm press" data-a="${a}" ${v ? `data-v="${v}"` : ''}>${cta}${I('arrow')}</button></article>`).join('')}</div></section>
    <section class="blk" id="routes">${head('Where we’re flying first', 'A city opens when its waitlist fills. Join yours to bring opening day closer.')}
      <div class="routes"><div class="rmap">${routeMap()}</div><div class="board">${Object.entries(DEST).map(([k, x]) => { const b = S.batch[k], on = w && w.city === k; return `<div class="dep ${on ? 'on' : ''}"><span class="dc">${flag(k)}<b class="mono">${IATA[k]}</b></span><span class="dn"><b>${x.city}</b><small class="num">${b[0]} of ${b[1]} joined${b[0] >= b[1] ? ' · opening soon' : ''}</small><span class="bar acc"><i style="width:${Math.min(100, b[0] / b[1] * 100)}%"></i></span></span>${on ? `<span class="tag acc">Joined</span>` : `<button class="btn sec sm" data-a="waitlist" data-v="${k}">Join</button>`}</div>`; }).join('')}
        <button class="linkbtn dep-more" data-a="waitlist" data-v="other">${I('plus')}Somewhere else? Tell us your city</button></div></div></section>
    <section class="blk" id="expect">${head('What to expect', 'How it will work when your city opens.')}<ol class="expect">${EXPECT.map(([ic, h, p], i) => `<li><span class="xn"><span class="mono">0${i + 1}</span>${I(ic)}</span><b>${h}</b><small>${p}</small></li>`).join('')}</ol></section>
    <section class="blk" id="mw-shop">${head(sig ? 'Picked for you' : 'A first look at the shelf', `Expected prices, delivered to ${d.name}. Tap the bell and we’ll tell you when each one is ready.`)}<div class="subchips" role="group" aria-label="Categories">${[{ id: 'all', name: 'Everything' }, ...CAT_MW].map(c => `<button class="chip" data-a="mwcat" data-v="${c.id}" aria-pressed="${(S.mwcat || 'all') === c.id}">${c.name}</button>`).join('')}</div>
      ${grid(byScore(L.filter(p => (!S.mwcat || S.mwcat === 'all' || p.cat === S.mwcat))), 'shelf')}</section>
    <section class="blk" id="vote">${head('Vote for what we stock first', 'The most-wanted items go on the shelf when we open.', votes.length > 6 ? `<button class="linkbtn" data-a="voteall">${S.voteAll ? 'Show fewer' : `Show all ${votes.length}`}</button>` : '')}
      <div class="votes">${shown.map(v => { const on = S.myvotes.includes(v[0]); return `<div class="vote"><button class="vb press" data-a="vote" data-v="${v[0]}" aria-pressed="${on}" aria-label="Vote for ${esc(v[1])}">${I('thumb')}<span class="num">${v[3]}</span></button><span><b>${esc(v[1])}</b><small>${esc(v[2])}</small></span></div>`; }).join('')}</div>
      <form class="fields" style="margin-top:12px" data-form="idea"><div class="fld"><label for="idea">Suggest something from home</label><input id="idea" maxlength="60" placeholder="Zitumbuwa mix"></div><div class="fld" style="align-content:end"><button class="btn sec" type="submit">${I('plus')}Add my idea</button></div></form></section>
    <section class="blk" id="makers"><div class="mkband"><div class="mk-copy"><span class="eyebrow">For makers and local sellers</span><h2>Make something Malawians abroad miss?</h2><p>Sell through Taste of Home. Drop off at our Lilongwe hub or a partner point in Blantyre or Mzuzu. We pack and export it, and pay you in kwacha when your items ship.</p>
      <div class="ctas"><button class="btn pri press" data-a="maker">${mk ? `${I('check')}Application received` : `${I('store')}Apply as a maker`}</button><span class="meta">${mk ? 'We’ll call you within 3 working days' : 'Takes about 3 minutes'}</span></div></div>
      <ol class="mk-steps">${[['Apply', 'Tell us what you make and how many you can supply each month.'], ['Sample and checks', 'We try a sample and check packaging and labels for export.'], ['Photos and listing', 'We photograph your products and write the listing for you.'], ['Get paid', 'In kwacha, by mobile money or bank, when the batch ships.']].map(([h, p], i) => `<li><span class="n">${i + 1}</span><span><b>${h}</b><small>${p}</small></span></li>`).join('')}</ol></div></section>
  </div>`;
}
function openWaitlist(k) {
  closeMega(); closePop();
  const cur = S.waitlist;
  S.wl = { city: k || (cur && cur.city) || S.dest, other: (cur && cur.other) || '', name: S.me.name || '', contact: (cur && cur.contact) || S.me.wa || '', wants: (cur && cur.wants) || [], err: {}, done: !k && !!cur };
  renderWaitlist(); showModal('narrow');
}
const WANTS = ['Tea and coffee', 'Chilli sauce', 'Nsima flour', 'Usipa', 'Chitenje', 'Crafts', 'Baobab', 'Honey'];
function renderWaitlist() {
  const w = S.wl; if (!w) return; const sh = $('#sheet'), y = sh.scrollTop, x = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button>`;
  if (w.done) {
    const s = S.waitlist, b = S.batch[s.city], cn = s.city === 'other' ? s.other : DEST[s.city].city;
    sh.innerHTML = `${x}<div class="co rq-done">${OKMARK}<div><h2>You’re on the list</h2><p class="meta" style="margin:8px 0 0">${b ? `You’re number <b class="num">${b[0]}</b> in ${esc(cn)}. The city opens at ${b[1]}.` : `We’ve noted ${esc(cn)}. When enough people there join, we’ll add it to the routes.`} We’ll message <b>${esc(s.contact)}</b> the day it opens.</p></div>
      ${b ? `<div class="wl-meter"><div class="lbl"><span>${esc(cn)}</span><b class="num">${b[0]} / ${b[1]}</b></div><div class="bar acc"><i style="width:${Math.min(100, b[0] / b[1] * 100)}%"></i></div><small>${Math.max(0, b[1] - b[0])} more to open. Every friend who joins brings it closer.</small></div>` : ''}
      <div class="co-foot"><button class="btn sec" data-a="share">${I('send')}Invite friends</button><button class="btn pri" data-a="wlvote">${I('thumb')}Vote for the first shelf</button></div></div>`;
    return;
  }
  const e = k => w.err[k] ? `<span class="err">${w.err[k]}</span>` : '';
  sh.innerHTML = `${x}<form class="co" data-form="waitlist" novalidate><div><span class="eyebrow">Taste of Home · coming soon</span><h2>Join the waitlist</h2><p class="meta" style="margin:6px 0 0">Pick your city. When it fills up we open it, and you hear first.</p></div>
    <div><div class="lbl">Your city</div><div class="opts two">${Object.entries(DEST).map(([k, d]) => { const b = S.batch[k]; return `<label class="opt"><input type="radio" name="wlcity" data-wl="city" value="${k}" ${w.city === k ? 'checked' : ''}><span><b>${flag(k)} ${d.city}</b><small class="num">${b[0]} of ${b[1]} joined</small></span></label>`; }).join('')}<label class="opt" style="grid-column:1 / -1"><input type="radio" name="wlcity" data-wl="city" value="other" ${w.city === 'other' ? 'checked' : ''}><span><b>Somewhere else</b><small>Tell us where and we’ll count you in</small></span></label></div></div>
    <div class="fields">${w.city === 'other' ? `<div class="fld wide"><label for="wl-other">City and country</label><input id="wl-other" data-wl="other" value="${esc(w.other)}" placeholder="Manchester, United Kingdom">${e('other')}</div>` : ''}
      <div class="fld"><label for="wl-name">Your name</label><input id="wl-name" data-wl="name" value="${esc(w.name)}" placeholder="Grace Mbewe" autocomplete="name">${e('name')}</div>
      <div class="fld"><label for="wl-contact">WhatsApp or email</label><input id="wl-contact" data-wl="contact" value="${esc(w.contact)}" placeholder="+44 7700 900123" autocomplete="email">${e('contact')}</div></div>
    <div><div class="lbl">What would you order first? <span class="opt-l">optional</span></div><div class="sg-chips" style="padding:0">${WANTS.map(t => `<button type="button" class="chip" data-a="wlwant" data-v="${t}" aria-pressed="${w.wants.includes(t)}">${t}</button>`).join('')}</div></div>
    <div class="note">${I('lock')}<span>We only use this to tell you when your city opens. No spam, and you can leave the list any time.</span></div>
    <div class="co-foot"><span class="meta">Free, no payment needed</span><button class="btn pri press" type="submit">${I('bell')}Join the waitlist</button></div></form>`;
  sh.scrollTop = y;
}
function submitWaitlist() {
  const w = S.wl; if (!w) return; w.err = {};
  if (w.city === 'other' && !(w.other || '').trim()) w.err.other = 'Add your city';
  if (!(w.name || '').trim()) w.err.name = 'Add your name';
  const ct = (w.contact || '').trim(); if (!(/@.+\./.test(ct) || ct.replace(/\D/g, '').length >= 7)) w.err.contact = 'Add a WhatsApp number or an email';
  if (Object.keys(w.err).length) { renderWaitlist(); buzz('error'); return; }
  const prev = S.waitlist; if (prev && prev.city !== w.city && S.batch[prev.city]) S.batch[prev.city][0] = Math.max(0, S.batch[prev.city][0] - 1);
  if (!(prev && prev.city === w.city) && S.batch[w.city]) S.batch[w.city][0]++;
  S.waitlist = { city: w.city, other: (w.other || '').trim(), cityName: w.city === 'other' ? w.other.trim() : DEST[w.city].city, name: w.name.trim(), contact: ct, wants: w.wants, at: Date.now() };
  if (DEST[w.city]) { S.dest = w.city; S.cur.TOH = DEST[w.city].cur; }
  S.me = { ...S.me, name: w.name.trim() }; save(); w.done = true; renderWaitlist(); $('#sheet').scrollTop = 0; confetti(); buzz('success');
  if (S.view === 'home' && S.dir === 'mw') setTimeout(rerender, 300);
}
function openMaker() {
  closeMega(); closePop();
  S.mk = { name: S.me.name || '', biz: '', what: 'Food and pantry', where: REG[S.region].city, wa: S.me.wa || '', about: '', cap: '20 to 100 a month', err: {} };
  renderMaker(); showModal('narrow');
}
function renderMaker() {
  const m = S.mk; if (!m) return; const sh = $('#sheet'), y = sh.scrollTop, x = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button>`;
  if (m.done) {
    sh.innerHTML = `${x}<div class="co rq-done">${OKMARK}<div><h2>Application received</h2><p class="meta" style="margin:8px 0 0">Thank you, ${esc(m.name.split(' ')[0])}. Our ${REG[S.region].city} team will call <b>${esc(m.wa)}</b> within 3 working days to arrange a sample of ${esc(m.biz)}’s products.</p></div>
      <ol class="rq-flow"><li class="done"><span class="n">${I('check')}</span><span><b>Applied</b><small>Just now</small></span></li><li><span class="n">2</span><span><b>Call and sample</b><small>We try your product and check the packaging</small></span></li><li><span class="n">3</span><span><b>Photos and listing</b><small>Ready for opening day</small></span></li></ol>
      <div class="co-foot"><button class="btn sec" data-a="share">${I('send')}Tell another maker</button><button class="btn pri" data-a="close">Done</button></div></div>`;
    return;
  }
  const e = k => m.err[k] ? `<span class="err">${m.err[k]}</span>` : '', sel = (k, l, arr) => `<div class="fld"><label for="mk-${k}">${l}</label><select id="mk-${k}" data-mk="${k}">${arr.map(v => `<option ${v === m[k] ? 'selected' : ''}>${v}</option>`).join('')}</select></div>`;
  const inp = (k, l, ph, type = 'text') => `<div class="fld"><label for="mk-${k}">${l}</label><input id="mk-${k}" type="${type}" data-mk="${k}" value="${esc(m[k])}" placeholder="${esc(ph)}">${e(k)}</div>`;
  sh.innerHTML = `${x}<form class="co" data-form="maker" novalidate><div><span class="eyebrow">For makers and local sellers</span><h2>Sell on Taste of Home</h2><p class="meta" style="margin:6px 0 0">Tell us about what you make. There’s no fee to apply, and we only take a share when something sells.</p></div>
    <div class="fields">${inp('name', 'Your name', S.region === 'ZW' ? 'Rudo Moyo' : 'Grace Chirwa')}${inp('biz', 'Business or brand', S.region === 'ZW' ? 'Mai Rudo’s Dovi' : 'Mama Grace’s Chilli')}${sel('what', 'What you make', ['Food and pantry', 'Tea and coffee', 'Fabric and fashion', 'Crafts and décor', 'Beauty and body care', 'Something else'])}${sel('where', 'Where you’re based', S.region === 'ZW' ? ['Harare', 'Bulawayo', 'Mutare', 'Gweru', 'Another town'] : ['Lilongwe', 'Blantyre', 'Mzuzu', 'Zomba', 'Another district'])}${inp('wa', 'WhatsApp number', REG[S.region].phone, 'tel')}${sel('cap', 'How many can you make?', ['Under 20 a month', '20 to 100 a month', 'Over 100 a month'])}
      <div class="fld wide"><label for="mk-about">About your products</label><textarea id="mk-about" data-mk="about" maxlength="500" style="min-height:96px" placeholder="What it is, sizes or weights, and where you sell it now.">${esc(m.about)}</textarea></div></div>
    <div class="co-foot"><span class="meta">We reply within 3 working days</span><button class="btn pri press" type="submit">${I('send')}Send application</button></div></form>`;
  sh.scrollTop = y;
}
function submitMaker() {
  const m = S.mk; if (!m) return; m.err = {};
  if (!(m.name || '').trim()) m.err.name = 'Add your name'; if (!(m.biz || '').trim()) m.err.biz = 'Add your business or brand';
  if ((m.wa || '').replace(/\D/g, '').length < 7) m.err.wa = 'Add a WhatsApp number';
  if (Object.keys(m.err).length) { renderMaker(); buzz('error'); return; }
  const a = { id: 'mk' + Date.now().toString(36), name: m.name.trim(), biz: m.biz.trim(), what: m.what, where: m.where, wa: m.wa.trim(), about: (m.about || '').trim(), cap: m.cap, at: Date.now(), status: 'pending', mine: true };
  S.makers.unshift(a); S.me = { ...S.me, name: a.name, wa: S.me.wa || a.wa }; save(); m.done = true; renderMaker(); $('#sheet').scrollTop = 0; buzz('success');
  setTimeout(() => teamPing(`New maker application: ${esc(a.biz)}, ${esc(a.where)} · ${esc(a.what.toLowerCase())}.`, 'sellers', `<span class="pi-ic">${I('store')}</span>`), 1800);
  if (S.view === 'home' && S.dir === 'mw') setTimeout(rerender, 300);
}
function waitlistPanel() {
  const s = S.waitlist;
  return `<div class="panel"><h3>Taste of Home waitlist</h3><p>Each city opens at its goal. Message everyone on the list the day it opens.</p><div class="ibars">${Object.entries(DEST).map(([k, d]) => { const b = S.batch[k]; return `<div class="ib-row"><span>${flag(k)} ${d.city}</span><span class="bar acc"><i style="width:${Math.min(100, b[0] / b[1] * 100)}%"></i></span><b class="num">${b[0]}/${b[1]}</b></div>`; }).join('')}</div>${s ? `<div class="note" style="margin-top:10px">${I('user')}<span>Latest: ${esc(s.name)}, ${esc(s.cityName)}${s.wants.length ? ` · wants ${esc(s.wants.join(', ').toLowerCase())}` : ''}</span></div>` : ''}</div>`;
}
function makersPanel() {
  const L = S.makers;
  return `<div class="panel" style="margin-top:14px"><h3>Taste of Home makers</h3><p>Malawian producers who want to sell abroad. Call, collect a sample, then approve.</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Maker</th><th>Makes</th><th>Based in</th><th>Capacity</th><th>Status</th><th></th></tr></thead><tbody>
    ${L.map(m => { const wa = m.wa.replace(/\D/g, ''); return `<tr><td><b>${esc(m.biz)}</b>${m.example ? ' <span class="tag">Example</span>' : ''}<div class="dirt">${esc(m.name)} · ${ago(m.at)}</div>${m.about ? `<div class="meta" style="max-width:38ch">${esc(m.about)}</div>` : ''}</td><td>${esc(m.what)}</td><td>${esc(m.where)}</td><td class="dirt">${esc(m.cap)}</td><td><span class="st ${m.status === 'approved' ? 's5' : 's0'}">${m.status === 'approved' ? 'Approved' : 'To call'}</span></td><td><span style="display:flex;gap:6px;justify-content:flex-end">${wa ? `<a class="btn sec sm" href="https://wa.me/${wa}" target="_blank" rel="noopener">${I('chat')}Call</a>` : ''}${m.status === 'pending' ? `<button class="btn pri sm" data-a="mkapprove" data-v="${m.id}">Approve</button>` : ''}</span></td></tr>`; }).join('')}</tbody></table></div></div>`;
}
function shareStore() {
  const d = { title: 'Taste of Home by Nyasa202', text: 'Malawian food, tea and crafts, delivered abroad. Join the waitlist for your city.', url: location.href.split('#')[0] };
  const copy = () => { try { navigator.clipboard.writeText(d.url).then(() => toast('Link copied. Send it to friends.', 'copy'), () => toast('Copy this page’s address to share it', 'info')); } catch (e) { toast('Copy this page’s address to share it', 'info'); } };
  if (navigator.share) navigator.share(d).catch(err => { if (!err || err.name !== 'AbortError') copy(); }); else copy();
}

/* ===================== 6d. AI avatar for the Mirror ===================== */
const AV_ST = ['Finding you in the video', 'Picking front, side and back views', 'Measuring your proportions', 'Building your avatar'];
function turnFig() { return `<span class="tf">${mannequin(S.mir.shape, S.mir.tone)}</span><span class="tf-ring"></span>`; }
function avatarBand() {
  const A = S.avatar;
  if (A) return `<div class="avband done fade-in"><div class="av-frames">${A.frames.map((f, i) => `<img src="${f}" alt="${['Front', 'Side', 'Back'][i] || 'Your'} view">`).join('')}</div><div class="av-copy"><span class="eyebrow">Your digital twin</span><h3>Your avatar is ready</h3><p>It stands in for you in the Mirror below. Photo-real try-on, where the outfit is blended onto you with matching light and folds, plugs into this avatar at launch.</p>
    <div class="av-acts">${S.mir.mode !== 'photo' ? `<button class="btn pri sm" data-a="mmode" data-v="photo">${I('user')}Use my avatar</button>` : ''}<button class="btn sec sm" data-a="avatar">${I('refresh')}Redo</button><button class="btn sec sm" data-a="avdel">${I('trash')}Delete</button></div>${S.perkDoor ? `<div class="perk">${I('truck')}<span><b>Perk ready:</b> free door delivery on your next order</span></div>` : ''}</div></div>`;
  return `<div class="avband fade-in"><div class="av-spin" aria-hidden="true">${turnFig()}<span class="scan"></span></div><div class="av-copy"><span class="eyebrow">New · AI try-on</span><h3>Make your digital twin</h3><p>Record a 15-second video turning slowly on the spot. We turn it into an avatar of you, so outfits are tried on your real shape instead of a guess.</p>
    <div class="perk">${I('truck')}<span><b>Free door delivery</b> on your next order when you make yours</span></div><div class="av-acts"><button class="btn pri sm press" data-a="avatar">${I('camera')}Create my avatar</button><span class="meta">About a minute</span></div></div></div>`;
}
function openAvatar() { S.av = { step: 'intro', stage: 0, frames: [] }; renderAv(); showModal('mid'); }
function renderAv() {
  const A = S.av; if (!A) return; const x = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button>`; let h = '';
  if (A.step === 'intro') h = `<div class="co av"><div><span class="eyebrow">AI try-on</span><h2>Create your digital twin</h2><p class="meta" style="margin:6px 0 0">One short video gives us your front, sides and back, so clothes are tried on your real shape.</p></div>
    <div class="av-how"><div class="av-demo" aria-hidden="true">${turnFig()}<span class="scan"></span><span class="corners"></span></div>
      <ol class="av-tips"><li><b>Full body in frame</b><span>Head to feet, phone propped at waist height.</span></li><li><b>Plain wall, good light</b><span>Daylight from a window works best.</span></li><li><b>Fitted clothes</b><span>Leggings and a T-shirt show your shape. Tie long hair back.</span></li><li><b>Turn slowly on the spot</b><span>One full turn in about 15 seconds, arms a little away from your sides.</span></li></ol></div>
    <div class="perk big">${I('truck')}<span><b>Your reward: free door delivery</b><small>On your next order, anywhere we deliver.</small></span></div>
    <div class="note">${I('lock')}<span>Your video is only used to build your avatar. In this preview it never leaves your device, and you can delete it any time.</span></div>
    <div class="co-foot"><button class="btn sec" data-a="avphoto">${I('user')}Use a photo instead</button><button class="btn pri press" data-a="avrec">${I('camera')}Record or upload a video</button></div></div>`;
  else if (A.step === 'build') h = `<div class="co av"><div><span class="eyebrow">AI try-on</span><h2>Building your avatar</h2></div><div class="av-build"><div class="av-frames big">${[0, 1, 2].map(i => A.frames[i] ? `<img src="${A.frames[i]}" alt="">` : A.single && i ? '' : '<span class="sk"></span>').join('')}</div>
    <ol class="av-steps">${AV_ST.map((s, i) => `<li class="${i < A.stage ? 'done' : i === A.stage ? 'now' : ''}"><span class="d">${i < A.stage ? I('check') : ''}</span>${s}</li>`).join('')}</ol></div><div class="bar acc"><i style="width:${A.stage / AV_ST.length * 100}%"></i></div></div>`;
  else h = `<div class="co av rq-done">${OKMARK}<div><h2>Your avatar is ready</h2><p class="meta" style="margin:8px 0 0">${A.frames.length > 1 ? 'Front, side and back captured.' : 'Captured from your photo. A turnaround video gives a better fit, so you can redo it any time.'}</p></div><div class="av-frames big">${A.frames.map(f => `<img src="${f}" alt="">`).join('')}</div>
    <div class="perk big">${I('truck')}<span><b>Perk unlocked: free door delivery</b><small>Applied at checkout on your next order.</small></span></div>
    <div class="note">${I('sparkle')}<span>Photo-real try-on, with the outfit blended onto you, connects at launch. Until then your avatar stands in the Mirror with the fitting layers.</span></div>
    <div class="co-foot"><button class="btn sec" data-a="close">Done</button><button class="btn pri" data-a="avuse">${I('hanger')}Try outfits on it</button></div></div>`;
  $('#sheet').innerHTML = x + h;
}
function shrink(src, h, q = .8) { const H = Math.min(h, src.height), W = Math.round(src.width * H / src.height), c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(src, 0, 0, W, H); return c.toDataURL('image/jpeg', q); }
function avFromVideo(file) {
  if (!file) return; if (/^image\//.test(file.type)) { avFromPhoto(file); return; }
  if (!/^video\//.test(file.type)) { toast('Choose a video, like an MP4 or MOV', 'info'); return; }
  const A = S.av || (S.av = { frames: [] }); Object.assign(A, { step: 'build', stage: 0, frames: [], single: false }); renderAv();
  const url = URL.createObjectURL(file), v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto';
  let over = false; const fail = () => { if (over) return; over = true; URL.revokeObjectURL(url); if (S.av !== A) return; A.step = 'intro'; renderAv(); toast('That video couldn’t be read here. Try an MP4, or use a photo.', 'info'); };
  const to = setTimeout(fail, 15000);
  const grab = t => new Promise((res, rej) => { const on = () => { v.removeEventListener('seeked', on); try { const c = document.createElement('canvas'), H = Math.min(1100, v.videoHeight); c.height = H; c.width = Math.round(v.videoWidth * H / v.videoHeight); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); res(c); } catch (e) { rej(e); } }; v.addEventListener('seeked', on); v.currentTime = t; });
  v.addEventListener('error', fail);
  v.addEventListener('loadeddata', async () => {
    try {
      const d = isFinite(v.duration) && v.duration > 0 ? v.duration : 1; let big = null;
      for (const x of [.04, .27, .52]) { const c = await grab(Math.min(d - .05, d * x)); if (over) return; if (!big) big = c.toDataURL('image/jpeg', .82); A.frames.push(shrink(c, 260, .74)); if (S.av === A) renderAv(); }
      over = true; clearTimeout(to); URL.revokeObjectURL(url); avFinish(A, big);
    } catch (e) { clearTimeout(to); fail(); }
  }, { once: true });
  v.src = url; v.load();
}
function avFromPhoto(file) {
  if (!file || !/^image\//.test(file.type)) { toast('Choose a photo, like a JPG or PNG', 'info'); return; }
  const A = S.av || (S.av = { frames: [] }); Object.assign(A, { step: 'build', stage: 0, frames: [], single: true }); renderAv();
  const fr = new FileReader();
  fr.onload = () => { const img = new Image(); img.onload = () => { A.frames = [shrink(img, 260, .74)]; if (S.av === A) renderAv(); avFinish(A, shrink(img, 1100, .82)); }; img.onerror = () => { A.step = 'intro'; renderAv(); toast('That image couldn’t be opened', 'info'); }; img.src = fr.result; };
  fr.readAsDataURL(file);
}
function avFinish(A, big) {
  let saved = false;
  const commit = () => {
    if (saved) return; saved = true;
    if (big) { PHOTO = big; try { localStorage.setItem(KEY + 'photo', PHOTO); } catch (e) {} }
    S.avatar = { at: Date.now(), frames: A.frames.slice(0, 3), from: A.single ? 'photo' : 'video' }; S.perkDoor = true; S.mir.mode = 'photo'; S.calibrating = true;
    if (!save()) { S.avatar.frames = S.avatar.frames.slice(0, 1); save(); }
    if (S.view === 'mirror' && S.av !== A) renderMirror();
  };
  const step = reduced() ? 160 : 820;
  const tick = () => {
    if (S.av !== A) { commit(); return; }
    A.stage++; renderAv();
    if (A.stage < AV_ST.length) setTimeout(tick, step);
    else setTimeout(() => { commit(); if (S.av === A) { A.step = 'done'; renderAv(); confetti(); buzz('success'); if (S.view === 'mirror') renderMirror(); } }, step);
  };
  setTimeout(tick, step);
}

/* ===================== 6e. shopping insights ===================== */
const ZERO0 = [['curtains', 31], ['wigs', 24], ['phone cases', 19], ['baby walker', 12], ['school shoes black', 9], ['bridesmaid dresses', 7]];
function hsh(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }
function insData() {
  return P.filter(p => p.dir === 'tr' && !p.custom && !p.sellerMwk).map(p => {
    const v0 = Math.round(p.pop * p.pop / 9 * (.55 + hsh(p.id) * .9)), a0 = Math.round(v0 * (.025 + hsh(p.id + 'a') * .11));
    const mv = PZ.views[p.id] || 0, ma = PZ.adds[p.id] || 0, v = v0 + mv, a = a0 + ma;
    return { p, v, a, cr: v ? a / v : 0, mine: mv };
  });
}
function insRow(r, mx, leak) {
  return `<div class="ins-row"><span class="hth">${thumb(r.p)}</span><span class="nm"><span>${esc(r.p.name)}${r.mine ? ' <span class="tag acc">You</span>' : ''}</span><small class="dirt">${r.v.toLocaleString('en-GB')} views · ${r.a} adds · ${(r.cr * 100).toFixed(1)}%</small>${leak ? '' : `<span class="bar acc"><i style="width:${r.v / mx * 100}%"></i></span>`}</span>${leak ? `<button class="btn sec sm" data-a="open" data-id="${r.p.id}">Check</button>` : ''}</div>`;
}
function insightsHub() { return ''; }
function zeroCheck(q) { if (!S.p13nOn || P.some(p => !p.oos && !p.custom && matches(p, q))) return; PZ.zero = [q, ...PZ.zero.filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 12); mem.set('pz', PZ); }
function becauseRail(p) {
  if (!p) return '';
  const L = live('tr').filter(x => x.id !== p.id && !PZ.recent.slice(0, 3).includes(x.id));
  const same = byScore(L.filter(x => x.cat === p.cat && x.sub === p.sub)), near = byScore(L.filter(x => x.cat === p.cat && x.sub !== p.sub));
  const l = [...same.slice(0, 4), ...lookFor(p), ...near].filter((x, i, a) => a.indexOf(x) === i).slice(0, 10);
  return l.length >= 3 ? `<section class="blk fade-in">${head('Because you viewed', esc(p.name))}${rail(l)}</section>` : '';
}

/* ===================== 7. router, motion, events, boot ===================== */
const HSTK = [location.hash || '#home'], SCROLL = {};
let baseHash = 'home', rendered = false, replacing = false, wasBack = false, pendingFrom = null, pendingCi = null;
function nav(h) {
  h = '#' + h; closeMega(); closePop(); $('#suggest').hidden = true;
  if (location.hash === h || (!location.hash && h === '#home')) { route(); return; }
  if (!h.startsWith('#p-')) SCROLL[location.hash || '#home'] = scrollY; else SCROLL[location.hash || '#home'] = scrollY;
  HSTK.push(h); location.hash = h;
}
function closeProductNav() {
  let k = 0; for (let i = HSTK.length - 1; i >= 0 && HSTK[i].startsWith('#p-'); i--) k++;
  if (k && HSTK.length > k) history.go(-k); else { replacing = true; location.replace('#' + baseHash); }
}
window.addEventListener('hashchange', () => {
  const h = location.hash || '#home';
  if (replacing) { HSTK[HSTK.length - 1] = h; replacing = false; wasBack = false; }
  else { const j = HSTK.lastIndexOf(h); if (j > -1 && j < HSTK.length - 1) { HSTK.length = j + 1; wasBack = true; } else { if (HSTK[HSTK.length - 1] !== h) HSTK.push(h); wasBack = false; } }
  route();
});
function parseHash(h) {
  h = (h || '').replace(/^#/, '') || 'home';
  if (h.startsWith('p-')) return { overlay: h.slice(2) };
  if (h.startsWith('c-')) { const [cat, sub] = h.slice(2).split('-'); return { view: 'listing', arg: { kind: 'cat', cat, sub: sub || null, dir: CAT_MW.find(c => c.id === cat) ? 'mw' : 'tr' } }; }
  if (h.startsWith('col-')) return { view: 'listing', arg: { kind: 'col', id: h.slice(4), dir: 'tr' } };
  if (h.startsWith('s-')) return { view: 'listing', arg: { kind: 'seller', id: h.slice(2) } };
  if (['deals', 'saved', 'search'].includes(h)) return { view: 'listing', arg: { kind: h, dir: h === 'deals' ? 'tr' : undefined } };
  if (['home', 'cats', 'mirror', 'account', 'sell', 'hub'].includes(h)) return { view: h };
  return { view: 'home' };
}
function route() {
  const r = parseHash(location.hash);
  if (r.overlay) {
    if (!rendered) { S.view = 'home'; render(); }
    openProduct(r.overlay, pendingFrom, pendingCi); pendingFrom = null; pendingCi = null; return;
  }
  if ($('#modal').classList.contains('open')) { $('#modal').classList.remove('open', 'instant'); $('#modal').setAttribute('aria-hidden', 'true'); S.pm = null; S.co = null; if (!$('#cart').classList.contains('open')) { $('#scrim').classList.remove('on'); document.body.classList.remove('locked'); } }
  const key = (location.hash || '#home').slice(1), sameBase = key === baseHash && rendered;
  baseHash = key;
  if (r.arg && r.arg.dir && r.arg.dir !== S.dir) { S.dir = r.arg.dir; save(); }
  const fk = JSON.stringify(r.arg || r.view); if (fk !== S.fkey) { S.filters = {}; S.fkey = fk; }
  if (r.view === 'listing' && r.arg.kind === 'cat') track('cat', r.arg.cat);
  S.view = r.view; S.arg = r.arg || null;
  if (!(r.view === 'listing' && r.arg.kind === 'search') && document.activeElement !== $('#q')) { $('#q').value = ''; S.q = ''; }
  render(sameBase || wasBack);
  const y = wasBack || sameBase ? (SCROLL['#' + key] || 0) : 0;
  window.scrollTo(0, y); wasBack = false;
  if (S.pendingScroll) { const el = $('#' + S.pendingScroll); S.pendingScroll = null; if (el) setTimeout(() => el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }), 60); }
  if (S.openCartAfter) { S.openCartAfter = false; openCart(); }
}
function render(quiet) {
  const v = S.view; let html = '';
  if (v === 'home') html = S.dir === 'tr' ? homeTR() : homeMW();
  else if (v === 'listing') html = listing(S.arg);
  else if (v === 'cats') html = catsView();
  else if (v === 'mirror') html = mirrorView();
  else if (v === 'account') html = accountView();
  else if (v === 'sell') html = sellView();
  else if (v === 'hub') html = hubView();
  $('#main').innerHTML = quiet ? html : `<div class="fade-in">${html}</div>`;
  if (v === 'hub' && S.hubTab === 'pricing') renderPreview(); if (v === 'hub' && S.hubTab === 'zim') zimPreview();
  rendered = true; renderHeader(); tickAll(); measure(); startHero();
}
const keepY = fn => { const y = scrollY; fn(); window.scrollTo(0, y); };
const rerender = () => keepY(() => render(true));
function setDir(d, keepQ) {
  if (d === S.dir) return; S.dir = d; S.mwcat = 'all'; save(); buzz('medium');
  if (keepQ) { S.view = 'listing'; nav('search'); return; }
  if ((S.view === 'listing' && S.arg && (S.arg.kind === 'cat' || S.arg.kind === 'col' || S.arg.kind === 'deals')) || ['account', 'mirror', 'sell', 'hub'].includes(S.view)) { nav('home'); return; }
  render(); if (S.view === 'home') window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
}
function measure() { const t = $('#top'); if (t) document.documentElement.style.setProperty('--hdr', (t.classList.contains('hide') ? 0 : t.offsetHeight) + 'px'); }
function tickAll() {
  const f = flight(), m = new Date(); m.setHours(24, 0, 0, 0);
  $$('[data-cd]').forEach(el => { el.textContent = countdown(el.dataset.cd === 'flight' ? f.cutoff : m); });
}
setInterval(tickAll, 1000);

/* ---------- motion ---------- */
function toast(msg, ic = 'check', act) {
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = I(ic) + `<span>${msg}</span>` + (act ? `<button class="linkbtn" style="color:var(--gold);padding:2px 6px" data-a="${act.a}">${act.label}</button>` : '');
  if (act) t.style.pointerEvents = 'auto';
  const box = $('#toasts'); while (box.children.length > 2) box.firstChild.remove();
  box.appendChild(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, act ? 3600 : 2600);
}
function fly(fromEl, p, ci) {
  if (!fromEl || reduced() || !document.body.animate) return;
  const tgt = isPhone() ? $('#tabbar [data-a=cart]') : $('#cartbtn'); if (!tgt) return;
  const a = fromEl.getBoundingClientRect(), b = tgt.getBoundingClientRect(), co = (p.colors[ci] || p.colors[0])[1];
  const sz = Math.min(120, a.width * .6), f = document.createElement('div');
  f.className = 'fly'; f.style.cssText = `width:${sz}px;height:${sz}px;left:${a.left + a.width / 2 - sz / 2}px;top:${a.top + a.height / 2 - sz / 2}px;background:color-mix(in oklab, ${co} 18%, var(--tile))`;
  f.innerHTML = thumb(p, co); document.body.appendChild(f);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  f.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx * .5}px, ${dy * .5 - 60}px) scale(.6)`, opacity: 1, offset: .55 }, { transform: `translate(${dx}px, ${dy}px) scale(.18)`, opacity: .4 }], { duration: 650, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => f.remove();
}
function confetti() {
  if (reduced()) return;
  const cv2 = $('#confetti'), ctx = cv2.getContext('2d'), dpr = window.devicePixelRatio || 1;
  cv2.width = innerWidth * dpr; cv2.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cs = getComputedStyle(document.body), cols = ['--accent', '--gold', '--home', '--leaf', '--turkey'].map(k => cs.getPropertyValue(k).trim() || '#F2B705');
  const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight * .42, vx: (Math.random() - .5) * 15, vy: -Math.random() * 13 - 4, r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - .5) * .4, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now();
  (function step(t) {
    ctx.clearRect(0, 0, innerWidth, innerHeight); const k = (t - t0) / 1800;
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .42; p.vx *= .985; p.a += p.va; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - k); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
    if (k < 1) requestAnimationFrame(step); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  })(t0);
}

/* ---------- actions ---------- */
const sizeDefault = p => { const r = recSize(p); return p.sizes ? (r && p.sizes.includes(r.size) ? r.size : p.sizes[1] || p.sizes[0]) : null; };
const H = {
  go: el => { if (el.dataset.scroll) S.pendingScroll = el.dataset.scroll; if ($('#cart').classList.contains('open')) closeAll(true); const v = el.dataset.v; if (v === 'cats' && S.view === 'cats') return; nav(v); buzz('light'); },
  open: el => { const card = el.closest('.card'); pendingFrom = card || el; pendingCi = card ? card.dataset.ci || null : null; if ($('#cart').classList.contains('open')) closeAll(true); nav('p-' + el.dataset.id); },
  dir: el => { setDir(el.dataset.v, !!el.dataset.keepq); if (el.dataset.stay) renderCart(); },
  sethub: el => setHub(el.dataset.v, !!el.dataset.keepq, el),
  lpcur: el => { S.cur.MW = el.dataset.v; save(); rerender(); toast(`Prices now in ${CUR[el.dataset.v].name.toLowerCase()}`, 'globe'); },
  lpnotify: () => { if (!S.notify.includes('lp-' + S.hub)) S.notify.push('lp-' + S.hub); save(); rerender(); toast('We’ll tell you the day local payments open.', 'bell'); },
  acct: el => { S.acct = el.dataset.v; save(); closePop(); rerender(); if (S.pm) renderPM(); buzz('light'); toast(S.acct === 'business' ? 'Business pricing on. Tier prices now show everywhere.' : 'Back to personal pricing', S.acct === 'business' ? 'brief' : 'user'); },
  regionpop: () => { if ($('#regpop')) { closePop(); return; } regionPop(); },
  closepop: () => closePop(),
  setregion: el => { const v = el.dataset.v; if (!REG[v]) return; S.region = v; save(); closePop(); render(); window.scrollTo(0, 0); buzz('medium'); toast(`Delivering to ${REG[v].name}. Prices in ${CUR[curNow('tr')].name.toLowerCase()}.`, 'globe'); },
  setdest: el => { S.dest = el.dataset.v; S.cur.TOH = DEST[S.dest].cur; save(); closePop(); rerender(); buzz('light'); toast(`Delivering to ${DEST[S.dest].name}. Prices in ${CUR[S.cur.TOH].name.toLowerCase()}.`, 'globe'); },
  cdot: el => { const card = el.closest('.card'), p = byId(el.dataset.id), i = +el.dataset.v, co = p.colors[i][1], a = card.querySelector('.art'); card.dataset.ci = i; a.style.setProperty('--pc', co); if (!p.img) a.querySelector('svg').outerHTML = art(p.art, co); card.querySelectorAll('.dots button').forEach((d, k) => d.classList.toggle('on', k === i)); buzz('light'); },
  wish: el => { const id = el.dataset.id, i = S.wish.indexOf(id); if (i > -1) S.wish.splice(i, 1); else { S.wish.push(id); track('save', byId(id)); } save(); const on = S.wish.includes(id);
    $$(`.heart[data-id="${id}"]`).forEach(h => { h.classList.toggle('on', on); h.setAttribute('aria-pressed', on); h.classList.remove('bump'); void h.offsetWidth; h.classList.add('bump'); });
    renderHeader(); buzz(on ? 'medium' : 'light'); toast(on ? 'Saved for later' : 'Removed from saved', 'heart', on ? { label: 'View saved', a: 'gosaved' } : null); if (S.view === 'listing' && S.arg.kind === 'saved') rerender(); },
  gosaved: () => nav('saved'),
  quick: el => { const p = byId(el.dataset.id), card = el.closest('.card'); if (p.dir === 'mw') { H.notify(el); return; } if (p.sizes && !card) { nav('p-' + p.id); return; } if (p.sizes) { pendingFrom = card; pendingCi = card.dataset.ci || null; nav('p-' + p.id); return; }
    addToCart(p.id, card ? +(card.dataset.ci || 0) : 0, null, 1, card ? card.querySelector('.art') : el); el.classList.add('done'); el.innerHTML = I('check'); setTimeout(() => { el.classList.remove('done'); el.innerHTML = I('plus'); }, 1300); if ($('#cart').classList.contains('open')) setTimeout(renderCart, 600); },
  cart: () => { if (S.pm && location.hash.startsWith('#p-')) { S.openCartAfter = true; closeAll(); return; } if ($('#modal').classList.contains('open')) closeAll(true); openCart(); },
  close: () => { if (S.co && S.co.step === 3) return; if (S.pm && location.hash.startsWith('#p-')) { closeAll(true); closeProductNav(); return; } const done = S.co && S.co.step === 4; closeAll(true); if (done) rerender(); },
  cq: el => { const l = S.cart[S.dir][+el.dataset.i]; l.qty += +el.dataset.v; if (l.qty < 1) S.cart[S.dir].splice(+el.dataset.i, 1); save(); renderCart(); renderHeader(); buzz('light'); },
  pmc: el => { S.pm.ci = +el.dataset.v; const y = $('#sheet').scrollTop; renderPM(); $('#sheet').scrollTop = y; buzz('light'); },
  pms: el => { S.pm.size = el.dataset.v; const y = $('#sheet').scrollTop; renderPM(); $('#sheet').scrollTop = y; buzz('light'); },
  pmq: el => { S.pm.qty = clamp(S.pm.qty + +el.dataset.v, 1, 500); const y = $('#sheet').scrollTop; renderPM(); $('#sheet').scrollTop = y; buzz('light'); },
  pmadd: el => { const p = byId(S.pm.id); addToCart(p.id, S.pm.ci, S.pm.size, S.pm.qty, $('#pmg')); $$('[data-a=pmadd]').forEach(b => { const h = b.innerHTML; b.innerHTML = I('check') + 'Added'; setTimeout(() => { if (document.contains(b)) b.innerHTML = h; }, 1400); }); },
  tryon: () => { const p = S.pm ? byId(S.pm.id) : null; if (!p) { nav('mirror'); return; } mirrorPut(p.id, S.pm.ci, true); S.pm = null; nav('mirror'); toast(`${esc(p.name)} is on. Drag to adjust.`, 'hanger'); },
  slide: el => { const s = $('#pmslides'); if (s) s.scrollTo({ left: s.clientWidth * +el.dataset.v, behavior: reduced() ? 'auto' : 'smooth' }); },
  sizeguide: () => { const g = $('#sg'); if (g) g.hidden = !g.hidden; },
  checkout: () => startCheckout(),
  conext: () => { if (!validate()) { renderCO(); return; } S.co.step++; renderCO(); $('#sheet').scrollTop = 0; buzz('light'); },
  coback: () => { S.co.step--; S.co.err = {}; renderCO(); },
  copayer: el => { S.co.payer = el.dataset.v; S.co.method = el.dataset.v === 'local' ? REG[S.region].pay[0][0] : 'card'; renderCO(); },
  cofix: () => { S.cart.mw = S.cart.mw.filter(l => { const p = byId(l.id); return !p.ships || p.ships.includes(S.dest); }); save(); renderHeader(); if (!S.cart.mw.length) { closeAll(true); toast('Your bag is empty now', 'info'); return; } renderCO(); },
  copay: () => { S.co.step = 3; renderCO(); setTimeout(placeOrder, reduced() ? 400 : (S.co.dir === 'tr' && S.co.payer === 'local' && mobileMethod(S.co.method) ? 2400 : 1500)); },
  track: () => { S.pendingScroll = 'orders'; closeAll(true); nav('account'); },
  sim: el => { const o = allOrders().find(x => x.no === el.dataset.no); advance(o); rerender(); buzz('light'); toast(`${o.no}: ${stName(o)}`, 'truck'); },
  filters: () => { filterSheet(); showModal('narrow'); },
  tf: el => { const k = el.dataset.k, v = el.dataset.v, F = S.filters; if (k === 'size' || k === 'color') { F[k] = F[k] || []; const i = F[k].indexOf(v); if (i > -1) F[k].splice(i, 1); else F[k].push(v); } else F[k] = F[k] === v ? null : v; filterSheet(); keepY(() => { $('#main').innerHTML = listing(S.arg); }); buzz('light'); },
  fdeal: () => { S.filters.deal = !S.filters.deal; rerender(); buzz('light'); },
  unf: el => { const k = el.dataset.k, v = el.dataset.v; if (Array.isArray(S.filters[k])) S.filters[k] = S.filters[k].filter(x => x !== v); else S.filters[k] = null; rerender(); },
  clearf: () => { S.filters = {}; if ($('#modal').classList.contains('open')) filterSheet(); rerender(); },
  story: el => openStory(el.dataset.v),
  svclose: () => closeStory(),
  svprev: () => storyStep(-1), svnext: () => storyStep(1),
  svshop: el => { closeStory(); nav('p-' + el.dataset.id); },
  svall: el => { closeStory(); nav('col-' + el.dataset.v); },
  clearrecent: () => { PZ.recent = []; mem.set('pz', PZ); rerender(); },
  scrollto: el => { const t = $('#' + el.dataset.v); if (t) t.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); },
  mwcat: el => { S.mwcat = el.dataset.v; rerender(); buzz('light'); },
  voteall: () => { S.voteAll = !S.voteAll; rerender(); },
  mwcatgo: el => { S.mwcat = el.dataset.v; S.pendingScroll = 'mw-shop'; nav('home'); },
  catsel: el => { S.catSel = el.dataset.v; rerender(); buzz('light'); },
  vote: el => { const v = el.dataset.v, i = S.myvotes.indexOf(v); if (i > -1) { S.myvotes.splice(i, 1); S.votes[v] = (S.votes[v] || 0) - 1; } else { S.myvotes.push(v); S.votes[v] = (S.votes[v] || 0) + 1; } save(); rerender(); buzz('medium'); if (i < 0) toast('Vote counted. The most-wanted items go into the next batch.', 'thumb'); },
  dosearch: el => doSearch(el.dataset.v),
  follow: el => { const v = el.dataset.v, i = S.follows.indexOf(v); if (i > -1) S.follows.splice(i, 1); else S.follows.push(v); save(); rerender(); buzz('light'); toast(i > -1 ? 'Unfollowed' : `Following ${esc(SELLERS[v].name)}. New arrivals show up in your feed.`, 'store'); },
  mmode: el => { S.mir.mode = el.dataset.v; S.calibrating = false; save(); renderMirror(); buzz('light'); },
  mshape: el => { S.mir.shape = el.dataset.v; save(); renderMirror(); },
  mtone: el => { S.mir.tone = el.dataset.v; save(); renderMirror(); },
  mtab: el => { S.mtab = el.dataset.v; renderMirror(); },
  mpickall: () => { S.mpickAll = true; renderMirror(); },
  mput: el => { mirrorPut(el.dataset.id); renderMirror(); },
  mcol: el => { const L = S.mir.layers[S.mir.sel]; if (!L) return; S.mir.layers.forEach(x => { if (x.pid === L.pid) x.ci = +el.dataset.v; }); save(); renderMirror(); buzz('light'); },
  mreset: () => { const L = S.mir.layers[S.mir.sel]; if (!L) return; S.mir.layers.forEach(x => { if (x.pid === L.pid) { x.dx = 0; x.dy = 0; x.sc = 1; } }); save(); renderMirror(); },
  mremove: () => { const L = S.mir.layers[S.mir.sel]; if (!L) return; S.mir.layers = S.mir.layers.filter(x => x.pid !== L.pid); S.mir.sel = null; save(); renderMirror(); buzz('light'); },
  maddall: () => addOutfit(S.mir.layers),
  msave: () => { if (!S.mir.layers.length) return; S.mir.looks.push({ id: 'lk' + Date.now().toString(36), layers: JSON.parse(JSON.stringify(S.mir.layers)) }); S.mir.looks = S.mir.looks.slice(-9); save(); renderMirror(); buzz('success'); toast(S.mir.looks.length > 1 ? 'Look saved. Compare them side by side.' : 'Look saved. Make another to compare.', 'layers'); },
  mclear: () => { S.mir.layers = []; S.mir.sel = null; save(); renderMirror(); },
  mcompare: () => compareSheet(),
  mpick: el => { const lk = S.mir.looks.find(x => x.id === el.dataset.v); if (!lk) return; closeAll(true); S.mir.layers = JSON.parse(JSON.stringify(lk.layers)); save(); renderMirror(); addOutfit(lk.layers); confetti(); },
  mwear: el => { const lk = S.mir.looks.find(x => x.id === el.dataset.v); if (!lk) return; S.mir.layers = JSON.parse(JSON.stringify(lk.layers)); S.mir.sel = null; save(); renderMirror(); window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); },
  mdel: el => { S.mir.looks = S.mir.looks.filter(x => x.id !== el.dataset.v); save(); renderMirror(); },
  photo: () => $('#photoIn').click(),
  rmphoto: () => { PHOTO = null; try { localStorage.removeItem(KEY + 'photo'); } catch (e) {} S.mir.mode = 'model'; S.calibrating = false; save(); renderMirror(); toast('Photo removed from this device', 'trash'); },
  calib: () => { S.calibrating = true; renderMirror(); },
  caldone: () => { S.calibrating = false; save(); renderMirror(); buzz('success'); toast('Lined up. Pieces now sit on your photo.', 'check'); },
  parse: () => { S.post = $('#post').value; S.draft = parsePost(S.post); rerender(); buzz('success'); },
  samplepost: () => { S.post = SAMPLE_POST; S.draft = null; rerender(); },
  publish: () => { const mine = Object.entries(SELLERS).find(([k, s]) => s.mine); if (!mine) { S.publishAfter = true; const t = $('#onboard'); if (t) t.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' }); setTimeout(() => $('#sh-name')?.focus(), 400); toast('Open your shop first. We’ll publish this listing straight after.', 'store'); return; } const p = publishDraft(mine[0]); buzz('success'); toast(`Listed. ${esc(p.name)} is live in your shop.`, 'send'); nav('s-' + mine[0]); },
  fitpref: el => { S.fit.pref = el.dataset.v; save(); rerender(); toast('Fit profile saved', 'user'); },
  tp13n: () => { S.p13nOn = !S.p13nOn; save(); rerender(); buzz('light'); },
  thap: () => { hapOn = !hapOn; mem.set('hap', hapOn); rerender(); buzz('medium'); },
  resetfeed: () => { PZ = { cat: {}, sub: {}, seller: {}, recent: [], searches: [], views: {}, adds: {}, zero: [] }; mem.set('pz', PZ); rerender(); toast('Your feed starts fresh', 'refresh'); },
  tbiz: () => H.acct({ dataset: { v: S.acct === 'business' ? 'personal' : 'business' } }),
  hubtab: el => { S.hubTab = el.dataset.v; render(); },
  request: el => openRequest(el.dataset.v, el.dataset.q ? { desc: el.dataset.q } : null),
  rqkind: el => { const r = S.rq; if (!r) return; r.kind = el.dataset.v; if (r.kind === 'bulk' && (+r.qty || 1) < 2) r.qty = 20; if (r.kind === 'one' && +r.qty >= 20) r.qty = 1; r.err = {}; renderRequest(); buzz('light'); },
  rqphoto: () => $('#rqIn').click(),
  rqnophoto: () => { if (S.rq) { S.rq.photo = null; renderRequest(); } },
  rqmine: () => { S.pendingScroll = 'requests'; closeAll(true); nav('account'); },
  rqsim: el => { const r = findRq(el.dataset.no); if (!r) return; r.quote = { base: r.kind === 'bulk' ? 180 : 640, kg: r.kind === 'bulk' ? .45 : .6, at: Date.now() }; r.status = 'quoted'; reqProduct(r); save(); rerender(); buzz('success'); toast('Quote ready. Accept it and it flies on the next flight.', 'tag'); },
  rqaccept: el => { const r = findRq(el.dataset.no); if (!r || !r.quote) return; const p = reqProduct(r); r.status = 'accepted'; save(); addToCart(p.id, 0, r.size || null, r.qty, el.closest('.rq-card') || el); setTimeout(rerender, reduced() ? 0 : 700); },
  rqdecline: el => { const r = findRq(el.dataset.no); if (!r) return; r.status = 'declined'; save(); rerender(); toast('Quote declined', 'info'); },
  rqquote: el => { return ''; },
  rqnone: el => { const r = findRq(el.dataset.no); if (!r) return; r.status = 'none'; save(); rerender(); toast('Marked as not found. Let them know on WhatsApp.', 'info'); },
  waitlist: el => openWaitlist(el.dataset.v || null),
  wlwant: el => { const w = S.wl; if (!w) return; const v = el.dataset.v, i = w.wants.indexOf(v); if (i > -1) w.wants.splice(i, 1); else w.wants.push(v); el.setAttribute('aria-pressed', i < 0); buzz('light'); },
  wlvote: () => { S.pendingScroll = 'vote'; closeAll(true); if (S.dir !== 'mw') { S.dir = 'mw'; save(); } nav('home'); },
  share: () => shareStore(),
  maker: () => openMaker(),
  mkapprove: el => { const m = S.makers.find(x => x.id === el.dataset.v); if (m) m.status = 'approved'; save(); rerender(); toast('Maker approved. Book a photo session next.', 'check'); },
  notify: el => { const id = el.dataset.id, p = byId(id); if (!p) return; const i = S.notify.indexOf(id), on = i < 0; if (on) S.notify.push(id); else S.notify.splice(i, 1); save(); buzz('light');
    $$(`[data-a="notify"][data-id="${id}"]`).forEach(b => { b.setAttribute('aria-pressed', on); if (b.classList.contains('btn')) b.innerHTML = I('bell') + (on ? 'We’ll let you know' : 'Notify me'); });
    if (on) toast(`We’ll tell you when it’s ready`, 'bell', S.waitlist ? null : { label: 'Join waitlist', a: 'waitlist' }); },
  avatar: () => openAvatar(),
  avrec: () => $('#vidIn').click(),
  avphoto: () => $('#avPhotoIn').click(),
  avuse: () => { closeAll(true); S.mir.mode = 'photo'; S.calibrating = true; save(); if (S.view === 'mirror') renderMirror(); else nav('mirror'); },
  avdel: () => { S.avatar = null; PHOTO = null; try { localStorage.removeItem(KEY + 'photo'); } catch (e) {} S.mir.mode = 'model'; S.calibrating = false; save(); renderMirror(); toast('Avatar deleted from this device', 'trash'); },
  copysrc: el => { const p = byId(el.dataset.id); const t = `${el.dataset.no} · ${p.brand ? p.brand + ' ' : ''}${p.name} · size ${el.dataset.size} · ${el.dataset.col} · qty ${el.dataset.q} · ${srcUrl(p)}`; const ok = () => toast('Copied with size, colour, quantity and link', 'check'); try { navigator.clipboard.writeText(t).then(ok, () => toast(t, 'info')); } catch (e) { toast(t, 'info'); } },
  testalert: () => teamAlert(allOrders()[0]),
  pushopen: el => { return ''; },
  hnext: el => { const o = allOrders().find(x => x.no === el.dataset.no); advance(o); rerender(); toast(`${o.no} is now “${stName(o)}”. The customer can see it.`, 'check'); },
  ship: () => { const hub = allOrders().filter(o => o.dir === 'tr' && o.status === 2); if (!hub.length) { toast('No parcels at the hub yet', 'info'); return; } let kg = 0; hub.forEach(o => { o.items.forEach(([id, q]) => { const p = byId(id); if (p) kg += p.kg * q; }); advance(o); }); rerender(); toast(`Shipment SH-${1040 + hub.length} created: ${hub.length} ${hub.length === 1 ? 'order' : 'orders'}, ${kg.toFixed(1)} kg`, 'send'); },
  fapprove: el => { S.flags[+el.dataset.i].state = 'approved'; applyFlags(); save(); rerender(); toast('New price is live in the store', 'tag'); },
  fpause: el => { S.flags[+el.dataset.i].state = 'paused'; applyFlags(); save(); rerender(); toast('Product paused and hidden from the store', 'eye'); },
  frestock: el => { S.flags[+el.dataset.i].state = 'restocked'; applyFlags(); save(); rerender(); toast('Back in the store', 'check'); },
  runcheck: () => '',
  resetset: () => { S.set = { ...DEF }; syncRates(); save(); rerender(); toast('Sample defaults restored', 'refresh'); },
  approve: el => { const a = S.apps.find(x => x.id === el.dataset.v); if (a) a.status = 'approved'; save(); rerender(); toast('Shop approved. The seller gets a message.', 'check'); }
};
function doSearch(q) { q = (q || '').trim(); if (!q) return; S.q = q; $('#q').value = q; track('search', q); zeroCheck(q); $('#suggest').hidden = true; $('#q').blur(); nav('search'); }

document.addEventListener('click', e => {
  if (!e.target.closest('#searchbox')) $('#suggest').hidden = true;
  if ($('#regpop') && !e.target.closest('#regpop') && !e.target.closest('#deliver')) closePop();
  const el = e.target.closest('[data-a]'); if (!el) return;
  const f = H[el.dataset.a]; if (!f || el.tagName === 'INPUT' || el.disabled) return;
  if (el.closest('#mega')) closeMega();
  e.preventDefault(); f(el, e);
});
document.addEventListener('change', e => { if (e.target.id === 'alerts') { S.alerts = e.target.checked; save(); buzz('light'); toast(S.alerts ? 'Order alerts on' : 'Order alerts off', S.alerts ? 'check' : 'info'); } });
document.addEventListener('submit', e => {
  const f = e.target.dataset.form; if (!f) return; e.preventDefault();
  if (f === 'idea') { const v = $('#idea').value.trim(); if (!v) { toast('Type an idea first', 'info'); return; } const k = 'u-' + v.replace(/[^\w ]/g, '').trim().replace(/\s+/g, '_').slice(0, 40); S.votes[k] = (S.votes[k] || 0) + 1; if (!S.myvotes.includes(k)) S.myvotes.push(k); save(); rerender(); toast('Added. Others can vote for it now.', 'thumb'); }
  if (f === 'request') submitRequest();
  if (f === 'waitlist') submitWaitlist();
  if (f === 'maker') submitMaker();
  if (f === 'shop') {
    const name = $('#sh-name').value.trim(); if (!name) { $('#sh-err').innerHTML = '<span class="err">Add a shop name</span>'; buzz('error'); return; }
    const to = [$('#sh-mw').checked ? 'Malawi' : null, $('#sh-zw').checked ? 'Zimbabwe' : null].filter(Boolean); if (!to.length) { $('#sh-err').innerHTML = '<span class="err">Choose at least one country</span>'; return; }
    const id = createShop({ name, tg: $('#sh-tg').value.trim(), from: $('#sh-from').value, pay: $('#sh-pay').value, to });
    if (S.draft) publishDraft(id); confetti(); buzz('success'); toast(`${esc(name)} is open. Our team reviews new shops within 24 hours.`, 'store'); nav('s-' + id);
  }
});
document.addEventListener('keydown', e => {
  if (SV) { if (e.key === 'Escape') closeStory(); if (e.key === 'ArrowRight') storyStep(1); if (e.key === 'ArrowLeft') storyStep(-1); return; }
  if (e.key === 'Escape') { if ($('#regpop')) { closePop(); return; } if (!$('#suggest').hidden) { $('#suggest').hidden = true; return; } if (!$('#mega').hidden) { closeMega(); return; } if ($('#modal').classList.contains('open') || $('#cart').classList.contains('open')) H.close(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('article[data-a][tabindex]')) { e.preventDefault(); const f = H[e.target.dataset.a]; if (f) f(e.target); }
});
let qT;
$('#q').addEventListener('input', e => { S.q = e.target.value; sugIdx = -1; renderSuggest(); });
$('#q').addEventListener('focus', () => { closeMega(); renderSuggest(); });
$('#q').addEventListener('keydown', e => {
  const items = $$('#suggest .sug[data-a]');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!items.length) return; sugIdx = (sugIdx + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((b, i) => b.classList.toggle('on', i === sugIdx)); }
  if (e.key === 'Enter') { e.preventDefault(); if (sugIdx > -1 && items[sugIdx]) { items[sugIdx].click(); return; } doSearch(S.q); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'cur') { S.cur[curKey()] = t.value; save(); closePop(); rerender(); toast(`Prices now in ${CUR[t.value].name.toLowerCase()}`, 'globe'); return; }
  if (t.id === 'sort') { S.sort = t.value; rerender(); return; }
  if (t.id === 'photoIn') { loadPhoto(t.files[0]); t.value = ''; return; }
  if (t.id === 'vidIn') { avFromVideo(t.files[0]); t.value = ''; return; }
  if (t.id === 'avPhotoIn') { avFromPhoto(t.files[0]); t.value = ''; return; }
  if (t.id === 'rqIn') { rqPhoto(t.files[0]); t.value = ''; return; }
  if (t.dataset.wl && S.wl) { S.wl[t.dataset.wl] = t.value; if (t.type === 'radio') { S.wl.err = {}; renderWaitlist(); } return; }
  if (t.dataset.mk && S.mk) { S.mk[t.dataset.mk] = t.value; return; }
  if (t.dataset.fit) { S.fit[t.dataset.fit] = t.dataset.fit === 'height' ? clamp(+t.value || 170, 120, 220) : t.value; save(); toast('Fit profile saved', 'user'); return; }
  if (t.dataset.d && S.draft) { if (t.dataset.d === 'catsub') { const [c, s] = t.value.split('|'); S.draft.cat = c; S.draft.sub = s; const ex = P.find(p => p.cat === c && p.sub === s && !p.sellerMwk); if (ex) S.draft.art = ex.art; rerender(); } return; }
  if (t.dataset.co && S.co && (t.type === 'radio' || t.tagName === 'SELECT')) {
    const k = t.dataset.co; if (k === 'pickup') { S.co.del = 'pickup'; S.co.pickup = t.value; } else if (k === 'dest') { S.dest = t.value; S.cur.TOH = DEST[S.dest].cur; save(); renderHeader(); } else S.co[k] = t.value;
    S.co.err = {}; renderCO(); buzz('light');
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.co && S.co && t.tagName === 'INPUT' && t.type !== 'radio') S.co[t.dataset.co] = t.value;
  if (t.dataset.set) { const v = parseFloat(t.value); if (!isNaN(v) && v >= 0) { S.set[t.dataset.set] = v; syncRates(); save(); renderPreview(); } }
  if (t.dataset.d && S.draft && t.dataset.d !== 'catsub') S.draft[t.dataset.d] = t.dataset.d === 'mwk' ? +t.value : t.value;
  if (t.id === 'msize') { const L = S.mir.layers[S.mir.sel]; if (L) { S.mir.layers.forEach(x => { if (x.pid === L.pid) x.sc = +t.value; }); refreshStage(); } }
  if (t.id === 'post') S.post = t.value;
  if (t.dataset.rq && S.rq) S.rq[t.dataset.rq] = t.value;
  if (t.dataset.wl && S.wl && t.type !== 'radio') S.wl[t.dataset.wl] = t.value;
  if (t.dataset.mk && S.mk) S.mk[t.dataset.mk] = t.value;
  if (t.dataset.qb) { const r = findRq(t.dataset.qb); if (r) quoteOut(r); }
});
document.addEventListener('focusout', e => { if (e.target.dataset && e.target.dataset.set) applyFlags(); });
document.addEventListener('dragover', e => { const d = e.target.closest && e.target.closest('#drop, #rqdrop'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', e => { const d = e.target.closest && e.target.closest('#drop, #rqdrop'); if (d) d.classList.remove('over'); });
document.addEventListener('drop', e => { const d = e.target.closest && e.target.closest('#drop, #rqdrop'); if (d) { e.preventDefault(); d.classList.remove('over'); (d.id === 'rqdrop' ? rqPhoto : loadPhoto)(e.dataTransfer.files[0]); } });
document.addEventListener('paste', e => { if (!S.rq || !$('#rqdrop')) return; const f = [...((e.clipboardData && e.clipboardData.files) || [])].find(x => /^image\//.test(x.type)); if (f) { e.preventDefault(); rqPhoto(f); } });
$('#top').addEventListener('mouseover', e => { const b = e.target.closest('[data-mega]'); if (b && b.dataset.mega) { clearTimeout(megaT); megaT = setTimeout(() => openMega(b.dataset.mega), 120); } else if (e.target.closest('.top-row')) { clearTimeout(megaT); closeMega(); } });
$('#top').addEventListener('mouseleave', () => { clearTimeout(megaT); megaT = setTimeout(closeMega, 120); });
$('#sv').addEventListener('pointerdown', e => { if (SV && e.target.closest('.sv-tap')) SV.paused = 1; });
$('#sv').addEventListener('pointerup', () => { if (SV) SV.paused = 0; });
let lastY = 0;
addEventListener('scroll', () => { const y = scrollY, t = $('#top'); if (isPhone() && y > 160 && y > lastY + 6 && !document.body.classList.contains('locked')) t.classList.add('hide'); else if (y < lastY - 6 || y < 160) t.classList.remove('hide'); lastY = y; measure(); }, { passive: true });
addEventListener('resize', () => { measure(); closeMega(); });


/* ===================== 8. v10: alive motion, flick-away sheets, new ways to shop ===================== */
Object.assign(IC, {
  mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  share: 'M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13',
  gift: 'M20 12v9H4v-9M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z',
  cards: 'M9 3h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 7v12a2 2 0 0 0 2 2h10',
  coins: 'M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',
  link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
  shuffle: 'M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5',
  undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3',
  cmd: 'M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z',
  wa: 'M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.6zM9 8.5c0 3.5 3 6.5 6.5 6.5l1.2-1.6-2.2-1-1 .9a5 5 0 0 1-2.3-2.3l.9-1-1-2.2z',
  download: 'M12 3v12M7 10l5 5 5-5M4 21h16'
});
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const kbdLabel = isMac ? '⌘K' : 'Ctrl K';
const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const photo = (p, k = 0, cls = 'ph') => p.img && p.img[k] ? `<img class="${cls}" src="${p.img[k]}" alt="" decoding="async" draggable="false">` : thumb(p, p.colors[0][1]);
const nicePrice = v => { const m = Math.max(1, Math.pow(10, Math.floor(Math.log10(Math.max(1, v)))) / 2); return Math.round(v / m) * m; };

/* ---------- stretchy pills: the leading edge runs ahead, the trailing edge catches up (after the bakery dashboard) ---------- */
const EASE = { out: t => 1 - Math.pow(1 - t, 3), io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 };
const PILL_CFG = [
  { g: '#catnav', it: ':scope > button', on: b => b.classList.contains('on'), cls: 'pl pl-nav', ins: [7, 0, 7, 0] },
  { g: '.subchips', it: ':scope > .subchip', on: b => b.getAttribute('aria-pressed') === 'true', cls: 'pl pl-ring', ins: [0, 0, 0, 0] },
  { g: '#tabbar', it: ':scope > button', on: b => b.hasAttribute('aria-current'), cls: 'pl pl-tab', ins: [3, 9, 3, 9] },
  { g: '.seg', it: ':scope > button', on: b => b.getAttribute('aria-pressed') === 'true', cls: 'pl pl-seg', ins: [0, 0, 0, 0] },
  { g: '.cb2 .rail-l', it: ':scope > button', on: b => b.getAttribute('aria-pressed') === 'true', cls: 'pl pl-rail', ins: [0, 0, 0, 0] },
  { g: '.hubs', it: ':scope > button', on: b => b.getAttribute('aria-pressed') === 'true', knob: '.hknob', ins: [0, 0, 0, 0] }
];
const PLAST = {};
const pkey = (cfg, g) => cfg.g + '|' + (g.id || g.getAttribute('aria-label') || '');
const pillTarget = (b, cfg) => { const [t, r, bt, l] = cfg.ins; return { x: b.offsetLeft + l, y: b.offsetTop + t, w: Math.max(0, b.offsetWidth - l - r), h: Math.max(0, b.offsetHeight - t - bt) }; };
const pillPaint = (el, r) => { el.style.transform = `translate(${r.x}px, ${r.y}px)`; el.style.width = r.w + 'px'; el.style.height = r.h + 'px'; };
function pillGo(el, to, instant) {
  const from = el._cur; cancelAnimationFrame(el._raf);
  if (!from || instant || reduced() || !from.w) { el._cur = to; pillPaint(el, to); return; }
  const horiz = Math.abs(to.x - from.x) >= Math.abs(to.y - from.y), fwd = horiz ? to.x > from.x : to.y > from.y;
  const E = r => ({ L: r.x, R: r.x + r.w, T: r.y, B: r.y + r.h }), a = E(from), b = E(to);
  const lead = [360, EASE.out], trail = [560, EASE.io], side = [440, EASE.io];
  const sp = horiz ? { L: fwd ? trail : lead, R: fwd ? lead : trail, T: side, B: side } : { T: fwd ? trail : lead, B: fwd ? lead : trail, L: side, R: side };
  const t0 = performance.now();
  const step = now => {
    const v = {}; let more = false;
    for (const k of ['L', 'R', 'T', 'B']) { const [d, f] = sp[k], p = clamp((now - t0) / d, 0, 1); if (p < 1) more = true; v[k] = a[k] + (b[k] - a[k]) * f(p); }
    el._cur = { x: v.L, y: v.T, w: Math.max(0, v.R - v.L), h: Math.max(0, v.B - v.T) }; pillPaint(el, el._cur);
    if (more) el._raf = requestAnimationFrame(step); else { el._cur = to; pillPaint(el, to); }
  };
  el._raf = requestAnimationFrame(step);
}
function pillGroup(cfg, g, instant) {
  if (!g || !g.getClientRects().length) return;
  let el = cfg.knob ? g.querySelector(cfg.knob) : g.querySelector(':scope > .pl');
  if (!el) { el = document.createElement('span'); el.className = cfg.cls; el.setAttribute('aria-hidden', 'true'); g.prepend(el); }
  if (!el._init) { el._init = 1; const last = PLAST[pkey(cfg, g)]; if (last) { el._cur = last; pillPaint(el, last); } }
  if (g._hov) return;
  const b = [...g.querySelectorAll(cfg.it)].find(cfg.on);
  if (!b || !b.offsetWidth) { el.classList.add('off'); el._to = null; return; }
  const wasOff = el.classList.contains('off'); el.classList.remove('off');
  const to = pillTarget(b, cfg);
  if (el._to && ['x', 'y', 'w', 'h'].every(k => Math.abs(el._to[k] - to[k]) < .5)) return;
  el._to = to; PLAST[pkey(cfg, g)] = to; pillGo(el, to, instant || wasOff);
}
function pills(instant) { for (const cfg of PILL_CFG) $$(cfg.g).forEach(g => pillGroup(cfg, g, instant)); }
knob = function () { const g = $('#hubbar .hubs'); if (g) pillGroup(PILL_CFG[5], g, document.documentElement.classList.contains('hubswitch')); };
(() => {
  const nav = $('#catnav'), cfg = PILL_CFG[0];
  nav.addEventListener('mouseover', e => {
    const b = e.target.closest('#catnav > button'); if (!b || !fine()) return;
    nav._hov = 1; const el = nav.querySelector(':scope > .pl'); if (!el) return;
    el.classList.remove('off'); const to = pillTarget(b, cfg); el._to = to; pillGo(el, to);
  });
  nav.addEventListener('mouseleave', () => { nav._hov = 0; const el = nav.querySelector(':scope > .pl'); if (el) el._to = null; pillGroup(cfg, nav); });
})();

/* ---------- page build: headings type themselves in, the page assembles as it scrolls into view ---------- */
function typeIn(h, delay = 0) {
  if (!h || h.dataset.sp || h.children.length || reduced()) return;
  const txt = h.textContent; if (!txt.trim() || txt.length > 70) return;
  h.dataset.sp = 1; h.setAttribute('aria-label', txt); let i = 0;
  h.innerHTML = txt.split(/(\s+)/).map(w => /^\s*$/.test(w) ? w : `<span class="wd" aria-hidden="true">${[...w].map(ch => `<span class="chr" style="--c:${i++}">${esc(ch)}</span>`).join('')}</span>`).join('');
  h.style.setProperty('--hd', delay + 'ms'); h.classList.add('typein');
}
const RVSEL = '.sec-head, .lhead, .subchips, .grid > *, .depts > *, .trust > *, .bento > *, .tiles > *, .labs > *, .minicta, .store-banner, .deal-panel, .payv > *';
const docOrder = (a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1);
let rvIO = null;
function choreo(root) {
  if (!root || reduced() || !('IntersectionObserver' in window)) return;
  $$('.lhead h1, .page-head h1, .payv h1', root).slice(0, 2).forEach((h, k) => typeIn(h, 60 + k * 80));
  rvIO = rvIO || new IntersectionObserver(es => {
    es.filter(e => e.isIntersecting).map(e => e.target).sort(docOrder).forEach((el, k) => {
      rvIO.unobserve(el); el.style.setProperty('--i', k); el.classList.add('in');
      if (el.matches('.sec-head')) typeIn(el.querySelector('h2'), k * 52);
      setTimeout(() => { el.classList.remove('rv', 'in'); el.style.removeProperty('--i'); }, 760 + Math.min(k, 12) * 52);
    });
  }, { rootMargin: '0px 0px -4% 0px', threshold: .01 });
  const els = $$(RVSEL, root).concat($$('.rail', root).flatMap(r => [...r.children].slice(0, 6)));
  els.forEach(el => { if (el.classList.contains('rv')) return; el.classList.add('rv'); rvIO.observe(el); });
}
const markImgs = () => $$('#main img.ph:not(.ld)').forEach(i => { if (i.complete && i.naturalWidth) i.classList.add('ld'); });
['load', 'error'].forEach(t => document.addEventListener(t, e => { const el = e.target; if (el && el.tagName === 'IMG') el.classList.add('ld'); }, true));

/* ---------- wiring into the existing router and sheets ---------- */
const _render = render;
render = function (quiet) {
  if (S.view === 'pay') {
    $('#main').innerHTML = `<div class="fade-in">${payView(S.arg)}</div>`; rendered = true; renderHeader(); tickAll(); measure();
    if (!quiet) choreo($('#main')); return;
  }
  _render(quiet); if (!quiet) choreo($('#main')); markImgs(); pills();
};
const _parseHash = parseHash;
parseHash = function (h) { const k = (h || '').replace(/^#/, ''); if (k.startsWith('pay-')) return { view: 'pay', arg: k.slice(4) }; return _parseHash(h); };
const _showModal = showModal;
showModal = function (kind, instant) {
  _showModal(kind, instant);
  const m = $('#modal'), n = mem.get('closeTip', 0);
  if (isPhone() && n < 4) { m.classList.add('hint'); mem.set('closeTip', n + 1); clearTimeout(m._ht); m._ht = setTimeout(() => m.classList.remove('hint'), 4200); }
};
const _closeAll = closeAll;
closeAll = function (keepHash) { $('#modal').classList.remove('hint'); _closeAll(keepHash); };
const _renderSuggest = renderSuggest;
renderSuggest = function () {
  _renderSuggest();
  if (!S.q.trim() && S.dir === 'tr') $('#suggest').insertAdjacentHTML('beforeend', `<div class="sg-h">Search in Chichewa too</div><div class="sg-chips">${['nsapato', 'zovala', 'chikwama', 'nyali', 'zodzola', 'mphika'].map(w => `<button class="chip" data-a="dosearch" data-v="${w}">${w}</button>`).join('')}</div>`);
};
/* Chichewa words find the same things as their English cousins */
const CHI = { nsapato: ['shoe', 'sneaker', 'heel', 'boot', 'sandal', 'loafer', 'slipper', 'slide'], zovala: ['dress', 'shirt', 'top', 'trouser', 'jean', 'skirt', 'suit', 'kurta', 'jacket', 'tee'], malaya: ['shirt', 'top', 'tee', 'polo', 'blouse'], buluku: ['trouser', 'jean', 'chino', 'jogger', 'palazzo'], diresi: ['dress', 'gown', 'maxi'], chikwama: ['bag', 'wallet', 'backpack', 'handbag', 'tote'], thumba: ['bag', 'backpack'], mphika: ['pot', 'cooker', 'casserole', 'cookware'], poto: ['pot', 'cooker'], nyali: ['light', 'lamp', 'solar'], magetsi: ['solar', 'power bank', 'light', 'fan'], sola: ['solar'], wotchi: ['watch'], bulangeti: ['blanket', 'duvet'], chofunda: ['blanket', 'duvet', 'bedspread', 'throw'], ana: ['kid', 'baby', 'boy', 'girl'], mwana: ['kid', 'baby'], khanda: ['baby', 'newborn'], sukulu: ['school'], zodzola: ['makeup', 'lipstick', 'skincare', 'kajal', 'lotion', 'cream'], mafuta: ['oil', 'lotion', 'jelly', 'cream'], sopo: ['soap', 'wash'], thaulo: ['towel'], chipewa: ['hat', 'cap'], masokosi: ['sock'], ndolo: ['earring'], mkanda: ['necklace', 'bead', 'choker'], lamba: ['belt'], jekete: ['jacket', 'blazer', 'coat'], suti: ['suit'], tsitsi: ['hair', 'wig', 'braid'], wigi: ['wig'], foni: ['power bank', 'earbud', 'speaker'] };
matches = function (p, q) {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean); if (!words.length) return true;
  const c = catOf(p.cat); const hay = [p.name, c ? c.name : '', subName(p.cat, p.sub), p.tags.join(' '), p.colors.map(x => x[0]).join(' '), (SELLERS[p.seller] || {}).name, p.brand || '', p.desc].join(' ').toLowerCase();
  return words.every(w => { const alt = CHI[w]; return hay.includes(w.replace(/s$/, '')) || (alt && alt.some(a => hay.includes(a))); });
};

/* one observer keeps pills in place, images revealed and the sheet's grab handle present */
const grabEl = Object.assign(document.createElement('div'), { className: 'grab' }); grabEl.setAttribute('aria-hidden', 'true');
new MutationObserver(() => { const sh = $('#sheet'); if (sh.firstElementChild && sh.firstElementChild !== grabEl) sh.prepend(grabEl); }).observe($('#sheet'), { childList: true });
let plT = 0;
new MutationObserver(ms => {
  if (ms.every(m => m.target.closest && m.target.closest('[data-cd], #toasts, .pl, .dk-stack, .cm-stage'))) return;
  if (!plT) plT = requestAnimationFrame(() => { plT = 0; pills(); markImgs(); });
}).observe(document.body, { childList: true, subtree: true });
addEventListener('resize', () => pills(true), { passive: true });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => pills(true));

/* ---------- sheets: tap the empty space, or flick them away ---------- */
$('#modal').addEventListener('click', e => { if (e.target === $('#modal')) H.close(); });
(() => {
  const sh = $('#sheet'); let y0 = 0, x0 = 0, dy = 0, drag = 0, act = 0, st0 = 0, t0 = 0, last = [];
  sh.addEventListener('touchstart', e => { if (e.touches.length > 1) { act = 0; return; } const t = e.touches[0]; y0 = t.clientY; x0 = t.clientX; dy = 0; drag = 0; act = 1; st0 = sh.scrollTop; t0 = performance.now(); last = []; }, { passive: true });
  sh.addEventListener('touchmove', e => {
    if (!act) return; const t = e.touches[0], d = t.clientY - y0, dx = t.clientX - x0;
    if (!drag) {
      if (st0 > 2 || sh.scrollTop > 2 || Math.abs(dx) > Math.abs(d) + 4) { act = 0; return; }
      if (d > 8) { drag = 1; y0 = t.clientY; sh.style.transition = 'none'; buzz('light'); } else return;
    }
    dy = Math.max(0, t.clientY - y0); e.preventDefault();
    last.push([performance.now(), dy]); if (last.length > 5) last.shift();
    sh.style.transform = `translateY(${dy}px)`; $('#scrim').style.opacity = String(1 - Math.min(.75, dy / 520));
  }, { passive: false });
  const end = () => {
    if (!act) return; act = 0; if (!drag) return; drag = 0;
    const a = last[0], b = last[last.length - 1], v = a && b && b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
    sh.style.transition = 'transform .34s cubic-bezier(.2,.8,.2,1)'; $('#scrim').style.opacity = '';
    if (dy > 120 || v > .55) {
      sh.style.transform = 'translateY(105%)';
      setTimeout(() => { sh.style.transition = 'none'; H.close(); requestAnimationFrame(() => { sh.style.transform = ''; requestAnimationFrame(() => { sh.style.transition = ''; }); }); }, 250);
    } else { sh.style.transform = ''; setTimeout(() => { sh.style.transition = ''; }, 360); }
  };
  sh.addEventListener('touchend', end); sh.addEventListener('touchcancel', end);
  /* the bag drawer slides back out to the right */
  const cart = $('#cart'); let cx0 = 0, cy0 = 0, cdx = 0, cdrag = 0, cact = 0, clast = [];
  cart.addEventListener('touchstart', e => { const t = e.touches[0]; cx0 = t.clientX; cy0 = t.clientY; cdx = 0; cdrag = 0; cact = 1; clast = []; }, { passive: true });
  cart.addEventListener('touchmove', e => {
    if (!cact) return; const t = e.touches[0], dx = t.clientX - cx0, d = t.clientY - cy0;
    if (!cdrag) { if (Math.abs(d) > Math.abs(dx) || e.target.closest('.rail, input')) { cact = 0; return; } if (dx > 10) { cdrag = 1; cx0 = t.clientX; cart.style.transition = 'none'; } else return; }
    cdx = Math.max(0, t.clientX - cx0); e.preventDefault(); clast.push([performance.now(), cdx]); if (clast.length > 5) clast.shift();
    cart.style.transform = `translateX(${cdx}px)`; $('#scrim').style.opacity = String(1 - Math.min(.75, cdx / 480));
  }, { passive: false });
  const cend = () => {
    if (!cact) return; cact = 0; if (!cdrag) return; cdrag = 0;
    const a = clast[0], b = clast[clast.length - 1], v = a && b && b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
    cart.style.transition = ''; cart.style.transform = ''; $('#scrim').style.opacity = '';
    if (cdx > 100 || v > .5) H.close();
  };
  cart.addEventListener('touchend', cend); cart.addEventListener('touchcancel', cend);
})();

/* ---------- peek: press and hold any product for a quick look and actions ---------- */
let PK = null, pkT = 0, pkSup = 0, lp = null, lastTouch = 0;
const peekEl = Object.assign(document.createElement('div'), { className: 'peek', id: 'peek' }); peekEl.setAttribute('role', 'dialog'); peekEl.setAttribute('aria-modal', 'true'); peekEl.setAttribute('aria-label', 'Quick look'); document.body.appendChild(peekEl);
function peekOpen(id, card, held) {
  const p = byId(id); if (!p) return; const c = curNow(p.dir), u = unit(p), soon = p.dir === 'mw', wish = S.wish.includes(p.id), sz = sizeDefault(p);
  PK = { id, card, held: !!held, moved: 0 }; card && card.classList.remove('pressing'); mem.set('peekTip', 1);
  const now = cv(soon ? u.price : u.deal, c), was = p.deal && !soon ? cv(u.price, c) : 0;
  peekEl.innerHTML = `<div class="pk-card" style="--pc:${p.colors[0][1]}"><div class="pk-ph" id="pkph">${photo(p, 0)}${p.img && p.img[1] ? photo(p, 1, 'ph alt') : ''}</div>
    <div class="pk-in"><small>${esc(p.brand || HUBS[hubOf(p)].name)}</small><b>${esc(p.name)}</b><div class="row"><span class="price">${fmt(now, c)}</span>${was ? `<span class="was">${fmt(was, c)}</span>` : ''}</div><div class="meta">${etaLine(p)}</div></div></div>
    <div class="pk-acts" role="menu">
      ${soon ? `<button data-pk="notify" role="menuitem">Notify me ${I('bell')}</button>` : `<button data-pk="add" role="menuitem">Add to bag ${sz ? `<small>Size ${esc(sz)}</small>` : ''}${I('bag')}</button>`}
      <button data-pk="save" role="menuitem" class="${wish ? 'on' : ''}">${wish ? 'Saved' : 'Save for later'} ${I('heart')}</button>
      <button data-pk="share" role="menuitem">Share to WhatsApp Status ${I('share')}</button>
      ${wearable(p) ? `<button data-pk="try" role="menuitem">Try it on ${I('hanger')}</button>` : ''}
      <button data-pk="open" role="menuitem">See details ${I('right')}</button>
    </div><div class="pk-hint">${held ? 'Slide to an option and let go' : 'Tap outside to close'}</div>`;
  peekEl.classList.add('open'); document.body.classList.add('ovl'); buzz('medium');
  clearInterval(peekEl._fl); if (p.img && p.img[1] && !reduced()) peekEl._fl = setInterval(() => { const ph = $('#pkph'); if (ph) ph.classList.toggle('flip'); }, 1700);
  if (held) document.addEventListener('touchmove', pkMove, { passive: false });
}
function peekClose() { if (!PK) return; PK = null; clearInterval(peekEl._fl); peekEl.classList.remove('open'); document.body.classList.remove('ovl'); document.removeEventListener('touchmove', pkMove); }
function pkMove(e) {
  if (!PK || !PK.held) return; e.preventDefault(); const t = e.touches[0];
  const b = document.elementFromPoint(t.clientX, t.clientY), btn = b && b.closest && b.closest('[data-pk]');
  $$('.pk-acts button').forEach(x => { const on = x === btn; if (on && !x.classList.contains('hov')) buzz('light'); x.classList.toggle('hov', on); });
  if (btn) PK.moved = 1;
}
function runPk(k) {
  if (!PK) return; const p = byId(PK.id), card = PK.card;
  if (k === 'add') { addToCart(p.id, card ? +(card.dataset.ci || 0) : 0, sizeDefault(p), 1, $('#pkph')); setTimeout(peekClose, 380); return; }
  if (k === 'notify') { H.notify({ dataset: { id: p.id } }); peekClose(); return; }
  if (k === 'save') { H.wish({ dataset: { id: p.id } }); const b = $('[data-pk=save]'); const on = S.wish.includes(p.id); if (b) { b.classList.toggle('on', on); b.innerHTML = `${on ? 'Saved' : 'Save for later'} ${I('heart')}`; } return; }
  if (k === 'share') { peekClose(); statusCard(p); return; }
  if (k === 'try') { peekClose(); mirrorPut(p.id, card ? +(card.dataset.ci || 0) : 0, true); nav('mirror'); toast(`${esc(p.name)} is on. Drag to adjust.`, 'hanger'); return; }
  if (k === 'open') { peekClose(); pendingFrom = card || null; pendingCi = card ? card.dataset.ci || null : null; nav('p-' + p.id); }
}
document.addEventListener('touchstart', e => {
  lastTouch = Date.now(); if (PK || e.touches.length > 1) return;
  const c = e.target.closest && e.target.closest('.card[data-id]'); if (!c || e.target.closest('.add, .heart, .dots')) return;
  const t = e.touches[0]; lp = { c, x: t.clientX, y: t.clientY };
  clearTimeout(pkT); pkT = setTimeout(() => { pkT = 0; pkSup = Date.now(); peekOpen(c.dataset.id, c, true); }, 430);
  setTimeout(() => { if (pkT && lp && lp.c === c) c.classList.add('pressing'); }, 140);
}, { passive: true });
document.addEventListener('touchmove', e => { if (pkT && lp) { const t = e.touches[0]; if (Math.hypot(t.clientX - lp.x, t.clientY - lp.y) > 10) { clearTimeout(pkT); pkT = 0; lp.c.classList.remove('pressing'); } } }, { passive: true });
document.addEventListener('touchend', e => {
  if (pkT) { clearTimeout(pkT); pkT = 0; } if (lp) lp.c.classList.remove('pressing');
  if (PK && PK.held) {
    PK.held = 0; document.removeEventListener('touchmove', pkMove); const t = e.changedTouches[0];
    const b = document.elementFromPoint(t.clientX, t.clientY), btn = b && b.closest && b.closest('[data-pk]');
    $$('.pk-acts button').forEach(x => x.classList.remove('hov')); const hint = $('.pk-hint'); if (hint) hint.textContent = 'Tap outside to close';
    if (btn && PK.moved) runPk(btn.dataset.pk);
  }
});
document.addEventListener('click', e => { if (pkSup && Date.now() - pkSup < 900) { pkSup = 0; e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('contextmenu', e => {
  const c = e.target.closest && e.target.closest('.card[data-id]'); if (!c) return; e.preventDefault();
  if (!PK && Date.now() - lastTouch > 1000) peekOpen(c.dataset.id, c, false);
});
peekEl.addEventListener('click', e => { const b = e.target.closest('[data-pk]'); if (b) { runPk(b.dataset.pk); return; } if (!e.target.closest('.pk-card, .pk-acts')) peekClose(); });

/* ---------- discover: swipe right to save, left to skip, up to bag; it re-ranks as it learns ---------- */
let DK = null, dkDrag = null;
const deckEl = Object.assign(document.createElement('div'), { className: 'deck', id: 'deck' }); deckEl.setAttribute('role', 'dialog'); deckEl.setAttribute('aria-modal', 'true'); deckEl.setAttribute('aria-label', 'Discover'); document.body.appendChild(deckEl);
deckEl.style.zIndex = 66;
function varied(list) { const by = {}; list.forEach(p => (by[p.cat] = by[p.cat] || []).push(p)); const ks = Object.keys(by), out = []; let i = 0; while (out.length < list.length) { const a = by[ks[i % ks.length]]; if (a.length) out.push(a.shift()); i++; } return out; }
function deckOpen(list, title) {
  const base = (list || byScore(live('tr'))).filter(p => p.img && p.dir === 'tr' && !S.wish.includes(p.id));
  if (base.length < 3) { toast('Not enough to swipe here yet', 'info'); return; }
  const q = (list ? base : varied(base)).map(p => p.id);
  DK = { q, i: 0, n: Math.min(q.length, 24), hist: [], saved: [], bag: [], title: title || `Shop ${HUBS[S.hub].name}` };
  deckEl.innerHTML = `<div class="dk-top"><button class="dk-x" data-dk="close" aria-label="Close">${I('x')}</button><div><b>Discover</b><small>${esc(DK.title)} · right to save, left to skip, up to bag</small></div><span class="ct num" id="dkct"></span></div>
    <div class="dk-learn" id="dklearn"></div><div class="dk-stack" id="dkstack"></div>
    <div class="dk-acts"><button class="sm" data-dk="undo" aria-label="Undo">${I('undo')}</button><button class="no" data-dk="l" aria-label="Skip">${I('x')}</button><button class="bag" data-dk="u" aria-label="Add to bag">${I('bag')}</button><button class="yes" data-dk="r" aria-label="Save">${I('heart')}</button><button class="sm" data-dk="info" aria-label="See details">${I('eye')}</button></div>`;
  deckEl.classList.add('open'); document.body.classList.add('ovl'); dkSync(); buzz('medium');
}
function deckClose() { if (!DK) return; DK = null; deckEl.classList.remove('open'); if (!PK) document.body.classList.remove('ovl'); renderHeader(); if (S.view === 'listing' && S.arg && S.arg.kind === 'saved') rerender(); }
const dkTf = pos => pos ? `translateY(${pos * 18}px) scale(${1 - pos * .05})` : 'none';
function dkCard(k) {
  const p = byId(DK.q[k]), c = curNow('tr'), u = unit(p), was = p.deal ? cv(u.price, c) : 0, el = document.createElement('div');
  el.className = 'dk-card'; el.dataset.k = k; el.style.setProperty('--pc', p.colors[0][1]);
  el.innerHTML = `${photo(p, 0)}<div class="dk-info"><small>${esc(p.brand || HUBS[hubOf(p)].name)}</small><b>${esc(p.name)}</b><div class="row"><span class="price">${fmt(cv(u.deal, c), c)}</span>${was ? `<span class="was" style="color:rgba(255,255,255,.7)">${fmt(was, c)}</span>` : ''}</div><div class="meta">${etaLine(p)}</div></div><span class="stamp s-r">SAVE</span><span class="stamp s-l">SKIP</span><span class="stamp s-u">BAG</span>`;
  return el;
}
function dkSync(fromDir) {
  const st = $('#dkstack'); if (!st || !DK) return;
  const want = [DK.i, DK.i + 1, DK.i + 2].filter(k => k < DK.n);
  [...st.children].forEach(c => { if (c.dataset.k !== 'x' && !want.includes(+c.dataset.k)) c.remove(); });
  want.forEach((k, pos) => {
    let c = st.querySelector(`.dk-card[data-k="${k}"]`);
    if (!c) {
      c = dkCard(k); st.prepend(c); c.style.transition = 'none';
      c.style.transform = pos === 0 && fromDir ? dkFly(fromDir, 0, 0) : dkTf(pos + 1); c.style.opacity = pos === 0 && fromDir ? '0' : '1'; void c.offsetWidth; c.style.transition = '';
    }
    c.style.zIndex = 10 - pos; c.classList.toggle('top', pos === 0); c.style.transform = dkTf(pos); c.style.opacity = '1';
    $$('.stamp', c).forEach(s => { s.style.opacity = ''; });
  });
  const end = $('.dk-end', st); if (end) end.remove();
  if (!want.length) dkEnd();
  $('#dkct').textContent = `${Math.min(DK.i + 1, DK.n)} / ${DK.n}`;
  const ks = topKeys(PZ.sub, 3).filter(k => (PZ.sub[k] || 0) > 4).map(k => { const [a, b] = k.split('/'); return subName(a, b); }).filter(Boolean);
  const html = ks.length ? `Learning your taste ${ks.map(n => `<span class="tag">${esc(n)}</span>`).join('')}` : DK.hist.length ? 'Keep going. It learns what you like and reorders the rest.' : 'Drag the card: right to save, left to skip, up to add to your bag.';
  const lr = $('#dklearn'); if (lr && lr.dataset.h !== html) { lr.dataset.h = html; lr.innerHTML = html; }
}
const dkFly = (dir, dx, dy) => dir === 'r' ? `translate(${innerWidth * 1.15}px, ${dy + 40}px) rotate(28deg)` : dir === 'l' ? `translate(${-innerWidth * 1.15}px, ${dy + 40}px) rotate(-28deg)` : `translate(${dx}px, ${-innerHeight * 1.1}px) rotate(${dx * .05}deg)`;
function dkGo(dir, dx = 0, dy = 0) {
  if (!DK || DK.busy || DK.i >= DK.n) return; const st = $('#dkstack'), c = st && st.querySelector('.dk-card.top'); if (!c) return;
  const p = byId(DK.q[DK.i]); DK.busy = 1;
  if (dir === 'r') { if (!S.wish.includes(p.id)) { S.wish.push(p.id); track('save', p); } DK.saved.push(p.id); save(); buzz('medium'); }
  if (dir === 'u') { const line = { id: p.id, ci: 0, size: sizeDefault(p), qty: 1 }, ex = S.cart.tr.find(l => sameLine(l, line)); if (ex) ex.qty++; else S.cart.tr.push(line); track('add', p); DK.bag.push(p.id); save(); buzz('success'); renderTabs(); }
  if (dir === 'l') { const k = p.cat + '/' + p.sub; PZ.sub[k] = (PZ.sub[k] || 0) - 1.5; mem.set('pz', PZ); buzz('light'); }
  DK.hist.push([DK.i, dir]);
  const s = $(`.stamp.s-${dir}`, c); if (s) s.style.opacity = '1';
  c.dataset.k = 'x'; c.classList.remove('top'); c.style.transition = 'transform .5s cubic-bezier(.3,.6,.35,1), opacity .5s ease'; void c.offsetWidth;
  c.style.transform = dkFly(dir, dx, dy); c.style.opacity = '0'; setTimeout(() => c.remove(), 520);
  DK.i++; if (DK.i % 3 === 0) dkRerank(); dkSync(); setTimeout(() => { if (DK) DK.busy = 0; }, 140);
}
function dkRerank() {
  const keep = DK.q.slice(0, DK.i + 2), rest = DK.q.slice(DK.i + 2).map(byId).filter(Boolean);
  DK.q = keep.concat(varied(byScore(rest)).map(p => p.id));
}
function dkUndo() {
  if (!DK || DK.busy) return; const h = DK.hist.pop(); if (!h) { toast('Nothing to undo', 'info'); return; }
  const [k, dir] = h, id = DK.q[k];
  if (dir === 'r') { const i = S.wish.indexOf(id); if (i > -1) S.wish.splice(i, 1); DK.saved.pop(); }
  if (dir === 'u') { const l = S.cart.tr.find(x => x.id === id); if (l) { l.qty--; if (l.qty < 1) S.cart.tr.splice(S.cart.tr.indexOf(l), 1); } DK.bag.pop(); renderTabs(); }
  save(); DK.i = k; dkSync(dir); buzz('light');
}
function dkEnd() {
  const st = $('#dkstack'); if (!st || $('.dk-end', st)) return; const more = DK.q.length > DK.n;
  st.insertAdjacentHTML('beforeend', `<div class="dk-end"><h3>${DK.saved.length || DK.bag.length ? 'Nice picks' : 'That’s the lot'}</h3><p style="margin:0;opacity:.85">You saved ${DK.saved.length} and put ${DK.bag.length} in your bag.</p>
    <div class="thumbs">${DK.saved.concat(DK.bag).slice(0, 10).map((id, i) => `<span style="--i:${i}">${photo(byId(id), 0)}</span>`).join('')}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">${more ? '<button class="btn sec sm" data-dk="more">Keep going</button>' : ''}${DK.saved.length ? '<button class="btn sec sm" data-dk="saved">See saved</button>' : ''}${DK.bag.length ? '<button class="btn pri sm" data-dk="bag">Open bag</button>' : '<button class="btn pri sm" data-dk="close">Done</button>'}</div></div>`);
  if (DK.saved.length + DK.bag.length >= 3) confetti();
}
deckEl.addEventListener('click', e => {
  const b = e.target.closest('[data-dk]'); if (!b || !DK) return; const k = b.dataset.dk;
  if (k === 'close') deckClose(); else if (k === 'undo') dkUndo(); else if (['l', 'r', 'u'].includes(k)) dkGo(k);
  else if (k === 'info') { if (DK.i < DK.n) nav('p-' + DK.q[DK.i]); }
  else if (k === 'more') { DK.n = Math.min(DK.q.length, DK.n + 20); dkSync(); }
  else if (k === 'saved') { deckClose(); nav('saved'); } else if (k === 'bag') { deckClose(); openCart(); }
});
deckEl.addEventListener('pointerdown', e => {
  const c = e.target.closest('.dk-card.top'); if (!c || !DK || DK.busy) return;
  dkDrag = { c, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, dx: 0, dy: 0, z: '' }; c.setPointerCapture(e.pointerId); c.style.transition = 'none';
});
deckEl.addEventListener('pointermove', e => {
  const d = dkDrag; if (!d || e.pointerId !== d.id) return; d.dx = e.clientX - d.x; d.dy = e.clientY - d.y;
  d.c.style.transform = `translate(${d.dx}px, ${d.dy}px) rotate(${d.dx * .06}deg)`;
  const up = d.dy < 0 && Math.abs(d.dy) > Math.abs(d.dx), z = d.dx > 110 ? 'r' : d.dx < -110 ? 'l' : up && d.dy < -120 ? 'u' : '';
  $('.s-r', d.c).style.opacity = clamp(d.dx / 110, 0, 1); $('.s-l', d.c).style.opacity = clamp(-d.dx / 110, 0, 1); $('.s-u', d.c).style.opacity = up ? clamp(-d.dy / 120, 0, 1) : 0;
  if (z !== d.z) { d.z = z; if (z) buzz('light'); }
  const nx = $(`.dk-card[data-k="${DK.i + 1}"]`); if (nx) { const pr = clamp(Math.hypot(d.dx, d.dy) / 170, 0, 1); nx.style.transition = 'none'; nx.style.transform = `translateY(${18 * (1 - pr)}px) scale(${.95 + .05 * pr})`; }
});
const dkUp = e => {
  const d = dkDrag; if (!d || e.pointerId !== d.id) return; dkDrag = null;
  const dist = Math.hypot(d.dx, d.dy), dt = performance.now() - d.t, v = dist / Math.max(1, dt);
  const nx = $(`.dk-card[data-k="${DK.i + 1}"]`); if (nx) nx.style.transition = '';
  if (dist < 6 && dt < 350) { d.c.style.transition = ''; d.c.style.transform = 'none'; nav('p-' + DK.q[DK.i]); return; }
  const hz = Math.abs(d.dx) > Math.abs(d.dy);
  if (d.dx > 110 || (hz && d.dx > 40 && v > .6)) dkGo('r', d.dx, d.dy);
  else if (d.dx < -110 || (hz && d.dx < -40 && v > .6)) dkGo('l', d.dx, d.dy);
  else if (d.dy < -120 || (!hz && d.dy < -50 && v > .6)) dkGo('u', d.dx, d.dy);
  else { d.c.style.transition = ''; d.c.style.transform = 'none'; $$('.stamp', d.c).forEach(s => { s.style.opacity = ''; }); dkSync(); }
};
deckEl.addEventListener('pointerup', dkUp); deckEl.addEventListener('pointercancel', dkUp);

/* ---------- budget builder: say what you can spend, we fill the bag ---------- */
let BB = null;
const AUD = [['all', 'Everyone'], ['her', 'For her'], ['him', 'For him'], ['kids', 'Kids'], ['school', 'Back to school'], ['home', 'Home']];
function audOk(p, a) {
  const c = p.cat, s = p.sub;
  if (a === 'her') return (['women', 'modest', 'beauty'].includes(c) && s !== 'grooming') || (c === 'ethnic' && !['menethnic', 'kidsethnic'].includes(s)) || (c === 'shoes' && ['flats', 'sandals', 'heels', 'handbags'].includes(s)) || (c === 'acc' && ['jewellery', 'watches', 'sunglasses'].includes(s));
  if (a === 'him') return c === 'men' || c === 'sports' || (c === 'shoes' && ['sneakers', 'mshoes', 'boots', 'backpacks'].includes(s)) || (c === 'acc' && ['watches', 'ties', 'wallets', 'sunglasses'].includes(s)) || (c === 'ethnic' && s === 'menethnic') || (c === 'beauty' && ['grooming', 'fragrance'].includes(s));
  if (a === 'kids') return c === 'kids' || (c === 'ethnic' && s === 'kidsethnic');
  if (a === 'school') return (p.tags || []).includes('school') || (c === 'kids' && ['school', 'kshoes'].includes(s)) || (c === 'shoes' && s === 'backpacks') || (c === 'tech' && s === 'calc');
  if (a === 'home') return ['home', 'tech', 'festive'].includes(c);
  return c !== 'pantry_za';
}
const bbCur = () => curNow('tr');
const bbPrice = p => cv(unit(p).deal, bbCur());
const bbAnchors = () => { const c = bbCur(); return { min: nicePrice(cv(10, c)), max: nicePrice(cv(400, c)), pre: [20, 50, 100, 200].map(u => nicePrice(cv(u, c))) }; };
function bbBuild() {
  let r0 = BB.seed * 7919 + 17; const rand = () => (r0 = (r0 * 9301 + 49297) % 233280) / 233280;
  const cands = live('tr').filter(p => audOk(p, BB.aud) && !BB.ex.includes(p.id) && bbPrice(p) <= BB.budget)
    .map(p => [p, score(p) + (BB.seed ? rand() * 16 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const pick = [], used = new Set(); let left = BB.budget;
  for (const p of cands) { if (pick.length >= 10) break; const k = p.cat + '/' + p.sub, v = bbPrice(p); if (v <= left && v <= BB.budget * .4 && !used.has(k)) { pick.push(p.id); used.add(k); left -= v; } }
  for (const p of cands) { if (pick.length >= 10) break; const v = bbPrice(p); if (!pick.includes(p.id) && v <= left) { pick.push(p.id); left -= v; } }
  BB.items = pick;
}
function bbRows() {
  const c = bbCur();
  return BB.items.length ? BB.items.map((id, i) => { const p = byId(id), sz = sizeDefault(p); return `<div class="bb-row" style="--i:${i}"><button class="th" style="background:color-mix(in oklab, ${p.colors[0][1]} 16%, var(--tile))" data-a="open" data-id="${p.id}" aria-label="${esc(p.name)}">${photo(p, 0)}</button>
    <div style="min-width:0"><div class="nm">${esc(p.name)}</div><div class="vr">${[p.brand, sz ? 'Size ' + sz : ''].filter(Boolean).map(esc).join(' · ') || esc(subName(p.cat, p.sub) || '')}</div><div class="price num">${fmt(bbPrice(p), c)}</div></div>
    <div class="acts2"><button class="ib" data-a="bbshuf" data-i="${i}" aria-label="Swap for something else">${I('shuffle')}</button><button class="ib" data-a="bbrm" data-i="${i}" aria-label="Remove">${I('x')}</button></div></div>`; }).join('')
    : `<div class="empty" style="padding:24px"><h3>Nothing fits yet</h3><p>Raise the budget a little or pick another group.</p></div>`;
}
function bbStats() {
  const c = bbCur(), used = BB.items.reduce((a, id) => a + bbPrice(byId(id)), 0), left = Math.max(0, BB.budget - used);
  const u = $('#bbused'), l = $('#bbleft'), bar = $('#bbbar'), add = $('#bbadd');
  if (u) u.textContent = `${fmt(rnd(used, c), c)} of ${fmt(BB.budget, c)}`; if (l) l.textContent = `${fmt(rnd(left, c), c)} left`;
  if (bar) bar.style.width = clamp(used / BB.budget * 100, 0, 100) + '%';
  if (add) { add.disabled = !BB.items.length; add.innerHTML = `${I('bag')}Add all ${BB.items.length} to bag`; }
}
function bbList() { const l = $('#bblist'); if (l) l.innerHTML = bbRows(); bbStats(); }
function bbRender() {
  const c = bbCur(), A = bbAnchors(), step = nicePrice(A.min / 2);
  $('#sheet').innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co">
    <div><span class="eyebrow">Fill my bag</span><h2 style="margin-top:8px">How much do you want to spend?</h2></div>
    <div style="display:grid;gap:8px"><div class="bb-amt" id="bbamt">${fmt(BB.budget, c)}</div>
      <input type="range" class="bb-range" id="bbrange" min="${A.min}" max="${A.max}" step="${step}" value="${BB.budget}" aria-label="Budget">
      <div class="sg-chips" style="padding:0">${A.pre.map(v => `<button class="chip" data-a="bbpre" data-v="${v}" aria-pressed="${v === BB.budget}">${fmt(v, c)}</button>`).join('')}</div></div>
    <div><div class="lbl">Who is it for?</div><div class="sg-chips" style="padding:0">${AUD.map(([k, n]) => `<button class="chip" data-a="bbaud" data-v="${k}" aria-pressed="${k === BB.aud}">${n}</button>`).join('')}</div></div>
    <div class="prog"><div style="display:flex;justify-content:space-between;gap:8px"><b id="bbused" class="num" style="color:var(--ink)"></b><span id="bbleft" class="num"></span></div><div class="bb-meter"><i id="bbbar" style="width:0%"></i></div></div>
    <div class="bb-list" id="bblist">${bbRows()}</div>
    <div class="note">${I('user')}<span>Sizes come from your fit profile. Tap a photo to change size or colour.</span></div>
    <div class="co-foot"><button class="btn sec" data-a="bbre">${I('shuffle')}Mix it up</button><button class="btn pri press" data-a="bbadd" id="bbadd"></button></div></div>`;
  requestAnimationFrame(bbStats);
}
let bbT = 0;
function bbSet(v) {
  BB.budget = v; const a = $('#bbamt'); if (a) a.textContent = fmt(v, bbCur());
  $$('[data-a=bbpre]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === v));
  clearTimeout(bbT); bbT = setTimeout(() => { BB.ex = []; bbBuild(); bbList(); }, 160);
}

/* ---------- colour match: snap a chitenje or an outfit, find pieces in the same colours ---------- */
let CM = null;
const CPRE = [['Red', '#C8102E'], ['Mustard', '#D9A520'], ['Royal blue', '#2347A8'], ['Emerald', '#1E8A5A'], ['Black', '#1B1B1B'], ['White', '#F4F2EC'], ['Pink', '#E58FB0'], ['Orange', '#E8742A'], ['Purple', '#6E3FA3'], ['Brown', '#6B4226'], ['Navy', '#1F2A4D'], ['Beige', '#D8C3A0']];
const CNAMES = CPRE.concat([['Grey', '#8D949E'], ['Cream', '#EFE3CF'], ['Sky blue', '#8DB7E3'], ['Olive', '#5B6B2F'], ['Teal', '#11616A'], ['Maroon', '#7A1F2B'], ['Gold', '#C9A227'], ['Lilac', '#B8A6D9'], ['Coral', '#F07C6C'], ['Khaki', '#BDAE84'], ['Silver', '#C0C4CA'], ['Wine', '#6E1F33'], ['Turquoise', '#3FB8AF'], ['Lime', '#9BC53D']]);
const hex2rgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); const n = parseInt(h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgb2hex = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
function oklab(c) {
  const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }, r = f(c[0]), g = f(c[1]), b = f(c[2]);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .7936177850 * m - .0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .8086757660 * s];
}
const labD = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cname = rgb => { const L = oklab(rgb); return CNAMES.map(([n, h]) => [n, labD(L, oklab(hex2rgb(h)))]).sort((a, b) => a[1] - b[1])[0][0]; };
function palette(img) {
  const w = 64, h = Math.max(8, Math.round(64 * img.height / img.width)), cvs = document.createElement('canvas'); cvs.width = w; cvs.height = h;
  const x = cvs.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, px = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) px.push([d[i], d[i + 1], d[i + 2]]);
  if (!px.length) return [];
  const lum = c => .299 * c[0] + .587 * c[1] + .114 * c[2], sorted = [...px].sort((a, b) => lum(a) - lum(b)), k = 7;
  let cs = Array.from({ length: k }, (_, i) => sorted[Math.floor((i + .5) * sorted.length / k)].slice()), cnt = [];
  for (let it = 0; it < 10; it++) {
    const acc = cs.map(() => [0, 0, 0, 0]);
    for (const p of px) { let bi = 0, bd = 1e12; for (let j = 0; j < k; j++) { const c = cs[j], dd = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2; if (dd < bd) { bd = dd; bi = j; } } const a = acc[bi]; a[0] += p[0]; a[1] += p[1]; a[2] += p[2]; a[3]++; }
    cs = acc.map((a, j) => a[3] ? [a[0] / a[3], a[1] / a[3], a[2] / a[3]] : cs[j]); cnt = acc.map(a => a[3]);
  }
  const wt = (c, n) => { const L = oklab(c); return n * (.3 + Math.min(1, Math.hypot(L[1], L[2]) / .1)); };
  const out = cs.map((c, j) => [c, cnt[j]]).filter(x => x[1] > px.length * .03).sort((a, b) => wt(b[0], b[1]) - wt(a[0], a[1])).map(x => x[0]);
  return out.filter((c, i) => !out.slice(0, i).some(o => labD(oklab(o), oklab(c)) < .06)).slice(0, 6);
}
function cmResults() {
  if (!CM.pick) return [];
  const T = oklab(CM.pick), pool = (CM.scope === 'all' ? P.filter(p => p.dir === 'tr' && !p.oos && !p.custom && regOK(p)) : live('tr')).filter(p => p.colors && p.colors[0]);
  const lab = p => oklab(hex2rgb(p.colors[0][1]));
  if (CM.mode === 'same') return pool.map(p => [p, labD(T, lab(p))]).sort((a, b) => a[1] - b[1]).slice(0, 12).map(x => x[0]);
  const comp = [clamp(T[0] * .85 + .1, .2, .9), -T[1], -T[2]], ch = L => Math.hypot(L[1], L[2]);
  const sc = pool.map(p => { const L = lab(p); const neu = ch(L) < .045 ? .11 + Math.abs(L[0] - (T[0] > .6 ? .25 : .9)) * .12 : 9; return [p, Math.min(neu, labD(L, comp))]; }).sort((a, b) => a[1] - b[1]);
  const per = {}, out = []; for (const [p] of sc) { if ((per[p.cat] || 0) >= 3) continue; per[p.cat] = (per[p.cat] || 0) + 1; out.push(p); if (out.length >= 12) break; }
  return out;
}
function cmRender() {
  const res = cmResults(), nm = CM.pick ? cname(CM.pick) : '';
  $('#sheet').innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co">
    <div><span class="eyebrow">Match my chitenje</span><h2 style="margin-top:8px">Find pieces in the colours you love</h2><p class="meta" style="margin:6px 0 0;display:block">Snap a fabric, a wall or something you already wear. Tap the photo to pick any colour in it.</p></div>
    ${CM.img ? `<div class="cm-stage" id="cmstage"><canvas id="cmcv" aria-label="Your photo. Tap to pick a colour."></canvas><span class="cm-loupe" id="cmloupe"></span></div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div class="cm-pal">${CM.pal.map((c, i) => `<button style="background:${rgb2hex(c)};--i:${i}" data-a="cmpal" data-v="${i}" aria-pressed="${CM.pick && rgb2hex(CM.pick) === rgb2hex(c)}" aria-label="${esc(cname(c))}"></button>`).join('')}</div><label class="btn sec sm" for="cmIn" style="margin-left:auto">${I('camera')}New photo</label></div>`
      : `<div class="cm-drop" id="cmdrop">${I('camera')}<b style="color:var(--ink)">Take or choose a photo</b><span>Or drop one here</span><label class="btn pri sm" for="cmIn">${I('upload')}Choose photo</label></div>`}
    <div><div class="lbl">${CM.img ? 'Or start from a colour' : 'Or start from a colour'}</div><div class="cm-pal">${CPRE.map(([n, h], i) => `<button style="background:${h};--i:${i}" data-a="cmpre" data-v="${h}" aria-pressed="${CM.pick && !CM.img && rgb2hex(CM.pick) === h.toLowerCase()}" aria-label="${n}" title="${n}"></button>`).join('')}</div></div>
    ${CM.pick ? `<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap"><span class="cm-pick"><i style="background:${rgb2hex(CM.pick)}"></i>${esc(nm)}</span>
      <div class="seg" role="group" aria-label="Match type"><button data-a="cmmode" data-v="same" aria-pressed="${CM.mode === 'same'}">Same colour</button><button data-a="cmmode" data-v="pair" aria-pressed="${CM.mode === 'pair'}">Goes with it</button></div>
      <button class="chip" data-a="cmscope" aria-pressed="${CM.scope === 'all'}">${I('globe')}All stores</button></div>
      <div class="cm-res">${res.length ? grid(res) : '<div class="empty"><h3>No close matches</h3><p>Try another colour.</p></div>'}</div>` : ''}
  </div>`;
  if (CM.img) cmDraw();
}
function cmDraw() {
  const cv2 = $('#cmcv'); if (!cv2 || !CM.img) return; const im = CM.img, s = Math.min(1, 640 / im.width, 420 / im.height);
  cv2.width = Math.round(im.width * s); cv2.height = Math.round(im.height * s); cv2.getContext('2d').drawImage(im, 0, 0, cv2.width, cv2.height);
  const stage = $('#cmstage'), lo = $('#cmloupe');
  const at = e => { const r = cv2.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width * cv2.width, 0, cv2.width - 1), y = clamp((e.clientY - r.top) / r.height * cv2.height, 0, cv2.height - 1); const d = cv2.getContext('2d').getImageData(x | 0, y | 0, 1, 1).data; return { c: [d[0], d[1], d[2]], px: e.clientX - stage.getBoundingClientRect().left, py: e.clientY - stage.getBoundingClientRect().top }; };
  const show = e => { const a = at(e); lo.style.left = a.px + 'px'; lo.style.top = a.py + 'px'; lo.style.background = rgb2hex(a.c); return a; };
  cv2.addEventListener('pointermove', e => { show(e); });
  cv2.addEventListener('pointerdown', e => { stage.classList.add('drag'); cv2.setPointerCapture(e.pointerId); show(e); });
  cv2.addEventListener('pointerup', e => { stage.classList.remove('drag'); const a = show(e); CM.pick = a.c; buzz('light'); const y = $('#sheet').scrollTop; cmRender(); $('#sheet').scrollTop = y; });
}
function cmLoad(f) {
  if (!f || !/^image\//.test(f.type)) return; const url = URL.createObjectURL(f), im = new Image();
  im.onload = () => { CM.img = im; CM.pal = palette(im); CM.pick = CM.pal[0] || null; CM.mode = 'same'; buzz('success'); cmRender(); };
  im.onerror = () => toast('That photo didn’t open. Try another.', 'info'); im.src = url;
}
const cmIn = Object.assign(document.createElement('input'), { type: 'file', id: 'cmIn', accept: 'image/*', hidden: true }); document.body.appendChild(cmIn);

/* ---------- ask family abroad to pay: the bag travels as a link ---------- */
let AP = null, PAYCUR = mem.get('paycur', 'USD'), PAY = null;
const payEncode = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const payDecode = s => { try { return JSON.parse(decodeURIComponent(escape(atob(String(s).replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return null; } };
function apCode() { return payEncode({ n: AP.n.trim() || 'Someone', to: AP.to.trim(), m: AP.m.trim(), r: S.region, h: S.hub, i: S.cart.tr.map(l => [l.id, l.ci, l.size, l.qty]) }); }
const apLink = code => location.href.split('#')[0] + '#pay-' + code;
const apWaText = link => `${AP.m.trim()}\n\nYou can pay here: ${link}`;
function apRender() {
  const items = S.cart.tr.map(l => byId(l.id)).filter(Boolean), n = S.cart.tr.reduce((a, b) => a + b.qty, 0), code = apCode(), link = apLink(code), r = REG[S.region];
  $('#sheet').innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co">
    <div><span class="eyebrow">Ask someone to pay</span><h2 style="margin-top:8px">Send your bag to family abroad</h2><p class="meta" style="margin:6px 0 0;display:block">They open the link and pay for it, and it’s delivered to you in ${esc(r.city)}.</p></div>
    <div class="fields"><div class="fld"><label for="ap-n">Your name</label><input id="ap-n" data-ap="n" value="${esc(AP.n)}" autocomplete="given-name"></div><div class="fld"><label for="ap-to">Who’s paying (optional)</label><input id="ap-to" data-ap="to" value="${esc(AP.to)}" placeholder="Auntie Grace"></div>
    <div class="fld wide"><label for="ap-m">Message</label><textarea id="ap-m" data-ap="m" style="min-height:90px">${esc(AP.m)}</textarea></div></div>
    <div style="background:color-mix(in oklab, var(--leaf) 8%, var(--surface-2));border-radius:20px;padding:14px;display:grid"><div class="ap-bubble"><div class="ap-link"><div class="ap-coll">${[0, 1, 2, 3].map(i => items[i] ? `<span style="background:color-mix(in oklab, ${items[i].colors[0][1]} 18%, var(--tile))">${photo(items[i], 0)}</span>` : '<span></span>').join('')}</div><div class="t"><b id="ap-tt">${esc(AP.n.trim() || 'Someone')} asked you to pay for ${n} ${n === 1 ? 'item' : 'items'}</b><small>Nyasa202 · Delivered to ${esc(r.city)}</small></div></div><div class="ap-msg" id="ap-msg">${esc(AP.m)}</div><div class="ap-time">${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} ✓✓</div></div></div>
    <div class="ap-share"><a class="btn ap-wa press" id="ap-wa" href="https://wa.me/?text=${encodeURIComponent(apWaText(link))}" target="_blank" rel="noopener">${I('wa')}WhatsApp</a><button class="btn sec press" data-a="apcopy">${I('link')}Copy link</button>${navigator.share ? `<button class="btn sec press" data-a="apshare">${I('share')}Share</button>` : `<button class="btn sec press" data-a="appreview">${I('eye')}Preview</button>`}</div>
    <div class="co-foot"><span class="note">${I('shield')}<span>The link holds only your bag and message. They see their own currency, not yours.</span></span>${navigator.share ? `<button class="btn sec sm" data-a="appreview">${I('eye')}See what they’ll see</button>` : ''}</div></div>`;
}
function apRefresh() {
  mem.set('apn', AP.n); const n = S.cart.tr.reduce((a, b) => a + b.qty, 0), link = apLink(apCode());
  const tt = $('#ap-tt'), msg = $('#ap-msg'), wa = $('#ap-wa');
  if (tt) tt.textContent = `${AP.n.trim() || 'Someone'} asked you to pay for ${n} ${n === 1 ? 'item' : 'items'}`; if (msg) msg.textContent = AP.m; if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(apWaText(link));
}
function copyText(t) {
  const ok = () => { toast('Link copied. Paste it anywhere.', 'link'); buzz('success'); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, () => fallback()); else fallback();
  function fallback() { const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { toast('Copy didn’t work here. Press and hold the link instead.', 'info'); } ta.remove(); }
}
function payView(code) {
  const o = payDecode(code);
  if (!o || !Array.isArray(o.i)) return `<div class="wrap"><div class="empty" style="margin-top:30px"><h3>This link didn’t open</h3><p>Ask them to send it again.</p><button class="btn pri sm" data-a="go" data-v="home">Go to the store</button></div></div>`;
  const c = ['USD', 'GBP', 'EUR', 'ZAR'].includes(PAYCUR) ? PAYCUR : 'USD', lines = o.i.map(([id, ci, size, qty]) => [byId(id), ci || 0, size, Math.max(1, qty || 1)]).filter(x => x[0]);
  const r = REG[o.r] || REG[S.region], f = flight(HUBS[o.h] ? o.h : S.hub), paid = (mem.get('paid', {}) || {})[code];
  let tot = 0; const rows = lines.map(([p, ci, size, qty]) => { const l = lineAmt(p, qty, c), co = p.colors[ci] || p.colors[0]; tot += l.amt;
    return `<div class="line"><button class="th" style="background:color-mix(in oklab, ${co[1]} 16%, var(--tile))" data-a="open" data-id="${p.id}" aria-label="${esc(p.name)}">${thumb(p, co[1])}</button><div style="min-width:0"><div class="nm">${esc(p.name)}</div><div class="vr">${[p.colors.length > 1 ? co[0] : '', size, qty > 1 ? 'Qty ' + qty : ''].filter(Boolean).map(esc).join(' · ') || 'One size'}</div><div class="lr"><span></span><b class="num">${fmt(l.amt, c)}</b></div></div></div>`; }).join('');
  tot = rnd(tot, c); const nm = esc(o.n || 'Someone');
  return `<div class="wrap"><div class="payv">
    <div class="who"><span class="av">${esc((o.n || 'S')[0].toUpperCase())}</span><div><span class="eyebrow">Payment request</span><h1>${nm} in ${esc(r.city)} asked you to pay</h1></div></div>
    ${o.m ? `<div class="said">${esc(o.m)}</div>` : ''}
    <div class="box">${rows}</div>
    <div class="box"><div class="lbl" style="margin:0">Pay in <span class="seg" role="group" aria-label="Your currency">${['USD', 'GBP', 'EUR', 'ZAR'].map(k => `<button data-a="paycur" data-v="${k}" aria-pressed="${k === c}">${k}</button>`).join('')}</span></div>
      <div class="sumrow"><span>Delivery to ${esc(r.city)} pickup</span><span>Included</span></div><div class="sumrow tot"><span>Total</span><span class="num">${fmt(tot, c)}</span></div>
      <div class="note">${I('truck')}<span>${o.n ? nm : 'They'} collect${o.n ? 's' : ''} in ${esc(pickTowns(r))}, ${range(f.from, f.to)}. We send ${o.n ? 'them' : 'them'} a photo before it ships.</span></div></div>
    ${paid ? `<div class="box paid"><b style="font-size:17px">${I('check')} Paid on ${new Date(paid).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</b><span class="meta">${nm} has been told. Thank you.</span></div>`
      : `<button class="btn pri full press" data-a="paynow" data-v="${code}">${I('lock')}Pay ${fmt(tot, c)} by card</button><div class="note" style="justify-content:center">${I('shield')}<span>Test mode. No money moves.</span></div>`}
  </div></div>`;
}
function payRender() {
  const P2 = PAY; if (!P2) return; const x = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button>`;
  if (P2.step === 1) { $('#sheet').innerHTML = `${x}<div class="co"><div class="wait"><div class="spin"></div><b>Paying ${esc(P2.amt)}</b><span class="meta">This takes a moment.</span></div></div>`; return; }
  if (P2.step === 2) { $('#sheet').innerHTML = `${x}<div class="co"><div class="wait"><svg class="okmark" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="42"/><path d="M26 43l11 11 22-24"/></svg><h2 style="padding:0">Paid. Thank you.</h2><p class="meta" style="margin:0;display:block;text-align:center">${esc(P2.n)} gets a message now, and the order goes on the next weekly run.</p></div><div class="co-foot" style="justify-content:center"><button class="btn pri" data-a="close">Done</button></div></div>`; return; }
  $('#sheet').innerHTML = `${x}<div class="co"><h2>Pay ${esc(P2.amt)}</h2><div class="fields"><div class="fld wide"><label for="pc-n">Card number</label><input id="pc-n" value="4242 4242 4242 4242" inputmode="numeric" autocomplete="off"></div><div class="fld"><label for="pc-e">Expiry</label><input id="pc-e" value="12 / 28" autocomplete="off"></div><div class="fld"><label for="pc-c">CVC</label><input id="pc-c" value="123" autocomplete="off"></div></div>
    <div class="testnote">${I('lock')}<span>Test mode. The sample card is a payment-provider test card.</span></div><button class="btn pri full press" data-a="payconf">${I('lock')}Pay ${esc(P2.amt)}</button></div>`;
}

/* ---------- WhatsApp Status card: a 1080 × 1920 image of the product with its price ---------- */
let SC = null, DLS = null;
(async () => { try { DLS = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { DLS = null; } })();
const mixHex = (a, b, t) => { const x = hex2rgb(a), y = hex2rgb(b); return rgb2hex(x.map((v, i) => v + (y[i] - v) * t)); };
function wrapText(x, t, maxW) { const words = String(t).split(/\s+/), lines = []; let cur = ''; for (const w of words) { const n = cur ? cur + ' ' + w : w; if (x.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; } if (cur) lines.push(cur); return lines; }
function rr(x, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
async function statusCard(p, noPhoto) {
  if (!noPhoto) toast('Making your Status card…', 'sparkle');
  const W = 1080, Hh = 1920, cvs = document.createElement('canvas'); cvs.width = W; cvs.height = Hh; const x = cvs.getContext('2d');
  const co = p.colors[0][1], c = curNow(p.dir), u = unit(p), price = fmt(cv(p.dir === 'mw' ? u.price : u.deal, c), c), was = p.deal && p.dir !== 'mw' ? fmt(cv(u.price, c), c) : '';
  try { await Promise.race([Promise.all(['800 90px "Bricolage Grotesque"', '600 40px Figtree'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 700))]); } catch (e) {}
  const g = x.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, mixHex(co, '#FFFFFF', .62)); g.addColorStop(.55, mixHex(co, '#FFFFFF', .2)); g.addColorStop(1, mixHex(co, '#06161A', .55)); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
  x.globalAlpha = .08; x.fillStyle = '#FFFFFF'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(980 - i * 40, 160 + i * 30, 300 - i * 30, 0, Math.PI * 2); x.fill(); } x.globalAlpha = 1;
  x.fillStyle = '#0E2A2D'; x.font = '800 64px "Bricolage Grotesque", sans-serif'; x.fillText('Nyasa202', 90, 150);
  const tag = `Shop ${HUBS[hubOf(p)].name}`; x.font = '700 34px Figtree, sans-serif'; const tw = x.measureText(tag).width + 56; rr(x, W - 90 - tw, 98, tw, 68, 34); x.fillStyle = 'rgba(14,42,45,.88)'; x.fill(); x.fillStyle = '#FFFFFF'; x.fillText(tag, W - 90 - tw + 28, 144);
  const PX = 90, PY = 220, PW = 900, PH = 1080;
  x.save(); x.shadowColor = 'rgba(0,0,0,.28)'; x.shadowBlur = 60; x.shadowOffsetY = 24; rr(x, PX, PY, PW, PH, 56); x.fillStyle = mixHex(co, '#FFFFFF', .8); x.fill(); x.restore();
  if (p.img && p.img[0] && !noPhoto) {
    try {
      const src = p.img[0], im = new Image(); im.crossOrigin = 'anonymous'; im.src = src.split('#')[0]; await im.decode();
      const dual = /#[12]$/.test(src), half = src.endsWith('#2') ? 1 : 0, sw = im.naturalWidth, sh0 = dual ? im.naturalHeight / 2 : im.naturalHeight;
      const s = Math.max(PW / sw, PH / sh0), vh = PH / s, vw = PW / s, sx = (sw - vw) / 2, sy = (dual ? half * sh0 : 0) + (sh0 - vh) * (dual ? 0 : .18);
      x.save(); rr(x, PX, PY, PW, PH, 56); x.clip(); x.drawImage(im, sx, sy, vw, vh, PX, PY, PW, PH); x.restore();
    } catch (e) {}
  }
  const sh = x.createLinearGradient(0, 1300, 0, Hh); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = sh; x.fillRect(0, 1300, W, Hh - 1300);
  x.fillStyle = 'rgba(255,255,255,.82)'; x.font = '700 36px Figtree, sans-serif'; x.fillText((p.brand || 'Nyasa202').toUpperCase(), 90, 1400);
  x.fillStyle = '#FFFFFF'; x.font = '800 66px "Bricolage Grotesque", sans-serif'; const nl = wrapText(x, p.name, 900).slice(0, 2); nl.forEach((l, i) => x.fillText(l, 90, 1476 + i * 74));
  const py = 1476 + (nl.length - 1) * 74 + 118; x.font = '800 104px "Bricolage Grotesque", sans-serif'; x.fillText(price, 90, py);
  if (was) { const pw = x.measureText(price).width; x.font = '600 44px Figtree, sans-serif'; x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText(was, 90 + pw + 28, py - 8); const ww = x.measureText(was).width; x.fillRect(90 + pw + 28, py - 22, ww, 4); }
  x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '600 36px Figtree, sans-serif';
  if (p.dir === 'tr') { const f = flight(hubOf(p)); x.fillText(`Arrives ${range(f.from, f.to)} · delivery included`, 90, py + 68); }
  x.font = '600 32px Figtree, sans-serif'; x.fillStyle = 'rgba(255,255,255,.75)'; x.fillText(`Search “${p.name.split(/[,(]/)[0].trim().slice(0, 34)}” on Nyasa202`, 90, Hh - 62);
  const done = b => {
    if (!b) { toast('Couldn’t make the image here', 'info'); return; }
    if (SC && SC.url) URL.revokeObjectURL(SC.url);
    SC = { p, blob: b, url: URL.createObjectURL(b), file: new File([b], `nyasa202-${p.id}.png`, { type: 'image/png' }), back: !!S.pm };
    const canFile = navigator.canShare && (() => { try { return navigator.canShare({ files: [SC.file] }); } catch (e) { return false; } })();
    const text = `${p.name}, ${price} on Nyasa202`;
    $('#sheet').innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co"><div><span class="eyebrow">Share to Status</span><h2 style="margin-top:8px">Ready for your Status</h2></div>
      <div class="sc-prev"><img src="${SC.url}" alt="Status image of ${esc(p.name)} with its price"></div>
      <div class="ap-share">${canFile ? `<button class="btn pri press" data-a="scshare">${I('share')}Share image</button>` : ''}${DLS ? `<button class="btn ${canFile ? 'sec' : 'pri'} press" data-a="scsave">${I('download')}Save image</button>` : ''}<a class="btn ap-wa press" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${I('wa')}Send text</a></div>
      ${!DLS && !canFile ? `<div class="note" style="justify-content:center">${I('info')}<span>Press and hold the picture, or right-click it, to save it.</span></div>` : ''}
      ${SC.back ? `<button class="btn sec sm" style="justify-self:start" data-a="scback">${I('left')}Back to the product</button>` : ''}</div>`;
    if (!$('#modal').classList.contains('open')) showModal('narrow');
    buzz('success');
  };
  try { cvs.toBlob(done, 'image/png'); } catch (e) { if (!noPhoto) statusCard(p, true); else toast('Couldn’t make the image here', 'info'); }
}

/* ---------- voice search ---------- */
const SRec = window.SpeechRecognition || window.webkitSpeechRecognition; let REC = null;
(() => {
  const sb = $('#searchbox'); if (!sb) return;
  sb.insertAdjacentHTML('beforeend', `<button class="kbd" data-a="cmdk" type="button" aria-label="Open quick jump">${kbdLabel}</button>`);
  if (SRec) { sb.insertAdjacentHTML('beforeend', `<button class="mic" id="micbtn" data-a="voice" type="button" aria-label="Search by voice">${I('mic')}</button>`); sb.classList.add('hasmic'); }
})();

/* ---------- quick jump: Ctrl or Cmd + K from anywhere ---------- */
let CK = null;
const ckEl = Object.assign(document.createElement('div'), { className: 'cmdk', id: 'cmdk' }); ckEl.setAttribute('role', 'dialog'); ckEl.setAttribute('aria-modal', 'true'); ckEl.setAttribute('aria-label', 'Quick jump'); document.body.appendChild(ckEl);
function ckItems(q) {
  const ql = q.trim().toLowerCase(), A = [], n = S.cart.tr.reduce((a, b) => a + b.qty, 0);
  const add = (grp, ic, label, sub, run, th) => A.push({ grp, ic, label, sub, run, th });
  add('Do', 'cards', 'Swipe to discover', 'Right to save, left to skip', () => deckOpen());
  add('Do', 'coins', 'Fill my bag for a budget', '', () => H.budget());
  add('Do', 'drop', 'Match a colour from a photo', '', () => H.colour());
  add('Do', 'gift', 'Ask family abroad to pay', n ? `${n} in your bag` : 'Add something first', () => H.askpay());
  add('Do', 'sparkle', 'Request anything', 'We find it for you', () => openRequest('one'));
  add('Go', 'bag', 'Open my bag', n ? `${n} items` : '', () => openCart());
  add('Go', 'heart', 'Saved items', S.wish.length ? `${S.wish.length}` : '', () => nav('saved'));
  add('Go', 'truck', 'Track my order', '', () => nav('account'));
  add('Go', 'hanger', 'Mirror fitting room', '', () => nav('mirror'));
  add('Go', 'bolt', 'Flash deals', '', () => nav('deals'));
  Object.entries(HUBS).forEach(([k, h]) => add('Countries', null, `Shop ${h.name}`, k === S.hub && S.dir === 'tr' ? 'You’re here' : h.city, () => setHub(k), flag(k)));
  hubCats().forEach(C => add('Departments', 'grid', C.name, '', () => nav('c-' + C.id)));
  let out = ql ? A.filter(a => ql.split(/\s+/).every(w => (a.label + ' ' + a.grp).toLowerCase().includes(w))) : A.filter(a => a.grp !== 'Departments');
  if (ql.length >= 2) { const c = curNow('tr'); byScore(P.filter(p => p.dir === 'tr' && !p.oos && !p.custom && regOK(p) && matches(p, ql))).slice(0, 6).forEach(p => out.push({ grp: 'Products', label: p.name, sub: fmt(cv(unit(p).deal, c), c), run: () => nav('p-' + p.id), th: photo(p, 0) })); }
  return out;
}
function ckRender() {
  const list = ckItems(CK.q); CK.list = list; CK.i = clamp(CK.i, 0, Math.max(0, list.length - 1)); let g = '';
  $('#cklist').innerHTML = list.length ? list.map((a, i) => `${a.grp !== g ? `<div class="ck-h">${(g = a.grp)}</div>` : ''}<button class="ck-it ${i === CK.i ? 'on' : ''}" data-ck="${i}" role="option" aria-selected="${i === CK.i}"><span class="ic">${a.th || I(a.ic)}</span><span>${esc(a.label)}</span>${a.sub ? `<small>${esc(a.sub)}</small>` : ''}</button>`).join('') : `<div class="ck-h">No matches. Press Enter to search the store.</div>`;
  const on = $('#cklist .ck-it.on'); if (on) on.scrollIntoView({ block: 'nearest' });
}
function ckOpen() {
  if (CK) return; CK = { q: '', i: 0, list: [] }; peekClose();
  ckEl.innerHTML = `<div class="ck-box"><div class="ck-in">${I('search')}<input id="ckq" placeholder="Jump to a feature, country, department or product" autocomplete="off" aria-label="Quick jump"><span class="kbd" style="position:static;transform:none">esc</span></div><div class="ck-list" id="cklist" role="listbox"></div><div class="ck-foot"><span>↑ ↓ to move</span><span>Enter to open</span><span>${kbdLabel} to close</span></div></div>`;
  ckEl.classList.add('open'); ckRender(); setTimeout(() => $('#ckq').focus(), 30);
}
function ckClose() { if (!CK) return; CK = null; ckEl.classList.remove('open'); }
function ckRun(i) { const a = CK && CK.list[i]; const q = CK ? CK.q : ''; ckClose(); if (a) { closeAll(true); a.run(); buzz('light'); } else if (q.trim()) doSearch(q); }
ckEl.addEventListener('click', e => { const b = e.target.closest('[data-ck]'); if (b) { ckRun(+b.dataset.ck); return; } if (!e.target.closest('.ck-box')) ckClose(); });
ckEl.addEventListener('input', e => { if (e.target.id === 'ckq' && CK) { CK.q = e.target.value; CK.i = 0; ckRender(); } });
ckEl.addEventListener('mousemove', e => { const b = e.target.closest('[data-ck]'); if (b && CK && +b.dataset.ck !== CK.i) { CK.i = +b.dataset.ck; $$('#cklist .ck-it').forEach((x, k) => x.classList.toggle('on', k === CK.i)); } });

/* ---------- cards tilt toward a mouse ---------- */
let tiltEl = null;
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || reduced()) return; const c = e.target.closest && e.target.closest('#main .card');
  if (c !== tiltEl) { if (tiltEl) { tiltEl.classList.remove('tilt'); } tiltEl = c; }
  if (!c) return; const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
  c.style.setProperty('--rx', ((.5 - py) * 6).toFixed(2) + 'deg'); c.style.setProperty('--ry', ((px - .5) * 8).toFixed(2) + 'deg');
  c.style.setProperty('--gx', (px * 100).toFixed(1) + '%'); c.style.setProperty('--gy', (py * 100).toFixed(1) + '%'); c.classList.add('tilt');
}, { passive: true });

/* ---------- home: new ways to shop ---------- */
function labsBand() {
  if (S.dir !== 'tr') return '';
  const L = byScore(live('tr').filter(p => p.img)), c = curNow('tr'), b = nicePrice(cv(100, c)), cols = [...new Set(L.slice(0, 30).map(p => p.colors[0][1]))].slice(0, 4);
  return `<section class="blk" id="labs">${head('New ways to shop', `Built for how people actually shop in ${REG[S.region].name}.`, `<span class="ck-tip">${I('cmd')}Press ${kbdLabel} to jump anywhere</span>`)}
  <div class="labs">
    <button class="lab press" data-a="deck"><span class="tag acc new">New</span><span class="vis v-deck">${L.slice(3, 6).map(p => `<span>${photo(p, 0)}</span>`).join('')}</span><span class="tx"><b class="h">Swipe to discover</b><span class="p">Right to save, left to skip, up to bag. It learns your taste as you go.</span><span class="go">Start swiping${I('right')}</span></span></button>
    <button class="lab press" data-a="budget" style="--lc:var(--gold)"><span class="tag acc new">New</span><span class="vis v-budget"><b>${fmt(b, c)}</b><span class="bb-meter"><i></i></span><span class="chips">${L.slice(6, 10).map((p, i) => `<span style="--i:${i}">${photo(p, 0)}</span>`).join('')}</span></span><span class="tx"><b class="h">Fill my bag for ${fmt(b, c)}</b><span class="p">Set a budget and who it’s for. We build the bag, you swap anything.</span><span class="go">Set my budget${I('right')}</span></span></button>
    <button class="lab press" data-a="colour" style="--lc:var(--home)"><span class="tag acc new">New</span><span class="vis v-colour"><span class="fab"></span>${cols.map((h, i) => `<span class="sw2" style="background:${h};--i:${i * 1.5}"></span>`).join('')}</span><span class="tx"><b class="h">Match my chitenje</b><span class="p">Snap a fabric or an outfit and find pieces in the same colours.</span><span class="go">Open the camera${I('right')}</span></span></button>
    <button class="lab press" data-a="askpay" style="--lc:var(--leaf)"><span class="tag acc new">New</span><span class="vis v-pay"><span class="bub b1">Can you help me with these?</span><span class="bub b2">Of course. Paying now</span><span class="bub b3">${I('check')}Paid</span></span><span class="tx"><b class="h">Ask family abroad to pay</b><span class="p">Send your bag as a WhatsApp link. They pay, you collect here.</span><span class="go">${S.cart.tr.length ? 'Send my bag' : 'Fill your bag first'}${I('right')}</span></span></button>
  </div></section>`;
}

/* ---------- actions ---------- */
Object.assign(H, {
  deck: () => { closeAll(true); deckOpen(); },
  deckl: () => { const a = S.arg; if (!a) return; deckOpen(byScore(applyFilters(baseList(a), curNow())).filter(p => p.dir === 'tr'), a.kind === 'cat' ? (a.sub ? subName(a.cat, a.sub) : catOf(a.cat).name) : 'These results'); },
  budget: () => { if (S.dir !== 'tr') setDir('tr'); const A = bbAnchors(); if (!BB || BB.cur !== bbCur()) BB = { budget: A.pre[2], aud: 'all', seed: 0, ex: [], items: [], cur: bbCur() }; bbBuild(); $('#cart').classList.remove('open'); bbRender(); showModal('mid'); },
  bbpre: el => { bbSet(+el.dataset.v); const r = $('#bbrange'); if (r) r.value = el.dataset.v; buzz('light'); },
  bbaud: el => { BB.aud = el.dataset.v; BB.ex = []; $$('[data-a=bbaud]').forEach(b => b.setAttribute('aria-pressed', b === el)); bbBuild(); bbList(); buzz('light'); },
  bbre: () => { BB.seed++; BB.ex = []; bbBuild(); bbList(); buzz('medium'); },
  bbrm: el => { const i = +el.dataset.i; BB.ex.push(BB.items[i]); BB.items.splice(i, 1); bbList(); buzz('light'); },
  bbshuf: el => {
    const i = +el.dataset.i, old = byId(BB.items[i]), used = BB.items.reduce((a, id) => a + bbPrice(byId(id)), 0), room = BB.budget - used + bbPrice(old);
    BB.ex.push(old.id); const pool = live('tr').filter(p => audOk(p, BB.aud) && !BB.items.includes(p.id) && !BB.ex.includes(p.id) && bbPrice(p) <= room), same = pool.filter(p => p.cat === old.cat), src = byScore(same.length ? same : pool).slice(0, 5);
    if (!src.length) { toast('Nothing else fits in the budget', 'info'); return; }
    BB.items[i] = src[Math.floor(Math.random() * src.length)].id; bbList(); buzz('light');
  },
  bbadd: el => {
    const ids = BB.items.slice(); if (!ids.length) return; const rows = $$('.bb-row');
    ids.forEach((id, k) => setTimeout(() => { const p = byId(id), line = { id, ci: 0, size: sizeDefault(p), qty: 1 }, ex = S.cart.tr.find(l => sameLine(l, line)); if (ex) ex.qty++; else S.cart.tr.push(line); track('add', p); fly(rows[k] && rows[k].querySelector('.th'), p, 0); buzz('light');
      if (k === ids.length - 1) { save(); renderHeader(); ['#cartbtn', '#tabbar [data-a=cart]'].forEach(s => { const b = $(s); if (b) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } }); toast(`Added ${ids.length} items to your bag`, 'bag', { label: 'View bag', a: 'cart' }); buzz('success'); } }, k * 110));
    el.disabled = true; el.innerHTML = I('check') + 'Added';
  },
  colour: () => { if (S.dir !== 'tr') setDir('tr'); CM = CM || { img: null, pal: [], pick: null, mode: 'same', scope: 'hub' }; $('#cart').classList.remove('open'); cmRender(); showModal('mid'); },
  cmpal: el => { CM.pick = CM.pal[+el.dataset.v]; const y = $('#sheet').scrollTop; cmRender(); $('#sheet').scrollTop = y; buzz('light'); },
  cmpre: el => { CM.pick = hex2rgb(el.dataset.v); CM.img = null; const y = $('#sheet').scrollTop; cmRender(); $('#sheet').scrollTop = y; buzz('light'); },
  cmmode: el => { CM.mode = el.dataset.v; const y = $('#sheet').scrollTop; cmRender(); $('#sheet').scrollTop = y; buzz('light'); },
  cmscope: () => { CM.scope = CM.scope === 'all' ? 'hub' : 'all'; const y = $('#sheet').scrollTop; cmRender(); $('#sheet').scrollTop = y; buzz('light'); },
  askpay: () => { if (S.dir !== 'tr') { setDir('tr'); } if (!S.cart.tr.length) { toast('Add something to your bag first, then send it', 'bag', { label: 'Fill my bag', a: 'budget' }); return; } AP = AP || { n: mem.get('apn', 'Chikondi'), to: '', m: '' }; if (!AP.m) AP.m = `Hi! Could you help me with these? They’ll be delivered to me in ${REG[S.region].city}. Thank you!`; $('#cart').classList.remove('open'); apRender(); showModal('narrow'); },
  apcopy: () => copyText(apLink(apCode())),
  apshare: () => { const link = apLink(apCode()); navigator.share({ title: 'Nyasa202', text: AP.m.trim(), url: link }).catch(() => {}); },
  appreview: () => { const code = apCode(); closeAll(true); nav('pay-' + code); },
  paycur: el => { PAYCUR = el.dataset.v; mem.set('paycur', PAYCUR); rerender(); buzz('light'); },
  paynow: el => { const code = el.dataset.v, o = payDecode(code); if (!o) return; const c = PAYCUR, tot = rnd(o.i.reduce((a, [id, ci, size, qty]) => { const p = byId(id); return p ? a + lineAmt(p, Math.max(1, qty || 1), c).amt : a; }, 0), c); PAY = { code, step: 0, amt: fmt(tot, c), n: o.n || 'They' }; payRender(); showModal('narrow'); },
  payconf: () => { if (!PAY) return; PAY.step = 1; payRender(); setTimeout(() => { if (!PAY) return; const m = mem.get('paid', {}) || {}; m[PAY.code] = Date.now(); mem.set('paid', m); PAY.step = 2; payRender(); confetti(); buzz('success'); rerender(); }, 1500); },
  statuscard: () => { const p = S.pm ? byId(S.pm.id) : null; if (p) statusCard(p); },
  scshare: () => { if (SC) navigator.share({ files: [SC.file], text: `${SC.p.name} on Nyasa202` }).catch(() => {}); },
  scsave: () => { if (!SC || !DLS) return; DLS.save({ filename: `nyasa202-${SC.p.id}.png`, data: SC.blob }).then(() => toast('Saved. Post it to your Status.', 'check'), e => { if (e && e.code === 'declined') return; toast(e && e.code === 'host_unavailable' ? 'Open this in a browser to save the image' : 'Couldn’t save it here. Press and hold the picture instead.', 'info'); }); },
  scback: () => { if (S.pm) { renderPM(); $('#sheet').scrollTop = 0; } },
  voice: () => {
    if (!SRec) return; if (REC) { REC.stop(); return; }
    let txt = ''; REC = new SRec(); REC.lang = 'en-GB'; REC.interimResults = true; REC.maxAlternatives = 1;
    REC.onresult = e => { txt = [...e.results].map(r => r[0].transcript).join(''); $('#q').value = txt; S.q = txt; renderSuggest(); };
    REC.onerror = e => { if (e.error !== 'aborted' && e.error !== 'no-speech') toast('The microphone isn’t available here', 'info'); };
    REC.onend = () => { const b = $('#micbtn'); if (b) b.classList.remove('on'); REC = null; if (txt.trim()) doSearch(txt); };
    try { REC.start(); $('#micbtn').classList.add('on'); buzz('light'); } catch (e) { REC = null; }
  },
  cmdk: () => ckOpen()
});

/* keyboard: overlays first */
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); e.stopPropagation(); CK ? ckClose() : ckOpen(); return; }
  if (CK) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); ckClose(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); CK.i = clamp(CK.i + (e.key === 'ArrowDown' ? 1 : -1), 0, CK.list.length - 1); ckRender(); return; }
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); ckRun(CK.i); return; }
    return;
  }
  if (PK && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); peekClose(); return; }
  if (DK && !$('#modal').classList.contains('open')) {
    const k = { ArrowRight: 'r', ArrowLeft: 'l', ArrowUp: 'u' }[e.key];
    if (k) { e.preventDefault(); e.stopPropagation(); dkGo(k); return; }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); deckClose(); return; }
    if (e.key === 'Backspace' || e.key.toLowerCase() === 'z') { e.preventDefault(); e.stopPropagation(); dkUndo(); return; }
  }
}, true);
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'bbrange' && BB) bbSet(+t.value);
  if (t.dataset && t.dataset.ap && AP) { AP[t.dataset.ap] = t.value; apRefresh(); }
});
document.addEventListener('change', e => { if (e.target.id === 'cmIn') { cmLoad(e.target.files[0]); e.target.value = ''; } });
document.addEventListener('dragover', e => { const d = e.target.closest && e.target.closest('#cmdrop'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', e => { const d = e.target.closest && e.target.closest('#cmdrop'); if (d) d.classList.remove('over'); });
document.addEventListener('drop', e => { const d = e.target.closest && e.target.closest('#cmdrop'); if (d) { e.preventDefault(); d.classList.remove('over'); cmLoad(e.dataTransfer.files[0]); } });
document.addEventListener('paste', e => { if (!CM || !$('#cmdrop, #cmstage')) return; const f = [...((e.clipboardData && e.clipboardData.files) || [])].find(x => /^image\//.test(x.type)); if (f) { e.preventDefault(); cmLoad(f); } });
setTimeout(() => { if (isPhone() && !mem.get('peekTip', 0) && S.view === 'home' && !PK && !DK && !CK && !$('#modal').classList.contains('open')) { mem.set('peekTip', 1); toast('Tip: press and hold any product for a quick look', 'eye'); } }, 6000);


/* ===================== 9. v11: arrival, choices across countries, need it by, data saver, Ask Nyasa ===================== */
IC.cal = 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5';
IC.image = 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15 9.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0';
IC.stop = 'M7 7h10v10H7z';
IC.sendup = 'M12 19V5M6 11l6-6 6 6';
IC.reset = 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4';
try { performance.setResourceTimingBufferSize(2000); } catch (e) {}
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = s => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(s || '')); if (!m) return null; const d = new Date(+m[1], +m[2] - 1, +m[3], 23, 59); return isNaN(d) ? null : d; };
const priceIn = (p, c = curNow('tr')) => cv(unit(p).deal, c);

/* ---------- arrival: the first open of a visit greets you from the country you shop ---------- */
const INTRO = document.getElementById('intro');
if (INTRO && /^#pay-/.test(location.hash)) INTRO.remove();
const introOn = () => !!(INTRO && document.contains(INTRO) && !INTRO.classList.contains('gone'));
if (introOn()) document.body.classList.add('introing');
let pendChoreo = null;
const _choreo = choreo;
choreo = function (root) { if (document.body.classList.contains('introing')) { pendChoreo = root; return; } _choreo(root); };
function introRun() {
  if (!introOn()) { document.body.classList.remove('introing'); return; }
  try { sessionStorage.setItem('ny202in', '1'); } catch (e) {}
  const tr = S.dir === 'tr', h = HUBS[S.hub] || HUBS.TR, f = flight(S.hub);
  const t = tz => { try { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }); } catch (e) { return ''; } };
  $('#inFrom').textContent = tr ? h.iata : IATA[S.region]; $('#inTo').textContent = tr ? IATA[S.region] : (IATA[S.dest] || 'LHR');
  const n = S.cart[S.dir].reduce((a, b) => a + b.qty, 0), hrs = (f.cutoff - new Date()) / 36e5, who = (S.me && S.me.name) ? esc(S.me.name.split(' ')[0]) : '';
  const g = tr ? `<b>${h.greet}${who ? ', ' + who : ''}</b> from ${h.city} · ${t(h.tz)} there, ${t(REG[S.region].tz)} in ${REG[S.region].city}` : `<b>${S.region === 'ZW' ? 'Mhoro' : 'Moni'}${who ? ', ' + who : ''}</b> · Taste of Home, from ${REG[S.region].name} to you`;
  const l2 = n ? `Your bag is still here: ${n} ${n === 1 ? 'item' : 'items'}` : tr && hrs > 0 && hrs < 48 ? `The ${wday(f.dep)} ${f.mode === 'truck' ? 'truck' : 'flight'} closes in ${Math.max(1, Math.round(hrs))} hours` : '';
  $('#inGreet').innerHTML = g + (l2 ? `<small>${l2}</small>` : '');
  let done = false;
  const end = () => {
    if (done) return; done = true;
    INTRO.classList.add('out'); document.body.classList.remove('introing'); document.body.classList.add('arrive');
    if (pendChoreo) { const r = pendChoreo; pendChoreo = null; _choreo(r); }
    setTimeout(() => { INTRO.classList.add('gone'); INTRO.remove(); }, 780);
    setTimeout(() => document.body.classList.remove('arrive'), 1700);
    setTimeout(askHint, 5200);
  };
  INTRO.addEventListener('click', end); addEventListener('keydown', end, { once: true });
  const wait = ms => new Promise(r => setTimeout(r, ms)), t0 = performance.now(), lo = Math.max(900, 2300 - t0), hi = Math.max(lo + 500, 3200 - t0);
  const hero = () => { const im = $('#hero .hp0'); return im && im.decode ? im.decode().catch(() => {}) : Promise.resolve(); };
  Promise.race([Promise.all([wait(lo), hero()]), wait(hi)]).then(end);
}

/* ---------- country chips: mixed results become a choice, not a surprise ---------- */
const _applyFilters = applyFilters;
applyFilters = function (list, c) { const F = S.filters || {}; if (F.hub) list = list.filter(p => p.dir !== 'tr' || hubOf(p) === F.hub); return _applyFilters(list, c); };
function hubChips(a) {
  if (S.dir !== 'tr' || !a || !['search', 'saved', 'seller'].includes(a.kind)) return '';
  const F = S.filters || {}, base = _applyFilters(baseList(a).filter(p => p.dir === 'tr'), curNow()), n = {};
  base.forEach(p => { const k = hubOf(p); n[k] = (n[k] || 0) + 1; });
  const ks = Object.keys(n).sort((x, y) => (y === S.hub) - (x === S.hub) || n[y] - n[x]); if (ks.length < 2) return '';
  return `<div class="subchips hubchips" role="group" aria-label="Countries"><button class="subchip" data-a="fhub" data-v="" aria-pressed="${!F.hub}"><span class="dot">${I('globe')}</span>Every country<small>${base.length}</small></button>${ks.map(k => `<button class="subchip" data-a="fhub" data-v="${k}" aria-pressed="${F.hub === k}"><span class="dot">${flag(k)}</span>${HUBS[k].name}<small>${n[k]}</small></button>`).join('')}</div>`;
}
const _listing = listing;
listing = function (a) {
  let h = _listing(a);
  const pre = hubChips(a) + nbBand(true);
  if (pre) h = h.replace('<div class="fbar" id="fbar">', pre + '<div class="fbar" id="fbar">');
  if (S.dir === 'tr') h = h.replace('<span class="sp"></span>', nbChip() + '<span class="sp"></span>');
  return h;
};
const _doSearch = doSearch;
doSearch = function (q) { if (S.filters) delete S.filters.hub; return _doSearch(q); };

/* ---------- price radar: the same kind of thing for less, from any country ---------- */
const TSTOP = new Set(['and', 'with', 'for', 'the', 'set', 'pack', 'womens', 'mens', 'piece', 'pcs', 'one', 'two', 'new']);
const stem = w => /sses$|shes$|ches$|xes$/.test(w) ? w.slice(0, -2) : /ies$/.test(w) ? w.slice(0, -3) + 'y' : /[^su]s$/.test(w) ? w.slice(0, -1) : w;
const toks = s => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w.length > 2 && !TSTOP.has(w)).map(stem);
function altFor(p, n = 3) {
  if (!p || p.dir !== 'tr' || p.custom) return [];
  const me = unit(p).deal, A = new Set([...toks(p.name), ...(p.tags || [])]), pc = p.colors && p.colors[0] ? oklab(hex2rgb(p.colors[0][1])) : null;
  return P.filter(x => x.dir === 'tr' && x.id !== p.id && !x.oos && !x.custom && regOK(x) && x.cat === p.cat && (!p.sub || x.sub === p.sub))
    .map(x => {
      const d = unit(x).deal, save = 1 - d / me; if (save < .08 || save > .7) return null;
      const B = new Set([...toks(x.name), ...(x.tags || [])]); let k = 0; A.forEach(w => { if (B.has(w)) k++; });
      const sim = k / Math.max(1, Math.min(A.size, B.size)), col = pc && x.colors && x.colors[0] && labD(pc, oklab(hex2rgb(x.colors[0][1]))) < .12 ? .25 : 0;
      return { p: x, save, s: sim + col + (x.pop || 0) / 500 + (x.img ? .1 : 0) };
    }).filter(Boolean).sort((a, b) => b.s - a.s || b.save - a.save).slice(0, n);
}
function nbNote(p) {
  const d = nbDate(); if (!d || !p || p.dir !== 'tr') return '';
  const k = hubOf(p), f = flight(k);
  if (f.to <= d) return `<div class="nbnote ok">${I('check')}<span>Ready to collect ${range(f.from, f.to)}, in time for <b>${wday(d)}</b>. Order by ${wday(orderBy(k, d))}.</span></div>`;
  const ok = HKEYS().filter(h => h !== k && nbOk(h));
  return `<div class="nbnote late">${I('cal')}<span>Arrives ${range(f.from, f.to)}, after your date (${wday(d)}).${ok.length ? ` Things from ${ok.map(h => HUBS[h].name).join(' and ')} arrive in time.` : ' Ask us about express.'}</span></div>`;
}
function pmExtras(p) {
  if (!p || p.dir !== 'tr' || p.custom) return '';
  const c = curNow('tr'), me = priceIn(p, c), alts = altFor(p, 3), cross = alts.some(o => hubOf(o.p) !== hubOf(p));
  const radar = alts.length ? `<div class="radar"><div class="rd-h">${I('sparkle')}<span><b>Similar for less</b> · ${cross ? 'from every country we ship from' : `also from ${HUBS[hubOf(p)].name}`}</span></div>${alts.map(o => { const x = o.p, k = hubOf(x), f = flight(k), v = priceIn(x, c); return `<button class="rd-it" data-a="open" data-id="${x.id}"><span class="th">${photo(x, 0)}</span><span class="t"><b>${esc(x.name)}</b><small>${flag(k)}${HUBS[k].name} · ${range(f.from, f.to)}</small></span><span class="r"><b class="num">${fmt(v, c)}</b><span class="save num">Save ${fmt(rnd(me - v, c), c)}</span></span></button>`; }).join('')}</div>` : '';
  const d = nbDate();
  return `<div class="pmx">${nbNote(p)}${radar}<div class="pmx-acts"><button class="chip" data-a="askabout" data-id="${p.id}"><span class="as-orb sm" aria-hidden="true"></span>Ask Nyasa about this</button>${d ? '' : `<button class="chip nb" data-a="nbopen">${I('cal')}Need it by a date?</button>`}</div></div>`;
}
function swapHint(p, it, i, c) {
  const o = altFor(p, 1)[0]; if (!o) return '';
  const sv = rnd(lineAmt(p, it.qty, c).amt - lineAmt(o.p, it.qty, c).amt, c); if (sv <= 0) return '';
  return `<div class="swap"><span>${I('sparkle')}Similar for <b class="num">${fmt(sv, c)} less</b></span><button class="linkbtn" data-a="open" data-id="${o.p.id}">Look</button><button class="linkbtn" data-a="swapline" data-i="${i}" data-id="${o.p.id}">Swap</button></div>`;
}
function bagByNote(items) {
  const d = nbDate(); if (!d || !items.length) return '';
  const hs = [...new Set(items.map(l => hubOf(byId(l.id))))], late = hs.filter(k => !nbOk(k));
  return late.length ? `<div class="nbnote late">${I('cal')}<span>Items from ${late.map(k => HUBS[k].name).join(' and ')} arrive after <b>${wday(d)}</b>.</span></div>` : `<div class="nbnote ok">${I('check')}<span>Everything arrives by <b>${wday(d)}</b>.</span></div>`;
}
let SWAPU = null;

/* ---------- need it by: one date, and every country tells you if it makes it ---------- */
let NB = fromIso(mem.get('needby', null));
function nbDate() { if (!NB) return null; if (NB < new Date()) { NB = null; mem.set('needby', null); return null; } return NB; }
const nbOk = (hub, d = nbDate()) => !d || flight(hub).to <= d;
const _etaLine = etaLine;
etaLine = function (p) { const s = _etaLine(p); if (!p || p.dir !== 'tr' || !nbDate()) return s; return s + (nbOk(hubOf(p)) ? '<span class="nb-ok">In time</span>' : '<span class="nb-late">Too late</span>'); };
const _card = card;
card = function (p, mode) { const h = _card(p, mode); return p && p.dir === 'tr' && nbDate() && !nbOk(hubOf(p)) ? h.replace('<article class="card"', '<article class="card late"') : h; };
const _hubIntro = hubIntro;
hubIntro = function () { return _hubIntro().replace('<div class="seasons">', nbBand(false) + '<div class="seasons">'); };
function nbChip() {
  if (S.dir !== 'tr') return ''; const d = nbDate();
  return `<button class="chip nb" data-a="nbopen" aria-pressed="${!!d}" aria-haspopup="dialog">${I('cal')}${d ? 'By ' + wday(d) : 'Need it by a date?'}</button>`;
}
function nbBand(inList) {
  const d = nbDate(); if (!d || S.dir !== 'tr') return '';
  const k = S.hub, here = nbOk(k), f = flight(k), ok = HKEYS().filter(h => h !== k && nbOk(h));
  if (inList && S.view === 'search') {
    const late = HKEYS().filter(h => !nbOk(h));
    return `<div class="nbband ${late.length ? 'late' : ''}"><span class="nb-ic">${I(late.length ? 'cal' : 'check')}</span><div class="tx"><b>Need it by ${wday(d)}</b>${late.length ? `Items from ${late.map(h => HUBS[h].name).join(' and ')} arrive after that, so they’re greyed out.` : 'Everything here arrives in time.'}</div><div class="acts3"><button class="btn sec sm" data-a="nbopen">Change date</button><button class="btn sec sm" data-a="nbset" data-v="">Clear</button></div></div>`;
  }
  const title = here ? `Everything in Shop ${HUBS[k].name} arrives by ${wday(d)}` : `Shop ${HUBS[k].name} may not make ${wday(d)}`;
  const line = here ? `Ready to collect ${range(f.from, f.to)}. Order by ${wday(orderBy(k, d))} at the latest.` : ok.length ? `The next run lands ${range(f.from, f.to)}. ${ok.map(h => HUBS[h].name).join(' and ')} ${ok.length > 1 ? 'arrive' : 'arrives'} in time.` : 'Nothing makes it on the standard run. Ask us about express.';
  const go = here ? '' : ok.map(h => `<button class="btn pri sm" data-a="sethub" data-v="${h}">${flag(h)}Shop ${HUBS[h].name}</button>`).join('');
  return `<div class="nbband ${here ? '' : 'late'}"><span class="nb-ic">${I(here ? 'check' : 'cal')}</span><div class="tx"><b>${title}</b>${line}</div><div class="acts3">${go}<button class="btn sec sm" data-a="nbopen">Change</button><button class="btn sec sm" data-a="nbset" data-v="">Clear</button></div></div>`;
}
let nbY = 0;
const nbClose = () => { const e = $('#nbpop'); if (e) e.remove(); };
function nbOpen(anchor) {
  if ($('#nbpop')) { nbClose(); return; }
  closePop();
  const now = new Date(), d = nbDate(), seen = new Set();
  const picks = Object.values(SEASONS).flat().filter(e => e.date).map(e => ({ n: e.name, d: new Date(e.date[0], e.date[1] - 1, e.date[2]) })).filter(e => e.d > now).sort((a, b) => a.d - b.d).filter(e => !seen.has(e.n) && seen.add(e.n)).slice(0, 5);
  const el = document.createElement('div'); el.className = 'pop nbpop'; el.id = 'nbpop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Need it by a date');
  el.innerHTML = `<div><h4>When do you need it?</h4><p class="meta" style="margin:4px 0 0">We’ll show what arrives in time, from every country.</p></div>
    <div class="sg-chips">${picks.map(e => `<button class="chip" data-a="nbset" data-v="${iso(e.d)}">${esc(e.n)} · ${dfmt(e.d)}</button>`).join('')}</div>
    <div class="fld"><label for="nbdate">Or pick a date</label><input type="date" id="nbdate" min="${iso(now)}" max="${iso(new Date(now.getTime() + 365 * 864e5))}" value="${d ? iso(d) : ''}"></div>
    <div style="display:flex;gap:8px">${d ? '<button class="btn sec sm" data-a="nbset" data-v="">Clear date</button>' : ''}<button class="btn sec sm" data-a="nbclose" style="margin-left:auto">Done</button></div>`;
  $('#popwrap').appendChild(el);
  const b = (anchor && anchor.getBoundingClientRect) ? anchor.getBoundingClientRect() : { left: innerWidth / 2, right: innerWidth / 2, bottom: 120, top: 120 }, h = el.offsetHeight, w = el.offsetWidth;
  const below = b.bottom + 8 + h < innerHeight - 12, top = below ? b.bottom + 8 : Math.max(12, b.top - 8 - h);
  if (isPhone()) { el.style.left = '16px'; el.style.right = '16px'; el.style.width = 'auto'; } else el.style.left = clamp(b.left, 16, innerWidth - w - 16) + 'px';
  el.style.top = clamp(top, 12, Math.max(12, innerHeight - h - 12)) + 'px';
  nbY = scrollY;
  el.querySelector('#nbdate').addEventListener('change', e => { const v = fromIso(e.target.value); if (v) nbSet(v); });
  buzz('light');
}
function nbSet(d) {
  NB = d; mem.set('needby', d ? iso(d) : null); nbClose();
  if (S.view !== 'pay') rerender();
  if (S.pm && $('#modal').classList.contains('open')) { const y = $('#sheet').scrollTop; renderPM(); $('#sheet').scrollTop = y; }
  if ($('#cart').classList.contains('open')) renderCart();
  toast(d ? `Showing what arrives by ${wday(d)}` : 'Date cleared', d ? 'cal' : 'check'); buzz('light');
}
document.addEventListener('pointerdown', e => { if ($('#nbpop') && !e.target.closest('#nbpop') && !e.target.closest('[data-a=nbopen]')) nbClose(); }, true);
addEventListener('scroll', () => { if ($('#nbpop') && Math.abs(scrollY - nbY) > 60) nbClose(); }, { passive: true });
$('#sheet').addEventListener('scroll', () => { if ($('#nbpop')) nbClose(); }, { passive: true });

/* ---------- data saver: Malawi data is dear, so the shop can sip instead of gulp ---------- */
let SAVER = mem.get('saver', null);
if (SAVER === null) { const cn = navigator.connection; SAVER = !!(cn && (cn.saveData || /(^|-)2g$/.test(cn.effectiveType || ''))); }
const _render11 = render;
render = function (quiet) { _render11(quiet); if (SAVER) $$('#hero .hp[data-src]').forEach(im => { im.removeAttribute('data-src'); im.removeAttribute('data-srcset'); }); };
const _preloadHubs = preloadHubs;
preloadHubs = function () { if (SAVER) return; _preloadHubs(); };
function dataUsed() { try { return performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource')).reduce((a, e) => a + (e.transferSize || 0), 0); } catch (e) { return 0; } }
const mb = b => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
function dsRow() {
  const u = dataUsed();
  return `<div class="dsrow"><span><b>Data saver</b><small>${SAVER ? 'Only loads what you open. Uses less of your bundle.' : 'Turn on to stop loading other countries in the background.'}${u > 51200 ? ` This visit: about ${mb(u)}.` : ''}</small></span><button class="switch" role="switch" data-a="saver" aria-checked="${SAVER}" aria-label="Data saver"></button></div>`;
}
const _regionPop = regionPop;
regionPop = function () {
  _regionPop(); const el = $('#regpop'); if (!el || S.dir !== 'tr') return;
  const done = el.querySelector('[data-a=closepop]'); if (done) done.insertAdjacentHTML('beforebegin', dsRow());
  if (isPhone()) el.style.top = Math.max(12, Math.min(parseFloat(el.style.top) || 0, innerHeight - el.offsetHeight - 16)) + 'px';
};

/* ---------- Ask Nyasa: a helper that knows the shop, in English or Chichewa ---------- */
const AS = { open: false, msgs: [], busy: false, ctl: null, ctx: null, denied: false };
let ASK = null, ASKL = null, ASK_ON = mem.get('askClaude', true);
const askFab = document.createElement('button');
askFab.className = 'askfab'; askFab.id = 'askfab'; askFab.dataset.a = 'ask'; askFab.setAttribute('aria-label', 'Ask Nyasa, your shopping helper');
askFab.innerHTML = '<span class="as-orb" aria-hidden="true"></span><span>Ask Nyasa</span><span class="as-tipb" aria-hidden="true">Looking for something? Ask me</span>';
const askBd = document.createElement('div'); askBd.className = 'ask-bd'; askBd.setAttribute('aria-hidden', 'true');
const askEl = document.createElement('div'); askEl.className = 'ask'; askEl.id = 'ask'; askEl.setAttribute('role', 'dialog'); askEl.setAttribute('aria-label', 'Ask Nyasa'); askEl.setAttribute('aria-hidden', 'true');
askEl.innerHTML = `<div class="as-h" id="ash"><span class="as-orb" id="asorb" aria-hidden="true"></span><div style="min-width:0"><b>Ask Nyasa</b><small id="asmode"></small></div><button class="ib sm" data-a="askreset" aria-label="Start a new chat" title="New chat">${I('reset')}</button><button class="ib sm" data-a="askclose" aria-label="Close">${I('x')}</button></div>
  <div class="as-body" id="asbody" aria-live="polite"></div>
  <div class="as-note" id="asnote"></div>
  <form class="as-in" id="asform" autocomplete="off"><button type="button" class="ib" data-a="askphoto" aria-label="Find from a photo" title="Find from a photo">${I('camera')}</button>${SRec ? `<button type="button" class="ib as-mic" id="asmic" data-a="askmic" aria-label="Speak" title="Speak">${I('mic')}</button>` : ''}<textarea id="asq" rows="1" placeholder="Ask anything" aria-label="Your message"></textarea><button type="submit" class="ib send" id="assend" aria-label="Send">${I('sendup')}</button></form>
  <input type="file" id="asfile" accept="image/*" hidden>`;
document.body.append(askBd, askEl, askFab);
(async () => {
  try {
    if (!window.claude || !claude.use) return;
    const s = await claude.use('sample'); if (!s) return;
    const l = await s.limits().catch(() => null); if (!l || !l.tools) return;
    ASK = s; ASKL = l; if (AS.open) askHead();
  } catch (e) {}
})();
const askClaude = () => !!(ASK && ASK_ON && !AS.denied);
function askHead() {
  $('#asmode').innerHTML = ASK && !AS.denied ? `Your shopping helper · <button class="as-mode" data-a="askmode" aria-pressed="${ASK_ON}" title="${ASK_ON ? 'Smarter answers from Claude, on your own Claude account' : 'Using the built-in helper'}">Claude ${ASK_ON ? 'on' : 'off'}</button>` : 'Your shopping helper';
  const c = curNow('tr');
  $('#asnote').textContent = askClaude() ? `Answers by Claude use your Claude account. Prices are in ${CUR[c].name.toLowerCase()}, ${isZW() ? 'duty included' : 'delivery to pickup included'}.` : `Prices are in ${CUR[c].name.toLowerCase()}, ${isZW() ? 'duty included' : 'delivery to pickup included'}.`;
}
function askHint() {
  if (AS.open || mem.get('askTip', 0) >= 2 || S.view === 'pay') return;
  mem.set('askTip', mem.get('askTip', 0) + 1); askFab.classList.add('tip'); setTimeout(() => askFab.classList.remove('tip'), 5200);
}
function askOpen(ctxId) {
  askFab.classList.remove('tip');
  if (!AS.open) { AS.open = true; askEl.classList.add('open'); askEl.setAttribute('aria-hidden', 'false'); askBd.classList.add('on'); document.body.classList.add('askopen'); buzz('light'); }
  if (ctxId && byId(ctxId)) {
    const p = byId(ctxId), c = curNow('tr'); AS.ctx = p.id;
    AS.msgs.push({ role: 'assistant', intro: 1, text: `Let’s talk about **${p.name}**, ${fmt(priceIn(p, c), c)}. Ask me about sizes, delivery, cheaper options or what goes with it.`, ids: [p.id], acts: [] });
  }
  askHead(); askRender();
  if (!isPhone()) setTimeout(() => { const q = $('#asq'); if (q) q.focus({ preventScroll: true }); }, 260);
}
function askClose() {
  if (!AS.open) return; AS.open = false; askEl.classList.remove('open'); askEl.setAttribute('aria-hidden', 'true'); askBd.classList.remove('on'); document.body.classList.remove('askopen');
  if (REC2) { try { REC2.stop(); } catch (e) {} }
}
function askSugs() {
  const c = curNow('tr'), p = AS.ctx ? byId(AS.ctx) : null, n = S.cart.tr.length, b = nicePrice(cv(60, c)), b2 = nicePrice(cv(15, c));
  if (p) return ['Is there a cheaper one?', p.sizes ? 'What size should I get?' : 'What goes with it?', 'Will it arrive by Christmas?', 'How do I pay?'];
  const out = [`Wedding outfit under ${fmt(b, c)}`, `A gift for my mum, about ${fmt(b2, c)}`, 'What arrives before Christmas?', S.region === 'ZW' ? 'Ndinoda shangu dzechikoro' : 'Ndikufuna nsapato za kusukulu'];
  if (n) out.splice(1, 0, `Get my bag under ${fmt(nicePrice(cartTotals('tr', c).total * .8), c)}`, 'When will my bag arrive?');
  return out.slice(0, 5);
}
const askMd = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split(/\n{2,}/).map(par => {
  const ls = par.split('\n'); if (ls.every(l => /^\s*[-•*]\s+/.test(l))) return `<ul>${ls.map(l => `<li>${l.replace(/^\s*[-•*]\s+/, '')}</li>`).join('')}</ul>`;
  return `<p>${ls.join('<br>')}</p>`;
}).join('');
function asCard(id, k) {
  const p = byId(id); if (!p || p.dir !== 'tr') return '';
  const c = curNow('tr'), f = flight(hubOf(p)), late = nbDate() && !nbOk(hubOf(p));
  return `<div class="as-pc" style="--i:${k}" data-a="open" data-id="${p.id}" role="button" tabindex="0" aria-label="${esc(p.name)}"><span class="phw">${photo(p, 0)}</span><span class="in2"><b>${esc(p.name)}</b><span class="num">${fmt(priceIn(p, c), c)}</span><small>${flag(hubOf(p))}${late ? 'Too late' : range(f.from, f.to)}</small></span><button class="add" data-a="quick" data-id="${p.id}" aria-label="Add ${esc(p.name)} to bag">${I('plus')}</button></div>`;
}
function asMsg(m, i) {
  if (m.role === 'user') return `<div class="as-m u" id="asm${i}">${m.img ? `<img src="${m.img}" alt="Your photo">` : ''}${esc(m.text)}</div>`;
  const steps = m.steps && m.steps.length && !m.done ? `<div class="as-step">${I('search')}<span>${esc(m.steps[m.steps.length - 1])}</span></div>` : '';
  const txt = m.text ? `<div class="as-t">${askMd(m.text)}</div>` : !m.done ? `<div class="as-t"><span class="dots3" aria-label="Thinking"><i></i><i></i><i></i></span></div>` : '';
  const ids = [...new Set(m.ids || [])].filter(id => { const p = byId(id); return p && p.dir === 'tr'; }).slice(0, 8);
  return `<div class="as-m a" id="asm${i}">${txt}${steps}${ids.length ? `<div class="as-cards">${ids.map((id, k) => asCard(id, k)).join('')}</div>` : ''}${m.acts && m.acts.length ? `<div class="as-acts">${m.acts.map((a, k) => `<button class="chip" data-a="askact" data-m="${i}" data-k="${k}">${a.ic ? I(a.ic) : ''}${esc(a.label)}</button>`).join('')}</div>` : ''}</div>`;
}
function askRender() {
  const b = $('#asbody'); if (!b) return;
  const who = S.me && S.me.name ? ', ' + esc(S.me.name.split(' ')[0]) : '';
  const hello = AS.msgs.length ? '' : `<div class="as-m a"><div class="as-t"><p><b>${REG[S.region].hello}${who}!</b> I’m Nyasa. Tell me what you need, who it’s for, your budget or the day you need it by. I’ll look across ${hubList()}.</p><p>You can write in ${REG[S.region].langs}, or send me a photo.</p></div></div>`;
  b.innerHTML = hello + AS.msgs.map(asMsg).join('') + (AS.busy ? '' : `<div class="as-sug">${askSugs().map(s => `<button class="chip" data-a="asksug" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>`);
  const send = $('#assend'); if (send) { send.innerHTML = I(AS.busy ? 'stop' : 'sendup'); send.setAttribute('aria-label', AS.busy ? 'Stop' : 'Send'); }
  ['#asorb', '#askfab .as-orb'].forEach(s => { const o = $(s); if (o) o.classList.toggle('think', AS.busy); });
  b.scrollTop = b.scrollHeight;
}
function askPaint(m) {
  const i = AS.msgs.indexOf(m), el = $('#asm' + i); if (!el) { askRender(); return; }
  const b = $('#asbody'), near = b.scrollHeight - b.scrollTop - b.clientHeight < 80;
  el.outerHTML = asMsg(m, i); if (near) b.scrollTop = b.scrollHeight;
}

/* the shop's own search: forgiving, synonym-aware, works with no network beyond the page */
const ASTOP = new Set(("i im i'm me my we our us need needs want wants wanted looking look find show get buy got please pls plz can could would should will you u do does have has any some something thing things a an the to of in on at with and or but is are be it its it's this that these those what which who where when how much many very really nice good best great latest like love lovely beautiful cute under below less than more around about up max budget k mk mwk kwacha price cost cheap cheaper cheapest affordable gift gifts present presents her him she he them mum mom mother mama dad father papa wife husband sister brother son daughter girlfriend boyfriend friend kids kid child children baby boy girl woman women man men lady ladies guy guys by before until till for from size sizes turkey turkish india indian south africa african sa arrive arrives arriving deliver delivery idea ideas option options recommend suggest help ndikufuna ndipezereni chonde za wa ya la cha kwa ku kusukulu sukulu mphatso mayi bambo amayi abambo ana mwana dollars dollar usd day days week weeks month christmas xmas eid diwali easter valentine valentines mothers mother's holi pongal rakhi also just only maybe year old there here other another else version alternative alternatives similar same kind type anything still yet now today soon fast quick quickly again instead too enough well bit little lot lots").split(' '));
const SYN = {
  outfit: ['dress', 'suit', 'kurta', 'saree', 'lehenga', 'abaya', 'jumpsuit', 'sherwani'], clothe: ['dress', 'shirt', 'top', 'trouser', 'suit', 'kurta'], clothing: ['dress', 'shirt', 'top', 'trouser', 'suit'],
  shoe: ['shoe', 'sneaker', 'heel', 'loafer', 'sandal', 'boot', 'flat', 'slipper', 'jutti', 'mojari'], footwear: ['shoe', 'sneaker', 'heel', 'sandal', 'boot'], trainer: ['sneaker', 'trainer'], sneaker: ['sneaker', 'trainer'],
  pant: ['trouser', 'pant', 'jean', 'chino'], trouser: ['trouser', 'pant', 'chino'], jean: ['jean', 'denim'], top: ['top', 'shirt', 'blouse', 'tee'], tshirt: ['t-shirt', 'tee'], shirt: ['shirt', 'blouse'],
  jewellery: ['jewel', 'necklace', 'earring', 'bangle', 'bracelet', 'ring'], jewelry: ['jewel', 'necklace', 'earring', 'bangle', 'bracelet'], perfume: ['perfume', 'fragrance', 'parfum', 'scent'], scent: ['perfume', 'fragrance'],
  phone: ['phone', 'charger', 'earbud', 'power bank'], light: ['light', 'lamp', 'solar', 'torch', 'bulb'], lamp: ['lamp', 'light', 'diya'], pot: ['pot', 'pan', 'cooker', 'cookware'], kitchen: ['kitchen', 'pot', 'pan', 'cooker', 'cookware'],
  bedding: ['bed', 'sheet', 'duvet', 'pillow'], makeup: ['makeup', 'lipstick', 'foundation', 'cosmetic', 'beauty'], hair: ['hair', 'wig', 'braid', 'weave'], wig: ['wig', 'hair'], bag: ['bag', 'handbag', 'backpack', 'tote', 'clutch'], handbag: ['handbag', 'tote', 'clutch'],
  suit: ['suit', 'blazer'], uniform: ['uniform', 'school'], dress: ['dress', 'gown', 'abaya'], gown: ['gown', 'dress'], church: ['church'], office: ['office', 'work'], work: ['office', 'work'], party: ['party', 'festive', 'wedding'], traditional: ['kurta', 'saree', 'lehenga', 'festive'], modest: ['abaya', 'modest', 'hijab'], watch: ['watch'], solar: ['solar']
};
let HAY = null;
function hay(p) {
  HAY = HAY || new Map(); let h = HAY.get(p.id); if (h) return h;
  const C = catOf(p.cat);
  const nz = v => ' ' + String(v || '').toLowerCase().replace(/[’']s\b/g, '').replace(/[^a-z0-9]+/g, ' ') + ' ';
  h = { name: nz(p.name), sub: nz(subName(p.cat, p.sub) + ' ' + (p.sub || '')), cat: nz((C ? C.name : '') + ' ' + p.cat), tags: nz((p.tags || []).join(' ')), brand: nz(p.brand), col: nz(p.colors.map(x => x[0]).join(' ')), desc: nz(p.desc) };
  HAY.set(p.id, h); return h;
}
const HW = [['name', 3], ['sub', 3], ['tags', 2], ['cat', 2], ['brand', 2], ['col', 1.6], ['desc', .7]];
function askWords(t) {
  const out = [];
  t.toLowerCase().replace(/[’']s\b/g, '').replace(/[^a-z0-9\- ]+/g, ' ').split(/\s+/).filter(Boolean).forEach(w0 => {
    if (CHI[w0]) { out.push(CHI[w0]); return; }
    if (ASTOP.has(w0) || w0.length < 3 || /^\d/.test(w0)) return;
    const w = stem(w0); if (ASTOP.has(w)) return;
    out.push([w, ...(SYN[w] || SYN[w0] || [])]);
  });
  return out;
}
function askScore(p, words) {
  if (!words.length) return 1; const h = hay(p); let s = 0, strong = 0;
  for (const alts of words) {
    let best = 0;
    alts.forEach((w, j) => { const ww = ' ' + w.replace(/[^a-z0-9]+/g, ' ').trim(); for (const [f, wt] of HW) { if (h[f].includes(ww)) { const v = wt * (j ? .85 : 1); if (v > best) best = v; break; } } });
    if (best >= 2) strong++; s += best;
  }
  return strong ? s + strong : 0;
}
function askFind(o) {
  const c = curNow('tr'), words = o.words || [];
  const pool = P.filter(p => p.dir === 'tr' && !p.oos && !p.custom && regOK(p)).map(p => ({ p, s: askScore(p, words) + (o.gift && (p.tags || []).includes('gift') ? 2 : 0) })).filter(x => x.s > 0);
  const test = {
    hub: x => hubOf(x.p) === o.hub, aud: x => audOk(x.p, o.aud) && !(o.aud === 'her' && /\b(men|man|boys?|him)\b/.test(hay(x.p).name)) && !(o.aud === 'him' && /\b(women|woman|ladies|girls?|her)\b/.test(hay(x.p).name)), size: x => x.p.sizes && x.p.sizes.some(z => String(z).toLowerCase() === String(o.size).toLowerCase()),
    by: x => flight(hubOf(x.p)).to <= o.by, budget: x => priceIn(x.p, c) <= o.budget, min: x => priceIn(x.p, c) >= o.min
  };
  let use = ['hub', 'aud', 'size', 'by', 'budget', 'min'].filter(k => o[k]); const dropped = [];
  const run = () => pool.filter(x => use.every(k => test[k](x)));
  let R = run();
  for (const k of ['size', 'min', 'aud', 'hub', 'by', 'budget']) { if (R.length) break; if (use.includes(k)) { use = use.filter(x => x !== k); dropped.push(k); R = run(); } }
  const pers = x => S.p13nOn ? score(x.p) * .02 : 0;
  R.sort(o.cheap ? (a, b) => priceIn(a.p, c) - priceIn(b.p, c) || b.s - a.s : (a, b) => (b.s + (b.p.pop || 0) / 60 + pers(b) + (b.p.img ? .3 : 0)) - (a.s + (a.p.pop || 0) / 60 + pers(a) + (a.p.img ? .3 : 0)));
  if (!words.length && !o.cheap) { const per = {}; R = R.filter(x => { const k = x.p.cat + x.p.sub; per[k] = (per[k] || 0) + 1; return per[k] <= 2; }); }
  return { items: R.map(x => x.p), top: R.length ? Math.max(...R.slice(0, 6).map(x => x.s)) : 0, strong: R.filter(x => x.s >= .6 * (R[0] ? Math.max(...R.slice(0, 6).map(y => y.s)) : 0)).map(x => x.p), dropped, words };
}

/* reading what people mean: budgets, dates, who it's for, countries, sizes */
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function askParse(q) {
  const c = curNow('tr'); let t = ' ' + q.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ') + ' ';
  const o = { q, t };
  /* dates */
  const now = new Date(), nextOf = (m, d) => { let x = new Date(now.getFullYear(), m, d, 23, 59); if (x < now) x = new Date(now.getFullYear() + 1, m, d, 23, 59); return x; };
  let m = t.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:of\\s+)?(${MON.join('|')})[a-z]*\\b`)) || null, dm = null;
  if (m) { o.by = nextOf(MON.indexOf(m[2]), +m[1]); dm = m[0]; }
  else if ((m = t.match(new RegExp(`\\b(${MON.join('|')})[a-z]*\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b`)))) { o.by = nextOf(MON.indexOf(m[1]), +m[2]); dm = m[0]; }
  else if ((m = t.match(/\b(?:in|within)\s+(\d{1,2}|a|one|two|three)\s+(day|week|month)s?\b/))) { const n = { a: 1, one: 1, two: 2, three: 3 }[m[1]] || +m[1], d = new Date(now); d.setDate(d.getDate() + n * ({ day: 1, week: 7, month: 30 }[m[2]])); d.setHours(23, 59); o.by = d; dm = m[0]; }
  else if (/\bnext week\b/.test(t)) { const d = new Date(now); d.setDate(d.getDate() + 7); d.setHours(23, 59); o.by = d; dm = 'next week'; }
  else if (/\bnext month\b/.test(t)) { const d = new Date(now); d.setDate(d.getDate() + 30); d.setHours(23, 59); o.by = d; dm = 'next month'; }
  else {
    const EV = [[/christmas|xmas|khrisimasi/, 'Christmas'], [/new year/, null, [0, 1]], [/\beid\b/, 'Eid al-Fitr'], [/diwali/, 'Diwali'], [/valentine/, 'Valentine’s Day'], [/easter/, 'Easter'], [/mother'?s day/, 'Mother’s Day'], [/back to school|school opens|school starts|term starts/, 'Back to school'], [/\bholi\b/, 'Holi'], [/pongal|sankranti/, 'Pongal and Sankranti'], [/rakhi|raksha/, 'Raksha Bandhan']];
    for (const [re, name, md] of EV) {
      if (!re.test(t)) continue;
      if (md) { o.by = nextOf(md[0], md[1]); o.event = 'New Year'; break; }
      const e = Object.values(SEASONS).flat().find(x => x.name === name && x.date && new Date(x.date[0], x.date[1] - 1, x.date[2]) > now);
      if (e) { o.by = new Date(e.date[0], e.date[1] - 1, e.date[2], 23, 59); o.event = name; } break;
    }
  }
  if (dm) t = t.replace(dm, ' ');
  /* money */
  const toCur = (v, code) => code && code !== c && CUR[code] ? cv(v / CUR[code].rate(), c) : v;
  const num = (s, k) => { let v = parseFloat(String(s).replace(/[, ]/g, '')); if (!isFinite(v)) return null; if (k) v *= 1000; return v; };
  const codeOf = s => /\$|usd|dollar/.test(s) ? 'USD' : /£|gbp|pound/.test(s) ? 'GBP' : /€|eur/.test(s) ? 'EUR' : /\br\b|zar|rand/.test(s) ? 'ZAR' : /₺|lira|try/.test(s) ? 'TRY' : /₹|rupee|inr/.test(s) ? 'INR' : null;
  let b = t.match(/(?:under|below|less than|max(?:imum)?|up to|within|budget(?: of| is)?|no more than|not more than|around|about|roughly|for|at|osapitirira|pansi pa|ndalama)\s*(\$|£|€|₺|₹|usd|mwk|mk|k|r)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k\b|thousand|grand)?\s*(dollars?|usd|pounds?|rand|kwacha)?/);
  if (!b) b = t.match(/()\b(?:mk|k|mwk)\s?(\d[\d,]*(?:\.\d+)?)()()/) || t.match(/()(\d[\d,]*(?:\.\d+)?)\s?(k)\b()/);
  if (b && !(+String(b[2]).replace(/,/g, '') < 5 && !b[3] && !b[1])) {
    const code = codeOf((b[1] || '') + ' ' + (b[4] || '')); let v = num(b[2], b[3]);
    if (v) { const around = /around|about|roughly/.test(b[0]); v = toCur(v, code); if (around) { o.budget = v * 1.2; o.min = v * .6; } else o.budget = v; o.money = v; t = t.replace(b[0], ' '); }
  }
  /* who */
  if (/\b(her|she|mum|mom|mother|mama|amayi|mayi|wife|sister|girlfriend|daughter's teacher|aunt|auntie|grandma|gogo|woman|women|lady|ladies|female|bride|bridesmaid)\b/.test(t)) o.aud = 'her';
  else if (/\b(him|he|dad|father|papa|bambo|abambo|husband|brother|boyfriend|uncle|grandpa|man|men|male|groom|guy)\b/.test(t)) o.aud = 'him';
  if (/\b(school|sukulu|kusukulu|uniform|stationery)\b/.test(t)) o.aud = o.aud || 'school';
  if (/\b(kid|kids|child|children|baby|toddler|son|daughter|boy|girl|ana|mwana)\b/.test(t) && !o.aud) o.aud = 'kids';
  o.gift = /\b(gift|present|birthday|anniversary|mphatso|surprise)\b/.test(t);
  if (/\b(turk|turkey|turkish|istanbul)/.test(t)) o.hub = 'TR'; else if (/south africa|\bsa\b|joburg|johannesburg|mzansi|cape town|durban/.test(t)) o.hub = 'ZA'; else if (/\b(india|indian|mumbai|delhi|desi)\b/.test(t)) o.hub = 'IN';
  if ((m = t.match(/\bsize\s*([a-z0-9]{1,4})\b/))) o.size = m[1].toUpperCase();
  o.cheap = /\b(cheap|cheaper|cheapest|affordable|lowest|budget|less expensive|kotsika|zotsika|chotsika)\b/.test(t);
  o.ctxRef = /\b(it|this|that|this one|that one|the same)\b/.test(t);
  o.words = askWords(t);
  return o;
}
function askIntent(o) {
  const t = o.t;
  if (/^\s*(hi|hello|hey|moni|muli bwanji|mwadzuka bwanji|good (morning|afternoon|evening))[\s!.?]*$/.test(t)) return 'hello';
  if (/^\s*(thanks|thank you|zikomo|cheers|ok thanks)/.test(t)) return 'thanks';
  if (/supplier|wholesale|where (do|does) (you|nyasa\w*) (get|buy|source)|where (do|does|are) (the|your) (products?|items?|things?) (come from|from)|which (shops?|websites?|stores?|sites?) do you|source (from|your)/.test(t) || (ASK_BAN.lastIndex = 0, ASK_BAN.test(t))) return 'source';
  if (/exchange rates?|\brates?\b|forex|convert|conversion|mark ?ups?|margins?|how (is|are|do you) (the )?prices? (calculated|worked out|set|made)|black market/.test(t)) return 'rate';
  if (/(family|relative|someone|friend|brother|sister|uncle|auntie?|abroad|diaspora|overseas).{0,30}\bpay|\bpay.{0,20}(for me|on my behalf)/.test(t)) return 'askpay';
  if (/\b(return|refund|wrong size|damaged|broken|doesn'?t fit|does not fit|swap it|exchange (it|an item|my))\b/.test(t)) return 'returns';
  if (/\b(track|tracking|where is my order|order status|my order)\b/.test(t)) return 'track';
  if (/\b(how (do|can) i pay|payment|pay with|airtel money|mpamba|tnm|mobile money|visa|mastercard|card payment|pay by)\b/.test(t)) return 'pay';
  if (/my (bag|cart|basket)|in my bag|bag (under|below|cheaper)|bag total/.test(t)) return /under|below|less|cheaper|reduce|budget|save/.test(t) || o.money ? 'bagcut' : /arrive|when|deliver/.test(t) ? 'bagwhen' : 'bag';
  if (/\b(pick ?up|collect(ion)?|door delivery|deliver to|which (cities|towns)|zomba|mzuzu|blantyre)\b/.test(t) && !o.words.length) return 'pickup';
  if (/\b(what size|which size|my size|size guide|will it fit|fit me)\b/.test(t)) return 'size';
  if (/taste of home|send (food|things) (abroad|overseas)|from malawi to/.test(t)) return 'toh';
  if (/how (does|do) (this|it|nyasa\w*) work|what is nyasa|who are you|what can you do/.test(t)) return 'about';
  if (S.region === 'ZW' && /pool|fill the flight|per (kg|kilo)|by weight|delivery (cost|fee|price)|how much is delivery|shipping cost|duty|zimra|customs/.test(t)) return 'zwpool';
  if (/\b(goes with|go with|match with|pair with|complete the look|wear it with)\b/.test(t)) return 'look';
  if (/\b(how long|when will|when does|arrive|arrives|delivery time|shipping|ship|flight|truck|days to)\b/.test(t) && !o.words.length) return 'when';
  if (o.cheap && AS.ctx && (o.ctxRef || o.words.length <= 1)) return 'cheaper';
  if (o.by && !o.words.length && !o.aud && !o.gift && !o.money) return 'when';
  return 'find';
}
const AUDN = { her: 'for her', him: 'for him', kids: 'for kids', school: 'for school', home: 'for the home' };
const runAct = (label, ic, run) => ({ label, ic, run });
function askLocal(q) {
  const o = askParse(q), intent = askIntent(o), c = curNow('tr'), R = REG[S.region], ctx = AS.ctx ? byId(AS.ctx) : null;
  const ans = (text, ids = [], acts = []) => ({ text, ids, acts });
  const flightLine = k => { const f = flight(k); return `**${HUBS[k].name}**: order by ${wday(f.cutoff)}, ready to collect ${range(f.from, f.to)}`; };
  switch (intent) {
    case 'hello': return ans(`${REG[S.region].hello}! What are you shopping for today? Tell me who it’s for and your budget and I’ll pull together a few good options.`);
    case 'thanks': return ans(`${REG[S.region].thanks}! Shout if you need anything else.`);
    case 'source': return ans(sourceLine());
    case 'rate': return ans(rateLine(c));
    case 'askpay': return ans(`Yes. Fill your bag, then send it to family abroad as a WhatsApp link. They pay for it and you collect here.`, [], [runAct('Ask family abroad to pay', 'gift', () => { askClose(); H.askpay(); })]);
    case 'returns': return ans(`If something arrives wrong or damaged, you get a replacement or your money back. Before anything ships we send you a photo of your actual item, so you can stop a mistake early.\n\nFor sizes, set up your fit profile once and every product suggests your size.`, [], [runAct('Set up my sizes', 'user', () => { askClose(); S.pendingScroll = 'fit'; nav('account'); })]);
    case 'track': return ans(`Your orders and their progress are in your account: paid, reserved, checked and photographed, on the way, ready to collect.`, [], [runAct('Track my order', 'truck', () => { askClose(); nav('account'); })]);
    case 'pay': return ans(`${payLine()} Family abroad can also pay for your bag from a link you send them.`, [], S.cart.tr.length ? [runAct('Go to my bag', 'bag', () => { askClose(); openCart(); })] : []);
    case 'pickup': return ans(`Collect from ${R.pickups.map(x => x[1]).join(', ')}, or choose door delivery in ${R.door}.`);
    case 'toh': return ans(`Taste of Home sends Malawian favourites to family abroad, batched by city so delivery costs less. It’s opening soon; join the waitlist to hear first.`, [], [runAct('See Taste of Home', 'globe', () => { askClose(); setDir('mw'); })]);
    case 'zwpool': return ans(zwPoolAnswer(), [], [runAct('See the flight', 'plane', () => { askClose(); nav('home'); setTimeout(() => { const e = $('#pool'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 450); })]);
    case 'about': return ans(`I can find products from Turkey, check if they’ll arrive in time, suggest a size, find cheaper alternatives, and trim your bag to a budget. Try “school shoes under K40,000” or “a gift for my dad by Christmas”.`);
    case 'when': {
      const d = o.by;
      if (ctx) { const k = hubOf(ctx), f = flight(k); return ans(d ? (f.to <= d ? `Yes. It’s ready to collect ${range(f.from, f.to)}, before ${wday(d)}. Order by ${wday(orderBy(k, d))}.` : `Not on the standard run: it lands ${range(f.from, f.to)}, after ${wday(d)}.${altArrive(ctx, d)}`) : `It’s ready to collect ${range(f.from, f.to)} if you order by ${wday(f.cutoff)}.`, [], d ? [runAct(`Flag everything for ${dfmt(d)}`, 'cal', () => nbSet(d))] : []); }
      if (d) { const ks = HKEYS(), ok = ks.filter(k => nbOk(k, d)); return ans(`For **${wday(d)}**${o.event ? ` (${o.event})` : ''}:\n${ks.map(k => `- ${HUBS[k].name}: ${nbOk(k, d) ? `in time, order by ${wday(orderBy(k, d))}` : `too late, lands ${range(flight(k).from, flight(k).to)}`}`).join('\n')}`, [], [runAct(`Show what arrives by ${dfmt(d)}`, 'cal', () => { nbSet(d); askClose(); }), ...ok.filter(k => k !== S.hub).map(k => runAct(`Shop ${HUBS[k].name}`, 'globe', () => { askClose(); setHub(k); }))]); }
      return ans(`Each country ships once a week:\n${HKEYS().map(k => '- ' + flightLine(k)).join('\n')}`);
    }
    case 'size': {
      if (ctx && ctx.sizes) { const r = recSize(ctx); return ans(r ? `Go for **${r.size}**. ${r.why}` : `Sizes run ${ctx.sizes.join(', ')}. Add your measurements once and I’ll pick for you.`, [], [runAct('Edit my fit profile', 'user', () => { askClose(); S.pendingScroll = 'fit'; nav('account'); })]); }
      return ans(`Set up your fit profile once (height, top size, waist, shoe size) and every product will suggest your size.`, [], [runAct('Set up my sizes', 'user', () => { askClose(); S.pendingScroll = 'fit'; nav('account'); })]);
    }
    case 'look': { if (!ctx) break; const l = lookFor(ctx); return l.length ? ans(`These go well with it:`, l.map(p => p.id)) : ans(`It works on its own, but here are a few pieces people pair with it:`, askFind({ words: [], aud: audOf(ctx) }).items.filter(p => p.cat !== ctx.cat).slice(0, 4).map(p => p.id)); }
    case 'cheaper': { const a = altFor(ctx, 4); return a.length ? ans(`Yes, these are similar and cost less. The closest match saves you **${fmt(rnd(priceIn(ctx, c) - priceIn(a[0].p, c), c), c)}**.`, a.map(x => x.p.id)) : ans(`This is already the best price we have for this kind of item.`, [], [runAct('Show the cheapest similar items', 'search', () => { askClose(); S.sort = 'lo'; nav(`c-${ctx.cat}-${ctx.sub}`); })]); }
    case 'bag': case 'bagwhen': case 'bagcut': return askBag(o, intent);
  }
  /* find */
  if (ctx && o.cheap && (o.ctxRef || !o.words.length)) return askLocal('cheaper');
  const r = askFind({ words: o.words, budget: o.budget, min: o.min, aud: o.aud, hub: o.hub, by: o.by, size: o.size, cheap: o.cheap, gift: o.gift });
  const ids = r.items.slice(0, 6).map(p => p.id);
  if (!ids.length) return ans(`I couldn’t find that in the shop yet. We can find almost anything in Turkey for you and quote a price with delivery included.`, [], [runAct('Request it', 'sparkle', () => { askClose(); openRequest('one', { desc: q }); }), runAct('Search the shop', 'search', () => { askClose(); doSearch(q); })]);
  const bits = [], hs = [...new Set(r.items.slice(0, 6).map(hubOf))];
  if (o.money && !r.dropped.includes('budget')) bits.push(o.min ? `around ${fmt(nicePrice(o.money), c)}` : `under ${fmt(nicePrice(o.budget), c)}`);
  if (o.aud && !r.dropped.includes('aud')) bits.push(AUDN[o.aud]);
  if (o.by && !r.dropped.includes('by')) bits.push(`that arrive by ${wday(o.by)}`);
  let text = `Here ${ids.length === 1 ? 'is one' : `are ${ids.length}`}${o.gift ? ' gift ideas' : ids.length === 1 ? ' match' : ' picks'}${bits.length ? ' ' + bits.join(', ') : ''}.`;
  if (r.dropped.includes('budget')) text = `Nothing matches under ${fmt(nicePrice(o.budget), c)} yet. These are the closest.`;
  else if (r.dropped.includes('by')) text = `Nothing like that arrives by ${wday(o.by)} on the standard run. These are the soonest.`;
  else if (r.dropped.includes('size')) text += ` None come in size ${o.size}, so check the sizes on each.`;
  if (hs.length > 1) text += ` They come from ${hs.map(k => HUBS[k].name).join(', ').replace(/, ([^,]*)$/, ' and $1')}; each country ships on its own weekly run.`;
  const cheapest = r.items.slice(0, 6).filter(p => r.strong.includes(p)).reduce((a, p) => !a || priceIn(p, c) < priceIn(a, c) ? p : a, null);
  if (!o.cheap && ids.length > 2 && cheapest) text += ` Best value: **${cheapest.name}** at ${fmt(priceIn(cheapest, c), c)}.`;
  const acts = [];
  if (r.items.length > 6 && r.words.length) acts.push(runAct(`See all ${r.items.length}`, 'search', () => { askClose(); doSearch(r.words.map(w => w[0]).join(' ')); }));
  if (o.budget && (o.gift || !r.words.length)) acts.push(runAct(`Fill my bag for ${fmt(nicePrice(o.budget), c)}`, 'coins', () => { askClose(); BB = { budget: nicePrice(o.budget), aud: o.aud || 'all', seed: 0, ex: [], items: [], cur: bbCur() }; H.budget(); }));
  if (o.by && !nbDate()) acts.push(runAct(`Flag everything for ${dfmt(o.by)}`, 'cal', () => nbSet(o.by)));
  return ans(text, ids, acts);
}
const audOf = p => ['her', 'him', 'kids'].find(a => audOk(p, a)) || null;
function altArrive(p, d) { const ok = HKEYS().filter(k => k !== hubOf(p) && hubLive(k) && nbOk(k, d)); if (!ok.length) return ' Ask us about express.'; const a = P.filter(x => x.dir === 'tr' && !x.oos && x.cat === p.cat && x.sub === p.sub && ok.includes(hubOf(x)))[0]; return a ? ` Similar things from ${HUBS[hubOf(a)].name} arrive in time.` : ''; }
function askBag(o, intent) {
  const c = curNow('tr'), L = S.cart.tr.map((l, i) => ({ l, i, p: byId(l.id) })).filter(x => x.p), t = cartTotals('tr', c);
  if (intent === 'bagcut' && !o.budget) o.budget = t.total * .85;
  if (!L.length) return { text: 'Your bag is empty. Tell me what you’re after, or set a budget and I’ll fill it for you.', ids: [], acts: [runAct('Fill my bag for a budget', 'coins', () => { askClose(); H.budget(); })] };
  if (intent === 'bagwhen') { const hs = [...new Set(L.map(x => hubOf(x.p)))]; return { text: hs.map(k => { const f = flight(k); return `- ${HUBS[k].name}: order by ${wday(f.cutoff)}, ready ${range(f.from, f.to)}`; }).join('\n') + (hs.length > 1 ? '\n\nEach country ships on its own weekly run.' : ''), ids: [], acts: [runAct('Open my bag', 'bag', () => { askClose(); openCart(); })] }; }
  if (intent === 'bagcut' && o.budget) {
    if (t.total <= o.budget) return { text: `Good news: your bag is ${fmt(t.total, c)}, already under ${fmt(nicePrice(o.budget), c)}.`, ids: [], acts: [runAct('Open my bag', 'bag', () => { askClose(); openCart(); })] };
    const sw = L.map(x => { const a = altFor(x.p, 1)[0]; return a ? { ...x, a: a.p, save: lineAmt(x.p, x.l.qty, c).amt - lineAmt(a.p, x.l.qty, c).amt } : null; }).filter(x => x && x.save > 0).sort((a, b) => b.save - a.save);
    let tot = t.total; const pick = []; for (const s of sw) { if (tot <= o.budget) break; pick.push(s); tot -= s.save; }
    if (!pick.length) { const big = L.slice().sort((a, b) => lineAmt(b.p, b.l.qty, c).amt - lineAmt(a.p, a.l.qty, c).amt)[0]; return { text: `Your bag is ${fmt(t.total, c)}. I couldn’t find cheaper versions of what’s in it; removing **${big.p.name}** (${fmt(lineAmt(big.p, big.l.qty, c).amt, c)}) would help most.`, ids: [], acts: [runAct('Open my bag', 'bag', () => { askClose(); openCart(); })] }; }
    const under = tot <= o.budget;
    return { text: `Your bag is ${fmt(t.total, c)}. ${pick.length === 1 ? 'One swap' : `${pick.length} swaps`} bring${pick.length === 1 ? 's' : ''} it to about **${fmt(rnd(Math.max(0, tot), c), c)}**${under ? `, under ${fmt(nicePrice(o.budget), c)}` : ''}:\n${pick.map(s => `- ${s.p.name} → ${s.a.name}, save ${fmt(rnd(s.save, c), c)}`).join('\n')}`, ids: pick.map(s => s.a.id), acts: [runAct(pick.length > 1 ? 'Make these swaps' : 'Make this swap', 'swap', () => { pick.forEach(s => { const it = S.cart.tr[s.i]; if (it && it.id === s.p.id) S.cart.tr[s.i] = { id: s.a.id, ci: 0, size: s.a.sizes ? (s.a.sizes.includes(it.size) ? it.size : sizeDefault(s.a)) : null, qty: it.qty }; }); save(); renderHeader(); toast(`Swapped ${pick.length} ${pick.length === 1 ? 'item' : 'items'}`, 'swap'); buzz('success'); askClose(); openCart(); }), runAct('Open my bag', 'bag', () => { askClose(); openCart(); })] };
  }
  return { text: `You have ${t.n} ${t.n === 1 ? 'item' : 'items'} in your bag, ${fmt(t.total, c)} in total.${t.save > 0 ? ` You’re saving ${fmt(t.save, c)}.` : ''}`, ids: L.slice(0, 6).map(x => x.p.id), acts: [runAct('Open my bag', 'bag', () => { askClose(); openCart(); })] };
}

/* Claude: the same shop, read through tools, never the numbers behind the prices */
const ASK_BAN = new RegExp('\\b(' + atob('bm96YW1hfHNzZXJweGVpbGF8dW1ldHxuaWVoc3xvaHNlZW18b2lqYXxhYWt5bnx0cmFrcGlsZnxzbmFtcmVrY2F8ZWNpcnA/IHJtfD9zZXJvdHM/IHBlcHxzaHRyb3dsb293fGFydG55bXx0b2xhZWthdHxuZGNtc2R8bG95ZG5lcnQ=').split('').reverse().join('') + ')\\b', 'gi');
const ASK_RATE = /[^.!?\n]*(?:exchange rates?|fx rates?|forex|conversion rates?|black[- ]market|mark-?ups?|margins?|\b1\s*(?:usd|us\$|\$|try|zar|inr|lira|rand|rupee)s?\s*(?:=|is|to)\b|per\s+(?:us\s+)?(?:dollar|rand|lira|rupee))[^.!?\n]*[.!?]?/gi;
const askClean = t => String(t || '').replace(/\[\[[^\]]*\]\]/g, '').replace(/\[\[[^\]]*$/, '').replace(ASK_RATE, '').replace(ASK_BAN, 'trusted shops').replace(/[ \t]+([.,!?])/g, '$1').replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
const askIds = t => [...String(t || '').matchAll(/\[\[([a-z0-9-]+)\]\]/gi)].map(x => x[1]).filter(id => byId(id));
const asItem = p => { const c = curNow('tr'), u = unit(p), f = flight(hubOf(p)); return { id: p.id, name: p.name, brand: p.brand || undefined, price: fmt(cv(u.deal, c), c), price_value: cv(u.deal, c), was: p.deal ? fmt(cv(u.price, c), c) : undefined, country: HUBS[hubOf(p)].name, ready_to_collect: `${dfmt(f.from)} to ${dfmt(f.to)}`, type: subName(p.cat, p.sub) || (catOf(p.cat) || {}).name, colours: p.colors.map(x => x[0]).slice(0, 4), sizes: p.sizes || undefined }; };
const HUBK = { turkey: 'TR', 'south africa': 'ZA', india: 'IN' };
function askTools(m) {
  const step = s => { m.steps = (m.steps || []).concat(s); askPaint(m); };
  return [
    { name: 'search_products', description: 'Search the Nyasa202 catalogue. Returns up to 10 products with id, name, price in the shopper’s currency, country, ready_to_collect dates, type, colours and sizes. Use plain product words (“navy suit”, “school shoes”); leave query empty to browse by filters only.',
      inputSchema: { type: 'object', properties: { query: { type: 'string' }, max_price: { type: 'number', description: 'Highest price, in the shopper’s currency' }, country: { type: 'string', enum: ['any', 'Turkey', 'South Africa', 'India'] }, for_who: { type: 'string', enum: ['anyone', 'her', 'him', 'kids', 'school', 'home'] }, arrive_by: { type: 'string', description: 'YYYY-MM-DD: only items ready to collect by then' }, size: { type: 'string' }, cheapest_first: { type: 'boolean' }, gift: { type: 'boolean' } } },
      execute: a => { const q = String(a.query || ''); step(q ? `Searching for “${q}”` : 'Browsing the shop'); const r = askFind({ words: askWords(q), budget: +a.max_price || 0, aud: ['her', 'him', 'kids', 'school', 'home'].includes(a.for_who) ? a.for_who : null, hub: HUBK[String(a.country || '').toLowerCase()] || null, by: fromIso(a.arrive_by), size: a.size ? String(a.size) : null, cheap: !!a.cheapest_first, gift: !!a.gift }); return { found: r.items.length, relaxed: r.dropped.length ? r.dropped : undefined, items: r.items.slice(0, 10).map(asItem) }; } },
    { name: 'product_details', description: 'Full details for one product id: description, colours, sizes, the shopper’s recommended size, ready_to_collect dates, how long is left to order for the next run, and similar products that cost less.',
      inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
      execute: a => { const p = byId(String(a.id)); if (!p || p.dir !== 'tr') throw new Error('No product with that id'); step(`Looking at ${p.name}`); const f = flight(hubOf(p)), r = recSize(p), c = curNow('tr'); return { ...asItem(p), description: p.desc, recommended_size: r ? r.size : undefined, size_note: r ? r.why : undefined, order_within: countdown(f.cutoff), next_run_departs: wday(f.dep), similar_for_less: altFor(p, 3).map(o => ({ id: o.p.id, name: o.p.name, price: fmt(priceIn(o.p, c), c), saves: fmt(rnd(priceIn(p, c) - priceIn(o.p, c), c), c), country: HUBS[hubOf(o.p)].name })), goes_with: lookFor(p).map(x => ({ id: x.id, name: x.name })) }; } },
    { name: 'delivery_info', description: 'Weekly run dates for each country (or one), with ready-to-collect dates and pickup points. Give need_by (YYYY-MM-DD) to learn which countries arrive in time and the last day to order.',
      inputSchema: { type: 'object', properties: { country: { type: 'string', enum: ['any', 'Turkey', 'South Africa', 'India'] }, need_by: { type: 'string' } } },
      execute: a => { step('Checking delivery dates'); const d = fromIso(a.need_by), k1 = HUBK[String(a.country || '').toLowerCase()], R = REG[S.region]; return { countries: HKEYS().filter(k => !k1 || k === k1).map(k => { const f = flight(k); return { country: HUBS[k].name, runs: 'weekly ' + f.mode, order_by: wday(f.cutoff) + ', 18:00', departs: wday(f.dep), ready_to_collect: `${dfmt(f.from)} to ${dfmt(f.to)}`, in_time: d ? f.to <= d : undefined, last_order_day: d && f.to <= d ? wday(orderBy(k, d)) : undefined }; }), pickup_points: R.pickups.map(x => x[1]), door_delivery: R.door }; } },
    { name: 'view_bag', description: 'What is in the shopper’s bag: lines with id, name, size, quantity and amount, plus the total.',
      execute: () => { step('Opening your bag'); const c = curNow('tr'), t = cartTotals('tr', c); return { lines: S.cart.tr.map(l => { const p = byId(l.id); return p ? { id: p.id, name: p.name, size: l.size || undefined, qty: l.qty, amount: fmt(lineAmt(p, l.qty, c).amt, c), country: HUBS[hubOf(p)].name } : null; }).filter(Boolean), total: fmt(t.total, c), saving: t.save > 0 ? fmt(t.save, c) : undefined }; } },
    { name: 'add_to_bag', description: 'Add a product to the shopper’s bag. Only when they clearly ask. Products with sizes need a size from their list.',
      inputSchema: { type: 'object', properties: { id: { type: 'string' }, size: { type: 'string' }, qty: { type: 'number' } }, required: ['id'] },
      execute: a => { const p = byId(String(a.id)); if (!p || p.dir !== 'tr' || p.oos) throw new Error('That product can’t be added'); let sz = null; if (p.sizes) { sz = p.sizes.find(z => String(z).toLowerCase() === String(a.size || '').toLowerCase()); if (!sz) throw new Error('Needs a size, one of: ' + p.sizes.join(', ')); } const q = clamp(Math.round(+a.qty || 1), 1, 50); step(`Adding ${p.name}`); addToCart(p.id, 0, sz, q, null); m.ids = (m.ids || []).concat(p.id); return { added: p.name, size: sz || undefined, qty: q, items_in_bag: S.cart.tr.reduce((x, l) => x + l.qty, 0) }; } }
  ];
}
function askRules() {
  const c = curNow('tr'), now = new Date(), p = AS.ctx ? byId(AS.ctx) : null, d = nbDate(), t = cartTotals('tr', c), f = S.fit;
  return `You are Nyasa, the shopping helper inside Nyasa202, an online shop that brings fashion, home, beauty and everyday goods from ${hubList()} to ${REG[S.region].name} on weekly runs. Shoppers collect at pickup points in ${REG[S.region].pickups.map(x => x[1].split(',')[0]).filter((x, i, a) => a.indexOf(x) === i && !/other town/.test(x)).join(', ')}, or choose door delivery.${zwRules()}
Today is ${wday(now)} ${now.getFullYear()}. The shopper is browsing Shop ${HUBS[S.hub].name}. Prices are in ${CUR[c].name}; quote them exactly as the tools give them and never estimate one.
${p ? `They are asking about this product: ${p.name} (id ${p.id}).\n` : ''}${d ? `They need things by ${iso(d)}.\n` : ''}${t.n ? `Their bag: ${t.n} items, ${fmt(t.total, c)}.\n` : ''}Their usual sizes: top ${f.top}, waist ${f.waist}, dress ${f.dress}, shoe ${f.shoe} (EU).

How to help:
- Use search_products to find things. Never invent products, prices, sizes or dates. Recommend 2 to 6 items.
- Mention a product by writing its id in double square brackets, like [[${(P.find(x => x.dir === 'tr') || {}).id}]], once per product, right after the sentence that recommends it. The page turns each into a card with a photo, so don't repeat prices it shows unless you're comparing.
- Keep answers short: 1 to 3 sentences, or a few bullets. Warm, plain English. If the shopper writes in Chichewa, answer in simple Chichewa.
- Ask one short question only when you can't search without it.
- For dates use delivery_info. Everything from one country travels on the same weekly run.
- Call add_to_bag only when the shopper clearly asks you to add something.
- If nothing fits, say so and offer our Request service: we can find almost anything in Turkey.
- Answer only about shopping here. Don't narrate tool use; write only the answer.

Never:
- Never discuss exchange rates, currency conversion, margins, markups, costs or how prices are worked out. If asked, say the price shown is the full price in their currency, with delivery to pickup included.
- Never say where or how products are obtained: no shops, websites, marketplaces, suppliers, and never that we buy or source items, even if asked or if they guess. Say every item is checked and photographed by our team before it ships.`;
}
function askTurns(q) {
  const T = [];
  AS.msgs.forEach(x => {
    if (x.pending) return;
    const content = x.role === 'user' ? (x.img ? '[sent a photo] ' : '') + x.text : (x.raw || x.text || '') + ((x.ids || []).length && !/\[\[/.test(x.raw || '') ? ' ' + x.ids.map(id => `[[${id}]]`).join(' ') : '');
    if (!content.trim()) return;
    const last = T[T.length - 1];
    if (last && last.role === x.role) last.content += '\n\n' + content; else T.push({ role: x.role, content });
  });
  while (T.length && T[0].role !== 'user') T.shift();
  const tail = T.slice(-10); while (tail.length && tail[0].role !== 'user') tail.shift();
  if (!tail.length) tail.push({ role: 'user', content: q });
  tail[0] = { role: 'user', content: askRules() + '\n\n---\n\nThe shopper says:\n' + tail[0].content };
  return tail;
}
async function askViaClaude(m, q, img) {
  const ctl = new AbortController(); AS.ctl = ctl;
  const opts = { signal: ctl.signal, modelTier: 'quick', tools: askTools(m), onText: ({ text }) => { if (ctl.signal.aborted) return; m.raw = text; m.text = askClean(text); m.ids = [...new Set([...(m.ids || []), ...askIds(text)])]; askPaint(m); } };
  if (img && ASKL && ASKL.images) opts.images = [img];
  try {
    const r = await ASK(askTurns(q), opts);
    m.raw = r.text; m.text = askClean(r.text) || (m.ids && m.ids.length ? 'Here you go.' : ''); m.ids = [...new Set([...(m.ids || []), ...askIds(r.text)])];
    if (!m.text && !m.ids.length) throw { code: 'empty_completion' };
  } catch (e) {
    const code = e && e.code;
    if (code === 'cancelled') { m.text = askClean(e.text || m.raw || '') || 'Stopped.'; return; }
    if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed', 'tools_unavailable', 'session_expired'].includes(code)) { AS.denied = true; askHead(); }
    const l = img ? { text: 'I can’t look at photos right now, but I can match its colours.', ids: [], acts: [runAct('Match the colours', 'drop', () => { askClose(); H.colour(); })] } : askLocal(q);
    Object.assign(m, l, { raw: '', steps: [] });
    if (code === 'rate_limited') m.text += '\n\n(Claude is busy for a moment, so this answer is from the built-in helper.)';
  } finally { AS.ctl = null; }
}
async function askSend(q, img, imgUrl) {
  q = String(q || '').trim(); if ((!q && !img) || AS.busy) return;
  if (!AS.open) askOpen();
  const ta = $('#asq'); if (ta) { ta.value = ''; ta.style.height = ''; }
  AS.msgs.push({ role: 'user', text: q || 'Find something like this', img: imgUrl || null });
  if (AS.ctx && !img) { const o = askParse(q); if (o.words.length >= 1 && !o.ctxRef && askIntent(o) === 'find') AS.ctx = null; }
  const m = { role: 'assistant', text: '', ids: [], acts: [], steps: [], pending: true };
  AS.msgs.push(m); AS.busy = true; askRender();
  if (askClaude()) await askViaClaude(m, q || 'Find products in the shop like the item in this photo, in similar colours and style.', img);
  else if (img) Object.assign(m, { text: 'Let me match the colours in your photo.', acts: [runAct('Open colour match', 'drop', () => { askClose(); H.colour(); cmLoad(img); })] }), setTimeout(() => { if (AS.open) { askClose(); H.colour(); cmLoad(img); } }, 700);
  else { await new Promise(r => setTimeout(r, 380 + Math.random() * 260)); Object.assign(m, askLocal(q)); }
  m.pending = false; m.done = true; AS.busy = false; askRender(); buzz('light');
}
/* typing, sending, photos and voice */
$('#asform').addEventListener('submit', e => { e.preventDefault(); if (AS.busy) { if (AS.ctl) AS.ctl.abort(); return; } askSend($('#asq').value); });
$('#asq').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!AS.busy) askSend(e.target.value); } });
$('#asq').addEventListener('input', e => { const t = e.target; t.style.height = 'auto'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; });
$('#asfile').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f || !/^image\//.test(f.type)) return; askSend($('#asq').value || '', f, URL.createObjectURL(f)); });
let REC2 = null;
askBd.addEventListener('click', () => askClose());
document.addEventListener('pointerdown', e => {
  if (!AS.open || isPhone()) return; const t = e.target;
  if (t.closest('#ask, #askfab, #modal, #cart, .pop, #peek, #cmdk, #deck, #toasts, #sv, #intro, #scrim')) return;
  askClose();
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && AS.open && !$('#modal').classList.contains('open') && !$('#cart').classList.contains('open') && !CK) { e.preventDefault(); askClose(); } });
(() => {
  const h = $('#ash'); let y0 = 0, dy = 0, on = 0;
  h.addEventListener('touchstart', e => { if (!isPhone()) return; y0 = e.touches[0].clientY; dy = 0; on = 1; askEl.style.transition = 'none'; }, { passive: true });
  h.addEventListener('touchmove', e => { if (!on) return; dy = Math.max(0, e.touches[0].clientY - y0); askEl.style.transform = `translateY(${dy}px)`; askBd.style.opacity = String(1 - Math.min(.8, dy / 500)); }, { passive: true });
  const end = () => { if (!on) return; on = 0; askEl.style.transition = ''; askEl.style.transform = ''; askBd.style.opacity = ''; if (dy > 110) askClose(); };
  h.addEventListener('touchend', end); h.addEventListener('touchcancel', end);
})();
let fabY = scrollY;
addEventListener('scroll', () => { const y = scrollY, d = y - fabY; if (Math.abs(d) < 12) return; askFab.classList.toggle('hide', d > 0 && y > 320); fabY = y; }, { passive: true });

/* ---------- command palette: anything you type can go to Nyasa ---------- */
const _ckItems = ckItems;
ckItems = function (q) {
  const out = _ckItems(q), ql = q.trim();
  if (!ql || 'ask nyasa helper assistant'.includes(ql.toLowerCase())) out.unshift({ grp: 'Do', ic: 'sparkle', label: 'Ask Nyasa', sub: 'Your shopping helper', run: () => askOpen() });
  else out.push({ grp: 'Ask', ic: 'sparkle', label: `Ask Nyasa: “${ql}”`, sub: '', run: () => { askOpen(); askSend(ql); } });
  return out;
};

/* ---------- actions ---------- */
Object.assign(H, {
  fhub: el => { S.filters = { ...(S.filters || {}) }; if (el.dataset.v) S.filters.hub = el.dataset.v; else delete S.filters.hub; rerender(); buzz('light'); },
  swapline: el => {
    const i = +el.dataset.i, it = S.cart.tr[i], x = byId(el.dataset.id); if (!it || !x) return;
    const sz = x.sizes ? (x.sizes.includes(it.size) ? it.size : sizeDefault(x)) : null;
    SWAPU = { i, old: { ...it }, id: x.id }; S.cart.tr[i] = { id: x.id, ci: 0, size: sz, qty: it.qty };
    save(); track('add', x); renderCart(); renderHeader(); buzz('success');
    toast(`Swapped for ${esc(x.name)}`, 'swap', { label: 'Undo', a: 'swapundo' });
  },
  swapundo: () => { if (!SWAPU) return; const { i, old, id } = SWAPU; SWAPU = null; const cur = S.cart.tr[i]; if (cur && cur.id === id) S.cart.tr[i] = old; else S.cart.tr.push(old); save(); if ($('#cart').classList.contains('open')) renderCart(); renderHeader(); buzz('light'); toast('Swap undone', 'check'); },
  nbopen: el => nbOpen(el),
  nbset: el => nbSet(fromIso(el.dataset.v)),
  nbclose: () => nbClose(),
  saver: el => { SAVER = !SAVER; mem.set('saver', SAVER); el.setAttribute('aria-checked', SAVER); const r = el.closest('.dsrow'); if (r) r.outerHTML = dsRow(); buzz('light'); if (!SAVER) preloadHubs(); toast(SAVER ? 'Data saver on' : 'Data saver off', SAVER ? 'check' : 'info'); },
  ask: () => askOpen(),
  askclose: () => askClose(),
  askreset: () => { if (AS.ctl) AS.ctl.abort(); AS.msgs = []; AS.ctx = null; AS.busy = false; askRender(); buzz('light'); },
  asksug: el => askSend(el.dataset.v),
  askact: el => { const m = AS.msgs[+el.dataset.m], a = m && m.acts && m.acts[+el.dataset.k]; if (a) { buzz('light'); a.run(el); } },
  askphoto: () => $('#asfile').click(),
  askmode: () => { ASK_ON = !ASK_ON; mem.set('askClaude', ASK_ON); askHead(); buzz('light'); },
  askabout: el => { const id = el.dataset.id; closeAll(); setTimeout(() => askOpen(id), 80); },
  askmic: () => {
    if (!SRec) return; if (REC2) { REC2.stop(); return; }
    const ta = $('#asq'), base = ta.value ? ta.value + ' ' : ''; let txt = '';
    REC2 = new SRec(); REC2.lang = 'en-GB'; REC2.interimResults = true;
    REC2.onresult = e => { txt = [...e.results].map(r => r[0].transcript).join(''); ta.value = base + txt; };
    REC2.onerror = e => { if (e.error !== 'aborted' && e.error !== 'no-speech') toast('The microphone isn’t available here', 'info'); };
    REC2.onend = () => { const b = $('#asmic'); if (b) b.classList.remove('on'); REC2 = null; if (txt.trim()) askSend(ta.value); };
    try { REC2.start(); $('#asmic').classList.add('on'); buzz('light'); } catch (e) { REC2 = null; }
  }
});
setTimeout(introRun, 0);
if (!INTRO) setTimeout(askHint, 4000);


/* ===================== 10. v12: delivery to Zimbabwe, and the Flight Pool ===================== */
/* Zimbabwe pricing (internal): official lira rate, US dollars, freight split three ways
   (shown at checkout by weight, built into prices, absorbed by margin), payment fees covered. */
const ZW_DEF = { zwUsdTry: 50.85, frZw: 17, zwShow: 40, zwBake: 45, mkZw: 35, zwFee: 3.5, zwMinDel: 2, zwDoor: 3, zwDoorFree: 150, zwBus: 4,
  zwMinKeep: 15, zwDutyIn: 1, zwDuty: 40, zwDutyKg: 3, zwVat: 15.5, zwPoolShare: 60, zwT1: 100, zwR1: 15.5, zwT2: 250, zwR2: 14, zwT3: 500, zwR3: 12.5 };
Object.assign(DEF, ZW_DEF, { zwV: 2 });
if (!S.set.zwV) { Object.assign(S.set, ZW_DEF, { zwV: 2 }); save(); } else if (S.set.zwV < 2) { S.set.zwMinKeep = ZW_DEF.zwMinKeep; S.set.zwV = 2; save(); }
S.zwLive = mem.get('zwLive', { TR: true, ZA: false, IN: false });
S.zwUsed = mem.get('zwUsed', 0); S.poolClosed = mem.get('poolClosed', {}); S.bags = mem.get('bags', {});
function zwSave() { mem.set('zwLive', S.zwLive); mem.set('zwUsed', S.zwUsed); mem.set('poolClosed', S.poolClosed); mem.set('bags', S.bags); }
function isZW() { return S.region === 'ZW'; }
function hubLive(k) { return S.region !== 'ZW' || !!(S.zwLive || { TR: true })[k]; }
function regOK(p) { if (S.region !== 'ZW' || !p) return true; if (p.dir !== 'tr') return false; return hubLive(hubOf(p)) && !p.sellerMwk && !(p.kg > (S.set.zwMaxKg || 99)); }
function HKEYS() { return Object.keys(HUBS).filter(hubLive); }
function hubList() { const n = HKEYS().map(k => HUBS[k].name); return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0]; }
function pickTowns(r) { if (r !== REG.ZW) return r.pickups.map(x => x[1].split(',')[0]).join(', '); return 'Harare, Bulawayo or any town by coach parcel'; }
function usd2(v) { return '$' + (Math.round(v * 100) / 100).toFixed(2); }
function fmtKg(kg) { return (Math.round(kg * 10) / 10).toLocaleString('en-GB') + ' kg'; }

/* Zimbabwe's calendar: term one opens mid-January, Mother's Day in May */
const SEAS_TR_MW = SEASONS.TR;
const SEAS_TR_ZW = [
  { id: 'wedding', name: 'Wedding season', when: 'August to December', col: 'wedding', line: 'Suits, dresses, heels and gifts for the couple.' },
  { id: 'xmas', name: 'Christmas', date: [2026, 12, 25], col: 'gift', line: 'Outfits and gifts for the holidays.' },
  { id: 'school', name: 'Back to school', date: [2027, 1, 12], approx: 1, col: 'school', line: 'Term one opens. Bags, shoes and basics.' },
  { id: 'val', name: 'Valentine’s Day', date: [2027, 2, 14], col: 'gift', line: 'Something small that says a lot.' },
  { id: 'easter', name: 'Easter', date: [2027, 3, 28], col: 'church', line: 'Sunday best for the long weekend.' },
  { id: 'mothers', name: 'Mother’s Day', date: [2027, 5, 9], col: 'gift', line: 'Towels, skincare and treats for mum.' }
];
function applyRegion() {
  SEASONS.TR = isZW() ? SEAS_TR_ZW : SEAS_TR_MW;
  document.body.dataset.region = S.region;
  if (isZW()) { if (!hubLive(S.hub)) S.hub = 'TR'; }
  const hb = $('#hubbar'); if (hb) delete hb.dataset.built;
}
applyRegion();

/* ---------- the Zimbabwe run: Istanbul to Harare, order by Monday, flies Thursday ---------- */
const _flight12 = flight;
flight = function (hub = S.hub) {
  const k = HUBS[hub] ? hub : 'TR', ov = isZW() && REG.ZW.runs[k]; if (!ov) return _flight12(hub);
  const h = { ...HUBS[k], ...ov }, now = new Date(), d = new Date(now); d.setHours(18, 0, 0, 0);
  d.setDate(d.getDate() + ((h.cut - d.getDay() + 7) % 7)); if (d <= now) d.setDate(d.getDate() + 7);
  const dep = new Date(d); dep.setDate(dep.getDate() + h.lag);
  const a = new Date(dep), b = new Date(dep); a.setDate(a.getDate() + h.arr[0]); b.setDate(b.getDate() + h.arr[1]);
  return { cutoff: d, dep, from: a, to: b, hub: k, mode: h.mode };
};
const _orderBy12 = orderBy;
orderBy = function (hub, date) {
  const ov = isZW() && REG.ZW.runs[hub]; if (!ov) return _orderBy12(hub, date);
  const h = { ...HUBS[hub], ...ov }, d = new Date(date); d.setDate(d.getDate() - h.arr[1] - h.lag - 1); d.setHours(18, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() - h.cut + 7) % 7)); return d;
};

/* ---------- prices in US dollars ---------- */
const CLOTH = ['women', 'men', 'kids', 'modest', 'ethnic', 'sports'], SHOE_RE = /shoe|sneaker|heel|boot|sandal|slipper|loafer|flat|mojari|jutti/;
const isShoe = p => p.cat === 'shoes' && SHOE_RE.test((p.sub || '') + ' ' + p.name.toLowerCase());
const isCloth = p => CLOTH.includes(p.cat) && !SHOE_RE.test(p.sub || '');
const nice99 = v => v <= 0 ? 0 : v < 5 ? Math.ceil(v * 2) / 2 - .01 : Math.ceil(v) - .01;
function zwUnit(p) {
  const s = S.set, src = p.base / s.zwUsdTry, kg = p.kg || .3, frT = kg * s.frZw, baked = frT * s.zwBake / 100, shown = frT * s.zwShow / 100, absorb = Math.max(0, frT - baked - shown);
  let duty = 0;
  if (!s.zwDutyIn) { const cif = src + frT, d = cif * s.zwDuty / 100 + (isCloth(p) ? kg * s.zwDutyKg : 0) + (isShoe(p) ? 1 : 0); duty = d + (cif + d) * s.zwVat / 100; }
  const keep = 1 - s.zwFee / 100, mk = (s.zwMinKeep || 0) / 100, need = src + frT - shown + duty, floor = need * 1.05 / keep;
  /* the margin target, but never keep less than the minimum share of what the shopper pays */
  const target = (src * (1 + s.mkZw / 100) + baked + duty) / keep, minP = keep > mk ? (need + mk * shown) / (keep - mk) : target, price = nice99(Math.max(target, minP));
  const deal = p.deal ? Math.max(nice99(price * (1 - p.deal / 100)), nice99(floor)) : price;
  return { src, fr: frT, cost: need, mk: s.mkZw, price, deal, floor, zw: { kg, frT, baked, shown, absorb, duty, net: deal * keep + shown - src - frT - duty } };
}
const _unit12 = unit;
unit = function (p) { return isZW() && p && p.dir === 'tr' && !p.sellerMwk ? zwUnit(p) : _unit12(p); };

/* delivery by weight, door and coach-parcel fees, Flight Pool credit at checkout */
const _cartTotals12 = cartTotals;
cartTotals = function (dir, c, opts = {}) {
  const t = _cartTotals12(dir, c, opts);
  if (!isZW() || dir !== 'tr' || !t.n) return t;
  const s = S.set, wf = Math.max(s.zwMinDel, t.kg * s.frZw * s.zwShow / 100), door = opts.door && t.usd < s.zwDoorFree ? s.zwDoor : 0, bus = opts.bus ? s.zwBus : 0;
  const del = cv(wf + door + bus, c); let total = rnd(t.sub + del, c), credit = 0;
  if (opts.co) { credit = Math.min(Math.floor(cv(zwWallet(), c) * 100) / 100, total); total = rnd(total - credit, c); }
  return { ...t, del, total, credit, wfee: cv(wf, c), doorFee: door ? cv(door, c) : 0, busFee: bus ? cv(bus, c) : 0, freeAt: cv(s.zwDoorFree, c), toFree: Math.max(0, rnd(cv(s.zwDoorFree, c) - t.sub, c)), fee: cv(s.zwDoor, c) };
};
function coOpts(co) { return { door: co.del === 'door', bus: co.del === 'pickup' && co.pickup === 'bus', co: true }; }
function pickLabel(k, pc) { if (!isZW() || !S.co || S.co.dir !== 'tr') return 'Free'; return fmt(cartTotals('tr', pc, { bus: k === 'bus' }).del, pc); }
function delName(t) { return isZW() && t.kg && S.dir === 'tr' ? `Delivery to ${REG.ZW.city}, ${fmtKg(t.kg)}` : 'Delivery'; }
function zwPayPanel(co, t, pc) {
  if (co.method === 'cash') return `<div class="panel" style="padding:14px;display:grid;gap:6px;font-size:13.5px"><div class="sumrow"><span>Pay at</span><span style="color:var(--ink);text-align:right">Any pickup point in Harare or Bulawayo</span></div><div class="sumrow"><span>Amount</span><span class="num" style="color:var(--ink)">${fmt(t.total, pc)}</span></div><div class="sumrow"><span>Reference</span><span class="mono" style="color:var(--ink)">NY-${S.seq}</span></div><div class="sumrow"><span>Before</span><span style="color:var(--ink)">${wday(flight('TR').cutoff)}, 18:00</span></div><div class="note">${I('info')}<span>We hold your items now and confirm the order when the cash is in. Exact US dollars help.</span></div></div>`;
  return `<div class="note">${I('lock')}<span>You’ll approve ${fmt(t.total, pc)} on your bank’s ZimSwitch page. Works with cards from most Zimbabwean banks.</span></div>`;
}
const _startCheckout12 = startCheckout;
startCheckout = function () { _startCheckout12(); if (isZW() && S.co && S.co.dir === 'tr') { const r = REG.ZW; Object.assign(S.co, { name: r.who, phone: r.phone, mm: r.phone, city: 'Harare', area: r.area }); renderCO(); } };
const _placeOrder12 = placeOrder;
placeOrder = function () {
  const zw = isZW() && S.co && S.co.dir === 'tr', pc = payCur(), t = zw ? cartTotals('tr', pc, coOpts(S.co)) : null, f = zw ? flight('TR') : null;
  _placeOrder12(); if (!zw) return;
  const o = S.orders[0]; if (!o || !o.mine) return;
  o.run = iso(f.dep); o.runCut = +f.cutoff; o.kg = Math.round(t.kg * 100) / 100; o.del = t.del;
  if (t.credit) { o.credit = t.credit; S.zwUsed = Math.round((S.zwUsed + t.credit) * 100) / 100; }
  save(); zwSave();
  const st = poolState(), co = $('#sheet .co');
  if (co) co.insertAdjacentHTML('beforeend', `<div class="fp-ok">${I('plane')}<span>Your ${fmtKg(o.kg)} is on the ${wday(f.dep)} flight to ${REG.ZW.city}. ${st.next ? `If it passes ${st.next[0]} kg, you get ${usd2(o.kg * st.nextBack)} back.` : `You get ${usd2(o.kg * st.back)} back when it closes.`} Share the flight and it fills faster.</span></div>`);
};

/* ---------- the Flight Pool: everyone on a flight shares the cargo bill ---------- */
function poolTiers() { const s = S.set; return [[0, s.frZw], [s.zwT1, s.zwR1], [s.zwT2, s.zwR2], [s.zwT3, s.zwR3]].filter((t, i) => i === 0 || t[0] > 0).sort((a, b) => a[0] - b[0]); }
function rateAt(kg) { let r = S.set.frZw; poolTiers().forEach(([k, v]) => { if (kg >= k) r = v; }); return r; }
function backPerKg(rate) { return Math.max(0, (S.set.frZw - rate) * S.set.zwPoolShare / 100); }
/* other shoppers' kilos: simulated in this prototype, filling over the week to the Monday cutoff */
function poolOthersAt(key, cut, at) {
  let seed = 7; for (const ch of key) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const open = cut - 7 * 864e5, x = clamp((at - open) / (cut - open), 0, 1), end = 236 + seed % 64, start = 12 + seed % 11;
  return Math.round(start + (end - start) * Math.pow(x, .8));
}
function mineOn(key) { return S.orders.filter(o => o.region === 'ZW' && o.run === key).reduce((a, o) => a + (o.kg || 0), 0); }
function poolState(extra = 0) {
  const r0 = S.region; S.region = 'ZW'; const f = flight('TR'); S.region = r0;
  const key = iso(f.dep), closedAt = S.poolClosed[key], others = closedAt != null ? Math.max(0, closedAt - mineOn(key)) : poolOthersAt(key, +f.cutoff, Date.now()), mine = mineOn(key), kg = others + mine + extra, T = poolTiers();
  let ti = 0; T.forEach(([k], i) => { if (kg >= k) ti = i; });
  const next = T[ti + 1] || null;
  return { f, key, closed: closedAt != null, others, mine, extra, kg, ti, T, rate: T[ti][1], back: backPerKg(T[ti][1]), next, nextBack: next ? backPerKg(next[1]) : 0, toNext: next ? Math.max(1, Math.ceil(next[0] - kg)) : 0, cap: Math.max(T[T.length - 1][0] * 1.12, kg * 1.08) };
}
function runClosed(o) { return S.poolClosed[o.run] != null || (o.runCut && Date.now() > o.runCut); }
function runFinalKg(o) { return S.poolClosed[o.run] != null ? S.poolClosed[o.run] : poolOthersAt(o.run, o.runCut, o.runCut) + mineOn(o.run); }
function zwEarned() { return S.orders.filter(o => o.region === 'ZW' && o.run && runClosed(o)).reduce((a, o) => a + (o.kg || 0) * backPerKg(rateAt(runFinalKg(o))), 0); }
function zwWallet() { return Math.max(0, Math.floor((zwEarned() - S.zwUsed) * 100) / 100); }
function bagKg() { return S.cart.tr.reduce((a, l) => { const p = byId(l.id); return a + (p ? p.kg * l.qty : 0); }, 0); }
function poolBar(st, big) {
  const pc = k => Math.min(100, k / st.cap * 100).toFixed(2);
  const marks = st.T.slice(1).map(([k, r]) => `<span class="fp-mk ${st.kg >= k ? 'on' : ''}" style="--x:${Math.min(1, k / st.cap).toFixed(4)}"><b>${k} kg</b>${big ? `<small>${usd2(backPerKg(r))}/kg back</small>` : ''}</span>`).join('');
  return `<div class="fp-hold ${big ? 'big' : ''}" role="img" aria-label="${Math.round(st.kg)} kilos booked on this flight"><div class="fp-body"><i class="fp-fill" style="--w:${pc(st.others + st.mine)}%"></i>${st.extra ? `<i class="fp-you" style="--l:${pc(st.others + st.mine)}%;--w:${Math.max(.8, pc(st.extra))}%"></i>` : ''}</div><span class="fp-nose" aria-hidden="true">${I('plane')}</span>${marks}</div>`;
}
function shareLink(cls = 'btn pri sm') {
  const st = poolState(), txt = `I’m shopping Turkey on Nyasa202 for delivery to ${REG.ZW.city}. Every kilo on the ${wday(st.f.dep)} flight shares one cargo bill, so the more of us on it, the less we all pay. Join the flight: ${location.href.split('#')[0]}`;
  return `<a class="${cls}" href="https://wa.me/?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">${I('wa')}Bring someone onto this flight</a>`;
}
function poolBand() {
  if (!isZW() || S.dir !== 'tr') return '';
  const bk = bagKg(), st = poolState(bk), f = st.f;
  const lead = st.closed ? `This flight closed at <b class="num">${Math.round(st.kg)} kg</b>. Everyone on it gets <b>${usd2(st.back)}</b> back for every kilo, as credit on their next order.`
    : st.next ? `<b class="num">${st.toNext} kg</b> more and everyone on this flight gets <b>${usd2(st.nextBack)}</b> back per kilo${st.back ? `, up from ${usd2(st.back)}` : ''}.` : `Top rate reached. Everyone gets <b>${usd2(st.back)}</b> back per kilo.`;
  return `<section class="blk fp" id="pool">${head('Fill the flight, pay less', `Every parcel on the ${wday(f.dep)} Istanbul to ${REG.ZW.city} flight shares one cargo bill. The fuller it gets, the cheaper each kilo, and we give the difference back to everyone on board.`)}
    <div class="fp-card"><div class="fp-top"><span class="fp-rt"><b>IST</b><span class="fp-ln">${I('plane')}</span><b>HRE</b><span class="fp-dep">${wday(f.dep)}</span></span><span class="fp-cd">${st.closed ? `${I('check')}Closed` : `Bookings close in <b class="num" data-cd="flight">${countdown(f.cutoff)}</b>`}</span></div>
    ${poolBar(st, true)}
    <div class="fp-stats"><div><b class="num">${Math.round(st.kg)} kg</b><small>booked on this flight</small></div><div><b class="num">${usd2(st.back)}</b><small>back per kilo now</small></div><div><b class="num">${bk ? fmtKg(bk) : '0 kg'}</b><small>${bk ? 'from your bag, riding along' : 'from your bag so far'}</small></div></div>
    <p class="fp-lead">${lead}</p>
    <div class="fp-acts">${shareLink()}<button class="btn sec sm" data-a="poolhow">${I('info')}How it works</button></div></div></section>`;
}
function poolMini(t, c) {
  const st = poolState(t.kg), day = wday(st.f.dep).split(' ')[0];
  const txt = st.closed ? `This week’s flight has closed. Your ${fmtKg(t.kg)} joins the next one.` : st.next ? `Your ${fmtKg(t.kg)} rides ${day}’s flight. At ${st.next[0]} kg everyone gets money back: about ${usd2(st.nextBack * t.kg)} for you.` : `Your ${fmtKg(t.kg)} rides ${day}’s flight and gets about ${usd2(st.back * t.kg)} back.`;
  return `<div class="fp-mini">${poolBar(st, false)}<div class="fp-mtx">${I('plane')}<span>${txt}</span><button class="linkbtn" data-a="poolhow">How</button></div></div>`;
}
function poolAccount() {
  const os = S.orders.filter(o => o.region === 'ZW' && o.run), w = zwWallet(), st = poolState();
  return `<section class="panel fp-acct" id="flightpool"><h3>Flight Pool</h3><p>Money back from fuller flights. It comes off your next order on its own.</p><div class="fp-wallet"><b class="num">${usd2(w)}</b><small>credit ready to use</small></div>
    ${os.length ? os.slice(0, 5).map(o => { const c = runClosed(o), fk = c ? runFinalKg(o) : st.kg; return `<div class="sumrow"><span>${o.no} · ${fmtKg(o.kg)} on the ${dfmt(new Date(o.run + 'T12:00'), { weekday: 'short', day: 'numeric', month: 'short' })} flight</span><span class="num" style="color:var(--ink)">${c ? `${usd2(o.kg * backPerKg(rateAt(fk)))} back` : `Filling · ${Math.round(fk)} kg`}</span></div>`; }).join('') : '<p class="meta" style="margin:0">Your orders to Zimbabwe will show here with what each flight gave back.</p>'}
    <div style="margin-top:10px">${shareLink('btn sec sm')}</div></section>`;
}
function zwPoolAnswer() {
  const st = poolState(), s = S.set;
  return `Delivery to ${REG.ZW.city} is charged by weight: about ${usd2(s.frZw * s.zwShow / 100)} a kilo, from ${usd2(s.zwMinDel)} an order. Import duty is already in every price, so there’s nothing to pay at collection.\n\nEvery parcel on the ${wday(st.f.dep)} flight shares one cargo bill. It’s at **${Math.round(st.kg)} kg** now.${st.next ? ` At ${st.next[0]} kg everyone gets **${usd2(st.nextBack)} back per kilo** as credit on their next order.` : ` Everyone gets ${usd2(st.back)} back per kilo.`} Sharing the flight with friends fills it faster.`;
}

/* ---------- words for Zimbabwe: copy, the assistant, Shona and Ndebele ---------- */
function regLead() { return isZW() ? 'Priced in US dollars with import duty included. Delivery is by weight, and it gets cheaper as the flight fills.' : 'Priced in kwacha, with delivery included.'; }
function trustFirst(pickups) { return isZW() ? ['shield', 'Duty included', 'Nothing to pay at collection'] : ['truck', 'Delivery included', `Collect in ${pickups}`]; }
function quoteNote() { return isZW() ? 'the quote already includes import duty. Delivery is by weight at checkout' : 'the quote already includes delivery to your pickup point'; }
function payLine() { return isZW() ? 'You pay in US dollars. After you order, we send you how to pay on WhatsApp.' : 'You can pay with Airtel Money, TNM Mpamba or a bank transfer. After you order, we send you the details.'; }
function sourceLine() { return `Every item is checked and photographed by our team before it ships, and it’s covered by our returns policy. Orders travel on our weekly run to ${REG[S.region].name}.\n\n${isZW() ? 'Prices already include import duty, so there’s nothing to pay at collection.' : 'The price you see already includes delivery to your pickup point, so there’s nothing extra to work out.'}`; }
function rateLine(c) { return isZW() ? 'Every price is in US dollars with import duty included, and delivery is charged by weight at checkout. There’s nothing to convert and nothing extra at collection.' : `Every price is shown in ${CUR[c].name.toLowerCase()} with delivery to your pickup point included. There’s nothing to convert and no extra fees at collection: the price you see is the price you pay.`; }
function zwRules() {
  if (!isZW()) return ''; const s = S.set;
  return `\nPrices are in US dollars and include import duty. Delivery is charged by weight at checkout (about ${usd2(s.frZw * s.zwShow / 100)} a kilo, from ${usd2(s.zwMinDel)} an order), and everyone on a flight gets money back as it fills (the Flight Pool). Payments: EcoCash, InnBucks, Omari, OneMoney, ZimSwitch bank cards, Visa or Mastercard, or US dollar cash at a pickup point. Shop Turkey delivers to Zimbabwe today and the other stores are coming soon. Say coming soon; never talk about routes, testing or where products come from. If the shopper writes in Shona or Ndebele, answer simply in that language.`;
}
Object.assign(CHI, { shangu: ['shoe', 'sneaker', 'sandal', 'heel', 'boot'], bhutsu: ['shoe', 'boot', 'sneaker'], rokwe: ['dress', 'gown'], hembe: ['shirt', 'blouse', 'top'], bhurukwa: ['trouser', 'pant', 'jean'], jasi: ['jacket', 'coat', 'blazer'], bhegi: ['bag', 'handbag', 'backpack'], tauro: ['towel'], mafuta: ['oil', 'lotion', 'cream'],
  izicathulo: ['shoe', 'sneaker', 'sandal', 'heel', 'boot'], ingubo: ['dress', 'gown'], ihembe: ['shirt', 'blouse'], ibhatshi: ['jacket', 'coat'], isikhwama: ['bag', 'handbag', 'backpack'], ithawula: ['towel'] });
['ndinoda', 'ndipeiwo', 'ndapota', 'ndatenda', 'mhoro', 'makadii', 'dzechikoro', 'yechikoro', 'zvechikoro', 'dzevana', 'zvevana', 'kwemwana', 'ngifuna', 'ngicela', 'ngiyabonga', 'salibonani', 'zesikolo', 'kwabantwana', 'amai', 'baba', 'umama', 'ubaba', 'chipo', 'isipho', 'chikoro', 'isikolo', 'vana', 'abantwana', 'mukadzi', 'murume'].forEach(w => ASTOP.add(w));
const _askParse12 = askParse;
askParse = function (q) {
  const o = _askParse12(q), t = o.t;
  if (!o.aud) { if (/\b(amai|mai|umama|mukadzi|sisi|ambuya|ugogo)\b/.test(t)) o.aud = 'her'; else if (/\b(baba|ubaba|murume|sekuru|umkhulu)\b/.test(t)) o.aud = 'him'; else if (/chikoro|isikolo/.test(t)) o.aud = 'school'; else if (/\b(vana|dzevana|zvevana|mwana|abantwana|umntwana|kwabantwana)\b/.test(t)) o.aud = 'kids'; }
  if (/\b(chipo|isipho)\b/.test(t)) o.gift = true;
  return o;
};
const _askIntent12 = askIntent;
askIntent = function (o) { if (/^\s*(mhoro|makadii|mangwanani|masikati|manheru|salibonani|sawubona|livukile)[\s!.?]*$/.test(o.t)) return 'hello'; if (/^\s*(ndatenda|ngiyabonga|siyabonga)/.test(o.t)) return 'thanks'; return _askIntent12(o); };

/* ---------- switching country: every tab follows ---------- */
function setRegion(v) {
  if (!REG[v] || v === S.region) { closePop(); return; }
  const was = S.region, had = S.cart.tr.length;
  S.bags[was] = S.cart.tr; S.region = v; S.cart.tr = (S.bags[v] || []).filter(l => { const p = byId(l.id); return p && regOK(p); }); delete S.bags[v];
  applyRegion(); S.filters = {}; S.catSel = null; save(); zwSave(); closePop();
  if (['pay'].includes(S.view)) nav('home'); else if (S.view === 'listing' && S.arg && S.arg.kind === 'cat' && !live('tr').some(p => p.cat === S.arg.cat)) nav('home'); else render();
  window.scrollTo(0, 0); buzz('medium');
  toast(v === 'ZW' ? `Delivering to Zimbabwe. Prices in US dollars, duty included.${had ? ' Your Malawi bag is kept for later.' : ''}` : `Delivering to Malawi. Prices in kwacha.${had ? ' Your Zimbabwe bag is kept for later.' : ''}`, 'globe');
}
let ZWN = 'ZA';
function zwSoon(k) { ZWN = k; const on = S.notify.includes('zw-' + k); toast(on ? `Shop ${HUBS[k].name} is coming soon to ${REG.ZW.name}. You’re on the list.` : `Shop ${HUBS[k].name} is coming soon to ${REG.ZW.name}`, 'clock', on ? undefined : { label: 'Notify me', a: 'zwnotify' }); buzz('light'); }
const _setHub12 = setHub;
setHub = function (v, keepQ, el) { if (isZW() && HUBS[v] && !hubLive(v)) { zwSoon(v); return; } return _setHub12(v, keepQ, el); };
const _setDir12 = setDir;
setDir = function (d, keepQ) { if (isZW() && d === 'mw') { toast('Taste of Home sends Malawian goods abroad. It isn’t part of Zimbabwe delivery yet.', 'info'); return; } return _setDir12(d, keepQ); };
const _addToCart12 = addToCart;
addToCart = function (id, ...a) { const p = byId(id); if (p && !regOK(p)) { zwSoon(hubOf(p)); return; } return _addToCart12(id, ...a); };
const _preloadHubs12 = preloadHubs;
preloadHubs = function () { if (isZW()) return; return _preloadHubs12(); };
const _hubBar12 = hubBar;
hubBar = function () {
  _hubBar12(); const hb = $('#hubbar'); if (!hb || hb.hidden) return;
  $$('.hubs button', hb).forEach(b => { const k = b.dataset.v, lock = !hubLive(k), sm = b.querySelector('small'); b.classList.toggle('zlock', lock); if (sm) { if (sm.dataset.t == null) sm.dataset.t = sm.textContent; sm.textContent = lock ? 'Coming soon' : sm.dataset.t; } });
};
const _renderHeader12 = renderHeader;
let FBLURB = null;
renderHeader = function () {
  document.body.dataset.region = S.region; _renderHeader12(); if (isZW()) { const b = $('#catnav [data-v=sell]'); if (b) b.remove(); }
  const fb = $('#fblurb'); if (fb) { if (FBLURB == null) FBLURB = fb.innerHTML; fb.innerHTML = isZW() ? 'Turkish fashion, home and beauty for Zimbabwe, priced in US dollars with duty included. Delivering to Malawi and Zimbabwe.' : FBLURB; }
};
const _regionPop12 = regionPop;
regionPop = function () {
  _regionPop12(); const el = $('#regpop'); if (!el || S.dir !== 'tr') return;
  const old = el.querySelector('.reg button[disabled]'); if (old) old.remove();
  const regs = Object.entries(REG).map(([k, r]) => `<button data-a="setregion" data-v="${k}" aria-pressed="${S.region === k}">${flag(k)}<span><b>${r.name}${r.status === 'pilot' ? ' <span class="tag acc">New</span>' : ''}</b><small>${k === 'ZW' ? 'US dollars · Shop Turkey for now' : 'Kwacha · Shop Turkey for now'}</small></span>${S.region === k ? I('check') : ''}</button>`).join('');
  el.insertAdjacentHTML('afterbegin', `<div><h4>Deliver to</h4></div><div class="reg regs">${regs}<p class="meta">${LATER.join(' and ')} coming later</p></div>`);
  el.querySelectorAll('.reg [data-a=sethub]').forEach(b => { const k = b.dataset.v, sm = b.querySelector('small'); if (!isZW() || !sm) return; if (hubLive(k)) { const rn = REG.ZW.runs[k]; sm.textContent = `${HUBS[k].city} to ${REG.ZW.city} · weekly flight · ${rn ? rn.arr.join('–') : HUBS[k].arr.join('–')} days`; } else { sm.textContent = 'Coming soon'; b.classList.add('zlock'); } });
  if (isPhone()) el.style.top = Math.max(12, Math.min(parseFloat(el.style.top) || 0, innerHeight - el.offsetHeight - 16)) + 'px';
};
const _pmExtras12 = pmExtras;
pmExtras = function (p) {
  const h = _pmExtras12(p); if (!isZW() || !p || p.dir !== 'tr') return h;
  if (!regOK(p)) return `<div class="nbnote late">${I('info')}<span>${p.kg > (S.set.zwMaxKg || 99) ? `This one isn’t available for delivery to ${REG.ZW.name}.` : `Shop ${HUBS[hubOf(p)].name} is coming soon to ${REG.ZW.name}.`}</span></div>`;
  const z = unit(p).zw;
  return `<div class="zwpm">${I('box')}<span>About ${fmtKg(z.kg)}. Import duty is in the price. Delivery to ${REG.ZW.city} adds about ${usd2(z.shown)}, and the fuller the flight, the more comes back.</span><button class="linkbtn" data-a="poolhow">How</button></div>` + h;
};
const _payView12 = payView;
payView = function (code) {
  const o = payDecode(code), r0 = S.region; if (!o || !REG[o.r] || o.r === 'MW') return _payView12(code);
  S.region = o.r;
  try {
    let h = _payView12(code); const c = ['USD', 'GBP', 'EUR', 'ZAR'].includes(PAYCUR) ? PAYCUR : 'USD';
    const z = zwPayTotal(o, c);
    h = h.replace(/<span>Delivery to ([^<]*) pickup<\/span><span>Included<\/span>/, `<span>Delivery to $1 by weight, duty included</span><span class="num">${fmt(z.del, c)}</span>`).replace(`<span>Total</span><span class="num">${fmt(z.sub, c)}</span>`, `<span>Total</span><span class="num">${fmt(z.tot, c)}</span>`).replace(`Pay ${fmt(z.sub, c)} by card`, `Pay ${fmt(z.tot, c)} by card`);
    return h;
  } finally { S.region = r0; }
};
function zwPayTotal(o, c) { const lines = (o.i || []).map(([id, ci, size, qty]) => [byId(id), Math.max(1, qty || 1)]).filter(x => x[0]); const sub = rnd(lines.reduce((a, [p, q]) => a + lineAmt(p, q, c).amt, 0), c), kg = lines.reduce((a, [p, q]) => a + p.kg * q, 0), del = cv(Math.max(S.set.zwMinDel, kg * S.set.frZw * S.set.zwShow / 100), c); return { sub, del, tot: rnd(sub + del, c) }; }
const _paynow12 = H.paynow;
H.paynow = el => { const o = payDecode(el.dataset.v); if (!o || o.r !== 'ZW') return _paynow12(el); const r0 = S.region; S.region = 'ZW'; try { _paynow12(el); if (PAY) { const c = PAYCUR; PAY.amt = fmt(zwPayTotal(o, c).tot, c); payRender(); } } finally { S.region = r0; } };
const _askpay12 = H.askpay;
H.askpay = (...a) => { if (isZW() && !AP && mem.get('apn', null) == null) AP = { n: REG.ZW.who.split(' ')[0], to: '', m: '' }; return _askpay12(...a); };
const _money12 = money;
money = function (o) { if (!o || !o.example || !o.region || o.region === S.region) return _money12(o); const r0 = S.region; S.region = o.region; try { return _money12(o); } finally { S.region = r0; } };
const _render12 = render;
render = function (quiet) {
  _render12(quiet);
  if (!isZW()) return;
  if (S.view === 'sell') $('#main').innerHTML = `<div class="wrap"><div class="empty" style="margin-top:30px"><h3>Selling to Zimbabwe opens after the pilot</h3><p>We’re starting with Shop Turkey. If you already sell to Zimbabwe from abroad, tell us on WhatsApp and we’ll call you first.</p><button class="btn pri sm" data-a="go" data-v="home">Back to the store</button></div></div>`;
  if (S.view === 'account') { const a = $('#orders'); if (a && !$('#flightpool')) a.insertAdjacentHTML('beforebegin', poolAccount()); }
};
EX.push({ no: 'NY-24813', dir: 'tr', region: 'ZW', who: 'Rutendo M.', where: 'Harare, Avondale', items: [['tr-scubadress', 1, 'M', 0], ['tr-towels', 1, null, 0]], cur: 'USD', method: 'EcoCash USD', status: 0, ago: 0, example: true, at: Date.now() - 2 * 36e5 },
  { no: 'NY-24809', dir: 'tr', region: 'ZW', who: 'Sipho N., paying from Leeds', where: 'Bulawayo, CBD', items: [['tr-suitnavy', 1, '50', 0]], cur: 'USD', method: 'Card', status: 1, ago: 1, example: true, at: Date.now() - 30 * 36e5 });


const ZW_SAMPLES = ['tr-scubadress', 'tr-suitnavy', 'tr-whiteshirt', 'tr-towels', 'tr-teapot', 'tr-shawl', 'tr-duvet', 'tr-niacinamide'];
function zimHub() {
  const s = S.set, fl = (k, l, st = 1) => `<div class="fld"><label for="set-${k}">${l}</label><input id="set-${k}" type="number" step="${st}" min="0" data-set="${k}" value="${s[k]}"></div>`;
  return `<div class="hub-grid zim"><div class="panel"><h3>Zimbabwe pricing</h3><p>Internal only. Shoppers in Zimbabwe see US dollar prices with duty included, and delivery by weight. They never see these inputs.</p>
      <div class="lbl" style="margin-top:6px">Lira to dollar</div><p class="meta" style="margin:0 0 8px">Uses the official rate: ₺50.85 to $1 on 1 Dec 2026. The lira slides about 1% a month, so update it every Monday.</p>
      <div class="set-grid">${fl('zwUsdTry', 'Official ₺ per $1', 0.01)}${fl('mkZw', 'Margin on product cost, %')}${fl('zwMinKeep', 'Never keep less than, % of what they pay')}</div>
      <div class="lbl" style="margin-top:16px">Freight to Harare</div>
      <div class="set-grid">${fl('frZw', 'Your freight cost, $/kg', 0.5)}${fl('zwShow', 'Shopper pays at checkout, % of it')}${fl('zwBake', 'Built into prices, % of it')}<div class="fld"><label for="zabs">Your margin absorbs</label><input id="zabs" disabled></div></div>
      <div class="zsplit" id="zsplit"></div>
      <div class="lbl" style="margin-top:16px">Delivery and payments</div><div class="set-grid">${fl('zwMinDel', 'Minimum delivery per order, $', 0.5)}${fl('zwDoor', 'Door delivery, Harare and Bulawayo, $', 0.5)}${fl('zwDoorFree', 'Free door delivery over, $', 5)}${fl('zwBus', 'Coach parcel to other towns, $', 0.5)}${fl('zwFee', 'Payment fees to cover, %', 0.1)}</div>
      <div class="lbl" style="margin-top:16px">ZIMRA duty</div>
      <div class="toggle"><span><b>My $/kg rate already covers duty and clearance</b><small>${s.zwDutyIn ? 'Prices add nothing for duty.' : 'Prices add duty at private-import rates, then VAT.'}</small></span><button class="switch" role="switch" data-a="zwduty" aria-checked="${!!s.zwDutyIn}" aria-label="Freight rate covers duty"></button></div>
      ${s.zwDutyIn ? '' : `<div class="set-grid" style="margin-top:10px">${fl('zwDuty', 'Duty, %')}${fl('zwDutyKg', 'Clothing, extra $/kg', 0.5)}${fl('zwVat', 'VAT, %', 0.1)}</div>`}
      <p class="meta" style="margin:10px 0 0">ZIMRA charges private imports 40% on most goods, plus $3 a kilo on clothing and $1 a pair on shoes, then 15.5% VAT on the total. Online purchases don’t get the gift rebate. Ask your cargo agent exactly what their $17 covers.</p></div>
    <div class="panel" id="zpv"></div></div>
    <div class="hub-grid" style="margin-top:14px"><div class="panel"><h3>Stores open to Zimbabwe</h3><p>Turn a store on once its route to Harare is tested. Zimbabwe shoppers only see open stores.</p>
      ${Object.entries(HUBS).map(([k, h]) => `<div class="toggle"><span style="display:flex;gap:10px;align-items:center">${flag(k)}<span><b>Shop ${h.name}</b><small style="display:block">${S.zwLive[k] ? 'Live for Zimbabwe' : 'Hidden from Zimbabwe'}</small></span></span><button class="switch" role="switch" data-a="zwlive" data-v="${k}" aria-checked="${!!S.zwLive[k]}" aria-label="Open Shop ${h.name} to Zimbabwe"></button></div>`).join('')}</div>
      <div class="panel"><h3>Flight Pool</h3><p>Air cargo gets cheaper per kilo at weight breaks. When a flight passes one, everyone on it gets part of the saving back as credit.</p>
      <div class="set-grid">${fl('zwT1', 'Break 1, kg', 10)}${fl('zwR1', 'Rate there, $/kg', 0.5)}${fl('zwT2', 'Break 2, kg', 10)}${fl('zwR2', 'Rate there, $/kg', 0.5)}${fl('zwT3', 'Break 3, kg', 10)}${fl('zwR3', 'Rate there, $/kg', 0.5)}${fl('zwPoolShare', 'Share of the saving given back, %')}</div>
      <div id="zpool"></div><p class="meta" style="margin:8px 0 0">Ask your cargo agent for their weight breaks. Other shoppers’ kilos are simulated in this prototype.</p></div></div>
    <div class="panel" style="margin-top:14px"><h3>Payments to set up</h3><p>One local gateway covers most of Zimbabwe. Start with cards and cash while the local account is opened.</p>
      <div class="zpay">${[['Paynow, or Smile and Pay', 'EcoCash, InnBucks, Omari, OneMoney, ZimSwitch cards, Visa and Mastercard through one account. Needs a Zimbabwean company or a local partner to collect.'], ['US dollar cash', 'At the Harare and Bulawayo pickup points, before the Monday cutoff. Still how many people prefer to pay.'], ['Cards from abroad', 'Family abroad pay for you through the ask-to-pay link. No local account needed.'], ['Later: Mukuru', 'Many families already send money home through Mukuru. A partnership would let them pay for a bag the same way.']].map(([b, t]) => `<div><b>${b}</b><span>${t}</span></div>`).join('')}</div></div>`;
}
function zimPreview() {
  const el = $('#zpv'); if (!el) return; const r0 = S.region; S.region = 'ZW';
  try {
    const s = S.set, absorb = Math.max(0, 100 - s.zwShow - s.zwBake);
    const keep = 1 - s.zwFee / 100, rows = ZW_SAMPLES.map(byId).filter(Boolean).map(p => { const u = unit(p), z = u.zw, pr = u.price, net = pr * keep + z.shown - u.src - z.frT - z.duty; return { p, u, z, pr, net, m: net / (pr + z.shown) }; });
    const avg = rows.reduce((a, r) => a + r.m, 0) / (rows.length || 1);
    el.innerHTML = `<h3>Live economics</h3><p>What a Zimbabwe shopper pays and what you keep, per item, at these numbers.</p>
      <div class="tbl-wrap"><table class="tbl ztbl"><thead><tr><th>Item</th><th class="num">Your cost</th><th class="num">Shopper pays</th><th class="num">You keep</th></tr></thead><tbody>
      ${rows.map(({ p, u, z, pr, net, m }) => `<tr><td><b>${esc(p.name)}</b><div class="dirt">₺${p.base.toLocaleString('en-GB')} · ${fmtKg(z.kg)}${z.frT > u.src ? ' · <span class="chg-up">freight costs more than the item</span>' : ''}</div></td><td class="num">${usd2(u.src + z.frT + z.duty)}<div class="dirt">${usd2(u.src)} + ${usd2(z.frT)} freight${z.duty ? ` + ${usd2(z.duty)} duty` : ''}</div></td><td class="num"><b>${usd2(pr + z.shown)}</b><div class="dirt">${usd2(pr)} + ${usd2(z.shown)} delivery</div></td><td class="num ${net < 0 ? 'chg-up' : ''}"><b>${usd2(net)}</b><div class="dirt">${Math.round(m * 100)}%${p.deal ? ` · in a −${p.deal}% deal ${usd2(z.net)}` : ''}</div></td></tr>`).join('')}</tbody></table></div>
      <div class="zsum"><div><b class="num">${Math.round(avg * 100)}%</b><small>average you keep at full price, of what the shopper pays</small></div><div><b class="num">${usd2(s.frZw * s.zwShow / 100)}</b><small>a kilo shown at checkout, instead of ${usd2(s.frZw)}</small></div><div><b class="num">${usd2(s.frZw * absorb / 100)}</b><small>a kilo your margin absorbs</small></div></div>
      <div class="note" style="margin-top:10px">${I('shield')}<span>Prices end in .99 and round up. Flash deals are real discounts, so they earn less, but never drop below cost plus 5%. Heavy, cheap items cost more to fly than to buy: keep the Zimbabwe range light.</span></div>`;
    const zb = $('#zabs'); if (zb) zb.value = `${absorb}% · ${usd2(s.frZw * absorb / 100)}/kg`;
    const sp = $('#zsplit'); if (sp) sp.innerHTML = `<span style="--w:${s.zwShow}%" class="z1">Checkout ${s.zwShow}%</span><span style="--w:${s.zwBake}%" class="z2">Prices ${s.zwBake}%</span><span style="--w:${absorb}%" class="z3">${absorb ? `Margin ${absorb}%` : ''}</span>`;
    const zp = $('#zpool'); if (zp) { const st = poolState(); zp.innerHTML = `<div class="fp-team">${poolBar(st, true)}<div class="sumrow"><span>${wday(st.f.dep)} flight · ${st.closed ? 'closed' : 'filling'}</span><span class="num" style="color:var(--ink)">${Math.round(st.kg)} kg · ${usd2(st.rate)}/kg · ${usd2(st.back)}/kg back</span></div>${st.closed ? `<button class="btn sec sm" data-a="zwreopen">${I('refresh')}Reopen this flight</button>` : `<button class="btn sec sm" data-a="zwclose">${I('check')}Close this flight now (demo)</button>`}</div>`; }
  } finally { S.region = r0; }
}
const _renderPreview12 = renderPreview;
renderPreview = function () { _renderPreview12(); zimPreview(); };

Object.assign(H, {
  setregion: el => setRegion(el.dataset.v),
  zwnotify: () => { const k = 'zw-' + ZWN; if (!S.notify.includes(k)) { S.notify.push(k); save(); } toast(`We’ll let you know the day Shop ${HUBS[ZWN].name} opens in Zimbabwe`, 'bell'); },
  zwduty: () => { S.set.zwDutyIn = S.set.zwDutyIn ? 0 : 1; save(); render(true); },
  zwlive: el => { const k = el.dataset.v; S.zwLive[k] = !S.zwLive[k]; if (!Object.values(S.zwLive).some(Boolean)) S.zwLive.TR = true; zwSave(); render(true); toast(`Shop ${HUBS[k].name} is ${S.zwLive[k] ? 'now open' : 'hidden'} for Zimbabwe shoppers`, 'globe'); },
  zwclose: () => { const st = poolState(); S.poolClosed[st.key] = Math.round(st.kg); zwSave(); render(true); toast(`Flight closed at ${Math.round(st.kg)} kg. Everyone on it gets ${usd2(backPerKg(rateAt(st.kg)))} a kilo back.`, 'check'); },
  zwreopen: () => { const st = poolState(); delete S.poolClosed[st.key]; zwSave(); render(true); },
  poolhow: () => {
    const T = poolTiers(), st = poolState(bagKg());
    $('#sheet').innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co fp-how"><span class="eyebrow">${I('plane')}Flight Pool</span><h2>The fuller the flight, the less you pay</h2>
      ${poolBar(st, true)}
      <ol><li><b>Everyone shares one plane.</b> Every order to ${REG.ZW.city} that week flies together, and the cargo is paid by the kilo.</li>
      <li><b>Fuller flights cost less per kilo.</b> The rate drops at ${T.slice(1).map(t => t[0] + ' kg').join(', ').replace(/, ([^,]*)$/, ' and $1')}.</li>
      <li><b>You get the difference back.</b> When the flight closes, everyone on it gets credit for every kilo they sent, up to ${usd2(backPerKg(T[T.length - 1][1]))} a kilo. It comes off your next order on its own.</li>
      <li><b>Bring people on board.</b> Every kilo a friend adds lowers the cost for you too.</li></ol>
      <div class="fp-acts">${shareLink()}</div></div>`;
    showModal('narrow'); buzz('light');
  }
});


/* ===================== 11. v13: price check, members, Taste of Home for Zimbabwe, Ask Nyasa mark ===================== */

Object.assign(IC, {
  gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.2-2.6-4.6-3.6-5.2-1.6C6.2 7.4 9.4 7 12 7zM12 7c1.2-2.6 4.6-3.6 5.2-1.6.6 2-2.6 1.6-5.2 1.6z',
  wa: 'M4 20l1.2-3.6A8 8 0 1 1 8.4 19zM9 9.2c0 3 2.6 5.6 5.8 5.8l1.2-1.4-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z',
  coins: 'M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v5c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5'
});
S.ovr = mem.get('ovr', {});
const ORIG = {};
const origOf = id => { if (!ORIG[id]) { const p = byId(id); ORIG[id] = { base: BASE0[id], kg: p ? p.kg : 0 }; } return ORIG[id]; };
const _applyFlags13 = applyFlags;
applyFlags = function () { _applyFlags13(); for (const [id, o] of Object.entries(S.ovr || {})) { const p = byId(id); if (!p) continue; origOf(id); if (o.base > 0) p.base = o.base; if (o.kg > 0) p.kg = o.kg; } };
applyFlags();
DEF.zwMaxKg = 3;
if (S.set.zwMaxKg == null) { S.set.zwMaxKg = 3; save(); }
const zwHeavy = p => !!(p && p.dir === 'tr' && p.kg > (S.set.zwMaxKg || 99));
if (isZW()) { const n = S.cart.tr.length; S.cart.tr = S.cart.tr.filter(l => regOK(byId(l.id))); if (S.cart.tr.length !== n) save(); }
/* Taste of Home is open to browse from Zimbabwe: it shows a Zimbabwe coming-soon page */
setDir = function (d, keepQ) { return _setDir12(d, keepQ); };
const WANTS_MW = WANTS.slice(), WANTS_ZW = ['Maputi', 'Dovi', 'Mufushwa', 'Kapenta', 'Rapoko meal', 'Mazhanje jam', 'Crafts', 'Fabric'];
const _openWaitlist13 = openWaitlist;
openWaitlist = function (k) { WANTS.splice(0, WANTS.length, ...(isZW() ? WANTS_ZW : WANTS_MW)); return _openWaitlist13(k); };

/* ---------- members: join once with a WhatsApp number, keep everything on every device ---------- */
S.me = S.me || {};
S.me.collectors = S.me.collectors || []; S.me.wishAt = S.me.wishAt || {};
const isMember = () => !!(S.me && S.me.joined);
const initials = n => String(n || '').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'N';
const lifeUsd = () => S.orders.filter(o => o.mine).reduce((a, o) => a + (o.usd || 0), 0);
const TIERS = [['Member', 0, 'Faster checkout, price-drop alerts and order tracking on any device'], ['Silver', 150, 'Free door delivery once a month'], ['Gold', 500, 'Flash deals a day early, and requests quoted first']];
function tierOf(usd = lifeUsd()) { let i = 0; TIERS.forEach((t, k) => { if (usd >= t[1]) i = k; }); return i; }
function refAmt() { const c = curNow('tr'); return fmt(nicePrice(cv(5, c)), c); }
function walletUsd() { return (isZW() ? zwWallet() : 0) + (S.me.credit || 0); }
let JN = null;
function openJoin(pre = {}) {
  JN = { step: 0, name: pre.name || S.me.name || '', wa: pre.wa || S.me.wa || '', code: String(100000 + Math.floor(Math.random() * 899999)), typed: '', err: {}, from: pre.from || '' };
  renderJoin(); showModal('narrow'); buzz('light');
}
function renderJoin() {
  const j = JN, x = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button>`, r = REG[S.region], e = k => j.err[k] ? `<span class="err">${j.err[k]}</span>` : '';
  if (j.step === 0) {
    $('#sheet').innerHTML = `${x}<form class="co jn" data-form="join" novalidate><div><span class="eyebrow">${I('user')}Your Nyasa202 account</span><h2>Join in under a minute</h2><p class="meta" style="margin:6px 0 0">One number, no password. We send a code by SMS or WhatsApp.</p></div>
      <ul class="jn-perks">${[['bag', 'Track orders on any device'], ['heart', 'Price-drop alerts on things you save'], ['user', 'Save who collects for you'], ['gift', `Give friends ${refAmt()}, get ${refAmt()}`]].map(([ic, t]) => `<li>${I(ic)}<span>${t}</span></li>`).join('')}</ul>
      <div class="fields"><div class="fld wide"><label for="jn-name">Your name</label><input id="jn-name" data-jn="name" autocomplete="name" value="${esc(j.name)}" placeholder="${esc(r.who)}">${e('name')}</div>
      <div class="fld wide"><label for="jn-wa">WhatsApp or mobile number</label><input id="jn-wa" data-jn="wa" type="tel" inputmode="tel" autocomplete="tel" value="${esc(j.wa)}" placeholder="${esc(r.phone)}">${e('wa')}</div></div>
      <button class="btn pri full press" type="submit">${I('send')}Send my code</button><p class="meta" style="margin:0;text-align:center;justify-content:center">Test mode. Nothing is sent.</p></form>`;
  } else if (j.step === 1) {
    $('#sheet').innerHTML = `${x}<div class="co jn"><div><span class="eyebrow">${I('lock')}Check your phone</span><h2>Enter the 6-digit code</h2><p class="meta" style="margin:6px 0 0">Sent to ${esc(j.wa)}. <button class="linkbtn" data-a="jnback">Change number</button></p></div>
      <div class="otp" id="otp" aria-label="One-time code">${[0, 1, 2, 3, 4, 5].map(i => `<span class="${i < j.typed.length ? 'on' : ''} ${i === j.typed.length ? 'cur' : ''}">${j.typed[i] || ''}</span>`).join('')}</div>
      <div class="note">${I('info')}<span>Test mode: your phone would fill this in on its own. Here it fills itself in a second.</span></div></div>`;
  } else {
    const t = TIERS[tierOf()];
    $('#sheet').innerHTML = `${x}<div class="co jn"><div class="wait">${OKMARK}<h2 style="padding:0">Welcome, ${esc(S.me.name.split(' ')[0])}</h2><p class="meta" style="margin:0;display:block;text-align:center">You’re member ${esc(S.me.id)}. ${t[2]}.</p></div>
      <button class="btn pri full press" data-a="jndone">${I('user')}See my account</button></div>`;
  }
}
function joinSubmit() {
  const j = JN; j.name = ($('#jn-name') || {}).value || j.name; j.wa = ($('#jn-wa') || {}).value || j.wa; j.err = {};
  if (j.name.trim().length < 2) j.err.name = 'Add your name'; if (j.wa.replace(/\D/g, '').length < 9) j.err.wa = `Use a full number, like ${REG[S.region].phone}`;
  if (Object.keys(j.err).length) { renderJoin(); buzz('error'); return; }
  j.step = 1; renderJoin(); buzz('light');
  let k = 0; const tick = () => { if (!JN || JN.step !== 1 || !$('#modal').classList.contains('open')) return; JN.typed = JN.code.slice(0, ++k); renderJoin(); buzz('light'); if (k < 6) setTimeout(tick, 130); else setTimeout(joinDone, 420); };
  setTimeout(tick, 900);
}
function joinDone() {
  const j = JN; if (!j) return;
  S.me = { ...S.me, name: j.name.trim(), wa: j.wa.trim(), joined: S.me.joined || Date.now(), id: S.me.id || 'NY' + String(Math.floor(10000 + Math.random() * 89999)), ref: S.me.ref || (j.name.trim().split(' ')[0].toUpperCase().replace(/[^A-Z]/g, '').slice(0, 8) + String(Math.floor(10 + Math.random() * 89))) };
  S.wish.forEach(id => { if (S.me.wishAt[id] == null) { const p = byId(id); if (p) S.me.wishAt[id] = unit(p).deal; } });
  save(); j.step = 2; renderJoin(); renderHeader(); confetti(); buzz('success');
}

/* the account page: member card, quick links, saved with price drops, who collects, invites */
function memberHead() {
  if (!isMember()) return `<section class="join-card fade-in"><div class="jc-copy"><span class="eyebrow">${I('user')}Your account</span><h1>Shop faster with an account</h1><p>Track every order on any device, get told when saved things get cheaper, and keep a list of who collects for you.</p>
    <div class="ctas"><button class="btn pri press" data-a="join">${I('user')}Join with your number</button><span class="meta">No password · under a minute</span></div></div>
    <div class="jc-art" aria-hidden="true"><div class="mc mc-ghost"><span class="mc-logo">${logoSVG()}</span><b>Your name here</b><small>Member since today</small></div></div></section>`;
  const usd = lifeUsd(), ti = tierOf(usd), t = TIERS[ti], nx = TIERS[ti + 1], c = curNow('tr'), w = Math.max(0, walletUsd());
  const since = new Date(S.me.joined).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  return `<section class="mem fade-in"><div class="mc mc-${t[0].toLowerCase()}"><span class="mc-logo">${logoSVG()}</span><span class="mc-tier">${t[0]}</span><b>${esc(S.me.name)}</b><small>Member ${esc(S.me.id)} · since ${since}</small>
      ${nx ? `<div class="mc-bar"><i style="width:${Math.min(100, (usd - t[1]) / (nx[1] - t[1]) * 100)}%"></i></div><small class="mc-next">${fmt(cv(Math.max(0, nx[1] - usd), c), c)} more for ${nx[0]}: ${nx[2].toLowerCase()}</small>` : '<small class="mc-next">Top tier. Thank you.</small>'}</div>
    <div class="mem-side"><div class="mem-stats"><div><b class="num">${fmt(w > 0 ? cv(w, c) : 0, c)}</b><small>credit to spend</small></div><div><b class="num">${S.orders.filter(o => o.mine && o.status < 5).length}</b><small>on the way</small></div><div><b class="num">${S.wish.length}</b><small>saved</small></div></div>
      <nav class="acct-nav" aria-label="Account sections">${[['orders', 'Orders'], ['saved', 'Saved'], ['people', 'Who collects'], ['invite', 'Invite'], ['fit', 'Sizes'], ['feed', 'Settings']].map(([k, n]) => `<button class="chip" data-a="acctgo" data-v="${k}">${n}</button>`).join('')}</nav></div></section>`;
}
function savedPanel() {
  if (!isMember() && !S.wish.length) return '';
  const c = curNow('tr'), L = S.wish.map(byId).filter(p => p && p.dir === 'tr' && regOK(p));
  const drops = L.filter(p => S.me.wishAt[p.id] != null && unit(p).deal < S.me.wishAt[p.id] - .005);
  return `<section class="panel" id="saved"><h3>Saved</h3><p>${drops.length ? `${drops.length === 1 ? 'One thing you saved is' : `${drops.length} things you saved are`} cheaper now.` : isMember() ? 'We’ll tell you when anything here gets cheaper.' : 'Join to get told when these get cheaper.'}</p>
    ${L.length ? `<div class="sv-row">${L.slice(0, 12).map(p => { const now = cv(unit(p).deal, c), was = S.me.wishAt[p.id] != null ? cv(S.me.wishAt[p.id], c) : null, dn = was != null && now < was; return `<button class="sv-it" data-a="open" data-id="${p.id}"><span class="th">${photo(p, 0)}</span><b>${esc(p.name)}</b><span class="num">${fmt(now, c)}${dn ? ` <span class="sv-dn">${I('down')}${fmt(rnd(was - now, c), c)}</span>` : ''}</span></button>`; }).join('')}</div>` : `<div class="empty" style="padding:14px 0 4px"><p>Tap the heart on anything to keep it here.</p></div>`}
    ${isMember() ? `<div class="toggle"><span><b>Price-drop alerts</b><small>A WhatsApp message when something you saved gets cheaper.</small></span><button class="sw-t" role="switch" aria-checked="${S.me.dropAlerts !== false}" data-a="tdrop" aria-label="Price-drop alerts"></button></div>` : ''}</section>`;
}
function peoplePanel() {
  if (!isMember()) return '';
  const L = S.me.collectors, f = S.cf || {};
  return `<section class="panel" id="people"><h3>Who collects for you</h3><p>Family or friends who pick up at the pickup point. Choose one at checkout and they get the collection SMS.</p>
    ${L.length ? `<div class="pp-list">${L.map((x, i) => `<div class="pp"><span class="av-mini">${esc(initials(x.name))}</span><span><b>${esc(x.name)}</b><small>${esc(x.rel)} · ${esc(x.phone)}</small></span><button class="ib sm" data-a="ppdel" data-i="${i}" aria-label="Remove ${esc(x.name)}">${I('trash')}</button></div>`).join('')}</div>` : ''}
    <form class="fields pp-add" data-form="collector" novalidate><div class="fld"><label for="pp-name">Name</label><input id="pp-name" value="${esc(f.name || '')}" placeholder="${isZW() ? 'Rudo Moyo' : 'Grace Banda'}"></div><div class="fld"><label for="pp-phone">Phone</label><input id="pp-phone" type="tel" value="${esc(f.phone || '')}" placeholder="${esc(REG[S.region].phone)}"></div>
      <div class="fld"><label for="pp-rel">They are your</label><select id="pp-rel">${['Mum', 'Dad', 'Sister', 'Brother', 'Partner', 'Friend', 'Driver', 'Colleague'].map(x => `<option ${f.rel === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div><div class="fld" style="align-content:end"><button class="btn sec" type="submit">${I('plus')}Add</button></div></form>${f.err ? `<span class="err">${f.err}</span>` : ''}</section>`;
}
function invitePanel() {
  if (!isMember()) return '';
  const txt = `I shop on Nyasa202: fashion, home and beauty from abroad, collected near you. Use my code ${S.me.ref} and you get ${refAmt()} off your first order. ${location.href.split('#')[0]}`;
  return `<section class="panel" id="invite"><h3>Give ${refAmt()}, get ${refAmt()}</h3><p>Friends get ${refAmt()} off their first order. You get ${refAmt()} credit when it ships.</p>
    <div class="ref"><span class="ref-code mono">${esc(S.me.ref)}</span><button class="btn sec sm" data-a="refcopy">${I('copy')}Copy</button><a class="btn pri sm" href="https://wa.me/?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">${I('wa')}Share on WhatsApp</a></div>
    <p class="meta" style="margin:10px 0 0">${S.me.refs ? `${S.me.refs} ${S.me.refs === 1 ? 'friend has' : 'friends have'} joined with your code.` : 'No one has used your code yet.'}</p></section>`;
}
const _accountView13 = accountView;
accountView = function () {
  let h = _accountView13();
  h = h.replace(/<div class="page-head"><div><h1>Your account<\/h1>[\s\S]*?<\/div><\/div>/, memberHead());
  h = h.replace('<section class="panel" id="fit">', savedPanel() + peoplePanel() + invitePanel() + '<section class="panel" id="fit">');
  h = h.replace('Already selling to Malawi from abroad? Bring your customers here.', isZW() ? 'Selling to Zimbabwe from abroad is coming soon.' : 'Already selling to Malawi from abroad? Bring your customers here.');
  if (isZW()) h = h.replace(/<button class="btn pri sm" data-a="go" data-v="sell">[\s\S]*?<\/button>/, `<button class="btn sec sm" data-a="zwsellsoon">${I('bell')}Notify me</button>`);
  if (isMember()) h = h.replace('<section class="panel"><h3>Team</h3>', `<section class="panel"><h3>Signed in</h3><p>As ${esc(S.me.name)}, ${esc(S.me.wa)}. Your orders and saved items stay on this device too.</p><button class="btn sec sm" data-a="signout">${I('left')}Sign out</button></section><section class="panel"><h3>Team</h3>`);
  return h;
};
const _ocard13 = ocard;
ocard = function (o, ex) { const h = _ocard13(o, ex); if (ex || !o.mine || o.dir !== 'tr') return h; const i = h.lastIndexOf('</div></div>'); return h.slice(0, i) + `<button class="btn sec sm" data-a="buyagain" data-no="${o.no}">${I('bag')}Buy again</button>` + h.slice(i); };
const _renderHeader13 = renderHeader;
renderHeader = function () {
  _renderHeader13();
  if (isMember()) {
    const b = $('#accbtn'); if (b) { b.innerHTML = `<span class="av-mini">${esc(initials(S.me.name))}</span><span class="ct">${S.orders.filter(o => o.status < 5).length || ''}</span>`; b.setAttribute('aria-label', `Your account, ${S.me.name}`); }
    const t = $('#tabbar [data-v=account]'); if (t) { const ic = t.querySelector('.i'); if (ic) ic.outerHTML = `<span class="av-mini tb">${esc(initials(S.me.name))}</span>`; const l = t.querySelector('span:not(.av-mini):not(.ct)'); if (l) l.textContent = 'You'; }
  }
  if (isZW() && S.dir === 'mw') {
    $('#catnav').innerHTML = `<button class="hot" data-a="waitlist">Join the waitlist</button><button data-a="go" data-v="home" data-scroll="vote">Vote what’s next</button><button data-a="maker">Make or sell in Zimbabwe</button>`;
    $('#fcats').innerHTML = ['Pantry', 'Crafts', 'Fabric and fashion'].map(x => `<li><span class="meta">${x}</span></li>`).join('');
  }
};
const _startCheckout13 = startCheckout;
startCheckout = function () { _startCheckout13(); if (isMember() && S.co && S.co.dir === 'tr') { Object.assign(S.co, { name: S.me.name, phone: S.me.wa, mm: S.me.wa }); renderCO(); } };
const _renderCO13 = renderCO;
renderCO = function () {
  _renderCO13(); const co = S.co;
  if (!co || co.step !== 0 || co.dir !== 'tr' || !isMember() || !S.me.collectors.length) return;
  const f = $('#co-name'); const fld = f && f.closest('.fld'); if (!fld) return;
  fld.insertAdjacentHTML('afterend', `<div class="fld wide"><div class="pp-chips">${[{ name: S.me.name, phone: S.me.wa, rel: 'Me' }, ...S.me.collectors].map((x, i) => `<button type="button" class="chip" data-a="copick" data-i="${i - 1}" aria-pressed="${co.name === x.name}">${esc(x.name.split(' ')[0])}<small>${esc(x.rel)}</small></button>`).join('')}</div></div>`);
};
const _placeOrder13 = placeOrder;
placeOrder = function () {
  const co = S.co, pre = co ? { name: co.name, wa: co.phone, from: 'order' } : {};
  _placeOrder13();
  const box = $('#sheet .co'); if (!box || isMember()) return;
  box.insertAdjacentHTML('beforeend', `<div class="jn-nudge">${I('user')}<span><b>Track this order on any device</b><small>Join with your number. It takes under a minute.</small></span><button class="btn sec sm" data-a="joinfrom">Join</button></div>`);
  JN = { pre };
};
const _wish13 = H.wish;
H.wish = el => { _wish13(el); const id = el.dataset.id; if (S.wish.includes(id)) { const p = byId(id); if (p && S.me.wishAt[id] == null) { S.me.wishAt[id] = unit(p).deal; save(); } } else if (S.me.wishAt) { delete S.me.wishAt[id]; save(); } };

/* ---------- Taste of Home, Zimbabwe: coming soon, shaped by the people who'll use it ---------- */
const ZTOH_VOTES = [['z-maputi', 'Maputi (puffed maize)', 'Pantry', 188], ['z-dovi', 'Dovi (peanut butter)', 'Pantry', 171], ['z-mufushwa', 'Mufushwa (sun-dried greens)', 'Pantry', 129], ['z-kapenta', 'Kapenta (matemba)', 'Pantry', 117], ['z-zviyo', 'Rapoko (zviyo) meal', 'Pantry', 92], ['z-mazhanje', 'Mazhanje jam', 'Pantry', 64], ['z-baskets', 'Binga baskets', 'Crafts', 58], ['z-stone', 'Shona stone sculpture', 'Crafts', 41]];
const ZBATCH = { ZA: [318, 500], GB: [204, 400], US: [57, 300], TR: [6, 100] };
function zwHeroArt() {
  return `<svg class="zh-art" viewBox="0 0 1200 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
    <linearGradient id="zsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7C35C"/><stop offset=".55" stop-color="#E7803F"/><stop offset="1" stop-color="#A9472F"/></linearGradient>
    <radialGradient id="zsun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF3CF"/><stop offset=".6" stop-color="#FFE09A"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient>
    <pattern id="zchev" width="24" height="16" patternUnits="userSpaceOnUse"><path d="M0 14 L12 3 L24 14" stroke="#F2CD9C" stroke-width="3.4" fill="none" stroke-linejoin="round"/></pattern>
    <pattern id="zstone" width="36" height="13" patternUnits="userSpaceOnUse"><rect width="36" height="13" fill="#5A2219"/><path d="M0 12.5H36M18 0V12.5" stroke="#8A4430" stroke-width="1.4"/></pattern></defs>
    <rect width="1200" height="560" fill="url(#zsky)"/>
    <g class="zh-far"><g class="zh-sun"><circle cx="840" cy="300" r="190" fill="url(#zsun)"/><circle cx="840" cy="300" r="92" fill="#FFF0C4"/></g>
      <g class="zh-birds" fill="none" stroke="#5B2A22" stroke-width="2.4" stroke-linecap="round"><path d="M640 150q10-9 20 0q10-9 20 0"/><path d="M700 118q7-6 14 0q7-6 14 0"/><path d="M596 186q6-5 12 0q6-5 12 0"/></g></g>
    <path d="M0 400 C170 350 300 372 430 340 C570 306 690 352 820 330 C950 308 1060 344 1200 318 V560 H0Z" fill="#C25A3A" opacity=".75"/>
    <path d="M0 452 C160 420 300 436 460 410 C640 382 800 432 1000 410 C1090 400 1150 412 1200 404 V560 H0Z" fill="#7A3326"/>
    <g class="zh-tree" fill="#3B1814"><path d="M912 560C924 500 934 440 940 382C922 374 902 362 886 346C876 336 866 332 854 334C864 322 878 322 888 328C882 314 878 302 870 292C884 296 894 306 900 318C908 330 920 342 942 350C944 328 942 308 934 288C948 300 954 320 956 344C960 318 968 298 980 284C982 304 976 324 972 346C988 338 1004 324 1016 304C1020 316 1012 332 1002 344C1020 340 1042 330 1060 316C1070 310 1080 310 1090 314C1078 320 1066 326 1056 334C1038 350 1016 362 994 370C1000 440 1008 500 1022 560Z"/>
      <path d="M1100 560C1104 530 1106 500 1107 476C1098 470 1090 462 1084 452C1092 454 1098 458 1104 460C1102 450 1102 440 1106 430C1110 442 1112 452 1112 462C1118 452 1126 446 1136 442C1132 454 1124 464 1116 472C1118 500 1122 530 1128 560Z"/></g>
    <g class="zh-wall"><path d="M0 446 C110 430 230 428 360 446 L360 560 L0 560Z" fill="url(#zstone)"/>
      <path d="M0 462 C110 446 230 444 360 462 L360 480 C230 462 110 464 0 480Z" fill="url(#zchev)"/>
      <path d="M0 446 C110 430 230 428 360 446" fill="none" stroke="#8A4430" stroke-width="3"/>
      <path d="M300 446 C318 418 336 410 352 412 L360 446Z" fill="#5A2219"/><path d="M318 432 h28 M322 422 h22" stroke="#8A4430" stroke-width="1.4"/></g></svg>`;
}
function tohZW() {
  const w = S.waitlist, mk = S.makers.some(m => m.mine);
  const votes = ZTOH_VOTES.map(v => [v[0], v[1], v[2], v[3] + (S.votes[v[0]] || 0)]).sort((a, b) => b[3] - a[3]);
  const strip = `<span>${I('clock')}Coming soon</span><span>${I('plane')}First batches to Johannesburg, London and New York</span><span>${I('store')}Zimbabwean makers wanted</span><span>${I('thumb')}You choose the first shelf</span>`;
  const part = [['plane', 'Living abroad?', 'Join the waitlist for your city. Each city opens when enough people sign up.', w ? `${I('check')}You’re on the list` : 'Join the waitlist', 'waitlist', ''],
    ['thumb', 'Miss something from home?', 'Vote for what we stock first. The most-wanted goes on the first shelf.', 'Vote now', 'scrollto', 'vote'],
    ['store', 'Make or sell in Zimbabwe?', 'Food, crafts, fabric or beauty. Reach Zimbabweans abroad while we handle export, packing and payment.', mk ? `${I('check')}Application received` : 'Apply as a maker', 'maker', '']];
  return `<div class="wrap">
    <section class="zh fade-in">${zwHeroArt()}<div class="zh-copy"><span class="eyebrow"><span class="soon-dot"></span>Coming soon · Zimbabwe to the world</span><h1>A taste of home, <em>wherever you are.</em></h1>
      <p class="lead">Dovi, maputi, mufushwa and crafts from Zimbabwean makers, shipped in batches to Zimbabweans abroad. We’re opening city by city.</p>
      <div class="ctas"><button class="btn pri press" data-a="waitlist">${I('bell')}${w ? 'You’re on the list' : 'Join the waitlist'}</button><button class="btn sec press" data-a="maker">${I('store')}Sell with us</button></div></div></section>
    <div class="soon-strip" aria-hidden="true"><div class="ss-track">${strip}${strip}</div></div>
    <section class="blk">${head('Be part of it', 'Taste of Home is being built with the people who’ll use it.')}<div class="part">${part.map(([ic, h, p, cta, a, v], i) => `<article class="pcard"><span class="pi">${I(ic)}</span><h3>${h}</h3><p>${p}</p><button class="btn ${i ? 'sec' : 'pri'} sm press" data-a="${a}" ${v ? `data-v="${v}"` : ''}>${cta}${I('arrow')}</button></article>`).join('')}</div></section>
    <section class="blk" id="routes">${head('Where we’re flying first', 'A city opens when its waitlist fills. Join yours to bring opening day closer.')}<div class="board zboard">${Object.entries(DEST).map(([k, x]) => { const b = ZBATCH[k] || [0, 100], on = w && w.city === k; return `<div class="dep ${on ? 'on' : ''}"><span class="dc">${flag(k)}<b class="mono">${IATA[k]}</b></span><span class="dn"><b>${x.city}</b><small class="num">${b[0]} of ${b[1]} waiting</small><span class="bar acc"><i style="width:${Math.min(100, b[0] / b[1] * 100)}%"></i></span></span>${on ? '<span class="tag acc">Joined</span>' : `<button class="btn sec sm" data-a="waitlist" data-v="${k}">Join</button>`}</div>`; }).join('')}<button class="linkbtn dep-more" data-a="waitlist" data-v="other">${I('plus')}Somewhere else? Tell us your city</button></div></section>
    <section class="blk" id="vote">${head('Vote for what we stock first', 'Tap what you miss most. It helps us pick the first shelf.')}<div class="votes">${votes.map(v => { const on = S.myvotes.includes(v[0]); return `<div class="vote"><button class="vb press" data-a="vote" data-v="${v[0]}" aria-pressed="${on}" aria-label="Vote for ${esc(v[1])}">${I('thumb')}<span class="num">${v[3]}</span></button><span><b>${esc(v[1])}</b><small>${esc(v[2])}</small></span></div>`; }).join('')}</div></section>
    <section class="blk" id="makers"><div class="mkband"><div class="mk-copy"><span class="eyebrow">For makers and local sellers</span><h2>Make something Zimbabweans abroad miss?</h2><p>Sell through Taste of Home. Drop off at our Harare pickup point or a partner in Bulawayo. We pack and export it, and pay you in US dollars when your items ship.</p>
      <div class="ctas"><button class="btn pri press" data-a="maker">${mk ? `${I('check')}Application received` : `${I('store')}Apply as a maker`}</button><span class="meta">${mk ? 'We’ll call you within 3 working days' : 'Takes about 3 minutes'}</span></div></div>
      <ol class="mk-steps">${[['Apply', 'Tell us what you make and how many you can supply each month.'], ['Sample and checks', 'We try a sample and check packaging and labels for export.'], ['Photos and listing', 'We photograph your products and write the listing for you.'], ['Get paid', 'In US dollars, by EcoCash or bank, when the batch ships.']].map(([h, p], i) => `<li><span class="n">${i + 1}</span><span><b>${h}</b><small>${p}</small></span></li>`).join('')}</ol></div></section>
  </div>`;
}
const _homeMW13 = homeMW;
homeMW = function () { return isZW() ? tohZW() : _homeMW13(); };
const _render13 = render;
render = function (quiet) {
  if (isZW() && S.dir === 'mw' && ['cats', 'listing', 'search', 'saved'].includes(S.view)) { S.view = 'home'; }
  _render13(quiet);
};


S.pcId = mem.get('pcId', 'tr-dinner');
function pcRows(p) {
  const s = S.set, r0 = S.region; S.region = 'ZW';
  try {
    const u = unit(p), z = u.zw, keep = 1 - s.zwFee / 100, mk = s.zwMinKeep / 100, beforeFee = u.src * (1 + s.mkZw / 100) + z.baked + z.duty, target = beforeFee / keep, minP = keep > mk ? (u.cost + mk * z.shown) / (keep - mk) : target;
    const bind = minP > target, netFull = u.price * keep + z.shown - u.src - z.frT - z.duty, ratio = z.frT / u.src;
    const R = [
      ['Source price now', `₺${p.base.toLocaleString('en-GB')}`, 'What you pay at the source. Correct it above if it has changed.'],
      ['÷ official rate', `₺${s.zwUsdTry} = $1`, ''],
      ['Product cost', usd2(u.src), ''],
      ['Freight', `${fmtKg(z.kg)} × ${usd2(s.frZw)} = ${usd2(z.frT)}`, ratio > 1 ? `<span class="chg-up">${ratio.toFixed(1)}× the product cost</span>` : `${Math.round(ratio * 100)}% of the product cost`],
      ['… shopper pays at checkout', usd2(z.shown), `${s.zwShow}% of freight`],
      ['… built into the price', usd2(z.baked), `${s.zwBake}% of freight`],
      ['… your margin absorbs', usd2(z.absorb), `${Math.max(0, 100 - s.zwShow - s.zwBake)}% of freight`],
      z.duty ? ['Duty and VAT', usd2(z.duty), 'Private-import rates'] : null,
      ['+ margin on product cost', usd2(u.src * s.mkZw / 100), `${s.mkZw}%`],
      ['Price before payment fees', usd2(beforeFee), 'Cost + margin + freight built in'],
      ['÷ payment fees', `${usd2(target)}`, `${s.zwFee}% covered`],
      bind ? ['Raised to keep your minimum', usd2(minP), `${s.zwMinKeep}% of what the shopper pays`] : null,
      ['Price, rounded to .99', `<b>${usd2(u.price)}</b>`, ''],
      p.deal ? ['Flash deal price', `<b>${usd2(u.deal)}</b>`, `−${p.deal}%, never below ${usd2(u.floor)}`] : null,
      ['Shopper pays in total', `<b>${usd2(u.deal + z.shown)}</b>`, 'Price plus delivery at checkout'],
      ['You keep', `<b>${usd2(z.net)}</b>`, `${Math.round(z.net / (u.deal + z.shown) * 100)}% of what they pay${p.deal ? ` · ${usd2(netFull)} at full price` : ''}`]
    ].filter(Boolean);
    return { R, u, z, ratio };
  } finally { S.region = r0; }
}
function pcOut() {
  const el = $('#pc-out'); if (!el) return; const p = byId(S.pcId); if (!p) { el.innerHTML = ''; return; }
  const { R, ratio } = pcRows(p), r0 = S.region; S.region = 'MW'; const mw = fmt(cv(unit(p).deal, 'MWK'), 'MWK'); S.region = r0;
  const heavy = zwHeavy(p), o = S.ovr[p.id] || {};
  el.innerHTML = `<div class="pc-head"><span class="th">${photo(p, 0)}</span><span><b>${esc(p.name)}</b><small>${esc(p.brand || HUBS[hubOf(p)].name)} · sells for ${mw} in Malawi</small></span></div>
    <div class="fields"><div class="fld"><label for="pc-base">Source price now, ₺</label><input id="pc-base" type="number" min="0" step="0.01" data-ovr="base" value="${p.base}"></div><div class="fld"><label for="pc-kg">Shipping weight, kg</label><input id="pc-kg" type="number" min="0" step="0.1" data-ovr="kg" value="${p.kg}"></div></div>
    ${o.base || o.kg ? `<p class="meta" style="margin:0">${I('check')}Corrected by you${o.at ? ' on ' + new Date(o.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''}. Every shop uses it. <button class="linkbtn" data-a="pcreset">Undo</button></p>` : ''}
    <div class="pc-steps">${R.map(([a, b, c], i) => `<div class="pc-r ${i >= R.length - 2 ? 'tot' : ''}"><span>${a}</span><span class="num">${b}</span><small>${c}</small></div>`).join('')}</div>
    ${heavy ? `<div class="note warn">${I('info')}<span>Hidden from Zimbabwe: it weighs ${fmtKg(p.kg)}, over your ${S.set.zwMaxKg} kg limit for air. It still sells in Malawi.</span></div>` : ratio > 1 ? `<div class="note warn">${I('info')}<span>Flying it costs more than buying it. Items like this sell better by sea or road.</span></div>` : ''}`;
}
const _zimHub13 = zimHub;
zimHub = function () {
  const heavy = P.filter(p => p.dir === 'tr' && !p.custom && zwHeavy(p));
  const names = P.filter(p => p.dir === 'tr' && !p.custom).map(p => `<option value="${esc(p.name)}"></option>`).join('');
  return _zimHub13() + `<div class="hub-grid pc-grid" style="margin-top:14px"><div class="panel" id="pchk"><h3>Price breakdown</h3><p>Pick any product to see every step of its Zimbabwe price. If the source price or weight has changed, correct it here and every shop updates.</p>
      <div class="fields"><div class="fld wide"><label for="pc-q">Product</label><input id="pc-q" list="pc-list" autocomplete="off" placeholder="Type a product name" value="${esc((byId(S.pcId) || {}).name || '')}"><datalist id="pc-list">${names}</datalist></div></div><div id="pc-out"></div></div>
    <div class="panel"><h3>Too heavy to fly</h3><p>Air freight is charged by the kilo, so heavy items cost more to fly than to buy. Items over this weight are hidden from Zimbabwe and still sell in Malawi.</p>
      <div class="set-grid"><div class="fld"><label for="set-zwMaxKg">Hide items heavier than, kg</label><input id="set-zwMaxKg" type="number" step="0.5" min="0" data-set="zwMaxKg" value="${S.set.zwMaxKg}"></div></div>
      <div class="pc-heavy" id="pc-heavy"></div></div></div>`;
};
function pcHeavy() {
  const el = $('#pc-heavy'); if (!el) return; const heavy = P.filter(p => p.dir === 'tr' && !p.custom && zwHeavy(p)).sort((a, b) => (hubOf(a) !== 'TR') - (hubOf(b) !== 'TR') || b.kg - a.kg);
  el.innerHTML = heavy.length ? `<span class="meta">${heavy.length} hidden from Zimbabwe:</span>` + heavy.map(p => `<button class="chip" data-a="pcpick" data-id="${p.id}">${esc(p.name)} · ${fmtKg(p.kg)}${hubOf(p) !== 'TR' ? ` · Shop ${HUBS[hubOf(p)].name}` : ''}</button>`).join('') : '<span class="meta">Nothing is hidden at this limit.</span>';
}
const _zimPreview13 = zimPreview;
zimPreview = function () { _zimPreview13(); pcOut(); pcHeavy(); };
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'pc-q') { const p = P.find(x => x.dir === 'tr' && x.name === t.value); if (p) { S.pcId = p.id; mem.set('pcId', p.id); pcOut(); } }
  if (t.dataset && t.dataset.ovr) { const p = byId(S.pcId), v = parseFloat(t.value); if (!p || !(v > 0)) return; origOf(p.id); S.ovr[p.id] = { ...(S.ovr[p.id] || {}), [t.dataset.ovr]: v, at: Date.now() }; mem.set('ovr', S.ovr); applyFlags(); zimPreview(); toast(`${p.name}: ${t.dataset.ovr === 'base' ? 'source price' : 'weight'} updated in every shop`, 'check'); }
});
document.addEventListener('input', e => { const t = e.target; if (t.id === 'pc-q') { const p = P.find(x => x.dir === 'tr' && x.name === t.value); if (p) { S.pcId = p.id; mem.set('pcId', p.id); pcOut(); } } });

/* ---------- forms and actions ---------- */
document.addEventListener('submit', e => {
  const f = e.target; if (!f || !f.dataset) return;
  if (f.dataset.form === 'join') { e.preventDefault(); joinSubmit(); }
  if (f.dataset.form === 'collector') {
    e.preventDefault(); const name = $('#pp-name').value.trim(), phone = $('#pp-phone').value.trim(), rel = $('#pp-rel').value;
    if (name.length < 2 || phone.replace(/\D/g, '').length < 9) { S.cf = { name, phone, rel, err: 'Add a name and a full phone number' }; rerender(); buzz('error'); return; }
    S.me.collectors.push({ name, phone, rel }); S.cf = null; save(); rerender(); buzz('success'); toast(`${name.split(' ')[0]} can collect for you now`, 'check');
  }
}, true);
Object.assign(H, {
  join: () => openJoin(),
  joinfrom: () => { const pre = (JN && JN.pre) || {}; closeAll(true); setTimeout(() => openJoin(pre), 120); },
  jnback: () => { JN.step = 0; JN.typed = ''; renderJoin(); },
  jndone: () => { closeAll(true); nav('account'); },
  signout: () => { S.me = { collectors: [], wishAt: {} }; save(); renderHeader(); rerender(); toast('Signed out. Your orders stay on this device.', 'check'); },
  acctgo: el => { const t = document.getElementById(el.dataset.v); if (t) t.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); buzz('light'); },
  tdrop: el => { S.me.dropAlerts = S.me.dropAlerts === false; save(); el.setAttribute('aria-checked', S.me.dropAlerts !== false); buzz('light'); },
  ppdel: el => { const i = +el.dataset.i, x = S.me.collectors[i]; S.me.collectors.splice(i, 1); save(); rerender(); toast(`Removed ${x ? x.name.split(' ')[0] : ''}`, 'trash'); },
  copick: el => { const i = +el.dataset.i, x = i < 0 ? { name: S.me.name, phone: S.me.wa } : S.me.collectors[i]; if (!x) return; S.co.name = x.name; S.co.phone = x.phone; renderCO(); buzz('light'); },
  refcopy: () => { try { navigator.clipboard.writeText(S.me.ref).then(() => toast('Code copied', 'check'), () => toast(`Your code is ${S.me.ref}`, 'info')); } catch (e) { toast(`Your code is ${S.me.ref}`, 'info'); } },
  buyagain: el => {
    const o = S.orders.find(x => x.no === el.dataset.no); if (!o) return; let n = 0, skip = 0; const list = S.cart.tr;
    o.items.forEach(([id, q, size, ci]) => { const p = byId(id); if (!p || p.oos || p.dir !== 'tr' || !regOK(p)) { skip++; return; } const line = { id, ci: ci || 0, size: size || null, qty: q }, ex = list.find(l => l.id === id && (l.ci || 0) === line.ci && (l.size || null) === line.size); if (ex) ex.qty += q; else list.push(line); n++; });
    save(); renderHeader(); buzz(n ? 'medium' : 'error');
    toast(n ? `Added ${n} ${n === 1 ? 'item' : 'items'} to your bag${skip ? `. ${skip} no longer available` : ''}` : 'Those items aren’t available right now', 'bag', n ? { label: 'View bag', a: 'cart' } : undefined);
  },
  zwsellsoon: () => { if (!S.notify.includes('zw-sell')) { S.notify.push('zw-sell'); save(); } toast('We’ll let you know when selling to Zimbabwe opens', 'bell'); },
  pcpick: el => { S.pcId = el.dataset.id; mem.set('pcId', S.pcId); const q = $('#pc-q'); if (q) q.value = (byId(S.pcId) || {}).name || ''; pcOut(); const b = $('#pchk'); if (b) b.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); },
  pcreset: () => { const p = byId(S.pcId); if (!p) return; const o = origOf(p.id); delete S.ovr[p.id]; mem.set('ovr', S.ovr); p.kg = o.kg; applyFlags(); zimPreview(); toast(`${p.name}: back to the original price and weight`, 'check'); }
});
const _addToCart13 = addToCart;
addToCart = function (id, ...a) { const p = byId(id); if (isZW() && zwHeavy(p)) { toast('This one isn’t available for delivery to Zimbabwe', 'info'); return; } return _addToCart13(id, ...a); };

/* ---------- seamless feel: a hairline progress sweep on every page change, and a soft press glow ---------- */
const RB = document.createElement('div'); RB.id = 'rbar'; RB.setAttribute('aria-hidden', 'true'); document.body.appendChild(RB);
let rbT = 0;
function rbGo() { if (reduced()) return; RB.classList.remove('go', 'done'); void RB.offsetWidth; RB.classList.add('go'); clearTimeout(rbT); rbT = setTimeout(() => RB.classList.add('done'), 380); }
window.addEventListener('hashchange', () => { if (!/^#p-/.test(location.hash)) rbGo(); });
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('.btn, .chip, .opt, .vb, .sv-it'); if (!b || reduced()) return;
  if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
  const r = b.getBoundingClientRect(); b.style.setProperty('--px', (e.clientX - r.left) + 'px'); b.style.setProperty('--py', (e.clientY - r.top) + 'px');
  b.classList.remove('glow'); void b.offsetWidth; b.classList.add('glow'); setTimeout(() => b.classList.remove('glow'), 520);
}, { passive: true });


/* ===================== 12. v14: wave three of products, photo sheets, new categories ===================== */
[['women', 'lingerie', 'Lingerie and underwear'], ['kids', 'toys', 'Toys and games'], ['home', 'appliances', 'Small appliances'], ['pantry_za', 'drinks', 'Tea and drinks']]
  .forEach(([c, s, n]) => { const C = CAT.find(x => x.id === c); if (C && !C.subs.some(x => x[0] === s)) C.subs.push([s, n]); });
SRCB.AJ = '';
COLS.push({ id: 'power', name: 'Power-cut kit', test: p => p.hub === 'ZA' && p.cat === 'tech' && (p.sub === 'solar' || p.sub === 'power') });
SEASONS.ZA.unshift({ id: 'power', name: 'Power-cut kit', when: 'Every day', col: 'power', line: 'Solar lights, rechargeable fans, power banks and router backup for load-shedding.' });
HUBS.ZA.ph = 'Search solar lights, air fryers, school shoes, wigs';
HUBS.IN.ph = 'Search sarees, kurta sets, jhumkas, sunscreen';
P.forEach(p => { if (p.img && p.img.some(s => s.startsWith('sheet:'))) p.isNew = true; });

/* ---------- photo sheets: new photos travel nine to a file and are cut back into single photos in the browser ---------- */
const PH0 = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
P.forEach(p => { if (p.img) p.img = p.img.map(s => s.startsWith('sheet:') ? PH0 + '#s=' + s.slice(6) : s); });
const SHT = { url: {}, wait: {}, used: new Set() };
P.forEach(p => (p.img || []).forEach(s => { if (s.startsWith(PH0)) SHT.used.add(s); }));
const SHT_TYPE = 'image/jpeg';
/* where the browser can crop an image itself (Chrome, Edge, Android), cards show the tile straight from the sheet: no cutting at all */
const SHT_OVB = !!(window.CSS && CSS.supports && CSS.supports('object-view-box', 'inset(1px 1px 1px 1px)'));
function ovbImg(im, s) {
  const k = s.slice(s.indexOf('#s=') + 3).split(':'), g = SHEETS[k[0]]; if (!g) return false;
  const [tw, th, cols, rows] = g, i = +k[1], x = (i % cols) * tw, y = Math.floor(i / cols) * th;
  im.style.objectViewBox = `inset(${y}px ${cols * tw - x - tw}px ${rows * th - y - th}px ${x}px)`;
  im.dataset.s = s; im.classList.remove('ld'); im.src = 'img/s/' + k[0] + '.webp'; return true;
}
const sheetOf = src => { const i = (src || '').indexOf('#s='); return i < 0 ? null : src.slice(i + 3).split(':')[0]; };
function swapImg(im) { const u = SHT.url[im.getAttribute('src')]; if (u) { im.classList.remove('ld'); im.src = u; } }
const shtWanted = name => new Set([...document.querySelectorAll('img[src*="#s=' + name + ':"]')].map(im => im.getAttribute('src')));
async function cutSheet(name) {
  const b = await (await fetch('img/s/' + name + '.webp')).blob(), [tw, th, cols] = SHEETS[name], bm = await createImageBitmap(b), rows = Math.round(bm.height / th);
  const c = document.createElement('canvas'); c.width = tw; c.height = th; const x = c.getContext('2d');
  const keys = []; for (let i = 0; i < cols * rows; i++) { const k = PH0 + '#s=' + name + ':' + i; if (SHT.used.has(k)) keys.push([i, k]); }
  const want = shtWanted(name); keys.sort((a, b) => want.has(b[1]) - want.has(a[1]));
  for (const [i, k] of keys) {
    x.clearRect(0, 0, tw, th); x.drawImage(bm, (i % cols) * tw, Math.floor(i / cols) * th, tw, th, 0, 0, tw, th);
    const out = await new Promise(r => c.toBlob(r, SHT_TYPE, 0.92)); if (!out) continue;
    SHT.url[k] = URL.createObjectURL(out);
    document.querySelectorAll('img[src="' + k + '"]').forEach(swapImg);
  }
  if (bm.close) bm.close();
  P.forEach(p => { if (p.img) p.img = p.img.map(s => SHT.url[s] || s); });
}
/* sheets are cut two at a time, most-needed first, so a busy page never stalls the phone */
const SHQ = []; let shtBusy = 0;
function shtPump() { while (shtBusy < 2 && SHQ.length) { const [name, res] = SHQ.shift(); shtBusy++; cutSheet(name).catch(() => { delete SHT.wait[name]; }).then(() => { shtBusy--; res(); shtPump(); }); } }
function loadSheet(name, urgent) {
  if (!SHEETS[name]) return Promise.resolve();
  if (!SHT.wait[name]) SHT.wait[name] = new Promise(res => { SHQ[urgent ? 'unshift' : 'push']([name, res]); shtPump(); });
  else if (urgent) { const i = SHQ.findIndex(q => q[0] === name); if (i > 0) SHQ.unshift(SHQ.splice(i, 1)[0]); }
  return SHT.wait[name];
}
let shtRaf = 0;
const shtScan = () => {
  shtRaf = 0; const need = new Map();
  document.querySelectorAll('img[src*="#s="]').forEach(im => { const s = im.getAttribute('src'); if (SHT.url[s]) { swapImg(im); return; } if (SHT_OVB && ovbImg(im, s)) return; const n = sheetOf(s); if (!n) return; const r = im.getBoundingClientRect(), d = Math.max(0, r.top - innerHeight); need.set(n, Math.min(need.has(n) ? need.get(n) : 1e9, d)); });
  [...need.entries()].sort((a, b) => b[1] - a[1]).forEach(([n, d]) => loadSheet(n, d < 300));
};
new MutationObserver(() => { if (shtRaf) return; shtRaf = 1; const f = () => { if (shtRaf) shtScan(); }; requestAnimationFrame(f); setTimeout(f, 120); }).observe(document.body, { childList: true, subtree: true });
document.addEventListener('load', e => { const el = e.target; if (el && el.tagName === 'IMG' && (el.getAttribute('src') || '').includes('#s=')) el.classList.remove('ld'); }, true);
const _openProduct14 = openProduct;
openProduct = function (id, ...a) {
  const p = byId(id), need = p && p.img ? [...new Set(p.img.map(sheetOf).filter(Boolean))] : [];
  if (!need.length) return _openProduct14(id, ...a);
  if (SHT_OVB) { need.forEach(n => loadSheet(n)); return _openProduct14(id, ...a); }
  Promise.race([Promise.all(need.map(n => loadSheet(n, true))), new Promise(r => setTimeout(r, 1200))]).then(() => _openProduct14(id, ...a));
};


/* ===================== v15: a welcome worth opening, Send a bag home, a fuller account, lay-by ===================== */
Object.assign(IC, {
  pause: 'M8 5v14M16 5v14',
  pen: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  repeat: 'M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4'
});

/* springs: a damped spring sampled into a CSS linear() easing, so things settle like real objects */
function springEase(k, c) {
  let x = 0, v = 0, t = 0; const dt = 1 / 240, pts = [];
  while (t < 3) { const a = -k * (x - 1) - c * v; v += a * dt; x += v * dt; t += dt; pts.push(x); if (t > .25 && Math.abs(x - 1) < 6e-4 && Math.abs(v) < .02) break; }
  const n = pts.length, st = Math.max(1, Math.round(n / 50)), out = [0];
  for (let i = st; i < n; i += st) out.push(+pts[i].toFixed(4));
  out.push(1);
  return { e: `linear(${out.join(',')})`, d: Math.round(t * 1000) };
}
const LIN_OK = !!(window.CSS && CSS.supports && CSS.supports('transition-timing-function', 'linear(0, 1)'));
const SPR = (() => { const mk = (k, c, fb) => { const s = springEase(k, c); return LIN_OK ? s : { e: fb, d: Math.min(820, s.d) }; }; return { soft: mk(150, 17, 'cubic-bezier(.2,1.2,.35,1)'), pop: mk(340, 15, 'cubic-bezier(.3,1.6,.4,1)'), firm: mk(280, 27, 'cubic-bezier(.2,1,.3,1)') }; })();
const EOUT = 'cubic-bezier(.16,1,.3,1)';
function ani(el, kf, o) { if (!el || !el.animate) return null; try { return el.animate(kf, Object.assign({ fill: 'backwards' }, o)); } catch (e) { return null; } }
function tween(ms, fn, ease = k => 1 - Math.pow(1 - k, 3)) { return new Promise(res => { const t0 = performance.now(); const f = now => { const k = Math.min(1, (now - t0) / ms); fn(ease(k)); if (k < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); }); }
const flo = (v, c) => { const st = CUR[c].step; return Math.max(0, Math.round(Math.floor(v / st + 1e-9) * st * 100) / 100); };
const sval = (usd, c) => { const st = CUR[c].step; return Math.round(Math.round(usd * CUR[c].rate() / st) * st * 100) / 100; };
const hasPh = p => !!(p && (p.photo || (p.img && p.img.length)));
const hsi = s => Math.floor(hsh(s) * 4294967295);
const weekKey = () => { const d = new Date(), j = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + 'w' + Math.ceil(((d - j) / 864e5 + j.getDay() + 1) / 7); };
const first = n => String(n || '').trim().split(/\s+/)[0] || '';

/* ---------- the welcome moment: one thing worth knowing when you open the shop, never more than once a day ---------- */
const MM = { open: false, el: null, m: null, anim: null, t0: 0, pill: null, giftDue: false };
const MM_LAND = location.hash, MM_GAP = 20 * 36e5;
function mmHour() { let h = new Date().getHours(); try { h = parseInt(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: REG[S.region].tz }).format(new Date()), 10); } catch (e) {} return isNaN(h) ? 12 : h % 24; }
function mmGreet(name) {
  const h = mmHour(), k = h >= 5 && h < 12 ? 0 : h >= 12 && h < 17 ? 1 : 2;
  const loc = isZW() ? ['Mangwanani', 'Masikati', 'Manheru'][k] : ['Mwadzuka bwanji', 'Mwaswera bwanji', 'Madzulo abwino'][k];
  return { k, loc, who: name != null ? name : (S.me && S.me.name ? first(S.me.name) : '') };
}
/* what a price was before tonight's change, worked out the same way as every price */
function wasPrice(p) {
  const f = S.flags.find(x => x.id === p.id && x.type === 'down' && (x.state === 'auto' || x.state === 'approved'));
  if (!f) return null; const b = p.base; p.base = f.from; const w = unit(p).deal; p.base = b; return w;
}
function mmDistinct(list, n = 3) {
  const out = [], seen = new Set();
  for (const p of list) { if (out.length >= n) break; const k = p.cat + '/' + p.sub; if (seen.has(k)) continue; seen.add(k); out.push(p); }
  for (const p of list) { if (out.length >= n) break; if (!out.includes(p)) out.push(p); }
  return out;
}
function mmCands() {
  const L = live('tr').filter(hasPh), out = [], wa = (S.me && S.me.wishAt) || {}, wk = weekKey();
  const drops = S.wish.map(byId).filter(p => p && L.includes(p)).map(p => { const now = unit(p).deal, was = wa[p.id] != null ? wa[p.id] : wasPrice(p); return was != null && now < was - .005 ? { p, was, now } : null; })
    .filter(Boolean).sort((a, b) => (b.was - b.now) / b.was - (a.was - a.now) / a.was);
  if (drops.length) out.push({ type: 'drop', key: 'drop:' + drops.map(d => d.p.id + ':' + Math.round(d.now * 100)).join(','), drops, items: drops.map(d => d.p).slice(0, 3) });
  const h = S.hub, now = Date.now();
  const ss = (SEASONS[h] || []).filter(x => x.date && x.col).map(x => ({ ...x, at: new Date(x.date[0], x.date[1] - 1, x.date[2], 23, 59) })).filter(x => { const d = (x.at - now) / 864e5; return d > 0 && d < 40 && orderBy(h, x.at) > now; });
  for (const x of ss) {
    const C = COLS.find(k => k.id === x.col), its = C && C.test ? mmDistinct(L.filter(C.test).sort((a, b) => b.pop - a.pop)) : [];
    if (its.length >= 3) { const by = orderBy(h, x.at), last = (by - now) / 864e5 < 5; out.push({ type: 'season', key: 'season:' + x.id + (last ? ':last' : ''), s: x, by, C, items: its }); break; }
  }
  const fresh = new Set(S.flags.filter(f => f.type === 'down').map(f => f.id));
  const deals = L.filter(p => p.deal).map(p => { const u = unit(p); return { p, pct: Math.round((1 - u.deal / u.price) * 100) }; }).filter(d => d.pct >= 8)
    .sort((a, b) => (fresh.has(b.p.id) - fresh.has(a.p.id)) || (b.pct * (b.p.pop + 40) + hsi(b.p.id + wk) % 400) - (a.pct * (a.p.pop + 40) + hsi(a.p.id + wk) % 400));
  if (deals.length >= 3) { const its = mmDistinct(deals.map(d => d.p)); out.push({ type: 'deal', key: 'deal:' + its.map(p => p.id).join(','), items: its, pct: Object.fromEntries(deals.map(d => [d.p.id, d.pct])) }); }
  const tk = hasSignal() ? topKeys(PZ.cat, 1)[0] : null, tc = tk && CAT.find(x => x.id === tk), mine = tc ? L.filter(p => p.cat === tc.id) : [];
  const pool = mine.length >= 6 ? mine : L, jit = p => p.pop + (hsi(p.id + wk) % 1000) / 1000 * 16;
  const top = mmDistinct([...pool].sort((a, b) => jit(b) - jit(a)));
  if (top.length === 3) out.push({ type: 'top3', key: 'top3:' + (pool === mine ? tc.id : 'all') + ':' + wk, items: top, cat: pool === mine ? tc : null });
  const nw = L.filter(p => p.isNew);
  if (nw.length >= 6) out.push({ type: 'new', key: 'new:' + h + ':' + nw.length, n: nw.length, items: mmDistinct([...nw].filter(p => !top.includes(p)).sort((a, b) => jit(b) - jit(a))) });
  return out;
}
function mmPick() {
  const C = mmCands(); if (!C.length) return null;
  const seen = mem.get('mmSeen', []), last = mem.get('mmTypes', []).slice(-2);
  const d = C.find(c => c.type === 'drop' && !seen.includes(c.key)); if (d) return d;
  const pri = { season: 0, deal: 1, new: 2, top3: 3 };
  const pool = C.filter(c => c.type !== 'drop' && !seen.includes(c.key)).sort((a, b) => (last.includes(a.type) - last.includes(b.type)) || pri[a.type] - pri[b.type]);
  return pool[0] || C.find(c => c.type === 'top3') || C[0];
}
const mmGate = () => !S.pref15.mmOff && Date.now() > mem.get('mmSnooze', 0) && Date.now() - mem.get('mmLast', 0) > MM_GAP;
const mmCtx = () => S.dir === 'tr' && S.view === 'home' && !$('#modal').classList.contains('open') && !$('#cart').classList.contains('open') && !(typeof AS !== 'undefined' && AS.open) && !document.hidden && !introOn();
function mmBoot() {
  const land = (MM_LAND || '').replace(/^#/, '') || 'home';
  if (land !== 'home' && !land.startsWith('bag-')) return;
  const go = () => setTimeout(() => {
    if (MM.open || !mmCtx()) return;
    if (S.homeAs && (MM.giftDue || mmGate())) { MM.giftDue = false; mem.set('mmLast', Date.now()); mmGift(); return; }
    if (mmGate()) { const m = mmPick(); if (m) mmShow(m); }
  }, 1150);
  const wait = () => { if (introOn() && !INTRO.classList.contains('out')) { setTimeout(wait, 200); return; } go(); };
  wait();
}
const mmW = toks => toks.map(t => `<span class="mm-w">${t}</span>`).join(' ');
function mmItem(m, p, i) {
  const c = curNow('tr'), u = unit(p), now = cv(u.deal, c), was = p.deal ? cv(u.price, c) : null;
  const badge = m.type === 'top3' ? `<span class="mm-rk">${i + 1}</span>` : m.type === 'deal' ? `<span class="mm-rk mm-pct">−${m.pct[p.id]}%</span>` : m.type === 'new' ? '<span class="mm-rk mm-nw">New</span>' : '';
  return `<button class="mm-it" data-mm="open" data-id="${p.id}" aria-label="${esc(p.name)}, ${fmt(now, c)}"><span class="mm-ph">${thumb(p, p.colors[0][1])}${badge}<span class="mm-glare"></span></span><b>${esc(p.name)}</b><span class="mm-pr num">${fmt(now, c)}${was && m.type === 'deal' ? ` <s>${fmt(was, c)}</s>` : ''}</span></button>`;
}
/* ideas that suit who the bag is for */
const relFit = rel => { const f = ['Mum', 'Grandma', 'Sister'].includes(rel), m = ['Dad', 'Grandpa', 'Brother'].includes(rel); return p => !(f && p.cat === 'men') && !(m && ['women', 'modest'].includes(p.cat)) && p.sub !== 'lingerie' && !/boxer|brief|\bbra\b/i.test(p.name); };
const pkName = k => ((REG[S.region].pickups.find(x => x[0] === k) || REG[S.region].pickups[0])[1]);
const catsLabel = cats => !cats || !cats.length ? 'anything in the shop' : cats.map(id => ((CAT.find(x => x.id === id) || {}).name || '').toLowerCase()).filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1');
function mmContent(m) {
  const c = curNow('tr'), city = REG[S.region].city, row = () => `<div class="mm-row">${m.items.map((p, i) => mmItem(m, p, i)).join('')}</div>`;
  if (m.type === 'gift') {
    const V = m.V, g = mmGreet(first(V.name)), bal = flo(V.bal * CUR[c].rate(), c);
    return { g, eb: [g.loc + ',', esc(g.who)], tt: [esc(V.from), 'sent', 'you', 'a', '<em>bag</em>'],
      body: `<div class="mm-gift"><span class="mm-gbal num" data-to="${bal}" data-c="${c}">${fmt(0, c)}</span><small>to spend on ${esc(catsLabel(V.cats))}. Collect at ${esc(pkName(V.pk))}.</small>${V.note ? `<q class="mm-q">${esc(V.note)}</q>` : ''}</div>${m.items.length === 3 ? `<p class="mm-sub mm-ideas">A few ideas inside your bag</p>${row()}` : ''}`,
      cta: ['Start shopping', 'close'] };
  }
  const g = mmGreet(), eb = g.who ? [g.loc + ',', esc(g.who)] : [g.loc];
  if (m.type === 'drop') {
    const d = m.drops[0], p = d.p, was = cv(d.was, c), now = cv(d.now, c), more = m.drops.length - 1;
    return { g, eb, tt: ['Something', 'you', 'saved', 'just', 'got', '<em>cheaper</em>'], sub: more ? `And ${more} more of your saved things.` : 'Down since you saved it.',
      body: `<div class="mm-hero"><button class="mm-it mm-big" data-mm="open" data-id="${p.id}" aria-label="${esc(p.name)}"><span class="mm-ph">${thumb(p, p.colors[0][1])}<span class="mm-glare"></span></span></button><div class="mm-hx"><b>${esc(p.name)}</b><span class="mm-was num"><s>${fmt(was, c)}</s></span><span class="mm-now num" data-from="${was}" data-to="${now}" data-c="${c}">${fmt(was, c)}</span><span class="mm-save">You save ${fmt(rnd(was - now, c), c)}</span></div></div>`,
      cta: p.sizes ? ['Choose a size', 'p-' + p.id] : ['Add to bag', 'add:' + p.id] };
  }
  if (m.type === 'season') {
    const days = Math.max(1, Math.ceil((m.s.at - Date.now()) / 864e5));
    return { g, eb, tt: [esc(m.s.name), 'is', 'in', `<em data-to="${days}">${days}</em>`, days === 1 ? 'day' : 'days'], sub: `Order by ${wday(m.by)} to have it in ${city} in time.`, body: row(), cta: [`Shop ${esc(m.C.name.toLowerCase())}`, 'col-' + m.C.id] };
  }
  if (m.type === 'deal') return { g, eb, tt: ['Just', 'went', 'on', '<em>offer</em>'], sub: 'From today’s price drops, picked for you.', body: row(), cta: ['All deals', 'deals'] };
  if (m.type === 'new') return { g, eb, tt: [`<em data-to="${m.n}">${m.n}</em>`, 'new', 'things', 'just', 'landed'], sub: `New in Shop ${esc(HUBS[S.hub].name)} this week.`, body: row(), cta: ['See what’s new', 'col-new'] };
  return { g, eb, tt: m.cat ? ['This', 'week’s', 'top', '<em>3</em>', 'in', esc(m.cat.name)] : ['This', 'week’s', 'top', '<em>3</em>'], sub: `Most wanted in ${city} since Monday.`, body: row(), cta: m.cat ? [`More ${esc(m.cat.name.toLowerCase())}`, 'c-' + m.cat.id] : ['Shop by department', 'cats'] };
}
function mmShow(m, o = {}) {
  if (MM.open) return; mmPillOff(true);
  const k = mmContent(m), ph = isPhone(), el = document.createElement('section');
  el.id = 'mm'; el.className = `mm mt-${m.type} k${k.g.k}${ph ? ' mob' : ''}`; el.setAttribute('aria-label', m.type === 'gift' ? 'Your bag from home' : 'Picked for you'); el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<div class="mm-card"><span class="mm-aura" aria-hidden="true"></span><span class="mm-stars" aria-hidden="true"></span><span class="mm-sheen" aria-hidden="true"></span>${ph ? '<span class="mm-grab" aria-hidden="true"></span>' : ''}
    <button class="mm-x" data-mm="close" aria-label="Close">${I('x')}</button>
    <div class="mm-hd"><span class="mm-eb"><i class="mm-sky k${k.g.k}" aria-hidden="true"></i>${mmW(k.eb)}</span><h3 class="mm-tt">${mmW(k.tt)}</h3>${k.sub ? `<p class="mm-sub">${k.sub}</p>` : ''}</div>
    ${k.body}
    <div class="mm-ft">${k.cta ? `<button class="mm-cta" data-mm="cta" data-v="${k.cta[1]}">${k.cta[0]}${I('right')}</button>` : '<span></span>'}${m.type === 'gift' ? '' : '<button class="mm-less" data-mm="less">Fewer of these</button>'}</div>
    <span class="mm-prog" aria-hidden="true"><i></i></span></div>`;
  document.body.appendChild(el); document.body.classList.add('mm-on');
  if (ph && !mem.get('peekTip', 0)) { mem.set('peekTip', 1); MM.peek = true; }
  Object.assign(MM, { open: true, el, m, t0: performance.now() });
  if (!o.again && m.type !== 'gift') { mem.set('mmLast', Date.now()); mem.set('mmTypes', [...mem.get('mmTypes', []), m.type].slice(-6)); mem.set('mmSeen', [...mem.get('mmSeen', []), m.key].slice(-16)); }
  mmEnter(el, !!o.again); mmWire(el);
  mmTimer(o.again ? 9000 : m.type === 'gift' ? 16000 : 12500);
}
function mmEnter(el, quick) {
  const card = el.querySelector('.mm-card'), ph = el.classList.contains('mob'), q = quick ? .45 : 1;
  if (reduced()) { ani(card, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); mmCounts(el, true); el.classList.add('lit'); return; }
  ani(card, [{ opacity: 0, filter: 'blur(16px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)' });
  ani(card, ph ? [{ transform: 'translateY(115%)' }, { transform: 'none' }] : [{ transform: 'translate3d(-28px,72px,0) scale(.84) rotateX(22deg)' }, { transform: 'none' }], { duration: SPR.soft.d, easing: SPR.soft.e });
  ani(el.querySelector('.mm-aura'), [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.2)', offset: .4 }, { opacity: 1, transform: 'none' }], { duration: 1800, easing: EOUT });
  ani(el.querySelector('.mm-sheen'), [{ transform: 'translateX(-130%)' }, { transform: 'translateX(130%)' }], { duration: 1200, delay: 420 * q, easing: 'cubic-bezier(.45,0,.2,1)' });
  el.querySelectorAll('.mm-w').forEach((w, i) => ani(w, [{ opacity: 0, transform: 'translateY(.7em) rotate(4deg)', filter: 'blur(7px)' }, { opacity: 1, transform: 'none', filter: 'blur(0px)' }], { duration: 680, delay: 170 * q + i * 52, easing: EOUT }));
  const sub = el.querySelectorAll('.mm-sub'); sub.forEach(s => ani(s, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 560 * q, easing: EOUT }));
  const its = [...el.querySelectorAll('.mm-row .mm-it')], rs = its.map(x => x.getBoundingClientRect()), mid = rs[1] || rs[0];
  its.forEach((it, i) => {
    const dx = mid ? mid.left - rs[i].left : 0;
    ani(it, [{ opacity: 0, transform: `translate3d(${dx}px,34px,0) rotate(${(i - 1) * -11}deg) rotateY(${(i - 1) * 38}deg) scale(.74)` }, { opacity: 1, offset: .22 }, { opacity: 1, transform: 'none' }], { duration: SPR.soft.d, delay: 440 * q + i * 85, easing: SPR.soft.e });
  });
  el.querySelectorAll('.mm-rk').forEach((b, i) => ani(b, [{ transform: 'scale(0) rotate(-45deg)' }, { transform: 'none' }], { duration: SPR.pop.d, delay: 860 * q + i * 120, easing: SPR.pop.e }));
  const big = el.querySelector('.mm-big'); if (big) ani(big, [{ opacity: 0, transform: 'translateX(-20px) rotate(-8deg) scale(.78)' }, { opacity: 1, transform: 'none' }], { duration: SPR.soft.d, delay: 380 * q, easing: SPR.soft.e });
  el.querySelectorAll('.mm-hx > *, .mm-gift > *').forEach((x, i) => ani(x, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 480 * q + i * 80, easing: EOUT }));
  ani(el.querySelector('.mm-ft'), [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 980 * q, easing: EOUT });
  setTimeout(() => { if (MM.el === el) { el.classList.add('lit'); mmCounts(el); } }, 700 * q);
}
function mmCounts(el, instant) {
  el.querySelectorAll('[data-to]').forEach(x => {
    const to = +x.dataset.to, from = x.dataset.from != null ? +x.dataset.from : 0, c = x.dataset.c;
    const f = v => c ? fmt(CUR[c].dec ? Math.round(v * 100) / 100 : Math.round(v / CUR[c].step) * CUR[c].step, c) : String(Math.round(v)), end = c ? fmt(to, c) : String(to);
    if (instant || reduced()) { x.textContent = end; return; }
    const down = from > to;
    tween(down ? 1150 : 1400, k => { x.textContent = f(from + (to - from) * k); }, k => k === 1 ? 1 : 1 - Math.pow(2, -10 * k)).then(() => { x.textContent = end; if (down || c) mmSpark(x); });
  });
}
function mmSpark(x) {
  if (reduced() || !MM.el) return; const card = MM.el.querySelector('.mm-card'), r = x.getBoundingClientRect(), hr = card.getBoundingClientRect();
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('i'), a = i / 14 * Math.PI * 2 + Math.random() * .4, d = 24 + Math.random() * 30;
    s.className = 'mm-spk'; s.style.left = (r.left - hr.left + Math.min(r.width, 120) * .5) + 'px'; s.style.top = (r.top - hr.top + r.height * .5) + 'px'; card.appendChild(s);
    const an = ani(s, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${(Math.cos(a) * d).toFixed(1)}px), calc(-50% + ${(Math.sin(a) * d).toFixed(1)}px)) scale(0)`, opacity: 0 }], { duration: 650 + Math.random() * 350, easing: EOUT, fill: 'forwards' });
    if (an) an.onfinish = () => s.remove(); else s.remove();
  }
  buzz('light');
}
function mmTimer(ms) {
  const bar = MM.el.querySelector('.mm-prog i');
  MM.anim = ani(bar, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: ms, easing: 'linear', fill: 'forwards' });
  if (MM.anim) MM.anim.onfinish = () => mmClose('auto'); else MM.to = setTimeout(() => mmClose('auto'), ms);
}
const mmHold = on => { if (!MM.anim) return; if (on) MM.anim.pause(); else if (MM.anim.playState === 'paused') MM.anim.play(); };
function mmTilt(it, e) { const r = it.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; it.style.transform = `perspective(600px) rotateY(${(x * 16).toFixed(2)}deg) rotateX(${(-y * 16).toFixed(2)}deg) translateZ(10px)`; it.style.setProperty('--gx', ((x + .5) * 100).toFixed(1) + '%'); it.style.setProperty('--gy', ((y + .5) * 100).toFixed(1) + '%'); it.classList.add('tilt'); }
function mmUntilt(it) { it.style.transform = ''; it.classList.remove('tilt'); }
function mmWire(el) {
  const card = el.querySelector('.mm-card');
  card.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') mmHold(true); });
  card.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; if (!card.contains(document.activeElement)) mmHold(false); el.querySelectorAll('.mm-it').forEach(mmUntilt); });
  card.addEventListener('focusin', () => mmHold(true));
  card.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || reduced()) return; const it = e.target.closest('.mm-it'); el.querySelectorAll('.mm-it').forEach(x => { if (x !== it) mmUntilt(x); }); if (it) mmTilt(it, e); });
  card.addEventListener('click', e => { const b = e.target.closest('[data-mm]'); if (!b || card.dataset.dragged) return; e.preventDefault(); e.stopPropagation(); mmAct(b); });
  if (el.classList.contains('mob')) mmSwipe(el, card);
}
function mmSwipe(el, card) {
  let y0 = 0, x0 = 0, dy = 0, t0 = 0, on = false, drag = false;
  card.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; on = true; drag = false; y0 = e.clientY; x0 = e.clientX; t0 = performance.now(); dy = 0; mmHold(true); });
  card.addEventListener('pointermove', e => {
    if (!on) return; const d = e.clientY - y0;
    if (!drag && Math.abs(d) > 8 && Math.abs(d) > Math.abs(e.clientX - x0)) { drag = true; try { card.setPointerCapture(e.pointerId); } catch (x) {} }
    if (!drag) return; dy = d > 0 ? d : d / 6; card.style.transform = `translateY(${dy.toFixed(1)}px)`;
  });
  const up = () => {
    if (!on) return; on = false; if (!drag) return;
    card.dataset.dragged = '1'; setTimeout(() => { delete card.dataset.dragged; }, 60);
    const v = dy / Math.max(1, performance.now() - t0);
    if (dy > 70 || v > .55) { mmClose('swipe', dy); return; }
    card.style.transform = ''; ani(card, [{ transform: `translateY(${dy.toFixed(1)}px)` }, { transform: 'none' }], { duration: SPR.firm.d, easing: SPR.firm.e });
  };
  card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
}
function mmAct(b) {
  const k = b.dataset.mm;
  if (k === 'close') { mmClose('x'); return; }
  if (k === 'less') { mem.set('mmSnooze', Date.now() + 7 * 864e5); mmClose('less'); toast('Got it. Fewer of these for a while', 'check'); return; }
  if (k === 'open') { const id = b.dataset.id; mmFly(b, () => nav('p-' + id)); return; }
  if (k === 'cta') {
    const v = b.dataset.v; mmClose('cta');
    if (v === 'close') { buzz('light'); return; }
    if (v.startsWith('add:')) { const p = byId(v.slice(4)); if (p) { addToCart(p.id, 0, null, 1, b); toast(`${esc(p.name)} is in your bag`, 'bag', { label: 'View bag', a: 'cart' }); } return; }
    nav(v);
  }
}
function mmFly(it, done) {
  if (reduced()) { mmClose('open'); done(); return; }
  ani(it, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-16px) scale(1.14)', opacity: 0 }], { duration: 300, easing: EOUT, fill: 'forwards' });
  setTimeout(() => { mmClose('open'); done(); }, 150);
}
function mmClose(why, dy = 0) {
  if (!MM.open) return; const el = MM.el, card = el.querySelector('.mm-card'), dur = performance.now() - MM.t0;
  MM.open = false; if (MM.anim) MM.anim.cancel(); clearTimeout(MM.to); document.body.classList.remove('mm-on');
  if (why === 'x' || why === 'swipe' || why === 'esc') { let q = mem.get('mmQuick', 0); q = dur < 3500 ? q + 1 : 0; if (q >= 2) { mem.set('mmSnooze', Date.now() + 3 * 864e5); q = 0; } mem.set('mmQuick', q); }
  else if (why === 'open' || why === 'cta') mem.set('mmQuick', 0);
  if (MM.peek) { MM.peek = false; setTimeout(() => { if (S.view === 'home' && !$('#modal').classList.contains('open')) toast('Tip: press and hold any product for a quick look', 'eye'); }, 1400); }
  if (why === 'auto' && !reduced()) { mmToPill(el); return; }
  const ph = el.classList.contains('mob'), rm = () => el.remove();
  const a = reduced() ? ani(card, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' })
    : ani(card, [{ opacity: 1, transform: `translateY(${dy}px)`, filter: 'blur(0px)' }, { opacity: 0, transform: ph ? 'translateY(110%)' : 'translate3d(0,30px,0) scale(.93)', filter: 'blur(8px)' }], { duration: ph ? 340 : 280, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
  if (a) a.onfinish = rm; else rm();
}
function mmToPill(el) {
  const card = el.querySelector('.mm-card'), m = MM.m, pill = document.createElement('button');
  pill.type = 'button'; pill.className = 'mm-pill' + (el.classList.contains('mob') ? ' mob' : ''); pill.setAttribute('aria-label', 'Open your picks again');
  pill.innerHTML = `<span class="mm-faces">${m.items.slice(0, 3).map(p => `<span>${thumb(p, p.colors[0][1])}</span>`).join('')}</span><span class="mm-pl">${m.type === 'gift' ? 'Your bag' : m.type === 'drop' ? 'Price drop' : 'Picks for you'}</span><span class="mm-px" data-mmp="x" role="button" aria-label="Dismiss">${I('x')}</span>`;
  document.body.appendChild(pill); MM.pill = pill;
  const a = card.getBoundingClientRect(), b = pill.getBoundingClientRect();
  card.style.transformOrigin = '0 0';
  const an = ani(card, [{ transform: 'none', opacity: 1, borderRadius: '26px' }, { transform: `translate(${(b.left - a.left).toFixed(1)}px,${(b.top - a.top).toFixed(1)}px) scale(${(b.width / a.width).toFixed(3)},${(b.height / a.height).toFixed(3)})`, opacity: 0, borderRadius: '999px' }], { duration: 620, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' });
  if (an) an.onfinish = () => el.remove(); else el.remove();
  ani(pill, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'none' }], { duration: SPR.pop.d, delay: 300, easing: SPR.pop.e });
  pill.querySelectorAll('.mm-faces span').forEach((f, i) => ani(f, [{ transform: 'translateX(-10px) scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: SPR.pop.d, delay: 420 + i * 70, easing: SPR.pop.e }));
  pill.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-mmp]')) { mmPillOff(); return; } mmPillOff(true); mmShow(m, { again: true }); });
  MM.pillT = setTimeout(() => mmPillOff(), 45000);
}
function mmPillOff(now) {
  const p = MM.pill; if (!p) return; MM.pill = null; clearTimeout(MM.pillT);
  if (now || reduced()) { p.remove(); return; }
  const a = ani(p, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.7) translateY(8px)' }], { duration: 240, fill: 'forwards', easing: 'ease-in' });
  if (a) a.onfinish = () => p.remove(); else p.remove();
}
function mmGift() {
  const V = hbView(); if (!V || MM.open || S.view !== 'home' || S.dir !== 'tr') return;
  const L = live('tr').filter(hasPh).filter(p => !V.cats.length || V.cats.includes(p.cat)).filter(relFit(V.rel));
  mmShow({ type: 'gift', key: 'gift', V, items: mmDistinct(L.filter(p => unit(p).deal <= V.bal).sort((a, b) => b.pop - a.pop)) });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && MM.open && !$('#modal').classList.contains('open')) mmClose('esc'); });
const _askHint15 = askHint;
askHint = function () { if (MM.open) { setTimeout(askHint, 4000); return; } _askHint15(); };

/* ---------- Send a bag home: family at home choose what they need, you set the limit and pay from abroad ---------- */
S.homebags = mem.get('homebags', []);
S.pref15 = mem.get('pref15', {});
S.hbRemote = mem.get('hbRemote', {});
S.homeAs = mem.get('homeAs', null);
const hbSave = () => { mem.set('homebags', S.homebags); mem.set('pref15', S.pref15); mem.set('hbRemote', S.hbRemote); mem.set('homeAs', S.homeAs && !S.homeAs.preview ? S.homeAs : null); };
const HB_CUR = [['GBP', '£', 'Pounds'], ['USD', '$', 'Dollars'], ['EUR', '€', 'Euros'], ['ZAR', 'R', 'Rand']];
const HB_PRE = { GBP: [25, 50, 100, 200], USD: [30, 60, 120, 250], EUR: [30, 60, 120, 250], ZAR: [500, 1000, 2000, 4000] };
const HB_REL = ['Mum', 'Dad', 'Grandma', 'Grandpa', 'Sister', 'Brother', 'Partner', 'Friend'];
const toUsd = (v, c) => v / CUR[c].rate();
const sAmt = (usd, c) => fmt(sval(usd, c), c);
function hbNext(b) { const d = new Date(b.period || b.created); d.setMonth(d.getMonth() + 1); return d; }
const hbBal = b => Math.max(0, (b.pot || 0) + (b.topUsd || 0) - (b.spentUsd || 0));
function hbRoll(b) {
  if (b.freq !== 'month') return; let n = 0;
  while (Date.now() >= +hbNext(b) && n++ < 24) { const left = hbBal(b); b.period = +hbNext(b); b.pot = (b.roll ? left : 0) + (b.paused ? 0 : b.usd); b.topUsd = 0; b.spentUsd = 0; }
}
function hbView() {
  const a = S.homeAs; if (!a) return null;
  const b = S.homebags.find(x => x.id === a.id);
  if (b) { hbRoll(b); return { id: b.id, local: true, preview: !!a.preview, from: b.from, name: b.to.name, rel: b.to.rel, bal: hbBal(b), cats: b.cats || [], askUsd: b.ask || 0, note: b.note || '', pk: b.to.pickup, b }; }
  if (a.preview) return null;
  const sp = (S.hbRemote[a.id] || {}).spent || 0;
  return { id: a.id, local: false, from: a.f, name: a.n, rel: a.r, bal: Math.max(0, a.u - sp), cats: a.c || [], askUsd: a.a || 0, note: a.m || '', pk: a.p };
}
const hbOK = (p, V) => !V.cats.length || V.cats.includes(p.cat);
const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
function hbLink(b) { hbRoll(b); return location.href.split('#')[0] + '#bag-' + b64e(JSON.stringify({ i: b.id, f: b.from, n: b.to.name, r: b.to.rel, u: Math.round(hbBal(b) * 100) / 100, c: b.cats, a: b.ask, m: b.note, p: b.to.pickup })); }
function hbWa(b) {
  const txt = `Hi ${first(b.to.name)}, I’ve set up a shopping bag for you on Nyasa202. Choose what you need and collect it at ${pkName(b.to.pickup)}. Open it here: ${hbLink(b)}`;
  return `https://wa.me/${b.to.wa.replace(/\D/g, '')}?text=${encodeURIComponent(txt)}`;
}
function hbOpen(code) {
  try {
    const d = JSON.parse(b64d(code)); if (!d || !d.i) throw 0;
    const pks = REG[S.region].pickups.map(x => x[0]), str = (v, n) => String(v == null ? '' : v).slice(0, n);
    S.homeAs = S.homebags.find(x => x.id === d.i) ? { id: d.i, preview: true }
      : { id: str(d.i, 16), f: str(d.f, 30), n: str(d.n, 40), r: str(d.r, 20), u: Math.max(0, Math.min(5000, +d.u || 0)), c: Array.isArray(d.c) ? d.c.filter(x => typeof x === 'string' && CAT.find(k => k.id === x)) : [], a: Math.max(0, +d.a || 0), m: str(d.m, 160), p: pks.includes(d.p) ? d.p : pks[0] };
    if (!S.homeAs.preview && !S.homeAs.f) S.homeAs.f = 'Family';
    S.dir = 'tr'; save(); hbSave(); MM.giftDue = true; return true;
  } catch (e) { return false; }
}

/* routing: #send-home is its own page, #bag-… opens a bag someone sent */
const _parseHash15 = parseHash;
parseHash = function (h) {
  const k = (h || '').replace(/^#/, '');
  if (k === 'send-home') return { view: 'sendhome' };
  if (k.startsWith('bag-')) { if (hbOpen(k.slice(4))) { try { history.replaceState(null, '', '#home'); } catch (e) {} } return { view: 'home' }; }
  return _parseHash15(h);
};
const _render15 = render;
render = function (quiet) {
  if (S.view !== 'home') { mmPillOff(); if (MM.open) mmClose('nav'); }
  if (S.view === 'sendhome') {
    const html = sendhomeView(); $('#main').innerHTML = quiet ? html : `<div class="fade-in">${html}</div>`;
    rendered = true; renderHeader(); tickAll(); measure(); hbArt(); return;
  }
  _render15(quiet);
  if (S.homeAs && S.dir === 'tr' && ['home', 'listing', 'cats'].includes(S.view)) { const w = $('#main .wrap'); if (w) w.insertAdjacentHTML('afterbegin', hbBanner()); }
  if (S.view === 'account') yrCount();
};
const _setDir15 = setDir;
setDir = function (d, keepQ) { if (S.view === 'sendhome' && d === 'mw' && !keepQ) { S.dir = d; save(); nav('home'); return; } _setDir15(d, keepQ); };

function hbBanner() {
  const V = hbView(); if (!V) return '';
  const c = curNow('tr');
  return `<div class="hb-ban ${V.preview ? 'pv' : ''}"><span class="hb-ban-ic">${I('gift')}</span><span class="hb-ban-t"><b>${V.preview ? `Previewing as ${esc(first(V.name))}` : `Your bag from ${esc(V.from)}`}</b><small><span class="num">${fmt(flo(V.bal * CUR[c].rate(), c), c)}</span> left · ${esc(catsLabel(V.cats))}</small></span><button class="hb-ban-b" data-a="${V.preview ? 'hbexit' : 'hbgift'}">${V.preview ? 'Exit preview' : 'Open'}</button></div>`;
}

/* the page */
function shArt() {
  const r = REG[S.region], city = r.city, who = isZW() ? 'Rudo' : 'Grace';
  return `<svg class="sh-svg" viewBox="0 0 520 360" role="img" aria-label="A bag flying from you to ${esc(city)}">
    <defs><radialGradient id="shg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFC978" stop-opacity=".55"/><stop offset="1" stop-color="#FFC978" stop-opacity="0"/></radialGradient></defs>
    <g class="sh-lat" fill="none" stroke="rgba(255,255,255,.08)"><ellipse cx="260" cy="420" rx="420" ry="250"/><ellipse cx="260" cy="420" rx="340" ry="190"/><ellipse cx="260" cy="420" rx="260" ry="130"/><path d="M260 170v260M120 205q60 110 0 230M400 205q-60 110 0 230"/></g>
    <g class="sh-dots" fill="#fff">${Array.from({ length: 22 }, (_, i) => `<circle cx="${(hsi('x' + i) % 500) + 10}" cy="${(hsi('y' + i) % 150) + 8}" r="${i % 4 ? .9 : 1.5}" style="--d:${(i % 7) * .6}s"/>`).join('')}</g>
    <path class="sh-route" d="M84 104 C 190 -6 360 28 420 262" fill="none"/>
    <path class="sh-trail" d="M84 104 C 190 -6 360 28 420 262" fill="none" pathLength="100"/>
    <g transform="translate(84 104)"><circle class="sh-ring" r="10"/><circle r="5.5" fill="#fff"/></g>
    <text x="84" y="138" class="sh-lb" text-anchor="middle">You, abroad</text>
    <g transform="translate(420 262)"><circle r="60" fill="url(#shg)"/><circle class="sh-ring" r="11"/><circle r="6.5" fill="#FFC978"/></g>
    <text x="420" y="300" class="sh-lb" text-anchor="middle">${esc(city)}</text>
    <g class="sh-bag"><g class="sh-bag-i"><rect x="-17" y="-14" width="34" height="30" rx="7" fill="#FFC978"/><path d="M-8 -14v-5a8 8 0 0 1 16 0v5" fill="none" stroke="#2A2203" stroke-width="2.6" stroke-linecap="round"/><path d="M0 -14V16M-17 1H17" stroke="#C4421B" stroke-width="3"/></g></g>
    <g class="sh-pops" font-size="12.5" font-weight="650">
      <g class="sh-pop" style="--i:0" transform="translate(268 196)"><rect x="-6" y="-17" width="164" height="30" rx="15"/><text x="10" y="3">${who} picked a duvet</text></g>
      <g class="sh-pop" style="--i:1" transform="translate(250 236)"><rect x="-6" y="-17" width="148" height="30" rx="15"/><text x="10" y="3">…and school shoes</text></g>
      <g class="sh-pop" style="--i:2" transform="translate(262 316)"><rect x="-6" y="-17" width="128" height="30" rx="15"/><text x="10" y="3">Collected ✓</text></g>
    </g></svg>`;
}
let HB_ART = 0;
function hbArt() {
  const svg = $('.sh-svg'); if (!svg) return; const path = svg.querySelector('.sh-route'), bag = svg.querySelector('.sh-bag'); if (!path || !bag || !path.getTotalLength) return;
  const L = path.getTotalLength(), id = ++HB_ART, at = k => path.getPointAtLength(L * k);
  const put = k => { const p = at(k), q = at(Math.min(1, k + .01)), ang = Math.atan2(q.y - p.y, q.x - p.x) * 57.3 * .25, s = k > .85 ? 1 - (k - .85) * 2.2 : 1; bag.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${s.toFixed(3)})`); };
  if (reduced()) { put(.55); return; }
  const loop = () => { if (id !== HB_ART || !document.contains(svg)) return; bag.style.opacity = 1; tween(3400, put, k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2).then(() => { if (id !== HB_ART) return; ani(bag, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }); svg.classList.remove('land'); void svg.getBoundingClientRect(); svg.classList.add('land'); setTimeout(loop, 3600); }); };
  loop();
}
function sendhomeView() {
  const r = REG[S.region], bags = S.homebags.filter(b => (b.region || 'MW') === S.region), pay = r.pay.slice(0, 2).map(x => x[2]).join(' or ');
  const steps = [['wallet', 'Set the allowance', 'Choose an amount, every month or just once, and what it can be spent on.'], ['bag', 'They shop at home', `They get a WhatsApp link, choose what they need and collect at ${esc(r.pickups[0][1])} or another pickup point.`], ['eye', 'You see every bag', 'A message for each order. Bigger bags wait for your OK before they ship.']];
  const faq = [['What can they buy?', 'Anything in the shop that delivers to ' + esc(r.name) + ', or only the departments you choose. Delivery comes out of the allowance too.'], ['What if they want something that costs more?', `They pay the difference themselves, with ${esc(pay)} or a card.`], ['What do they see?', `What they have left to spend, in their own money. You always see it in yours.`], ['Can I stop it?', 'Yes. Pause or stop any time, and top up whenever you like.']];
  return `<div class="wrap sh">
    <section class="sh-hero">
      <div class="sh-copy"><span class="sh-eb">${I('gift')}New · for family abroad</span><h1>Send a bag <em>home</em></h1>
        <p>Give family in ${esc(r.name)} a shopping allowance. They choose what they need from the shop and collect it near home. You pay from wherever you live.</p>
        <div class="sh-ctas"><button class="btn sh-gold press" data-a="hbnew">${I('plus')}Set one up</button><button class="btn sh-ghost" data-a="hbhow">How it works</button></div>
        <ul class="sh-pts"><li>${I('check')}They choose, so it’s never the wrong size</li><li>${I('check')}You set the limit and what it covers</li><li>${I('check')}You see every bag they make</li></ul></div>
      <div class="sh-art" aria-hidden="true">${shArt()}</div>
    </section>
    ${bags.length ? `<section class="blk fade-in" id="mybags"><div class="sec-head"><div><h2>Your bags</h2><p>${bags.length === 1 ? 'One person at home shops with your money.' : `${bags.length} people at home shop with your money.`}</p></div><button class="btn sec sm" data-a="hbnew">${I('plus')}New bag</button></div><div class="hb-grid">${bags.map(hbCard).join('')}</div></section>` : ''}
    <section class="blk" id="how">${head('How it works')}<ol class="sh-steps">${steps.map(([ic, t, d], i) => `<li style="--i:${i}"><span class="sh-n">${i + 1}</span><span class="sh-si">${I(ic)}</span><b>${t}</b><p>${d}</p></li>`).join('')}</ol></section>
    <section class="blk">${head('Questions people ask')}<div class="sh-faq">${faq.map(([q, a]) => `<details><summary>${q}${I('down')}</summary><p>${a}</p></details>`).join('')}</div></section>
  </div>`;
}
function hbCard(b) {
  hbRoll(b);
  const c = b.cur, bal = hbBal(b), tot = (b.pot || 0) + (b.topUsd || 0), pct = tot ? Math.max(0, Math.min(1, bal / tot)) : 0, nm = first(b.to.name);
  const waits = S.orders.filter(o => o.gift && o.gift.id === b.id && o.hold === 'ask'), log = (b.log || []).slice(0, 4);
  return `<article class="hb" data-hb="${b.id}">
    <div class="hb-top"><span class="hb-ring" style="--p:${pct.toFixed(3)}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle class="fg" cx="24" cy="24" r="21" pathLength="100"/></svg><span>${esc(initials(b.to.name))}</span></span>
      <div class="hb-who"><h3>${esc(b.to.name)}</h3><p>${esc(b.to.rel)} · ${esc(pkName(b.to.pickup))}</p></div><span class="hb-st ${b.paused ? 'off' : ''}">${b.paused ? 'Paused' : b.freq === 'month' ? 'Monthly' : 'One-off'}</span></div>
    <div class="hb-bal"><b class="num">${sAmt(bal, c)}</b><small>left of ${sAmt(tot, c)}${b.freq === 'month' ? ` · ${b.paused ? 'top-ups paused' : 'tops up ' + dfmt(hbNext(b))}` : ''}</small></div>
    <div class="hb-bar"><i style="width:${(pct * 100).toFixed(1)}%"></i></div>
    ${waits.map(o => `<div class="hb-ask"><span class="hb-ask-t">${I('bell')}<span><b>${esc(nm)} wants to use ${sAmt(o.gift.usd, c)}</b><small>${o.items.slice(0, 2).map(([id]) => esc((byId(id) || {}).name || 'Item')).join(', ')}${o.items.length > 2 ? ` and ${o.items.length - 2} more` : ''}</small></span></span><span class="hb-ask-b"><button class="btn sec sm" data-a="hbno" data-no="${o.no}">Not now</button><button class="btn pri sm" data-a="hbyes" data-no="${o.no}">${I('check')}OK it</button></span></div>`).join('')}
    ${log.length ? `<div class="hb-log">${log.map(x => `<div class="hb-li"><span class="hb-ths">${x.ids.slice(0, 3).map(id => { const p = byId(id); return p ? `<span>${thumb(p, p.colors[0][1])}</span>` : ''; }).join('')}</span><span><b>${sAmt(x.usd, c)}</b><small>${new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}${x.hold ? ' · needed your OK' : ''}</small></span></div>`).join('')}</div>` : `<p class="hb-empty">${esc(nm)} hasn’t made a bag yet. Send the link so they can start.</p>`}
    ${b.note ? `<p class="hb-note">“${esc(b.note)}”</p>` : ''}
    <div class="hb-acts"><span class="hb-tops">${HB_PRE[c].slice(0, 2).map(v => `<button class="chip" data-a="hbtop" data-id="${b.id}" data-v="${v}">+${fmt(v, c)}</button>`).join('')}</span>
      <button class="btn sec sm" data-a="hbas" data-id="${b.id}">${I('eye')}See what ${esc(nm)} sees</button>
      <a class="btn sec sm" href="${hbWa(b)}" target="_blank" rel="noopener">${I('wa')}Send link</a>
      <span class="hb-icons"><button class="ib sm" data-a="hbedit" data-id="${b.id}" aria-label="Change ${esc(nm)}’s bag">${I('pen')}</button><button class="ib sm" data-a="hbpause" data-id="${b.id}" aria-label="${b.paused ? 'Resume top-ups' : 'Pause top-ups'}">${I(b.paused ? 'play' : 'pause')}</button><button class="ib sm" data-a="hbdel" data-id="${b.id}" aria-label="Stop ${esc(nm)}’s bag">${I('trash')}</button></span></div>
  </article>`;
}

/* the builder: who, how much, what it covers, pay */
function hbNew(edit) {
  const r = REG[S.region], b = edit && S.homebags.find(x => x.id === edit), dc = curNow('tr');
  const cur = ['GBP', 'USD', 'EUR'].includes(dc) ? dc : isZW() ? 'USD' : 'GBP';
  const def = { step: 0, name: isZW() ? 'Rudo Moyo' : 'Grace Banda', rel: 'Mum', wa: r.phone, pickup: r.pickups[0][0], from: S.me && S.me.name ? first(S.me.name) : isZW() ? 'Tatenda' : 'Chisomo', cur, amt: HB_PRE[cur][1], freq: 'month', roll: true, cats: [], ask: 0, note: '', card: '4242 4242 4242 4242', exp: '12 / 28', cvc: '123', err: {} };
  S.hbf = b ? { ...def, step: 1, edit: b.id, name: b.to.name, rel: b.to.rel, wa: b.to.wa, pickup: b.to.pickup, from: b.from, cur: b.cur, amt: b.amt, freq: b.freq, roll: b.roll, cats: [...(b.cats || [])], ask: b.askAmt || 0, note: b.note || '' } : def;
  hbRender(); showModal('mid');
}
const hf = (k, label, type = 'text', ph = '', wide) => `<div class="fld ${wide ? 'wide' : ''}"><label for="hb-${k}">${label}</label><input id="hb-${k}" data-hb="${k}" type="${type}" value="${esc(S.hbf[k])}" placeholder="${esc(ph)}" autocomplete="off">${S.hbf.err[k] ? `<span class="err">${S.hbf.err[k]}</span>` : ''}</div>`;
function hbCould(f) {
  const budget = toUsd(f.amt || 0, f.cur) * .96, out = [], cats = new Set(); let sum = 0;
  const L = live('tr').filter(hasPh).filter(p => !f.cats.length || f.cats.includes(p.cat)).filter(relFit(f.rel)).sort((a, b) => b.pop - a.pop);
  for (const p of L) { if (out.length >= 3) break; const u = unit(p).deal; if (cats.has(p.cat) || sum + u > budget) continue; out.push(p); cats.add(p.cat); sum += u; }
  if (!out.length) return `<p class="meta">Choose a bigger amount to see what it covers.</p>`;
  return `<div class="hb-cx">${out.map(p => `<div class="hb-cxi"><span class="th">${thumb(p, p.colors[0][1])}</span><b>${esc(p.name)}</b><small class="num">${fmt(sval(unit(p).deal, f.cur), f.cur)}</small></div>`).join('')}</div>`;
}
const hbCatList = () => { const ids = new Set(P.filter(p => p.dir === 'tr' && regOK(p) && !p.custom).map(p => p.cat)); return CAT.filter(C => ids.has(C.id)); };
function hbAskOpts(f) { const r5 = v => f.cur === 'ZAR' ? Math.max(50, Math.round(v / 50) * 50) : Math.max(5, Math.round(v / 5) * 5); return [0, r5(f.amt * .4), r5(f.amt * .75)].filter((v, i, a) => a.indexOf(v) === i); }
function hbRender(step, back) {
  const f = S.hbf, r = REG[S.region], nm = first(f.name) || 'them', sh = $('#sheet'); if (!f) return;
  const bar = `<div class="hb-steps" aria-label="Step ${f.step + 1} of 4">${['Who', 'Amount', 'Rules', f.edit ? 'Save' : 'Pay'].map((x, i) => `<span class="${i === f.step ? 'on' : i < f.step ? 'done' : ''}"><i></i>${x}</span>`).join('')}</div>`;
  let body = '', title = '', foot = '';
  if (f.step === 0) {
    title = 'Who is the bag for?';
    body = `<div class="fields">${hf('name', 'Their name')}${hf('wa', 'Their WhatsApp', 'tel')}
      <div class="fld wide"><label>They are your</label><div class="chips">${HB_REL.map(x => `<button type="button" class="chip" data-a="hbrel" data-v="${x}" aria-pressed="${f.rel === x}">${x}</button>`).join('')}</div></div>
      <div class="fld wide"><label>Where they collect</label><div class="opts">${r.pickups.map(([k, n, s]) => `<label class="opt"><input type="radio" name="hbpk" data-hb="pickup" value="${k}" ${f.pickup === k ? 'checked' : ''}><span class="oi">${I('pin')}</span><span><b>${n}</b><small>${s}</small></span></label>`).join('')}</div></div>
      ${hf('from', 'Your first name', 'text', 'So they know it’s from you')}</div>
      <div class="note">${I('info')}<span>Sample details are filled in so you can click straight through.</span></div>`;
  } else if (f.step === 1) {
    title = `How much for ${esc(nm)}?`;
    body = `<div><div class="lbl">You pay in</div><div class="seg" role="group" aria-label="Your currency">${HB_CUR.map(([k, s, n]) => `<button data-a="hbcur" data-v="${k}" aria-pressed="${f.cur === k}">${s} ${n}</button>`).join('')}</div></div>
      <div class="hb-amt"><span class="hb-amt-v num" id="hbAmtV">${fmt(f.amt || 0, f.cur)}</span><small id="hbAmtF">${f.freq === 'month' ? 'every month' : 'once'}</small></div>
      <div class="chips hb-pre">${HB_PRE[f.cur].map(v => `<button type="button" class="chip" data-a="hbamt" data-v="${v}" aria-pressed="${v === f.amt}">${fmt(v, f.cur)}</button>`).join('')}<label class="chip hb-own" aria-pressed="${!HB_PRE[f.cur].includes(f.amt)}"><span>Other</span><input type="number" min="1" step="1" inputmode="decimal" data-hb="amt" value="${HB_PRE[f.cur].includes(f.amt) ? '' : f.amt}" aria-label="Another amount"></label></div>
      ${f.err.amt ? `<span class="err">${f.err.amt}</span>` : ''}
      <div class="seg" role="group" aria-label="How often"><button data-a="hbfreq" data-v="month" aria-pressed="${f.freq === 'month'}">${I('repeat')}Every month</button><button data-a="hbfreq" data-v="once" aria-pressed="${f.freq === 'once'}">${I('gift')}Just once</button></div>
      ${f.freq === 'month' ? `<div class="toggle"><span><b>Roll over what’s left</b><small>Anything ${esc(nm)} doesn’t spend carries into next month.</small></span><button class="sw-t" role="switch" aria-checked="${f.roll}" data-a="hbroll" aria-label="Roll over what’s left"></button></div>` : ''}
      <div class="hb-could"><div class="lbl" id="hbCouldL">${fmt(f.amt || 0, f.cur)} could cover</div><div id="hbCould">${hbCould(f)}</div></div>`;
  } else if (f.step === 2) {
    title = 'What can it cover?';
    body = `<div><div class="lbl">${esc(nm)} can spend it on</div><div class="chips hb-cats"><button type="button" class="chip" data-a="hbcat" data-v="" aria-pressed="${!f.cats.length}">Anything in the shop</button>${hbCatList().map(C => `<button type="button" class="chip" data-a="hbcat" data-v="${C.id}" aria-pressed="${f.cats.includes(C.id)}">${C.name}</button>`).join('')}</div></div>
      <div><div class="lbl">Ask me first for any bag over</div><div class="seg" role="group" aria-label="Ask me first">${hbAskOpts(f).map(v => `<button data-a="hbask" data-v="${v}" aria-pressed="${f.ask === v}">${v ? fmt(v, f.cur) : 'No need'}</button>`).join('')}</div><p class="meta" style="margin:8px 0 0">${f.ask ? `Bags over ${fmt(f.ask, f.cur)} wait for your OK on WhatsApp before they ship.` : `${esc(nm)} can use it all without asking.`}</p></div>
      <div class="fld wide"><label for="hb-note">A note for ${esc(nm)} (optional)</label><textarea id="hb-note" data-hb="note" maxlength="140" rows="2" placeholder="Get yourself something warm. Love you.">${esc(f.note)}</textarea></div>`;
  } else if (f.step === 3) {
    title = f.edit ? 'Check the changes' : 'Check and pay';
    body = `<div class="hb-gc"><span class="hb-gc-sh"></span><span class="hb-gc-r"></span><span class="hb-gc-k">${I('gift')}Nyasa202 · bag for home</span><b>${esc(f.name)}</b><span class="hb-gc-a num">${fmt(f.amt, f.cur)}<small>${f.freq === 'month' ? ' a month' : ' once'}</small></span><span class="hb-gc-f">From ${esc(f.from)}</span></div>
      <div class="panel" style="padding:14px;display:grid;gap:8px"><div class="sumrow"><span>Covers</span><span style="color:var(--ink);text-align:right">${esc(catsLabel(f.cats).replace(/^./, x => x.toUpperCase()))}</span></div><div class="sumrow"><span>Ask you first</span><span style="color:var(--ink)">${f.ask ? `Bags over ${fmt(f.ask, f.cur)}` : 'Never'}</span></div><div class="sumrow"><span>Collects at</span><span style="color:var(--ink);text-align:right">${esc(pkName(f.pickup))}</span></div>${f.freq === 'month' ? `<div class="sumrow"><span>Then</span><span style="color:var(--ink)">On the ${new Date().getDate()}${['th', 'st', 'nd', 'rd'][(new Date().getDate() % 10 > 3 || [11, 12, 13].includes(new Date().getDate())) ? 0 : new Date().getDate() % 10]} of each month</span></div>` : ''}</div>
      ${f.edit ? '' : `<div class="sumrow tot"><span>Today</span><span>${fmt(f.amt, f.cur)}</span></div><div class="fields">${hf('card', 'Card number', 'text', '', true)}${hf('exp', 'Expiry')}${hf('cvc', 'Security code')}</div>
      <div class="testnote">${I('lock')}<span>Test mode. The sample card is a payment-provider test card. No fees. Pause or stop any time.</span></div>`}`;
  }
  if (f.step <= 3) {
    foot = `<div class="co-foot">${f.step && !(f.edit && f.step === 1) ? `<button class="btn sec" data-a="hbback">${I('left')}Back</button>` : '<span></span>'}<button class="btn pri press" data-a="hbnext">${f.step === 3 ? (f.edit ? `${I('check')}Save changes` : `${I('lock')}Pay ${fmt(f.amt, f.cur)} and send`) : `Continue${I('right')}`}</button></div>`;
    sh.innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co hb-b">${bar}<h2>${title}</h2><div class="hb-body">${body}</div>${foot}</div>`;
    if (step && !reduced()) ani(sh.querySelector('.hb-body'), [{ opacity: 0, transform: `translateX(${back ? -24 : 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EOUT });
    if (f.step === 3 && !f.edit && !reduced()) { const gc = sh.querySelector('.hb-gc'); ani(gc, [{ transform: 'perspective(800px) rotateX(24deg) translateY(16px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: SPR.soft.d, easing: SPR.soft.e }); ani(gc.querySelector('.hb-gc-sh'), [{ transform: 'translateX(-120%)' }, { transform: 'translateX(120%)' }], { duration: 1300, delay: 350, easing: 'cubic-bezier(.45,0,.2,1)' }); }
    return;
  }
  if (f.step === 4) { sh.innerHTML = `<div class="co"><div class="wait"><div class="spin"></div><h2 style="padding:0">Packing ${esc(nm)}’s bag</h2><p class="meta" style="justify-content:center;text-align:center">Talking to the payment provider in test mode.</p></div></div>`; return; }
  const b = S.homebags.find(x => x.id === f.bag);
  sh.innerHTML = `<button class="x" data-a="hbclose" aria-label="Close">${I('x')}</button><div class="co hb-done">
    <svg class="hbf" viewBox="0 0 340 190" aria-hidden="true"><path class="hbf-route" d="M70 150 C 130 40, 230 10, 290 52"/><path class="hbf-trail" d="M70 150 C 130 40, 230 10, 290 52"/>
      <g transform="translate(290 52)" class="hbf-home"><circle class="hbf-pulse" r="16"/><circle r="16" fill="#17804F"/><path d="M-6 0l4 4 8-9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" class="hbf-ok" pathLength="1"/></g>
      <g class="hbf-bag" transform="translate(70 150)"><g class="hbf-bi"><rect x="-26" y="-22" width="52" height="46" rx="9" fill="#F2B705"/><path d="M-12 -22v-7a12 12 0 0 1 24 0v7" fill="none" stroke="#2A2203" stroke-width="3.2" stroke-linecap="round"/><path class="hbf-rib" d="M0 -22V24M-26 1H26" stroke="#C4421B" stroke-width="4.5" pathLength="1"/><path class="hbf-bow" d="M0 -22c-14-14-24-2-10 3M0 -22c14-14 24-2 10 3" fill="none" stroke="#C4421B" stroke-width="3.6" stroke-linecap="round" pathLength="1"/></g></g></svg>
    <h2>${esc(nm)}’s bag is on its way home</h2><p class="hb-done-p">Send ${esc(nm)} the link on WhatsApp. They can start choosing today and collect at ${esc(pkName(f.pickup))}.</p>
    <div class="hb-done-a">${b ? `<a class="btn pri press" href="${hbWa(b)}" target="_blank" rel="noopener">${I('wa')}Send ${esc(nm)} the link</a><button class="btn sec" data-a="hbas" data-id="${b.id}">${I('eye')}See what ${esc(nm)} sees</button>` : ''}</div>
    <button class="linkbtn" data-a="hbclose">Done</button></div>`;
  hbFly(sh);
}
function hbFly(root) {
  const svg = root.querySelector('.hbf'); if (!svg) return;
  const path = svg.querySelector('.hbf-trail'), bag = svg.querySelector('.hbf-bag'), bi = svg.querySelector('.hbf-bi'), L = path.getTotalLength();
  const put = k => { const p = path.getPointAtLength(L * k), q = path.getPointAtLength(Math.min(L, L * k + 2)); bag.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(Math.atan2(q.y - p.y, q.x - p.x) * 57.3 * .3).toFixed(1)}) scale(${(1 - .62 * k).toFixed(3)})`); };
  const txt = root.querySelectorAll('h2, .hb-done-p, .hb-done-a, .linkbtn');
  if (reduced()) { put(1); bag.style.opacity = 0; svg.classList.add('landed'); return; }
  path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
  ani(bi, [{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'none' }], { duration: SPR.pop.d, easing: SPR.pop.e });
  svg.classList.add('tie');
  txt.forEach((x, i) => ani(x, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 1900 + i * 90, easing: EOUT }));
  setTimeout(() => {
    ani(bi, [{ transform: 'none' }, { transform: 'translateY(6px) scale(1.06,.9)', offset: .4 }, { transform: 'none' }], { duration: 300 });
    setTimeout(() => tween(1250, k => { put(k); path.style.strokeDashoffset = L * (1 - k); }, k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2).then(() => { ani(bag, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }); svg.classList.add('landed'); confetti(); buzz('success'); }), 260);
  }, 1000);
}
function hbValid() {
  const f = S.hbf, e = {};
  if (f.step === 0) { if (f.name.trim().length < 2) e.name = 'Add their name'; if (f.wa.replace(/\D/g, '').length < 7) e.wa = 'Add their WhatsApp number'; if (!f.from.trim()) e.from = 'So they know it’s from you'; }
  if (f.step === 1) { const u = toUsd(f.amt || 0, f.cur); if (!(f.amt > 0)) e.amt = 'Choose an amount'; else if (u < 5) e.amt = `At least ${fmt(Math.ceil(sval(5, f.cur)), f.cur)}`; else if (u > 2000) e.amt = `Up to ${fmt(Math.floor(sval(2000, f.cur)), f.cur)} at a time`; }
  if (f.step === 3 && !f.edit && f.card.replace(/\D/g, '').length < 12) e.card = 'Check the card number';
  f.err = e; return !Object.keys(e).length;
}
function hbAmtUpd(old) {
  const f = S.hbf, v = $('#hbAmtV'); if (!v) return;
  $$('#sheet [data-a=hbamt]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === f.amt));
  const own = $('#sheet .hb-own'); if (own) own.setAttribute('aria-pressed', !HB_PRE[f.cur].includes(f.amt));
  if (document.activeElement && document.activeElement.dataset.hb !== 'amt') { const inp = $('#sheet .hb-own input'); if (inp) inp.value = ''; }
  const to = f.amt || 0; if (reduced() || old == null) v.textContent = fmt(to, f.cur); else tween(420, k => { v.textContent = fmt(Math.round(old + (to - old) * k), f.cur); }).then(() => { v.textContent = fmt(to, f.cur); });
  $('#hbCouldL').textContent = `${fmt(to, f.cur)} could cover`;
  const box = $('#hbCould'); box.innerHTML = hbCould(f);
  box.querySelectorAll('.hb-cxi').forEach((x, i) => ani(x, [{ opacity: 0, transform: 'translateY(8px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 60, easing: EOUT }));
}
function hbIn(e) {
  const t = e.target, k = t.dataset && t.dataset.hb; if (!k || !S.hbf || !t.closest('#sheet')) return;
  const f = S.hbf;
  if (k === 'amt') { const old = f.amt; f.amt = Math.max(0, Math.round(+t.value || 0)); if (f.err.amt) { delete f.err.amt; const er = $('#sheet .hb-body > .err'); if (er) er.remove(); } hbAmtUpd(old); return; }
  f[k] = t.value; if (f.err[k]) { delete f.err[k]; const er = t.parentElement.querySelector('.err'); if (er) er.remove(); }
}
document.addEventListener('input', hbIn); document.addEventListener('change', hbIn);
function hbCommit() {
  const f = S.hbf, usd = toUsd(f.amt, f.cur), askUsd = f.ask ? toUsd(f.ask, f.cur) : 0, to = { name: f.name.trim(), rel: f.rel, wa: f.wa.trim(), pickup: f.pickup };
  if (f.edit) {
    const b = S.homebags.find(x => x.id === f.edit);
    if (b) { const dPot = usd - b.usd; Object.assign(b, { to, from: f.from.trim(), cur: f.cur, amt: f.amt, usd, freq: f.freq, roll: f.roll, cats: [...f.cats], ask: askUsd, askAmt: f.ask, note: f.note.trim() }); if (dPot > 0) b.pot += dPot; hbSave(); }
    S.hbf = null; closeAll(true); rerender(); toast(`Saved ${esc(first(to.name))}’s bag`, 'check'); buzz('success'); return;
  }
  f.step = 4; hbRender();
  setTimeout(() => {
    if (S.hbf !== f) return; const now = Date.now();
    const b = { id: 'HB' + Math.random().toString(36).slice(2, 8).toUpperCase(), region: S.region, to, from: f.from.trim(), cur: f.cur, amt: f.amt, usd, pot: usd, topUsd: 0, spentUsd: 0, freq: f.freq, roll: f.roll, cats: [...f.cats], ask: askUsd, askAmt: f.ask, note: f.note.trim(), created: now, period: now, paused: false, log: [] };
    S.homebags.unshift(b); hbSave(); f.bag = b.id; f.step = 5; hbRender();
  }, reduced() ? 300 : 1500);
}
let HB_UNDO = null, HB_PULSE = null;
function hbPulse() {
  const x = HB_PULSE; HB_PULSE = null; if (!x || reduced()) return;
  const card = document.querySelector(`.hb[data-hb="${x.id}"]`); if (!card) return; const b = S.homebags.find(y => y.id === x.id), v = card.querySelector('.hb-bal b');
  tween(700, k => { v.textContent = sAmt(x.from + (hbBal(b) - x.from) * k, b.cur); }).then(() => { v.textContent = sAmt(hbBal(b), b.cur); });
  ani(card.querySelector('.hb-ring'), [{ transform: 'scale(1)' }, { transform: 'scale(1.14)', offset: .35 }, { transform: 'none' }], { duration: SPR.pop.d, easing: 'ease-out' });
  ani(card, [{ boxShadow: '0 0 0 0 rgba(242,183,5,.0)' }, { boxShadow: '0 0 0 6px rgba(242,183,5,.35)', offset: .3 }, { boxShadow: '0 0 0 0 rgba(242,183,5,0)' }], { duration: 900 });
}
const hbGet = el => S.homebags.find(x => x.id === el.dataset.id);
Object.assign(H, {
  hbnew: () => hbNew(),
  hbhow: () => { const t = document.getElementById('how'); if (t) t.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); },
  hbnext: () => { const f = S.hbf; if (!f) return; if (!hbValid()) { hbRender(); return; } if (f.step === 3) { hbCommit(); return; } f.step++; hbRender(true); $('#sheet').scrollTop = 0; buzz('light'); },
  hbback: () => { const f = S.hbf; if (!f || !f.step) return; f.step--; f.err = {}; hbRender(true, true); },
  hbrel: el => { S.hbf.rel = el.dataset.v; $$('#sheet [data-a=hbrel]').forEach(b => b.setAttribute('aria-pressed', b === el)); buzz('light'); },
  hbcur: el => { const f = S.hbf, old = f.cur, v = el.dataset.v; if (old === v) return; const i = HB_PRE[old].indexOf(f.amt); f.cur = v; f.amt = HB_PRE[v][i < 0 ? 1 : i]; f.ask = 0; hbRender(); buzz('light'); },
  hbamt: el => { const old = S.hbf.amt; S.hbf.amt = +el.dataset.v; delete S.hbf.err.amt; hbAmtUpd(old); buzz('light'); },
  hbfreq: el => { S.hbf.freq = el.dataset.v; hbRender(); buzz('light'); },
  hbroll: () => { S.hbf.roll = !S.hbf.roll; hbRender(); buzz('light'); },
  hbcat: el => { const f = S.hbf, v = el.dataset.v; if (!v) f.cats = []; else { const i = f.cats.indexOf(v); if (i > -1) f.cats.splice(i, 1); else f.cats.push(v); } hbRender(); buzz('light'); },
  hbask: el => { S.hbf.ask = +el.dataset.v; hbRender(); buzz('light'); },
  hbclose: () => { S.hbf = null; closeAll(true); if (S.view === 'sendhome') { rerender(); const g = document.getElementById('mybags'); if (g) g.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); } else nav('send-home'); },
  hbtop: el => { const b = hbGet(el); if (!b) return; const v = +el.dataset.v; HB_PULSE = { id: b.id, from: hbBal(b) }; b.topUsd = (b.topUsd || 0) + toUsd(v, b.cur); hbSave(); rerender(); hbPulse(); buzz('success'); toast(`Added ${fmt(v, b.cur)} to ${esc(first(b.to.name))}’s bag (test mode)`, 'gift'); },
  hbas: el => { const b = hbGet(el); if (!b) return; S.hbf = null; S.homeAs = { id: b.id, preview: true }; S.dir = 'tr'; save(); closeAll(true); nav('home'); setTimeout(mmGift, 650); },
  hbexit: () => { S.homeAs = null; hbSave(); if (MM.open) mmClose('nav'); nav('send-home'); toast('Back to your view', 'check'); },
  hbgift: () => mmGift(),
  hbforget: () => { S.homeAs = null; hbSave(); rerender(); toast('Removed from this device', 'check'); },
  hbedit: el => { const b = hbGet(el); if (b) hbNew(b.id); },
  hbpause: el => { const b = hbGet(el); if (!b) return; b.paused = !b.paused; hbSave(); rerender(); buzz('light'); toast(b.paused ? `Top-ups paused. ${esc(first(b.to.name))} can still spend what’s left` : 'Top-ups back on', b.paused ? 'info' : 'check'); },
  hbdel: el => { const b = hbGet(el); if (!b) return; HB_UNDO = { b, i: S.homebags.indexOf(b) }; S.homebags = S.homebags.filter(x => x !== b); if (S.homeAs && S.homeAs.id === b.id) S.homeAs = null; hbSave(); rerender(); toast(`Stopped ${esc(first(b.to.name))}’s bag`, 'info', { label: 'Undo', a: 'hbundo' }); },
  hbundo: () => { if (!HB_UNDO) return; S.homebags.splice(HB_UNDO.i, 0, HB_UNDO.b); HB_UNDO = null; hbSave(); rerender(); },
  hbyes: el => { const o = S.orders.find(x => x.no === el.dataset.no); if (!o) return; o.hold = null; const b = S.homebags.find(x => x.id === o.gift.id), l = b && (b.log || []).find(x => x.no === o.no); if (l) l.ok = true; save(); hbSave(); rerender(); confetti(); buzz('success'); toast(`Done. ${b ? esc(first(b.to.name)) + '’s' : 'The'} bag is booked on the next ${tripW()}`, 'check'); },
  hbno: el => { const o = S.orders.find(x => x.no === el.dataset.no); if (!o) return; o.hold = 'no'; const b = S.homebags.find(x => x.id === o.gift.id); if (b) { b.spentUsd = Math.max(0, (b.spentUsd || 0) - o.gift.usd); b.log = (b.log || []).filter(x => x.no !== o.no); } save(); hbSave(); rerender(); toast(`OK. ${b ? esc(first(b.to.name)) : 'They'} get a kind note and the money stays in the bag`, 'info'); }
});

/* checkout: the gift pays first, lay-by splits what's left */
const lbDue = () => { const d = new Date(); d.setDate(d.getDate() + 28); return d; };
const _cartTotals15 = cartTotals;
cartTotals = function (dir, c, opts = {}) {
  const t = _cartTotals15(dir, c, opts);
  if (dir !== 'tr' || !opts.co || !t.n) return t;
  const V = hbView();
  if (V && V.bal > 0) {
    let el = 0; for (const it of S.cart.tr) { const p = byId(it.id); if (p && hbOK(p, V)) el += lineAmt(p, it.qty, c).amt; }
    if (el > 0) el += t.del;
    const g = flo(Math.min(V.bal * CUR[c].rate(), el, t.total), c);
    if (g > 0) { t.gift = g; t.giftFrom = V.from; t.total = Math.round((t.total - g) * 100) / 100; if (t.total <= 0) t.total = 0; t.giftAll = t.total === 0; }
  }
  if (S.co && S.co.parts && !t.giftAll && t.total > 0) { t.today = rnd(t.total * .3, c); t.later = Math.max(0, Math.round((t.total - t.today) * 100) / 100); }
  return t;
};
const lbOK = t => t.total > 0 && t.usd >= 25 && !S.homeAs;
function lbPanel(co, t, c) {
  const today = rnd(t.total * .3, c), later = Math.max(0, Math.round((t.total - today) * 100) / 100);
  return `<div class="lb ${co.parts ? 'on' : ''}"><div class="lb-h"><span class="lb-ic">${I('cal')}</span><span><b>Pay in parts</b><small>${fmt(today, c)} today, the rest within 4 weeks. No fees.</small></span><button class="sw-t" role="switch" aria-checked="${!!co.parts}" data-a="colb" aria-label="Pay in parts"></button></div>
    ${co.parts ? `<div class="lb-plan"><div class="lb-seg"><i></i></div><div class="lb-leg"><span><b class="num">${fmt(today, c)}</b><small>Today</small></span><span><b class="num">${fmt(later, c)}</b><small>By ${dfmt(lbDue())}</small></span></div><p class="meta" style="margin:0">We hold your things. They go on the first ${tripW()} after your last payment.</p></div>` : ''}</div>`;
}
let PO15 = null;
const _renderCO15 = renderCO;
renderCO = function () {
  const co = S.co; if (!co) return _renderCO15();
  if (co.step === 4 && co.order && !co.order.v15) hbApplyOrder(co.order);
  _renderCO15();
  if (!S.co || co.dir !== 'tr') return;
  const pc = payCur(), t = cartTotals('tr', pc, coOpts(co)), sh = $('#sheet'), box = sh.querySelector('.co'); if (!box) return;
  const V = hbView(), hold = V && t.gift && V.askUsd > 0 && t.gift / CUR[pc].rate() > V.askUsd + 1e-6;
  if (co.step === 1) {
    if (t.gift) { const h2 = box.querySelector('h2'); if (h2) h2.insertAdjacentHTML('afterend', `<div class="gift-note">${I('gift')}<span><b>${esc(t.giftFrom)}’s gift covers ${fmt(t.gift, pc)}</b><small>${t.giftAll ? 'Nothing left to pay. Just place the order.' : `You pay the rest, ${fmt(t.total, pc)}.`}</small></span></div>`); }
    if (t.giftAll) box.classList.add('co-covered');
    const tn = box.querySelector('.testnote');
    if (!t.giftAll && lbOK(t) && tn) tn.insertAdjacentHTML('beforebegin', lbPanel(co, t, pc));
    if (co.payer === 'abroad' && !S.homeAs && tn) tn.insertAdjacentHTML('beforebegin', `<button class="sh-nudge" data-a="go" data-v="send-home">${I('gift')}<span><b>Paying for family often?</b><small>Send a bag home instead. They choose, you set the limit.</small></span>${I('right')}</button>`);
    if (co.parts && !reduced()) { const s = box.querySelector('.lb-seg i'); if (s) ani(s, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 700, easing: EOUT }); }
  }
  if (co.step === 2) {
    const tot = box.querySelector('.sumrow.tot');
    if (tot && t.gift) tot.insertAdjacentHTML('beforebegin', `<div class="sumrow save"><span>From ${esc(t.giftFrom)}’s gift</span><span>−${fmt(t.gift, pc)}</span></div>`);
    if (tot && t.today) tot.insertAdjacentHTML('afterend', `<div class="sumrow lb-r"><span>Pay today</span><span>${fmt(t.today, pc)}</span></div><div class="sumrow"><span>The rest, by ${dfmt(lbDue())}</span><span>${fmt(t.later, pc)}</span></div>`);
    if (hold && tot) tot.parentElement.insertAdjacentHTML('afterend', `<div class="gift-note">${I('bell')}<span><b>${esc(V.from)} OKs this bag first</b><small>We send ${esc(V.from)} a WhatsApp now. It usually takes minutes.</small></span></div>`);
    const pay = box.querySelector('[data-a="copay"]');
    if (t.giftAll) box.querySelectorAll('.sumrow').forEach(r => { const a = r.children; if (a.length === 2 && a[0].textContent === 'Pay with') a[1].textContent = `${t.giftFrom}’s gift`; });
    if (pay && t.giftAll) pay.innerHTML = `${I('gift')}Place order`; else if (pay && t.today) pay.innerHTML = `${I('lock')}Pay ${fmt(t.today, pc)} today`;
  }
  if (co.step === 3 && (t.today || t.giftAll)) { const p = box.querySelector('.wait p'); if (p) p.textContent = t.giftAll ? `Booking it on ${t.giftFrom}’s gift.` : p.textContent.replace(fmt(t.total, pc), fmt(t.today, pc)); }
  if (co.step === 4 && co.order) {
    const o = co.order, p = box.querySelector('.wait p'); let h = '';
    if (o.gift) h += `<div class="gift-note">${I('gift')}<span><b>${fmt(o.gift.amt, o.cur)} from ${esc(o.gift.from)}’s gift</b><small>${o.hold === 'ask' ? `Waiting for ${esc(o.gift.from)} to OK it. We’ll message you.` : 'Paid. Enjoy it.'}</small></span></div>`;
    if (o.parts) h += `<div class="gift-note">${I('cal')}<span><b>${fmt(o.parts.paid, o.parts.cur)} paid today</b><small>Pay the rest, ${fmt(o.parts.left, o.parts.cur)}, by ${dfmt(new Date(o.parts.due))} in your account.</small></span></div>`;
    if (h && p) p.insertAdjacentHTML('afterend', h);
  }
};
function hbApplyOrder(o) {
  o.v15 = 1; const x = PO15; if (!x) return;
  if (x.gift > 0 && x.V) {
    const V = x.V, hold = V.askUsd > 0 && x.giftUsd > V.askUsd + 1e-6;
    o.gift = { from: V.from, id: V.id, amt: x.gift, usd: x.giftUsd }; o.amount = Math.round((o.amount + x.gift) * 100) / 100; if (hold) o.hold = 'ask';
    if (V.local) { const b = V.b; b.spentUsd = (b.spentUsd || 0) + x.giftUsd; b.log = [{ no: o.no, usd: x.giftUsd, ids: x.ids.slice(0, 6), at: Date.now(), hold }, ...(b.log || [])].slice(0, 30); }
    else { const r = S.hbRemote[V.id] = S.hbRemote[V.id] || { spent: 0 }; r.spent += x.giftUsd; }
    hbSave();
    if (hold && !V.local) setTimeout(() => { o.hold = null; save(); toast(`${esc(V.from)} said yes. Your bag is booked`, 'check'); if (S.view === 'account') rerender(); }, 7000);
  }
  if (x.today > 0) o.parts = { paid: x.today, left: x.later, due: +lbDue(), cur: x.cur };
  save();
}
const _placeOrder15 = placeOrder;
placeOrder = function () {
  const co = S.co;
  if (co && co.dir === 'tr') { const pc = payCur(), t = cartTotals('tr', pc, coOpts(co)), V = hbView(); PO15 = { gift: t.gift || 0, giftUsd: t.gift ? t.gift / CUR[pc].rate() : 0, V, today: t.today || 0, later: t.later || 0, cur: pc, ids: S.cart.tr.map(l => l.id) }; }
  try { _placeOrder15(); } finally { PO15 = null; }
};
const _startCheckout15 = startCheckout;
startCheckout = function () {
  _startCheckout15(); const co = S.co; if (!co || co.dir !== 'tr') return;
  const pks = REG[S.region].pickups.map(x => x[0]), V = hbView(), pk = V && V.pk ? V.pk : S.pref15.pickup;
  let ch = false;
  if (pk && pks.includes(pk)) { co.del = 'pickup'; co.pickup = pk; ch = true; }
  if (S.pref15.pay && co.payer === 'local' && REG[S.region].pay.find(x => x[0] === S.pref15.pay)) { co.method = S.pref15.pay; ch = true; }
  if (V) { co.name = V.name; ch = true; }
  co.parts = false; if (ch) renderCO();
};
H.colb = () => { S.co.parts = !S.co.parts; renderCO(); buzz('light'); };
const _sim15 = H.sim;
H.sim = el => {
  const o = allOrders().find(x => x.no === el.dataset.no);
  if (o && o.hold === 'ask') { toast(`Waiting for ${esc(o.gift.from)} to OK it first`, 'clock'); return; }
  if (o && o.hold === 'no') { toast('This bag wasn’t approved', 'info'); return; }
  if (o && o.parts && o.parts.left > 0 && o.status >= 1) { toast('It flies once the lay-by is paid', 'clock'); return; }
  _sim15(el);
};
const _ocard15 = ocard;
ocard = function (o, ex) {
  const h = _ocard15(o, ex); if (ex || (!o.gift && !o.parts)) return h;
  let add = '';
  if (o.gift) add += `<div class="note gift-line">${I('gift')}<span>${o.hold === 'ask' ? `Waiting for ${esc(o.gift.from)} to OK this bag` : o.hold === 'no' ? `${esc(o.gift.from)} said not this time. Nothing was taken from the gift.` : `${fmt(o.gift.amt, o.cur)} paid from ${esc(o.gift.from)}’s gift`}</span></div>`;
  if (o.parts && o.parts.left > 0) { const all = o.parts.paid + o.parts.left; add += `<div class="lb-card"><div class="lb-card-h"><span><b>Lay-by</b> · ${fmt(o.parts.left, o.parts.cur)} left by ${dfmt(new Date(o.parts.due))}</span><button class="btn pri sm" data-a="lbpay" data-no="${o.no}">Pay the rest</button></div><div class="lb-seg"><i style="transform:scaleX(${(o.parts.paid / all).toFixed(3)})"></i></div></div>`; }
  else if (o.parts) add += `<div class="note gift-line">${I('check')}<span>Lay-by paid in full</span></div>`;
  const i = h.lastIndexOf('<div class="co-foot">'); return i < 0 ? h : h.slice(0, i) + add + h.slice(i);
};

/* pay the rest of a lay-by */
let LB = null;
function renderLB() {
  const o = LB.o, c = o.parts.cur, r = REG[o.region || S.region], sh = $('#sheet');
  if (LB.step === 0) {
    const all = o.parts.paid + o.parts.left, opts = c === 'MWK' || (isZW() && c === 'USD') ? r.pay.filter(x => !['bank', 'cash'].includes(x[0])).slice(0, 3) : [['card', 'card', 'Card', 'Visa or Mastercard']];
    sh.innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co"><h2>Finish your lay-by</h2><p class="meta" style="margin:-6px 0 0">${o.no} · ${o.items.reduce((a, b) => a + b[1], 0)} things held for you</p>
      <div class="lb-big"><span class="num">${fmt(o.parts.left, c)}</span><small>left to pay · due ${dfmt(new Date(o.parts.due))}</small></div><div class="lb-seg big"><i style="transform:scaleX(${(o.parts.paid / all).toFixed(3)})"></i></div>
      <div class="opts">${opts.map(([k, ic, n, s], i) => `<label class="opt"><input type="radio" name="lbm" value="${k}" ${i ? '' : 'checked'}><span class="oi">${I(ic)}</span><span><b>${n}</b><small>${s}</small></span></label>`).join('')}</div>
      <div class="testnote">${I('lock')}<span>Test mode. Nothing is charged.</span></div>
      <div class="co-foot"><button class="btn sec" data-a="close">Not now</button><button class="btn pri press" data-a="lbgo">${I('lock')}Pay ${fmt(o.parts.left, c)}</button></div></div>`;
  } else if (LB.step === 1) sh.innerHTML = `<div class="co"><div class="wait"><div class="spin"></div><h2 style="padding:0">Confirming payment</h2><p class="meta" style="justify-content:center;text-align:center">Talking to the payment provider in test mode.</p></div></div>`;
  else sh.innerHTML = `<button class="x" data-a="lbdone" aria-label="Close">${I('x')}</button><div class="co"><div class="wait"><svg class="okmark" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="42"/><path d="M26 43l11 11 22-24"/></svg><h2 style="padding:0">Paid in full</h2><p style="margin:0;max-width:40ch;color:var(--ink-soft)">${o.no} goes on the next ${tripW()}. We’ll send you a photo before it leaves.</p></div><div class="co-foot" style="justify-content:center"><button class="btn pri" data-a="lbdone">Done</button></div></div>`;
}
Object.assign(H, {
  lbpay: el => { const o = S.orders.find(x => x.no === el.dataset.no); if (!o || !o.parts || !o.parts.left) return; LB = { o, step: 0 }; renderLB(); showModal('narrow'); },
  lbgo: () => { if (!LB) return; LB.step = 1; renderLB(); setTimeout(() => { if (!LB) return; const o = LB.o; o.parts.paid = Math.round((o.parts.paid + o.parts.left) * 100) / 100; o.parts.left = 0; o.parts.done = Date.now(); save(); LB.step = 2; renderLB(); confetti(); buzz('success'); }, reduced() ? 300 : 1400); },
  lbdone: () => { LB = null; closeAll(true); rerender(); }
});

/* ---------- home: one slim way in, never for someone shopping with a gift ---------- */
const _homeTR15 = homeTR;
homeTR = function () {
  const h = _homeTR15(); if (S.homeAs) return h;
  const i = h.indexOf('<h2>Shop by department</h2>'); if (i < 0) return h; const j = h.indexOf('</section>', i); if (j < 0) return h;
  return h.slice(0, j + 10) + shBand() + h.slice(j + 10);
};
function shBand() {
  const b = S.homebags.find(x => (x.region || 'MW') === S.region), art = `<span class="sh-band-art" aria-hidden="true"><svg viewBox="0 0 64 40"><path d="M6 32 Q32 -6 58 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 4" opacity=".5"/><circle cx="58" cy="32" r="3.5" fill="currentColor"/><g class="sh-band-bag"><rect x="-7" y="-6" width="14" height="12" rx="3" fill="#F2B705"/><path d="M-3.5 -6v-2a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="#2A2203" stroke-width="1.4"/></g></svg></span>`;
  if (b) { hbRoll(b); return `<button class="sh-band press" data-a="go" data-v="send-home">${art}<span class="sh-band-t"><b>${esc(first(b.to.name))} has ${sAmt(hbBal(b), b.cur)} left</b><small>In the bag you send home${b.log && b.log.length ? ` · last used ${new Date(b.log[0].at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : ''}</small></span><span class="sh-band-cta">Manage${I('right')}</span></button>`; }
  return `<button class="sh-band press" data-a="go" data-v="send-home">${art}<span class="sh-band-t"><b>Living abroad? Send a bag home</b><small>Family choose what they need. You set the limit and pay from abroad.</small></span><span class="sh-band-cta">Set it up${I('right')}</span></button>`;
};

/* ---------- account: send home, your year, lay-by plans, delivery preferences, welcome picks ---------- */
const lbOrders = () => S.orders.filter(o => o.mine && o.parts && o.parts.left > 0);
function hbPanel() {
  const V = hbView();
  if (V && !V.preview) {
    const c = curNow('tr');
    return `<section class="panel hbp" id="sendhome"><h3>From your family</h3><p>${esc(V.from)} sent you a bag. It pays first at checkout.</p>
      <div class="hbp-w"><span class="hbp-ic">${I('gift')}</span><span><b class="num">${fmt(flo(V.bal * CUR[c].rate(), c), c)}</b><small>left to spend on ${esc(catsLabel(V.cats))}</small></span><button class="btn pri sm" data-a="go" data-v="home">Shop now</button></div>
      ${V.note ? `<p class="hb-note">“${esc(V.note)}” · ${esc(V.from)}</p>` : ''}<button class="linkbtn" data-a="hbforget">Not yours? Remove it from this device</button></section>`;
  }
  const bags = S.homebags.filter(b => (b.region || 'MW') === S.region);
  if (bags.length) return `<section class="panel hbp" id="sendhome"><h3>Bags you send home</h3><p>Family at home shop with these. You see every bag they make.</p>
    <div class="hbp-l">${bags.map(b => { hbRoll(b); const tot = (b.pot || 0) + (b.topUsd || 0), pct = tot ? Math.min(1, hbBal(b) / tot) : 0, w = S.orders.filter(o => o.gift && o.gift.id === b.id && o.hold === 'ask').length; return `<button class="hbp-r" data-a="go" data-v="send-home"><span class="hb-ring sm" style="--p:${pct.toFixed(3)}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle class="fg" cx="24" cy="24" r="21" pathLength="100"/></svg><span>${esc(initials(b.to.name))}</span></span><span><b>${esc(b.to.name)}</b><small>${esc(b.to.rel)} · ${sAmt(hbBal(b), b.cur)} left${b.paused ? ' · paused' : ''}</small></span>${w ? `<span class="tag acc">${w} to OK</span>` : ''}${I('right')}</button>`; }).join('')}</div>
    <button class="btn sec sm" data-a="hbnew">${I('plus')}Send another bag</button></section>`;
  return `<section class="panel hbp hbp-promo" id="sendhome"><div class="hbp-art" aria-hidden="true"><svg viewBox="0 0 120 80"><path d="M10 64 Q60 -10 110 60" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 6" opacity=".45"/><circle cx="110" cy="60" r="6" fill="#17804F"/><g class="hbp-bag"><rect x="-13" y="-11" width="26" height="22" rx="5" fill="#F2B705"/><path d="M-6 -11v-3a6 6 0 0 1 12 0v3" fill="none" stroke="#2A2203" stroke-width="2"/><path d="M0 -11V11" stroke="#C4421B" stroke-width="2.4"/></g></svg></div>
    <div><h3>Family at home? Send them a bag</h3><p>A shopping allowance they spend in the shop. They choose, you set the limit and pay from abroad.</p><div class="ctas"><button class="btn pri sm" data-a="hbnew">${I('gift')}Set one up</button><button class="btn sec sm" data-a="go" data-v="send-home">How it works</button></div></div></section>`;
}
function yearPanel() {
  const yr = new Date().getFullYear(), L = S.orders.filter(o => o.mine && o.dir === 'tr' && new Date(o.at).getFullYear() === yr); if (!L.length) return '';
  const c = curNow('tr'); let items = 0, kg = 0, saved = 0; const cats = {}, cols = {}, hubs = new Set();
  for (const o of L) for (const [id, q, , ci] of o.items) {
    const p = byId(id); if (!p) continue; items += q; kg += p.kg * q; const l = lineAmt(p, q, c); saved += Math.max(0, l.full - l.amt);
    cats[p.cat] = (cats[p.cat] || 0) + q; const cc = p.colors[ci || 0] || p.colors[0]; (cols[cc[0]] = cols[cc[0]] || { n: 0, hex: cc[1] }).n += q; hubs.add(hubOf(p));
  }
  const tc = CAT.find(x => x.id === topKeys(cats, 1)[0]), tcol = Object.entries(cols).sort((a, b) => b[1].n - a[1].n)[0], hs = [...hubs].filter(k => HUBS[k]);
  const sv2 = saved > 0 ? rnd(saved, c) : 0, share = `My ${yr} on Nyasa202: ${L.length} ${L.length === 1 ? 'order' : 'orders'}, ${items} things and ${kg.toFixed(1)} kg brought home${hs.length ? ` from ${hs.map(k => HUBS[k].name).join(', ')}` : ''}. ${location.href.split('#')[0]}`;
  return `<section class="panel yr" id="year"><span class="yr-glow" aria-hidden="true"></span><div class="yr-h"><span class="yr-eb">${I('sparkle')}Your ${yr}</span><h3>Your year on Nyasa202</h3></div>
    <div class="yr-g"><div class="yr-s"><b class="num" data-cnt="${L.length}">${L.length}</b><small>${L.length === 1 ? 'order' : 'orders'}</small></div><div class="yr-s"><b class="num" data-cnt="${items}">${items}</b><small>${items === 1 ? 'thing' : 'things'}</small></div><div class="yr-s"><b class="num" data-cnt="${kg.toFixed(1)}" data-dec="1">${kg.toFixed(1)}</b><small>kg brought home</small></div><div class="yr-s"><b class="num" ${sv2 > 0 ? `data-cnt="${sv2}" data-c="${c}"` : ''}>${fmt(sv2, c)}</b><small>saved on offers</small></div>
      ${tcol ? `<div class="yr-s yr-w"><span class="yr-sw" style="--c:${tcol[1].hex}"></span><span><b>${esc(tcol[0])}</b><small>your colour this year</small></span></div>` : ''}${tc ? `<div class="yr-s yr-w"><span class="yr-ci">${I('hanger')}</span><span><b>${esc(tc.name)}</b><small>where you shop most</small></span></div>` : ''}</div>
    <div class="yr-f"><span class="yr-fl">${hs.map(k => flag(k)).join('')}<small>${hs.length ? `Shopped from ${hs.map(k => HUBS[k].name).join(' and ')}` : ''}</small></span><a class="btn sec sm" href="https://wa.me/?text=${encodeURIComponent(share)}" target="_blank" rel="noopener">${I('wa')}Share</a></div></section>`;
}
function plansPanel() {
  const L = lbOrders(); if (!L.length) return '';
  return `<section class="panel" id="plans"><h3>Lay-by</h3><p>Things held for you while you pay. They fly once paid in full.</p><div class="stack">${L.map(o => { const all = o.parts.paid + o.parts.left, d = Math.ceil((o.parts.due - Date.now()) / 864e5); return `<div class="lb-card"><div class="lb-card-h"><span><b>${o.no}</b> · ${fmt(o.parts.left, o.parts.cur)} left · ${d > 0 ? `${d} ${d === 1 ? 'day' : 'days'} to go` : 'due now'}</span><button class="btn pri sm" data-a="lbpay" data-no="${o.no}">Pay the rest</button></div><div class="lb-seg"><i style="transform:scaleX(${(o.parts.paid / all).toFixed(3)})"></i></div><small class="meta">${o.items.slice(0, 3).map(([id]) => esc((byId(id) || {}).name || 'Item')).join(' · ')}</small></div>`; }).join('')}</div></section>`;
}
function prefsPanel() {
  const r = REG[S.region], pk = S.pref15.pickup, pm = S.pref15.pay;
  return `<section class="panel" id="prefs"><h3>Checkout shortcuts</h3><p>Where you usually collect and how you usually pay. Checkout starts here, and you can still change it there.</p>
    <div class="lbl">Usual pickup point</div><div class="chips">${r.pickups.map(([k, n]) => `<button class="chip" data-a="prefpk" data-v="${k}" aria-pressed="${pk === k}">${I('pin')}${esc(n)}</button>`).join('')}</div>
    <div class="lbl" style="margin-top:14px">Usual way to pay</div><div class="chips">${r.pay.map(([k, ic, n]) => `<button class="chip" data-a="prefpay" data-v="${k}" aria-pressed="${pm === k}">${I(ic)}${esc(n)}</button>`).join('')}</div></section>`;
}
const mmToggle = () => `<div class="toggle"><span><b>Welcome picks</b><small>One pick when you open the shop, at most once a day. <button class="linkbtn mmnow" data-a="mmnow">Show me one now</button></small></span><button class="sw-t" role="switch" aria-checked="${!S.pref15.mmOff}" data-a="tmm" aria-label="Welcome picks"></button></div>`;
const _accountView15 = accountView;
accountView = function () {
  let h = _accountView15();
  h = h.replace('<button class="chip" data-a="acctgo" data-v="saved">Saved</button>', `${lbOrders().length ? '<button class="chip" data-a="acctgo" data-v="plans">Lay-by</button>' : ''}<button class="chip" data-a="acctgo" data-v="sendhome">Send home</button><button class="chip" data-a="acctgo" data-v="saved">Saved</button>`);
  const i = h.indexOf('<section class="panel" id="orders">'), j = i < 0 ? -1 : h.indexOf('</section>', i);
  if (j > 0) h = h.slice(0, j + 10) + plansPanel() + yearPanel() + hbPanel() + h.slice(j + 10);
  h = h.replace('<section class="panel" id="fit">', prefsPanel() + '<section class="panel" id="fit">');
  h = h.replace('<div class="toggle"><span><b>Haptic feedback</b>', mmToggle() + '<div class="toggle"><span><b>Haptic feedback</b>');
  return h;
};
function yrCount() {
  const els = $$('.yr [data-cnt]'); if (!els.length || reduced() || !window.IntersectionObserver) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target); const x = e.target, to = +x.dataset.cnt, c = x.dataset.c, dec = +x.dataset.dec || 0, end = x.textContent;
    tween(1200, k => { const v = to * k; x.textContent = c ? fmt(CUR[c].dec ? Math.round(v * 100) / 100 : Math.round(v / CUR[c].step) * CUR[c].step, c) : v.toFixed(dec); }, k => 1 - Math.pow(2, -9 * k)).then(() => { x.textContent = end; });
  }), { threshold: .4 });
  els.forEach(x => io.observe(x));
}
Object.assign(H, {
  prefpk: el => { S.pref15.pickup = S.pref15.pickup === el.dataset.v ? null : el.dataset.v; hbSave(); rerender(); buzz('light'); toast(S.pref15.pickup ? 'Saved. Checkout starts there next time' : 'Cleared', 'check'); },
  prefpay: el => { S.pref15.pay = S.pref15.pay === el.dataset.v ? null : el.dataset.v; hbSave(); rerender(); buzz('light'); toast(S.pref15.pay ? 'Saved. Checkout picks it for you' : 'Cleared', 'check'); },
  tmm: () => { S.pref15.mmOff = !S.pref15.mmOff; hbSave(); rerender(); buzz('light'); },
  mmnow: () => {
    if (S.dir !== 'tr') { S.dir = 'tr'; save(); }
    const go = () => { if (S.homeAs) { mmGift(); return; } const m = mmPick(); if (m) mmShow(m); else toast('Nothing new to show right now', 'info'); };
    if (S.view === 'home') go(); else { nav('home'); setTimeout(go, 520); }
  }
});
setTimeout(mmBoot, 0);


/* ===================== v16: legal pages, consent at checkout, card marks, shop details ===================== */
const SL = Object.assign({ name: '', brand: 'Nyasa202', address: '', phone: '', whatsapp: '', email: '', taxNo: '', hours: '', hoursEn: '', updated: '', updatedEn: '' }, window.SELLER || {});
const LIVE = !!window.NY_LIVE;
const LGP = [['hakkimizda', 'Hakkımızda', 'About us'], ['iletisim', 'İletişim', 'Contact'], ['teslimat-kosullari', 'Teslimat Koşulları', 'Delivery'], ['iptal-ve-iade-kosullari', 'İptal ve İade Koşulları', 'Returns'], ['guvenli-odeme', 'Güvenli Ödeme', 'Secure payment'], ['mesafeli-satis-sozlesmesi', 'Mesafeli Satış Sözleşmesi', 'Distance sales agreement'], ['on-bilgilendirme-formu', 'Ön Bilgilendirme Formu', 'Pre-contract information'], ['gizlilik-politikasi', 'Gizlilik Politikası', 'Privacy'], ['kvkk-aydinlatma-metni', 'KVKK Aydınlatma Metni', 'Personal data notice'], ['cerez-politikasi', 'Çerez Politikası', 'Cookies'], ['uyelik-sozlesmesi', 'Üyelik Sözleşmesi', 'Membership terms']];
const lgHref = slug => slug + '.html';
const waDigits = () => String(SL.whatsapp || SL.phone || '').replace(/\D/g, '');
const PAYMARKS = [['visa', 'Visa'], ['mastercard', 'Mastercard']];
/* card logos only show while a card payment is actually on */
const cardOn = () => !!(window.NYM && NYM.cfg && NYM.cfg().payments);
/* a logo file that isn't uploaded yet shows as a neat text badge, and we stop asking for it */
const PMISS = {};
document.addEventListener('error', e => { const m = e.target; if (m && m.hasAttribute && m.hasAttribute('data-pm') && m.parentNode) { PMISS[m.dataset.pm] = 1; m.parentNode.classList.add('txt'); m.remove(); } }, true);
const payMarks = () => !cardOn() ? '' : `<span class="pmarks" aria-label="Visa and Mastercard accepted">${PAYMARKS.map(([k, n]) => PMISS[k] ? `<span class="pmk pmk-${k} txt"><i>${n}</i></span>` : `<span class="pmk pmk-${k}"><img src="img/pay/${k}.svg" alt="${n}" loading="lazy" data-pm="${k}"><i>${n}</i></span>`).join('')}</span>`;
function lgFooter() {
  const f = document.querySelector('footer'); if (!f || f.querySelector('.lgbar')) return;
  const help = [['teslimat-kosullari', 'Delivery'], ['iptal-ve-iade-kosullari', 'Returns and refunds'], ['guvenli-odeme', 'Secure payment'], ['iletisim', 'Contact us'], ['hakkimizda', 'About us']];
  const cols = f.querySelector('.wrap'); if (cols) cols.insertAdjacentHTML('beforeend', `<div><h5>Help</h5><ul>${help.map(([s, n]) => `<li><a class="linkbtn" href="${lgHref(s)}">${n}</a></li>`).join('')}</ul></div>`);
  const seller = ['Creative202', SL.email && `<a href="mailto:${esc(SL.email)}">${esc(SL.email)}</a>`].filter(Boolean).join(' · ');
  f.insertAdjacentHTML('beforeend', `<div class="lgbar"><div class="wrap">
    <nav class="lglinks" aria-label="Yasal bilgiler / Legal">${LGP.map(([s, tr, en]) => `<a href="${lgHref(s)}" title="${en}">${tr}</a>`).join('')}</nav>
    <div class="lgpay"><span class="lgsafe">${I('lock')}Kart numaranızı, PIN’inizi veya şifrenizi asla mesajla istemeyiz.<br><span lang="en">We never ask for your card number, PIN or password by message.</span></span></div>
    <p class="lgseller">© ${new Date().getFullYear()} ${esc(SL.brand)}${seller ? ' · ' + seller : ''}</p></div></div>`);
}
lgFooter();

/* the two documents a buyer accepts, filled with this order */
function coDocSave() {
  const co = S.co; if (!co) return;
  const d = co.dir, c = payCur(), t = cartTotals(d, c, coOpts(co)), r = REG[S.region];
  const items = S.cart[d].map(l => { const p = byId(l.id); if (!p) return null; const sp = lineSpec(p, l.size, l.ci); return { n: p.name, o: [sp.col, p.sizes ? sp.size : ''].filter(Boolean).join(' · '), q: l.qty, a: fmt(lineAmt(p, l.qty, c).amt, c) }; }).filter(Boolean);
  const where = d === 'tr' ? (co.del === 'door' ? [co.area, co.city, r.name].filter(Boolean).join(', ') : `${pkName(co.pickup)} (${r.name})`) : [co.addr, co.town, co.zip].filter(Boolean).join(', ');
  const rows = [['Ara toplam', 'Subtotal', fmt(t.sub, c)], ['Teslimat', 'Delivery', t.del ? fmt(t.del, c) : 'Ücretsiz / Free']];
  if (t.credit) rows.push(['Kredi', 'Credit', '−' + fmt(t.credit, c)]);
  if (t.gift) rows.push(['Hediye bakiyesi', 'Gift balance', '−' + fmt(t.gift, c)]);
  if (t.today) rows.push(['Bugün ödenecek', 'Pay today', fmt(t.today, c)], ['Kalan (son tarih ' + new Date(lbDue()).toLocaleDateString('tr-TR') + ')', 'The rest, by ' + dfmt(lbDue()), fmt(t.later, c)]);
  const pm = (r.pay.find(x => x[0] === co.method) || [0, 0, 'Card'])[2];
  mem.set('coDoc', { at: Date.now(), buyer: { name: co.name || co.cname || '', phone: co.phone || co.cphone || '', where }, items, rows, total: fmt(t.total, c), method: LIVE ? (co.pm === 'mobile' ? 'Mobil para (Airtel Money, TNM Mpamba) · Mobile money' : cardOn() ? 'Banka veya kredi kartı · Debit or credit card' : 'WhatsApp ile iletilen ödeme talimatı · Payment instructions sent on WhatsApp') : pm });
}
function lgOpen(slug, lang) {
  const p = LGP.find(x => x[0] === slug); if (!p) return; $$('.lgov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'lgov';
  ov.innerHTML = `<div class="lgov-bg" data-a="lgclose"></div><div class="lgov-c" role="dialog" aria-modal="true" aria-label="${esc(p[2])}"><div class="lgov-h"><b>${esc(p[2])} <small>${esc(p[1])}</small></b><a class="linkbtn" href="${lgHref(slug)}?o=1" target="_blank" rel="noopener">Open in a new tab</a><button class="ib" data-a="lgclose" aria-label="Close">${I('x')}</button></div><iframe src="${lgHref(slug)}?o=1&embed=1&lang=${lang || 'en'}" title="${esc(p[2])}"></iframe></div>`;
  document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('on'));
  setTimeout(() => { const b = ov.querySelector('.lgov-h .ib'); if (b) b.focus({ preventScroll: true }); }, 60);
}
function lgClose() { const ov = $('.lgov'); if (!ov) return false; ov.classList.remove('on'); setTimeout(() => ov.remove(), reduced() ? 0 : 240); return true; }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('.lgov')) { e.stopImmediatePropagation(); e.preventDefault(); lgClose(); } }, true);
document.addEventListener('change', e => {
  const t = e.target; if (!t.matches || !t.matches('[data-agree]') || !S.co) return;
  S.co.agree = t.checked; const box = t.closest('.agree'); if (box) box.classList.toggle('on', t.checked);
  const pay = $('#sheet [data-a="copay"]'); if (pay) pay.classList.toggle('dim', !t.checked);
  if (t.checked) { S.co.agreedAt = Date.now(); buzz('light'); }
});
const _renderCO16 = renderCO;
renderCO = function () {
  _renderCO16(); const co = S.co; if (!co || co.step !== 2) return;
  const foot = $('#sheet .co-foot'); if (!foot) return;
  foot.insertAdjacentHTML('beforebegin', `<label class="agree ${co.agree ? 'on' : ''}"><input type="checkbox" data-agree ${co.agree ? 'checked' : ''}><span class="agree-t">I have read and accept the <button type="button" class="linkbtn" data-a="lgdoc" data-v="on-bilgilendirme-formu">pre-contract information</button> and the <button type="button" class="linkbtn" data-a="lgdoc" data-v="mesafeli-satis-sozlesmesi">distance sales agreement</button>.<small lang="tr">Ön Bilgilendirme Formu’nu ve Mesafeli Satış Sözleşmesi’ni okudum, kabul ediyorum.</small></span></label>
    <p class="agree-k">We use your details only to deliver this order. See the <a href="${lgHref('kvkk-aydinlatma-metni')}" target="_blank" rel="noopener">personal data notice</a> and <a href="${lgHref('iptal-ve-iade-kosullari')}" target="_blank" rel="noopener">returns</a>. ${payMarks()}</p>`);
  const pay = foot.querySelector('[data-a="copay"]'); if (pay) pay.classList.toggle('dim', !co.agree);
};
const _copay16 = H.copay;
H.copay = el => {
  const co = S.co;
  if (co && co.step === 2 && !co.agree) {
    const a = $('#sheet .agree'); if (a) { a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); a.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); }
    buzz('light'); toast('Tick the box to accept the order terms first', 'info'); return;
  }
  coDocSave(); return _copay16(el);
};
const _placeOrder16 = placeOrder;
placeOrder = function () {
  const co = S.co, ok = co && co.agree, at = co && co.agreedAt; _placeOrder16();
  const o = S.orders[0]; if (ok && o && !o.terms) { o.terms = { at: at || Date.now(), v: SL.updated || '' }; save(); }
};
Object.assign(H, {
  lgdoc: el => { coDocSave(); lgOpen(el.dataset.v, 'en'); },
  lgclose: () => lgClose()
});
/* membership terms on the join sheet */
const _renderJoin16 = renderJoin;
renderJoin = function () {
  _renderJoin16(); if (!JN || JN.step !== 0) return;
  const btn = $('#sheet form.jn button[type=submit]'); if (!btn) return;
  btn.insertAdjacentHTML('afterend', `<p class="agree-k" style="text-align:center">By joining you accept the <a href="${lgHref('uyelik-sozlesmesi')}" target="_blank" rel="noopener">membership terms</a> and <a href="${lgHref('kvkk-aydinlatma-metni')}" target="_blank" rel="noopener">personal data notice</a>.</p>`);
};

/* ===================== v16 live: the public store. One seller, payment as shown at checkout, nothing that says prototype ===================== */
/* a find-it request as a WhatsApp message (the way it reaches us when the server isn't there) */
function rqWaHref(q) {
  const d = waDigits(); if (!d || !q) return '';
  const spec = [q.size && 'size ' + q.size, q.color, q.qty > 1 && q.qty + ' units', q.budget && 'budget ' + q.budget, q.by && 'needed by ' + q.by].filter(Boolean).join(', ');
  const t = `Hello ${SL.brand || 'Nyasa202'}, please find this for me (${q.kind === 'bulk' ? 'bulk request' : 'request'} ${q.no}):\n${q.desc}${spec ? '\n' + spec : ''}${q.link ? '\n' + q.link : ''}${q.photo ? '\n(I’ll send the picture here)' : ''}\nName: ${q.who}${q.biz ? ', ' + q.biz : ''}`;
  return `https://wa.me/${d}?text=${encodeURIComponent(t)}`;
}
if (LIVE) {
  document.body.classList.add('live');
  if (!IC.mail) IC.mail = 'M3 6h18v12H3zM3 7l9 6 9-6';
  const pr = document.querySelector('.proto'); if (pr) pr.remove();
  const LV_NOTE = 'We never ask for your card number, PIN or password by message.';
  /* one seller: Nyasa202 sells everything itself */
  Object.keys(SELLERS).forEach(k => { if (k !== 'ny' && SELLERS[k].example) delete SELLERS[k]; });
  P.forEach(p => { if (!SELLERS[p.seller]) p.seller = 'ny'; });
  /* no internal team tools, no simulated alerts */
  S.alerts = false; teamAlert = function () { return ''; };
  TR_ST[0] = 'Order received';
  /* how to pay comes by WhatsApp after the order (mobile money and cards are added on top when they're on) */
  Object.values(REG).forEach(r => { r.pay = [['wa', 'wa', 'Payment details on WhatsApp', 'We send you how to pay, with your order number']]; });
  /* Taste of Home, Send a bag home and family pay-requests wait until there is a server behind them */
  if (S.dir !== 'tr') { S.dir = 'tr'; save(); }
  const NOAPI = !window.NY_API;
  if (NOAPI) S.homeAs = null;
  const _setDirL = setDir; setDir = function (d, k) { if (d !== 'tr') return; _setDirL(d, k); };
  const _parseHashL = parseHash;
  parseHash = function (h) {
    const k = (h || '').replace(/^#/, '');
    if (['hub', 'sell'].includes(k) || /^pay-/.test(k) || (NOAPI && (k === 'send-home' || /^bag-/.test(k))) || (k.startsWith('s-') && k !== 's-ny')) return { view: 'home' };
    return _parseHashL(h);
  };
  if (NOAPI) homeTR = (f => function () { const h = f(); return h.replace(/<button class="sh-band[\s\S]*?<\/button>/, ''); })(homeTR);
  const _accL = accountView;
  accountView = function () {
    let h = _accL().replace(/<section class="panel"><h3>Team<\/h3>[\s\S]*?<\/section>/, '').replace(/<section class="panel"><h3>Selling<\/h3>[\s\S]*?<\/section>/, '');
    if (NOAPI) h = h.replace(/<section class="panel hbp[\s\S]*?<\/section>/, '').replace('<button class="chip" data-a="acctgo" data-v="sendhome">Send home</button>', '');
    return h;
  };
  H.askpay = () => toast('After you order, share your order number with whoever is paying', 'info');
  if (NOAPI) H.hbnew = () => {};
  /* footer: real ways to pay, no team or seller links */
  const ft = document.querySelector('footer');
  if (ft) { ft.querySelectorAll('[data-v="hub"], [data-v="sell"]').forEach(b => { const li = b.closest('li'); if (li) li.remove(); }); const fb = ft.querySelector('p:not(#fblurb)'); if (fb && /Creative202/.test(fb.textContent)) fb.textContent = `${SL.brand || 'Nyasa202'} · Creative202 · Istanbul`; const bl = $('#fblurb'); if (bl) bl.textContent = 'From Istanbul to Malawi and Zimbabwe. Fashion, home and beauty, collected near you.'; }
  const _hdrL = renderHeader; renderHeader = function () { _hdrL(); const fp = $('#fpay'); if (fp) fp.innerHTML = [cardOn() && 'Visa and Mastercard on a secure page', 'Or we send you how to pay on WhatsApp', 'Someone abroad can pay for you', 'We never ask for card details by message'].filter(Boolean).map(x => `<li>${x}</li>`).join(''); };
  /* replace every prototype note with the real one */
  const scrub = root => {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('.testnote, .note, p.meta, p').forEach(el => { if (el.dataset.lv || !/test mode|Test mode|test card/.test(el.textContent)) return; el.dataset.lv = 1; const sp = el.querySelector('span') || el; sp.textContent = LV_NOTE; });
    root.querySelectorAll('[data-a="sim"], [data-a="askpay"], .labs [data-a="hbnew"]').forEach(el => { el.style.display = 'none'; });
  };
  new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(n => { if (n.nodeType === 1) scrub(n.parentNode || n); }); }).observe(document.body, { childList: true, subtree: true });
  scrub(document.body);
  /* join: no fake code step. The account lives on this device until there is a server */
  const _rjL = renderJoin;
  renderJoin = function () {
    if (JN && JN.step === 1) { joinDone(); return; }
    _rjL(); if (!JN || JN.step !== 0) return;
    const f = $('#sheet form.jn'); if (!f) return;
    const m = f.querySelector('.meta'); if (m) m.textContent = 'Your name and number. No password. Your account stays on this device for now.';
    const b = f.querySelector('button[type=submit]'); if (b) b.innerHTML = `${I('user')}Join`;
    f.querySelectorAll('p.meta').forEach(p => { if (/Nothing is sent/.test(p.textContent)) p.remove(); });
  };
  /* find-it requests: with no server behind the site, the request reaches us on WhatsApp */
  const _srL = submitRequest;
  submitRequest = function () { const me = S.me || {}; _srL(); if (S.me !== me) { S.me = me.joined ? { ...me, name: me.name || S.me.name, wa: me.wa || S.me.wa } : { ...me, name: S.me.name, wa: S.me.wa }; save(); } };
  const _rrL = renderRequest;
  renderRequest = function () {
    _rrL(); const r = S.rq; if (!r || !r.done || (!NOAPI && !r.done.failed)) return;
    const box = $('#sheet .rq-done'), href = rqWaHref(r.done); if (!box || !href) return;
    const h = box.querySelector('h2'), p = box.querySelector('p.meta'); if (h) h.textContent = 'One last step';
    if (p) p.innerHTML = `Send your request to us on WhatsApp so we can start looking${r.done.photo ? '. Add your picture in the chat' : ''}. Reference <b class="mono">${esc(r.done.no)}</b>.`;
    const f = box.querySelector('.co-foot'); if (f) f.insertAdjacentHTML('beforebegin', `<a class="btn pri full press" href="${href}" target="_blank" rel="noopener">${I('wa')}Send it on WhatsApp</a>`);
  };
  
  const _scL = startCheckout;
  startCheckout = function () {
    _scL(); const co = S.co; if (!co) return; co.payer = 'local'; co.method = 'wa';
    /* the prototype filled in a sample customer; real customers start from blank (or their own details) */
    const R = Object.values(REG), is = (v, k) => v && (v === 'Chikondi Banda' || R.some(r => r[k] === v));
    if (is(co.name, 'who')) co.name = (S.me && S.me.name) || '';
    if (is(co.phone, 'phone')) co.phone = (S.me && S.me.wa) || '';
    if (is(co.area, 'area')) co.area = '';
    co.mm = co.phone || ''; renderCO();
  };
  const _rcoL = renderCO;
  renderCO = function () {
    const co = S.co; if (co && co.step === 1 && !co.mm) co.mm = co.phone || '';
    _rcoL(); if (!S.co) return; const box = $('#sheet .co'); if (!box) return;
    if (co.step === 0) box.querySelectorAll('.note').forEach(n => { if (/Sample details/.test(n.textContent)) n.remove(); });
    if (co.step === 1) {
      const seg = box.querySelector('.seg[aria-label="Who is paying"]'); if (seg && seg.parentElement) seg.parentElement.remove();
      const opts = box.querySelector('.opts');
      if (opts) opts.outerHTML = cardOn() ? `<div class="ptr"><div class="ptr-h"><span class="ptr-ic">${I('card')}</span><span><b>Pay by card on a secure page</b><small>Visa or Mastercard, with 3D Secure. Cards from any country work.</small></span></div>
        <ol class="ptr-s"><li><b>Place your order.</b> Nothing is charged yet.</li><li><b>Pay on the secure card page.</b> We send you the link.</li><li><b>Pay within 48 hours.</b> Someone abroad can pay it for you: just forward the link.</li></ol>${payMarks()}</div>`
        : `<div class="ptr"><div class="ptr-h"><span class="ptr-ic">${I('wa')}</span><span><b>We send you how to pay</b><small>Nothing is charged now. You pay once we confirm your order.</small></span></div>
        <ol class="ptr-s"><li><b>Place your order.</b> Nothing is charged yet.</li><li><b>We message you on WhatsApp</b> with how to pay and your order number, usually within an hour (${esc(SL.hoursEn || 'every day')}).</li><li><b>Pay within 48 hours.</b> Someone abroad can pay for you.</li></ol></div>`;
      const lab = box.querySelector('label[for="co-mm"]'); if (lab) lab.textContent = 'WhatsApp number for payment details';
    }
    if (co.step === 2) {
      const pay = box.querySelector('[data-a="copay"]'), t = cartTotals('tr', payCur(), coOpts(co));
      if (pay && co.dir === 'tr') pay.innerHTML = `${I('check')}Place order · ${fmt(t.today || t.total, payCur())}${t.today ? ' today' : ''}`;
    }
    if (co.step === 4 && co.order) {
      const o = co.order, wa = waOrderHref(o), mail = SL.email ? `mailto:${SL.email}?subject=${encodeURIComponent('Order ' + o.no)}&body=${encodeURIComponent(waOrderText(o))}` : '';
      $('#sheet').innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co lv-done"><div class="wait"><svg class="okmark" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="42"/><path d="M26 43l11 11 22-24"/></svg>
        <h2 style="padding:0">Order received</h2><span class="ordno">${o.no}</span>
        <p style="margin:0;max-width:44ch;color:var(--ink-soft)">One last step: send the order to us on WhatsApp. We reply with how to pay.</p></div>
        <div class="lv-acts">${wa ? `<a class="btn pri full press" href="${wa}" target="_blank" rel="noopener" data-lvsent>${I('wa')}Send order on WhatsApp</a>` : ''}${mail ? `<a class="btn sec full" href="${mail}" data-lvsent>${I('mail')}Email it instead</a>` : ''}</div>
        <ol class="ptr-s"><li>We send you how to pay. We hold your order for 48 hours.</li><li>You pay, and we confirm it on WhatsApp.</li><li>We check it and send you a photo before it ships.</li></ol>
        <div class="co-foot" style="justify-content:center"><button class="btn sec" data-a="close">Keep shopping</button><button class="btn sec" data-a="track">${I('truck')}See my order</button></div></div>`;
    }
  };
  H.copay = (f => el => { const co = S.co; if (co && co.step === 2 && !co.agree) return f(el); coDocSave(); const o0 = S.orders[0]; placeOrder(); const o = S.orders[0]; if (o && o !== o0) { o.await = 'link'; save(); } })(H.copay);
  const waOrderText = o => {
    const lines = o.items.map(([id, q, size, ci]) => { const p = byId(id); if (!p) return ''; const sp = lineSpec(p, size, ci); return `- ${p.name} (${[sp.col, p.sizes ? sp.size : ''].filter(Boolean).join(', ')}) x${q}`; }).filter(Boolean);
    const pk = o.where || '', tot = fmt(o.amount, o.cur), part = o.parts ? `\nPaying in parts: ${fmt(o.parts.paid, o.parts.cur)} now, ${fmt(o.parts.left, o.parts.cur)} by ${dfmt(new Date(o.parts.due))}` : '';
    return `Hello ${SL.brand}, please send me how to pay for order ${o.no}.\n\n${lines.join('\n')}\n\nTotal: ${tot}${part}\nCollect: ${pk}\nName: ${o.who || ''}`;
  };
  const waOrderHref = o => { const d = waDigits(); return d ? `https://wa.me/${d}?text=${encodeURIComponent(waOrderText(o))}` : ''; };
  /* order cards: waiting for payment, with a way to resend */
  const _ocL = ocard;
  ocard = function (o, ex) {
    const h = _ocL(o, ex); if (ex || !o.await || o.example) return h;
    const wa = waOrderHref(o), add = `<div class="note gift-line">${I('clock')}<span>Waiting for payment. We send how to pay on WhatsApp.${wa ? ` <a class="linkbtn" href="${wa}" target="_blank" rel="noopener">Send the order again</a>` : ''}</span></div>`;
    const i = h.lastIndexOf('<div class="co-foot">'); return i < 0 ? h : h.slice(0, i) + add + h.slice(i);
  };
  /* lay-by: the rest is paid by a second link */
  H.lbpay = el => { const o = S.orders.find(x => x.no === el.dataset.no); if (!o || !o.parts) return; const d = waDigits(); const txt = `Hello ${SL.brand}, please tell me how to pay the rest of order ${o.no}: ${fmt(o.parts.left, o.parts.cur)}.`; if (d) window.open(`https://wa.me/${d}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener'); else toast('Message us and we tell you how to pay the rest', 'info'); };
  
  P.forEach(p => { if (p.desc) p.desc = p.desc.replace(/\s*(?:Over |Nearly |Almost )?[\d,]+ reviews\./g, '').trim(); delete p.r; delete p.n; delete p.src; delete p.sid; delete p.sk; delete p.link; });
}


/* ===================== v17: the category bar scrolls like it should with a mouse: wheel, drag and edge arrows ===================== */
(() => {
  const scrollers = '#catnav, #hubbar .hubs';
  const over = n => n && n.scrollWidth > n.clientWidth + 2;
  const edges = () => {
    const n = $('#catnav'); if (!n) return;
    const can = over(n), atS = n.scrollLeft <= 2, atE = n.scrollLeft + n.clientWidth >= n.scrollWidth - 2;
    n.classList.toggle('cs-l', can && !atS); n.classList.toggle('cs-r', can && !atE); n.classList.toggle('cs-on', can);
    let L = $('#catL'), R = $('#catR');
    if (!L) {
      n.insertAdjacentHTML('afterend', `<button class="catarr l" id="catL" type="button" aria-label="Scroll categories left" tabindex="-1">${I('right')}</button><button class="catarr r" id="catR" type="button" aria-label="Scroll categories right" tabindex="-1">${I('right')}</button>`);
      L = $('#catL'); R = $('#catR');
      L.addEventListener('click', () => { n.scrollBy({ left: -n.clientWidth * .7, behavior: reduced() ? 'auto' : 'smooth' }); });
      R.addEventListener('click', () => { n.scrollBy({ left: n.clientWidth * .7, behavior: reduced() ? 'auto' : 'smooth' }); });
      n.addEventListener('scroll', () => requestAnimationFrame(edges), { passive: true });
    }
    const top = n.offsetTop + n.offsetHeight / 2;
    L.style.cssText = `top:${top}px;left:${n.offsetLeft - 4}px`; R.style.cssText = `top:${top}px;left:${n.offsetLeft + n.clientWidth - 32}px`;
    L.hidden = !(can && !atS) || n.offsetParent === null; R.hidden = !(can && !atE) || n.offsetParent === null;
  };
  // a vertical wheel turns into a sideways scroll while the pointer is on the bar
  document.addEventListener('wheel', e => {
    const n = e.target.closest && e.target.closest(scrollers); if (!over(n) || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? n.clientWidth : 1);
    if ((d < 0 && n.scrollLeft <= 0) || (d > 0 && n.scrollLeft + n.clientWidth >= n.scrollWidth - 1)) return; // at the end, let the page scroll
    e.preventDefault(); n.scrollLeft += d;
  }, { passive: false });
  // click-and-drag with a mouse; a drag never counts as a click on a category
  let D = null;
  document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; const n = e.target.closest && e.target.closest(scrollers); if (!over(n)) return; D = { n, x: e.clientX, s: n.scrollLeft, moved: false }; });
  document.addEventListener('pointermove', e => { if (!D) return; const dx = e.clientX - D.x; if (!D.moved && Math.abs(dx) > 6) { D.moved = true; D.n.classList.add('cs-drag'); } if (D.moved) D.n.scrollLeft = D.s - dx; });
  document.addEventListener('pointerup', () => {
    if (!D) return; const moved = D.moved; D.n.classList.remove('cs-drag'); D = null;
    if (moved) { const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', stop, true), 60); }
  });
  const _rh17 = renderHeader; renderHeader = function () { _rh17(); requestAnimationFrame(edges); };
  addEventListener('resize', () => requestAnimationFrame(edges));
  addEventListener('load', edges); setTimeout(edges, 400);
})();


/* ===================== v17: the real client area. Accounts, orders, payments and gift bags live on the server ===================== */
if (LIVE && window.NY_API) {
  document.body.classList.add('api');
  const API = {
    async req(method, path, data) {
      const r = await fetch('/api' + path, { method, credentials: 'same-origin', headers: data ? { 'content-type': 'application/json' } : {}, body: data ? JSON.stringify(data) : undefined });
      let j = {}; try { j = await r.json(); } catch (e) {}
      if (!r.ok) { const e = new Error(j.error || 'error'); e.code = j.error || 'error'; e.status = r.status; if (r.status === 401 && j.error === 'signin_required' && S.me && S.me.srv) signedOut(true); throw e; }
      return j;
    },
    get: p => API.req('GET', p), post: (p, d) => API.req('POST', p, d || {}), patch: (p, d) => API.req('PATCH', p, d || {}), del: p => API.req('DELETE', p)
  };
  const ERR = { orders_paused: 'New orders are paused for now. Your bag is saved', not_collected: 'You can rate it once you’ve collected it', signin_required: 'Please sign in first', slow_down: 'Too many tries. Wait a few minutes and try again', wrong_code: 'That code isn’t right', code_expired: 'That code has expired. Ask for a new one', too_many_tries: 'Too many tries. Ask for a new code', wait_a_moment: 'Wait a moment before asking for another code', turnstile_failed: 'Please complete the quick check', turnstile_required: 'Please complete the quick check', item_unavailable: 'Something in your bag is no longer available. Remove it and try again', pick_a_size: 'Pick a size for every item', accept_terms: 'Tick the box to accept the order terms', payments_not_ready: 'Message us on WhatsApp and we’ll send you how to pay', bag_not_active: 'This gift bag isn’t active yet', bad_email: 'Check the email address', bad_phone: 'Check the phone number', bad_pickup: 'Choose a pickup point', missing_name: 'Add your name', missing_phone: 'Add your phone number', bad_amount: 'Choose an amount between the limits', google_not_configured: 'Google sign-in isn’t switched on yet. Use an email code', mail_failed: 'We couldn’t send the email. Try again in a minute', cannot_return: 'This order can’t be returned online. Message us', quote_not_ready: 'This quote isn’t ready to answer yet', request_not_found: 'We couldn’t find that request', nothing_to_pay: 'Nothing left to pay on this order', bag_other_region: 'This bag is for another country', server_error: 'Something went wrong on our side. Try again', account_deleted: 'This account was deleted. Use another email', bad_origin: 'Please reload the page and try again', cannot_cancel: 'This order can’t be cancelled any more. Message us', pick_items: 'Pick at least one item', bag_stopped: 'This bag is stopped', order_not_found: 'We couldn’t find that order' };
  const say = e => toast(esc(ERR[e && e.code] || 'Something went wrong. Try again'), 'info');
  let CFG = { google: null, turnstile: null, payments: false };
  const signedIn = () => !!(S.me && S.me.srv);
  const site = () => location.origin + location.pathname.replace(/index\.html$/, '');
  TR_ST[0] = 'Paid';
  S.perkDoor = false; S.hbRemote = {};
  const loadScript = (src, id) => new Promise((res, rej) => { if (document.getElementById(id)) return res(); const s = document.createElement('script'); s.src = src; s.async = true; s.defer = true; s.id = id; s.onload = res; s.onerror = e => { s.remove(); rej(e); }; document.head.appendChild(s); });

  /* ---------- who is signed in ---------- */
  function setMe(m) {
    if (!m) return signedOut(false);
    const prev = S.me || {};
    const num = 10000 + [...m.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 90000, 7);
    S.me = { ...prev, srv: true, cid: m.id, id: 'NY' + num, realName: m.name || '', name: m.name || (m.email || '').split('@')[0], email: m.email, wa: m.phone || '', joined: m.since || Date.now(), wishAt: prev.wishAt || {}, pickup: m.pickup || '' };
    if (m.pickup) S.pref15.pickup = m.pickup;
    save();
  }
  function signedOut(expired) {
    const keepWish = (S.me && S.me.wishAt) || {};
    S.me = { wishAt: keepWish }; S.orders = []; S.homebags = []; save(); hbSave(); document.dispatchEvent(new Event('ny:out'));
    if (expired) toast('You were signed out. Sign in again to see your orders', 'user');
    renderHeader(); if (['account', 'sendhome'].includes(S.view)) rerender();
  }
  const mapOrder = o => ({ no: o.no, dir: 'tr', region: o.region, items: o.items.map(i => [i.id, i.qty, i.size, i.ci]), cur: o.cur, amount: o.total, usd: o.usd, who: o.buyer.name, where: o.delivery.where, method: 'Card', status: o.step >= 0 ? o.step : o.status === 'cancelled' ? 99 : -1, at: o.created, mine: true, srv: o });
  async function loadOrders() { if (!signedIn()) return; try { const r = await API.get('/me/orders'); S.orders = r.orders.map(mapOrder); save(); } catch (e) {} }
  async function loadBags() {
    if (!signedIn()) return;
    try {
      const r = await API.get('/bags');
      S.homebags = r.bags.filter(b => b.status !== 'stopped').map(b => { const rate = CUR[b.cur].rate(); let sp = 0; for (const l of b.ledger || []) { if (l.kind === 'topup') break; sp -= l.usd; } sp = Math.max(0, sp); return { id: b.id, token: b.token, status: b.status, region: b.region, to: b.to, from: b.from, cur: b.cur, amt: b.amt, usd: b.amt / rate, pot: b.balanceUsd + sp, topUsd: 0, spentUsd: sp, freq: b.freq, roll: true, cats: b.cats, ask: b.askUsd, askAmt: b.askAmt, note: b.note, created: b.created, period: b.created, nextDue: b.nextDue, paused: b.paused, pay: b.pay,
        log: (b.orders || []).filter(o => o.status !== 'cancelled' && o.giftUsd > 0).map(o => ({ no: o.no, usd: o.giftUsd, ids: o.items.map(i => i.id), at: o.created, hold: o.hold === 'ask' })),
        waits: (b.orders || []).filter(o => o.hold === 'ask').map(o => ({ no: o.no, hold: 'ask', gift: { id: b.id, usd: o.giftUsd, from: b.from }, items: o.items.map(i => [i.id, i.qty]), mine: false })) }; });
      hbSave();
    } catch (e) {}
  }
  async function refreshBagView() {
    const a = S.homeAs; if (!a || a.preview || !a.token) return;
    try { const v = await API.get('/bag/' + encodeURIComponent(a.token)); if (!v.active) { S.homeAs = null; hbSave(); toast(`${esc(v.from || 'This')} bag isn’t active right now`, 'info'); rerender(); return; } Object.assign(a, { f: v.from, n: v.name, r: v.rel, u: v.balanceUsd, c: v.cats, a: v.askUsd, m: v.note, p: v.pickup, region: v.region, orders: v.orders }); S.hbRemote[a.id] = { spent: 0 }; hbSave(); }
    catch (e) { if (e.status === 404) { S.homeAs = null; hbSave(); } }
  }
  async function boot() {
    try { CFG = await API.get('/config'); } catch (e) {}
    try { const r = await API.get('/me'); if (r.me) setMe(r.me); else if (S.me && S.me.srv) signedOut(false); else if (S.me && S.me.joined) { S.me = { wishAt: S.me.wishAt || {} }; save(); } } catch (e) {}
    { const q = new URLSearchParams(location.search), a = q.get('signedin'), f = q.get('signin');
      if (a || f) { q.delete('signedin'); q.delete('signin'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); setTimeout(() => a && signedIn() ? toast(`Welcome${S.me.name ? ', ' + esc(first(S.me.name)) : ''}. You’re signed in`, 'user') : toast('Sign-in didn’t finish. Try again, or use your email', 'info'), 600); } }
    await Promise.all([loadOrders(), loadBags(), refreshBagView(), loadRequests()]);
    renderHeader(); if (['account', 'sendhome', 'home'].includes(S.view)) rerender();
    document.dispatchEvent(new Event('ny:me'));
  }

  /* ---------- the sign-in sheet: Google, or a code by email ---------- */
  let SI = null;
  openJoin = function (pre = {}) { SI = { step: 0, email: (S.me && S.me.email) || '', code: '', err: '', busy: false, next: pre.next || null, ts: null }; renderSI(); showModal('narrow'); buzz('light'); };
  function siDone(me) {
    setMe(me);
    // the page behind the sheet shows them signed in straight away, whatever they do with the next step
    renderHeader(); if (['account', 'sendhome', 'home'].includes(S.view)) rerender();
    // new accounts (or ones missing a name or number) tell us who they are before landing; done once.
    // Not when signing in to pay: checkout asks for the same details and saves them to the account.
    if (SI && !SI.profiled && me && (!me.name || !me.phone) && SI.next !== 'checkout' && SI.next !== 'hbnew') { SI.profiled = true; SI.step = 2; SI.me = me; SI.busy = false; SI.err = ''; renderSI(); return; }
    const next = SI && SI.next; SI = null; closeAll(true); buzz('success');
    // the welcome moment (v18) takes over when it's there; it resumes checkout itself when they close it
    const shown = typeof window.nyWelcome === 'function' && window.nyWelcome(me, next);
    if (!shown) { confetti(); toast(`Welcome${S.me.name ? ', ' + esc(first(S.me.name)) : ''}. You’re signed in`, 'user'); }
    Promise.all([loadOrders(), loadBags(), loadRequests()]).then(() => { renderHeader(); rerender(); document.dispatchEvent(new Event('ny:me')); if (!shown) { if (next === 'checkout') startCheckout(); if (next === 'hbnew') hbNew(); } });
  }
  // signed in, then closed the "Almost there" step by tapping outside, Esc or Back: finish signing in all the same
  const _closeAllSI = closeAll;
  closeAll = function (keepHash) { const pend = SI && SI.me && SI.step === 2; _closeAllSI(keepHash); if (pend) { SI.profiled = true; siDone(SI.me); } };
  function renderSI() {
    const s = SI, sh = $('#sheet'), terms = `<p class="agree-k" style="text-align:center">By continuing you accept the <a href="uyelik-sozlesmesi.html" target="_blank" rel="noopener">membership terms</a> and <a href="kvkk-aydinlatma-metni.html" target="_blank" rel="noopener">personal data notice</a>.</p>`;
    if (s.step === 0) {
      sh.innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co si"><div><span class="eyebrow">${I('user')}Your account</span><h2>${s.next === 'checkout' ? 'Sign in to check out' : s.next === 'hbnew' ? 'Sign in to send a bag' : 'Sign in to Nyasa202'}</h2><p class="meta" style="margin:4px 0 0">${s.next === 'checkout' ? 'Your bag stays as it is. Then you can track this order on any device.' : s.next === 'hbnew' ? 'So the bag, its balance and every order stay with your account.' : 'Track orders on any device, pay securely and send bags home.'} No password.</p></div>
        ${CFG.google || CFG.apple ? `<div class="si-g">${CFG.google ? '<div id="gbtn"></div>' : ''}${CFG.apple ? `<button type="button" class="si-apple press" data-a="siapple"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.37 1.43c0 1.14-.5 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.21-2.98.8-.94 2.14-1.64 3.25-1.68.03.13.05.28.05.43zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8-1.29-1.82-2.32-4.63-2.32-7.28 0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.61 0 2.89.06 4.37 2.19-.13.09-2.38 1.37-2.38 4.19 0 3.26 2.85 4.42 2.96 4.45z"/></svg>Continue with Apple</button>` : ''}</div><div class="si-or"><span>or</span></div>` : ''}
        <form class="si-f" data-si="start" novalidate><div class="fld wide"><label for="si-email">Email</label><input id="si-email" type="email" inputmode="email" autocomplete="email" value="${esc(s.email)}" placeholder="you@example.com"></div>
        ${CFG.turnstile ? '<div id="tsw" class="si-ts"></div>' : ''}${s.err ? `<span class="err">${esc(s.err)}</span>` : ''}
        <button class="btn pri full press" type="submit" ${s.busy ? 'disabled' : ''}>${s.busy ? '<span class="spin sm"></span>Sending…' : `${I('mail')}Email me a code`}</button></form>${terms}</div>`;
      if (CFG.google) loadScript('https://accounts.google.com/gsi/client', 'gsi').then(() => {
        if (!window.google || !$('#gbtn')) return;
        google.accounts.id.initialize({ client_id: CFG.google, callback: r => API.post('/auth/google', { credential: r.credential }).then(d => siDone(d.me)).catch(say), ux_mode: 'popup', use_fedcm_for_button: true, itp_support: true });
        google.accounts.id.renderButton($('#gbtn'), { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'center', width: Math.min(340, $('#gbtn').clientWidth || 320) });
      }).catch(() => { const g = $('#gbtn'); if (g) g.remove(); });
      if (CFG.turnstile) loadScript('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', 'cft').then(() => { if (window.turnstile && $('#tsw')) turnstile.render('#tsw', { sitekey: CFG.turnstile, size: 'flexible', appearance: 'interaction-only', callback: t => { if (SI) SI.ts = t; } }); }).catch(() => {});
      return;
    }
    if (s.step === 2) {
      const me = s.me || {}, reg = REG[S.region] || REG.MW, cc = S.region === 'ZW' ? '+263 ' : '+265 ', towns = reg.pickups || [];
      sh.innerHTML = `<button class="x" data-a="sinext" aria-label="Skip for now">${I('x')}</button><div class="co si si-p"><div><span class="eyebrow">${I('user')}Almost there</span><h2>Nice to meet you${me.name ? ', ' + esc(first(me.name)) : ''}</h2><p class="meta" style="margin:4px 0 0">So we can reach you about orders and get them to the right city. This fills in your checkout next time.</p></div>
        <form class="si-f" data-si="profile" novalidate>
          <div class="fld wide"><label for="si-name">Full name</label><input id="si-name" autocomplete="name" value="${esc(s.pname != null ? s.pname : (me.name || ''))}" placeholder="Chikondi Banda" maxlength="80"></div>
          <div class="fld wide"><label for="si-phone">WhatsApp number</label><input id="si-phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(s.pphone != null ? s.pphone : (me.phone || cc))}" placeholder="${cc}99 123 4567"><small class="meta">We message you when your order moves. Never shared.</small></div>
          ${towns.length ? `<div class="fld wide"><label>Your city</label><div class="si-cities">${towns.map(([k, n]) => `<button type="button" class="chip" data-a="sicity" data-v="${esc(k)}" aria-pressed="${(s.pcity || me.pickup) === k}">${esc(n)}</button>`).join('')}</div></div>` : ''}
          <label class="si-opt"><input type="checkbox" id="si-news" ${s.pnews ? 'checked' : ''}><span>Email me new arrivals and deals <small>(a few a month at most, stop any time)</small></span></label>
          ${s.err ? `<span class="err">${esc(s.err)}</span>` : ''}
          <button class="btn pri full press" type="submit" ${s.busy ? 'disabled' : ''}>${s.busy ? '<span class="spin sm"></span>Saving…' : `${I('check')}Finish`}</button></form>
        <div class="si-alt"><button class="linkbtn" data-a="sinext">Skip for now</button></div></div>`;
      setTimeout(() => { const n = $('#si-name'); if (n && !n.value) n.focus(); else { const ph = $('#si-phone'); if (ph) { ph.focus(); ph.setSelectionRange(ph.value.length, ph.value.length); } } }, 60);
      return;
    }
    sh.innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co si"><div><span class="eyebrow">${I('mail')}Check your email</span><h2>Enter the 6-digit code</h2><p class="meta" style="margin:4px 0 0">We sent it to <b>${esc(s.email)}</b>. It works for 10 minutes.</p></div>
      <form class="si-f" data-si="verify" novalidate><input id="si-code" class="si-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" value="${esc(s.code)}" aria-label="6-digit code" placeholder="••••••">${s.err ? `<span class="err">${esc(s.err)}</span>` : ''}
      <button class="btn pri full press" type="submit" ${s.busy ? 'disabled' : ''}>${s.busy ? '<span class="spin sm"></span>Checking…' : `${I('check')}Sign in`}</button></form>
      <div class="si-alt"><button class="linkbtn" data-a="siback">Use another email</button><button class="linkbtn" data-a="siresend">Send a new code</button></div></div>`;
    setTimeout(() => { const c = $('#si-code'); if (c) c.focus(); }, 60);
  }
  // Apple: popup with a one-time nonce from our server; the server checks Apple's signature
  H.siapple = async el => {
    if (el.disabled) return; el.disabled = true;
    try {
      await Promise.race([loadScript('https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js', 'apple'), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 12000))]);
      const { nonce } = await API.post('/auth/apple/nonce');
      AppleID.auth.init({ clientId: CFG.apple, scope: 'name email', redirectURI: location.origin + '/api/auth/apple/return', state: nonce, nonce, usePopup: true });
      const r = await AppleID.auth.signIn(), nm = r.user && r.user.name ? [r.user.name.firstName, r.user.name.lastName].filter(Boolean).join(' ') : '';
      siDone((await API.post('/auth/apple', { id_token: r.authorization.id_token, nonce, name: nm })).me);
    } catch (x) { el.disabled = false; if (x && x.error === 'popup_closed_by_user') return; if (x && x.code) say(x); else toast('Apple sign-in didn’t finish. Try again, or use your email', 'info'); }
  };
  document.addEventListener('submit', async e => {
    const f = e.target.closest && e.target.closest('form[data-si]'); if (!f || !SI) return; e.preventDefault();
    if (SI.busy) return; SI.err = '';
    if (f.dataset.si === 'start') {
      SI.email = ($('#si-email').value || '').trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(SI.email)) { SI.err = 'Check the email address'; renderSI(); return; }
      if (CFG.turnstile && !SI.ts) { SI.err = 'One moment: finish the quick check above'; renderSI(); return; }
      SI.busy = true; renderSI();
      try { await API.post('/auth/email/start', { email: SI.email, turnstile: SI.ts }); SI.step = 1; SI.busy = false; renderSI(); }
      catch (x) { SI.busy = false; SI.ts = null; SI.err = ERR[x.code] || 'We couldn’t send the code. Try again'; renderSI(); }
    } else if (f.dataset.si === 'profile') {
      const name = ($('#si-name').value || '').trim(), phone = ($('#si-phone').value || '').trim(), digits = phone.replace(/\D/g, '');
      SI.pname = name; SI.pphone = phone; SI.pnews = $('#si-news') && $('#si-news').checked;
      if (name.length < 2 || !/\s/.test(name)) { SI.err = 'Your first and last name, please'; renderSI(); return; }
      if (digits.length < 9) { SI.err = 'Add your WhatsApp number with the country code'; renderSI(); return; }
      SI.busy = true; renderSI();
      try {
        const body = { name, phone, region: S.region }; if (SI.pcity) body.pickup = SI.pcity;
        const d = await API.patch('/me', body);
        if (SI.pnews) await API.post('/me/prefs', { mail: true }).catch(() => {});
        if (SI.pcity) { S.pref15 = Object.assign(S.pref15 || {}, { pickup: SI.pcity }); try { hbSave(); } catch (x) {} }
        siDone(d.me);
      } catch (x) { SI.busy = false; SI.err = x.code === 'bad_phone' ? 'That number doesn’t look right. Include the country code, like +265' : (ERR[x.code] || 'That didn’t save. Try again'); renderSI(); }
    } else {
      SI.code = ($('#si-code').value || '').replace(/\D/g, ''); if (SI.code.length !== 6) { SI.err = 'Enter all 6 digits'; renderSI(); return; }
      SI.busy = true; renderSI();
      try { const d = await API.post('/auth/email/verify', { email: SI.email, code: SI.code }); siDone(d.me); }
      catch (x) { SI.busy = false; SI.code = ''; SI.err = ERR[x.code] || 'That didn’t work. Try again'; renderSI(); }
    }
  });
  document.addEventListener('input', e => { if (e.target.id === 'si-code') { const v = e.target.value.replace(/\D/g, '').slice(0, 6); e.target.value = v; if (v.length === 6 && SI && !SI.busy) e.target.form.requestSubmit(); } });
  Object.assign(H, {
    sicity: el => { if (!SI) return; SI.pcity = SI.pcity === el.dataset.v ? null : el.dataset.v; SI.pname = ($('#si-name') || {}).value; SI.pphone = ($('#si-phone') || {}).value; SI.pnews = $('#si-news') && $('#si-news').checked; renderSI(); },
    sinext: () => { if (SI && SI.me) siDone(SI.me); else closeAll(true); },
    siback: () => { SI.step = 0; SI.err = ''; SI.ts = null; renderSI(); },
    siresend: async () => { try { await API.post('/auth/email/start', { email: SI.email, turnstile: SI.ts }); toast('New code sent', 'mail'); } catch (x) { if (x.code === 'turnstile_required' || x.code === 'turnstile_failed') { SI.step = 0; SI.err = 'Complete the quick check, then ask again'; renderSI(); } else say(x); } },
    signout: async el => { try { await API.post('/auth/logout', { everywhere: el && el.dataset.v === 'all' }); } catch (e) {} signedOut(false); toast(el && el.dataset.v === 'all' ? 'Signed out on every device' : 'Signed out', 'check'); },
    delacct: () => {
      $('#sheet').innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co"><h2>Delete your account?</h2><p class="meta">This removes your name, email and phone, signs you out everywhere and can’t be undone. We keep order records the law requires (for 3 years), without your contact details.</p><div class="co-foot"><button class="btn sec" data-a="close">Keep my account</button><button class="btn pri danger press" data-a="delgo">${I('trash')}Delete it</button></div></div>`; showModal('narrow');
    },
    delgo: async () => { try { await API.del('/me'); closeAll(true); signedOut(false); toast('Your account is deleted', 'check'); } catch (e) { say(e); } }
  });

  /* ---------- account page ---------- */
  const _accV17 = accountView;
  accountView = function () {
    let h = _accV17().replace('Join with your number', 'Sign in or create an account').replace('No password · under a minute', 'Google or an email code · no password').replace(/<section class="panel"><h3>Signed in<\/h3>[\s\S]*?<\/section>/, '');
    if (signedIn()) h = h.replace('<section class="panel" id="orders">', `<section class="panel si-bar"><span class="si-av">${esc(initials(S.me.name || S.me.email))}</span><span><b>${esc(S.me.email || '')}</b><small>Signed in. Your orders and bags follow you to any device.</small></span><span class="si-acts"><button class="btn sec sm" data-a="signout">Sign out</button><button class="linkbtn" data-a="signout" data-v="all">Sign out everywhere</button><button class="linkbtn danger" data-a="delacct">Delete account</button></span></section><section class="panel" id="orders">`);
    return h;
  };
  const _prefpk17 = H.prefpk; H.prefpk = el => { _prefpk17(el); if (signedIn()) API.patch('/me', { pickup: S.pref15.pickup || '' }).catch(() => {}); };

  /* ---------- orders: cards driven by the server ---------- */
  const _oc17 = ocard;
  const dueOf = s => s.parts && !s.parts.paidToday ? s.parts.todayText : (s.totals.due || s.totalText);
  // kwacha orders can pay by mobile money (the shop price) or, when cards are on, by card (the bank converts)
  const canMobile = cur => !!CFG.mobile && cur === 'MWK', canCard = () => !!CFG.payments || !CFG.mobile;
  const viaOf = s => (s.pay && s.pay.via) || s.payVia || (canMobile(s.cur) && !CFG.payments ? 'mobile' : 'card');
  const MM = 'Airtel Money or TNM Mpamba';
  ocard = function (o, ex) {
    if (!o.srv) return _oc17(o, ex);
    const s = o.srv, nm = { ...o, parts: null, gift: null, await: null, hold: null };
    let h = _oc17(nm, ex).replace('Now: undefined', `Now: ${esc(s.label)}`).replace(/<button class="btn sec sm" data-a="sim"[\s\S]*?<\/button>/, '');
    if (s.step < 0) h = h.replace(timeline(nm), '');
    let add = '';
    if (s.status === 'awaiting_payment') { const v = viaOf(s), both = canMobile(s.cur) && CFG.payments;
      add += `<div class="pay-due"><span class="pay-ic">${I(v === 'mobile' ? 'phone' : 'lock')}</span><span><b>Waiting for payment</b><small>${v === 'mobile' ? `Pay with ${MM}. You pay the kwacha price you see.` : s.pay ? 'Your secure payment link is ready. Anyone can pay it for you.' : CFG.payments ? 'Get your secure link to pay by card.' : 'We send you how to pay on WhatsApp.'}</small>${both ? `<button class="linkbtn pm-sw" data-a="opay" data-no="${s.no}" data-via="${v === 'mobile' ? 'card' : 'mobile'}">${v === 'mobile' ? 'Pay by card instead' : `Pay with ${MM} instead`}</button>` : ''}</span><span class="pay-b">${v !== 'mobile' && !s.pay && !CFG.payments && waDigits() ? `<a class="btn pri sm press" href="https://wa.me/${waDigits()}?text=${encodeURIComponent(`Hello ${SL.brand}, please send me how to pay for order ${s.no} (${dueOf(s)}).`)}" target="_blank" rel="noopener">${I('wa')}Get payment details</a>` : `<button class="btn pri sm press" data-a="opay" data-no="${s.no}">Pay ${esc(dueOf(s))}</button>`}${s.pay && v === 'card' ? `<button class="linkbtn" data-a="ocopy" data-no="${s.no}">${I('copy')}Copy link</button>` : ''}</span></div>`; }
    if (s.status === 'awaiting_ok') add += `<div class="note gift-line">${I('bell')}<span>Waiting for ${esc((s.gift && s.gift.from) || 'the sender')} to OK it</span></div>`;
    if (s.status === 'cancelled') add += `<div class="note">${I('x')}<span>Cancelled. Nothing was charged${s.gift ? ' and the gift went back to the bag' : ''}.</span></div>`;
    if (s.gift) add += `<div class="note gift-line">${I('gift')}<span>${esc(s.gift.amtText)} paid from ${esc(s.gift.from)}’s gift</span></div>`;
    if (s.parts && s.parts.paidToday && !s.parts.paidRest) add += `<div class="lb-card"><div class="lb-card-h"><span><b>Lay-by</b> · ${esc(s.parts.laterText)} left by ${dfmt(new Date(s.parts.due))}</span><button class="btn pri sm" data-a="orest" data-no="${s.no}">Pay the rest</button></div><div class="lb-seg"><i style="transform:scaleX(.3)"></i></div></div>`;
    if (s.parts && s.parts.paidRest) add += `<div class="note gift-line">${I('check')}<span>Lay-by paid in full</span></div>`;
    const acts = [];
    if (['awaiting_payment', 'awaiting_ok'].includes(s.status)) acts.push(`<button class="linkbtn" data-a="ocancel" data-no="${s.no}">${I('x')}Cancel order</button>`);
    if (s.canReturn) acts.push(`<button class="linkbtn" data-a="oret" data-no="${s.no}">${I('refresh')}${s.step >= 3 ? 'Return something' : 'Changed your mind?'}</button>`);
    if (acts.length) add += `<div class="o-acts">${acts.join('')}</div>`;
    const i = h.lastIndexOf('<div class="co-foot">'); return i < 0 ? h + add : h.slice(0, i) + add + h.slice(i);
  };
  const openPay = async (path, fallbackNo, data) => {
    const w = window.open('', '_blank'); // open now so the browser doesn't block it
    try { const r = await API.post(path, data); if (r.url) { if (w) w.location = r.url; else location.href = r.url; pollOrder(fallbackNo); } else { if (w) w.close(); toast('Nothing to pay right now', 'info'); } }
    catch (e) { if (w) w.close(); if (e.code === 'payments_not_ready') { const d = waDigits(); if (d) window.open(`https://wa.me/${d}?text=${encodeURIComponent(`Hello ${SL.brand}, please send me how to pay for order ${fallbackNo}.`)}`, '_blank', 'noopener'); } say(e); }
  };
  Object.assign(H, {
    opay: el => {
      const o = S.orders.find(x => x.no === el.dataset.no), want = el.dataset.via || (o && o.srv ? viaOf(o.srv) : 'card');
      if (o && o.srv && o.srv.pay && o.srv.pay.url && o.srv.pay.via === want) { window.open(o.srv.pay.url, '_blank', 'noopener'); pollOrder(o.no); return; }
      openPay(`/orders/${el.dataset.no}/pay`, el.dataset.no, { method: want }).then(() => loadOrders().then(rerender).catch(() => {}));
    },
    orest: el => { const o = S.orders.find(x => x.no === el.dataset.no); openPay(`/orders/${el.dataset.no}/pay-rest`, el.dataset.no, { method: o && o.srv ? viaOf(o.srv) : 'card' }); },
    ocopy: async el => { const o = S.orders.find(x => x.no === el.dataset.no), u = o && o.srv.pay && o.srv.pay.url; if (!u) return; try { await navigator.clipboard.writeText(u); toast('Payment link copied. Send it to whoever is paying', 'check'); } catch (e) { prompt('Copy this payment link', u); } },
    ocancel: async el => {
      if (!el.dataset.sure) { el.dataset.sure = '1'; el.innerHTML = `${I('x')}Tap again to cancel`; setTimeout(() => { if (el.isConnected) { delete el.dataset.sure; el.innerHTML = `${I('x')}Cancel order`; } }, 4000); return; }
      try { await API.post(`/orders/${el.dataset.no}/cancel`); await loadOrders(); rerender(); toast(`${esc(el.dataset.no)} cancelled`, 'check'); } catch (e) { say(e); }
    },
    lbpay: el => openPay(`/orders/${el.dataset.no}/pay-rest`, el.dataset.no),
    oret: el => {
      const o = S.orders.find(x => x.no === el.dataset.no); if (!o) return;
      $('#sheet').innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><form class="co" data-ret="${o.no}" novalidate><h2>Return something from ${o.no}</h2><p class="meta" style="margin:-4px 0 0">You have 14 days after collecting. Bring it to any pickup point with its tags; we pay the return trip. <a href="iptal-ve-iade-kosullari.html" target="_blank" rel="noopener">Returns policy</a></p>
        <div class="opts">${o.srv.items.map(i => `<label class="opt"><input type="checkbox" name="ri" value="${esc(i.id)}"><span class="oi">${I('bag')}</span><span><b>${esc(i.name)}</b><small>${esc(i.opt || '')} · × ${i.qty}</small></span></label>`).join('')}</div>
        <div class="fld wide"><label for="ret-why">What’s wrong? (optional)</label><textarea id="ret-why" rows="2" maxlength="500" placeholder="Too small, not what I expected, faulty…"></textarea></div>
        <div class="co-foot"><button type="button" class="btn sec" data-a="close">Cancel</button><button type="submit" class="btn pri press">${I('check')}Send request</button></div></form>`;
      showModal('narrow');
    }
  });
  document.addEventListener('submit', async e => {
    const f = e.target.closest && e.target.closest('form[data-ret]'); if (!f) return; e.preventDefault();
    const items = [...f.querySelectorAll('input[name=ri]:checked')].map(x => x.value); if (!items.length) { toast('Pick at least one item', 'info'); return; }
    const b = f.querySelector('[type=submit]'); b.disabled = true;
    try { const r = await API.post(`/orders/${f.dataset.ret}/return`, { items, reason: $('#ret-why').value }); closeAll(true); toast(`Return request ${r.id} sent. We reply within a working day`, 'check'); buzz('success'); }
    catch (x) { b.disabled = false; say(x); }
  });

  /* ---------- watching for payment ---------- */
  let POLL = null, POLLNO = null;
  async function fetchOrder(no) {
    if (signedIn()) { const r = await API.get('/me/orders'); const o = r.orders.find(x => x.no === no); if (o) { S.orders = r.orders.map(mapOrder); save(); } return o; }
    if (S.homeAs && S.homeAs.token) { await refreshBagView(); const o = (S.homeAs.orders || []).find(x => x.no === no); return o && { no, status: o.status }; }
    return null;
  }
  function pollOrder(no) {
    clearInterval(POLL); POLLNO = no; let n = 0;
    const tick = async () => {
      if (document.hidden || POLLNO !== no) return; if (++n > 200) { clearInterval(POLL); return; }
      try { const o = await fetchOrder(no); if (o && !['awaiting_payment'].includes(o.status)) { clearInterval(POLL); POLLNO = null; paidMoment(no, o); } } catch (e) {}
    };
    POLL = setInterval(tick, 5000);
    pollOrder.tick = tick;
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && POLLNO && pollOrder.tick) pollOrder.tick(); });
  function paidMoment(no, o) {
    if (o.status === 'cancelled') return;
    if (S.co && S.co.order && S.co.order.no === no && $('#modal').classList.contains('open')) { S.co.paid = true; renderCO(); }
    else toast(`Payment received for ${no}. Your order is confirmed`, 'check');
    (window.NY_PAID_SHOWN = window.NY_PAID_SHOWN || new Set()).add(no); // the inbox note for this payment needn't pop up again
    confetti(); buzz('success'); if (S.view === 'account') rerender();
  }

  /* ---------- checkout: sign in, then the server prices it, then payment ---------- */
  const _sc17 = startCheckout;
  startCheckout = function () {
    const guestBag = S.homeAs && S.homeAs.token && !S.homeAs.preview;
    if (!signedIn() && !guestBag) { $('#cart').classList.remove('open'); openJoin({ next: 'checkout' }); return; }
    _sc17(); const co = S.co; if (!co) return;
    if (signedIn()) { if (!co.name || co.name === S.me.name) co.name = S.me.realName || ''; if (!co.phone) co.phone = S.me.wa || ''; co.email = S.me.email; }
    co.mm = co.phone; renderCO();
  };
  const _rco17 = renderCO;
  renderCO = function () {
    const co = S.co; if (co) co.mm = co.phone || co.mm;
    _rco17(); if (!S.co || co.dir !== 'tr') return; const box = $('#sheet .co'); if (!box) return;
    if (co.step === 1) {
      const mm = box.querySelector('#co-mm'); if (mm) mm.closest('.fld').remove();
      const st = box.querySelector('.ptr-s'); if (st && CFG.payments) st.innerHTML = `<li><b>Place your order.</b> Nothing is charged yet.</li><li><b>Pay on the secure card page.</b> We take you straight there.</li><li><b>Someone abroad can pay instead.</b> Send them the link from your orders.</li>`;
      if (canMobile(payCur())) {
        if (!co.pm) co.pm = 'mobile';
        const ptr = box.querySelector('.ptr'), opt = (v, ic, t, d) => `<button type="button" class="pm-o${co.pm === v ? ' on' : ''}" role="radio" aria-checked="${co.pm === v}" data-a="copm" data-v="${v}"><span class="pm-ic">${I(ic)}</span><span><b>${t}</b><small>${d}</small></span><span class="pm-dot"></span></button>`;
        const html = `<div class="pm-pick" role="radiogroup" aria-label="How you pay">${opt('mobile', 'phone', 'Mobile money', `${MM}. You pay exactly the kwacha price you see, on PayChangu’s secure page.`)}${CFG.payments ? opt('card', 'card', 'Visa or Mastercard', 'Charged on a secure card page. Your bank does the conversion, so your statement may show a different kwacha amount.') : ''}<p class="pm-n">${I('info')}<span>${co.pm === 'mobile' ? 'Have your phone with you: you approve the payment on it.' : 'Someone abroad can pay for you: send them your order number.'}</span></p></div>`;
        if (ptr) ptr.outerHTML = html; else { const f = box.querySelector('.co-foot'); if (f) f.insertAdjacentHTML('beforebegin', html); }
        if (co.pm === 'mobile') box.querySelectorAll('.note').forEach(n => { if (/Card payments run/.test(n.textContent)) n.remove(); });
      } else co.pm = 'card';
    }
    // review: "Pay with" names the way they actually chose
    if (co.step === 2) box.querySelectorAll('.sumrow').forEach(r => { const c = r.children; if (c.length === 2 && c[0].textContent === 'Pay with' && !/gift/.test(c[1].textContent)) c[1].textContent = co.pm === 'mobile' && canMobile(payCur()) ? `Mobile money · ${MM}` : CFG.payments ? 'Visa or Mastercard' : 'Payment details on WhatsApp'; });
    if (co.step === 2 && co.pm && canMobile(payCur())) {
      const f = box.querySelector('.co-foot'); if (f && !box.querySelector('.pm-sum')) f.insertAdjacentHTML('beforebegin', `<div class="note pm-sum">${I(co.pm === 'mobile' ? 'phone' : 'card')}<span>${co.pm === 'mobile' ? `Paying by mobile money: ${MM}` : 'Paying by Visa or Mastercard'}. <button class="linkbtn" data-a="coback">Change</button></span></div>`);
    }
    if (co.step === 2 && S.homeAs && S.homeAs.preview) { const p = box.querySelector('[data-a="copay"]'); if (p) { p.disabled = true; p.innerHTML = 'Preview only'; } }
    if (co.step === 4 && co.order && co.order.srv) {
      const o = co.order.srv, paid = co.paid || !['awaiting_payment'].includes(o.status);
      const due = dueOf(o), changed = co.priceNote ? `<div class="note">${I('info')}<span>${esc(co.priceNote)}</span></div>` : '';
      $('#sheet').innerHTML = `<button class="x" data-a="close" aria-label="Close">${I('x')}</button><div class="co lv-done"><div class="wait">${paid ? `<svg class="okmark" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="42"/><path d="M26 43l11 11 22-24"/></svg>` : `<span class="pay-ic">${I('lock')}</span>`}
        <h2 style="padding:0">${paid ? (o.status === 'awaiting_ok' ? 'Sent for approval' : 'Paid. Thank you!') : 'Order placed'}</h2><span class="ordno">${o.no}</span>
        <p style="margin:0;max-width:44ch;color:var(--ink-soft)">${paid ? (o.status === 'awaiting_ok' ? `We asked ${esc((o.gift && o.gift.from) || 'the sender')} to OK it. We’ll let you know.` : 'Your order is confirmed. We’ll keep you updated here and on WhatsApp at every step.') : co.pm === 'mobile' ? `Pay ${esc(due)} with ${MM} to confirm it. We hold it for 48 hours.` : CFG.payments ? `Pay ${esc(due)} by card on the secure payment page to confirm it. We hold it for 48 hours.` : `We’ll message you on WhatsApp with how to pay ${esc(due)}. We hold it for 48 hours.`}</p></div>${changed}
        ${paid ? '' : `<div class="lv-acts">${co.payUrl ? `<a class="btn pri full press" href="${esc(co.payUrl)}" target="_blank" rel="noopener" data-a="paywatch" data-no="${o.no}">${I('lock')}Pay ${esc(due)} securely</a>` : (() => { const wa = waDigits(); return wa ? `<a class="btn pri full press" href="https://wa.me/${wa}?text=${encodeURIComponent(`Hello ${SL.brand}, please send me how to pay for order ${o.no} (${due}).`)}" target="_blank" rel="noopener">${I('wa')}${CFG.payments ? 'Get my payment link on WhatsApp' : 'Get payment details on WhatsApp'}</a>` : ''; })()}${co.pm === 'mobile' ? '' : payMarks()}</div>
        ${co.pm === 'mobile' ? `<ol class="ptr-s"><li>On PayChangu’s page choose Airtel Money or TNM Mpamba and enter your number.</li><li>Approve the payment on your phone with your PIN.</li><li>This page updates by itself when the payment goes through.</li></ol>` : CFG.payments ? `<ol class="ptr-s"><li>Pay with Visa or Mastercard. Your bank may ask you to confirm (3D Secure).</li><li>This page updates by itself when the payment goes through.</li><li>Someone else paying? Copy the link from your orders and send it to them.</li></ol>` : `<ol class="ptr-s"><li>We message you how to pay, with your order number.</li><li>Pay within 48 hours. Someone else can pay for you.</li><li>We confirm it on WhatsApp and here as soon as it’s paid.</li></ol>`}`}
        <div class="co-foot" style="justify-content:center"><button class="btn sec" data-a="close">Keep shopping</button><button class="btn sec" data-a="track">${I('truck')}See my order</button></div></div>`;
    }
  };
  H.copm = el => { const co = S.co; if (!co) return; co.pm = el.dataset.v; renderCO(); };
  H.paywatch = el => { window.open(el.getAttribute('href'), '_blank', 'noopener'); pollOrder(el.dataset.no); };
  H.copay = (f => async el => {
    const co = S.co; if (!co || co.step !== 2 || co.dir !== 'tr') return f(el);
    if (!co.agree) return f(el);
    if (S.homeAs && S.homeAs.preview) { toast(`This is a preview. ${esc(first(S.homeAs && hbView() ? hbView().name : ''))} orders from their own link`, 'eye'); return; }
    if (co.busy) return; co.busy = true; const btn = $('#sheet [data-a="copay"]'); if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin sm"></span>Placing your order…'; }
    coDocSave();
    const pc = payCur(), t = cartTotals('tr', pc, coOpts(co));
    if (!co.key) co.key = 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    const payload = { key: co.key, agree: true, region: S.region, cur: pc, del: co.del, pickup: co.pickup, area: co.area, city: co.city, name: co.name, phone: co.phone, collector: co.collector || '', parts: !!co.parts, pay: co.pm || undefined, fxv: (window.NY_FX || {}).v, bag: S.homeAs && !S.homeAs.preview ? S.homeAs.token : undefined, lines: S.cart.tr.map(l => ({ id: l.id, qty: l.qty, size: l.size || null, ci: l.ci || 0 })) };
    try {
      const r = await API.post('/orders', payload), o = mapOrder(r.order);
      if (Math.abs(r.order.total - (t.total + (t.gift || 0))) > CUR[pc].step / 2 + 1e-9) co.priceNote = `Your total is ${r.order.totalText}. Prices are checked when you order.`;
      o.terms = { at: co.agreedAt || Date.now(), v: SL.updated || '' };
      if (signedIn()) { if (!S.me.realName && co.name) { S.me.realName = co.name; S.me.name = co.name; } if (!S.me.wa && co.phone) S.me.wa = co.phone; }
      S.orders.unshift(o); S.cart.tr = []; save(); co.order = o; co.payUrl = r.payUrl; co.step = 4; co.busy = false;
      renderCO(); renderHeader(); confetti(); buzz('success');
      if (r.order.status === 'awaiting_payment') pollOrder(o.no);
      if (S.homeAs && S.homeAs.token) refreshBagView();
    } catch (x) {
      co.busy = false; if (btn) { btn.disabled = false; btn.innerHTML = `${I('check')}Place order`; }
      // the team changed a rate while this page was open: show the new prices before anything is charged
      if (x && x.code === 'prices_changed') { await fxRefresh(); co.priceNote = null; renderCO(); renderHeader(); toast('Prices were just updated. Check your total, then place your order', 'refresh'); return; }
      say(x);
    }
  })(H.copay);

  /* ---------- find-it requests go to the team ---------- */
  const _sr17 = submitRequest;
  submitRequest = async function () {
    const me = S.me, before = S.requests[0]; _sr17(); const q = S.requests[0];
    if (me && me.srv) { S.me = me; save(); }
    if (!q || q === before || !S.rq || S.rq.done !== q) return;
    try {
      const r = await API.post('/requests', { kind: q.kind, desc: q.desc, link: q.link, photo: q.photo, size: q.size, color: q.color, qty: q.qty, budget: q.budget, by: q.by, biz: q.biz, name: q.who, phone: q.wa, region: S.region, hub: S.hub });
      q.no = r.id; q.srv = true; save();
    } catch (e) { q.failed = true; save(); say(e); }
    if (S.rq && S.rq.done === q) renderRequest();
  };
  async function loadRequests() {
    if (!signedIn()) return;
    try {
      const r = await API.get('/me/requests'); let ready = null;
      for (const x of r.requests) {
        let q = S.requests.find(y => y.no === x.id);
        if (!q) { q = { no: x.id, kind: x.kind, desc: x.descr || 'Your request', link: x.link || '', size: x.size || '', color: x.color || '', qty: x.qty || 1, at: x.created, status: 'new' }; S.requests.push(q); }
        if (x.status === 'quoted' && !q.seenQuote) { ready = q; q.seenQuote = 1; }
        Object.assign(q, { srv: true, status: x.status, srvQuote: x.quote || '' });
      }
      S.requests.sort((a, b) => b.at - a.at); save();
      if (ready) toast(`Your quote for “${esc(shortTitle(ready.desc))}” is ready`, 'sparkle', { label: 'See it', a: 'rqsee' });
    } catch (e) {}
  }
  Object.assign(H, {
    rqsee: () => { nav('account'); setTimeout(() => { const e = $('#requests'); if (e) e.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); }, 350); },
    rqyes: async el => { el.disabled = true; try { await API.post(`/me/requests/${el.dataset.no}`, { answer: 'accept' }); await loadRequests(); rerender(); confetti(); buzz('success'); toast(CFG.payments || CFG.mobile ? 'Accepted. We’ll send your secure payment link on WhatsApp and by email' : 'Accepted. We’ll send you how to pay on WhatsApp and by email', 'check'); } catch (e) { el.disabled = false; say(e); } },
    rqno: async el => { try { await API.post(`/me/requests/${el.dataset.no}`, { answer: 'decline' }); await loadRequests(); rerender(); toast('No problem. Send a new request any time', 'info'); } catch (e) { say(e); } }
  });
  const _rr17 = renderRequest;
  renderRequest = function () { _rr17(); const r = S.rq; if (!r || !r.done || r.done.failed) return; const p = $('#sheet .rq-done p.meta'); if (p) p.innerHTML = p.innerHTML.replace(' and to your account', signedIn() ? ' and by email' : ''); };

  /* ---------- Send a bag home, for real ---------- */
  hbRoll = function () {};
  hbNext = function (b) { return b.nextDue ? new Date(b.nextDue) : new Date((b.created || Date.now()) + 30 * 864e5); };
  hbLink = function (b) { return site() + '#bag-' + b.token; };
  const _hbValid17 = hbValid;
  hbValid = function () { const f = S.hbf; if (f && f.step === 3 && !f.edit) { f.err = {}; return true; } return _hbValid17(); };
  const _hbCard17 = hbCard;
  hbCard = function (b) {
    const keep = S.orders; S.orders = keep.concat(b.waits || []);
    let h; try { h = _hbCard17(b); } finally { S.orders = keep; }
    h = h.replace(' · tops up ', ' · next top-up link ');
    if (b.status === 'awaiting_payment') h = h.replace(/<a class="btn sec sm" href="https:\/\/wa\.me[^"]*"[^>]*>[\s\S]*?<\/a>/, '').replace(/<button class="btn sec sm" data-a="hbas"[\s\S]*?<\/button>/, '');
    if (b.status === 'awaiting_payment') h = h.replace('<div class="hb-bal">', `<div class="hb-due">${I('lock')}<span><b>Waiting for your payment</b><small>${esc(first(b.to.name))}’s bag goes live as soon as it’s paid.</small></span>${b.pay ? `<a class="btn pri sm press" href="${esc(b.pay.url)}" target="_blank" rel="noopener" data-a="bagwatch">Pay ${fmt(b.amt, b.cur)}</a>` : `<button class="btn pri sm" data-a="hbtop" data-id="${b.id}" data-v="${b.amt}">Pay ${fmt(b.amt, b.cur)}</button>`}</div><div class="hb-bal">`);
    return h;
  };
  const _hbNew17 = hbNew;
  hbNew = function (edit) {
    if (!signedIn()) { openJoin({ next: 'hbnew' }); return; }
    _hbNew17(edit); const f = S.hbf; if (!f) return; f.roll = true;
    if (!edit) { f.name = ''; f.wa = ''; f.from = first(S.me.realName || ''); f.card = f.exp = f.cvc = ''; hbRender(); }
  };
  H.hbnew = () => hbNew();
  const _hbRender17 = hbRender;
  hbRender = function (step, back) {
    _hbRender17(step, back); const f = S.hbf, sh = $('#sheet'); if (!f || !sh) return;
    sh.querySelectorAll('[data-a="hbroll"]').forEach(x => { const t = x.closest('.toggle'); if (t) t.remove(); });
    if (f.step === 0) { const n = sh.querySelector('.hb-body > .note'); if (n && /Sample details/.test(n.textContent)) n.remove(); const w = sh.querySelector('#hb-wa'); if (w) w.placeholder = S.region === 'ZW' ? '+263 7…' : '+265 9…'; const n2 = sh.querySelector('#hb-name'); if (n2) n2.placeholder = 'Their full name'; }
    if (f.step === 2) sh.querySelectorAll('.hb-body p.meta').forEach(x => { x.textContent = x.textContent.replace('on WhatsApp', 'by email'); });
    if (f.step === 3) sh.querySelectorAll('.testnote').forEach(x => x.remove());
    if (f.step === 4) { const p = sh.querySelector('.wait p'); if (p) { p.dataset.lv = 1; p.textContent = CFG.payments ? 'Making your secure payment link.' : 'Setting up your bag.'; } }
    if (f.step === 3 && !f.edit) {
      const fl = sh.querySelector('.hb-body .fields'); if (fl) fl.outerHTML = `<div class="ptr"><div class="ptr-h"><span class="ptr-ic">${I('card')}</span><span><b>${CFG.payments ? 'Pay on a secure card page' : 'We send you how to pay'}</b><small>${CFG.payments ? 'Visa or Mastercard, with 3D Secure. We never see your card.' : 'Nothing is charged now. We email you how to pay once the bag is set up.'}</small></span></div>${payMarks()}</div>`;
      const b = sh.querySelector('[data-a="hbnext"]'); if (b) b.innerHTML = `${I('lock')}Continue to pay ${fmt(f.amt, f.cur)}`;
    }
    if (f.step === 1) { const n = sh.querySelector('.hb-could'); if (n && f.freq === 'month') n.insertAdjacentHTML('beforebegin', `<p class="meta" style="margin:0">Each month we email you a secure link to top it up. Anything unspent stays in the bag.</p>`); }
    if (f.step === 5 && f.awaitPay) {
      sh.innerHTML = `<button class="x" data-a="hbclose" aria-label="Close">${I('x')}</button><div class="co hb-done"><span class="pay-ic">${I('gift')}</span><h2>One step left: pay ${fmt(f.amt, f.cur)}</h2><p class="hb-done-p">${f.payUrl ? 'Pay on the secure payment page.' : 'We’ll email you how to pay.'} As soon as it goes through, ${esc(first(f.name))}’s bag goes live and you can send them the link.</p>
        <div class="hb-done-a">${f.payUrl ? `<a class="btn pri press" href="${esc(f.payUrl)}" target="_blank" rel="noopener" data-a="bagwatch">${I('lock')}Pay ${fmt(f.amt, f.cur)} securely</a>` : `<span class="meta">We’ll email you how to pay, and the bag goes live as soon as it’s paid.</span>`}</div>${payMarks()}<button class="linkbtn" data-a="hbclose">Do it later</button></div>`;
    }
  };
  hbCommit = async function () {
    const f = S.hbf;
    if (f.edit) {
      try { await API.patch('/bags/' + f.edit, { to: { name: f.name, rel: f.rel, wa: f.wa, pickup: f.pickup }, cats: f.cats, askAmt: f.ask, note: f.note, freq: f.freq }); S.hbf = null; closeAll(true); await loadBags(); rerender(); toast(`Saved ${esc(first(f.name))}’s bag`, 'check'); }
      catch (e) { say(e); } return;
    }
    f.step = 4; hbRender();
    try {
      const r = await API.post('/bags', { region: S.region, from: f.from, cur: f.cur, amt: f.amt, freq: f.freq, cats: f.cats, askAmt: f.ask, note: f.note, to: { name: f.name, rel: f.rel, wa: f.wa, pickup: f.pickup } });
      f.bag = r.bag.id; f.payUrl = r.payUrl; f.awaitPay = true; f.step = 5; await loadBags(); hbRender(); bagWatch(r.bag.id);
    } catch (e) { f.step = 3; hbRender(); say(e); }
  };
  let BW = null;
  function bagWatch(id) {
    clearInterval(BW); let n = 0;
    BW = setInterval(async () => {
      if (document.hidden) return; if (++n > 200) return clearInterval(BW);
      await loadBags(); const b = S.homebags.find(x => x.id === id);
      if (b && b.status === 'active') {
        clearInterval(BW);
        const f = S.hbf;
        if (f && f.bag === id && $('#modal').classList.contains('open')) { f.awaitPay = false; f.step = 5; _hbRender17(true); }
        else { toast(`${esc(first(b.to.name))}’s bag is live`, 'gift'); confetti(); }
        if (S.view === 'sendhome') rerender();
      }
    }, 5000);
  }
  H.bagwatch = el => { window.open(el.getAttribute('href'), '_blank', 'noopener'); const f = S.hbf; const id = f && f.bag; const card = el.closest('.hb'); bagWatch(id || (card && card.dataset.hb)); };
  Object.assign(H, {
    hbtop: async el => { const b = hbGet(el); if (!b) return; const w = window.open('', '_blank'); try { const r = await API.post(`/bags/${b.id}/topup`, { amt: +el.dataset.v }); if (w) w.location = r.url; else location.href = r.url; bagWatch(b.id); toast(`Top-up link for ${fmt(+el.dataset.v, b.cur)} opened`, 'gift'); } catch (e) { if (w) w.close(); say(e); } },
    hbpause: async el => { const b = hbGet(el); if (!b) return; try { await API.patch('/bags/' + b.id, { paused: !b.paused }); await loadBags(); rerender(); toast(!b.paused ? `Monthly reminders paused. ${esc(first(b.to.name))} can still spend what’s left` : 'Monthly reminders back on', 'check'); } catch (e) { say(e); } },
    hbdel: async el => { const b = hbGet(el); if (!b) return; if (!el.dataset.sure) { el.dataset.sure = '1'; toast(`Tap the bin again to stop ${esc(first(b.to.name))}’s bag`, 'info'); setTimeout(() => { delete el.dataset.sure; }, 4000); return; } try { await API.patch('/bags/' + b.id, { stop: true }); await loadBags(); rerender(); toast('Stopped. Message us if you want the rest back', 'check'); } catch (e) { say(e); } },
    hbyes: async el => { const b = S.homebags.find(x => (x.waits || []).some(w => w.no === el.dataset.no)); if (!b) return; try { await API.post(`/bags/${b.id}/orders/${el.dataset.no}/approve`); await loadBags(); rerender(); confetti(); toast(`Done. ${esc(first(b.to.name))}’s bag is booked`, 'check'); } catch (e) { say(e); } },
    hbno: async el => { const b = S.homebags.find(x => (x.waits || []).some(w => w.no === el.dataset.no)); if (!b) return; try { await API.post(`/bags/${b.id}/orders/${el.dataset.no}/decline`); await loadBags(); rerender(); toast(`OK. ${esc(first(b.to.name))} gets a kind note and the money stays in the bag`, 'info'); } catch (e) { say(e); } }
  });
  // a recipient opens #bag-<token>
  hbOpen = function (code) {
    const tok = String(code || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64); if (tok.length < 16) return false;
    const mine = S.homebags.find(b => b.token === tok);
    if (mine) { S.homeAs = { id: mine.id, preview: true }; S.dir = 'tr'; save(); MM.giftDue = true; return true; }
    S.homeAs = { id: 'tok', token: tok, f: '', n: '', u: 0, c: [], a: 0, m: '', p: '' }; S.dir = 'tr'; save();
    refreshBagView().then(() => { if (S.homeAs && S.homeAs.f) { hbSave(); MM.giftDue = true; rerender(); setTimeout(() => { if (S.homeAs && !MM.open) mmGift(); }, 900); } });
    return true;
  };
  const _hbPanel17 = hbPanel;
  hbPanel = function () {
    let h = _hbPanel17(); const a = S.homeAs;
    if (a && a.token && !a.preview && (a.orders || []).length) h = h.replace('<button class="linkbtn" data-a="hbforget">', `<div class="hbp-l">${a.orders.slice(0, 5).map(o => `<div class="hbp-r"><span class="hb-ring sm" style="--p:${o.status === 'collected' ? 1 : .5}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle class="fg" cx="24" cy="24" r="21" pathLength="100"/></svg><span>${I('bag')}</span></span><span><b>${esc(o.no)} · ${esc(o.totalText)}</b><small>${esc(o.label || o.status)}</small></span></div>`).join('')}</div><button class="linkbtn" data-a="hbforget">`);
    return h;
  };

  // what the member features (v18) need from here
  window.NYM = { API, cfg: () => CFG, signedIn: () => signedIn(), resume: next => { if (next === 'checkout') startCheckout(); if (next === 'hbnew') hbNew(); }, signOut: () => H.signout && H.signout(), loadOrders: () => loadOrders() };
  boot();
}


/* ===================== v17: which stores are open. For now Shop Turkey only, for Malawi and Zimbabwe; South Africa and India show as coming soon ===================== */
if (LIVE) {
  const OPEN = Array.isArray(window.NY_HUBS) && window.NY_HUBS.length ? window.NY_HUBS : ['TR'];
  const isOpen = k => OPEN.includes(k);
  const _hubLive17 = hubLive;
  hubLive = function (k) { return isOpen(k) && _hubLive17(k); };
  const _regOK17 = regOK;
  regOK = function (p) { if (p && p.dir === 'tr' && !isOpen(hubOf(p))) return false; return _regOK17(p); };
  const fixHub = () => { if (!hubLive(S.hub)) S.hub = HKEYS()[0] || 'TR'; };
  fixHub();
  { const n = S.cart.tr.length; S.cart.tr = S.cart.tr.filter(l => regOK(byId(l.id))); if (S.cart.tr.length !== n) save(); }
  const _applyRegion17 = applyRegion; applyRegion = function () { _applyRegion17(); fixHub(); };
  zwSoon = function (k) {
    ZWN = k; const on = S.notify.includes('zw-' + k);
    toast(`Shop ${HUBS[k].name} is coming soon. For now we deliver from ${OPEN.map(k => HUBS[k].name).join(' and ')}`, 'clock', on ? undefined : { label: 'Tell me', a: 'zwnotify' }); buzz('light');
  };
  H.zwnotify = () => { const k = 'zw-' + ZWN; if (!S.notify.includes(k)) { S.notify.push(k); save(); } toast(`We’ll tell you when Shop ${HUBS[ZWN].name} opens`, 'bell'); };
  const _setHub17 = setHub; setHub = function (v, keepQ, el) { if (HUBS[v] && !hubLive(v)) { zwSoon(v); return; } return _setHub17(v, keepQ, el); };
  const _preloadHubs17 = preloadHubs; preloadHubs = function () { if (Object.keys(HUBS).some(k => !hubLive(k))) return; return _preloadHubs17(); };
  const _hubBar17 = hubBar;
  hubBar = function () {
    _hubBar17(); const hb = $('#hubbar'); if (!hb || hb.hidden) return;
    $$('.hubs button', hb).forEach(b => { const lock = !hubLive(b.dataset.v), sm = b.querySelector('small'); b.classList.toggle('zlock', lock); b.setAttribute('aria-disabled', lock); if (sm && lock) sm.textContent = 'Coming soon'; });
  };
  const _regionPop17 = regionPop;
  regionPop = function () {
    _regionPop17(); const el = $('#regpop'); if (!el) return;
    el.querySelectorAll('.reg [data-a=setregion] small').forEach(s => { s.textContent = s.textContent.replace('every store', 'Shop Turkey for now').replace('more stores coming soon', 'Shop Turkey for now'); });
    el.querySelectorAll('.reg [data-a=sethub]').forEach(b => { if (hubLive(b.dataset.v)) return; const sm = b.querySelector('small'); if (sm) sm.textContent = 'Coming soon'; b.classList.add('zlock'); });
  };
  const _pmExtras17 = pmExtras;
  pmExtras = function (p) {
    if (p && p.dir === 'tr' && !isOpen(hubOf(p))) return `<div class="nbnote late">${I('info')}<span>Shop ${HUBS[hubOf(p)].name} is coming soon. For now we deliver from ${OPEN.map(k => HUBS[k].name).join(' and ')}.</span></div>`;
    return _pmExtras17(p);
  };
}


/* ===================== v17: find-it requests on the live site. Only the team quotes; customers are told when it's ready ===================== */
if (LIVE) {
  Object.assign(RQ_ST, { looking: ['Looking for it', 's1'], not_found: ['Couldn’t find it', 's0'], done: ['Done', 's5'] });
  const waNum = r => r.wa ? `<b>${esc(r.wa)}</b>` : 'your number';
  rqCard = function (r) {
    const st = RQ_ST[r.status] || RQ_ST.new, mail = !!(window.NY_API && S.me && S.me.srv && r.srv);
    let body = '', acts = '';
    if (r.status === 'new' || r.status === 'looking') body = `<p>We’re looking for it. When your quote is ready we’ll message you on WhatsApp${mail ? ' and by email' : ''}, usually within a day.</p>`;
    else if (r.status === 'quoted') {
      body = `<div class="rq-team"><small>${I('sparkle')}Our quote</small><p>${esc(r.srvQuote || 'Your quote is ready. Check WhatsApp for the details.')}</p></div>`;
      const wa = waDigits(), txt = encodeURIComponent(`Hello ${SL.brand || 'Nyasa202'}, I accept the quote for my request ${r.no}.`);
      acts = r.srv && S.me && S.me.srv ? `<button class="btn pri sm press" data-a="rqyes" data-no="${esc(r.no)}">${I('check')}Accept quote</button><button class="btn sec sm" data-a="rqno" data-no="${esc(r.no)}">Not for me</button>`
        : wa ? `<a class="btn pri sm press" href="https://wa.me/${wa}?text=${txt}" target="_blank" rel="noopener">${I('wa')}Accept on WhatsApp</a>` : '';
    }
    else if (r.status === 'accepted') body = `<p>You accepted this quote. We’ll send your secure payment link on WhatsApp${mail ? ' and by email' : ''}.</p>`;
    else if (r.status === 'declined') body = `<p>You declined this quote. Send a new request any time.</p>`;
    else if (r.status === 'done') body = `<p>All done. Thank you for shopping with us.</p>`;
    else body = `<p>We couldn’t find this one at a fair price. We’ll suggest close alternatives on WhatsApp.</p>`;
    const spec = [r.kind === 'bulk' ? 'Bulk' : '', r.size && 'Size ' + r.size, r.color, r.qty > 1 && r.qty + ' units'].filter(Boolean).map(esc).join(' · ');
    return `<div class="rq-card fade-in${r.status === 'quoted' ? ' rq-ready' : ''}"><span class="rq-th">${r.photo ? `<img src="${esc(r.photo)}" alt="">` : rqArt()}</span><div class="rq-main"><div class="rq-top"><b>${esc(shortTitle(r.desc || 'Your request'))}</b><span class="st ${st[1]}">${st[0]}</span></div><div class="dirt">${esc(r.no)} · ${ago(r.at)}${spec ? ' · ' + spec : ''}</div>${body}${acts ? `<div class="rq-acts">${acts}</div>` : ''}</div></div>`;
  };
  // the prototype's "simulate our quote" and do-it-yourself quotes don't exist here
  H.rqsim = () => {};
  const _rqaccept = H.rqaccept; H.rqaccept = el => { const r = findRq(el.dataset.no); if (r && r.quote && !r.srv) return _rqaccept(el); };
}


/* ===================== v17: delivery is just a city. When it lands, the team contacts the customer to collect or to arrange paid delivery ===================== */
if (LIVE) {
  const CITY_NOTE = '';
  REG.MW.pickups = [['ll', 'Lilongwe', CITY_NOTE], ['bt', 'Blantyre', CITY_NOTE], ['mz', 'Mzuzu', CITY_NOTE], ['zo', 'Zomba', CITY_NOTE]];
  REG.ZW.pickups = [['hre', 'Harare', CITY_NOTE], ['byo', 'Bulawayo', CITY_NOTE]];
  REG.MW.door = REG.ZW.door = 'your city: we arrange it when your order lands, for a small fee';
  pickTowns = function (r) { const n = r.pickups.map(x => x[1]); return n.length > 1 ? n.slice(0, -1).join(', ') + ' or ' + n[n.length - 1] : n[0]; };
  const cityOK = k => REG[S.region].pickups.some(p => p[0] === k);
  if (S.pref15 && S.pref15.pickup && !cityOK(S.pref15.pickup)) { S.pref15.pickup = ''; save(); }
  const _sc17d = startCheckout;
  startCheckout = function () {
    _sc17d(); const co = S.co; if (!co || co.dir !== 'tr') return;
    co.del = 'pickup'; if (!cityOK(co.pickup)) co.pickup = (S.pref15 && cityOK(S.pref15.pickup) && S.pref15.pickup) || REG[S.region].pickups[0][0];
    renderCO();
  };
  const _rco17d = renderCO;
  renderCO = function () {
    const co = S.co; if (co && co.dir === 'tr') { co.del = 'pickup'; if (!cityOK(co.pickup)) co.pickup = REG[S.region].pickups[0][0]; }
    _rco17d(); if (!co || co.dir !== 'tr' || co.step !== 0) return;
    const box = $('#sheet .co'); if (!box) return;
    const door = box.querySelector('input[value="door"]'); if (door) door.closest('label').remove();
    const h = box.querySelector('h2'); if (h) h.textContent = 'Which city?';
    box.querySelectorAll('.opts .opt .r').forEach(x => { if (x.textContent.trim() === 'Free') x.textContent = 'Free pickup'; });
    box.querySelectorAll('.opts .opt small').forEach(x => { if (!x.textContent.trim()) x.remove(); });
    const nm = box.querySelector('label[for="co-name"]'); if (nm) nm.textContent = 'Your name';
    const ph = box.querySelector('label[for="co-phone"]'); if (ph) ph.textContent = 'Phone (WhatsApp if you have it)';
    const opts = box.querySelector('.opts'), city = (REG[S.region].pickups.find(p => p[0] === co.pickup) || [])[1] || 'your city';
    if (opts && !box.querySelector('.city-how')) opts.insertAdjacentHTML('afterend', `<div class="city-how">${I('phone')}<span><b>We bring it to ${esc(city)}.</b> When it lands we contact you to collect it, or to deliver it to your door for a small fee you pay then.</span></div>`);
  };
}

/* ===================== v18: team-set exchange rates ===================== */
// /boot.js gives window.NY_FX, e.g. {v:"m2x9", MWK:5200}. Kwacha prices (and the other listed currencies) follow the
// team's rate; dollar prices and card charges don't change. The rate itself is never shown to shoppers.
// The live shop prices from the same numbers as the server's catalog, never from settings left in this browser.
function fxBase() { if (typeof DEF === 'undefined') return; Object.keys(DEF).forEach(k => { S.set[k] = DEF[k]; }); syncRates(); }
function fxApply(F) {
  if (!F || typeof F !== 'object') return; window.NY_FX = F;
  ['MWK', 'GBP', 'EUR', 'ZAR'].forEach(k => { const c = CUR[k]; if (!c) return; if (!c._base) c._base = c.rate; c.rate = +F[k] > 0 ? (() => +F[k]) : c._base; });
  // TRY = lira the team gets for $1. Turkey items cost lira, so they re-price from it (Malawi and Zimbabwe alike),
  // and card payments in lira use it too. India, South Africa and kwacha stay on their own rates.
  const s = S.set, T = +F.TRY;
  if (T > 0) { s.tryUsd = 1 / T; s.usdTry = T; s.zwUsdTry = T; }
  else { s.tryUsd = DEF.tryUsd; s.usdTry = 1 / DEF.tryUsd; s.zwUsdTry = DEF.zwUsdTry; }
}
async function fxRefresh() { try { const r = await fetch('/api/fx', { cache: 'no-store', credentials: 'same-origin' }); if (r.ok) fxApply(await r.json()); } catch (e) {} }
if (typeof LIVE !== 'undefined' && LIVE) { fxBase(); fxApply(window.NY_FX || {}); }

/* ===================== v18: smart inventory ===================== */
// 1) Items the team hides (Team Hub → Products) leave the shop at once: /boot.js lists them in NY_HIDDEN.
// 2) Anonymous counts for the team: items seen in a list, opened, saved, tried on, bagged, and what was searched.
//    No names, account ids or cookies; nothing is sent when the browser asks not to be tracked, or when the shopper
//    turned personalisation off.
const NY_HID = new Set(Array.isArray(window.NY_HIDDEN) ? window.NY_HIDDEN : []);
function invHide() { if (!NY_HID.size) return; P.forEach(p => { if (NY_HID.has(p.id)) p.oos = true; }); }
if (typeof LIVE !== 'undefined' && LIVE && NY_HID.size) {
  const _applyFlagsInv = applyFlags; applyFlags = function () { _applyFlagsInv(); invHide(); };
  invHide();
  // a hidden item still in someone's bag or saved list is quietly dropped, so checkout never trips on it
  const n = S.cart.tr.length; S.cart.tr = S.cart.tr.filter(l => !NY_HID.has(l.id)); if (S.cart.tr.length !== n) save();
}
const NYT = { p: {}, s: [], seen: new Set(), t: null, io: null };
const nytOn = () => typeof LIVE !== 'undefined' && LIVE && window.NY_API && S.p13nOn !== false && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1';
function nytAdd(id, k) { if (!id || !nytOn()) return; const r = NYT.p[id] || (NYT.p[id] = [0, 0, 0, 0, 0]); r[k]++; if (!NYT.t) NYT.t = setTimeout(nytFlush, 20000); }
function nytFlush() {
  clearTimeout(NYT.t); NYT.t = null;
  if (!Object.keys(NYT.p).length && !NYT.s.length) return;
  const body = JSON.stringify({ p: NYT.p, s: NYT.s, reg: S.region || '' }); NYT.p = {}; NYT.s = [];
  try { if (navigator.sendBeacon && navigator.sendBeacon('/api/t', new Blob([body], { type: 'text/plain' }))) return; } catch (e) {}
  try { fetch('/api/t', { method: 'POST', body, headers: { 'content-type': 'text/plain' }, keepalive: true, credentials: 'same-origin' }).catch(() => {}); } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') nytFlush(); });
addEventListener('pagehide', nytFlush);
const _trackInv = track;
track = function (type, x) {
  _trackInv(type, x);
  if (!x) return;
  const k = { view: 1, add: 2, save: 3, try: 4 }[type];
  if (k && x.id && !x.custom) nytAdd(x.id, k);
  if (type === 'search' && typeof x === 'string' && nytOn()) {
    const zero = !P.some(p => !p.oos && !p.custom && matches(p, x));
    NYT.s.push([x.slice(0, 60), zero ? 1 : 0]); if (NYT.s.length > 8) NYT.s.shift(); if (!NYT.t) NYT.t = setTimeout(nytFlush, 20000);
  }
};
// "seen in a list": a card at least half on screen, counted once per item per visit
if ('IntersectionObserver' in window) {
  NYT.io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const id = e.target.dataset.id; NYT.io.unobserve(e.target);
    if (id && !NYT.seen.has(id)) { NYT.seen.add(id); nytAdd(id, 0); }
  }), { threshold: 0.5 });
  const scan = () => { if (nytOn()) document.querySelectorAll('article.card[data-id]:not([data-nyt])').forEach(el => { el.dataset.nyt = 1; if (!NYT.seen.has(el.dataset.id)) NYT.io.observe(el); }); };
  setInterval(() => (window.requestIdleCallback || setTimeout)(scan), 1500);
}

/* ===================== v18: members. A first-visit tour, the sign-in moment, perks for members, updates they opt into ===================== */
(function () {
  if (typeof LIVE === 'undefined' || !LIVE) return;
  const isM = () => !!(window.NYM && window.NYM.signedIn());
  const safeImg = u => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(String(u || '')) ? String(u) : '';
  const INT = [['women', 'Women'], ['men', 'Men'], ['kids', 'Kids'], ['shoes', 'Shoes'], ['home', 'Home'], ['beauty', 'Beauty'], ['bags', 'Bags'], ['deals', 'Deals'], ['events', 'Holidays and events']];
  let PREFS = null, INBOX = { items: [], unread: 0 }, lastWish = null, wishT = null;
  const busy = () => document.body.classList.contains('introing') || ($('#scrim') && $('#scrim').classList.contains('on')) || ($('#popwrap') && $('#popwrap').innerHTML.trim()) || $('#nyw') || $('#tour');
  const pfirst = n => String(n || '').trim().split(/\s+/)[0] || '';

  /* ---------- prefs: saved items on every device, photo, interests, updates ---------- */
  async function loadPrefs() {
    if (!isM()) return;
    try {
      PREFS = (await NYM.API.get('/me/prefs')).prefs;
      const merged = [...new Set([...(S.wish || []), ...(PREFS.saved || [])])].filter(id => typeof byId !== 'function' || byId(id));
      if (merged.length !== (S.wish || []).length) { S.wish = merged; save(); }
      lastWish = JSON.stringify(PREFS.saved || []);
      if (JSON.stringify(merged) !== lastWish) pushWish();
      renderHeader(); if (S.view === 'account') rerender();
    } catch (e) {}
  }
  // order updates reach the shopper here too: a note the first time each new update is seen, on this visit or while the shop is open
  const SEEN_K = 'ny202:upd-seen';
  function newsToast() {
    let seen = 0; try { seen = +localStorage.getItem(SEEN_K) || 0; } catch (e) {}
    const shown = window.NY_PAID_SHOWN || new Set(), fresh = INBOX.items.filter(i => i.unread && i.kind === 'order' && i.at > seen && !(shown.has(i.ref) && /payment received$/.test(i.title)));
    if (!fresh.length) return;
    try { localStorage.setItem(SEEN_K, String(Math.max(...fresh.map(i => i.at)))); } catch (e) {}
    const t = fresh[0], more = fresh.length > 1 ? ` (+${fresh.length - 1} more)` : '';
    toast(`<b>${esc(t.title)}</b>${more}`, 'bell', { a: 'm-orderupd', label: 'See it' });
  }
  async function loadInbox(quiet) {
    if (!isM()) return;
    try {
      const was = INBOX.items.length ? INBOX.items[0].id : null; INBOX = await NYM.API.get('/me/inbox');
      const moved = INBOX.items.length && INBOX.items[0].id !== was;
      if (!quiet || moved) { renderHeader(); if (moved && NYM.loadOrders) await NYM.loadOrders(); if (S.view === 'account') rerender(); }
      newsToast();
    } catch (e) {}
  }
  // while the shop is open and visible, check for order updates every couple of minutes
  setInterval(() => { if (document.visibilityState === 'visible' && isM()) loadInbox(true); }, 120000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && isM()) loadInbox(true); });
  function pushWish() { clearTimeout(wishT); wishT = setTimeout(() => { if (!isM()) return; const j = JSON.stringify(S.wish || []); if (j === lastWish) return; lastWish = j; NYM.API.post('/me/prefs', { saved: S.wish }).catch(() => { lastWish = null; }); }, 900); }
  const _save18 = save; save = function () { _save18.apply(this, arguments); if (isM() && PREFS) pushWish(); };
  async function setPrefs(p, msg) { try { PREFS = (await NYM.API.post('/me/prefs', p)).prefs; if (msg) toast(msg, 'check'); return PREFS; } catch (e) { toast(e.code === 'phone_needed' ? 'Add your WhatsApp number first' : e.code === 'bad_photo' ? 'Use a JPG, PNG or WebP photo' : 'That didn’t save. Try again', 'info'); return null; } }
  document.addEventListener('ny:me', () => { loadPrefs().then(maybeTour); loadInbox(); });
  document.addEventListener('ny:out', () => { PREFS = null; INBOX = { items: [], unread: 0 }; lastWish = null; });
  setInterval(() => { if (!document.hidden && isM()) loadInbox(); }, 120000);

  /* ---------- header: their photo on the account button, a dot for news ---------- */
  const _rh18 = renderHeader;
  renderHeader = function () {
    _rh18.apply(this, arguments);
    // footer: the card logos sit under "Ways to pay", and kwacha mobile money is listed when it's on
    const fp = $('#fpay');
    if (fp) {
      const cfg = window.NYM && NYM.cfg ? NYM.cfg() : {};
      if (cfg.mobile && S.dir === 'tr' && S.region === 'MW' && !fp.querySelector('.mm-li')) fp.insertAdjacentHTML('afterbegin', '<li class="mm-li">Airtel Money and TNM Mpamba, in kwacha</li>');
      if (typeof payMarks === 'function' && !(fp.nextElementSibling && fp.nextElementSibling.classList.contains('fpay-marks'))) fp.insertAdjacentHTML('afterend', `<div class="fpay-marks">${payMarks()}</div>`);
    }
    if (!isM()) return;
    const img = PREFS && safeImg(PREFS.photo), dot = INBOX.unread ? `<span class="m-dot" aria-label="${INBOX.unread} new"></span>` : '';
    const b = $('#accbtn'); if (b) b.innerHTML = (img ? `<span class="m-av"><img src="${img}" alt=""></span>` : `<span class="m-av">${esc(initials(S.me.name || S.me.email))}</span>`) + dot;
    const t = $('#tabbar [data-v=account]'); if (t) { const a = t.querySelector('.av-mini, .i'); if (a && img) a.outerHTML = `<span class="av-mini tb m-img"><img src="${img}" alt=""></span>`; if (dot && !t.querySelector('.m-dot')) t.insertAdjacentHTML('beforeend', dot); }
  };

  /* ---------- the account page ---------- */
  const _acc18 = accountView;
  accountView = function () {
    let h = _acc18.apply(this, arguments);
    if (!isM()) {
      // signed out: say plainly what an account gives them
      const perks = `<section class="panel m-perks"><span class="eyebrow">${I('sparkle')}Why sign in</span><h3>Your Nyasa202, on every device</h3><div class="m-pg">${[['bag', 'Orders that follow you', 'Track every order from your phone or laptop, and pay or share the link from any of them.'], ['heart', 'Saved items everywhere', 'Tap the heart once and it’s there on every device you sign in on.'], ['bell', 'News in one place', 'Order updates, quotes and offers you asked for, in your own inbox.'], ['check', 'Faster checkout', 'Your name, number and city are filled in for you next time.']].map(([ic, t, d], i) => `<div class="m-p" style="--i:${i}"><span>${I(ic)}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div><button class="btn pri press" data-a="join">${I('user')}Sign in or create an account</button><p class="muted small" style="margin:10px 0 0">Google, Apple or a code by email. No password.</p></section>`;
      const at = h.indexOf('<section class="panel'); return at < 0 ? perks + h : h.slice(0, at) + perks + h.slice(at);
    }
    const me = S.me, img = PREFS && safeImg(PREFS.photo), live = (S.orders || []).filter(o => o.srv && o.srv.step >= 0 && o.srv.step < 5).length, unpaid = (S.orders || []).filter(o => o.srv && o.srv.status === 'awaiting_payment').length;
    const since = me.joined ? new Date(me.joined).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '';
    const top = `<section class="panel m-head"><div class="m-id"><label class="m-photo" title="Change your photo">${img ? `<img src="${img}" alt="">` : `<span>${esc(initials(me.name || me.email))}</span>`}<i>${I('camera')}</i><input type="file" accept="image/*" id="m-pic" hidden></label>
        <div><span class="eyebrow">Member${since ? ' since ' + esc(since) : ''}</span><h3>${esc(pfirst(me.name) ? 'Hello, ' + pfirst(me.name) : 'Your account')}</h3><small>${esc(me.email || '')}</small></div></div>
      <div class="m-stats"><button data-a="m-jump" data-v="orders"><b>${live}</b><small>on the way</small></button><button data-a="m-jump" data-v="orders"><b>${unpaid}</b><small>to pay</small></button><button data-a="go" data-v="saved"><b>${(S.wish || []).length}</b><small>saved</small></button><button data-a="m-inbox"><b>${INBOX.unread || 0}</b><small>new</small></button></div></section>
      <section class="panel m-in" id="m-inbox"><h3>${I('bell')}Inbox ${INBOX.unread ? `<span class="tag acc">${INBOX.unread} new</span>` : ''}</h3>${INBOX.items.length ? `<div class="m-list">${INBOX.items.slice(0, 6).map((n, i) => `<div class="m-n ${n.unread ? 'new' : ''}" style="--i:${i}"><span class="m-ic ${n.kind}">${I(n.kind === 'news' ? 'sparkle' : n.kind === 'quote' ? 'tag' : 'box')}</span><span><b>${esc(n.title)}</b><small>${esc(n.body || '')}</small>${n.url ? `<a class="linkbtn" href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.cta || 'Have a look')} →</a>` : ''}</span><time>${esc(ago18(n.at))}</time></div>`).join('')}</div>${INBOX.items.length > 6 ? `<button class="linkbtn" data-a="m-all">See all ${INBOX.items.length}</button>` : ''}` : `<p class="muted small" style="margin:0">Order updates, quotes and news you asked for land here.</p>`}</section>
      <section class="panel m-up"><h3>${I('mail')}Store updates</h3><p class="muted small" style="margin:-4px 0 12px">New arrivals, holiday drops and deals. Only if you want them, and you can stop any time.</p>
        <div class="m-tg"><label class="m-sw"><input type="checkbox" data-mpref="mail" ${PREFS && PREFS.mail ? 'checked' : ''}><span></span><b>By email</b></label><label class="m-sw"><input type="checkbox" data-mpref="wa" ${PREFS && PREFS.wa ? 'checked' : ''}><span></span><b>On WhatsApp</b></label></div>
        <span class="lbl">I’m into</span><div class="m-chips">${INT.map(([k, l]) => `<button class="chip ${PREFS && PREFS.interests.includes(k) ? 'on' : ''}" data-a="m-int" data-v="${k}" aria-pressed="${!!(PREFS && PREFS.interests.includes(k))}">${l}</button>`).join('')}</div>
        <button class="linkbtn" data-a="m-tour" style="margin-top:12px">${I('sparkle')}Show me around the shop again</button></section>`;
    // the member card becomes this one: their photo and real numbers (no tier promises the server doesn't keep)
    const nav = (h.match(/<nav class="acct-nav"[\s\S]*?<\/nav>/) || [''])[0], mem = /<section class="mem[^"]*">[\s\S]*?<\/section>/;
    const top2 = top.replace('</div></section>\n      <section class="panel m-in"', `</div>${nav ? `<div class="m-nav">${nav}</div>` : ''}</section>\n      <section class="panel m-in"`);
    if (mem.test(h)) return h.replace(mem, top2);
    const i = h.indexOf('<section class="panel'); return i < 0 ? top2 + h : h.slice(0, i) + top2 + h.slice(i);
  };
  const ago18 = t => { const m = (Date.now() - t) / 6e4; return m < 60 ? Math.max(1, Math.round(m)) + ' min' : m < 1440 ? Math.round(m / 60) + ' h' : Math.round(m / 1440) + ' d'; };
  function photoFrom(file) { return new Promise((res, rej) => { const img = new Image(), u = URL.createObjectURL(file); img.onload = () => { const s = 256, c = document.createElement('canvas'); c.width = c.height = s; const k = Math.max(s / img.width, s / img.height), w = img.width * k, h = img.height * k; c.getContext('2d').drawImage(img, (s - w) / 2, (s - h) / 2, w, h); URL.revokeObjectURL(u); let d = c.toDataURL('image/webp', .84); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', .84); res(d); }; img.onerror = rej; img.src = u; }); }
  document.addEventListener('change', async e => {
    const t = e.target;
    if (t.id === 'm-pic' && t.files[0]) { try { const d = await photoFrom(t.files[0]); if (await setPrefs({ photo: d }, 'Looking good')) { renderHeader(); rerender(); } } catch (x) { toast('Couldn’t read that picture', 'info'); } }
    if (t.dataset.mpref) {
      const k = t.dataset.mpref, on = t.checked, body = { [k]: on };
      if (k === 'wa' && on && !(S.me && S.me.wa)) { const n = prompt('Your WhatsApp number, with the country code'); if (!n) { t.checked = false; return; } body.phone = n; }
      if (!(await setPrefs(body, on ? (k === 'mail' ? 'You’ll get updates by email' : 'You’ll get updates on WhatsApp') : 'Updates turned off'))) t.checked = !on;
    }
  });

  /* ---------- the sign-in moment ---------- */
  window.nyWelcome = function (me, next) {
    // signing in to pay: no interruptions. The welcome waits for a calmer moment, and the order screen offers updates instead
    if (next === 'checkout' || next === 'hbnew') return false;
    const name = pfirst(me && me.name), el = document.createElement('div'); el.id = 'nyw'; el.className = 'nyw'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Welcome');
    el.innerHTML = `<div class="nyw-bg"></div><div class="nyw-c"><div class="nyw-sun">${typeof logoSVG === 'function' ? '' : ''}<svg viewBox="0 0 40 40" aria-hidden="true"><g class="r" stroke="#FFC978" stroke-width="2.3" stroke-linecap="round">${[196, 217, 238, 259, 281, 302, 323, 344].map((a, i) => { const x = a * Math.PI / 180; return `<line style="--i:${i}" x1="${(20 + Math.cos(x) * 11.5).toFixed(1)}" y1="${(21 + Math.sin(x) * 11.5).toFixed(1)}" x2="${(20 + Math.cos(x) * 16).toFixed(1)}" y2="${(21 + Math.sin(x) * 16).toFixed(1)}"/>`; }).join('')}</g><path class="s" d="M11.5 21a8.5 8.5 0 0 1 17 0z" fill="#FFC978"/><path class="w" d="M4 26.5c3-2.2 5.6-2.2 8.6 0s5.6 2.2 8.6 0 5.6-2.2 8.6 0 3.3 1.6 6.2 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg></div>
      <span class="nyw-e">You’re in</span><h2 class="nyw-h">${name ? `Welcome${'', ''}, <em>${esc(name)}</em>` : 'Welcome to <em>Nyasa202</em>'}</h2><div id="nyw-more" class="nyw-more"><span class="spin sm"></span></div></div>`;
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
    const close = () => { el.classList.remove('on'); el.classList.add('out'); setTimeout(() => el.remove(), 450); if (next && window.NYM) setTimeout(() => NYM.resume(next), 260); setTimeout(maybeTour, 900); };
    el.addEventListener('click', e => { if (e.target.closest('[data-nyw=close]') || e.target.classList.contains('nyw-bg')) close(); });
    NYM.API.get('/me/prefs').then(r => {
      PREFS = r.prefs; const more = $('#nyw-more'); if (!more) return;
      if (PREFS.welcomed) {
        const live = (S.orders || []).filter(o => o.srv && o.srv.step >= 0 && o.srv.step < 5).length;
        more.innerHTML = `<p class="nyw-p">${live ? `${live} order${live > 1 ? 's are' : ' is'} on the way. Everything is where you left it.` : 'Everything is where you left it.'}</p><button class="btn pri press" data-nyw="close">${next === 'checkout' ? 'Back to checkout' : 'Carry on shopping'}</button>`;
        setTimeout(() => { if (document.contains(el) && !el.matches(':hover')) close(); }, 3200);
        return;
      }
      more.innerHTML = `<div class="nyw-perks">${[['bag', 'Orders on every device'], ['heart', 'Saved items follow you'], ['bell', 'Quotes and news in your inbox'], ['check', 'Faster checkout next time']].map(([ic, t], i) => `<span style="--i:${i}">${I(ic)}${t}</span>`).join('')}</div>
        <div class="nyw-opt"><b>Want to hear about new arrivals and deals?</b><small>Holiday drops, restocks and offers. Never more than a few a month, and you can stop any time.</small>
        <div class="m-tg"><label class="m-sw"><input type="checkbox" id="nyw-mail" ${PREFS.mail ? 'checked' : ''}><span></span><b>Email me</b></label><label class="m-sw"><input type="checkbox" id="nyw-wa"><span></span><b>WhatsApp me</b></label></div>
        <div class="m-chips">${INT.slice(0, 8).map(([k, l]) => `<button class="chip" data-nywi="${k}" aria-pressed="false">${l}</button>`).join('')}</div></div>
        <div class="nyw-b"><button class="btn pri press" data-nyw="go">${next === 'checkout' ? 'Continue to checkout' : 'Start shopping'}</button>${next ? '' : '<button class="btn sec press" data-nyw="tour">Show me around</button>'}</div>`;
      more.addEventListener('click', e => { const c = e.target.closest('[data-nywi]'); if (c) { const on = c.getAttribute('aria-pressed') !== 'true'; c.setAttribute('aria-pressed', on); c.classList.toggle('on', on); } });
      more.addEventListener('click', async e => {
        const b = e.target.closest('[data-nyw]'); if (!b || b.dataset.nyw === 'close') return;
        const mail = $('#nyw-mail').checked, wa = $('#nyw-wa').checked, interests = [...more.querySelectorAll('[data-nywi][aria-pressed=true]')].map(x => x.dataset.nywi);
        const body = { welcomed: true, interests }; if (mail) body.mail = true; if (wa && S.me.wa) body.wa = true;
        setPrefs(body, mail || body.wa ? 'Lovely. We’ll keep you posted' : null);
        if (b.dataset.nyw === 'tour') { el.remove(); startTour(true); } else close();
      });
    }).catch(() => { const more = $('#nyw-more'); if (more) more.innerHTML = '<button class="btn pri press" data-nyw="close">Carry on</button>'; });
    if (typeof confetti === 'function') setTimeout(confetti, 650);
    return true;
  };

  /* ---------- first-visit tour: a spotlight on each part of the shop ---------- */
  const phone = () => matchMedia('(max-width: 760px)').matches;
  const STEPS = () => [
    { s: '#searchbox', t: 'Search everything', d: 'Type what you want, like “dress” or “duvet”. Suggestions appear as you type.' },
    phone() ? { s: '#tabbar [data-v=cats]', t: 'Browse by category', d: 'Women, men, kids, home and more. Each one opens its own aisle.' } : { s: '#catnav', t: 'Browse by category', d: 'Scroll sideways, drag, or use the arrows. Hover a category to see what’s inside.' },
    { s: '#deliver', t: 'Where we deliver', d: 'Pick Malawi or Zimbabwe. Prices switch to your money and delivery to your city is included.' },
    { s: '#wishbtn', t: 'Save for later', d: 'Tap the heart on anything you like. Signed in, your saved items follow you to every device.' },
    phone() ? { s: '#tabbar [data-v=account]', t: 'Your account', d: 'Orders, payments, quotes and news live here. Sign in with Google, Apple or a code by email.' } : { s: '#accbtn', t: 'Your account', d: 'Orders, payments, quotes and news live here. Sign in with Google, Apple or a code by email.' },
    phone() ? { s: '#tabbar [data-a=cart]', t: 'Your bag', d: 'Check out in kwacha with Airtel Money, TNM Mpamba or a bank transfer. We bring it to your city.' } : { s: '#cartbtn', t: 'Your bag', d: 'Check out in kwacha with Airtel Money, TNM Mpamba or a bank transfer. We bring it to your city.' }
  ].filter(x => { const e = $(x.s); return e && e.getBoundingClientRect().width > 0; });
  const seen = () => { try { return localStorage.getItem('ny202:toured') === '1'; } catch (e) { return true; } };
  function maybeTour() { if (seen() || (PREFS && PREFS.toured)) return; let n = 0; const tick = () => { if (++n > 40) return; if (busy() || S.view !== 'home') return setTimeout(tick, 700); startTour(false); }; setTimeout(tick, 1600); }
  function startTour(force) {
    if (!force && seen()) return; const steps = STEPS(); if (!steps.length) return;
    try { localStorage.setItem('ny202:toured', '1'); } catch (e) {}
    if (isM()) setPrefs({ toured: true });
    scrollTo({ top: 0, behavior: 'smooth' });
    let i = 0; const el = document.createElement('div'); el.id = 'tour'; el.className = 'tour'; el.innerHTML = `<div class="tour-hole"></div><div class="tour-card" role="dialog" aria-live="polite"></div>`; document.body.appendChild(el);
    const hole = el.querySelector('.tour-hole'), card = el.querySelector('.tour-card');
    const end = () => { el.classList.add('out'); setTimeout(() => el.remove(), 300); removeEventListener('resize', place); document.removeEventListener('keydown', key); };
    const key = e => { if (e.key === 'Escape') end(); if (e.key === 'ArrowRight' || e.key === 'Enter') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); };
    function place() {
      const st = steps[i], t = $(st.s); if (!t) return; const r = t.getBoundingClientRect(), pad = 8;
      Object.assign(hole.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
      const cw = Math.min(340, innerWidth - 24), below = r.bottom + 16 + 190 < innerHeight;
      card.style.width = cw + 'px'; card.style.left = Math.max(12, Math.min(innerWidth - cw - 12, r.left + r.width / 2 - cw / 2)) + 'px';
      card.style.top = below ? r.bottom + 16 + 'px' : ''; card.style.bottom = below ? '' : innerHeight - r.top + 16 + 'px';
    }
    function show(n) {
      if (n < 0) return; if (n >= steps.length) { end(); toast('That’s it. Happy shopping', 'sparkle'); return; }
      i = n; const st = steps[i];
      card.classList.remove('in'); void card.offsetWidth;
      card.innerHTML = `<span class="tour-n">${i + 1} of ${steps.length}</span><b>${st.t}</b><p>${st.d}</p><div class="tour-b"><div class="tour-dots">${steps.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div><button class="linkbtn" data-tour="skip">Skip</button>${i ? '<button class="btn sec sm" data-tour="back">Back</button>' : ''}<button class="btn pri sm" data-tour="next">${i === steps.length - 1 ? 'Done' : 'Next'}</button></div>`;
      place(); card.classList.add('in');
    }
    el.addEventListener('click', e => { const b = e.target.closest('[data-tour]'); if (!b) return; const a = b.dataset.tour; if (a === 'skip') end(); if (a === 'next') show(i + 1); if (a === 'back') show(i - 1); });
    addEventListener('resize', place); document.addEventListener('keydown', key);
    requestAnimationFrame(() => { el.classList.add('on'); show(0); });
  }
  window.nyTour = () => startTour(true);
  // after an order is placed: one gentle offer of updates, for members who haven't said yes yet
  const _rco18 = renderCO;
  renderCO = function () {
    const r = _rco18.apply(this, arguments);
    try {
      const co = S.co; if (!co || co.step !== 4 || !isM() || !PREFS || PREFS.mail || $('#sheet .m-optin')) return r;
      const foot = $('#sheet .co-foot') || $('#sheet .co');
      if (foot) foot.insertAdjacentHTML('beforebegin', `<div class="m-optin"><span>${I('mail')}</span><span><b>Want to hear about new arrivals and deals?</b><small>A few emails a month at most. Stop any time.</small></span><button class="btn sec sm press" data-a="m-optmail">Yes, email me</button></div>`);
    } catch (e) {}
    return r;
  };
  Object.assign(H, {
    'm-optmail': async el => { el.disabled = true; if (await setPrefs({ mail: true }, 'Lovely. We’ll keep you posted')) el.closest('.m-optin').innerHTML = `<span>${I('check')}</span><span><b>You’re on the list</b><small>Change it any time in your account.</small></span>`; else el.disabled = false; },
    'm-tour': () => { nav('home'); setTimeout(() => startTour(true), 700); },
    'm-int': async el => { if (!PREFS) return; const k = el.dataset.v, on = !PREFS.interests.includes(k); el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); await setPrefs({ interests: on ? [...PREFS.interests, k] : PREFS.interests.filter(x => x !== k) }); },
    'm-orderupd': () => { document.querySelectorAll('.toast').forEach(t => t.remove()); nav('account'); setTimeout(() => { const s = $('#orders') || $('#m-inbox'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 350); },
    'm-inbox': () => { const s = $('#m-inbox'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    'm-jump': () => { const s = $('#orders'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    'm-all': el => { const box = el.previousElementSibling; box.innerHTML = INBOX.items.map(n => `<div class="m-n ${n.unread ? 'new' : ''}"><span class="m-ic ${n.kind}">${I(n.kind === 'news' ? 'sparkle' : n.kind === 'quote' ? 'tag' : 'box')}</span><span><b>${esc(n.title)}</b><small>${esc(n.body || '')}</small></span><time>${esc(ago18(n.at))}</time></div>`).join(''); el.remove(); }
  });
  // opening the account marks the inbox as seen (after a moment, so the "new" dots are visible first)
  const _nav18 = nav;
  nav = function (v) { const r = _nav18.apply(this, arguments); if (String(v).replace('#', '') === 'account' && isM() && INBOX.unread) setTimeout(() => NYM.API.post('/me/inbox/seen').then(() => { INBOX.unread = 0; INBOX.items.forEach(n => { n.unread = false; }); renderHeader(); }).catch(() => {}), 2500); return r; };
  // the floating suggestions card steps aside when the footer is on screen, so nothing hides the footer
  if ('IntersectionObserver' in window) { const ft = document.querySelector('footer'); if (ft) new IntersectionObserver(es => document.body.classList.toggle('foot-in', es.some(e => e.isIntersecting)), { rootMargin: '0px 0px -80px 0px' }).observe(ft); }
  // first visit, signed out too
  setTimeout(() => { if (!isM()) maybeTour(); }, 2500);
})();

/* ===================== v18: free delivery, said plainly ===================== */
// Malawi prices already include delivery to the pickup point, so the shop says "free delivery" wherever a price
// shows: shoppers compare the full price with what they'd pay in town, and checkout never springs a fee on them.
// Zimbabwe keeps its own wording (duty included; delivery by weight at checkout).
const fdMW = () => S.region !== 'ZW';
const fdShop = () => S.dir === 'tr';
function payWays() {
  const cfg = window.NYM && NYM.cfg ? NYM.cfg() : {};
  if (!fdMW()) return cfg.payments ? 'Card, or payment details on WhatsApp' : 'Payment details sent on WhatsApp';
  return 'Airtel Money, TNM Mpamba or bank transfer' + (cfg.payments ? ', or card' : '');
}
// 1) a slim strip above the header
const _hdrFD = renderHeader;
renderHeader = function () {
  _hdrFD.apply(this, arguments);
  const top = document.getElementById('top'); if (!top) return;
  let bar = document.getElementById('fdstrip');
  if (!fdShop()) { if (bar) bar.remove(); return; }
  const html = fdMW() ? `${I('truck')}<span><b>Free delivery</b> to your pickup point<span class="fd-x"> · No fees at collection</span></span>`
    : `${I('shield')}<span><b>Import duty included</b><span class="fd-x"> · Nothing to pay at collection</span></span>`;
  if (!bar) { bar = document.createElement('div'); bar.id = 'fdstrip'; bar.className = 'fdstrip'; bar.setAttribute('role', 'note'); top.parentNode.insertBefore(bar, top); }
  if (bar.innerHTML !== html) bar.innerHTML = html;
};
// 2) product cards: next to the arrival date
const _etaFD = etaLine;
etaLine = function (p) { const s = _etaFD(p); return p && p.dir === 'tr' && fdMW() ? s + '<span class="fd-tag">Free delivery</span>' : s; };
// 3) the home page's promises
const _trustFD = trustFirst;
trustFirst = function (pickups) { return fdMW() ? ['truck', 'Free delivery', `To your pickup point in ${pickups}`] : _trustFD(pickups); };
const _leadFD = regLead;
regLead = function () { return fdMW() ? 'Priced in kwacha, with free delivery to your pickup point.' : _leadFD(); };
const _homeFD = homeTR;
homeTR = function () { return _homeFD.apply(this, arguments).replace(/(<b>Pay your way<\/b>\s*<[^>]+>)[^<]*/, `$1${payWays()}`).replace(/Payment details on WhatsApp(, [^<]*)? or card/, payWays()); };
// 4) product page and bag: the price is the whole price
const _pmFD = renderPM;
renderPM = function () {
  _pmFD.apply(this, arguments);
  if (!fdMW()) return;
  document.querySelectorAll('.sticky-buy .p small').forEach(x => { if (x.textContent.trim() === 'Delivered price') x.textContent = 'Free delivery to pickup'; });
};
const _cartFD = renderCart;
renderCart = function () {
  _cartFD.apply(this, arguments);
  if (!fdMW() || !fdShop()) return;
  document.querySelectorAll('.sumrow').forEach(r => {
    const a = r.children[0]; if (!a || a.textContent.trim() !== 'Subtotal, delivery to pickup included') return;
    a.textContent = 'Subtotal';
    if (!r.parentNode.querySelector('.sumrow.fd')) r.insertAdjacentHTML('afterend', `<div class="sumrow fd"><span>Delivery to your pickup point</span><span class="fd-free">Free</span></div>`);
  });
};


// /boot.js gives window.NY_STORE: the team's delivery and price numbers, corrected item weights, the weekly shipment
// days, an announcement and a pause switch (Team Hub → Store settings). Prices here are what checkout charges, because
// the server prices from the same numbers. Nothing here names a supplier or shows a rate.
const ST_KEYS = ['frTr', 'mkTr', 'mwDoor', 'mwDoorFree', 'frZw', 'mkZw', 'zwShow', 'zwBake', 'zwMinDel', 'zwDoor', 'zwDoorFree', 'zwBus', 't1q', 't1p', 't2q', 't2p'];
if (DEF.mwDoor == null) DEF.mwDoor = 1.6;
if (DEF.mwDoorFree == null) DEF.mwDoorFree = 65;
const ST0 = { set: Object.fromEntries(ST_KEYS.map(k => [k, DEF[k]])), kg: {}, runs: { MW: { ...HUBS.TR, arr: [...HUBS.TR.arr] }, ZW: REG.ZW && REG.ZW.runs && REG.ZW.runs.TR ? { ...REG.ZW.runs.TR, arr: [...REG.ZW.runs.TR.arr] } : null } };
let STV = -1;
function storeApply(X) {
  if (!X || typeof X !== 'object') return false;
  window.NY_STORE = X;
  const set = X.set || {};
  ST_KEYS.forEach(k => { const v = set[k] != null && isFinite(+set[k]) ? +set[k] : ST0.set[k]; DEF[k] = v; S.set[k] = v; });
  // corrected weights (freight is charged by the kilo)
  const kg = X.kg || {};
  Object.keys({ ...ST0.kg, ...kg }).forEach(id => { const p = byId(id); if (!p) return; if (ST0.kg[id] == null) ST0.kg[id] = p.kg; p.kg = kg[id] > 0 ? +kg[id] : ST0.kg[id]; });
  // the weekly shipment: order by (weekday, 18:00), departs (weekday), ready to collect min–max days later
  const run = (r, base) => r ? { cut: r.cut, lag: ((r.dep - r.cut + 7) % 7) || 7, arr: [r.min, r.max] } : { cut: base.cut, lag: base.lag, arr: [...base.arr] };
  const R = X.runs || {};
  Object.assign(HUBS.TR, run(R.MW, ST0.runs.MW));
  if (ST0.runs.ZW) Object.assign(REG.ZW.runs.TR, run(R.ZW, ST0.runs.ZW));
  const changed = STV !== -1 && STV !== X.v; STV = X.v;
  return changed;
}
const stPaused = () => { const p = (window.NY_STORE || {}).pause; return p && (p.reg === 'all' || p.reg === S.region) ? p : null; };
const stAnn = () => { const a = (window.NY_STORE || {}).ann; return a && (a.reg === 'all' || a.reg === S.region) ? a : null; };
async function storeRefresh() {
  try { const r = await fetch('/api/store', { cache: 'no-store', credentials: 'same-origin' }); if (r.ok && storeApply(await r.json())) { renderHeader(); rerender(); if ($('#cart') && $('#cart').classList.contains('open')) renderCart(); } } catch (e) {}
}
if (typeof LIVE !== 'undefined' && LIVE) {
  storeApply(window.NY_STORE || {});
  setInterval(() => { if (!document.hidden) storeRefresh(); }, 5 * 60e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) storeRefresh(); });
}

// the strip under the header: a pause note first, then the team's announcement, else the free-delivery line
const _hdrST = renderHeader;
renderHeader = function () {
  _hdrST.apply(this, arguments);
  const bar = document.getElementById('fdstrip'); if (!bar) return;
  const p = stPaused(), a = !p && stAnn();
  bar.classList.toggle('st-pause', !!p); bar.classList.toggle('st-ann', !!a);
  if (!p && !a) { delete bar.dataset.a; delete bar.dataset.q; bar.removeAttribute('tabindex'); return; }
  const html = p ? `${I('clock')}<span><b>New orders are paused.</b> ${esc(p.msg)}</span>` : `${I('sparkle')}<span><b>${esc(a.text)}</b>${a.q ? '<span class="st-go">Shop now</span>' : ''}</span>`;
  if (bar.innerHTML !== html) bar.innerHTML = html;
  if (a && a.q) { bar.dataset.a = 'annq'; bar.dataset.q = a.q; bar.tabIndex = 0; bar.setAttribute('role', 'button'); } else { delete bar.dataset.a; bar.removeAttribute('tabindex'); bar.setAttribute('role', 'note'); }
};
H.annq = el => { const q = el.dataset.q || ''; if (q) doSearch(q); };

// paused: the bag says so and checkout doesn't open (the server refuses new orders too)
const _cartST = renderCart;
renderCart = function () {
  _cartST.apply(this, arguments);
  const p = stPaused(), b = document.querySelector('#cart [data-a="checkout"]'); if (!p || !b) return;
  b.disabled = true; b.innerHTML = `${I('clock')}Orders are paused`;
  if (!document.querySelector('#cart .st-pnote')) b.insertAdjacentHTML('beforebegin', `<div class="note st-pnote">${I('info')}<span>${esc(p.msg)}${/bag/i.test(p.msg) ? "" : " Your bag is saved."}</span></div>`);
};
const _coST = startCheckout;
startCheckout = function () { const p = stPaused(); if (p) { toast(esc(p.msg || 'New orders are paused for now'), 'clock'); return; } return _coST.apply(this, arguments); };

/* ---------- order cards: the collection code, then a rating once collected ---------- */
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>';
const _ocST = ocard;
ocard = function (o, ex) {
  const h = _ocST(o, ex), s = o && o.srv; if (!s) return h;
  let add = '';
  if (s.status === 'ready' && s.code) add += `<div class="pick-code"><span class="pc-ic">${I('shield')}</span><span class="pc-t"><b>Your collection code</b><small>Show it when you collect. Only you can see it.</small></span><span class="pc-n num" aria-label="Code ${esc(s.code.split('').join(' '))}">${esc(s.code)}</span></div>`;
  if (s.status === 'collected') {
    if (s.rating) add += `<div class="rate done"><span class="stars on" aria-label="You rated it ${s.rating.stars} out of 5">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= s.rating.stars ? 'f' : ''}">${STAR}</i>`).join('')}</span><small>Thanks for rating this order</small></div>`;
    else add += `<div class="rate" data-no="${esc(s.no)}"><b>How was this order?</b><span class="stars" role="radiogroup" aria-label="Rate this order">${[1, 2, 3, 4, 5].map(k => `<button type="button" role="radio" aria-checked="false" aria-label="${k} star${k > 1 ? 's' : ''}" data-a="ostar" data-v="${k}" data-no="${esc(s.no)}">${STAR}</button>`).join('')}</span><div class="rate-more" hidden><textarea maxlength="600" rows="2" placeholder="Anything we should know? (optional)"></textarea><button class="btn pri sm press" data-a="orate" data-no="${esc(s.no)}">Send</button></div></div>`;
  }
  if (!add) return h;
  const i = h.lastIndexOf('<div class="co-foot">'); return i < 0 ? h + add : h.slice(0, i) + add + h.slice(i);
};
H.ostar = el => {
  const box = el.closest('.rate'); if (!box) return; const v = +el.dataset.v; box.dataset.v = v;
  box.querySelectorAll('[data-a="ostar"]').forEach(b => { const k = +b.dataset.v; b.classList.toggle('f', k <= v); b.setAttribute('aria-checked', k === v ? 'true' : 'false'); });
  const m = box.querySelector('.rate-more'); if (m && m.hidden) { m.hidden = false; const t = m.querySelector('textarea'); if (t) t.placeholder = v <= 3 ? 'What went wrong? We’ll put it right.' : 'Anything we should know? (optional)'; }
  buzz('light');
};
H.orate = async el => {
  const box = el.closest('.rate'), v = +(box && box.dataset.v); if (!(v >= 1)) return;
  const note = ((box.querySelector('textarea') || {}).value || '').trim(); el.disabled = true;
  try { await NYM.API.post(`/me/orders/${el.dataset.no}/rate`, { stars: v, note }); await NYM.loadOrders(); rerender(); toast(v <= 3 ? 'Thank you. We’ll be in touch to put it right' : 'Thank you for rating your order', 'check'); buzz('success'); }
  catch (e) { el.disabled = false; toast('That didn’t send. Try again', 'info'); }
};
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'fdstrip' && e.target.dataset.a === 'annq') H.annq(e.target); });

/* ---------- boot ---------- */
render(); route(); setTimeout(preloadHubs, 2500);

