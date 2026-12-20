// Writes the English policy pages and public/seller.js from src/company.js, so the company details are the
// same everywhere. Run after changing src/company.js or the text below:
//   node tools/build-policies.mjs
// The test suite checks that the files in public/ match what this script would write.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COMPANY as C, POLICIES, entityLine } from '../src/company.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const mail = `<a href="mailto:${C.email}">${C.email}</a>`;
const tel = `<a href="tel:${C.phone.replace(/[^\d+]/g, '')}">${C.phone}</a>`;
const wa = `<a href="https://wa.me/${C.whatsapp.replace(/\D/g, '')}" rel="noopener">WhatsApp ${C.whatsapp}</a>`;
const link = (slug, text) => `<a href="/${slug}">${text}</a>`;
const T = link('terms', 'Terms of Sale'), PR = link('privacy', 'Privacy Policy'), RF = link('refund-policy', 'Refund and Returns Policy'), SH = link('shipping-policy', 'Shipping and Customs Policy'), CT = link('contact', 'Contact us');

const idBlock = () => `<dl class="kv">
  <dt>Legal name</dt><dd>${C.legalName}</dd>
  <dt>Company type</dt><dd>${C.legalForm}</dd>
  <dt>Company number</dt><dd>${C.companyNo}</dd>
  <dt>Incorporation</dt><dd>Incorporated in Malawi on ${C.incorporatedOn} under the Companies Act, No. 15 of 2013</dd>
  <dt>Registered office</dt><dd>${C.registeredOffice}</dd>
  <dt>Operations</dt><dd>${C.operations} (orders are bought, checked and packed here)</dd>
  <dt>Trading name</dt><dd>${C.brand}</dd>
  <dt>Website</dt><dd>${C.domain}</dd>
  <dt>Email</dt><dd>${mail}</dd>
  <dt>Phone and WhatsApp</dt><dd>${tel}</dd>
  <dt>Hours</dt><dd>${C.hoursEn}</dd>
</dl>`;

const PAGES = {
  terms: {
    title: 'Terms of Sale',
    desc: `The terms for buying from ${C.brand} (${C.legalName}): orders, prices, payment, delivery, returns and your rights.`,
    body: `
<p class="lead">These terms apply when you buy from ${C.brand} at ${C.domain}. Please read them with our ${RF}, ${SH} and ${PR}. When you tick the box at checkout and place an order, you accept these terms and the ${RF}.</p>

<h2 id="who">1. Who we are</h2>
<p>${C.brand} is operated by <b>${C.legalName}</b>, a private company limited by shares, incorporated in Malawi under the Companies Act, No. 15 of 2013 (Company No. ${C.companyNo}). Our registered office is at ${C.registeredOffice}. Our team checks and packs every order in ${C.operations}. In these terms, “we”, “us” and “our” mean ${C.legalName}, and “you” means the person placing the order.</p>
<p>You can reach us at ${mail} or ${tel} (calls and WhatsApp), ${C.hoursEn.toLowerCase()}.</p>

<h2 id="orders">2. Placing an order</h2>
<ul>
<li>You must be 18 or over to place an order, or have the permission of a parent or guardian.</li>
<li>To order, add items to your bag, choose your city, give your name and phone number (and the name of anyone collecting for you), check the summary, tick the box to accept these terms and the ${RF}, and place the order.</li>
<li>We send you an order number and a confirmation. Your contract with us starts when we confirm your order.</li>
<li>We may decline or cancel an order, for example if an item is no longer available, we cannot deliver to your area, or a payment looks fraudulent. If you have paid, we refund you in full.</li>
</ul>

<h2 id="products">3. Products</h2>
<ul>
<li>Every item is new. Product pages show the item’s photos, colours, sizes, materials where the maker gives them, the price and the estimated arrival date.</li>
<li>Some items are held in our own stock in ${C.operations}; others are reserved for you when you order. The price, the delivery estimate on the product page and these terms are the same either way.</li>
<li>We do not knowingly sell counterfeit or replica goods. If you believe an item you received is not genuine, contact us and we will refund it in full.</li>
<li>Colours can look slightly different on different screens. Sizes follow the size chart on the product page.</li>
<li>Brand names, logos and trademarks shown on product pages belong to their owners. ${C.brand} is an independent shop and is not affiliated with, sponsored by or endorsed by those brands unless a product page says so.</li>
<li>We check and photograph every order before it ships. If something is not as described, our ${RF} applies.</li>
</ul>

<h2 id="prices">4. Prices</h2>
<ul>
<li>Prices are shown in the currency you choose on the site. In Malawi prices include delivery to your city and customs clearance. In Zimbabwe prices are in US dollars and include import duty, and a delivery charge based on weight is added at checkout before you pay.</li>
<li>The total in your order summary is the amount you pay. Nothing more is charged when you collect.</li>
<li>Prices and offers can change, but the price on your confirmed order does not. Deal prices and their end dates are shown on product pages.</li>
<li>If a price is clearly wrong because of an error, we tell you before you pay and you can cancel at no cost.</li>
</ul>

<h2 id="payment">5. Payment</h2>
<ul>
<li>The payment methods available for your order are shown at checkout. They can include mobile money in Malawi, debit or credit card, or payment instructions with your order number sent to you by WhatsApp, SMS or email.</li>
<li>Card and mobile money payments are made on our payment provider’s own secure page. We never see or store your full card number or security code.</li>
<li>We will never ask for your card number, PIN, password or one-time codes by message, phone or email. Payment instructions from us always include your order number and only come from ${C.whatsapp} or ${C.email}.</li>
<li>Please pay within 48 hours. Unpaid orders are cancelled at no cost to you.</li>
<li>If you choose to pay in parts, the first payment is made when you order and the rest by the date in your order summary. Items ship once the order is paid in full. If the rest is not paid in time, the order is cancelled and what you paid is refunded within 14 days.</li>
<li>If someone else pays for your order, refunds go back to the person who paid.</li>
<li>Any fees your own bank or payment provider charges, such as currency conversion fees, are between you and them.</li>
</ul>

<h2 id="delivery">6. Delivery</h2>
<p>Orders travel from Istanbul on weekly air cargo shipments to your city in Malawi or Zimbabwe. The estimated arrival date is shown on the product page and in your order. We aim to deliver within 30 days of payment at the latest; if we cannot, you may cancel and we refund you in full. Full details are in our ${SH}.</p>

<h2 id="returns">7. Cancellations, returns and refunds</h2>
<p>You can cancel before delivery, and return most items within 14 days of collecting them. Faulty or wrong items are always put right. Full details, including items that cannot be returned, are in our ${RF}.</p>

<h2 id="account">8. Your account</h2>
<ul>
<li>An account is optional. You can sign in with an email code, a passkey, or Google. Please keep access to your email and devices secure.</li>
<li>We may suspend an account that is used for fraud, fake orders or to harm the site or other customers.</li>
<li>You can delete your account in Account settings at any time, or ask us at ${C.email}.</li>
</ul>

<h2 id="credit">9. Credit, rewards and gift balances</h2>
<p>Referral credit, member deals and tier rewards have no cash value and can only be used on ${C.brand}. Gift balances that family or friends add for someone are held for that person’s orders on ${C.brand}. For questions about a balance, contact us.</p>

<h2 id="liability">10. Our responsibility to you</h2>
<ul>
<li>We are responsible for loss you suffer that is a foreseeable result of us breaking these terms or failing to use reasonable care.</li>
<li>We are not responsible for loss that was not foreseeable, or for business losses.</li>
<li>Where the law allows, our total responsibility for an order is limited to the amount you paid for it.</li>
<li>Nothing in these terms limits our responsibility for death or personal injury caused by our negligence, for fraud, or for anything else that the law does not allow us to limit, and nothing affects your rights under consumer protection law.</li>
</ul>

<h2 id="events">11. Events outside our control</h2>
<p>Flight changes, customs inspections, strikes, severe weather and similar events can delay an order. If that happens we tell you as soon as we can, and if your order is more than 30 days late you can cancel for a full refund.</p>

<h2 id="use">12. Using the site</h2>
<p>Please use the site lawfully. Do not place orders in someone else’s name without their permission, try to break the site’s security, or copy its content for commercial use.</p>

<h2 id="changes">13. Changes to these terms</h2>
<p>We may update these terms. The version that applies to your order is the one you accepted at checkout, and we keep a record of it with your order. The effective date at the top of this page shows when the current version started.</p>

<h2 id="law">14. Law and disputes</h2>
<p>If you have a problem, please contact us first at ${C.email}; we reply within one working day and most issues are solved quickly. These terms are governed by the laws of Malawi and the courts of Malawi can hear disputes. If you live in another country, you keep the protection of the consumer laws of that country that cannot be excluded, and you may also bring a claim in its courts.</p>

<h2 id="contact">15. Contact</h2>
${idBlock()}`
  },

  'refund-policy': {
    title: 'Refund and Returns Policy',
    desc: `How to cancel, return and get a refund at ${C.brand}: 14 days to return, free returns at our pickup points, refunds within 14 days.`,
    body: `
<div class="sum"><b>In short</b><ul>
<li>Cancel any time before delivery.</li>
<li>Return most items within <b>14 days</b> of collecting them, without giving a reason.</li>
<li>Returns are handed in at our pickup point in your city, and <b>we pay the return transport</b>.</li>
<li>Refunds go back the way you paid, within <b>14 days</b> of the return being handed in.</li>
<li>Faulty or wrong items: refund, replacement, repair or a price reduction, your choice, at our cost.</li>
</ul></div>

<h2 id="cancel">1. Cancelling an order</h2>
<ul>
<li><b>Not yet paid:</b> unpaid orders cancel themselves after 48 hours, at no cost.</li>
<li><b>Paid, not yet delivered:</b> tell us by email or WhatsApp with your order number. We refund everything you paid within 14 days. If your order is already on its way, you can still cancel before delivery; we refund you once it is back with us or handed in at the pickup point.</li>
<li><b>Paying in parts:</b> if the rest is not paid by the date in your order summary, the order is cancelled and what you paid is refunded within 14 days.</li>
</ul>

<h2 id="return">2. Returning an item</h2>
<ol>
<li>Tell us in writing within 14 days of collecting your order, at ${C.email} or ${wa}. Include your order number and the items you are returning. You do not need to give a reason.</li>
<li>Within 14 days of telling us, hand the item in at the pickup point in your city. Our pickup points are our return carrier, and we pay the return transport.</li>
<li>Please return items unused, with their tags and original packaging. You may be responsible for any loss in value caused by handling an item more than needed to check it.</li>
</ol>

<h2 id="refunds">3. Refunds</h2>
<ul>
<li>We refund everything you paid for the returned items, including any delivery charge, within 14 days of the item being handed in.</li>
<li>Refunds go back the way you paid: to the same card, mobile money wallet or account. If someone else paid for your order, the refund goes to them.</li>
<li>How quickly the money shows depends on your bank or payment provider. We do not charge any fee for a refund.</li>
</ul>

<h2 id="exceptions">4. Items that cannot be returned</h2>
<p>Unless they are faulty or not what you ordered:</p>
<ul>
<li>items found or ordered specially for you through a “custom request”,</li>
<li>food and other items that spoil quickly or can expire,</li>
<li>items whose seal or protective packaging has been opened and that cannot be returned for health or hygiene reasons, such as opened cosmetics and personal care products, underwear and swimwear.</li>
</ul>

<h2 id="faulty">5. Faulty, damaged or wrong items</h2>
<p>If an item arrives damaged, faulty or is not what you ordered, tell us as soon as you can with a photo and your order number. You can choose a full refund, a replacement, a free repair or a price reduction, and we pay all transport costs. This does not affect your other rights under consumer protection law.</p>

<h2 id="help">6. Problems with a refund</h2>
<p>If a refund has not arrived when expected, contact us with your order number and we will trace it with the payment provider. Please contact us before raising a dispute with your bank; most issues are solved within a day.</p>

<h2 id="contact">7. Contact</h2>
${idBlock()}`
  },

  'shipping-policy': {
    title: 'Shipping and Customs Policy',
    desc: `Where ${C.brand} delivers, how long it takes, delivery charges, customs and duties, tracking and collection.`,
    body: `
<div class="sum"><b>In short</b><ul>
<li>We deliver to Lilongwe, Blantyre, Mzuzu and Zomba in Malawi, and Harare and Bulawayo in Zimbabwe.</li>
<li>Orders leave Istanbul on weekly air cargo flights. Most arrive 8 to 16 days after payment.</li>
<li>Customs are handled by us, and nothing more is charged when you collect.</li>
</ul></div>

<h2 id="where">1. Where we deliver</h2>
<p><b>Malawi:</b> Lilongwe, Blantyre, Mzuzu and Zomba. <b>Zimbabwe:</b> Harare and Bulawayo. You choose your city at checkout. When your order arrives, we contact you to arrange collection from our pickup point, or delivery to your door where we offer it.</p>

<h2 id="how">2. How your order travels</h2>
<p>Items we hold in stock are checked, photographed and packed in ${C.operations} as soon as you pay. Other items are reserved for you when you pay, then checked, photographed and packed in the same way. Every order goes on the next weekly air cargo shipment to your country. We send you updates by WhatsApp, SMS or email when your order is reserved, checked and photographed, on its way, and ready to collect.</p>

<h2 id="time">3. How long it takes</h2>
<ul>
<li>The estimated arrival date is shown on each product page and in your order.</li>
<li>Most orders arrive 8 to 16 days after payment.</li>
<li>We aim to deliver within 30 days of payment at the latest. If we cannot, you can cancel for a full refund.</li>
<li>Flight changes, customs inspections and public holidays can add time; we tell you if your order is delayed.</li>
</ul>

<h2 id="charges">4. Delivery charges</h2>
<ul>
<li><b>Malawi:</b> delivery to your city is included in the prices on the site. Door delivery, where offered, is arranged with you when the order arrives, and any charge for it is agreed with you before it is made.</li>
<li><b>Zimbabwe:</b> a delivery charge based on the weight of your order is shown at checkout and added to your total before you pay. Door delivery, where offered, is agreed with you in the same way.</li>
</ul>

<h2 id="customs">5. Customs, duties and taxes</h2>
<ul>
<li>We handle export from Türkiye and customs clearance in Malawi and Zimbabwe.</li>
<li>In Malawi, prices include customs clearance. In Zimbabwe, prices include import duty.</li>
<li>Nothing more is charged when you collect.</li>
<li>Customs authorities may open or inspect parcels, which can add a few days. We do not send items that the destination country prohibits; if an item cannot be imported, we tell you and refund it.</li>
</ul>

<h2 id="collect">6. Collecting your order</h2>
<ul>
<li>Bring your order number or collection code and an ID.</li>
<li>If someone else will collect, add their name when you order. They will need the order number and their ID.</li>
<li>Orders wait at the pickup point for 14 days. If you need longer, tell us.</li>
</ul>

<h2 id="lost">7. Lost or damaged parcels</h2>
<p>Your order is our responsibility until you or your named collector receive it. If it is lost or arrives damaged, we refund or replace it, as set out in our ${RF}.</p>

<h2 id="contact">8. Contact</h2>
${idBlock()}`
  },

  privacy: {
    title: 'Privacy Policy',
    desc: `How ${C.brand} (${C.legalName}) collects, uses and protects your personal data, and your rights.`,
    body: `
<p class="lead">This policy explains what personal data we collect when you use ${C.domain}, why we use it, who we share it with and the choices you have.</p>

<h2 id="controller">1. Who is responsible for your data</h2>
<p>${C.legalName} (Company No. ${C.companyNo}), ${C.registeredOffice}, is responsible for your personal data as the operator of ${C.brand}. For any privacy question or request, email ${mail}.</p>

<h2 id="collect">2. What we collect</h2>
<ul>
<li><b>Account details:</b> your email address, name, phone or WhatsApp number, and how you sign in (an email code, a passkey, or Google). We never see your Google password.</li>
<li><b>Order details:</b> the items, sizes and amounts you order, your city, the name of anyone collecting for you, messages about your order, and payment status and references. We never receive or store your full card number or security code.</li>
<li><b>Requests and messages:</b> what you tell us when you ask us to find an item, return something or contact us, including any photos you choose to send.</li>
<li><b>Shop statistics:</b> counts of how often products are viewed, saved or added to a bag, and the words people search for. We keep these as totals so we can decide which products to stock; they do not identify you.</li>
<li><b>Technical data:</b> your IP address and basic device and browser information, used briefly for security, fraud prevention and to stop abuse such as repeated sign-in attempts.</li>
</ul>

<h2 id="device">3. What stays on your device</h2>
<p>Your bag, saved items, region and currency, fit profile, settings, and any photo or video you use in the Mirror fitting room are kept in your browser’s storage on your device. Mirror photos and videos are not sent to us. Clearing your browser data removes them.</p>

<h2 id="use">4. Why we use your data</h2>
<ul>
<li>To take, deliver and support your order, including payments, updates, returns and refunds (to perform our contract with you).</li>
<li>To keep the shop secure, prevent fraud and improve which products we offer (our legitimate interests).</li>
<li>To send you price-drop alerts, offers or news, only if you ask for them; you can stop them at any time (your consent).</li>
<li>To keep tax and accounting records and meet other legal duties (legal obligation).</li>
</ul>

<h2 id="share">5. Who we share it with</h2>
<p>We share only what each one needs to serve you:</p>
<ul>
<li><b>Payment providers</b> that process mobile money and card payments on their own secure pages.</li>
<li><b>Delivery partners and pickup points</b> in Türkiye, Malawi and Zimbabwe, who receive your name, phone number, city and order number to deliver your order.</li>
<li><b>Service providers</b> that run the site and our messages: Cloudflare (hosting and security), our email delivery provider, and WhatsApp (Meta) when you message us there or ask for updates there.</li>
<li><b>Sign-in providers</b> such as Google, only if you choose to sign in with them.</li>
<li><b>Authorities</b>, where the law requires it.</li>
</ul>
<p>We never sell your personal data and we do not share it for advertising.</p>

<h2 id="transfers">6. International transfers</h2>
<p>We operate between Malawi, Zimbabwe and Türkiye, and some of our service providers process data in other countries. When your data moves between countries, we share only what is needed and use providers that protect it with appropriate safeguards.</p>

<h2 id="keep">7. How long we keep it</h2>
<ul>
<li>Order, payment and accounting records: for as long as tax and accounting laws require, then deleted or anonymised.</li>
<li>Your account: until you delete it. You can delete it in Account settings or by emailing us.</li>
<li>Security logs: for a short period, usually no more than a few weeks.</li>
</ul>

<h2 id="security">8. How we protect it</h2>
<p>The site is served only over encrypted HTTPS connections. Payments happen on our payment providers’ secure pages. Sign-in uses one-time email codes, passkeys or Google, so we do not store passwords. Only team members who need it to handle your order can see your details.</p>

<h2 id="rights">9. Your rights</h2>
<p>You can ask to see, correct or delete your personal data, to receive a copy of it, to object to or restrict how we use it, and to withdraw consent at any time. Email ${mail}; we reply within one working day and complete requests within 30 days. If you are not happy with our answer, you can complain to the data protection authority in your country.</p>

<h2 id="cookies">10. Cookies and browser storage</h2>
<p>We do not use advertising or tracking cookies. We use one essential cookie to keep you signed in, browser storage on your device for your bag and settings, and Cloudflare may set essential security cookies to block malicious traffic. If you choose to sign in with Google, Google sets its own cookies under its own policy. If we ever add analytics or marketing cookies, we will ask for your consent first and update this policy.</p>

<h2 id="children">11. Children</h2>
<p>The shop is not intended for children under 13, and we do not knowingly collect their personal data. If you think a child has given us personal data, contact us and we will delete it.</p>

<h2 id="changes">12. Changes to this policy</h2>
<p>We may update this policy. The effective date at the top shows when the current version started.</p>

<h2 id="contact">13. Contact</h2>
${idBlock()}`
  },

  contact: {
    title: 'Contact us',
    desc: `Contact ${C.brand} (${C.legalName}) about orders, payments, delivery, returns or complaints.`,
    body: `
<p class="lead">Reach us about orders, payments, delivery, returns, privacy or complaints. We reply within one working day.</p>
<div class="cta"><a class="btn" href="mailto:${C.email}">Email ${C.email}</a><a class="btn sec" href="https://wa.me/${C.whatsapp.replace(/\D/g, '')}" rel="noopener">WhatsApp ${C.whatsapp}</a></div>
${idBlock()}
<h2 id="returns">Returns and cancellations</h2>
<p>Send cancellation and return notices to the email address or WhatsApp number above, with your order number. See our ${RF}.</p>
<h2 id="security">Stay safe</h2>
<p>We will never ask for your card number, PIN, password or one-time codes by message, phone or email. Messages from us always include your order number and only come from ${C.whatsapp} or ${C.email}.</p>`
  },

  about: {
    title: 'About us',
    desc: `${C.brand} is an online shop operated by ${C.legalName}, bringing fashion, home and beauty from Istanbul to Malawi and Zimbabwe.`,
    body: `
<p class="lead">${C.brand} is an online retailer of clothing, shoes, bags, home textiles, beauty and everyday products from Türkiye, for customers in Malawi and Zimbabwe.</p>
<h2 id="how">How it works</h2>
<ol>
<li>You order on ${C.domain} and see the full price, including delivery to your city, before you pay.</li>
<li>We pack your order from our stock in ${C.operations}, or reserve the items for you, and check and photograph every item before it ships.</li>
<li>Orders fly on weekly air cargo shipments to Malawi and Zimbabwe, and we handle customs.</li>
<li>You collect from our pickup point in your city, or we arrange delivery to your door where we offer it.</li>
</ol>
<h2 id="sell">What we sell</h2>
<p>New clothing, modest wear, shoes, bags, accessories, home textiles and kitchenware, beauty and personal care, kids’ items, and phone and car accessories. Every item is new, and we check and photograph each order before it ships. We do not sell counterfeit or replica goods, weapons, medicines, tobacco, or adult products.</p>
<h2 id="who">Who runs ${C.brand}</h2>
<p>${C.brand} is operated by ${C.legalName}, a company incorporated in Malawi.</p>
${idBlock()}
<h2 id="policies">Our policies</h2>
<p>${T} · ${RF} · ${SH} · ${PR} · ${CT}</p>`
  }
};

const CSS = `:root{--ink:#14181F;--soft:#55606E;--line:#E4E7EC;--bg:#F7F8FA;--card:#fff;--acc:#2350D8}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;font:16px/1.65 "Figtree","Segoe UI",system-ui,-apple-system,sans-serif;color:var(--ink);background:var(--bg)}
a{color:var(--acc)}
.top{position:sticky;top:0;z-index:5;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.top .in{max-width:860px;margin:0 auto;padding:12px 20px;display:flex;align-items:center;gap:12px}
.brand{font:800 20px/1 "Bricolage Grotesque","Avenir Next","Segoe UI",system-ui,sans-serif;color:var(--ink);text-decoration:none;letter-spacing:-.01em}
.brand b{color:var(--acc)}
.back{margin-left:auto;font-size:14px;text-decoration:none;font-weight:600}
main{max-width:860px;margin:0 auto;padding:28px 20px 40px}
.doc{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:28px clamp(18px,4vw,40px)}
h1{font:800 clamp(26px,4vw,36px)/1.15 "Bricolage Grotesque","Avenir Next","Segoe UI",system-ui,sans-serif;margin:0 0 6px;letter-spacing:-.015em}
.upd{margin:0 0 22px;color:var(--soft);font-size:14px}
.lead{font-size:17px}
h2{font-size:18px;margin:26px 0 8px;scroll-margin-top:80px}
p,li{color:#2A313C}ul,ol{padding-left:22px}li{margin:4px 0}
.kv{display:grid;grid-template-columns:max-content 1fr;gap:6px 18px;margin:12px 0;padding:14px 16px;border-radius:14px;background:var(--bg);border:1px solid var(--line);font-size:15px}
.kv dt{color:var(--soft)}.kv dd{margin:0;font-weight:600;word-break:break-word}
.sum{margin:0 0 8px;padding:14px 18px;border-radius:14px;background:#EEF3FF;border:1px solid #D6E0FB}.sum ul{margin:6px 0 0}
.cta{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}.btn{display:inline-block;padding:11px 18px;border-radius:999px;background:var(--acc);color:#fff;text-decoration:none;font-weight:700}.btn.sec{background:#fff;color:var(--ink);border:1px solid var(--line)}
footer{max-width:860px;margin:0 auto;padding:0 20px 40px;font-size:13.5px;color:var(--soft)}
footer p{color:var(--soft);margin:0 0 8px}
.links{display:flex;flex-wrap:wrap;gap:6px 16px;margin-bottom:14px}.links a{color:var(--soft);text-decoration:none}.links a:hover,.links a[aria-current]{color:var(--ink);text-decoration:underline}
.entity{line-height:1.55}
@media(max-width:560px){.kv{grid-template-columns:1fr;gap:2px}.kv dd{margin-bottom:8px}}
body.embed .top,body.embed footer{display:none}body.embed main{padding:14px}body.embed .doc{border:0;padding:6px 4px}
@media print{.top,footer{display:none}.doc{border:0}}`;

// the same footer as every other page of the shop: policy links, the company, how to reach us
export const policyFooter = cur => `<footer>
<nav class="links" aria-label="Policies">${POLICIES.map(([s, n]) => `<a href="/${s}"${s === cur ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
<p class="entity">${esc(entityLine())}</p>
<p>Email ${mail} · Phone and WhatsApp ${tel} · ${C.domain}</p>
<p>We never ask for your card number, PIN or password by message.</p>
<p>© ${C.policiesEffective.slice(-4)} ${C.legalName}. All rights reserved.</p>
</footer>`;

const orgLd = () => ({
  '@context': 'https://schema.org', '@type': 'Organization', name: C.brand, legalName: C.legalName, url: C.site + '/', email: C.email, telephone: C.phone.replace(/\s/g, ''),
  identifier: { '@type': 'PropertyValue', propertyID: 'Malawi company number', value: C.companyNo },
  address: { '@type': 'PostalAddress', streetAddress: 'Mtawali Properties, Plot No. 188, Kalulu Ring Road, Area 47', addressLocality: 'Lilongwe', addressCountry: 'MW' }
});

export function page(slug) {
  const p = PAGES[slug], url = `${C.site}/${slug}`;
  const ld = slug === 'about' || slug === 'contact' ? `<script type="application/ld+json">${JSON.stringify(orgLd()).replace(/</g, '\\u003c')}</script>` : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)} | ${C.brand}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow">
<meta property="og:type" content="website"><meta property="og:site_name" content="${C.brand}"><meta property="og:title" content="${esc(p.title)} | ${C.brand}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}">
<link rel="icon" href="/img/icon/icon.svg" type="image/svg+xml"><link rel="icon" href="/img/icon/icon-32.png" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#ffffff">${ld}
<style>${CSS}</style></head><body>
<header class="top"><div class="in"><a class="brand" href="/">Nyasa<b>202</b></a><a class="back" href="/">← Back to the shop</a></div></header>
<main><article class="doc">
<h1>${esc(p.title)}</h1>
<p class="upd">Effective date: <time datetime="${C.policiesEffectiveIso}">${C.policiesEffective}</time> · Last updated: <time datetime="${C.policiesEffectiveIso}">${C.policiesEffective}</time></p>
${p.body.trim()}
</article></main>
${policyFooter(slug)}
<script src="/policy.js"></script>
</body></html>
`;
}

// public/seller.js: the same details for the shop's own footer, checkout and the older legal pages
export function sellerJs() {
  const S = {
    name: '', brand: C.brand, legalName: C.legalName, legalForm: C.legalForm, companyNo: C.companyNo, incorporated: C.incorporated,
    registeredOffice: C.registeredOffice, operations: C.operations, address: C.registeredOffice, phone: C.phone, whatsapp: C.whatsapp,
    email: C.email, domain: C.domain, taxNo: C.tin, entity: entityLine(), hours: C.hoursTr, hoursEn: C.hoursEn,
    // the older Turkish documents keep their own date; the policies' effective date is recorded with each order
    updated: '7 Aralık 2026', updatedEn: '7 December 2026', policiesEffective: C.policiesEffective, policies: POLICIES
  };
  return `/* Nyasa202 shop details, written by tools/build-policies.mjs from src/company.js: edit that file, not this one.
   Every legal page, the shop footer and checkout read from here.
   Corporate TIN: pending registration; taxNo stays empty (and hidden) until it is issued. */
window.SELLER = ${JSON.stringify(S, null, 2)};
`;
}

export const SLUGS = Object.keys(PAGES);

// The Turkish documents written in early December stay online, marked as archived, with the same company
// footer as every other page. The parts between the <!--co--> and <!--arch--> markers are rewritten each run.
export const TR_PAGES = ['hakkimizda', 'iletisim', 'teslimat-kosullari', 'iptal-ve-iade-kosullari', 'guvenli-odeme', 'mesafeli-satis-sozlesmesi', 'on-bilgilendirme-formu', 'gizlilik-politikasi', 'kvkk-aydinlatma-metni', 'cerez-politikasi', 'uyelik-sozlesmesi'];
const trNotice = () => `<!--arch--><div class="arch" role="note"><b>Arşiv / Archived.</b> Bu Türkçe metinler artık güncel değildir. ${C.policiesEffective.replace(' December ', ' Aralık ')} tarihinden itibaren verilen siparişler için İngilizce ${T}, ${RF}, ${SH} ve ${PR} geçerlidir.<br><span lang="en">These Turkish documents are no longer current. Orders placed from ${C.policiesEffective} are covered by our ${T}, ${RF}, ${SH} and ${PR}.</span></div><!--/arch-->`;
const trFooter = () => `<!--co--><nav class="links" aria-label="Policies">${POLICIES.map(([sl, n]) => `<a href="/${sl}">${n}</a>`).join('')}</nav>
<p class="entity">${esc(entityLine())}</p>
<p>Email ${mail} · Phone and WhatsApp ${tel} · ${C.domain}</p>
<p>© ${C.policiesEffective.slice(-4)} ${C.legalName}</p><!--/co-->`;
const ARCH_CSS = '.arch{margin:0 0 18px;padding:12px 14px;border-radius:12px;background:#FFF6DB;border:1px solid #F1DC9C;font-size:14.5px;color:#4A3B00}.arch a{color:#4A3B00;font-weight:700}footer .entity{line-height:1.55}';
// the payment return page: a short version of the same footer
export const paidPage = html => html.replace(/<!--co-->[\s\S]*?<!--\/co-->/, `<!--co--><footer class="pf"><nav>${POLICIES.filter(([sl]) => sl !== 'about').map(([sl, n]) => `<a href="/${sl}">${n}</a>`).join(' · ')}</nav><p>${esc(entityLine())}</p><p>${mail} · ${tel}</p></footer><!--/co-->`);
export function trPage(html) {
  let h = html;
  if (!h.includes('<!--arch-->')) h = h.replace('<article class="doc">', '<article class="doc">\n<!--arch--><!--/arch-->');
  h = h.replace(/<!--arch-->[\s\S]*?<!--\/arch-->/, trNotice());
  if (!h.includes('<!--co-->')) h = h.replace(/<p>© 20\d\d Nyasa202 · Creative202<\/p>/, '<!--co--><!--/co-->');
  h = h.replace(/<!--co-->[\s\S]*?<!--\/co-->/, trFooter());
  h = h.replace('<meta name="robots" content="index,follow">', '<meta name="robots" content="noindex,follow">');
  if (!h.includes('.arch{')) h = h.replace('</style>', ARCH_CSS + '\n</style>');
  return h;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../public/', import.meta.url));
  for (const s of SLUGS) writeFileSync(root + s + '.html', page(s));
  for (const s of TR_PAGES) { const f = root + s + '.html'; writeFileSync(f, trPage(readFileSync(f, 'utf8'))); }
  writeFileSync(root + 'paid.html', paidPage(readFileSync(root + 'paid.html', 'utf8')));
  writeFileSync(root + 'seller.js', sellerJs());
  console.log('wrote', SLUGS.map(s => s + '.html').join(', '), 'and seller.js; updated', TR_PAGES.length, 'Turkish pages and paid.html');
}
