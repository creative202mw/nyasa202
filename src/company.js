// The legal identity behind Nyasa202: one place for every footer, legal page and server-rendered page.
// tools/build-policies.mjs writes public/seller.js and the English policy pages from this file, and the
// worker's server-rendered pages (src/seo.js) import it directly. Change it here, then run:
//   node tools/build-policies.mjs
//
// Source documents: Certificate of Incorporation (Registrar of Companies, Blantyre, 2 October 2026) and the
// company's tenancy agreement for its registered office.
//
// TAX: the corporate TIN is pending registration with the Malawi Revenue Authority. Add it below as `tin`
// once it is issued. Until then nothing is shown: no placeholder, and never a director's personal TIN.
//
// PRIVACY: directors' and shareholders' names, personal emails, phone numbers and personal TINs from the
// registration forms stay out of the public site.

export const COMPANY = {
  legalName: 'CREATIVE202 LTD',
  legalForm: 'Private Limited by Shares',
  companyNo: 'COY-Q4AFVVE',
  incorporated: 'incorporated in Malawi under the Companies Act, No. 15 of 2013',
  incorporatedOn: '2 October 2026',
  registeredOffice: 'Mtawali Properties, Plot No. 188, Kalulu Ring Road, Area 47, Lilongwe, Malawi',
  operations: 'Istanbul, Türkiye', // where orders are bought, checked and packed; city only on purpose
  brand: 'Nyasa202',
  domain: 'www.creativeincmw.com',
  site: 'https://www.creativeincmw.com',
  email: 'creative202mw@gmail.com',
  phone: '+90 538 959 89 77', // support line; the same number takes WhatsApp
  whatsapp: '+90 538 959 89 77',
  hoursEn: 'Every day, 9am to 9pm Istanbul time (GMT+3)',
  hoursTr: 'Her gün 09:00–21:00 (İstanbul saati)',
  tin: '', // pending: see TAX above
  policiesEffective: '20 December 2026',
  policiesEffectiveIso: '2026-12-20'
};

// the English policy pages, in footer order
export const POLICIES = [
  ['terms', 'Terms of Sale'],
  ['privacy', 'Privacy Policy'],
  ['refund-policy', 'Refund and Returns Policy'],
  ['shipping-policy', 'Shipping and Customs Policy'],
  ['contact', 'Contact us'],
  ['about', 'About us']
];

// one line naming the company, used in every footer
export const entityLine = (c = COMPANY) =>
  `${c.brand} is operated by ${c.legalName} (${c.legalForm}), Company No. ${c.companyNo}, ${c.incorporated}. Registered office: ${c.registeredOffice}. Operations: ${c.operations}.`;
