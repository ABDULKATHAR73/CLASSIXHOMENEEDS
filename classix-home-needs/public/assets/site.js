/* ---------- Smooth engine (v3.6): ALL effects stay ON. They are made cheap instead:
   - animations run only for boxes/sections that are on screen, and pause while the page is being scrolled
   - the running-light border is drawn for at most 8 boxes at a time (the ones nearest the middle of the screen)
   - emergency only: if the screen is really slow (<30 fps for 1.5 s) the heavy extras are dropped. ?perf=lite / ?perf=full to test. */
(function () {
  try {
    var R = document.documentElement, m = /[?&]perf=(lite|full)/.exec(location.search);
    R.dataset.perf = m ? m[1] : 'full';
    if (m || !window.requestAnimationFrame) return;
    var n = 0, t0 = 0, go = function (t) { if (document.hidden) { n = 0; t0 = 0; return requestAnimationFrame(go); } if (!t0) t0 = t; n++; if (t - t0 < 1500) return requestAnimationFrame(go); /* v2.5: the automatic 'lite' switch is gone - it switched every glow light off for good when a phone was busy loading. Only ?perf=lite does it now. */ };
    addEventListener('load', function () { setTimeout(function () { requestAnimationFrame(go); }, 1500); });
  } catch (e) { /* speed help only */ }
  /* pause endless animations of sections that are off screen, and everything decorative while scrolling */
  try {
    if (!window.IntersectionObserver) return;
    var R2 = document.documentElement, ioOff = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('cx-off', !e.isIntersecting); }); }, { rootMargin: '120px 0px' });
    var seen = new WeakSet(), scan = function () { document.querySelectorAll('#site > *, .sec, .strip, .hero, footer').forEach(function (el) { if (!seen.has(el)) { seen.add(el); ioOff.observe(el); } }); };
    var tm = 0, later = function () { clearTimeout(tm); tm = setTimeout(scan, 250); };
    new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
    /* v2.4.4: endless animations are never paused for scrolling any more (and no class toggle on <html> = less work per scroll) */
    document.addEventListener('DOMContentLoaded', later);
  } catch (e) { /* speed help only */ }
})();
/* Classix Home Needs – customer website (Tamil + English). Content comes from the server on every page load. */
(() => {
'use strict';
/* v2.4.0: one cheap class instead of the heavy body:has(.modal.open) selector (it made the product popup stutter) */
try { const Rt = document.documentElement, upd = () => Rt.classList.toggle('cx-modal', !!document.querySelector('.modal.open,.lb.open')); const mo = new MutationObserver(upd); const hook = () => document.querySelectorAll('.modal,.lb').forEach(m => { if (!m.__cxm) { m.__cxm = 1; mo.observe(m, { attributes: true, attributeFilter: ['class'] }); } }); hook(); new MutationObserver(hook).observe(document.documentElement, { childList: true, subtree: true }); } catch {}
/* Google Fonts are loaded without blocking the first paint (the loading screen is shown straight away); they switch on here. */
try { document.querySelectorAll('link[data-cxfont]').forEach(l => { l.media = 'all'; }); } catch {}
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let C = null, products = []; Object.defineProperty(window, '__cxC', { get: () => C });

/* ---------- icons ---------- */
const P = {
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>', clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-10 6L2 7"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  right: '<path d="m9 18 6-6-6-6"/>', left: '<path d="m15 18-6-6 6-6"/>', up: '<path d="m18 15-6-6-6 6"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  zin: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>', zout: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M8 11h6"/>',
  fb: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>', ig: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>',
  yt: '<path d="M22.5 6.4a2.8 2.8 0 0 0-2-2C18.8 4 12 4 12 4s-6.8 0-8.5.4a2.8 2.8 0 0 0-2 2C1 8.1 1 12 1 12s0 3.9.5 5.6a2.8 2.8 0 0 0 2 2C5.2 20 12 20 12 20s6.8 0 8.5-.4a2.8 2.8 0 0 0 2-2c.5-1.7.5-5.6.5-5.6s0-3.9-.5-5.6z"/><path d="m10 15 5-3-5-3z" fill="currentColor"/>',
  web: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>'
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const WA = '<svg class="i f" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8.200 8.200 0 0 1-4.200-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.100l-.8 1c-.1.200-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.2-.4.200-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.300-.2.300-.9.900-.9 2.200s.9 2.500 1.100 2.700c.1.200 1.800 2.800 4.400 3.900 1.600.7 2.300.8 3.100.6.500-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.2-.3-.2-.6-.4z"/></svg>';

/* ---------- helpers ---------- */
const bi = (ta, en) => ta && en ? `<span class="ta">${esc(ta)}</span> <span class="en">${esc(en)}</span>` : (ta ? `<span class="ta keep">${esc(ta)}</span>` : (en ? `<span class="en keep">${esc(en)}</span>` : ''));
const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
const U = {
  home: ['முகப்பு', 'Home'], products: ['பொருட்கள்', 'Products'], categories: ['வகைகள்', 'Categories'], rw: ['சில்லறை & மொத்தம்', 'Retail & Wholesale'],
  offers: ['சலுகைகள்', 'Offers'], gallery: ['கடை படங்கள்', 'Shop Gallery'], about: ['எங்களைப் பற்றி', 'About'], contact: ['தொடர்பு', 'Contact'],
  call: ['அழைக்க', 'Call Now'], wa: ['வாட்ஸ்அப்', 'WhatsApp Us'], visit: ['கடைக்கு வாருங்கள்', 'Visit Store'], details: ['விவரங்கள்', 'View Details'],
  enquire: ['விசாரிக்க', 'Enquire Now'], all: ['அனைத்தும்', 'All'], retail: ['சில்லறை', 'Retail'], wholesale: ['மொத்தம்', 'Wholesale'], general: ['பொதுவான', 'General'],
  viewProducts: ['அனைத்துப் பொருட்களையும் பார்க்க', 'View All Products'], retailBtn: ['சில்லறைப் பொருட்கள்', 'Retail Products'], whBtn: ['மொத்த விசாரணை', 'Wholesale Enquiry'],
  search: ['பொருளைத் தேடுங்கள்...', 'Search products...'], retailAv: ['சில்லறையில் கிடைக்கும்', 'Available in retail'], wholesaleAv: ['மொத்தத்தில் கிடைக்கும்', 'Available in wholesale'],
  notFound: ['பொருள் எதுவும் இல்லை', 'No products found'], directions: ['வழி காட்டு', 'Get Directions'], name: ['உங்கள் பெயர்', 'Your name'], phone: ['மொபைல் எண்', 'Mobile number'],
  msg: ['உங்கள் விசாரணை', 'Your message'], send: ['WhatsApp-ல் அனுப்புக', 'Send on WhatsApp'], quick: ['விரைவு இணைப்புகள்', 'Quick Links'], hours: ['கடை நேரம்', 'Store Timings'], address: ['முகவரி', 'Address'],
  ctaT: ['மொத்தமாக வாங்க வேண்டுமா?', 'Looking to buy in bulk?'], ctaS: ['சிறப்பு மொத்த விலைக்கு இன்றே தொடர்பு கொள்ளுங்கள்', 'Contact us today for special wholesale prices'], all2: ['அனைத்து சலுகைகள்', 'All offers'], askPrice: ['விலைக்கு விசாரிக்கவும்', 'Ask for price']
};
Object.assign(U, {
  backBtn: ['← திரும்ப', '← Back'], emailLbl: ['மின்னஞ்சல்', 'Email'], lastDay: ['இன்றே கடைசி நாள்!', 'Last day!'], daysLeft: ['இன்னும் {n} நாட்கள்', '{n} days left'], dayLeft: ['இன்னும் {n} நாள்', '{n} day left'],
  offerEnded: ['இந்தச் சலுகை முடிந்தது', 'This offer has ended'], offerPrice: ['சலுகை விலை', 'Offer price'], youSave: ['நீங்கள் சேமிப்பது', 'You save'], offerCount: ['சலுகையில் உள்ள பொருட்கள்', 'Products in this offer'],
  offerNow: ['இப்போது', 'Now'], offerOngoing: ['தொடர்கிறது', 'Ongoing'], offerPeriod: ['சலுகைக் காலம்', 'Offer period'], offerList: ['சலுகையில் உள்ள பொருட்கள்', 'What is in this offer'], offerIncl: ['உள்ளடக்கம்', "What's included"],
  offerDetails: ['சலுகை விவரங்கள்', 'Offer details'], enqOffer: ['இந்தச் சலுகையை விசாரிக்க', 'Enquire about this offer'], errName: ['பெயரை உள்ளிடவும்', 'Enter your name'], errPhone: ['சரியான 10 இலக்க எண்', 'Enter a valid 10-digit mobile number'], waOpening: ['WhatsApp திறக்கிறது…', 'Opening WhatsApp…'],
  eyCat: ['வகைகள்', 'Categories'], eyProd: ['பொருட்கள் காட்சி', 'Product Showcase'], eyRw: ['சில்லறை · மொத்தம்', 'Retail · Wholesale'], eyOffers: ['சலுகைகள்', 'Offers'], eyWhy: ['ஏன் நாங்கள்', 'Why us'], eyGal: ['படங்கள்', 'Gallery'], eyContact: ['வருகை தாருங்கள்', 'Visit us'], eyReviews: ['கருத்துகள்', 'Reviews'],
  reviewsTitle: ['வாடிக்கையாளர் கருத்துகள்', 'What Our Customers Say'], enqTitle: ['விசாரணை', 'Product Enquiry'], sendEnq: ['விசாரணை அனுப்புக', 'Send us an Enquiry'], photosSoon: ['படங்கள் விரைவில்', 'Photos coming soon'], viewOffer: ['சலுகை விவரங்கள்', 'View Offer Details'], oos: ['இருப்பு இல்லை', 'Out of stock'], writeReview: ["கருத்து எழுதுங்கள்", "Write a review"], rvAvg: ["சராசரி மதிப்பீடு", "Average rating"], rvCount: ["{n} கருத்துகள்", "{n} reviews"], rvCount1: ["1 கருத்து", "1 review"], rvYourName: ["உங்கள் பெயர்", "Your name"], rvYourRating: ["உங்கள் மதிப்பீடு", "Your rating"], rvYourText: ["உங்கள் கருத்து", "Your review"], rvSend: ["கருத்தை அனுப்புக", "Submit review"], rvFormTitle: ["உங்கள் அனுபவத்தைப் பகிருங்கள்", "Share your experience"], rvThanksPending: ["நன்றி! உங்கள் கருத்து சரிபார்ப்புக்குப் பிறகு இணையதளத்தில் தோன்றும்.", "Thank you! Your review will appear on the website after the shop approves it."], rvThanksLive: ["நன்றி! உங்கள் கருத்து இணையதளத்தில் சேர்க்கப்பட்டது.", "Thank you! Your review is now on the website."], rvErrName: ["பெயரை உள்ளிடவும் (2+ எழுத்துகள்)", "Enter your name (2+ letters)"], rvErrRating: ["நட்சத்திர மதிப்பீட்டைத் தேர்ந்தெடுக்கவும்", "Choose a star rating"], rvErrText: ["கருத்தை எழுதவும் (1–500 எழுத்துகள்)", "Write your review (1 to 500 letters)"], rvErrLinks: ["இணைப்புகளைச் சேர்க்க வேண்டாம்", "Please do not include web links"], rvErrLimit: ["நிறைய கருத்துகள் அனுப்பப்பட்டுள்ளன. பிறகு முயற்சிக்கவும்.", "Too many reviews sent. Please try again later."], rvErr: ["அனுப்ப முடியவில்லை. மீண்டும் முயற்சிக்கவும்.", "Could not send. Please try again."], rvShopReply: ["கடையின் பதில்", "Reply from the shop"], rvMore: ["மேலும் கருத்துகள்", "Show more reviews"], rvNone: ["இன்னும் கருத்துகள் இல்லை. முதல் கருத்தை நீங்கள் எழுதுங்கள்!", "No reviews yet. Be the first to write one!"]
});
Object.assign(U, {
  viewAllOffers: ['மேலும் ஆஃபர்கள் பார்க்க', 'View All Offers'], offersAllTitle: ['அனைத்து ஆஃபர்கள்', 'All Offers'], totalOffers: ['மொத்த ஆஃபர்கள்', 'Total Offers'],
  productsIncluded: ['{n} பொருட்கள் இந்த ஆஃபரில்', '{n} Products Included'], offerWhat: ['இந்த ஆஃபரில் என்னென்ன பொருட்கள்?', "What's included in this offer?"],
  offerTotalProducts: ['மொத்த பொருட்கள்', 'Total Products'], specialPrice: ['சிறப்பு விலை', 'Special Price'], totalLbl: ['மொத்தம்', 'Total'],
  closeBtn: ['மூடு', 'Close'], seeMoreImg: ['மேலும் படங்கள்', 'See More Images'], totalImages: ['மொத்த படங்கள்', 'Total Images'], galAllTitle: ['கடை படங்கள்', 'Shop Gallery'],
  seeAllReviews: ['அனைத்து விமர்சனங்கள்', 'See All Reviews'], totalReviews: ['மொத்த விமர்சனங்கள்', 'Total Reviews'], rvAllTitle: ['வாடிக்கையாளர் கருத்துகள்', 'Customer Reviews'],
  backWeb: ['முகப்புப் பக்கத்திற்குத் திரும்ப', 'Back to Website'], pdfLbl: ['PDF கோப்பு', 'PDF file'], productsWord: ['பொருட்கள்', 'Products']
});
Object.assign(U, Object.fromEntries(Object.entries({ view: ['சலுகையைப் பார்க்க', 'View offer'], items: ['பொருட்கள்', 'items'], inc: ['இந்தச் சலுகையில்', "What's inside"], price: ['சிறப்பு விலை', 'Special price'], save: ['சேமிப்பு', 'You save'], ends: ['சலுகை முடிய', 'Offer ends in'], d: ['நாள்', 'Days'], h: ['மணி', 'Hrs'], m: ['நிமி', 'Min'], s: ['வினா', 'Sec'], from: ['தொடக்கம்', 'Starts'], till: ['முடிவு', 'Ends'], terms: ['நிபந்தனைகள்', 'Terms & conditions'], more: ['சலுகை விவரங்கள்', 'Offer details'], photos: ['படங்கள்', 'Photos'], enq: ['இந்தச் சலுகை பற்றி விசாரிக்க', 'Enquire about this offer'], ended: ['இந்தச் சலுகை முடிந்துவிட்டது', 'This offer has ended'], soon: ['விரைவில் தொடங்கும்', 'Starting soon'] }).map(([k, v]) => ['of_' + k, v])));
Object.assign(U, {
  prodAllTitle: ['அனைத்துப் பொருட்கள்', 'All Products'], totalProducts: ['மொத்த பொருட்கள்', 'Total Products'],
  exitTitle: ['இணையதளத்தை விட்டு வெளியேறவா?', 'Leave the website?'], exitText: ['பொருட்களையும் சலுகைகளையும் தொடர்ந்து பாருங்கள்.', 'Keep browsing our products and special offers.'],
  exitStay: ['இங்கேயே இருக்கிறேன்', 'Stay here'], exitGo: ['வெளியேறு', 'Exit'], exitHint: ['மீண்டும் Back அழுத்தினால் வெளியேறும்', 'Press Back again to exit'], offerTap: ['தொட்டுப் பார்க்க', 'Tap to see']
});
const U0 = JSON.parse(JSON.stringify(U));
function applyLabels() { for (const k in U0) U[k] = U0[k].slice(); const L = C.site.labels; if (L && typeof L === 'object') for (const k in L) if (U[k] && Array.isArray(L[k])) { if (String(L[k][0] || '').trim()) U[k][0] = String(L[k][0]).trim(); if (String(L[k][1] || '').trim()) U[k][1] = String(L[k][1]).trim(); } }
const u = k => bi(U[k][0], U[k][1]);
let NAV = [];
const DEF_MENU = ['home', 'products', 'categories', 'rw', 'offers', 'gallery', 'about', 'contact'];
const DEF_SECS = ['stats', 'strips', 'categories', 'products', 'rw', 'offers', 'why', 'gallery', 'about', 'testimonials', 'contact', 'cta'];
function buildNav() {
  const saved = Array.isArray(C.site.menu) && C.site.menu.length ? C.site.menu : DEF_MENU.map(id => ({ id, show: true }));
  NAV = saved.filter(m => m && m.show !== false).map(m => { const b = U[m.id]; return [m.id, okLink(m.link || '#' + m.id), bi(m.ta || (b && b[0]) || '', m.en || (b && b[1]) || '')]; });
}
const secOrder = () => { const out = [], seen = new Set(), known = new Set(DEF_SECS); for (const x of (Array.isArray(C.site.sections) ? C.site.sections : [])) if (x && known.has(x.id) && !seen.has(x.id)) { seen.add(x.id); if (x.show !== false) out.push(x.id); } for (const id of DEF_SECS) if (!seen.has(id)) out.push(id); return out; };
const S = k => C.site[k] || '';
const DEFAULT_LOGO = '/uploads/classix-logo-v3.png';
const LOGO = () => C.site.logo || DEFAULT_LOGO;
const sb = k => bi(S(k + 'Ta'), S(k + 'En'));
const cc = () => String(C.shop.countryCode || '91').replace(/\D/g, '') || '91';
const intl = raw => { raw = String(raw || '').trim(); const d = raw.replace(/\D/g, ''); if (!d) return ''; if (raw.startsWith('+') || d.length > 10) return d; return cc() + d.slice(-10); };
const waNum = () => intl(C.shop.whatsapp) || intl((C.shop.phones || [])[0]);
const waLink = msg => `https://wa.me/${waNum()}?text=${encodeURIComponent(msg || S('waMessage'))}`;
const telLink = n => { const d = intl(n || (C.shop.phones || [])[0]); return d ? 'tel:+' + d : '#contact'; };
const mailLink = e => 'mailto:' + String(e || '').trim();
const mapSearch = () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(C.shop.mapQuery)}`;
const normLink = l => { l = String(l || '').trim(); const m = l.match(/^#\/([^/?#]*)/); if (!m) return l; return ({ products: '#products', 'retail-wholesale': '#rw', rw: '#rw', contact: '#contact', gallery: '#gallery', about: '#about', offers: '#offers', categories: '#categories', home: '#home' })[m[1]] || '#home'; };
const okLink = l => { l = normLink(l); return /^(https?:|tel:|mailto:|#|\/)/i.test(l) ? l : '#home'; };
const hrefAttr = l => /^https?:/i.test(String(l).trim()) ? `href="${esc(okLink(l))}" target="_blank" rel="noopener"` : `href="${esc(okLink(l || '#home'))}"`;
const catOf = id => C.categories.find(c => c.id === id);
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 3000); };
const isPdf = u => /\.pdf($|\?)/i.test(String(u || ''));
const vidSound = u => /[?&]snd=1\b/.test(String(u || ''));
/* sound rule: a video is silent and shows NO sound control unless the admin switched Sound ON for that video */
const applySnd = (v, src) => { if (!v) return; const on = vidSound(src || v.getAttribute('src')); v.classList.toggle('nosnd', !on); v.muted = !on; if (!v.__snd) { v.__snd = 1; v.addEventListener('volumechange', () => { if (v.classList.contains('nosnd') && !v.muted) v.muted = true; }); } };
const sndBtn = (v, host) => { if (!v || !host || v.__btn) return null; const b = v.__btn = document.createElement('button'); b.type = 'button'; b.className = 'cx-snd'; b.setAttribute('aria-label', 'Sound'); host.appendChild(b); const sync = () => { const on = vidSound(v.getAttribute('src')); b.hidden = !on; b.textContent = v.muted ? '🔇' : '🔊'; }; b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); v.muted = !v.muted; if (!v.muted) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } sync(); }); v.addEventListener('volumechange', sync); v.addEventListener('playing', sync); sync(); return sync; };
const isVid = u => /\.(mp4|webm|mov)($|\?)/i.test(String(u || ''));
const vidThumb = src => `<video class="cxv" src="${esc(src)}#t=0.5" muted playsinline webkit-playsinline disablepictureinpicture preload="metadata" aria-hidden="true"></video><i class="vplay" aria-hidden="true">▶</i>`;
const PLY_I = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>', on: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>', off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm15.6 3 2.1-2.1-1.4-1.4-2.1 2.1-2.1-2.1-1.4 1.4 2.1 2.1-2.1 2.1 1.4 1.4 2.1-2.1 2.1 2.1 1.4-1.4z"/></svg>', fs: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h5v2H7v3H5zm9 0h5v5h-2V7h-3zM5 14h2v3h3v2H5zm12 3v-3h2v5h-5v-2z"/></svg>' };
window.cxPLY = PLY_I; window.cxVidSound = vidSound;
const plyUi = () => `<button type="button" class="cxp-big cxp-ui" data-cxp="pp" aria-label="Play">${PLY_I.play}</button><div class="cxp-bar cxp-ui"><button type="button" class="cxp-b" data-cxp="pp" aria-label="Play / Pause">${PLY_I.play}</button><span class="cxp-t">0:00</span><input class="cxp-seek" type="range" min="0" max="1000" step="1" value="0" aria-label="Seek"><span class="cxp-t cxp-d">0:00</span><button type="button" class="cxp-b" data-cxp="snd" aria-label="Sound">${PLY_I.off}</button><button type="button" class="cxp-b" data-cxp="fs" aria-label="Full screen">${PLY_I.fs}</button></div>`;
const player = (src, extra = '') => `<div class="cxp ${extra}"><video src="${esc(src)}" ${vidSound(src) ? '' : 'muted'} loop playsinline webkit-playsinline disablepictureinpicture preload="metadata"></video>${plyUi()}</div>`;
const img = (src, alt, extra = '') => isVid(src) ? vidThumb(src) : isPdf(src) ? `<span class="pdfi" role="img" aria-label="PDF"><b>📄</b>PDF</span>` :  `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" ${extra}>`;
/* fade images in once loaded (no inline handlers, so a strict Content-Security-Policy works) */
document.addEventListener('load', e => { if (e.target && e.target.tagName === 'IMG') e.target.classList.add('in'); }, true);
const markLoaded = () => $$('img').forEach(i => { if (i.complete && i.naturalWidth) i.classList.add('in'); });
const sec = (id, head, body, cls = '') => `<section class="sec ${cls}" id="${id}"><div class="wrap">${head}${body}</div></section>`;
const head = (t, s, eyebrow = '') => `<div class="sec-head" data-r="up">${eyebrow ? `<span class="eyebrow">${U[eyebrow] ? bi(U[eyebrow][0], U[eyebrow][1]) : esc(eyebrow)}</span>` : ''}<h2>${t}</h2>${s ? `<p>${s}</p>` : ''}</div>`;
const btn = (cls, href, inner, attrs = '') => `<a class="btn ${cls}" ${hrefAttr(href)} ${attrs}><span class="t">${inner}</span></a>`;
const waBtn = (cls = '', msg, inner) => `<a class="btn wa ${cls}" href="${waLink(msg)}" target="_blank" rel="noopener">${WA}<span class="t">${inner || u('wa')}</span></a>`;
const callBtn = (cls = 'dark', n) => `<a class="btn ${cls}" href="${telLink(n)}">${ico('phone')}<span class="t">${u('call')}</span></a>`;
const money = n => '₹' + Number(n).toLocaleString('en-IN');

/* ---------- shell ---------- */
function shell() {
  const s = C.shop;
  const links = NAV.map(([k, h, l]) => `<a href="${h}" data-nav="${k}">${l}</a>`).join('');
  $('#site').innerHTML = `
  ${anncHtml()}
  ${festBar()}
  <header class="top ${S('uiHdrLayout') === 'together' ? '' : 'hl-split'}" id="top"><div class="wrap nav">
    <a class="brand ${C.site.uiNameShow === false ? 'notext' : ''}" href="#home" aria-label="Home"><span class="logo img"><img src="${esc(LOGO())}" alt="${esc(s.name)} ${esc(s.nameTa || '')} logo – ${esc(s.city || '')}" width="160" height="88" decoding="async" fetchpriority="high"></span><span class="brand-t">${s.est && C.site.estShow !== false ? `<small>${esc(C.shop.estLabel || 'EST.')} ${esc(s.est)}</small>` : ''}<b>${esc(s.name)}</b><span class="ta keep">${esc(s.nameTa || '')}</span></span></a>
    <nav class="links" aria-label="Main">${links}</nav>
    ${C.site.langBtn !== false ? '<button class="pill" id="langBtn" aria-label="Language"></button>' : ''}
    ${C.site.callPill !== false && s.phones[0] ? `<a class="pill call hide-sm" href="${telLink()}">${ico('phone')}<span>${esc(s.phones[0])}</span></a>` : ''}
    <button class="burger" id="burger" aria-label="Menu"><span></span></button>
  </div>
    <nav class="qnav" aria-label="Quick menu">${NAV.map(([k, h, l]) => `<a href="${h}" data-nav="${k}">${l}</a>`).join('')}</nav></header>
  <div class="drawer"><div class="bg" id="dbg"></div><nav>
    <div class="dh"><b style="font-family:var(--font-en-head);font-size:20px;color:var(--brown)">${esc(s.name)}</b><button class="burger" id="dclose" aria-label="Close">${ico('x')}</button></div>
    ${NAV.map(([k, h, l], i) => `<a class="l" href="${h}" data-nav="${k}" style="--i:${i}"><span>${l}</span>${ico('right')}</a>`).join('')}
    <div class="dc">${callBtn('dark')}${waBtn()}${btn('line', mapSearch(), u('visit'))}</div>
  </nav></div>
  <main id="view">${page()}</main>
  <footer class="foot" id="foot">${footer()}</footer>
  <div class="fab ${S('uiFabLabel') ? 'lbl' : ''} ${C.site.waPos === 'left' ? 'left' : ''}">${S('waButton') ? `<a class="wa" href="${S('waButtonMode') === 'group' && waGroupUrl() ? esc(waGroupUrl()) : waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp">${WA}<span>${esc(S('waLabel') || 'WhatsApp')}</span></a>` : ''}<button class="up" id="toTop" aria-label="Top">${ico('up')}</button></div>
  <div class="modal" id="enqModal"><div class="bg" data-close></div><div class="box"><button class="x" data-close aria-label="Close">${ico('x')}</button><div id="enqBody"></div></div></div>
  <div class="modal" id="rvModal"><div class="bg" data-close></div><div class="box"><button class="rv-back" data-close aria-label="Back">←</button><button class="x" data-close aria-label="Close">${ico('x')}</button><div id="rvBody"></div></div></div>
  <div class="modal" id="pModal"><div class="bg" data-close></div><div class="box wide"><div id="pBody"></div></div></div>
  <div class="lb" id="lb" aria-modal="true" role="dialog">
    <div class="lb-top"><span class="lb-count" id="lbCount"></span><div class="lb-tools"><button class="lb-b" id="lbZi" aria-label="Zoom in">${ico('zin')}</button><button class="lb-b" id="lbZo" aria-label="Zoom out">${ico('zout')}</button><button class="lb-b" id="lbX" aria-label="Close">${ico('x')}</button></div></div>
    <div class="lb-stage" id="lbStage"><button class="lb-nav p" id="lbP" aria-label="Previous">${ico('left')}</button><img class="lb-img" id="lbImg" alt="" draggable="false"><div class="cxp lb-cxp" hidden><video class="lb-vid" id="lbVid" loop playsinline webkit-playsinline disablepictureinpicture></video>${plyUi()}</div><button class="lb-nav n" id="lbN" aria-label="Next">${ico('right')}</button></div>
    <div class="lb-cap" id="lbCap"></div>
  </div>`;
  langLabel();
  $('#burger').onclick = () => document.body.classList.toggle('menu-open');
  $('#dbg').onclick = $('#dclose').onclick = () => document.body.classList.remove('menu-open');
  $('.drawer').addEventListener('click', e => { if (e.target.closest('a')) document.body.classList.remove('menu-open'); });
  if ($('#langBtn')) $('#langBtn').onclick = () => { const o = ['both', 'ta', 'en']; const n = o[(o.indexOf(document.body.dataset.lang) + 1) % 3]; document.body.dataset.lang = n; try { localStorage.setItem('cx-lang', n); } catch {} langLabel(); };
  $('#toTop').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
  $$('[data-close]').forEach(b => b.onclick = closeModals);
  initLightbox();
}
function langLabel() { const l = document.body.dataset.lang; if (!$('#langBtn')) return; $('#langBtn').innerHTML = `<b style="font-family:var(--font-ta)">${l === 'en' ? 'EN' : l === 'ta' ? 'தமிழ்' : 'த | EN'}</b>`; }
function creditHtml() {
  if (C.site.creatorShow === false || !S('creatorName')) return '';
  const label = bi(S('creatorLabelTa'), S('creatorLabelEn') || 'Website created by');
  const nm = /^https?:\/\//i.test(S('creatorLink')) ? `<a href="${esc(S('creatorLink'))}" target="_blank" rel="noopener">${esc(S('creatorName'))}</a>` : esc(S('creatorName'));
  const ph = S('creatorPhone') ? ` · <a href="${telLink(S('creatorPhone'))}">${esc(S('creatorPhone'))}</a>` : '';
  return `<span class="credit"><span class="cr">${label}</span> ${nm}${ph}</span>`;
}
function footer() {
  const s = C.shop, so = C.social;
  const group = waGroupUrl() ? `<a class="wa-group" href="${esc(waGroupUrl())}" target="_blank" rel="noopener noreferrer">💬 ${esc(so.whatsappGroupLabelTa || 'வாட்ஸ்அப் குழுவில் சேரவும்')} <span class="en">${esc(so.whatsappGroupLabelEn || 'Join WhatsApp Group')}</span></a>` : '';
  const soc = [['fb', so.facebook], ['ig', so.instagram], ['yt', so.youtube], ['web', so.website]].filter(x => String(x[1] || '').trim()).map(([k, h]) => [k, /^https?:\/\//i.test(String(h).trim()) ? String(h).trim() : 'https://' + String(h).trim()]).map(([k, h]) => `<a href="${esc(h)}" target="_blank" rel="noopener" aria-label="${k}">${ico(k)}</a>`).join('');
  return `<div class="wrap"><div class="fgrid">
    <div class="fb"><img class="flogo" src="${esc(LOGO())}" alt="${esc(s.name)} ${esc(s.nameTa || '')} logo – ${esc(s.city || '')}" loading="lazy" decoding="async"><b>${esc(s.name)}</b><span class="ta keep" style="color:var(--gold2)">${esc(s.nameTa || '')}</span><p>${bi(S('footerTextTa'), S('footerTextEn'))}</p><div class="soc"><a href="${waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp">${WA}</a>${soc}</div></div>
    <div><h4>${bi(U.quick[0], U.quick[1])}</h4>${NAV.map(([k, h, l]) => `<a href="${h}">${l}</a>`).join('')}<h4 style="margin-top:16px">${bi('மேலும்', 'More')}</h4><a href="/natham">${bi('நத்தத்தில் எங்கள் கடை', 'Our shop in Natham')}</a><a href="/wholesale">${bi('மொத்த விற்பனை', 'Wholesale')}</a><a href="/about">${bi('எங்களைப் பற்றி', 'About us')}</a><a href="/faq">${bi('கேள்வி பதில்', 'FAQ')}</a><a href="/location">${bi('முகவரி', 'Location')}</a></div>
    <div><h4>${bi(U.address[0], U.address[1])}</h4>${s.address.map(x => `<div class="fl">${esc(x)}</div>`).join('')}<a href="${mapSearch()}" target="_blank" rel="noopener" style="color:var(--gold2)">${bi(U.directions[0], U.directions[1])} →</a></div>
    <div><h4>${bi(U.hours[0], U.hours[1])}</h4>${s.hours.map(x => `<div class="fl">${esc(x.replace('|', ' · '))}</div>`).join('')}<h4 style="margin-top:16px">${bi(U.phone[0], U.phone[1])}</h4>${s.phones.map(p => `<a href="${telLink(p)}">${esc(p)}</a>`).join('')}${s.email ? `<a href="${esc(mailLink(s.email))}">${esc(s.email)}</a>` : ''}${C.site.footerShowGst && s.gstin ? `<div class="fl" style="margin-top:12px">GSTIN: ${esc(s.gstin)}${s.gstNote ? ' · ' + esc(s.gstNote) : ''}</div>` : ''}</div>
  </div><div class="legal"><span>${esc(S('copyright'))}</span>${creditHtml()}</div></div>`;
}

/* ---------- components ---------- */
/* ---------- offers, deals & prices ---------- */
/* ---------- offers (v4.7) ---------- */
const OT = { special: ['✨', 'Special', 'சிறப்பு'], diwali: ['🪔', 'Diwali', 'தீபாவளி'], pongal: ['🌾', 'Pongal', 'பொங்கல்'], puthandu: ['🌼', 'Tamil New Year', 'தமிழ் புத்தாண்டு'], christmas: ['🎄', 'Christmas', 'கிறிஸ்துமஸ்'], eid: ['🌙', 'Ramzan / Eid', 'ரம்ஜான்'], newyear: ['🎆', 'New Year', 'புத்தாண்டு'], sale: ['🏷️', 'Sale', 'சிறப்பு விற்பனை'], wholesale: ['📦', 'Wholesale', 'மொத்த விலை'], new: ['🆕', 'New arrivals', 'புதிய வரவு'], gift: ['🎁', 'Gifts', 'பரிசுகள்'] };
const ox = k => u('of_' + k);
const th = o => OT[o.theme] ? o.theme : 'special';
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const offerLive = o => { if (!o || !o.active) return false; const t = ymd(new Date()); return (!o.startDate || t >= o.startDate) && (!o.endDate || t <= o.endDate); };
const liveOffers = () => (C.offers || []).filter(offerLive);
const daysLeft = o => o.endDate ? Math.round((new Date(o.endDate + 'T00:00:00') - new Date(ymd(new Date()) + 'T00:00:00')) / 864e5) : null;
const leftText = n => { if (n <= 0) return u('lastDay'); const k = n > 1 ? 'daysLeft' : 'dayLeft'; return bi(U[k][0].replace('{n}', n), U[k][1].replace('{n}', n)); };
const dFmt = s => { const d = new Date(s + 'T00:00:00'); return isNaN(d) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
const pos = v => v !== '' && v != null && !isNaN(Number(v)) && Number(v) > 0 ? Number(v) : null;
function offerInfo(o) {
  const items = (Array.isArray(o.items) ? o.items : []).filter(x => x && (x.ta || x.en || x.img)).map(x => ({ ta: x.ta || '', en: x.en || '', img: x.img || '', note: x.note || '', qty: Math.max(1, Math.round(Number(x.qty) || 1)), price: pos(x.price) }));
  const count = items.reduce((a, x) => a + x.qty, 0), price = pos(o.price);
  let was = pos(o.oldPrice); if (was == null && items.length && items.every(x => x.price != null)) was = items.reduce((a, x) => a + x.price * x.qty, 0);
  if (was != null && price != null && was <= price) was = null;
  const save = was != null && price != null ? was - price : 0, pct = save ? Math.round(save / was * 100) : 0;
  const photos = [...(o.photos || []).filter(Boolean)]; if (o.image && !photos.includes(o.image)) photos.unshift(o.image);
  return { items, count, price, was, save, pct, photos };
}
const ofPrice = n => n.price != null ? `<div class="of-price"><b>${money(n.price)}</b>${n.was != null ? `<s>${money(n.was)}</s>` : ''}</div>` : '';
const ofThumb = x => x.img && isVid(x.img) ? vidThumb(x.img) : x.img && !isPdf(x.img) ? `<img src="${esc(x.img)}" alt="" loading="lazy" decoding="async">` : `<span>${esc((x.en || x.ta || '•').trim().charAt(0).toUpperCase())}</span>`;
function offerCards() {
  const all = liveOffers(), N = Math.floor(Number(C.site.offersHomeCount)), list = N > 0 ? all.slice(0, N) : all;
  return `<div class="of-grid">${list.map((o, i) => {
    const t = th(o), f = OT[t], n = offerInfo(o), dl = daysLeft(o), shown = n.items.slice(0, 4);
    return `<article class="of-card of-${t}" data-r="up" data-offer="${esc(o.id)}" tabindex="0" role="button" style="--i:${i % 3}">
      <div class="of-top">${o.image ? img(o.image, o.titleEn || o.titleTa) : ''}<span class="of-wm">${f[0]}</span>
        <div class="of-tags"><span class="of-tag">${f[0]} ${bi(f[2], f[1])}</span>${o.badge ? `<span class="of-tag alt">${esc(o.badge)}</span>` : ''}</div>
        ${n.pct ? `<div class="of-seal"><b>${n.pct}%</b><small>OFF</small></div>` : ''}</div>
      <div class="of-body"><h3>${bi(o.titleTa, o.titleEn)}</h3>${o.tagTa || o.tagEn ? `<p>${bi(o.tagTa, o.tagEn)}</p>` : ''}
        ${shown.length ? `<div class="of-strip">${shown.map(x => `<i>${ofThumb(x)}</i>`).join('')}${n.items.length > 4 ? `<i class="more">+${n.items.length - 4}</i>` : ''}<span class="of-cnt">🎁 ${n.count} ${ox('items')}</span></div>` : ''}
        <div class="of-foot">${ofPrice(n)}${dl != null && o.timer !== false ? `<span class="of-left">⏳ ${leftText(dl)}</span>` : ''}</div>
        <button class="btn gold of-go" data-offer="${esc(o.id)}"><span class="t">${ox('view')} <i>›</i></span></button></div></article>`;
  }).join('')}</div>${all.length > list.length ? `<div class="lp-more"><button type="button" class="btn gold big" data-lp="offers"><span class="t"><span class="lbl">${u('viewAllOffers')}</span><i aria-hidden="true">›</i></span></button></div>` : ''}`;
}
let ofTimer = 0;
function ofTick() {
  const els = $$('[data-cd]'); if (!els.length) { clearInterval(ofTimer); ofTimer = 0; return; }
  els.forEach(el => { const end = new Date(el.dataset.cd + 'T23:59:59').getTime() - Date.now(); if (end <= 0) return; const s = Math.floor(end / 1000), v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60]; $$('b', el).forEach((b, k) => { b.textContent = String(v[k]).padStart(2, '0'); }); });
}
function openOffer(id, fromHash) {
  const o = (C.offers || []).find(x => x.id === id); if (!o) return; try { window.cxTrack && window.cxTrack('item', 'o:' + id, o.titleEn || o.titleTa); } catch {}
  const t = th(o), f = OT[t], n = offerInfo(o), live = offerLive(o), title = o.titleEn || o.titleTa || 'Offer';
  const al = v => Array.isArray(v) ? v.filter(Boolean) : lines(v), tA = al(o.termsTa), tE = al(o.termsEn), terms = Array.from({ length: Math.max(tA.length, tE.length) }, (_, k) => bi(tA[k], tE[k]));
  const msg = `Hi, I am interested in the offer: ${title}${o.titleTa && o.titleEn ? ' (' + o.titleTa + ')' : ''}${n.price != null ? ' – ' + money(n.price) : ''}`;
  const started = !o.startDate || ymd(new Date()) >= o.startDate;
  let pg = $('#opage'); if (!pg) { pg = document.createElement('div'); pg.id = 'opage'; pg.className = 'opage'; pg.setAttribute('role', 'dialog'); pg.setAttribute('aria-modal', 'true'); document.body.appendChild(pg); }
  pg.innerHTML = `<div class="op-bar"><button class="op-arrow" data-opclose aria-label="Back">←</button><b class="op-bt">${f[0]} ${bi(o.titleTa, o.titleEn)}</b><button class="op-x" data-opclose aria-label="Close">✕</button></div>
  <div class="op-in ofd of-${t}">
    <section class="ofd-hero">${o.image && isVid(o.image) ? `<video class="ofd-bg" src="${esc(o.image)}" ${vidSound(o.image) ? '' : 'muted'} loop autoplay playsinline webkit-playsinline disablepictureinpicture></video>` : o.image && !isPdf(o.image) ? `<img class="ofd-bg" src="${esc(o.image)}" alt="">` : ''}<span class="of-wm big">${f[0]}</span>
      <div class="of-tags"><span class="of-tag">${f[0]} ${bi(f[2], f[1])}</span>${o.badge ? `<span class="of-tag alt">${esc(o.badge)}</span>` : ''}${!live ? `<span class="of-tag end">${started ? ox('ended') : ox('soon')}</span>` : ''}</div>
      <h1>${bi(o.titleTa, o.titleEn)}</h1>${o.tagTa || o.tagEn ? `<p>${bi(o.tagTa, o.tagEn)}</p>` : ''}</section>
    ${n.price != null ? `<section class="ofd-ticket"><div class="tk-l"><small>${ox('price')}</small><div class="tk-p"><b>${money(n.price)}</b>${n.was != null ? `<s>${money(n.was)}</s>` : ''}</div>${n.save ? `<em>🎉 ${ox('save')} ${money(n.save)} (${n.pct}%)</em>` : ''}</div><div class="tk-r">${n.count ? `<div><b>${n.count}</b><span>${ox('items')}</span></div>` : ''}${n.pct ? `<div class="hot"><b>${n.pct}%</b><span>OFF</span></div>` : ''}</div></section>` : ''}
    ${live && o.timer !== false && o.endDate ? `<section class="ofd-cd"><small>⏳ ${ox('ends')}</small><div data-cd="${esc(o.endDate)}"><div><b>00</b><span>${ox('d')}</span></div><div><b>00</b><span>${ox('h')}</span></div><div><b>00</b><span>${ox('m')}</span></div><div><b>00</b><span>${ox('s')}</span></div></div></section>` : ''}
    ${o.startDate || o.endDate ? `<div class="ofd-dates">${o.startDate ? `<span>📅 ${ox('from')}: <b>${dFmt(o.startDate)}</b></span>` : ''}${o.endDate ? `<span>🏁 ${ox('till')}: <b>${dFmt(o.endDate)}</b></span>` : ''}</div>` : ''}
    ${n.items.length ? `<h2 class="ofd-h">${ox('inc')} <i>${n.count}</i></h2><div class="ofd-items">${n.items.map(x => `<div class="ofd-it"><div class="ofd-im">${ofThumb(x)}${x.qty > 1 ? `<b>×${x.qty}</b>` : ''}</div><div class="ofd-nm"><b>${bi(x.ta, x.en)}</b>${x.note ? `<small>${esc(x.note)}</small>` : ''}${x.price != null && C.site.offerItemPrices !== false ? `<em>${money(x.price)}</em>` : ''}</div></div>`).join('')}</div>` : ''}
    ${n.photos.length ? `<h2 class="ofd-h">${ox('photos')}</h2><div class="ofd-ph">${n.photos.map((s, k) => `<button type="button" data-oph="${k}" aria-label="Photo ${k + 1}">${isPdf(s) ? '📄' : isVid(s) ? vidThumb(s) : `<img src="${esc(s)}" alt="${esc(title)}" loading="lazy" decoding="async">`}</button>`).join('')}</div>` : ''}
    ${(o.detailsTa || o.detailsEn) ? `<h2 class="ofd-h">${ox('more')}</h2><div class="op-det">${bi(o.detailsTa, o.detailsEn)}</div>` : ''}
    ${terms.length ? `<h2 class="ofd-h">${ox('terms')}</h2><ul class="ofd-terms">${terms.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
    <div class="op-cta">${o.wa === false ? '' : waBtn('', msg, ox('enq'))}${callBtn('dark')}${o.link ? btn('light', o.link, bi(o.ctaTa, o.ctaEn) || u('details')) : ''}</div>
    <button type="button" class="btn dark op-closebtn" data-opclose><span class="t">✕ ${u('closeBtn')}</span></button>
  </div>`;
  const ph = n.photos.filter(s => !isPdf(s)); $$('[data-oph]', pg).forEach(b => b.onclick = () => { const s = n.photos[+b.dataset.oph]; if (isPdf(s)) { window.open(s, '_blank', 'noopener'); return; } openLightbox(ph.map(x => ({ url: x, title, description: '' })), Math.max(0, ph.indexOf(s))); });
  { const ov = $('video.ofd-bg', pg); if (ov) { applySnd(ov, o.image); sndBtn(ov, $('.ofd-hero', pg)); const pp = ov.play(); if (pp && pp.catch) pp.catch(() => { ov.muted = true; ov.play().catch(() => {}); }); } }
  closeModals(); pg.scrollTop = 0; pg.classList.add('open'); document.body.classList.add('op-open'); observe(pg);
  ofTick(); if (!ofTimer) ofTimer = setInterval(ofTick, 1000);
  if (!fromHash) { try { history.pushState({ op: id }, '', '#offer-' + id); } catch { /* ignore */ } }
}
function closeOffer(fromPop) { const pg = $('#opage'); if (!pg || !pg.classList.contains('open')) return; const ov = [...pg.querySelectorAll('video')]; ov.forEach(v => { try { v.pause(); } catch (e) { /* ignore */ } }); setTimeout(() => ov.forEach(v => { if (!v.isConnected || !v.closest('#opage.open')) { try { v.removeAttribute('src'); v.load(); } catch (e) { /* ignore */ } } }), 520); pg.classList.remove('open'); if (!$('#lpage.open')) document.body.classList.remove('op-open'); clearInterval(ofTimer); ofTimer = 0; if (!fromPop && history.state && history.state.op) history.back(); }
const priceHtml = p => {
  const base = p.price != null && p.price !== '' ? Number(p.price) : null, unit = p.unit ? `<small> / ${esc(p.unit)}</small>` : '';
  if (base != null) return `<div class="price">${money(p.price)}${p.mrp && p.mrp > p.price ? `<s>${money(p.mrp)}</s>` : ''}${unit}</div>`;
  return `<div class="price"><small>${esc(U.askPrice[1])}</small></div>`;
};
const badgeHtml = p => {
  let b = '';
  if (p.badge) b = `<span class="badge">${esc(p.badge)}</span>`;
  return b + (p.inStock === false ? `<span class="oos-tag">${esc(U.oos[1])} · ${esc(U.oos[0])}</span>` : '');
};
const taOn = p => C.site.showProdTa !== false && p.showTa !== false && !!p.nameTa;
const ratingOf = p => { const r = Number(p.rating); return isFinite(r) && r > 0 ? Math.min(5, r) : 0; };
const ratingTxt = r => (Math.round(r * 10) / 10).toString();
const offOf = p => { const pr = Number(p.price), m = Number(p.mrp); return p.price != null && p.price !== '' && m > pr ? Math.round((m - pr) / m * 100) : 0; };
const pcPrice = p => {
  if (p.price == null || p.price === '') return `<div class="pp"><small>${esc(U.askPrice[1])}</small></div>`;
  const off = offOf(p), unit = p.unit ? `<small class="pu">/ ${esc(p.unit)}</small>` : '';
  return `<div class="pp">${off ? `<span class="pp-off">↓${off}%</span>` : ''}${off ? `<s>${money(p.mrp)}</s>` : ''}<b>${money(p.price)}</b>${unit}</div>`;
};
const stockHtml = p => p.inStock === false ? `<span class="stk no">${bi('கையிருப்பு இல்லை', 'Out of stock')}</span>` : '';   /* "In stock" is not shown any more */
function productCard(p, i = 0) {
  const c = catOf(p.category) || {}; const im = (p.images || [])[0], r = ratingOf(p);
  return `<article class="card ${p.inStock === false ? 'oos' : ''}" data-r="up" data-pd="${esc(p.id)}" tabindex="0" role="link" aria-label="${esc(p.name)}" data-pcat="${esc(p.category)}" data-pname="${esc([p.name, p.nameTa, p.subtitle].join(' ').toLowerCase())}" style="--i:${i % 4}">
    <div class="ph">${badgeHtml(p)}${im ? img(im, p.name) : `<span class="em">${esc(c.icon || '🛍️')}</span>`}</div>
    <div class="cbody"><h3 class="pn">${esc(p.name)}</h3>${taOn(p) ? `<span class="pn-ta">${esc(p.nameTa)}</span>` : ''}
      <div class="rrow">${r ? `<span class="rchip">${ratingTxt(r)} ★</span>` : ''}${stockHtml(p)}</div>
      ${pcPrice(p)}
      ${C.site.showAvail === true && (p.retail || p.wholesale) ? `<div class="rw">${p.retail ? esc(U.retail[1]) : ''}${p.retail && p.wholesale ? ' + ' : ''}${p.wholesale ? esc(U.wholesale[1]) : ''}</div>` : ''}
    </div></article>`;
}
function catCards() {
  return `<div class="cats">${C.categories.filter(c => c.visible !== false).map((c, i) => {
    const n = products.filter(p => p.category === c.id).length;
    return `<a class="cat" href="#products" data-cat="${esc(c.id)}" data-r="zoom" style="--i:${i % 4}"><div class="ic">${esc(c.icon)}</div>${bi(c.ta, c.name)}${n && C.site.catCountShow !== false && c.showCount !== false ? `<em>${bi(n + ' பொருட்கள்', n + (n === 1 ? ' item' : ' items'))}</em>` : ''}</a>`;
  }).join('')}</div>`;
}
function galHome(g) {
  const N = Math.floor(Number(C.site.galleryHomeCount)), cut = N > 0 && g.length > N, list = cut ? g.slice(0, N) : g;
  const chips = !cut && C.galleryCategories.some(c => g.some(x => x.category === c.id)) ? `<div class="chips" id="gchips" style="margin-bottom:22px"><button class="on" data-c="all">${u('all')}</button>${C.galleryCategories.filter(c => g.some(x => x.category === c.id)).map(c => `<button data-c="${esc(c.id)}">${bi(c.ta, c.name)}</button>`).join('')}</div>` : '';
  return chips + `<div class="masonry" id="masonry">${list.map((x, i) => galItem(x, i)).join('')}</div>` + (cut ? `<div class="lp-more"><button type="button" class="btn gold big" data-lp="gallery"><span class="t">🖼️ ${u('seeMoreImg')}</span></button></div>` : '');
}
const lpTotal = (k, n) => `<div class="lp-total"><span>${k}</span><b>${n}</b></div>`;
function lpBody(kind) {
  if (kind === 'offers') {
    const list = liveOffers();
    return { t: U.offersAllTitle, total: lpTotal(bi(U.totalOffers[0], U.totalOffers[1]), list.length), html: `<div class="lp-offers">${list.map(o => { const n = offerInfo(o), f = OT[th(o)]; return `<button type="button" class="lp-oc" data-offer="${esc(o.id)}">${o.image && !isPdf(o.image) ? `<span class="lp-oi">${img(o.image, o.titleEn || o.titleTa)}</span>` : `<span class="lp-oi em">${f[0]}</span>`}<span class="lp-on"><b>${bi(o.titleTa, o.titleEn)}</b>${n.count ? `<small>${n.count} ${ox('items')}</small>` : ''}${n.price != null ? `<em>${money(n.price)}</em>` : ''}</span><i class="lp-ch">›</i></button>`; }).join('')}</div>` };
  }
  if (kind === 'gallery') {
    const g = gal();
    const chips = C.galleryCategories.some(c => g.some(x => x.category === c.id)) ? `<div class="chips" id="lpchips" style="margin-bottom:16px"><button class="on" data-lpc="all">${u('all')}</button>${C.galleryCategories.filter(c => g.some(x => x.category === c.id)).map(c => `<button data-lpc="${esc(c.id)}">${bi(c.ta, c.name)}</button>`).join('')}</div>` : '';
    return { t: U.galAllTitle, total: lpTotal(bi(U.totalImages[0], U.totalImages[1]), g.length), html: chips + `<div class="masonry lp-mas">${g.map((x, i) => galItem(x, i)).join('')}</div>` };
  }
  if (kind === 'products') {
    const cats = C.categories.filter(c => c.visible !== false && products.some(p => p.category === c.id));
    const chips = `<div class="chips" id="lppChips" style="margin-bottom:12px"><button class="on" data-lpp="all">${u('all')}</button>${cats.map(c => `<button data-lpp="${esc(c.id)}">${esc(c.icon)} ${bi(c.ta, c.name)}</button>`).join('')}</div>`;
    return { t: U.prodAllTitle, total: lpTotal(bi(U.totalProducts[0], U.totalProducts[1]), products.length), html: `<label class="search lp-search">${ico('search')}<input id="lppQ" type="search" placeholder="${esc(U.search[0])} / ${esc(U.search[1])}" autocomplete="off"></label>${chips}<div class="grid lp-pgrid" id="lppGrid">${products.map((p, i) => productCard(p, i)).join('')}</div><div class="empty lp-none" id="lppNone" hidden><b>🔎</b>${bi(U.notFound[0], U.notFound[1])}</div>` };
  }
  const all = rvList();
  return { t: U.rvAllTitle, total: lpTotal(bi(U.totalReviews[0], U.totalReviews[1]), all.length), html: `<div class="testi lp-rv">${all.join('')}</div>${C.site.reviewForm !== false ? `<div class="rv-act"><button type="button" class="btn rv-write" data-rv-open><span class="t"><i>★</i> ${u('writeReview')}</span></button></div>` : ''}` };
}
function lppFilter() {
  const act = $('#lppChips .on'), cat = act ? act.dataset.lpp : 'all', q = ($('#lppQ') ? $('#lppQ').value : '').trim(); let n = 0;
  const pos = new Map(products.map((p, i) => [p.id, i]));
  $$('#lppGrid .card').forEach(c => { const p = products.find(x => x.id === c.dataset.pd); const rk = p ? (q ? prodRank(p, q) : 0) : -1; const ok = !!p && (cat === 'all' || c.dataset.pcat === cat) && rk >= 0; c.classList.toggle('hide', !ok); c.style.order = q && p ? String(100000 - rk) : String(p ? pos.get(p.id) : 0); if (ok) n++; });
  const none = $('#lppNone'); if (none) none.hidden = n > 0;
}
document.addEventListener('input', e => { if (e.target && e.target.id === 'lppQ') lppFilter(); });
function openList(kind, fromPop, preset) {
  let pg = $('#lpage'); if (!pg) { pg = document.createElement('div'); pg.id = 'lpage'; pg.className = 'opage lpage'; pg.setAttribute('role', 'dialog'); pg.setAttribute('aria-modal', 'true'); document.body.appendChild(pg); }
  if (!(pg.classList.contains('open') && pg.dataset.kind === kind)) {
    const b = lpBody(kind);
    pg.innerHTML = `<div class="op-bar"><button class="op-arrow" data-lpclose aria-label="Back">←</button><b class="op-bt">${bi(b.t[0], b.t[1])}</b><button class="op-x" data-lpclose aria-label="Close">✕</button></div><div class="op-in">${b.total}${b.html}</div><div class="lp-foot"><button type="button" class="btn dark" data-lpclose><span class="t">✕ ${u('closeBtn')}</span></button></div>`;
    pg.dataset.kind = kind; pg.scrollTop = 0; markLoaded(); observe(pg);
    $$('img', pg).forEach(i => { i.classList.add('in'); });
  }
  if (kind === 'products' && preset) { const ch = $$('#lppChips [data-lpp]', pg).find(x => x.dataset.lpp === (preset.cat || 'all')) || $('#lppChips [data-lpp=all]', pg); $$('#lppChips .on', pg).forEach(x => x.classList.remove('on')); if (ch) ch.classList.add('on'); const qi = $('#lppQ', pg); if (qi) qi.value = preset.q || ''; lppFilter(); pg.scrollTop = 0; }
  closeModals(); pg.classList.add('open'); document.body.classList.add('op-open');
  if (!fromPop) { try { history.pushState({ lp: kind }, '', '#all-' + kind); } catch { /* ignore */ } }
}
function closeList(fromPop) {
  const pg = $('#lpage'); if (!pg || !pg.classList.contains('open')) return;
  pg.classList.remove('open'); if (!$('#opage.open')) document.body.classList.remove('op-open');
  if (!fromPop && history.state && history.state.lp) history.back();
}
/* ---------- Back button: closes the top-most thing first, never throws the visitor out of the website ---------- */
let backSkip = 0, pushedLayers = 0, exitOpen = false;
const layerCount = () => ($$('.modal.open').length ? 1 : 0) + ($('#lb.open') ? 1 : 0) + (document.body.classList.contains('menu-open') ? 1 : 0);
function closeTopLayer() {
  if ($('#lb.open')) { closeLightbox(); return true; }
  if ($$('.modal.open').length) { closeModals(); return true; }
  if (document.body.classList.contains('menu-open')) { document.body.classList.remove('menu-open'); return true; }
  return false;
}
function syncLayers() {
  const n = layerCount();
  while (pushedLayers < n) { try { history.pushState({ cxl: 1 }, '', location.href); } catch { break; } pushedLayers++; }
  if (pushedLayers > n) { const k = pushedLayers - n; pushedLayers = n; backSkip += 1; const was = backSkip; try { history.go(-k); } catch { backSkip--; } setTimeout(() => { if (backSkip >= was) backSkip = Math.max(0, was - 1); }, 700); }
}
let syncQ = 0; const syncSoon = () => { if (syncQ) return; syncQ = requestAnimationFrame(() => { syncQ = 0; syncLayers(); }); };
function showExit(show) {
  let ov = $('#exitOv');
  if (ov && show && !exitOpen) { ov.remove(); ov = null; }
  if (!ov) { ov = document.createElement('div'); ov.id = 'exitOv'; ov.className = 'exit-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    const ex = k => (S(k + 'Ta') || S(k + 'En')) ? bi(S(k + 'Ta') || U[k][0], S(k + 'En') || U[k][1]) : u(k);
    const lg = C.site.exitLogoOn === false ? '' : `<div class="exit-logo"><img src="${esc(C.site.exitLogo || LOGO())}" alt="" ${C.site.exitLogoSize ? `style="height:${Math.min(160, Math.max(30, Number(C.site.exitLogoSize) || 68))}px"` : ''}></div>`;
    const nm = C.site.exitNameOn === false ? '' : `<div class=\"exit-name\"><b>${esc(C.shop.name)}</b>${C.shop.nameTa ? `<span>${esc(C.shop.nameTa)}</span>` : ''}</div>`;
    ov.innerHTML = `<div class="exit-bg" data-exit-stay></div><div class="exit-box">${lg}${nm}<h3>${ex('exitTitle')}</h3><p>${ex('exitText')}</p><div class="exit-btns"><button type="button" class="btn gold" data-exit-stay><span class="t">${ex('exitStay')}</span></button><button type="button" class="btn line" data-exit-go><span class="t">${ex('exitGo')}</span></button></div><small class="exit-hint">${ex('exitHint')}</small></div>`;
    document.body.appendChild(ov); void ov.offsetWidth; }
  exitOpen = !!show; ov.classList.toggle('open', !!show);
}
/* ---------- Back button guard (v2.3) ----------
   1st Back while the visitor is down the page  -> smoothly back to the very top (no box)
   Back while already at the top               -> "Leave the website?" box (always shown)
   Back while the box is open                  -> leaves the website
   Guard entries are numbered (d = 0,1,2) so "Leave" always goes back exactly the right number of steps. */
let curD = 0, toTopUntil = 0;
try { history.scrollRestoration = 'manual'; } catch { /* ignore */ }   /* Back never jumps to an old scroll spot - it only goes to the top */
const leaveSteps = d => d + 1;
function leaveSite() { const d = curD; exitOpen = false; backSkip = 0; try { history.go(-leaveSteps(d)); } catch { /* ignore */ } setTimeout(() => {
    if (document.visibilityState === 'hidden') return;                 /* already left (browser went to the page before ours) */
    try { window.close(); } catch { /* ignore */ }                      /* works when the tab was opened by a link / script */
    setTimeout(() => {                                                 /* still here = our site was the first page of this tab: remove it completely */
      if (document.visibilityState === 'hidden') return;
      const back = curD; try { if (back > 0) history.go(-back); } catch { /* ignore */ }
      setTimeout(() => { try { location.replace('about:blank'); } catch { location.href = 'about:blank'; } }, back > 0 ? 250 : 0);
    }, 300);
  }, 700); }
/* nowhere left to go back to (site was the first page): show a clear "you have left" screen instead of the shop, so Exit really feels like leaving */
function showBye() {
  showExit(false); if ($('#byeOv')) return;
  const d = document.createElement('div'); d.id = 'byeOv'; d.className = 'bye-ov'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  d.innerHTML = `<div class="bye-box"><div class="bye-ic">👋</div><h2>${bi('நன்றி! மீண்டும் வருக', 'Thank you! Visit again')}</h2><p>${bi('நீங்கள் இணையதளத்தை விட்டு வெளியேறிவிட்டீர்கள். இந்த டேப்பை மூடலாம் அல்லது Home பட்டனை அழுத்தலாம்.', 'You have left the website. You can close this tab or press your phone Home button.')}</p><button type="button" class="btn gold" data-bye-back><span class="t">${bi('மீண்டும் திறக்க', 'Open the website again')}</span></button></div>`;
  document.body.appendChild(d); void d.offsetWidth; d.classList.add('open'); document.documentElement.classList.add('bye-on');
}
document.addEventListener('click', e => { if (e.target.closest('[data-bye-back]')) { e.preventDefault(); const d = $('#byeOv'); if (d) d.remove(); document.documentElement.classList.remove('bye-on'); try { scrollTo(0, 0); } catch { /* ignore */ } } });
document.addEventListener('click', e => {
  if (e.target.closest('[data-exit-stay]')) { e.preventDefault(); showExit(false); }
  else if (e.target.closest('[data-exit-go]')) { e.preventDefault(); leaveSite(); }
});
const GUARD_DEPTH = 3;
function refillGuards() {
  try {
    const hs = history.state; if (!hs || !(hs.cxh || hs.cxg) || curD >= GUARD_DEPTH) return;
    const ua = navigator.userActivation; if (ua && !ua.isActive) return;          /* only inside a real tap / key press */
    while (curD < GUARD_DEPTH) pushGuard();
  } catch { /* ignore */ }
}
const pushGuard = () => { try { curD++; history.pushState({ cxh: 1, d: curD }, '', location.pathname + location.search); } catch { /* ignore */ } };
function initBackGuard() {
  try {
    const hs = history.state;
    if (hs && (hs.cxg || hs.cxh)) { curD = hs.cxg ? 0 : (hs.d == null ? 1 : hs.d); }
    else if (!(hs && ('op' in hs || 'lp' in hs))) { const base = location.pathname + location.search, h0 = location.hash; history.replaceState({ cxg: 1, d: 0 }, '', base); history.pushState({ cxh: 1, d: 1 }, '', base + h0); curD = 1; }
    /* Chrome ignores ("skips") history entries a page adds while the visitor is NOT touching it. So extra guard entries are added
       right inside the visitor's own tap / key press, up to GUARD_DEPTH deep. Then 1st Back = scroll to top, 2nd Back = the box, 3rd = leave. */
    ['pointerup', 'touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, refillGuards, { capture: true, passive: true }));
  } catch { /* ignore */ }
  new MutationObserver(ms => { for (const m of ms) { const t = m.target; if (t === document.body || (t.id === 'lb') || (t.classList && t.classList.contains('modal'))) { syncSoon(); return; } } }).observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true });
}
function guardHit(newD) {
  if (exitOpen) { exitOpen = false; try { history.go(-leaveSteps(newD)); } catch { /* ignore */ } return; }   /* Back pressed while the box is open: really leave */
  closeTopLayer(); closeOffer(true); closeList(true); pushedLayers = 0;
  curD = newD; if (curD === 0) pushGuard();                                  /* nothing left below: put a guard back (more are added on the next tap) */
  if (scrollY > 80 && Date.now() > toTopUntil) { toTopUntil = Date.now() + 1000; try { history.replaceState(history.state, '', location.pathname + location.search + '#home'); } catch { /* ignore */ } try { scrollTo({ top: 0, behavior: 'smooth' }); } catch { scrollTo(0, 0); } return; }
  showExit(true);
}
addEventListener('popstate', e => {
  if (backSkip > 0) { backSkip--; return; }
  const st = e.state || {};
  if (st.cxg || st.cxh) {
    const nd = st.cxg ? 0 : (st.d == null ? 1 : st.d);
    if (nd < curD) { guardHit(nd); return; }                                 /* stepped down onto a guard entry */
    curD = nd; if (exitOpen) showExit(false);
    if (pushedLayers > 0) { pushedLayers--; closeTopLayer(); return; }
    closeOffer(true); closeList(true); return;
  }
  if (exitOpen) showExit(false);
  if (pushedLayers > 0) { pushedLayers--; closeTopLayer(); return; }   /* a popup / photo viewer / menu was open: close only that */
  const h = location.hash, om = h.match(/^#offer-(.+)$/), lm = h.match(/^#all-(offers|gallery|reviews|products)$/);
  if (om) openOffer(decodeURIComponent(om[1]), true); else closeOffer(true);
  if (lm) openList(lm[1], true); else if (!om) closeList(true);
});
addEventListener('keydown', e => { if (e.key === 'Escape') document.body.classList.remove('menu-open'); });
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('op-open') && !$('.modal.open') && !$('#lb.open')) closeOffer(); });
/* ===== v4.13 offers swipe banner: colourful, animated, every text editable + on/off ===== */
const fsOn = (o, k) => o[k] !== false && o[k] !== 'false';
function cdText(end) {
  const ms = new Date(end + 'T23:59:59') - Date.now(); if (!(ms > 0)) return null;
  const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), p = n => String(n).padStart(2, '0');
  return (d ? d + 'd ' : '') + p(Math.floor(s % 86400 / 3600)) + ':' + p(Math.floor(s % 3600 / 60)) + ':' + p(s % 60);
}
function fsParticles(fx, emoji) {
  if (fx === 'none') return '';
  const pool = fx === 'sparkle' ? ['✦', '✧', '✨', '✦'] : fx === 'party' ? [emoji, '✨', '🎉', emoji, '⭐'] : [emoji];
  const am = Number(C.site.festFxAmount), N0 = C.site.festFxAmount === undefined || C.site.festFxAmount === '' || !isFinite(am) ? 7 : Math.max(0, Math.min(12, Math.round(am))), N = innerWidth < 640 ? Math.min(N0, 5) : N0;
  if (!N) return '';
  let h = '';
  for (let k = 0; k < N; k++) h += `<i style="--x:${(k * 37 + 9) % 94}%;--y:${(k * 29 + 6) % 78}%;--s:${14 + (k * 5) % 13}px;--d:${(5.2 + (k * 7) % 5).toFixed(1)}s;--dl:-${(k * 1.35).toFixed(2)}s">${esc(pool[k % pool.length])}</i>`;
  return `<span class="fs-fx" aria-hidden="true">${h}</span>`;
}
function festSlide(o, i) {
  const t = th(o), f = OT[t], n = offerInfo(o), dl = daysLeft(o);
  const emoji = (o.bnEmoji || '').trim() || f[0];
  const tt = o.bnTitleTa || o.bnTitleEn ? [o.bnTitleTa, o.bnTitleEn] : [o.titleTa, o.titleEn];
  const tg = o.bnTagTa || o.bnTagEn ? [o.bnTagTa, o.bnTagEn] : [o.tagTa, o.tagEn];
  const title = fsOn(o, 'bnTitleOn') && (tt[0] || tt[1]) ? `<b class="fs-t">${bi(tt[0], tt[1])}</b>` : '';
  const tag = fsOn(o, 'bnTagOn') && (tg[0] || tg[1]) ? `<small class="fs-tag">${bi(tg[0], tg[1])}</small>` : '';
  const badge = fsOn(o, 'bnBadgeOn') && o.badge ? `<span class="fs-bd">${esc(o.badge)}</span>` : '';
  const cd = fsOn(o, 'bnTimerOn') && o.timer !== false && o.endDate && cdText(o.endDate) ? `<span class="fs-cd" data-end="${esc(o.endDate)}">⏳ <span class="v">${cdText(o.endDate)}</span></span>` : (fsOn(o, 'bnTimerOn') && o.timer !== false && dl != null ? `<span class="fs-cd">⏳ ${leftText(dl)}</span>` : '');
  const meta = (fsOn(o, 'bnPriceOn') && n.price != null ? `<em class="pr">${money(n.price)}${n.was != null ? ` <s>${money(n.was)}</s>` : ''}</em>` : '') + (fsOn(o, 'bnPctOn') && n.pct ? `<em class="pc">${n.pct}% OFF</em>` : '');
  const photo = fsOn(o, 'bnImgOn') ? (n.photos.find(x => x && !isPdf(x) && !isVid(x)) || '') : '';
  const pic = photo ? `<span class="fs-pic has-img" data-em="${esc(emoji)}"><img src="${esc(photo)}" alt="" width="84" height="84" decoding="async"></span>` : (fsOn(o, 'bnEmojiOn') ? `<span class="fs-pic" aria-hidden="true">${esc(emoji)}</span>` : '');
  let btn = '';
  if (C.site.festBtnOn !== false && C.site.festBtnOn !== 'false' && fsOn(o, 'bnBtnOn')) {
    const ta = o.bnBtnTa || C.site.festBtnTa, en = o.bnBtnEn || C.site.festBtnEn;
    const label = ta || en ? bi(ta, en) : ox('view');
    const icon = o.bnBtnIcon === undefined || o.bnBtnIcon === '' ? '›' : o.bnBtnIcon;
    const cls = 'fs-go fsb-' + (['white', 'gold', 'green', 'red', 'dark'].includes(o.bnBtnStyle) ? o.bnBtnStyle : 'white');
    const inner = `<span class="fs-bt">${label}</span>${icon === 'none' ? '' : ` <i>${esc(icon)}</i>`}`;
    btn = o.bnBtnGo === 'wa' ? `<a class="${cls}" href="${esc(waLink('Hi, I am interested in the offer: ' + (o.titleEn || o.titleTa || '')))}" target="_blank" rel="noopener">${inner}</a>` : `<span class="${cls}">${inner}</span>`;
  }
  const fx = ['confetti', 'party', 'sparkle', 'none'].includes(o.bnFx) ? o.bnFx : 'confetti';
  const custom = o.bnCustom && /^#[0-9a-f]{6}$/i.test(o.bnC1 || '') && /^#[0-9a-f]{6}$/i.test(o.bnC2 || '');
  const top = badge + cd;
  return `<div class="fest-s fs-${t} fx-${fx}${custom ? ' fs-custom' : ''}${pic ? '' : ' fs-nopic'}${btn ? '' : ' fs-nobtn'}${i === 0 ? ' act' : ''}" role="button" tabindex="0" data-offer="${esc(o.id)}" data-fi="${i}"${custom ? ` style="--c1:${o.bnC1};--c2:${o.bnC2}"` : ''}>
    ${fsParticles(fx, emoji)}${pic}
    <span class="fs-txt">${top ? `<span class="fs-top">${top}</span>` : ''}${title}${tag}${meta ? `<span class="fs-meta">${meta}</span>` : ''}</span>
    ${btn}</div>`;
}
function festBar() {
  if (C.site.festBarOn === false || C.site.festBarOn === 'false') return '';
  const list = liveOffers().filter(o => o.topBar !== false); if (!list.length) return '';
  const many = list.length > 1;
  return `<section class="fest" id="fest" aria-label="Offers"><div class="fest-track" id="festTrack">${list.map(festSlide).join('')}</div>${many ? `<button type="button" class="fest-nav p" aria-label="Previous offer">‹</button><button type="button" class="fest-nav n" aria-label="Next offer">›</button><div class="fest-dots">${list.map((_, k) => `<button type="button" data-fi="${k}" class="${k ? '' : 'on'}" aria-label="Offer ${k + 1}"></button>`).join('')}</div>` : ''}</section>`;
}
let festTimer = 0, festTick = 0, festIO = null;
function initFest() {
  clearInterval(festTimer); festTimer = 0; clearInterval(festTick); festTick = 0;
  const tr = $('#festTrack'); if (!tr) return;
  if ($('.fs-cd[data-end]', tr)) festTick = setInterval(() => { if (document.hidden || ($('#fest') && $('#fest').classList.contains('off'))) return; $$('.fs-cd[data-end]', tr).forEach(el => { const v = $('.v', el), x = cdText(el.dataset.end); if (v && x) v.textContent = x; }); }, 1000);
  try { if (festIO) festIO.disconnect(); const fe = $('#fest'); if (fe && 'IntersectionObserver' in window) { festIO = new IntersectionObserver(es => es.forEach(e => fe.classList.toggle('off', !e.isIntersecting)), { threshold: 0.01 }); festIO.observe(fe); } } catch { /* ignore */ }
  const sl = $$('.fest-s', tr); if (sl.length < 2) return;
  const dots = $$('.fest-dots button'); let cur = 0, hold = 0;
  const mark = () => { dots.forEach((d, k) => d.classList.toggle('on', k === cur)); sl.forEach((s, k) => s.classList.toggle('act', k === cur)); };
  const go = i => { cur = (i + sl.length) % sl.length; tr.scrollTo({ left: cur * tr.clientWidth, behavior: 'smooth' }); mark(); };
  const pause = () => { hold = Date.now() + 8000; };
  tr.addEventListener('scroll', () => { const i = Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth)); if (i !== cur && i >= 0 && i < sl.length) { cur = i; mark(); } }, { passive: true });
  ['touchstart', 'pointerdown', 'wheel', 'focusin'].forEach(ev => tr.addEventListener(ev, pause, { passive: true }));
  const pv = $('.fest-nav.p'), nx = $('.fest-nav.n');
  if (pv) pv.onclick = e => { e.stopPropagation(); pause(); go(cur - 1); }; if (nx) nx.onclick = e => { e.stopPropagation(); pause(); go(cur + 1); };
  dots.forEach(d => d.onclick = e => { e.stopPropagation(); pause(); go(+d.dataset.fi); });
  tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { pause(); go(cur + 1); } else if (e.key === 'ArrowLeft') { pause(); go(cur - 1); } });
  const g = Number(C.site.festAuto), sec = C.site.festAuto === undefined || C.site.festAuto === '' || C.site.festAuto === null || !isFinite(g) ? 5 : g;
  if (sec > 0) festTimer = setInterval(() => { if (Date.now() < hold || document.hidden || document.body.classList.contains('op-open') || document.body.classList.contains('menu-open')) return; go(cur + 1); }, Math.max(2, sec) * 1000);
}
const whyCards = () => `<div class="why">${C.why.map((w, i) => `<div class="wy" data-r="up" style="--i:${i % 3}"><div class="ic">${esc(w.icon)}</div><h3>${bi(w.titleTa, w.titleEn)}</h3><p>${bi(w.textTa, w.textEn)}</p></div>`).join('')}</div>`;
const statsHtml = (flat) => C.stats.length ? `<div class="wrap"><div class="stats ${flat ? 'flat' : ''}">${C.stats.map((s, i) => `<div class="stat" data-r="up" style="--i:${i}"><b data-count="${esc(s.value)}">${esc(s.value)}</b>${bi(s.ta, s.en)}</div>`).join('')}</div></div>` : '';
function rwCards() {
  const pts = (ta, en) => { const a = lines(ta), b = lines(en); const n = Math.max(a.length, b.length); return `<ul>${Array.from({ length: n }, (_, i) => `<li><span>${bi(a[i], b[i])}</span></li>`).join('')}</ul>`; };
  return `<div class="rw">
    <div class="rwc r" data-r="left"><div class="big">🛒</div><h3>${sb('retailTitle')}</h3><p>${sb('retail')}</p>${pts(S('retailPointsTa'), S('retailPointsEn'))}<div class="btns">${btn('light', '#products', u('retailBtn'))}${btn('glass', mapSearch(), u('visit'))}</div></div>
    <div class="rwc w" data-r="right"><div class="big">📦</div><h3>${sb('wholesaleTitle')}</h3><p>${sb('wholesale')}</p>${pts(S('wholesalePointsTa'), S('wholesalePointsEn'))}<div class="btns">${btn('gold', '#contact', u('whBtn'), 'data-type="wholesale"')}${waBtn('', 'Hi, I would like wholesale rates and the price list.')}${callBtn('glass')}</div></div></div>`;
}
const aboutBlock = () => `<div class="about"><div class="about-img" data-r="left">${S('aboutImage') ? img(S('aboutImage'), C.shop.name) : ''}<div class="est"><b>${esc(C.shop.est)}</b><small>${esc(C.shop.estLabel || 'EST.')}</small></div></div>
  <div data-r="right"><h2>${sb('aboutTitle')}</h2><p>${bi(S('aboutTa'), S('aboutEn'))}</p><div class="tagline">${sb('storeTagline')}</div><div class="cbtns" style="margin-top:20px">${btn('dark', '#contact', u('contact'))}${btn('line', '#gallery', u('gallery'))}</div></div></div>`;
const galItem = (x, i) => `<a class="gi" ${isPdf(x.url) ? 'target="_blank" rel="noopener" ' : ''}data-r="zoom" style="--i:${i % 4}" data-gi="${i}" data-gcat="${esc(x.category)}" href="${esc(x.url)}" aria-label="${esc(x.title || 'photo')}">${img(x.url, x.title || C.shop.name)}<span class="zm">${ico('zin')}</span><span class="ov">${x.title ? `<b>${esc(x.title)}</b>` : ''}${x.description ? `<span>${esc(x.description)}</span>` : ''}</span></a>`;
const gal = () => C.gallery.filter(g => g.visible !== false);
function enquiryForm(type = 'general', pid = '') {
  const t = ['retail', 'wholesale', 'general'];
  return `<form class="enq" novalidate><input type="hidden" name="productId" value="${esc(pid)}">
    <div class="seg">${t.map(k => `<label><input type="radio" name="type" value="${k}" ${k === type ? 'checked' : ''}><span>${esc(U[k][0])}<span class="en">${esc(U[k][1])}</span></span></label>`).join('')}</div>
    <div class="fld"><label>${esc(U.name[0])} / ${esc(U.name[1])}</label><input name="name" maxlength="80" autocomplete="name"></div>
    <div class="fld"><label>${esc(U.phone[0])} / ${esc(U.phone[1])}</label><input name="phone" inputmode="tel" maxlength="15" autocomplete="tel"></div>
    <div class="fld"><label>${esc(U.msg[0])} / ${esc(U.msg[1])}</label><textarea name="message" maxlength="600"></textarea></div>
    <div class="ferr"></div><button class="btn wa" style="width:100%" type="submit">${WA}<span class="t">${u('send')}</span></button></form>`;
}
function bindForms(root) {
  $$('form.enq', root).forEach(f => {
    f.onsubmit = e => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(f)); const er = $('.ferr', f); er.textContent = '';
      const ph = String(d.phone || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
      if (!String(d.name || '').trim()) { er.textContent = U.errName[0] + ' / ' + U.errName[1]; return; }
      if (!/^[6-9]\d{9}$/.test(ph)) { er.textContent = U.errPhone[0] + ' / ' + U.errPhone[1]; return; }
      const prod = products.find(p => p.id === d.productId);
      const kind = d.type === 'wholesale' ? 'Wholesale' : d.type === 'retail' ? 'Retail' : 'General';
      const msg = `Hello ${C.shop.name}, I am ${d.name.trim()} (${ph}).\n${kind} enquiry${prod ? ' about: ' + prod.name + (prod.nameTa ? ' (' + prod.nameTa + ')' : '') : ''}.\n${(d.message || '').trim()}`.trim();
      window.open(waLink(msg), '_blank', 'noopener'); toast(U.waOpening[0] + ' / ' + U.waOpening[1]); closeModals();
    };
  });
}
function openEnq(pid, type) {
  const p = products.find(x => x.id === pid);
  $('#enqBody').innerHTML = `<div class="formcard"><h3>${u('enqTitle')}</h3>${p ? `<p style="margin-top:6px;font-weight:600;color:var(--gold)">${esc(p.name)}</p>` : ''}${enquiryForm(type || 'general', pid || '')}</div>`;
  bindForms($('#enqBody')); closeModals(); $('#enqModal').classList.add('open');
}
/* ---- video control: nothing may keep playing once its viewer is closed ---- */
function stopVideos(root, unload) { try { (root || document).querySelectorAll('video').forEach(v => { try { v.pause(); } catch (e) { /* ignore */ } if (unload && !v.classList.contains('cxv')) { try { v.removeAttribute('src'); v.load(); } catch (e) { /* ignore */ } } }); } catch (e) { /* ignore */ } }
function closeModals() { $$('.modal').forEach(m => { if (m.classList.contains('open')) stopVideos(m, true); m.classList.remove('open'); }); }
document.addEventListener('click', e => { const b = e.target.closest('#pBody [data-close]'); if (!b) return; e.preventDefault(); closeModals(); syncSoon(); });
function openProduct(id) {
  const p = products.find(x => x.id === id); if (!p) return; try { window.cxTrack && window.cxTrack('item', 'p:' + id, p.name); } catch {} const c = catOf(p.category) || {}; const imgs = p.images || [], r = ratingOf(p);
  const msg = `Hi, I would like details about: ${p.name}${p.nameTa ? ' (' + p.nameTa + ')' : ''}`;
  const slides = imgs.length ? imgs.map(s => isVid(s) ? `<div class="pdp-s is-vid">${player(s)}</div>` : `<div class="pdp-s"><img src="${esc(s)}" alt="${esc(p.name)}" decoding="async"></div>`).join('') : `<div class="pdp-s"><div class="ph" style="height:100%;width:100%"><span class="em" style="font-size:110px">${esc(c.icon || '🛍️')}</span></div></div>`;
  $('#pBody').innerHTML = `<div class="pdp">
    <div class="pdp-bar"><button class="pdp-b" data-close aria-label="Back">←</button><b>${esc(C.shop.name)}</b><button class="pdp-b pdp-x" data-close aria-label="Close">${ico('x')}</button></div>
    <div class="pdp-in"><div class="pdp-g"><div class="pdp-img"><div class="pdp-track" id="pdTrack">${slides}</div>${badgeHtml(p)}${r ? `<span class="pdp-rate">${ratingTxt(r)} <i>★</i></span>` : ''}</div>${imgs.length > 1 ? `<div class="pdp-dots" id="pdDots">${imgs.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}</div>
    <div class="pdp-info"><span class="pdp-cat">${esc(c.icon || '')} ${esc(c.name || '')}</span><h1>${esc(p.name)}</h1>${taOn(p) ? `<span class="pn-ta">${esc(p.nameTa)}</span>` : ''}
      ${pcPrice(p)}
      <div class="pdp-tags">${stockHtml(p)}${C.site.showAvail === true ? `${p.retail ? `<span class="pdp-tag">${esc(U.retail[1])}</span>` : ''}${p.wholesale ? `<span class="pdp-tag">${esc(U.wholesale[1])}</span>` : ''}` : ''}</div>
      ${p.description || p.subtitle ? `<p class="pdp-desc">${esc(p.description || p.subtitle)}</p>` : ''}${taOn(p) && p.descriptionTa ? `<p class="pdp-desc">${esc(p.descriptionTa)}</p>` : ''}
      ${C.site.showAvail === true && p.wholesaleNote ? `<p class="pdp-desc"><small>${esc(p.wholesaleNote)}</small></p>` : ''}
      <div class="pdp-acts">${callBtn('dark')}<button class="btn line" data-enq="${esc(p.id)}"><span class="t">${u('enquire')}</span></button>${waBtn('', msg)}<button type="button" class="btn line pdp-share" data-share aria-label="Share"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg><span class="t">${bi('பகிர', 'Share')}</span></button></div></div></div>
    <div class="pdp-end"><button type="button" class="btn dark pdp-closebtn" data-close><span class="t">✕ ${u('closeBtn')}</span></button></div></div>`;
  const tr = $('#pdTrack'), dots = $$('#pdDots i'); $('#pModal .box').scrollTop = 0;
  if (tr && dots.length) { let raf = 0; tr.addEventListener('scroll', () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const k = Math.round(tr.scrollLeft / (tr.clientWidth || 1)); dots.forEach((d, j) => d.classList.toggle('on', j === k)); $$('video', tr).forEach((v, j) => { const sl = v.closest('.pdp-s') || v.parentNode; if (Math.round(sl.offsetLeft / (tr.clientWidth || 1)) !== k) { try { v.pause(); } catch {} } }); }); }, { passive: true }); }
  if (tr) tr.onclick = e => { const im = e.target.closest('img'); if (!im) return; const k = Math.round(tr.scrollLeft / (tr.clientWidth || 1)); openLightbox(imgs.map(s => ({ url: s, title: p.name, description: p.nameTa || '' })), k); };
  const sh = $('#pBody [data-share]'); if (sh) sh.onclick = () => { const url = location.origin + '/?p=' + encodeURIComponent(p.id), txt = p.name + (p.nameTa ? ' (' + p.nameTa + ')' : '') + (p.price != null && p.price !== '' ? ' – ' + money(p.price) : '') + ' – ' + C.shop.name; if (navigator.share) { navigator.share({ title: p.name, text: txt, url }).catch(() => {}); } else { try { navigator.clipboard.writeText(url).then(() => toast('Link copied / லிங்க் காப்பி ஆனது')).catch(() => {}); } catch (e) { /* ignore */ } window.open('https://wa.me/?text=' + encodeURIComponent(txt + '\n' + url), '_blank', 'noopener'); } };
  closeModals(); $('#pModal').classList.add('open');
}

/* ---------- page ---------- */
const state = { cat: 'all', q: '' };
function page() {
  const sl = C.slides; const g = gal();
  const hero = `<div class="hero" id="home"><div class="hero-box">
      ${sl.map((s, i) => `<div class="slide ${i ? '' : 'on'}">${!s.image ? '' : /\.(mp4|webm|mov)($|\?)/i.test(s.image) ? `<video src="${esc(s.image)}#t=0.1" muted playsinline webkit-playsinline disablepictureinpicture preload="${i ? 'none' : 'auto'}" aria-hidden="true"></video>` : (i ? `<img data-src="${esc(s.image)}" alt="${esc(s.titleEn || s.titleTa || '')}" decoding="async">` : `<img src="${esc(s.image)}" alt="${esc(s.titleEn || s.titleTa || '')}" fetchpriority="high">`)}</div>`).join('')}
      <span class="blob a"></span><span class="blob b"></span><div class="sparks">${Array.from({ length: 10 }, (_, i) => `<i style="--x:${(i * 37 + 11) % 96}%;--d:${(i % 5) * 1.4}s;--s:${6 + (i % 4) * 3}px"></i>`).join('')}</div>
      <div class="hero-in">
        <span class="chip"><i></i><span class="cl">${bi(S('heroTagTa'), S('heroTagEn') || S('heroTag'))}</span></span>
        <h1>${bi(S('heroTitleTa'), S('heroTitleEn'))}</h1>
        <div class="sub">${bi(S('heroSubTa'), S('heroSubEn'))}</div>
        <div class="promo">${bi(S('promoTa'), S('promoEn'))}</div>
        <div class="btns">${btn('gold', S('btn1Link') || '#products', bi(S('btn1TextTa'), S('btn1TextEn')))}${btn('light', S('btn2Link') || '#rw', bi(S('btn2TextTa'), S('btn2TextEn')))}${btn('glass', S('btn3Link') || '#contact', bi(S('btn3TextTa'), S('btn3TextEn')))}</div>
      </div>
      ${sl.length ? `<div class="cap" id="cap"></div>` : ''}
      ${sl.length > 1 ? `<div class="dots">${sl.map((_, i) => `<button class="${i ? '' : 'on'}" data-slide="${i}" aria-label="Slide ${i + 1}"></button>`).join('')}</div>` : ''}
    </div></div>`;
  const strip = C.strips.length ? (() => { const one = C.strips.map(s => `<span>${bi(s.ta, s.en)}</span>`).join(''); return `<div class="strip-w"><div class="strip"><div class="strip-track">${one}${one}${one}${one}</div></div></div>`; })() : '';
  const act = liveOffers().length > 0;
  const P = {
    strips: strip,
    categories: sec('categories', head(sb('categoriesTitle'), sb('categoriesSub'), 'eyCat'), catCards()),
    products: sec('products', head(sb('productsTitle'), sb('productsSub'), 'eyProd'),
      `<div class="bar"><label class="search">${ico('search')}<input id="q" type="search" placeholder="${matchMedia('(max-width:520px)').matches ? esc(U.search[0]) : esc(U.search[0]) + ' / ' + esc(U.search[1])}" autocomplete="off"></label>
      <div class="chips" id="chips"><button data-c="all" class="on">${u('all')}</button>${C.categories.filter(c => c.visible !== false).map(c => `<button data-c="${esc(c.id)}">${esc(c.icon)} ${bi(c.ta, c.name)}</button>`).join('')}</div></div>
      <div class="grid" id="plistGrid"></div><div class="more" id="plMore"></div>`),
    rw: sec('rw', head(sb('rwTitle'), sb('rwSub'), 'eyRw'), rwCards()),
    offers: (act ? sec('offers', head(sb('offersTitle'), sb('offersSub'), 'eyOffers'), offerCards()) : ''),
    why: sec('why', head(sb('whyTitle'), sb('whySub'), 'eyWhy'), whyCards()),
    gallery: sec('gallery', head(sb('galleryTitle'), sb('galleryDesc'), 'eyGal'),
      g.length ? galHome(g) : `<div class="empty"><b>📷</b>${u('photosSoon')}</div>`),
    about: sec('about', '', aboutBlock()),
    testimonials: reviewsSection(),
    contact: sec('contact', head(sb('contactTitle'), sb('contactSub'), 'eyContact'), contactBlock()),
    cta: ctaBlock()
  };
  return hero + secOrder().map((id, i) => id === 'stats' ? statsHtml(i > 0) : (P[id] || '')).join('') + waGroupBlock();
}
function contactBlock() {
  const s = C.shop;
  return `<div class="contact"><div class="cinfo" data-r="left">
    <div class="ci"><span class="ic">${ico('phone')}</span><div><small>${esc(U.call[1])}</small>${s.phones.map(p => `<div><a href="${telLink(p)}"><b>${esc(p)}</b></a></div>`).join('')}</div></div>
    <div class="ci"><span class="ic">${WA}</span><div><small>WhatsApp</small><a href="${waLink()}" target="_blank" rel="noopener"><b>+${esc(waNum())}</b></a></div></div>
    ${s.email ? `<div class="ci"><span class="ic">${ico('mail')}</span><div><small>${bi(U.emailLbl[0], U.emailLbl[1])}</small><a href="${esc(mailLink(s.email))}"><b>${esc(s.email)}</b></a></div></div>` : ''}
    <div class="ci"><span class="ic">${ico('pin')}</span><div><small>${bi(U.address[0], U.address[1])}</small>${s.address.map(x => `<div>${esc(x)}</div>`).join('')}</div></div>
    <div class="ci"><span class="ic">${ico('clock')}</span><div style="flex:1"><small>${bi(U.hours[0], U.hours[1])}</small>${s.hours.map(x => { const [a, b] = x.split('|'); return `<div class="hr"><span>${esc((a || '').trim())}</span><span>${esc((b || '').trim())}</span></div>`; }).join('')}</div></div>
    <div class="cbtns">${callBtn('dark')}${waBtn()}${btn('line', mapSearch(), u('directions'))}</div></div>
    <div data-r="right">${C.site.mapShow === false ? '' : `<div class="map"><iframe title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(s.mapQuery)}&output=embed"></iframe></div>`}
    <div class="formcard" style="margin-top:18px"><h3>${u('sendEnq')}</h3>${enquiryForm('general')}</div></div></div>`;
}
const WA_GROUP_RE = /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]{10,40}\/?(\?[^\s#]*)?$/;
const waGroupUrl = () => { const so = C.social || {}; if (so.whatsappGroupOn === false) return ''; const v = String(so.whatsappGroup || '').trim(); return WA_GROUP_RE.test(v) ? v : ''; };
const WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.27-1.38A9.9 9.9 0 1 0 12.04 2Zm5.8 14.1c-.25.7-1.45 1.34-2 1.4-.52.06-1.17.09-1.9-.12a17 17 0 0 1-1.72-.64c-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.12 0-1.49.78-2.22 1.06-2.52.28-.3.6-.38.8-.38l.58.01c.19 0 .43-.07.67.5.25.6.84 2.06.91 2.2.07.16.12.33.02.53-.1.2-.15.32-.3.5l-.45.52c-.15.15-.3.31-.13.6.17.3.77 1.27 1.65 2.05 1.14 1 2.1 1.32 2.4 1.47.3.15.47.12.65-.07.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.28.1 1.74.82 2.04.97.3.15.5.22.57.35.08.12.08.72-.17 1.42Z"/></svg>';
const waGroupBlock = () => { const url = waGroupUrl(); if (!url) return ''; const so = C.social;
  return `<section class="wag" id="whatsapp-group"><div class="wrap"><div class="wag-in" data-r="zoom"><div class="wag-t"><span class="wag-ic">${WA_SVG}</span><div><h3>${bi(so.whatsappGroupTitleTa || 'எங்கள் வாட்ஸ்அப் குழுவில் இணையுங்கள்', so.whatsappGroupTitleEn || 'Join our WhatsApp Group')}</h3><p>${bi(so.whatsappGroupTextTa || 'புதிய பொருட்கள், சலுகைகள் மற்றும் அறிவிப்புகளை முதலில் பெறுங்கள்.', so.whatsappGroupTextEn || 'Get new arrivals, offers and updates first.')}</p></div></div><a class="wag-btn" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${WA_SVG}<span>${bi(so.whatsappGroupLabelTa || 'வாட்ஸ்அப் குழுவில் சேரவும்', so.whatsappGroupLabelEn || 'Join Our WhatsApp Group')}</span></a></div></div></section>`; };
const ctaBlock = () => `<div class="wrap"><div class="cta" data-r="zoom"><h2>${bi(U.ctaT[0], U.ctaT[1])}</h2><p style="margin-top:8px;opacity:.85">${bi(U.ctaS[0], U.ctaS[1])}</p><div class="btns">${btn('gold', '#contact', u('whBtn'), 'data-type="wholesale"')}${waBtn()}${callBtn('glass')}</div></div></div>`;

/* ---------- behaviours ---------- */
let heroTimer, io, spy;
/* search: every word must match somewhere; the best match comes FIRST (name starts with it > name has the word > other text) */
function prodRank(p, q) {
  const ws = q.toLowerCase().split(/\s+/).filter(Boolean); if (!ws.length) return 0;
  const cat = catOf(p.category) || {}, nm = [p.name, p.nameTa].join(' ').toLowerCase(), cn = [cat.name, cat.ta].join(' ').toLowerCase(), rest = [p.subtitle, p.description, p.descriptionTa].join(' ').toLowerCase();
  const full = q.toLowerCase().trim(); let sc = 0;
  if (String(p.name || '').toLowerCase().startsWith(full) || String(p.nameTa || '').toLowerCase().startsWith(full)) sc += 1000; else if (nm.includes(full)) sc += 600;
  for (const w of ws) {
    if (nm.split(/[^\p{L}\p{N}]+/u).some(t => t.startsWith(w))) sc += 120; else if (nm.includes(w)) sc += 80; else if (cn.includes(w)) sc += 40; else if (rest.includes(w)) sc += 15; else return -1;
  }
  return sc;
}
function drawProducts() {
  const grid = $('#plistGrid'); if (!grid) return; const k = state.q.trim();
  let list = products.filter(p => state.cat === 'all' || p.category === state.cat);
  const picked = C.site.homeProducts === 'picked' && products.some(p => p.onHome);
  if (k) list = list.map((p, i) => [p, prodRank(p, k), i]).filter(x => x[1] >= 0).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]);
  else if (picked) list = state.cat === 'all' ? list.filter(p => p.onHome) : [...list.filter(p => p.onHome), ...list.filter(p => !p.onHome)];
  const nr = C.site.productsHomeCount, N = nr === undefined || nr === null || nr === '' || !isFinite(Number(nr)) ? 8 : Math.floor(Number(nr));
  const total = (k || !picked || state.cat !== 'all') ? list.length : products.length;
  const lim = N > 0 ? N : 100000;                       /* the same number of products for EVERY category and search */
  grid.innerHTML = list.length ? list.slice(0, lim).map(productCard).join('') : `<div class="empty" style="grid-column:1/-1"><b>🔎</b>${bi(U.notFound[0], U.notFound[1])}</div>`;
  $('#plMore').innerHTML = (list.length > lim || (picked && !k && state.cat === 'all' && products.length > list.length)) ? `<button type="button" class="btn gold big" id="plAll"><span class="t"><span class="lbl">${u('viewProducts')}</span><i aria-hidden="true">›</i></span></button>` : '';
  const pa = $('#plAll'); if (pa) pa.onclick = () => openList('products', false, { cat: state.cat, q: k });
  observe(grid); tilt(grid);
}
function setCat(c) { state.cat = c; $$('#chips button').forEach(x => x.classList.toggle('on', x.dataset.c === c)); drawProducts(); centerChip($('#chips button.on')); }
/* keep the chosen category in the middle of the scrolling chip strip (so the heading of what is shown below is always centred) */
function centerChip(b, instant) {
  const s = b && b.closest('.chips'); if (!s || s.scrollWidth <= s.clientWidth + 2) return;
  const sr = s.getBoundingClientRect(), br = b.getBoundingClientRect(), left = s.scrollLeft + (br.left - sr.left) - (sr.width - br.width) / 2;
  const to = Math.max(0, Math.min(left, s.scrollWidth - s.clientWidth));
  try { s.scrollTo({ left: to, behavior: instant || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } catch { s.scrollLeft = to; }
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.chips button'); if (b) requestAnimationFrame(() => centerChip(b)); });
function tilt(root) { if (!matchMedia('(pointer:fine)').matches) return; $$('.card', root).forEach(c => { let raf = 0, ex = 0, ey = 0; c.onmousemove = e => { ex = e.clientX; ey = e.clientY; if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const r = c.getBoundingClientRect(); c.style.setProperty('--ry', ((ex - r.left) / r.width - .5) * 6 + 'deg'); c.style.setProperty('--rx', (-((ey - r.top) / r.height - .5)) * 6 + 'deg'); }); }; c.onmouseleave = () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); }; }); }
function afterRender() {
  bindForms($('#view')); initFest();
  const hb = $('.hero-box');
  if (hb) {
    const slides = $$('.slide', hb), dots = $$('[data-slide]', hb), cap = $('#cap'); let cur = 0;
    const saveData = !!(navigator.connection && navigator.connection.saveData), vids = slides.map(sl => $('video', sl));
    let inView = true;
    vids.forEach(v => { if (v) sndBtn(v, hb); });   /* one round sound button per sound-ON video, shown only while that video is the current slide */
    const syncHero = () => { vids.forEach((v, i) => { const b = v && v.__btn; if (b) b.style.display = i === cur && vidSound(v.getAttribute('src')) ? '' : 'none'; }); };
    const playCur = () => { vids.forEach((v, k) => { if (!v) return; if (k === cur && inView && !document.hidden && !saveData) { v.muted = !vidSound(v.getAttribute('src')); const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(() => {}); }); } else v.pause(); }); syncHero(); };
    const next = () => { clearTimeout(window.__cxHeroT); if (slides.length < 2) return; const v = vids[cur]; let ms = 6500;
      if (v) { const d = v.duration; ms = isFinite(d) && d > 1 ? Math.min(Math.max(d * 1000, 4000), 20000) : 12000; }
      window.__cxHeroT = setTimeout(() => { if (!inView || document.hidden) return next(); show((cur + 1) % slides.length); }, ms); };
    const ld = k => { const im = slides[k] && $('img[data-src]', slides[k]); if (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); } };   /* hero photos load one slide ahead, not all at once */
    const show = i => { cur = i; ld(i); ld((i + 1) % slides.length); slides.forEach((s, k) => s.classList.toggle('on', k === i)); dots.forEach((d, k) => d.classList.toggle('on', k === i));
      const v = vids[i]; if (v) { try { v.currentTime = 0; } catch (e) { /* not ready yet */ } }
      playCur(); next();
      const sl = C.slides[i]; if (cap && sl) { cap.innerHTML = `<small>${esc(sl.tagTa || sl.tagEn)}</small><b>${esc(sl.titleTa || sl.titleEn)}</b>`; cap.classList.remove('swap'); void cap.offsetWidth; cap.classList.add('swap'); } };
    clearInterval(heroTimer); clearTimeout(window.__cxHeroT); heroTimer = null;
    show(0);
    vids.forEach(v => { if (v) v.addEventListener('loadedmetadata', () => { if (vids[cur] === v) next(); }); });
    if ('IntersectionObserver' in window) new IntersectionObserver(en => { inView = en[0].isIntersecting; playCur(); }, { threshold: .05 }).observe(hb);
    if (window.__cxVis) document.removeEventListener('visibilitychange', window.__cxVis); window.__cxVis = playCur; document.addEventListener('visibilitychange', playCur);
    dots.forEach(d => d.onclick = () => show(+d.dataset.slide));
  }
  if ($('#plistGrid')) { drawProducts(); $('#q').oninput = e => { state.q = e.target.value; drawProducts(); }; $('#chips').onclick = e => { const b = e.target.closest('button'); if (b) setCat(b.dataset.c); }; }
  const gc = $('#gchips');
  if (gc) gc.onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#gchips button').forEach(x => x.classList.toggle('on', x === b));
    $$('#masonry .gi').forEach(g => { const show = b.dataset.c === 'all' || g.dataset.gcat === b.dataset.c; g.classList.toggle('hide', !show); if (show) { g.classList.remove('pop'); void g.offsetWidth; g.classList.add('pop'); } }); };
  observe($('#view')); tilt($('#view'));
  if (spy) spy.disconnect();
  spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const id = e.target.id; urlFollow(id); $$('[data-nav]').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id)); const qa = $('.qnav a.on'), qn = $('.qnav'); if (qa && qn && qn.offsetParent) qn.scrollTo({ left: qa.offsetLeft - (qn.clientWidth - qa.offsetWidth) / 2, behavior: 'smooth' }); } }), { rootMargin: '-35% 0px -60% 0px' });
  $$('#view [id]').forEach(el => { if (NAV.some(n => n[1] === '#' + el.id)) spy.observe(el); });
}
/* the address bar follows the visitor: scrolling or tapping a menu item changes the URL to #home / #gallery / #about ... (replaceState = no extra Back steps) */
function urlFollow(id) {
  try {
    const h = location.hash;
    if (h && !NAV.some(n => n[1] === h) && h !== '#') return;   /* an offer / list / layer is open: leave its own address alone */
    if (h === '#' + id) return;
    history.replaceState(history.state, '', location.pathname + location.search + '#' + id);
  } catch { /* ignore */ }
}
let animMode = 'full';
(function () {
  let bar = null, tick = 0;
  const upd = () => { tick = 0; if (!bar) return; const h = document.documentElement, m = h.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (m > 0 ? Math.min(1, scrollY / m) : 0) + ')'; };
  addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(upd); }, { passive: true });
  const mk = () => { bar = document.createElement('div'); bar.id = 'sprog'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar); upd(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
/* every part of the page gets a scroll effect: footer, contact, lists... (items beside each other appear one after another) */
const AUTO_R = [['.foot .fb', 'up'], ['.foot .fl', 'up'], ['.fgrid > *', 'up'], ['.contact .ci', 'left'], ['.contact .formcard', 'right'], ['.contact .map, .contact iframe', 'zoom'], ['.rwc li', 'left'], ['.strips > *', 'pop'], ['.stat', 'pop'], ['.wag-in', 'zoom'], ['.about .tagline', 'up'], ['.about .cbtns', 'up'], ['.rv-act', 'up'], ['.lp-total', 'flip'], ['.lp-oc', 'up'], ['.lp-search', 'up'], ['.chips', 'up']];
function autoReveal(root) {
  AUTO_R.forEach(([sel, kind]) => { try { $$(sel, root).forEach(el => { if (!el.hasAttribute('data-r')) el.setAttribute('data-r', kind); }); } catch { /* ignore */ } });
  const seen = new Map();
  $$('[data-r]', root).forEach(el => { if (el.style.getPropertyValue('--i')) return; const p = el.parentElement, n = seen.get(p) || 0; seen.set(p, n + 1); el.style.setProperty('--i', Math.min(n, 7)); });
}
function observe(root) {
  animMode = document.documentElement.dataset.anim || 'full'; autoReveal(root);
  if (!io) io = new IntersectionObserver(es => es.forEach(e => {
    const el = e.target, reveal = el.hasAttribute('data-r');
    if (e.isIntersecting) { el.classList.add('in'); if (el.dataset.count) countUp(el); if (animMode !== 'full') io.unobserve(el); }
    else if (animMode === 'full' && reveal && document.documentElement.dataset.perf !== 'lite') { el.classList.remove('in'); /* v2.4.4: leaves the screen -> resets; comes back (scrolling up OR down) -> animates again. Numbers count from 0 again. */ }
  }), { threshold: 0, rootMargin: '0px 0px -40px 0px' });
  if (!window.__cxRevSafe) { window.__cxRevSafe = 1; let rt = 0; const sweep = () => { try { if (animMode === 'off') return; const H = innerHeight; document.querySelectorAll('[data-r]:not(.in)').forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom > 0 && r.top < H && r.width) el.classList.add('in'); }); } catch (e) { /* ignore */ } }; const later = () => { clearTimeout(rt); rt = setTimeout(sweep, 260); }; addEventListener('scroll', later, { passive: true }); addEventListener('touchend', later, { passive: true }); addEventListener('resize', later); document.addEventListener('visibilitychange', later); setInterval(sweep, 1500); }
  $$('[data-r],[data-count]', root).forEach(el => { if (animMode === 'off') { el.classList.add('in'); return; } io.observe(el); });
}
function countUp(el) {
  const m = /^(\D*)(\d+)(.*)$/.exec(el.dataset.count); if (!m) return; const to = +m[2], dur = 1400, t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = m[1] + Math.round(to * (1 - Math.pow(1 - k, 3))) + m[3]; if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}

/* ---------- media safety: broken pictures, video thumbnails, background playback ---------- */
(function () {
  document.addEventListener('error', e => {
    const t = e.target; if (!t || t.tagName !== 'IMG') return;
    const pic = t.closest && t.closest('.fs-pic.has-img'); if (pic) { pic.classList.remove('has-img'); pic.textContent = pic.dataset.em || '🎁'; return; }
    t.style.visibility = 'hidden';
  }, true);
  const prime = v => {
    if (v.dataset.p) return; v.dataset.p = '1'; const mark = () => v.classList.add('rdy');
    const seek = () => { try { const d = v.duration; v.currentTime = isFinite(d) && d > 0 ? Math.min(0.5, d / 3) : 0.1; } catch (e) { /* ignore */ } };
    v.addEventListener('loadedmetadata', seek, { once: true }); v.addEventListener('seeked', mark, { once: true }); v.addEventListener('loadeddata', () => { if (v.readyState >= 2) mark(); }, { once: true });
    v.addEventListener('error', () => v.classList.add('bad'), { once: true });
    setTimeout(() => { if (!v.classList.contains('rdy') && !v.classList.contains('bad') && v.isConnected) { v.preload = 'auto'; try { v.load(); } catch (e) { /* ignore */ } } }, 2500);
    if (v.readyState >= 1) seek();
  };
  let q = 0; const scanV = () => { q = 0; document.querySelectorAll('video.cxv:not([data-p])').forEach(prime); };
  new MutationObserver(ms => { if (!q && ms.some(m => m.addedNodes.length)) q = requestAnimationFrame(scanV); }).observe(document.body || document.documentElement, { childList: true, subtree: true });
  scanV();
  const pauseAll = () => document.querySelectorAll('video').forEach(v => { try { v.pause(); } catch (e) { /* ignore */ } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseAll(); else document.querySelectorAll('#opage.open video.ofd-bg').forEach(v => { const p = v.play(); if (p && p.catch) p.catch(() => {}); }); });
  addEventListener('pagehide', pauseAll);
})();

/* ---------- lightbox ---------- */
let LB = { list: [], i: 0, s: 1, x: 0, y: 0 };
function openLightbox(list, i) { const cur = list[i]; if (cur && isPdf(cur.url)) { window.open(cur.url, '_blank', 'noopener'); return; } list = list.filter(x => !isPdf(x.url)); if (!list.length) return; i = Math.max(0, list.indexOf(cur)); LB.list = list; LB.i = i; $('#lb').classList.add('open'); document.body.style.overflow = 'hidden'; lbShow(0); }
function closeLightbox() { const vd = $('#lbVid'); if (vd) { try { vd.pause(); vd.removeAttribute('src'); vd.load(); } catch (e) { /* ignore */ } } $('#lb').classList.remove('open'); document.body.style.overflow = ''; }
function lbTransform(anim) { const im = $('#lbImg'); im.classList.toggle('anim', !!anim);
  /* v2.6.3: keep the zoomed photo reachable - drag all the way to every edge (top / bottom / left / right), never lose it off-screen */
  if (LB.s > 1) { const st = $('#lbStage'), mx = Math.max(0, (im.offsetWidth * LB.s - st.clientWidth) / 2) + 60, my = Math.max(0, (im.offsetHeight * LB.s - st.clientHeight) / 2) + 60; LB.x = Math.max(-mx, Math.min(mx, LB.x)); LB.y = Math.max(-my, Math.min(my, LB.y)); } im.style.transform = `translate(${LB.x}px,${LB.y}px) scale(${LB.s})`; im.style.cursor = LB.s > 1 ? 'grab' : 'zoom-in'; }
function lbReset() { LB.s = 1; LB.x = 0; LB.y = 0; lbTransform(false); }
function lbShow(dir) {
  const n = LB.list.length; if (!n) return; LB.i = (LB.i + dir + n) % n; const it = LB.list[LB.i], im = $('#lbImg');
  lbReset(); im.classList.remove('fl', 'fr'); void im.offsetWidth; if (dir) im.classList.add(dir > 0 ? 'fl' : 'fr');
  const vd = $('#lbVid'); if (isVid(it.url)) { im.hidden = true; vd.hidden = false; vd.parentNode.hidden = false; applySnd(vd, it.url); vd.src = it.url; const pr = vd.play(); if (pr && pr.catch) pr.catch(() => { vd.muted = true; vd.play().catch(() => {}); }); } else { vd.pause(); vd.hidden = true; vd.parentNode.hidden = true; im.hidden = false; im.src = it.url; } im.alt = it.title || '';
  $('#lbCount').textContent = `${LB.i + 1} / ${n}`;
  $('#lbCap').innerHTML = `${it.title ? `<b>${esc(it.title)}</b>` : ''}${it.description ? `<span>${esc(it.description)}</span>` : ''}`;
  $('#lbP').style.display = $('#lbN').style.display = n > 1 ? '' : 'none';
  [1, -1].forEach(d => { const u = LB.list[(LB.i + d + n) % n].url; if (!isVid(u)) { const o = new Image(); o.src = u; } });
}
function lbZoom(k, ax, ay) { const ns = Math.min(6, Math.max(1, LB.s * k)); if (ns === LB.s) return; const r = ns / LB.s; LB.x = (LB.x - (ax || 0)) * r + (ax || 0); LB.y = (LB.y - (ay || 0)) * r + (ay || 0); LB.s = ns; if (ns === 1) { LB.x = 0; LB.y = 0; } lbTransform(true); }
let kbBound = false;
function initLightbox() {
  $('#lbX').onclick = closeLightbox; $('#lbP').onclick = () => lbShow(-1); $('#lbN').onclick = () => lbShow(1);
  $('#lbZi').onclick = () => lbZoom(1.6); $('#lbZo').onclick = () => lbZoom(1 / 1.6);
  if (!kbBound) { kbBound = true; document.addEventListener('keydown', e => { const lb = $('#lb'); if (!lb || !lb.classList.contains('open')) { if (e.key === 'Escape') closeModals(); return; } if (e.key === 'Escape') closeLightbox(); if (e.key === 'ArrowRight') lbShow(1); if (e.key === 'ArrowLeft') lbShow(-1); if (e.key === '+') lbZoom(1.4); if (e.key === '-') lbZoom(1 / 1.4); }); }
  const st = $('#lbStage'), ptr = new Map(); let start = null, pinch = null, lastTap = 0, moved = 0;
  const center = () => { const r = st.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  st.addEventListener('wheel', e => { e.preventDefault(); const [cx, cy] = center(); lbZoom(e.deltaY < 0 ? 1.25 : .8, e.clientX - cx, e.clientY - cy); }, { passive: false });
  st.addEventListener('pointerdown', e => { if (e.target.closest('.lb-nav,.cxp-ui')) return; st.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0;
    if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: LB.s }; } else start = { x: e.clientX, y: e.clientY, ox: LB.x, oy: LB.y }; });
  st.addEventListener('pointermove', e => { if (!ptr.has(e.pointerId)) return; ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 2 && pinch) { const [a, b] = [...ptr.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); LB.s = Math.min(6, Math.max(1, pinch.s * d / pinch.d)); if (LB.s === 1) { LB.x = 0; LB.y = 0; } lbTransform(false); moved = 99; return; }
    if (!start) return; const dx = e.clientX - start.x, dy = e.clientY - start.y; moved = Math.max(moved, Math.hypot(dx, dy));
    if (LB.s > 1) { LB.x = start.ox + dx; LB.y = start.oy + dy; lbTransform(false); } else if (Math.abs(dx) > Math.abs(dy)) { LB.x = dx * .6; lbTransform(false); } });
  const end = e => { if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId);
    if (pinch) { if (ptr.size < 2) pinch = null; if (!ptr.size) start = null; return; }
    if (!start) return; const dx = e.clientX - start.x; const wasTap = moved < 8; const s0 = start; start = null;
    if (LB.s === 1) { if (Math.abs(dx) > 60) { lbShow(dx < 0 ? 1 : -1); return; } LB.x = 0; lbTransform(true);
      if (wasTap) { const now = Date.now(); if (now - lastTap < 320) { const [cx, cy] = center(); lbZoom(2.4, s0.x - cx, s0.y - cy); lastTap = 0; } else lastTap = now; } }
    else if (wasTap) { const now = Date.now(); if (now - lastTap < 320) { lbReset(); lbTransform(true); lastTap = 0; } else lastTap = now; } };
  st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
  /* v2.6.3: pointer-capture sends the click to the stage, so ANY click / drag-release used to close the viewer. Now it closes only on a real click on the empty dark area (outside the photo), never after a drag or while zoomed. */
  st.addEventListener('click', e => { if (e.target !== st || moved > 8 || LB.s > 1) return; const im = $('#lbImg'), r = im && !im.hidden ? im.getBoundingClientRect() : null; if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return; closeLightbox(); });
}

/* ---------- render + events ---------- */
function prep() {
  const hidden = new Set(C.categories.filter(c => c.visible === false).map(c => c.id));
  products = (C.products || []).filter(p => p.visible !== false && !hidden.has(p.category)).map((p, i) => [p, i]).sort((A, B) => { const a = A[0], b = B[0], md = C.site.productOrder, ca = a.createdAt || 0, cb = b.createdAt || 0, pr = x => (x.price === '' || x.price == null || !isFinite(Number(x.price))) ? Infinity : Number(x.price);
    if (md === 'oldest') return ca - cb || B[1] - A[1];
    if (md === 'az') return String(a.name || '').localeCompare(String(b.name || ''), 'en', { sensitivity: 'base' }) || A[1] - B[1];
    if (md === 'priceLow') return pr(a) - pr(b) || A[1] - B[1];
    if (md === 'priceHigh') { const x = pr(a), y = pr(b); return (x === Infinity ? 1 : 0) - (y === Infinity ? 1 : 0) || y - x || A[1] - B[1]; }
    if (md === 'pinned') { const f = Number(!!b.featured) - Number(!!a.featured); if (f) return f; }
    return cb - ca || A[1] - B[1]; }).map(x => x[0]);
}
/* size / layout settings chosen by the shop owner (stored in site.ui* keys) */
const UI = { uiZoom: 100, uiHeroHeightM: 420, uiHeroHeightD: 600, uiHeroTitleM: 26, uiHeroTitleD: 54, uiLogo: 56, uiColsM: 2, uiColsD: 4, uiRatio: '1/1', uiCatIcon: 72, uiCatColsM: 2, uiGalColsM: 2, uiGalColsD: 4, uiSecPad: 56, uiRadius: 20, uiFontTa: 100, uiFontEn: 100, uiLineSpace: 145, uiLetterSpace: 0, uiAnim: 'full', uiGlow: true };
/* Offers banner settings -> CSS variables (sizes) and switches (effects). Everything is a transform / opacity animation, so it stays smooth. */
function applyFest() {
  const r = document.documentElement, st = r.style, S2 = C.site;
  const num = (k, a, b) => { const v = S2[k]; if (v === '' || v == null || v === false) return null; const x = Number(v); return isFinite(x) && x > 0 ? Math.min(b, Math.max(a, x)) : null; };
  const put = (name, v, u = 'px') => { if (v == null) st.removeProperty(name); else st.setProperty(name, v + u); };
  const sc = Number(S2.festScale); put('--fs-scale', isFinite(sc) && sc > 0 ? Math.min(2, Math.max(.5, sc / 100)) : null, '');
  put('--fs-h', num('festH', 40, 400)); put('--fs-title', num('festFont', 11, 48)); put('--fs-tag', num('festTagFont', 9, 26)); put('--fs-price', num('festPriceFont', 11, 44));
  put('--fs-btn', num('festBtnFont', 10, 28)); put('--fs-btnpad', num('festBtnPad', 4, 30)); put('--fs-pic', num('festPicSize', 36, 150));
  const sp = Number(S2.festSpeed); put('--fs-speed', isFinite(sp) && sp > 0 ? Math.min(2.5, Math.max(.4, sp / 100)) : null, '');
  const on = k => S2[k] !== false && S2[k] !== 'false';
  const sw = (name, ok, v) => st.setProperty(name, ok ? v : 'none');
  sw('--fs-shine', on('festShine'), 'fsSheen'); sw('--fs-beat', on('festPulse'), 'fsBeat'); sw('--fs-float', on('festFloat'), 'fsFloat');
  const ent = on('festEntrance'); sw('--fs-in', ent, 'fsIn'); sw('--fs-pop', ent, 'fsPop'); sw('--fs-popic', ent, 'fsPopPic');
  let q = ['auto', 'full', 'lite', 'off'].includes(String(S2.festQuality)) ? S2.festQuality : 'auto';
  if (q === 'auto') q = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ? 'lite' : 'full';
  r.dataset.fsQ = q;
}
/* ?pv=1 : the small live preview shown inside the admin panel (no visitor counting, only the banner is visible) */
const PV = /[?&]pv=1(&|$)/.test(location.search);
/* ?pick=1 : "Find setting" mode, opened inside the admin panel. Tapping anything sends what was tapped to the admin, which opens that exact setting. No visitor counting. */
const PK = /[?&]pick=1(&|$)/.test(location.search) && window.parent !== window;   /* only inside the admin panel */
if (PV) {
  document.documentElement.classList.add('pv');
  let q = 0, pend = {};
  const size = () => { try { const f = $('#fest'); parent.postMessage({ cxfestH: f ? f.offsetHeight : 0 }, location.origin); } catch { /* ignore */ } };
  addEventListener('message', e => {
    if (e.origin !== location.origin || !e.data || typeof e.data.cxfest !== 'object' || !e.data.cxfest) return;
    Object.assign(pend, e.data.cxfest);
    if (q) return;
    q = requestAnimationFrame(() => {
      q = 0; const o = pend; pend = {}; if (!C) return;
      const struct = ['festBarOn', 'festBtnOn', 'festBtnTa', 'festBtnEn', 'festFxAmount'].some(k => k in o && C.site[k] !== o[k]);
      Object.assign(C.site, o); applyFest();
      if (struct) { const f = $('#fest'); if (f) f.outerHTML = festBar(); else $('#site').insertAdjacentHTML('afterbegin', festBar()); initFest(); }
      size();
    });
  });
  setInterval(size, 500);
}
function applyUI() {
  const g = k => { const v = C.site[k]; return v === undefined || v === null || v === '' ? UI[k] : v; };
  const n = (k, lo, hi) => Math.min(hi, Math.max(lo, Number(g(k)) || UI[k]));
  const st = document.documentElement.style;
  const n2 = (k, lo, hi, d) => { const v = Number(C.site[k]); return Math.min(hi, Math.max(lo, C.site[k] !== '' && C.site[k] != null && isFinite(v) ? v : d)); };
  st.setProperty('--wa-size', n2('waSize', 44, 84, 56) + 'px'); st.setProperty('--wa-bottom', n2('waBottom', 8, 160, 16) + 'px'); st.setProperty('--wa-side', n2('waSide', 4, 60, 14) + 'px');
  st.setProperty('--pdp-btn-h', n2('uiPdpBtnH', 32, 72, 44) + 'px'); st.setProperty('--pdp-btn-fs', n2('uiPdpBtnFont', 10, 22, 13) + 'px');
  st.setProperty('--ui-zoom', n('uiZoom', 70, 130) / 100);
  st.setProperty('--hero-h', n('uiHeroHeightM', 260, 800) + 'px'); st.setProperty('--hero-h-d', n('uiHeroHeightD', 360, 900) + 'px');
  st.setProperty('--hero-title', n('uiHeroTitleM', 16, 56) + 'px'); st.setProperty('--hero-title-d', n('uiHeroTitleD', 24, 96) + 'px');
  st.setProperty('--logo', n('uiLogo', 28, 140) + 'px');
  st.setProperty('--cols-m', n('uiColsM', 1, 2)); st.setProperty('--cols-d', n('uiColsD', 3, 5));
  st.setProperty('--ratio', ['1/1', '4/3', '3/4'].includes(String(g('uiRatio'))) ? g('uiRatio') : '1/1');
  st.setProperty('--cat-ic', n('uiCatIcon', 40, 130) + 'px'); st.setProperty('--cat-cols-m', n('uiCatColsM', 2, 3));
  st.setProperty('--gal-cols-m', n('uiGalColsM', 1, 3)); st.setProperty('--gal-cols-d', n('uiGalColsD', 3, 5));
  st.setProperty('--sec-pad', n('uiSecPad', 16, 140) + 'px'); st.setProperty('--r', n('uiRadius', 0, 40) + 'px');
  const col = (k, v) => { const x = String(C.site[k] || ''); if (/^#[0-9a-f]{6}$/i.test(x)) st.setProperty(v, x); else st.removeProperty(v); };
  col('uiColorBrown', '--brown'); col('uiColorBrown2', '--brown2'); col('uiColorGold', '--gold'); col('uiColorGold2', '--gold2'); col('uiColorCream', '--cream'); col('uiBtnGlass1', '--bg1'); col('uiBtnGlass2', '--bg2'); col('uiBtnHover', '--bh'); col('uiBtnLine', '--bl'); col('uiBtnLineBg', '--blbg');
  const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = /^#[0-9a-f]{6}$/i.test(String(C.site.uiColorBrown || '')) ? C.site.uiColorBrown : '#4a2f20';
  document.documentElement.dataset.fit = C.site.imgFit === 'cover' ? 'cover' : 'contain';
  ['hero', 'products', 'gallery', 'offers', 'about'].forEach(a => { const v = C.site['imgFit' + a[0].toUpperCase() + a.slice(1)]; document.documentElement.dataset['fit' + a[0].toUpperCase() + a.slice(1)] = v === 'cover' ? 'cover' : 'contain'; });
  { const num = (k, lo, hi) => { const v = C.site[k]; if (v === '' || v === undefined || v === null) return null; const x = Number(v); return isFinite(x) && x > 0 ? Math.min(hi, Math.max(lo, x)) : null; };
    const R = []; const css = (sel, o) => { const parts = Object.entries(o).filter(([, v]) => v !== null && v !== undefined && v !== false).map(([k, v]) => k + ':' + v + '!important'); if (parts.length) R.push(sel + '{' + parts.join(';') + '}'); };
    const px = v => v === null ? null : v + 'px';
    const bf = num('uiBrandFont', 10, 44), bt = num('uiBrandTaFont', 8, 30), lh = num('uiLangH', 26, 70), lf = num('uiLangFont', 9, 26), mb = num('uiMenuBtn', 30, 80), qf = num('uiQnavFont', 9, 24), qh = num('uiQnavH', 24, 70), af = num('uiAnnFont', 9, 26), ah = num('uiAnnH', 16, 120);
    const wrap = C.site.uiBrandWrap === true || C.site.uiBrandWrap === 'true';
    css('header.top .brand b, header.top .brand-t b', { 'font-size': px(bf), 'white-space': wrap ? 'normal' : null, 'overflow': wrap ? 'visible' : null, 'text-overflow': wrap ? 'clip' : null });
    css('header.top .brand span.ta, header.top .brand-t .ta', { 'font-size': px(bt), 'white-space': wrap ? 'normal' : null, 'overflow': wrap ? 'visible' : null, 'text-overflow': wrap ? 'clip' : null });
    css('header.top #langBtn.pill, header.top .pill', { 'height': px(lh), 'min-height': px(lh), 'font-size': px(lf) });
    css('header.top #langBtn b', { 'font-size': px(lf) });
    css('header.top .burger', { 'width': px(mb), 'height': px(mb) });
    css('header.top .qnav a', { 'min-height': px(qh) });
    css('header.top .qnav a .ta', { 'font-size': px(qf) });
    css('header.top .qnav a .en', { 'font-size': qf ? Math.max(8, Math.round(qf * .78)) + 'px' : null });
    css('.annc, .annc .ta, .annc .en', { 'font-size': px(af) });
    css('.annc', { 'height': px(ah), 'min-height': px(ah), 'padding-top': ah ? '0' : null, 'padding-bottom': ah ? '0' : null, 'box-sizing': ah ? 'border-box' : null });
    css('.btn:not(.sm)', { 'min-height': px(num('uiBtnH', 30, 90)), 'font-size': px(num('uiBtnFont', 10, 30)), 'padding-left': px(num('uiBtnPadX', 6, 60)), 'padding-right': px(num('uiBtnPadX', 6, 60)), 'border-radius': px(num('uiBtnRadius', 0, 60)) });
    css('.cacts .btn, .btn.sm', { 'font-size': px(num('uiCardBtnFont', 9, 24)), 'min-height': px(num('uiCardBtnH', 26, 70)) });
    css('.card h3, .card h3 .ta, .card h3 .en', { 'font-size': px(num('uiCardTitleFont', 10, 34)) });
    css('.card .d', { 'font-size': px(num('uiCardTextFont', 9, 26)) });
    css('.price, .price b', { 'font-size': px(num('uiPriceFont', 11, 44)) });
    css('.sec-head h2 .ta, .sec-head h2 .en', { 'font-size': px(num('uiSecTitleFont', 14, 70)) });
    css('.foot, .foot p, .foot a, .foot li', { 'font-size': px(num('uiFooterFont', 10, 26)) });
    let el = document.getElementById('cx-ui'); if (!el) { el = document.createElement('style'); el.id = 'cx-ui'; document.head.appendChild(el); } el.textContent = R.join('\n'); }
  document.documentElement.dataset.anim = ['full', 'light', 'off'].includes(String(g('uiAnim'))) ? g('uiAnim') : 'full';
  document.documentElement.dataset.pgfx = ['zoom', 'fade', 'rise', 'drop', 'slide', 'flip', 'zoomout'].includes(String(g('uiPageFx'))) ? g('uiPageFx') : 'zoom';
  document.documentElement.dataset.fx = ['rise', 'zoom', 'slide', 'bounce'].includes(String(g('uiScrollFx'))) ? g('uiScrollFx') : 'rise';
  applyFest();
  document.documentElement.dataset.glow = g('uiGlow') === false || g('uiGlow') === 'false' ? 'off' : 'on';
  /* glow light: each section can be switched ON / OFF in the admin (Display & Sizes > Animations & effects) */
  ['Hero','Fest','Categories','Products','Rw','Offers','Why','Stats','Gallery','About','Reviews','Contact','Fab','Header','Footer'].forEach(k => { const v = g('glowSec' + k); document.documentElement.dataset['gls' + k] = v === false || v === 'false' ? 'off' : 'on'; });
  /* EST badge on the About photo: position (0-100 %), size (40-220 %), on / off */
  { const R2 = document.documentElement, st2 = R2.style, ne = (k, d, lo, hi) => { const v = Number(C.site[k]); return C.site[k] === undefined || C.site[k] === '' || !isFinite(v) ? d : Math.min(hi, Math.max(lo, v)); };
    st2.setProperty('--est-x', ne('aboutEstX', 3, 0, 100)); st2.setProperty('--est-y', ne('aboutEstY', 97, 0, 100)); st2.setProperty('--est-s', (ne('aboutEstSize', 100, 40, 220) / 100).toFixed(2));
    R2.dataset.est = C.site.aboutEstOn === false || C.site.aboutEstOn === 'false' ? 'off' : 'on'; }
}
function renderAll(keep) {
  const y = scrollY; prep(); applyLabels(); applyUI(); buildNav(); clearInterval(heroTimer); clearTimeout(window.__cxHeroT); shell(); markLoaded(); afterRender();
  if (S('seoTitle')) document.title = S('seoTitle'); else if (!document.title) document.title = `${C.shop.name} | ${C.shop.nameTa || ''} – Retail & Wholesale, ${C.shop.city || ''}`;
  if (keep) scrollTo(0, y);
  fitHeader();
}
/* Header never overlaps: if the full menu does not fit (any screen, any font size, Tamil or English) switch to the compact menu (burger + quick pills). */
let fhT = 0;
function fitHeader() {
  const h = document.getElementById('top'); if (!h) return;
  h.classList.remove('compact');
  if (h.classList.contains('hl-split') && innerWidth >= 700) { h.classList.add('compact'); return; }   /* logo left, name centre: always the compact header on bigger screens */
  if (innerWidth < 980) return;
  const nav = h.querySelector('.nav'), kids = [...nav.children].filter(e => e.offsetParent !== null && e.getBoundingClientRect().width > 0);
  let bad = nav.scrollWidth > nav.clientWidth + 1;
  for (let i = 1; i < kids.length && !bad; i++) if (kids[i].getBoundingClientRect().left < kids[i - 1].getBoundingClientRect().right - 1) bad = true;
  const lk = h.querySelector('.links'); if (!bad && lk) { const L = [...lk.children]; if (L.some(a => a.scrollWidth > a.clientWidth + 1)) bad = true; }
  if (bad) h.classList.add('compact');
}
const fitSoon = () => { clearTimeout(fhT); fhT = setTimeout(fitHeader, 120); };
addEventListener('resize', fitSoon); addEventListener('load', fitSoon); addEventListener('orientationchange', fitSoon);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSoon);
new MutationObserver(fitSoon).observe(document.body, { attributes: true, attributeFilter: ['data-lang', 'class'] });
new MutationObserver(fitSoon).observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'data-lang'] });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.of-card[data-offer],.fest-s[data-offer]')) { e.preventDefault(); openOffer(e.target.dataset.offer); } });
document.addEventListener('click', e => {
  if (e.target.closest('[data-opclose]')) { e.preventDefault(); closeOffer(); return; }
  if (e.target.closest('[data-lpclose]')) { e.preventDefault(); closeList(); return; }
  const lpb = e.target.closest('[data-lp]'); if (lpb) { e.preventDefault(); openList(lpb.dataset.lp); return; }
  const lpp = e.target.closest('[data-lpp]'); if (lpp) { $$('[data-lpp]').forEach(x => x.classList.toggle('on', x === lpp)); lppFilter(); return; }
  const lpc = e.target.closest('[data-lpc]'); if (lpc) { $$('[data-lpc]').forEach(x => x.classList.toggle('on', x === lpc)); $$('#lpage .gi').forEach(x => x.classList.toggle('hide', lpc.dataset.lpc !== 'all' && x.dataset.gcat !== lpc.dataset.lpc)); return; }
  const of = e.target.closest('[data-offer]'); if (of) { if (e.target.closest('a[href]') && !e.target.closest('button[data-offer]')) return; e.preventDefault(); openOffer(of.dataset.offer); return; }
  const pd = e.target.closest('[data-pd]'); if (pd) { e.preventDefault(); openProduct(pd.dataset.pd); return; }
  const enq = e.target.closest('[data-enq]'); if (enq) { e.preventDefault(); openEnq(enq.dataset.enq); return; }
  const cat = e.target.closest('[data-cat]'); if (cat) { e.preventDefault(); setCat(cat.dataset.cat); window.cxGo($('#products'), true); return; }
  const gi = e.target.closest('.gi'); if (gi) { if (isPdf(gi.getAttribute('href'))) return; e.preventDefault(); const g = gal(); try { const it = g[+gi.dataset.gi]; if (it && window.cxTrack) window.cxTrack('item', 'g:' + String(it.url).split('/').pop().replace(/\.[^.]*$/, ''), it.title || it.description || 'Photo'); } catch {} openLightbox(g, +gi.dataset.gi); return; }
  const ty = e.target.closest('[data-type]'); if (ty) { const r = $$('#contact input[name=type]'); r.forEach(x => x.checked = x.value === ty.dataset.type); }
  const b = e.target.closest('.btn'); if (b) { const r = b.getBoundingClientRect(), s = document.createElement('span'); s.className = 'rp'; const d = Math.max(r.width, r.height); s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`; b.appendChild(s); setTimeout(() => s.remove(), 600); }
});
/* ---------------------------------------------------------- customer reviews */
const stars = n => `<span class="stars" role="img" aria-label="${n} / 5"><b>${'★'.repeat(n)}</b><i>${'★'.repeat(5 - n)}</i></span>`;
const rvDate = d => { try { return new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); } catch { return ''; } };
const rvHue = n => { let h = 0; for (const ch of String(n || '')) h = (h * 31 + ch.codePointAt(0)) % 360; return h; };
const rvAv = n => `<span class="rv-av" style="--h:${rvHue(n)}" aria-hidden="true">${esc((String(n || '?').trim()[0] || '?').toUpperCase())}</span>`;
const rvCard = (r, i) => `<div class="tc rv" data-r="up" style="--i:${i % 3}"><div class="rv-head">${rvAv(r.name)}<div class="au"><b>${esc(r.name)}</b><small>${esc(rvDate(r.date))}</small></div></div>${stars(r.rating)}<p class="rvt">${esc(r.text)}</p>${r.reply ? `<div class="rvr"><b>${u('rvShopReply')}</b><span>${esc(r.reply)}</span></div>` : ''}</div>`;
const testiCard = (t, i) => `<div class="tc" data-r="up" style="--i:${i % 3}"><div class="rv-head">${rvAv(t.name)}<div class="au"><b>${esc(t.name)}</b><small>${esc(t.role)}</small></div></div><div class="q">“</div><p>${bi(t.textTa, t.textEn)}</p></div>`;
/* newest first: the review (or shop-added comment) that came last is shown first; "featured" ones stay on top */
function rvList() {
  const items = [];
  (C.testimonials || []).forEach((t, i) => items.push({ f: 0, t: Number(t.addedAt) || 0, i, html: testiCard(t, i) }));
  (C.reviews || []).forEach((r, i) => items.push({ f: r.featured ? 1 : 0, t: Date.parse(r.date) || 0, i: 1e6 + i, html: rvCard(r, i) }));
  return items.sort((a, b) => b.f - a.f || b.t - a.t || a.i - b.i).map(x => x.html);
}
function reviewsSection() {
  const cur = C.testimonials || [], cust = C.reviews || [], form = C.site.reviewForm !== false;
  if (!cur.length && !cust.length && !form) return '';
  const avg = cust.length ? cust.reduce((n, r) => n + r.rating, 0) / cust.length : 0;
  const sum = cust.length ? `<div class="rv-sum" data-r="up"><b>${avg.toFixed(1)}</b>${stars(Math.round(avg))}<span>${cust.length === 1 ? u('rvCount1') : esc(U.rvCount[0].replace('{n}', cust.length)) + ' · ' + esc(U.rvCount[1].replace('{n}', cust.length))}</span></div>` : '';
  const all = rvList(), N = Math.floor(Number(C.site.reviewsHomeCount)), shown = N > 0 ? all.slice(0, N) : all;
  const more = all.length > shown.length ? `<div class="rv-act"><button type="button" class="btn gold big" data-lp="reviews"><span class="t"><span class="lbl">★ ${u('seeAllReviews')}</span><i aria-hidden="true">›</i></span></button></div>` : '';
  const write = form ? `<div class="rv-act"><button type="button" class="btn rv-write" data-rv-open><span class="t"><i>★</i> ${u('writeReview')}</span></button></div>` : '';
  const empty = !all.length ? `<p class="rv-none" data-r="up">${u('rvNone')}</p>` : '';
  return sec('testimonials', head(u('reviewsTitle'), '', 'eyReviews'), sum + (shown.length ? `<div class="testi">${shown.join('')}</div>` : '') + empty + more + write);
}
let rvOpened = 0;
const RV_MAX = 500;
const RV_WORDS = [['😞', 'மோசம்', 'Poor'], ['😐', 'சுமார்', 'Fair'], ['🙂', 'நன்று', 'Good'], ['😀', 'மிக நன்று', 'Very good'], ['🤩', 'அருமை', 'Excellent']];
function openReview() {
  rvOpened = Date.now();
  $('#rvBody').innerHTML = `<div class="formcard rvf rvf2"><div class="rvf-top"><span class="rvf-ic">★</span><h3>${u('rvFormTitle')}</h3><span class="rvf-conf" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span></div><form id="rvForm" novalidate autocomplete="off">
    <label class="rvl" for="rvName"><em aria-hidden="true">👤</em>${u('rvYourName')}</label><input id="rvName" name="name" maxlength="60" autocomplete="name">
    <span class="rvl"><em aria-hidden="true">⭐</em>${u('rvYourRating')}</span><div class="rv-rate"><div class="rv-face" id="rvFace" aria-hidden="true">🤔</div><div class="rv-pick" role="radiogroup" aria-label="${esc(U.rvYourRating[1])}">${[1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" aria-checked="false" aria-label="${n} – ${esc(RV_WORDS[n - 1][2])}" data-star="${n}" style="--n:${n}"><span class="st">★</span><em>${RV_WORDS[n - 1][0]}</em></button>`).join('')}</div><div class="rv-word" id="rvWord" aria-live="polite">${bi('நட்சத்திரத்தைத் தொடுங்கள்', 'Tap a star to rate')}</div></div>
    <label class="rvl" for="rvText"><em aria-hidden="true">✍️</em>${u('rvYourText')}</label><textarea id="rvText" name="text" rows="4" maxlength="${RV_MAX}"></textarea>
    <div class="rv-cnt"><span class="rv-bar"><i id="rvBar"></i></span><span id="rvCnt">0 / ${RV_MAX}</span></div>
    <input class="rv-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p class="rv-msg" id="rvMsg" role="alert"></p><button class="btn rv-send" type="submit" id="rvSend"><span class="t">➤ ${u('rvSend')}</span></button></form></div>`;
  closeModals(); $('#rvModal').classList.add('open'); setTimeout(() => { const n = $('#rvName'); if (n) n.focus(); }, 80);
}
/* little coloured sparks that fly out of the star you tap */
function rvBurst(btn, n) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cols = ['#ff9f1c', '#f4511e', '#ee0979', '#8e2de2', '#f5b301', '#1fa85a'];
  for (let k = 0; k < 6 + n * 2; k++) { const s = document.createElement('i'); s.className = 'rv-spark'; const a = Math.random() * Math.PI * 2, d = 26 + Math.random() * 30 + n * 4;
    s.style.cssText = `--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;background:${cols[k % cols.length]}`; btn.appendChild(s); setTimeout(() => s.remove(), 750); }
}
const rvErr = k => { const e = U[k] || U.rvErr; return e[0] + ' / ' + e[1]; };
async function submitReviewForm(f) {
  const msg = $('#rvMsg'), val = f.querySelector('[aria-checked=true]'), name = f.name.value.trim(), text = f.text.value.trim();
  msg.className = 'rv-msg';
  if (name.length < 2) { msg.textContent = rvErr('rvErrName'); return; }
  if (!val) { msg.textContent = rvErr('rvErrRating'); return; }
  if (text.length < 1 || text.length > RV_MAX) { msg.textContent = rvErr('rvErrText'); return; }
  const btn = $('#rvSend'); btn.disabled = true;
  try {
    const r = await fetch('/api/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, text, rating: +val.dataset.star, website: f.website.value, t: Date.now() - rvOpened }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { msg.textContent = rvErr(({ name: 'rvErrName', text: 'rvErrText', rating: 'rvErrRating', links: 'rvErrLinks', limit: 'rvErrLimit' })[j.error] || 'rvErr'); btn.disabled = false; return; }
    const k = j.status === 'approved' ? 'rvThanksLive' : 'rvThanksPending';
    $('#rvBody').innerHTML = `<div class="formcard rv-ok"><div class="rv-tick">✓</div><p>${u(k)}</p></div>`;
    setTimeout(() => { const m = $('#rvModal'); if (m && m.classList.contains('open')) { closeModals(); syncSoon(); } }, 1800);   /* closes by itself after the thank-you */
    if (j.status === 'approved') { fetch('/api/content', { cache: 'no-store' }).then(x => x.json()).then(n => { C.reviews = n.reviews || []; const y = scrollY; const s = $('#testimonials'); if (s) { s.outerHTML = reviewsSection(); markLoaded(); afterRender && afterRender(); scrollTo(0, y); } }).catch(() => {}); }
  } catch { msg.textContent = rvErr('rvErr'); btn.disabled = false; }
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-rv-open]')) { e.preventDefault(); openReview(); return; }
  const m = e.target.closest('[data-rv-more]'); if (m) { $$('[data-rvx]').forEach(x => x.hidden = false); m.closest('.rv-act').remove(); return; }
  const st = e.target.closest('[data-star]'); if (st) { const n = +st.dataset.star, bs = $$('[data-star]', st.parentNode); bs.forEach(b => b.classList.remove('on', 'cur')); void st.offsetWidth;
    bs.forEach(b => { const k = +b.dataset.star; b.classList.toggle('on', k <= n); b.classList.toggle('cur', k === n); b.setAttribute('aria-checked', String(k === n)); });
    st.parentNode.dataset.val = n; rvBurst(st, n);
    const w = RV_WORDS[n - 1], el = $('#rvWord'), fc = $('#rvFace'); if (el) { el.innerHTML = bi(w[1], w[2]); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
    if (fc) { fc.textContent = w[0]; fc.dataset.v = n; fc.classList.remove('pop'); void fc.offsetWidth; fc.classList.add('pop'); } }
});
document.addEventListener('submit', e => { if (e.target.id === 'rvForm') { e.preventDefault(); submitReviewForm(e.target); } });
document.addEventListener('input', e => { if (e.target.id !== 'rvText') return; const n = e.target.value.length, c = $('#rvCnt'), b = $('#rvBar'); if (c) { c.textContent = n + ' / ' + RV_MAX; c.classList.toggle('warn', n >= RV_MAX - 40); } if (b) b.style.width = Math.min(100, n / RV_MAX * 100) + '%'; });

/* ---------- top announcement bar (colour, effect, speed, on/off – all from Admin > Header & Footer) ---------- */
function anncHtml() {
  const a = C.site || {}; if (a.annOn === false) return '';
  const ta = S('announcementTa'), en = S('announcement'); if (!ta && !en) return '';
  const hex = v => /^#[0-9a-f]{6}$/i.test(String(v || '')) ? v : '';
  const st = ['festive', 'rainbow', 'gold', 'green', 'royal', 'brown', 'custom'].includes(a.annStyle) ? a.annStyle : 'festive';
  const fx = ['shine', 'marquee', 'pulse', 'bounce', 'glow', 'none'].includes(a.annEffect) ? a.annEffect : 'shine';
  const sp = Math.min(60, Math.max(4, Number(a.annSpeed) || 10));
  const vars = [];
  if (st === 'custom') { const c1 = hex(a.annC1) || '#c2185b', c2 = hex(a.annC2) || '#ff6f00'; vars.push('--ab1:' + c1, '--ab2:' + c2); }
  const tc = hex(a.annTextColor); if (tc) vars.push('--at:' + tc);
  vars.push('--as:' + sp + 's');
  const deco = String(a.annDeco === undefined ? '✨ 🎉' : a.annDeco).trim().split(/\s+/).filter(Boolean).slice(0, 4);
  const dl = deco.length ? `<span class="ann-d l" aria-hidden="true">${esc(deco.join(' '))}</span>` : '', dr = deco.length ? `<span class="ann-d r" aria-hidden="true">${esc([...deco].reverse().join(' '))}</span>` : '';
  const msg = bi(ta, en);
  const body = fx === 'marquee' ? `<div class="ann-track"><span class="ann-txt">${msg}</span><span class="ann-txt" aria-hidden="true">${msg}</span><span class="ann-txt" aria-hidden="true">${msg}</span><span class="ann-txt" aria-hidden="true">${msg}</span></div>` : `<span class="ann-txt">${msg}</span>`;
  return `<div class="annc ann-${st} ann-fx-${fx} ${a.annFlow === false ? '' : 'flow'} ${a.annBold === false ? '' : 'bold'}" style="${vars.join(';')}">${dl}<div class="ann-in">${body}</div>${dr}</div>`;
}

let lastY = scrollY, ticking = false; const sEl = {};
let fabT = 0;
/* floating WhatsApp button hides once the footer line above "© … All rights reserved / Website created by" reaches it */
function fabFootCheck() {
  const f = $('.fab'), lg = $('footer.foot .legal'); if (!f) return;
  let hide = false;
  if (lg) { const w = $('.wa', f), lim = w ? w.getBoundingClientRect().top + 8 : innerHeight - 70; hide = lg.getBoundingClientRect().top < lim + (w ? w.offsetHeight : 0); }
  if (hide !== f.classList.contains('foot-end')) f.classList.toggle('foot-end', hide);
}
addEventListener('resize', () => { try { fabFootCheck(); } catch (e) { /* ignore */ } }, { passive: true });
addEventListener('scroll', () => { try { fabFootCheck(); } catch (e) { /* ignore */ } }, { passive: true });
function onScroll() {
  ticking = false;
  if (C && C.site.waAutoHide === true && innerWidth < 760) { const f = $('.fab'); if (f) { f.classList.add('away'); clearTimeout(fabT); fabT = setTimeout(() => f.classList.remove('away'), 650); } }
  const y = scrollY, root = document.documentElement;
  fabFootCheck();
  if (!sEl.p || !sEl.p.isConnected) { sEl.p = $('#progress'); sEl.t = $('#top'); sEl.u = $('#toTop'); }
  if (sEl.p && sEl.p.offsetParent !== null) { const h = root.scrollHeight - innerHeight; sEl.p.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0).toFixed(4) + ')'; }
  const t = sEl.t; if (t) { const on = y > 10; if (on !== sEl.ts) { sEl.ts = on; t.classList.toggle('scrolled', on); } } const up = sEl.u; if (up) { const on = y > 600; if (on !== sEl.us) { sEl.us = on; up.classList.toggle('show', on); } }
  const dy = y - lastY; if (Math.abs(dy) > 4) { const d = dy > 0 ? 'down' : 'up'; if (root.dataset.dir !== d) root.dataset.dir = d; lastY = y; }
  if (animMode === 'full' && document.documentElement.dataset.perf !== 'lite' && y < 1100) { const hb = $('.hero-box'); if (hb) hb.style.setProperty('--py', Math.min(y * (innerWidth < 760 ? .1 : .2), 80).toFixed(1) + 'px'); }
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
let pmRaf = 0, pmE = null; document.addEventListener('pointermove', e => { pmE = e; if (pmRaf) return; pmRaf = requestAnimationFrame(() => { pmRaf = 0; const ev = pmE; const t = ev && ev.target.closest && ev.target.closest('.btn,.card,.offer'); if (!t) return; const r = t.getBoundingClientRect(); t.style.setProperty('--mx', (ev.clientX - r.left) + 'px'); t.style.setProperty('--my', (ev.clientY - r.top) + 'px'); }); }, { passive: true });

function loadContent() {
  const seed = document.getElementById('seed');
  if (seed) { try { return Promise.resolve(JSON.parse(seed.textContent)); } catch { /* fall through to network */ } }
  return fetch('/api/content', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
}
async function boot() {
  try { const s = localStorage.getItem('cx-lang'); if (['both', 'ta', 'en'].includes(s)) document.body.dataset.lang = s; } catch {}
  const t0 = Date.now(), sp = $('#splash');
  const hideSplash = () => { if (!sp || sp.classList.contains('out')) return; sp.classList.add('out'); setTimeout(() => { sp.style.display = 'none'; }, 900); };
  setTimeout(hideSplash, 10000); /* safety: the loading screen can never stay forever */
  try { C = await loadContent(); }
  catch { sp.innerHTML = '<div style="text-align:center;padding:0 24px"><p style="margin:0 0 16px;font-size:16px">Could not load the website. Please check your connection and try again.</p><button onclick="location.reload()" style="background:#c8902e;color:#fff;border:0;border-radius:99px;padding:12px 28px;font:700 16px inherit;cursor:pointer">Try again</button></div>'; return; }
  try { renderAll(false); } catch (e) { console.error(e); }
  if (!PV && !PK) initBackGuard();
  if (PK) { try { initPick(); } catch (e) { console.error(e); } }
  setTimeout(hideSplash, Math.max(0, 350 - (Date.now() - t0)));
  { const pp = new URLSearchParams(location.search).get('p'); if (pp && products.some(x => x.id === pp)) { try { history.replaceState(history.state, '', location.pathname + location.hash); } catch {} setTimeout(() => openProduct(pp), 450); } }   /* shared product link: opens that product directly */
  const oh = location.hash.match(/^#offer-(.+)$/);
  if (oh) { try { history.replaceState({ op: null }, '', location.pathname); history.pushState({ op: 1 }, '', location.hash || '#offer-' + oh[1]); } catch {} openOffer(decodeURIComponent(oh[1]), true); }
  else { let el = null; try { el = location.hash && $(location.hash); } catch {} if (el) setTimeout(() => window.cxGo(el, false), 700); }
  const lh = location.hash.match(/^#all-(offers|gallery|reviews|products)$/); if (lh) { try { history.replaceState({ lp: null }, '', location.pathname); history.pushState({ lp: lh[1] }, '', '#all-' + lh[1]); } catch {} openList(lh[1], true); }
  if (!PV && !PK) { visitCount(); liveSync(); } else if (PV) { try { sp.style.display = 'none'; } catch {} }
}
/* The website follows the admin panel: when the admin saves, every open page updates itself within seconds (no manual refresh). */
function liveSync() {
  let busy = false;
  const check = async () => {
    if (busy || document.hidden) return; busy = true;
    try {
      const r = await fetch('/api/ver', { cache: 'no-store' });
      if (r.ok) { const j = await r.json(); if (j && j.v && C && j.v !== C.v) {
        if (document.querySelector('.modal.open, .opage.open, #lb.open, body.menu-open')) { busy = false; return; }   /* never interrupt a visitor who is reading an offer / filling a form */
        const n = await (await fetch('/api/content', { cache: 'no-store' })).json();
        if (n && n.shop && n.site) { C = n; renderAll(true); }
      } }
    } catch { /* offline: try again later */ }
    busy = false;
  };
  window.cxSync = check;
  setInterval(check, 12000); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
}
/* ---------- Find setting (admin only, inside ?pick=1) ---------- */
function initPick() {
  document.documentElement.classList.add('pk');
  const bar = document.createElement('div'); bar.id = 'pkbar'; bar.textContent = '🎯 மாற்ற வேண்டியதைத் தொடுங்கள் · Tap what you want to change';
  const box = document.createElement('div'); box.id = 'pkhl';
  document.body.appendChild(bar); document.body.appendChild(box);
  const txt = el => String(el && (el.innerText || el.textContent) || '').replace(/\s+/g, ' ').trim();
  const place = el => { try { const r = el.getBoundingClientRect(); Object.assign(box.style, { display: 'block', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); } catch { /* ignore */ } };
  const pickEl = t => { if (!t || t.nodeType !== 1) return null; const l = t.closest('.ta,.en'); return l ? (l.parentElement || l) : t; };
  addEventListener('pointerover', e => { const el = pickEl(e.target); if (el && el !== document.body && el !== document.documentElement && !el.closest('#pkbar')) place(el); }, true);
  const urlOf = n => { if (n.tagName === 'IMG') return n.currentSrc || n.src || ''; const m = /url\(["']?([^"')]+)/.exec(getComputedStyle(n).backgroundImage || ''); return m ? m[1] : ''; };
  addEventListener('click', e => {
    if (e.target.closest && e.target.closest('#pkbar')) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    const t = e.target; const el = pickEl(t); if (!el) return; place(el);
    let texts = [];
    const lang = t.closest && t.closest('.ta,.en');
    if (lang && lang.parentElement) texts = [...lang.parentElement.querySelectorAll(':scope > .ta, :scope > .en')].map(txt);
    if (!texts.filter(Boolean).length) { let n = t; for (let i = 0; i < 5 && n && n !== document.body; i++, n = n.parentElement) { const x = txt(n); if (x && x.length <= 300) { texts = [x]; break; } } }
    texts = [...new Set(texts.filter(Boolean))].slice(0, 4).map(x => x.slice(0, 300));
    const imgs = []; try { for (const n of document.elementsFromPoint(e.clientX, e.clientY).slice(0, 8)) { const u = urlOf(n); if (u && !imgs.includes(u)) imgs.push(u); } } catch { /* ignore */ }
    const sec = (t.closest && (t.closest('#top') ? 'top' : t.closest('#foot') ? 'foot' : t.closest('#fest') ? 'fest' : (t.closest('section[id]') || t.closest('[id="home"]') || {}).id)) || '';
    const ctx = t.closest && (t.closest('.opage') ? 'offer' : t.closest('#pModal') ? 'product' : t.closest('#enqModal') ? 'enquiry' : t.closest('#rvModal') ? 'review' : '') || '';
    const kind = t.closest && t.closest('a.btn,button,.btn,[class*="btn"]') ? 'button' : (t.closest && t.closest('h1,h2,h3,h4,h5,h6') ? 'heading' : (texts.length ? 'text' : (imgs.length ? 'photo' : 'text')));
    bar.textContent = '✓ கிடைத்தது · Found – opening in Admin…';
    setTimeout(() => { try { parent.postMessage({ cxpick: { texts, imgs: imgs.slice(0, 6), sec, ctx, kind } }, location.origin); } catch { /* ignore */ } }, 350);
  }, true);
  ['submit', 'dblclick', 'contextmenu'].forEach(ev => addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); }, true));
}
function visitCount() {
  let v = ''; try { v = localStorage.getItem('cx_v') || ''; if (!v) { v = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^\w-]/g, ''); localStorage.setItem('cx_v', v); } } catch { v = Math.random().toString(36).slice(2) + Date.now().toString(36); }
  let src = '', ref = ''; try { const q = new URLSearchParams(location.search); src = (q.get('src') || q.get('utm_source') || '').slice(0, 24); if (document.referrer) ref = new URL(document.referrer).hostname; } catch {}
  const post = o => { try { const b = JSON.stringify(Object.assign({ v }, o)); if (navigator.sendBeacon) navigator.sendBeacon('/api/hit', new Blob([b], { type: 'application/json' })); else fetch('/api/hit', { method: 'POST', body: b, headers: { 'Content-Type': 'application/json' }, keepalive: true }); } catch {} };
  const hit = k => post(k === 'view' ? { t: k, r: ref, s: src, tp: navigator.maxTouchPoints || 0 } : { t: k });
  /* which product / offer / photo / section the visitor opened (counted once per visit) */
  const sent = new Set();
  window.cxTrack = (t, k, n) => { k = String(k || '').replace(/[^\w:-]/g, '').slice(0, 42); if (!k || sent.has(t + k)) return; sent.add(t + k); post({ t, k, n: String(n || '').slice(0, 80) }); };
  hit('view'); setInterval(() => { if (!document.hidden) hit('ping'); }, 25000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) hit('ping'); });
  try { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.target.id) { io.unobserve(e.target); window.cxTrack('sec', e.target.id); } }), { threshold: 0.35 }); const obs = () => document.querySelectorAll('section.sec[id]').forEach(el => io.observe(el)); setTimeout(obs, 600); setTimeout(obs, 3000); } catch {}
}
boot();
/* ---------- v2.5.6: swipe / arrow buttons / keyboard arrows for every multi-photo & multi-video slider ----------
   product page photos, first-page (hero) slides. (The full-screen photo viewer and the offers banner already had their own arrows.) */
(function () {
  const typing = t => !!(t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]'));
  const navBtn = (cls, label, icon) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cx-nav ' + cls; b.setAttribute('aria-label', label); b.innerHTML = ico(icon); return b; };

  /* ----- product page ----- */
  function pdpNav() {
    const tr = $('#pdTrack'); if (!tr || tr.__cxNav) return;
    const slides = $$('.pdp-s', tr), n = slides.length; if (n < 2) return;
    tr.__cxNav = 1;
    const box = tr.parentNode, W = () => tr.clientWidth || 1;
    const cur = () => Math.max(0, Math.min(n - 1, Math.round(tr.scrollLeft / W())));
    const go = i => { i = (i + n) % n; tr.scrollTo({ left: i * W(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
    tr.__go = d => go(cur() + d);
    const p = navBtn('p', 'Previous photo', 'left'), nx = navBtn('n', 'Next photo', 'right'), ct = document.createElement('span'); ct.className = 'cx-count';
    const upd = () => { ct.textContent = (cur() + 1) + ' / ' + n; };
    p.onclick = e => { e.stopPropagation(); go(cur() - 1); }; nx.onclick = e => { e.stopPropagation(); go(cur() + 1); };
    box.append(p, nx, ct); upd(); tr.addEventListener('scroll', upd, { passive: true });
    tr.tabIndex = 0; tr.setAttribute('aria-label', 'Photos – use left / right arrow keys');
    /* mouse drag (laptop / desktop): drag the photo sideways like a finger swipe */
    let down = null, drag = false, sup = false;
    tr.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('.cxp-ui,.cxp-bar,video')) return; down = { x: e.clientX, s: tr.scrollLeft, id: e.pointerId }; drag = false; sup = false; });
    tr.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x; if (Math.abs(dx) > 6) { if (!drag) { drag = true; tr.style.scrollSnapType = 'none'; tr.style.cursor = 'grabbing'; try { tr.setPointerCapture(down.id); } catch (x) { /* ignore */ } } tr.scrollLeft = down.s - dx; } });
    const up = e => { if (!down) return; const dx = e.clientX - down.x, b = Math.round(down.s / W()); const was = drag; down = null; drag = false; sup = was;
      if (!was) return; tr.style.scrollSnapType = ''; tr.style.cursor = ''; let i = b + (dx < -50 ? 1 : dx > 50 ? -1 : 0); i = Math.max(0, Math.min(n - 1, i)); tr.scrollTo({ left: i * W(), behavior: 'smooth' }); };
    tr.addEventListener('pointerup', up); tr.addEventListener('pointercancel', up);
    tr.addEventListener('click', e => { if (sup) { sup = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }

  /* ----- first-page (hero) slides: the dots already switch slides, the arrows / swipe / keys just press the next or previous dot ----- */
  /* v2.6.1: the first-page background slides change BY THEMSELVES only - no arrow buttons, no swipe, no keyboard (mobile, tablet, laptop, desktop) */
  function heroNav() { $$('.hero-box .hero-nav').forEach(x => x.remove()); }

  /* ----- keyboard: ← / → ----- */
  document.addEventListener('keydown', e => {
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || typing(e.target)) return;
    if ($('#lb.open')) return;   /* the full-screen viewer has its own arrows */
    const d = e.key === 'ArrowRight' ? 1 : -1;
    const pm = $('#pModal.open'); if (pm) { const tr = $('#pdTrack'); if (tr && tr.__go) { e.preventDefault(); tr.__go(d); } return; }
    if ($('.modal.open') || document.body.classList.contains('op-open') || document.body.classList.contains('menu-open')) return;
  });

  /* hook into the places that draw these sliders */
  try { const o = openProduct; openProduct = function () { const r = o.apply(this, arguments); try { pdpNav(); } catch (x) { /* ignore */ } return r; }; } catch (x) { /* ignore */ }
  try { const a = afterRender; afterRender = function () { const r = a.apply(this, arguments); try { heroNav(); } catch (x) { /* ignore */ } return r; }; } catch (x) { /* ignore */ }
  try { heroNav(); pdpNav(); } catch (x) { /* ignore */ }
})();

})();

/* ---- Menu / section links: land exactly on the section, below the sticky header ---------------------------
   The header height is measured live; the position is corrected again while images and animations settle,
   so a menu tap never ends up in the wrong place. */
(function () {
  const hdr = () => { const h = document.getElementById('top'); return h ? h.getBoundingClientRect().height : 0; };
  const setVar = () => { document.documentElement.style.setProperty('--hdr-h', Math.ceil(hdr()) + 'px'); };
  const absTop = el => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };   /* ignores animation transforms */
  let token = 0;
  ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, () => { token++; }, { passive: true }));
  /* lands with the section's TITLE just under the header (the empty top padding of the section is skipped) */
  const target = el => { let pad = 0; try { pad = parseFloat(getComputedStyle(el).paddingTop) || 0; } catch { /* ignore */ } return Math.max(0, Math.round(absTop(el) + (pad > 20 ? pad - 14 : 0) - hdr() - (pad > 20 ? 0 : 6))); };
  window.cxGo = function (el, smooth) {
    if (!el) return; setVar();
    const my = ++token;
    const far = Math.abs(target(el) - scrollY) > innerHeight * 1.6;   /* far away: jump straight there instead of racing past every other section */
    scrollTo({ top: target(el), behavior: smooth && !far ? 'smooth' : 'auto' });
    [450, 1000, 1900].forEach(ms => setTimeout(() => { if (token !== my) return; const t = target(el); if (Math.abs(scrollY - t) > 3) scrollTo({ top: t, behavior: 'auto' }); }, ms));
  };
  addEventListener('resize', setVar); addEventListener('orientationchange', setVar); addEventListener('load', setVar); setTimeout(setVar, 300); setTimeout(setVar, 1500);
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const id = (a.getAttribute('href') || '').slice(1); if (!id) return;
    if (a.getAttributeNames().some(n => n.startsWith('data-') && n !== 'data-nav')) return;   /* product / offer / category links keep their own behaviour */
    let el = null; try { el = document.getElementById(id); } catch { /* ignore */ }
    if (!el) return;
    e.preventDefault();
    setTimeout(() => { window.cxGo(el, true); try { history.replaceState(history.state, '', '#' + id); } catch { /* ignore */ } }, 80);   /* after the mobile drawer has closed */
  }, true);
})();

/* ---------- Running glow light round EVERY box (admin: Display & Sizes > Animations & effects) ----------
   v2.5: ALWAYS ON. Every box that is on (or near) the screen glows at the same time - no limit, no box is skipped.
   The light moves with transform only (GPU). A watchdog restarts any light that was stopped by the browser (tab switch, back / forward, low memory, busy phone),
   so it can never stay stuck or dead until the visitor refreshes the page. */
(function () {
  try {
    const SEL = '.cats .cat, .card[data-pcat], .of-card, .fest-s, .gi, .why > *, .stat, .rwc, .testi > *, .ci';
    const R = document.documentElement; let t = 0, n = 0, io = null, ioC = null, ro = null;
    const site = () => { const c = window.__cxC; return c && c.site ? c.site : {}; };
    const DEFC = ['#ff3b6b', '#ffb02e', '#3ddc84', '#3fb4ff', '#a78bfa'];
    const OFFMAP = [['#home','Hero'],['#fest','Fest'],['#categories','Categories'],['#products','Products'],['#rw','Rw'],['#offers','Offers'],['#why','Why'],['.stats','Stats'],['#gallery','Gallery'],['#about','About'],['#testimonials','Reviews'],['#contact','Contact'],['.fab','Fab'],['header.top','Header'],['#foot','Footer']];
    function apply() {
      const st = site(), offv = st.glowBoxes === false || st.glowBoxes === 'false';
      R.dataset.glBox = offv ? 'off' : 'on';
      const num = (k, d, lo, hi) => { const v = Number(st[k]); return st[k] === undefined || st[k] === '' || !isFinite(v) ? d : Math.min(hi, Math.max(lo, v)); };
      const cols = DEFC.map((d, i) => { const v = st['glowC' + (i + 1)]; return /^#[0-9a-f]{6}$/i.test(String(v || '')) ? v : d; });
      cols.forEach((c, i) => R.style.setProperty('--gc' + (i + 1), c));
      const h = parseInt(cols[0].slice(1), 16); R.style.setProperty('--gc-soft', 'rgba(' + (h >> 16) + ',' + ((h >> 8) & 255) + ',' + (h & 255) + ',.35)');
      R.style.setProperty('--gl-w', num('glowW', 2.5, 1, 6) + 'px'); R.style.setProperty('--gl-s', (st.glowSpeed === 2.5 || st.glowSpeed === '2.5' ? 1.6 : num('glowSpeed', 1.6, 0.6, 20)) + 's');   /* 2.5 s was the old default: upgraded to the faster 1.6 s */ R.style.setProperty('--gl-arc', (num('glowArc', 30, 5, 100) * 3.6).toFixed(1) + 'deg');
      return !offv;
    }
    const size = (el) => { const r = el.getBoundingClientRect(); if (r.width) el.style.setProperty('--gd', Math.ceil(Math.hypot(r.width, r.height)) + 8 + 'px'); };
    const add = () => {
      const host = document.getElementById('site') || document.body; if (!apply()) return;
      if (!io) {
        ioC = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('gl-v', e.isIntersecting)), { rootMargin: '0px' });
        io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('gl-v', e.isIntersecting)), { rootMargin: '600px 0px' });
        ro = new ResizeObserver(es => es.forEach(e => { const b = e.borderBoxSize && e.borderBoxSize[0]; const w = b ? b.inlineSize : e.contentRect.width, h = b ? b.blockSize : e.contentRect.height; if (w) e.target.style.setProperty('--gd', Math.ceil(Math.hypot(w, h)) + 8 + 'px'); }));
      }
      const OFFS = OFFMAP.filter(x => R.dataset['gls' + x[1]] === 'off').map(x => x[0]).join(',');
      host.querySelectorAll(SEL).forEach(el => {
        if (el.classList.contains('gl-t') && el.querySelector(':scope>.gfx')) return;
        if (OFFS && el.closest(OFFS)) return;
        if (!el.classList.contains('gl-t')) { el.classList.add('gl-t'); if (getComputedStyle(el).position === 'static') el.classList.add('gl-rel'); el.style.setProperty('--gdl', (-(n++ % 7) * 0.9).toFixed(1) + 's'); }
        el.insertAdjacentHTML('beforeend', '<span class="gbl" aria-hidden="true"></span><span class="gfx" aria-hidden="true"><i></i></span>');
        size(el); (el.matches('.card[data-pcat]') ? ioC : io).observe(el); ro.observe(el);
      });
    };
    /* watchdog: a light that is not running (paused / finished / dropped by the browser) is restarted at once */
    const heal = () => {
      if (document.hidden || R.dataset.anim === 'off' || R.dataset.glBox === 'off' || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
      document.querySelectorAll('.gl-t.gl-v>.gfx>i').forEach(i => {
        let ok = false; try { const a = i.getAnimations(); ok = a.length > 0 && a.every(x => x.playState === 'running'); } catch (e) { ok = true; }
        if (!ok) { i.style.animation = 'none'; void i.offsetWidth; i.style.animation = ''; }
      });
    };
    const later = () => { clearTimeout(t); t = setTimeout(add, 60); };
    if (!window.IntersectionObserver || !window.ResizeObserver) return;
    new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(x => x.nodeType === 1 && !x.classList.contains('gbl') && !x.classList.contains('gfx') && !x.classList.contains('mouse-fx')))) later(); }).observe(document.body, { childList: true, subtree: true });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
    addEventListener('load', later);
    setInterval(() => { add(); heal(); }, 3000);
    ['visibilitychange', 'pageshow', 'focus', 'online', 'orientationchange', 'resize'].forEach(ev => addEventListener(ev, () => { later(); setTimeout(heal, 120); }));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { later(); setTimeout(heal, 120); } });
  } catch (e) { /* decoration only */ }
})();

/* ---------- v2.3 mouse experience (laptop / PC only; touch screens never run this) ----------
   soft light that follows the mouse, magnetic buttons, click ripple. All moves use transform / opacity only (GPU), one rAF at a time, paused when the tab is hidden. */
(function () {
  try {
    const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    document.addEventListener('pointerdown', e => {
      const b = e.target.closest && e.target.closest('.btn'); if (!b || b.closest('.exit-btns')) return;
      const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, i = document.createElement('i'); i.className = 'rip';
      i.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
      b.appendChild(i); i.addEventListener('animationend', () => i.remove(), { once: true }); setTimeout(() => i.remove(), 900);
    }, { passive: true });
    if (!fine || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    /* mouse light: style, size, colours, brightness, smoothness come from the admin (Display & Sizes > Mouse light) */
    const cfg = () => {
      const s = (window.__cxC && window.__cxC.site) || {};
      const num = (k, d, lo, hi) => { const v = Number(s[k]); return s[k] === undefined || s[k] === '' || !isFinite(v) ? d : Math.min(hi, Math.max(lo, v)); };
      const col = (k, d) => /^#[0-9a-f]{6}$/i.test(String(s[k] || '')) ? s[k] : d;
      return { on: !(s.mouseOn === false || s.mouseOn === 'false'), style: ['soft', 'ring', 'dot', 'trail', 'spark'].includes(s.mouseStyle) ? s.mouseStyle : 'soft', size: num('mouseSize', 300, 40, 600), c1: col('mouseC1', '#e8c97a'), c2: col('mouseC2', '#ff9a3c'), o: num('mouseOpacity', 100, 10, 100) / 100, lag: num('mouseLag', 35, 0, 90) / 100 };
    };
    const hex = (c, a) => { const h = parseInt(c.slice(1), 16); return 'rgba(' + (h >> 16) + ',' + ((h >> 8) & 255) + ',' + (h & 255) + ',' + a + ')'; };
    const mix = (c1, c2, f) => { const a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16), m = sh => Math.round(((a >> sh) & 255) * (1 - f) + ((b >> sh) & 255) * f); return 'rgb(' + m(16) + ',' + m(8) + ',' + m(0) + ')'; };
    const fx = document.createElement('div'); fx.className = 'mouse-fx'; fx.setAttribute('aria-hidden', 'true'); document.body.appendChild(fx);
    let mx = -300, my = -300, raf = 0, sig = '', nodes = [], C = cfg(), fresh = true, lastSp = 0, spn = 0;
    const build = () => {
      C = cfg(); fx.textContent = ''; nodes = []; fx.style.setProperty('--mfo', C.o); const k0 = Math.max(0.06, 1 - C.lag);
      const mk = (sz, css, k) => { const el = document.createElement('i'); el.style.cssText = 'width:' + sz + 'px;height:' + sz + 'px;margin:' + (-sz / 2) + 'px 0 0 ' + (-sz / 2) + 'px;' + css; fx.appendChild(el); nodes.push({ el, x: mx, y: my, k }); };
      if (C.style === 'soft') mk(C.size, 'background:radial-gradient(circle,' + hex(C.c1, .34) + ',' + hex(C.c1, .12) + ' 42%,transparent 70%)', k0);
      else if (C.style === 'ring') mk(C.size, 'border:2px solid ' + C.c1 + ';box-shadow:0 0 ' + Math.round(C.size / 8) + 'px ' + C.c2 + ',inset 0 0 ' + Math.round(C.size / 10) + 'px ' + hex(C.c2, .5), k0);
      else if (C.style === 'dot') { mk(C.size, 'border:2px solid ' + hex(C.c1, .9) + ';background:radial-gradient(circle,' + hex(C.c2, .16) + ',transparent 70%)', k0); mk(Math.max(8, C.size / 14), 'background:' + C.c1 + ';box-shadow:0 0 12px ' + C.c2, 1); }
      else if (C.style === 'trail') { const N = 12; for (let i = 0; i < N; i++) mk(Math.max(6, C.size / 7) * (1 - i / (N * 1.15)), 'background:' + mix(C.c1, C.c2, i / (N - 1)) + ';opacity:' + (1 - i / (N + 2)).toFixed(2) + ';box-shadow:0 0 10px ' + hex(C.c2, .55), Math.max(0.05, k0 * (1 - i * 0.065))); }
      fresh = true; sig = [C.style, C.size, C.c1, C.c2, C.o, C.lag].join('|');
    };
    const loop = () => {
      raf = 0; let moving = false;
      for (const n of nodes) { n.x += (mx - n.x) * n.k; n.y += (my - n.y) * n.k; if (Math.abs(mx - n.x) > .25 || Math.abs(my - n.y) > .25) moving = true; n.el.style.transform = 'translate3d(' + n.x.toFixed(1) + 'px,' + n.y.toFixed(1) + 'px,0)'; }
      if (moving) raf = requestAnimationFrame(loop);
    };
    const spark = () => {
      const now = performance.now(); if (now - lastSp < 45 || spn > 36) return; lastSp = now; spn++;
      const e = document.createElement('i'), sz = Math.max(8, C.size / 12), dx = (Math.random() - .5) * C.size / 5, dy = -10 - Math.random() * C.size / 6;
      e.textContent = Math.random() > .5 ? '✦' : '✧'; e.style.cssText = 'left:' + mx + 'px;top:' + my + 'px;font-size:' + sz + 'px;line-height:1;color:' + (Math.random() > .5 ? C.c1 : C.c2) + ';text-shadow:0 0 8px ' + C.c2 + ';margin:' + (-sz / 2) + 'px 0 0 ' + (-sz / 2) + 'px';
      fx.appendChild(e); const a = e.animate([{ transform: 'translate3d(0,0,0) scale(1) rotate(0)', opacity: 1 }, { transform: 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(.2) rotate(90deg)', opacity: 0 }], { duration: 650 + Math.random() * 300, easing: 'ease-out' });
      a.onfinish = () => { e.remove(); spn--; }; a.oncancel = () => { e.remove(); spn--; };
    };
    addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      const c = cfg(); if (!c.on) { fx.classList.remove('on'); } else {
        if ([c.style, c.size, c.c1, c.c2, c.o, c.lag].join('|') !== sig) build();
        if (fresh) { nodes.forEach(n => { n.x = mx; n.y = my; }); fresh = false; }
        fx.classList.add('on'); if (C.style === 'spark') spark(); else if (!raf) raf = requestAnimationFrame(loop);
      }
      const b = e.target.closest && e.target.closest('.btn.gold,.btn.glass,.btn.wa,.btn.line,.btn.dark,.btn.light');
      if (mag && mag !== b) { mag.style.removeProperty('--tx'); mag.style.removeProperty('--ty'); }
      mag = b && !b.closest('.exit-btns') ? b : null;
      if (mag) { const r = mag.getBoundingClientRect(); mag.style.setProperty('--tx', ((e.clientX - r.left) / r.width - .5) * 8 + 'px'); mag.style.setProperty('--ty', ((e.clientY - r.top) / r.height - .5) * 6 + 'px'); }
    }, { passive: true });
    var mag = null;
    document.addEventListener('mouseleave', () => { fx.classList.remove('on'); fresh = true; if (mag) { mag.style.removeProperty('--tx'); mag.style.removeProperty('--ty'); mag = null; } });
    document.addEventListener('visibilitychange', () => { if (document.hidden) fx.classList.remove('on'); });
  } catch (e) { /* decoration only */ }
})();
document.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const c = e.target.closest && e.target.closest('.card[data-pd]'); if (c && e.target === c) { e.preventDefault(); openProduct(c.dataset.pd); } });

/* ===== v2.5.5 – our own video controls (product, offer and gallery viewers). The browser's built-in bar was cut off on some phones. ===== */
(function () {
  const PLY_I = window.cxPLY, vidSound = window.cxVidSound || (u => /[?&]snd=1\b/.test(String(u || '')));
  const fmt = t => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const wrapOf = v => v && v.parentNode && v.parentNode.classList && v.parentNode.classList.contains('cxp') ? v.parentNode : null;
  function paint(w) {
    const v = w.querySelector('video'); if (!v) return;
    const on = !v.paused && !v.ended, d = v.duration || 0;
    w.classList.toggle('playing', on);
    w.querySelectorAll('[data-cxp=pp]').forEach(b => { b.innerHTML = on ? PLY_I.pause : PLY_I.play; b.setAttribute('aria-label', on ? 'Pause' : 'Play'); });
    const ts = w.querySelectorAll('.cxp-t'); if (ts[0]) ts[0].textContent = fmt(v.currentTime); if (ts[1]) ts[1].textContent = fmt(d);
    const sk = w.querySelector('.cxp-seek'); if (sk && !sk.__drag) { const pc = d ? v.currentTime / d * 100 : 0; sk.value = Math.round(pc * 10); sk.style.setProperty('--p', pc + '%'); }
    const sb = w.querySelector('[data-cxp=snd]'); if (sb) { const locked = v.classList.contains('nosnd') || !vidSound(v.getAttribute('src')); sb.innerHTML = v.muted || locked ? PLY_I.off : PLY_I.on; sb.classList.toggle('locked', locked); sb.setAttribute('aria-label', locked ? 'Sound off for this video' : (v.muted ? 'Sound on' : 'Mute')); }
  }
  function wake(w) { w.classList.add('ui'); clearTimeout(w.__t); w.__t = setTimeout(() => { if (w.classList.contains('playing')) w.classList.remove('ui'); }, 2600); }
  const play = v => { const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(() => {}); }); };
  ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata', 'durationchange', 'volumechange', 'emptied'].forEach(ev => document.addEventListener(ev, e => { const w = wrapOf(e.target); if (w) { paint(w); if (ev === 'pause' || ev === 'ended') w.classList.add('ui'); if (ev === 'play') wake(w); } }, true));
  document.addEventListener('click', e => {
    const w = e.target.closest && e.target.closest('.cxp'); if (!w) return;
    const v = w.querySelector('video'), b = e.target.closest('[data-cxp]');
    if (!b) { if (e.target.closest('.cxp-bar')) return; e.stopPropagation(); if (!w.classList.contains('ui') && w.classList.contains('playing')) { wake(w); return; } v.paused ? play(v) : v.pause(); wake(w); return; }   /* tap on the picture */
    e.preventDefault(); e.stopPropagation(); wake(w);
    const k = b.dataset.cxp;
    if (k === 'pp') { v.paused || v.ended ? play(v) : v.pause(); }
    else if (k === 'snd') { if (b.classList.contains('locked')) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; } v.muted = !v.muted; paint(w); }
    else if (k === 'fs') { const fe = document.fullscreenElement || document.webkitFullscreenElement; if (fe) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; } const rq = w.requestFullscreen || w.webkitRequestFullscreen; if (rq) { const r = rq.call(w); if (r && r.catch) r.catch(() => { if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); }); } else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); }
  }, true);
  document.addEventListener('input', e => { const sk = e.target; if (!sk.classList || !sk.classList.contains('cxp-seek')) return; const w = sk.closest('.cxp'), v = w.querySelector('video'); sk.__drag = 1; sk.style.setProperty('--p', sk.value / 10 + '%'); if (v.duration) v.currentTime = sk.value / 1000 * v.duration; w.querySelector('.cxp-t').textContent = fmt(v.currentTime); wake(w); });
  document.addEventListener('change', e => { if (e.target.classList && e.target.classList.contains('cxp-seek')) e.target.__drag = 0; });
  /* swiping the product photo slider must not be blocked by the seek bar; stop the slider from treating seek-drags as swipes */
  ['pointerdown', 'touchstart'].forEach(ev => document.addEventListener(ev, e => { if (e.target.closest && e.target.closest('.cxp-seek')) e.stopPropagation(); }, { passive: true }));
  document.addEventListener('fullscreenchange', () => { document.querySelectorAll('.cxp').forEach(w => w.classList.toggle('fs', document.fullscreenElement === w)); });
})();

/* ===== v2.8.0 swipe a sub-page away from the LEFT or the RIGHT edge (product page, offer page, all-products / gallery lists) =====
   The page follows the finger, then slides out smoothly; the same close function as the Back button is used, so History stays correct. */
(function () {
  let el = null, fn = null, x0 = 0, y0 = 0, dx = 0, lock = 0, t0 = 0, W = 0;
  const EDGE = 28;
  const topPage = () => { if ($('#lb.open')) return null; const pm = $('#pModal.open .box'); if (pm) return { el: pm, fn: () => closeModals() }; const o = $('#opage.open'); if (o) return { el: o, fn: () => closeOffer() }; const l = $('#lpage.open'); if (l) return { el: l, fn: () => closeList() }; return null; };
  const pull = () => (x0 <= EDGE ? Math.max(0, dx) : Math.min(0, dx));
  addEventListener('touchstart', e => { if (e.touches.length !== 1) { el = null; return; } const t = e.touches[0]; W = innerWidth; if (t.clientX > EDGE && t.clientX < W - EDGE) { el = null; return; } const k = topPage(); if (!k) { el = null; return; } el = k.el; fn = k.fn; x0 = t.clientX; y0 = t.clientY; dx = 0; lock = 0; t0 = Date.now(); }, { passive: true });
  addEventListener('touchmove', e => {
    if (!el) return; const t = e.touches[0], mx = t.clientX - x0, my = t.clientY - y0;
    if (!lock) { if (Math.abs(mx) > 10 && Math.abs(mx) > Math.abs(my) * 1.4) { lock = 1; el.style.transition = 'none'; } else { if (Math.abs(my) > 10) el = null; return; } }
    dx = mx; el.style.transform = 'translate3d(' + pull() + 'px,0,0)'; if (e.cancelable) e.preventDefault();
  }, { passive: false });
  const end = () => {
    if (!el) return; const e1 = el, f1 = fn; el = null; if (!lock) return;
    const d = pull(), fast = Math.abs(d) / (Date.now() - t0 + 1) > .5;
    if (Math.abs(d) < W * .3 && !(fast && Math.abs(d) > 40)) { e1.style.transition = 'transform .3s cubic-bezier(.22,1,.36,1)'; e1.style.transform = 'translate3d(0,0,0)'; setTimeout(() => { e1.style.transition = ''; e1.style.transform = ''; }, 330); return; }
    e1.style.transition = 'transform .26s cubic-bezier(.4,0,.2,1)'; e1.style.transform = 'translate3d(' + (d > 0 ? 100 : -100) + '%,0,0)';
    setTimeout(() => { e1.style.transition = 'none'; f1(); setTimeout(() => { e1.style.transform = ''; e1.style.transition = ''; }, 520); }, 270);
  };
  addEventListener('touchend', end, { passive: true }); addEventListener('touchcancel', end, { passive: true });
})();
/* zoom starts from the exact spot the visitor tapped */
addEventListener('pointerdown', e => { const r = document.documentElement.style; r.setProperty('--zx', Math.round(e.clientX) + 'px'); r.setProperty('--zy', Math.round(e.clientY) + 'px'); }, { capture: true, passive: true });

/* ===== v2.6.1 one sub-page in control at a time =====
   While the product page, offer page, all-products / gallery list, full-screen photo viewer, a form popup or the menu is open,
   the main website underneath NEVER scrolls - not with the mouse wheel, touchpad, finger, or the keyboard (↑ ↓ PgUp PgDn Home End Space).
   The wheel and the keys scroll the open sub-page instead. When the sub-page closes, the main page gets control back. */
(function () {
  const R = document.documentElement;
  const zOf = el => { const z = parseInt(getComputedStyle(el).zIndex, 10); return isNaN(z) ? 0 : z; };
  /* the open layer on top, and the box inside it that should scroll */
  const top = () => {
    const lb = document.querySelector('#lb.open'); if (lb) return { el: lb, sc: null };
    const c = [];
    document.querySelectorAll('.modal.open').forEach(m => c.push({ el: m, sc: m.querySelector('.box'), z: zOf(m) }));
    document.querySelectorAll('.opage.open').forEach(o => c.push({ el: o, sc: o, z: zOf(o) }));
    if (document.body.classList.contains('menu-open')) { const d = document.querySelector('.drawer'); if (d) c.push({ el: d, sc: d.querySelector('nav'), z: zOf(d) + 1000 }); }
    if (!c.length) return null;
    c.sort((a, b) => b.z - a.z); return c[0];
  };
  const sync = () => R.classList.toggle('cx-lock', !!top());
  try {
    const mo = new MutationObserver(sync);
    const hook = () => { [document.body, ...document.querySelectorAll('.modal,.lb,.opage')].forEach(m => { if (m && !m.__cxlk) { m.__cxlk = 1; mo.observe(m, { attributes: true, attributeFilter: ['class'] }); } }); sync(); };
    hook(); new MutationObserver(hook).observe(document.body, { childList: true });
  } catch (x) { /* ignore */ }
  /* can this element (or a parent up to the layer) still scroll in this direction? */
  const canScroll = (t, stop, dy) => {
    for (let n = t; n && n !== document.body; n = n.parentElement) {
      if (n.nodeType === 1 && n.scrollHeight > n.clientHeight + 1) { const oy = getComputedStyle(n).overflowY; if (oy === 'auto' || oy === 'scroll') { if (dy < 0 ? n.scrollTop > 0 : n.scrollTop + n.clientHeight < n.scrollHeight - 1) return true; } }
      if (n === stop) break;
    }
    return false;
  };
  /* mouse wheel / touchpad */
  addEventListener('wheel', e => {
    const k = top(); if (!k || e.ctrlKey) return;            /* ctrl + wheel = browser zoom, leave it */
    if (!k.sc) { if (e.cancelable) e.preventDefault(); return; }   /* photo viewer: it has its own zoom; never scroll the page */
    if (k.sc.contains(e.target) && canScroll(e.target, k.sc, e.deltaY)) return;   /* normal scrolling inside the sub-page */
    if (e.cancelable) e.preventDefault();
    if (!k.sc.contains(e.target)) k.sc.scrollTop += e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * k.sc.clientHeight : e.deltaY;   /* wheel over the dark edge still scrolls the sub-page */
  }, { passive: false, capture: true });
  /* finger on phones / tablets: a drag outside the sub-page's scroll box must not move the website behind it */
  addEventListener('touchmove', e => {
    const k = top(); if (!k || !k.sc || e.touches.length !== 1) return;
    if (k.sc.contains(e.target)) return;                      /* inside the sub-page: it scrolls itself (CSS stops it pulling the page along) */
    if (e.cancelable) e.preventDefault();
  }, { passive: false, capture: true });
  /* keyboard */
  const typing = t => !!(t && t.closest && t.closest('input,textarea,select,[contenteditable="true"],[contenteditable=""]'));
  addEventListener('keydown', e => {
    const k = top(); if (!k || e.altKey || e.ctrlKey || e.metaKey) return;
    const key = e.key;
    if (!['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Spacebar'].includes(key)) return;
    if (typing(e.target)) return;
    if ((key === ' ' || key === 'Spacebar') && e.target.closest && e.target.closest('button,a,[role=button],summary,video')) return;   /* Space presses the focused button */
    e.preventDefault();                                       /* the main page never moves */
    const sc = k.sc; if (!sc) return;
    const h = sc.clientHeight, sm = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (key === 'ArrowUp') sc.scrollBy({ top: -70 }); else if (key === 'ArrowDown') sc.scrollBy({ top: 70 });
    else if (key === 'PageUp' || (e.shiftKey && key !== 'PageDown' && key !== 'Home' && key !== 'End')) sc.scrollBy({ top: -h * .85, behavior: sm });
    else if (key === 'PageDown' || key === ' ' || key === 'Spacebar') sc.scrollBy({ top: h * .85, behavior: sm });
    else if (key === 'Home') sc.scrollTo({ top: 0, behavior: sm }); else if (key === 'End') sc.scrollTo({ top: sc.scrollHeight, behavior: sm });
  }, { capture: true });
})();
