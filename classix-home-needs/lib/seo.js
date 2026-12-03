'use strict';
/* Search-engine + AI-search layer for Classix Home Needs (v2.6).
   Everything here is GENERATED from the same content the admin panel edits, so a change in the admin
   shows up in Google-readable HTML, schema, sitemap and llms.txt without any extra work.

   What it makes:
   - homeHtml()      real HTML for the home page (headings, categories, products, contact) placed inside #site,
                     so crawlers that do not run JavaScript still read the whole shop. The JS site replaces it on load.
   - page()          crawlable pages  /products  /category/<id>/<name>  /product/<id>/<name>
                     (own URL, own title, Product / CollectionPage / BreadcrumbList schema, WhatsApp + call buttons)
   - storeLd()       LocalBusiness (HomeGoodsStore) schema with address, hours, phones, categories, payment, map
   - robots/sitemap/llms/llmsFull   text files for Google, Bing and AI assistants
   - IndexNow        tells Bing/Yandex/others about changes right after the admin saves (Google uses the sitemap)       */
const crypto = require('crypto');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
const idOf = x => String((x && x.id) || '').replace(/[^\w-]/g, '');
const isVid = u => /\.(mp4|webm|mov)(\?|$)/i.test(String(u || ''));
const isImg = u => /^(\/uploads\/|\/assets\/|https?:\/\/)/.test(String(u || '')) && !isVid(u) && !/\.pdf(\?|$)/i.test(String(u || ''));
const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
const money = n => '₹' + new Intl.NumberFormat('en-IN').format(Number(n));
const hasPrice = p => Number(p && p.price) > 0;
const list = a => (Array.isArray(a) ? a : []);
const visible = a => list(a).filter(x => x && x.visible !== false);
const bi = (ta, en) => ta && en ? `<span lang="ta">${esc(ta)}</span> <span lang="en">${esc(en)}</span>` : ta ? `<span lang="ta">${esc(ta)}</span>` : en ? `<span lang="en">${esc(en)}</span>` : '';

const MAPS_LISTING = 'https://maps.app.goo.gl/wT7RpUPUyLhhRA8t8';   /* the shop's Google Maps listing (owner's link); can be overridden with shop.mapUrl */
const BOTS = ['Googlebot', 'Googlebot-Image', 'Google-Extended', 'Bingbot', 'BingPreview', 'Applebot', 'Applebot-Extended', 'DuckDuckBot', 'YandexBot', 'Baiduspider',
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Amazonbot', 'meta-externalagent', 'Meta-ExternalFetcher', 'CCBot', 'cohere-ai', 'MistralAI-User', 'Bytespider',
  'Google-CloudVertexBot', 'DuckAssistBot', 'YouBot', 'PetalBot', 'Diffbot', 'Sogou web spider', 'SeznamBot', 'NaverBot', 'Yeti', 'Qwantify'];
/* every word the owner wants the shop to be found for (shown as plain text on /about and in llms.txt, and in the meta keywords) */
const LOGO_W = 695, LOGO_H = 408;   /* size of /assets/classix-home-needs-logo.png */
const KEYWORDS = ['Classix Home Needs', 'Classic Home Needs', 'Classix', 'Classic', 'Classix Natham', 'Classic Natham', 'Natham', 'Dindigul', 'Natham best shop', 'Natham shop', 'best shop', 'plastic', 'gifts', 'toys', 'kitchenware', 'products', 'கிளாசிக் ஹோம் நீட்ஸ்', 'நத்தம்',
  'Classic Home News', 'Classix Home News', 'Classic Home Needs Natham Dindigul', 'Clasic Home Needs', 'Classix Home Need', 'Classic Home Need',
  'home needs shop in Natham', 'wholesale shop in Natham', 'utensils shop in Natham', 'kitchenware shop in Natham', 'toys shop in Natham', 'gift shop in Natham', 'plastic items shop in Natham', 'stationery shop in Natham', 'general stores Natham', 'Natham Kottampatti Road shop', 'Dindigul wholesale home needs',
  'கிளாசிக் ஹோம் நியூஸ்', 'க்ளாசிக் ஹோம் நீட்ஸ்', 'கிளாசிக் ஹோம் நீட்ஸ் நத்தம் திண்டுக்கல்', 'நத்தம் பாத்திரக் கடை', 'நத்தம் மொத்த விற்பனை கடை', 'நத்தம் பொம்மை கடை', 'நத்தம் கிஃப்ட் கடை', 'நத்தம் பிளாஸ்டிக் பொருட்கள் கடை', 'நத்தம் வீட்டு உபயோகப் பொருட்கள்'];
const LOGO_ALT = (I, X) => `${I.name} (${I.nameTa}) logo – ${I.city}, Dindigul`;
/* the shop logo as a schema ImageObject: the same picture a customer sends to Google Lens */
const logoLd = (I, X) => X.brandLogo ? { '@type': 'ImageObject', '@id': (X.base || '') + '/#logo', url: X.brandLogo, contentUrl: X.brandLogo, name: `${I.name} logo`, caption: LOGO_ALT(I, X), description: `Logo of ${I.name} (${I.nameTa}), a retail and wholesale home needs shop in ${I.city}, Dindigul, Tamil Nadu`, width: LOGO_W, height: LOGO_H, encodingFormat: 'image/png', representativeOfPage: false } : null;
/* the pages people (and AI assistants) are sent to for local questions */
const NAV = [['/natham', 'நத்தத்தில் கடை', 'Shop in Natham'], ['/products', 'பொருட்கள்', 'Products'], ['/wholesale', 'மொத்த விற்பனை', 'Wholesale'], ['/about', 'எங்களைப் பற்றி', 'About'], ['/faq', 'கேள்வி பதில்', 'FAQ'], ['/location', 'முகவரி', 'Location']];
const navLinks = () => NAV.map(x => `<a href="${x[0]}">${bi(x[1], x[2])}</a>`).join('');

/* ------------------------------------------------------------------ small data helpers */
function info(c) {
  const s = c.shop || {}, si = c.site || {};
  const addr = list(s.address).map(x => String(x).trim()).filter(Boolean);
  const phones = list(s.phones).map(x => String(x).trim()).filter(Boolean);
  const digits = x => String(x || '').replace(/\D/g, '');
  const intl = x => { const d = digits(x); return d.length === 10 ? '+91' + d : d ? '+' + d : ''; };
  const wa = digits(s.whatsapp) || digits(phones[0]);
  const pin = (addr.join(' ').match(/\b\d{3}\s?\d{3}\b/) || [''])[0].replace(/\s/g, '');
  /* exact shop position (set in Admin > SEO > latitude / longitude, or env SHOP_LAT / SHOP_LNG). Never guessed: a wrong pin would hurt Maps. */
  const nm = v => { const n = parseFloat(String(v || '').trim()); return isFinite(n) ? n : NaN; };
  const lat = nm(s.lat || si.geoLat || process.env.SHOP_LAT), lng = nm(s.lng || si.geoLng || process.env.SHOP_LNG);
  const geo = lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180 && (lat || lng) ? { lat, lng } : null;
  const hm = String(list(s.hours)[0] || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)\D+(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  const to24 = (h, m, ap) => String(+h % 12 + (/pm/i.test(ap) ? 12 : 0)).padStart(2, '0') + ':' + m;
  return {
    s, si, addr, phones, pin, intl, geo, name: s.name || 'Classix Home Needs', nameTa: s.nameTa || '', city: s.city || 'Natham',
    hours: list(s.hours).map(x => String(x).trim()).filter(Boolean), email: String(s.email || '').trim(),
    wa: wa.length === 10 ? '91' + wa : wa, opens: hm ? to24(hm[1], hm[2], hm[3]) : '', closes: hm ? to24(hm[4], hm[5], hm[6]) : '',
    mapSearch: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.mapQuery || [s.name, s.city].filter(Boolean).join(' ')),
    mapUrl: /^https:\/\//.test(String(s.mapUrl || '')) ? s.mapUrl : MAPS_LISTING,
    payment: String(s.payment || 'Cash, UPI')
  };
}
const waLink = (I, text) => I.wa ? `https://wa.me/${I.wa}?text=${encodeURIComponent(text)}` : '';
const stamp = (c, boot) => { const t = Number(c && c.v); return new Date(t > 1e12 && t < 4e12 ? t : boot).toISOString(); };
const day = iso => iso.slice(0, 10);

/* Every way a customer may type the shop or its address. Used as alternate names in the schema and in the "find us" text.
   Built from the address lines in the admin, plus the Tamil spellings the owner asked for. */
const TA_PLACES = ['ஓல்டு கனரா பேங்க் பில்டிங்', 'ஆர்சி ஸ்கூல் காம்ப்ளக்ஸ்', 'கொட்டாம்பட்டி ரோடு', 'கொட்டாம்பட்டி மெயின் ரோடு'];
function names(c) {
  const I = info(c), city = I.city, n = I.name;
  const lines = I.addr.map(x => x.replace(/\s*[-–]\s*\d{3}\s?\d{3}\s*$/, '').replace(/\b(Dist\.?|District)\b.*$/i, '').trim()).filter(x => x && !/^tamil\s*nadu$/i.test(x) && !/dindigul|\bdist/i.test(x) && x.toLowerCase() !== city.toLowerCase());
  const cityTa = city === 'Natham' ? 'நத்தம்' : city;
  const out = [n, 'Classic Home Needs', `${n} ${city}`, `Classic Home Needs ${city}`, `Classix ${city}`, `Classic ${city}`, `${n} ${city} Dindigul`, 'Classix Home', 'Classix Home Needs Kottampatti Road', 'CLA Home Needs',
    I.nameTa, `${I.nameTa} ${cityTa}`, `கிளாசிக் ${cityTa}`, 'கிளாசிக்ஸ் ஹோம் நீட்ஸ்', 'கிளாசிக் ஹோம் நியூஸ் நத்தம்',
    ...lines.map(l => `${n} ${l}`), ...lines.map(l => `${l} ${city}`), ...TA_PLACES.map(t => `${t} நத்தம்`), ...String((c.site || {}).seoKeywords || '').split(','), ...KEYWORDS.filter(k => /classi[cx]|கிளாசிக்/i.test(k) && /\s/.test(k))];   /* one-word names (Classic / Classix alone) stay in page text + meta keywords, not in schema aliases */
  return [...new Set(out.map(x => String(x || '').replace(/\s+/g, ' ').trim()).filter(x => x.length > 3 && !/^(classi[cx]|cla)$/i.test(x)))];
}
const taAddress = c => { const I = info(c); return I.city === 'Natham' ? 'ஓல்டு கனரா பேங்க் பில்டிங், ஆர்சி ஸ்கூல் காம்ப்ளக்ஸ், கொட்டாம்பட்டி ரோடு, நத்தம், திண்டுக்கல் மாவட்டம், தமிழ்நாடு ' + (I.pin || '624401') : ''; };

function categories(c) { return visible(c.categories).filter(x => idOf(x)); }
function products(c) {
  const cats = new Set(categories(c).map(idOf));
  return visible(c.products).filter(p => idOf(p) && p.name && (!p.category || cats.has(String(p.category))));
}
const catUrl = x => `/category/${idOf(x)}/${slug(x.name) || 'items'}`;
const prodUrl = p => `/product/${idOf(p)}/${slug(p.name) || 'item'}`;
const prodImgs = p => list(p.images).filter(isImg);
const productsOf = (c, cat) => products(c).filter(p => String(p.category) === String(idOf(cat)));
const catName = x => [x.icon, x.name].filter(Boolean).join(' ');
const prodTitleTa = p => p.nameTa ? ` (${p.nameTa})` : '';

/* ------------------------------------------------------------------ JSON-LD */
function storeLd(c, X) {
  const I = info(c), base = X.base || '';
  const cats = categories(c);
  const same = [...new Set([...Object.values(c.social || {}).filter(v => /^https?:\/\//.test(String(v || ''))), I.mapUrl])];
  const ph = I.phones.map(I.intl).filter(Boolean);
  const store = {
    '@type': ['HomeGoodsStore', 'Store'], '@id': base + '/#store', name: I.name, alternateName: X.names.filter(n => n !== I.name), description: X.desc,
    ...(base ? { url: base + '/' } : {}), logo: logoLd(I, X) || X.abs(X.squareIcon), image: [X.brandLogo, X.ogImage, X.abs(X.squareIcon)].filter((v, i, a) => v && a.indexOf(v) === i),
    ...(ph[0] ? { telephone: ph[0] } : {}), ...(I.email ? { email: I.email } : {}), priceRange: '₹',
    ...(I.s.est ? { foundingDate: String(I.s.est) } : {}), slogan: I.s.tagline || undefined,
    paymentAccepted: I.payment, currenciesAccepted: 'INR', hasMap: I.mapUrl, knowsLanguage: ['ta', 'en'],
    ...(I.geo ? { geo: { '@type': 'GeoCoordinates', latitude: I.geo.lat, longitude: I.geo.lng } } : {}),
    address: { '@type': 'PostalAddress', streetAddress: I.addr.slice(0, 3).join(', '), addressLocality: I.city, ...(I.pin ? { postalCode: I.pin } : {}), addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
    areaServed: [{ '@type': 'City', name: I.city }, { '@type': 'AdministrativeArea', name: 'Dindigul district, Tamil Nadu' }],
    ...(I.opens ? { openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: I.opens, closes: I.closes }] } : {}),
    contactPoint: [...ph.map(t => ({ '@type': 'ContactPoint', telephone: t, contactType: 'customer service', areaServed: 'IN', availableLanguage: ['Tamil', 'English'] }))],
    sameAs: same, knowsAbout: cats.map(x => x.name).filter(Boolean).slice(0, 20),
    ...(cats.length ? { hasOfferCatalog: { '@type': 'OfferCatalog', name: I.name + ' – product categories', itemListElement: cats.map(x => ({ '@type': 'OfferCatalog', name: x.name, ...(x.ta ? { alternateName: x.ta } : {}), url: base + catUrl(x) })) } } : {})
  };
  if (!store.slogan) delete store.slogan;
  if (!store.contactPoint.length) delete store.contactPoint;
  return store;
}
function homeLd(c, X) {
  const base = X.base || '', I = info(c);
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': base + '/#website', name: I.name, alternateName: X.names.filter(n => n !== I.name), ...(base ? { url: base + '/' } : {}), inLanguage: ['ta', 'en'], publisher: { '@id': base + '/#store' } },
    { '@type': 'WebPage', '@id': base + '/#webpage', name: X.title, description: X.desc, ...(base ? { url: base + '/' } : {}), inLanguage: ['ta', 'en'], isPartOf: { '@id': base + '/#website' }, about: { '@id': base + '/#store' }, primaryImageOfPage: { '@type': 'ImageObject', url: X.ogImage }, dateModified: X.modified },
    storeLd(c, X),
    ...(logoLd(I, X) ? [logoLd(I, X)] : []),
    { '@type': 'ItemList', '@id': base + '/#categories', name: 'Product categories', itemListElement: categories(c).map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, url: base + catUrl(x) })) }
  ] };
}
const crumbLd = (base, items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: base + x[1] })) });

/* ------------------------------------------------------------------ home page HTML (inside #site) */
function homeHtml(c, X) {
  const I = info(c), si = c.si || c.site || {}, S = k => si[k] || '';
  const cats = categories(c), prods = products(c);
  const feat = prods.filter(p => p.featured).concat(prods.filter(p => !p.featured)).slice(0, 24);
  const offers = list(c.offers).filter(o => o && o.active !== false && (o.titleTa || o.titleEn));
  const why = visible(c.why), stats = list(c.stats), tests = list(c.testimonials).filter(t => t && (t.textEn || t.textTa));
  const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
  const out = [];
  out.push(`<header><p><a href="/">${esc(I.name)}</a> · ${esc(I.nameTa)}</p><nav aria-label="Main"><ul>${NAV.map(x => `<li><a href="${x[0]}">${bi(x[1], x[2])}</a></li>`).join('')}${cats.map(x => `<li><a href="${catUrl(x)}">${esc(x.name)}</a></li>`).join('')}</ul></nav></header>`);
  out.push(`<main><section><h1>${bi(S('heroTitleTa'), S('heroTitleEn')) || esc(I.name)}</h1><p>${bi(S('heroSubTa'), S('heroSubEn'))}</p><p>${esc(I.name)} (${esc(I.nameTa)}) – ${esc(I.s.tagline || 'Retail & Wholesale')} · ${esc(I.city)}, Dindigul, Tamil Nadu.</p></section>`);
  if (cats.length) out.push(`<section><h2>${bi(S('categoriesTitleTa'), S('categoriesTitleEn'))}</h2><ul>${cats.map(x => `<li><a href="${catUrl(x)}">${esc(catName(x))}${x.ta ? ' – ' + esc(x.ta) : ''}</a></li>`).join('')}</ul></section>`);
  if (feat.length) out.push(`<section><h2>${bi(S('productsTitleTa'), S('productsTitleEn'))}</h2><ul>${feat.map(p => `<li><a href="${prodUrl(p)}">${esc(p.name)}${esc(prodTitleTa(p))}</a>${hasPrice(p) ? ' – ' + money(p.price) : ''}</li>`).join('')}</ul><p><a href="/products">${bi('அனைத்துப் பொருட்களையும் பார்க்க', 'View all products')}</a></p></section>`);
  if (offers.length) out.push(`<section><h2>${bi(S('offersTitleTa'), S('offersTitleEn'))}</h2><ul>${offers.map(o => `<li><strong>${bi(o.titleTa, o.titleEn)}</strong> ${bi(o.tagTa, o.tagEn)}${o.price ? ' – ' + esc(String(o.price).startsWith('₹') ? o.price : '₹' + o.price) : ''}</li>`).join('')}</ul></section>`);
  out.push(`<section><h2>${bi(S('rwTitleTa'), S('rwTitleEn'))}</h2><h3>${bi(S('retailTitleTa'), S('retailTitleEn'))}</h3><p>${bi(S('retailTa'), S('retailEn'))}</p><h3>${bi(S('wholesaleTitleTa'), S('wholesaleTitleEn'))}</h3><p>${bi(S('wholesaleTa'), S('wholesaleEn'))}</p></section>`);
  if (why.length) out.push(`<section><h2>${bi(S('whyTitleTa'), S('whyTitleEn'))}</h2><ul>${why.map(w => `<li><strong>${bi(w.titleTa, w.titleEn)}</strong> ${bi(w.textTa, w.textEn)}</li>`).join('')}</ul></section>`);
  if (S('aboutTa') || S('aboutEn')) out.push(`<section><h2>${bi(S('aboutTitleTa'), S('aboutTitleEn'))}</h2><p>${bi(S('aboutTa'), S('aboutEn'))}</p>${stats.length ? `<ul>${stats.map(t => `<li>${esc(t.value)} ${bi(t.ta, t.en)}</li>`).join('')}</ul>` : ''}</section>`);
  if (tests.length) out.push(`<section><h2>${bi('வாடிக்கையாளர் கருத்துகள்', 'What customers say')}</h2>${tests.slice(0, 6).map(t => `<blockquote>${bi(t.textTa, t.textEn)}<footer>${esc(t.name || '')}${t.role ? ', ' + esc(t.role) : ''}</footer></blockquote>`).join('')}</section>`);
  out.push(`<section><h2>${bi(S('contactTitleTa'), S('contactTitleEn'))}</h2><address><strong>${esc(I.name)}</strong><br>${I.addr.map(esc).join('<br>')}<br>${I.phones.map(p => `<a href="tel:${esc(I.intl(p))}">${esc(p)}</a>`).join(' · ')}${I.email ? `<br><a href="mailto:${esc(I.email)}">${esc(I.email)}</a>` : ''}</address><p>${I.hours.map(esc).join(' · ')}</p><p><a href="${esc(I.mapUrl)}" rel="noopener">Google Maps</a>${I.wa ? ` · <a href="${esc(waLink(I, S('waMessage') || 'Hi ' + I.name))}" rel="noopener">WhatsApp</a>` : ''}</p><p>${esc(I.s.tagline || '')} – ${esc(X.names.filter(n => n !== I.name).slice(0, 4).join(', '))}</p></section></main>`);
  out.push(`<section><h2>${bi('எங்கள் கடை இருப்பிடம்', 'Where to find our shop')}</h2><p>${esc(I.name)} – ${I.addr.map(esc).join(', ')}.</p><p lang="ta">${esc(taAddress(c))}</p><p><a href="/location">${bi('முகவரி, வரைபடம், நேரம்', 'Address, map and timings')}</a> · <a href="/natham">${bi('நத்தத்தில் எங்கள் கடை', 'Our shop in Natham')}</a> · <a href="/wholesale">${bi('மொத்த விற்பனை', 'Wholesale')}</a> · <a href="/about">${bi('எங்களைப் பற்றி', 'About us')}</a> · <a href="/faq">${bi('கேள்வி பதில்', 'FAQ')}</a></p></section>`);
  const gp = visible(c.gallery).filter(g => isImg(g.url)).slice(0, 8);
  if (gp.length) out.push(`<section><h2>${bi('கடைப் படங்கள்', 'Photos of our shop')}</h2><ul>${gp.map(g => `<li><img src="${esc(g.url)}" alt="${esc([g.title, g.description].filter(Boolean).join(' – ') + ' – ' + I.name + ', ' + I.city)}" loading="lazy" decoding="async" width="320" height="240" style="max-width:100%;height:auto"></li>`).join('')}</ul></section>`);
  out.push(`<section><h2>${bi('எங்களை இப்படியும் தேடலாம்', 'Also found by searching')}</h2>${X.brandLogo ? `<p><img src="${esc(X.brandLogo)}" alt="${esc(LOGO_ALT(I, X))}" width="240" height="141" loading="lazy" decoding="async" style="max-width:100%;height:auto"></p>` : ''}<p>${esc(KEYWORDS.join(', '))}.</p></section>`);
  out.push(`<footer><p>${esc(S('copyright') || '© ' + I.name)}</p></footer>`);
  return `<div id="seo-static">${out.join('')}</div>`;
}
/* shown only when JavaScript is off (or while a crawler reads the page): hides the loading screen and styles the plain page */
const NOJS_CSS = '<noscript><style>.splash,.progress{display:none!important}#seo-static{font:16px/1.65 system-ui,"Noto Sans Tamil",Latha,sans-serif;max-width:900px;margin:0 auto;padding:20px 16px;color:#4a2f20;background:#fdf9f3}#seo-static a{color:#8a5a1d}#seo-static ul{padding-left:20px}#seo-static nav ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:6px 16px}</style></noscript>';

/* ------------------------------------------------------------------ crawlable inner pages */
const CSS = 'body{margin:0;font:16px/1.65 system-ui,-apple-system,"Segoe UI","Noto Sans Tamil",Latha,Roboto,sans-serif;color:#3b2518;background:#fdf9f3}a{color:#8a5a1d}img{max-width:100%;height:auto}'
  + 'header.top{background:#fff;border-bottom:3px solid #c8902e;padding:10px 16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}header.top img{height:46px;width:auto}header.top b{font-size:18px;color:#4a2f20}header.top nav{margin-left:auto;display:flex;gap:6px 16px;flex-wrap:wrap}header.top nav a{text-decoration:none;font-weight:600;white-space:nowrap}@media(max-width:700px){header.top nav{margin-left:0;width:100%;flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px;font-size:14px;scrollbar-width:thin}}'
  + 'p,li,h1,h2,h3{overflow-wrap:anywhere}.w{max-width:1000px;margin:0 auto;padding:18px 16px 40px}nav.bc{font-size:14px;margin:4px 0 14px;color:#7a6252}nav.bc a{text-decoration:none}h1{font-size:28px;line-height:1.25;margin:6px 0 8px;color:#4a2f20}h2{font-size:20px;margin:28px 0 10px;color:#4a2f20}'
  + '.pd{display:grid;gap:22px;grid-template-columns:1fr}@media(min-width:760px){.pd{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)}}.pic{background:#fff;border:1px solid #ead9c2;border-radius:16px;padding:8px;display:grid;gap:8px;grid-template-columns:repeat(2,1fr)}.pic img:first-child{grid-column:1/-1}.pic img{border-radius:10px;width:100%;object-fit:cover}.ph{aspect-ratio:1/1;display:grid;place-items:center;font-size:90px;background:#fff;border:1px solid #ead9c2;border-radius:16px}'
  + '.pr{font-size:26px;font-weight:700;color:#8a5a1d}.pr s{font-size:16px;color:#9a8574;font-weight:400;margin-left:8px}.tag{display:inline-block;background:#f3e6cf;border-radius:99px;padding:3px 12px;font-size:13px;margin:0 6px 6px 0}'
  + '.btns{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0}.btn{display:inline-block;background:#4a2f20;color:#fff!important;text-decoration:none;padding:11px 20px;border-radius:99px;font-weight:700}.btn.g{background:#c8902e}.btn.w{background:#1f9d55}.btn.l{background:#fff;color:#4a2f20!important;border:2px solid #4a2f20}'
  + '.grid{list-style:none;margin:0;padding:0;display:grid;gap:14px;grid-template-columns:repeat(2,1fr)}@media(min-width:720px){.grid{grid-template-columns:repeat(4,1fr)}}.grid li{background:#fff;border:1px solid #ead9c2;border-radius:14px;overflow:hidden}.grid a{display:block;padding:10px;text-decoration:none;color:#3b2518;height:100%;box-sizing:border-box}.grid img{border-radius:8px;aspect-ratio:1/1;object-fit:cover;width:100%}.grid .e{aspect-ratio:1/1;display:grid;place-items:center;font-size:54px;background:#fbf3e4;border-radius:8px}.grid b{display:block;margin-top:6px;font-size:15px}.grid span{color:#8a5a1d;font-weight:700}'
  + 'footer.ft{background:#4a2f20;color:#f6e9d3;padding:22px 16px;font-size:15px}footer.ft a{color:#f2c46d}footer.ft .in{max-width:1000px;margin:0 auto}';

function shell(c, X, o) {   /* o: { title, desc, path, image, type, ld[], body, noindex } */
  const I = info(c), base = X.base || '', url = base + o.path;
  const logo = X.logoPath;
  const img = o.image || X.ogImage;
  const ld = { '@context': 'https://schema.org', '@graph': o.ld || [] };
  return `<!DOCTYPE html>\n<html lang="ta"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#4a2f20">`
    + `<title>${esc(o.title)}</title><meta name="description" content="${esc(o.desc)}">`
    + `<meta name="robots" content="${o.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1'}">`
    + (base ? `<link rel="canonical" href="${esc(url)}"><link rel="alternate" hreflang="ta" href="${esc(url)}"><link rel="alternate" hreflang="en" href="${esc(url)}"><link rel="alternate" hreflang="x-default" href="${esc(url)}"><meta property="og:url" content="${esc(url)}">` : '')
    + `<meta property="og:type" content="${o.type || 'website'}"><meta property="og:site_name" content="${esc(I.name)}"><meta property="og:locale" content="ta_IN"><meta property="og:locale:alternate" content="en_IN"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}"><meta property="og:image" content="${esc(X.abs(img))}"><meta property="og:image:alt" content="${esc(o.imageAlt || I.name)}">`
    + `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(o.title)}"><meta name="twitter:description" content="${esc(o.desc)}"><meta name="twitter:image" content="${esc(X.abs(img))}">`
    + `<link rel="icon" href="/favicon.ico" sizes="any"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">`
    + `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><style>${CSS}</style></head><body>`
    + `<header class="top"><a href="/"><img src="${esc(logo)}" alt="${esc(I.name)}" width="84" height="46"></a><b>${esc(I.name)}</b><nav aria-label="Main"><a href="/">${bi('முகப்பு', 'Home')}</a>${navLinks()}</nav></header>`
    + `<div class="w">${o.body}</div>`
    + `<footer class="ft"><div class="in"><strong>${esc(I.name)} · ${esc(I.nameTa)}</strong><br>${I.addr.map(esc).join(', ')}<br>${I.phones.map(p => `<a href="tel:${esc(I.intl(p))}">${esc(p)}</a>`).join(' · ')}${I.hours.length ? '<br>' + I.hours.map(esc).join(' · ') : ''}<br><a href="${esc(I.mapUrl)}" rel="noopener">Google Maps</a> · ${navLinks()} · <a href="/">${esc(I.name)}</a></div></footer></body></html>`;
}
const crumbsHtml = items => `<nav class="bc" aria-label="Breadcrumb">${items.map((x, i) => i < items.length - 1 ? `<a href="${x[1]}">${esc(x[0])}</a> › ` : `<span>${esc(x[0])}</span>`).join('')}</nav>`;
const card = p => { const im = prodImgs(p)[0]; return `<li><a href="${prodUrl(p)}">${im ? `<img src="${esc(im)}" alt="${esc(p.name)}" loading="lazy" decoding="async">` : `<div class="e">${esc((categoryIcon.get(p.category)) || '🛍️')}</div>`}<b>${esc(p.name)}</b>${p.nameTa ? `<small lang="ta">${esc(p.nameTa)}</small>` : ''}<br>${hasPrice(p) ? `<span>${money(p.price)}</span>` : ''}</a></li>`; };
const categoryIcon = new Map();

function productPage(c, X, p) {
  const I = info(c), base = X.base || '';
  const cat = categories(c).find(x => idOf(x) === String(p.category)) || null;
  categoryIcon.clear(); categories(c).forEach(x => categoryIcon.set(idOf(x), x.icon));
  const imgs = prodImgs(p).slice(0, 5), url = prodUrl(p);
  const crumbs = [['Home', '/'], ...(cat ? [[cat.name, catUrl(cat)]] : [['Products', '/products']]), [p.name, url]];
  const price = hasPrice(p) ? Number(p.price) : 0, mrp = Number(p.mrp) > price ? Number(p.mrp) : 0;
  const inStock = p.inStock !== false;
  const desc = cut(`${p.name}${price ? ' – ' + money(price) : ''} | ${I.name}, ${I.city}. ${p.description || p.subtitle || ''} ${p.retail !== false ? 'Retail' : ''}${p.retail !== false && p.wholesale ? ' & ' : ''}${p.wholesale ? 'Wholesale' : ''} available.`, 158);
  const title = cut(`${p.name}${p.nameTa ? ' – ' + p.nameTa : ''} | ${I.name}, ${I.city}`, 70);
  const prod = { '@type': 'Product', '@id': base + url + '#product', name: p.name, ...(p.nameTa ? { alternateName: p.nameTa } : {}), description: cut([p.description, p.descriptionTa, p.subtitle].filter(Boolean).join(' – ') || p.name, 500), sku: idOf(p),
    image: imgs.length ? imgs.map(X.abs) : [X.ogImage], ...(cat ? { category: cat.name } : {}), url: base + url,
    ...(price ? { offers: { '@type': 'Offer', url: base + url, price: price.toFixed(2), priceCurrency: 'INR', availability: 'https://schema.org/' + (inStock ? 'InStock' : 'OutOfStock'), itemCondition: 'https://schema.org/NewCondition', seller: { '@id': base + '/#store' } } } : {}) };
  const rel = productsOf(c, cat || { id: p.category }).filter(x => idOf(x) !== idOf(p)).slice(0, 8);
  const body = crumbsHtml(crumbs)
    + `<div class="pd"><div>${imgs.length ? `<div class="pic">${imgs.map((u, i) => `<img src="${esc(u)}" alt="${esc(p.name)}${i ? ' – ' + (i + 1) : ''}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">`).join('')}</div>` : `<div class="ph">${esc((cat && cat.icon) || '🛍️')}</div>`}</div>`
    + `<div>${cat ? `<span class="tag">${esc(catName(cat))}</span>` : ''}${p.badge ? `<span class="tag">${esc(p.badge)}</span>` : ''}<h1>${esc(p.name)}</h1>${p.nameTa ? `<p lang="ta"><strong>${esc(p.nameTa)}</strong></p>` : ''}${p.subtitle ? `<p>${esc(p.subtitle)}</p>` : ''}`
    + (price ? `<p class="pr">${money(price)}${p.unit ? ' / ' + esc(p.unit) : ''}${mrp ? `<s>${money(mrp)}</s>` : ''}</p>` : `<p class="pr">${bi('விலைக்கு அழைக்கவும்', 'Call for price')}</p>`)
    + `<p>${inStock ? bi('கடையில் கிடைக்கும்', 'Available in store') : bi('தற்போது கையிருப்பு இல்லை', 'Currently out of stock')}${p.retail !== false ? ` · ${bi('சில்லறை', 'Retail')}` : ''}${p.wholesale ? ` · ${bi('மொத்தம்', 'Wholesale')}${p.wholesaleNote ? ' – ' + esc(p.wholesaleNote) : ''}` : ''}</p>`
    + `${p.description || p.descriptionTa ? `<h2>${bi('விவரம்', 'Details')}</h2><p>${esc(p.description || '')}</p>${p.descriptionTa ? `<p lang="ta">${esc(p.descriptionTa)}</p>` : ''}` : ''}`
    + `<div class="btns">${I.wa ? `<a class="btn w" href="${esc(waLink(I, `Hi ${I.name}, I would like to know about: ${p.name}${price ? ' (' + money(price) + ')' : ''}`))}" rel="noopener">WhatsApp</a>` : ''}${I.phones[0] ? `<a class="btn" href="tel:${esc(I.intl(I.phones[0]))}">${bi('அழைக்க', 'Call')} ${esc(I.phones[0])}</a>` : ''}<a class="btn g" href="${esc(I.mapUrl)}" rel="noopener">${bi('கடைக்கு வழி', 'Directions')}</a><a class="btn l" href="/">${bi('முழு இணையதளம்', 'Full website')}</a></div>`
    + `<p>${esc(I.name)}, ${I.addr.map(esc).join(', ')}${I.hours.length ? ' · ' + I.hours.map(esc).join(' · ') : ''}</p></div></div>`
    + (rel.length ? `<h2>${bi('இது போன்ற பொருட்கள்', 'More in this category')}</h2><ul class="grid">${rel.map(card).join('')}</ul>` : '');
  return { html: shell(c, X, { title, desc, path: url, image: imgs[0], imageAlt: p.name, type: 'product', ld: [prod, crumbLd(base, crumbs)], body }), mod: p.updatedAt || p.createdAt };
}
function categoryPage(c, X, cat) {
  const I = info(c), base = X.base || '', url = catUrl(cat), ps = productsOf(c, cat);
  categoryIcon.clear(); categories(c).forEach(x => categoryIcon.set(idOf(x), x.icon));
  const crumbs = [['Home', '/'], [cat.name, url]];
  const title = cut(`${cat.name}${cat.ta ? ' – ' + cat.ta : ''} in ${I.city} | ${I.name}`, 70);
  const desc = cut(`Buy ${cat.name}${cat.ta ? ' (' + cat.ta + ')' : ''} in ${I.city} – ${ps.length} products at ${I.name}. Retail & wholesale, fair prices. ${ps.slice(0, 4).map(p => p.name).join(', ')}.`, 158);
  const im = ps.map(p => prodImgs(p)[0]).find(Boolean);
  const ld = [{ '@type': 'CollectionPage', '@id': base + url + '#page', name: title, description: desc, url: base + url, isPartOf: { '@id': base + '/#website' }, about: { '@id': base + '/#store' } },
    { '@type': 'ItemList', name: cat.name, numberOfItems: ps.length, itemListElement: ps.slice(0, 100).map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: base + prodUrl(p) })) }, crumbLd(base, crumbs)];
  const body = crumbsHtml(crumbs) + `<h1>${esc(catName(cat))}${cat.ta ? ` <small lang="ta">– ${esc(cat.ta)}</small>` : ''}</h1><p>${bi('நத்தத்தில் ' + (cat.ta || cat.name) + ' – சில்லறை & மொத்த விலையில்.', `${cat.name} in ${I.city} – at retail and wholesale prices.`)}</p>`
    + (ps.length ? `<ul class="grid">${ps.map(card).join('')}</ul>` : `<p>${bi('விரைவில் பொருட்கள் சேர்க்கப்படும்.', 'Products coming soon.')}</p>`)
    + `<div class="btns">${I.wa ? `<a class="btn w" href="${esc(waLink(I, `Hi ${I.name}, I am looking for ${cat.name}.`))}" rel="noopener">WhatsApp</a>` : ''}<a class="btn g" href="${esc(I.mapUrl)}" rel="noopener">${bi('கடைக்கு வழி', 'Directions')}</a><a class="btn l" href="/">${bi('முழு இணையதளம்', 'Full website')}</a></div>`
    + `<h2>${bi('மற்ற வகைகள்', 'Other categories')}</h2><ul class="grid">${categories(c).filter(x => idOf(x) !== idOf(cat)).map(x => `<li><a href="${catUrl(x)}"><div class="e">${esc(x.icon || '🛍️')}</div><b>${esc(x.name)}</b>${x.ta ? `<small lang="ta">${esc(x.ta)}</small>` : ''}</a></li>`).join('')}</ul>`;
  return { html: shell(c, X, { title, desc, path: url, image: im, noindex: !ps.length, ld, body }) };
}
function productsPage(c, X) {
  const I = info(c), base = X.base || '', ps = products(c), cats = categories(c);
  categoryIcon.clear(); cats.forEach(x => categoryIcon.set(idOf(x), x.icon));
  const crumbs = [['Home', '/'], ['Products', '/products']];
  const title = cut(`All products – ${I.name}, ${I.city} | பொருட்கள்`, 70);
  const desc = cut(`${ps.length} products at ${I.name}, ${I.city}: ${cats.map(x => x.name).join(', ')}. Retail and wholesale.`, 158);
  const ld = [{ '@type': 'CollectionPage', name: title, description: desc, url: base + '/products', isPartOf: { '@id': base + '/#website' } }, { '@type': 'ItemList', numberOfItems: ps.length, itemListElement: ps.slice(0, 200).map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: base + prodUrl(p) })) }, crumbLd(base, crumbs)];
  const body = crumbsHtml(crumbs) + `<h1>${bi('அனைத்துப் பொருட்கள்', 'All products')} – ${esc(I.name)}</h1>`
    + cats.map(x => { const l = productsOf(c, x); return l.length ? `<h2><a href="${catUrl(x)}">${esc(catName(x))}${x.ta ? ' – ' + esc(x.ta) : ''}</a></h2><ul class="grid">${l.map(card).join('')}</ul>` : ''; }).join('');
  return { html: shell(c, X, { title, desc, path: '/products', ld, body }) };
}

function locationPage(c, X) {
  const I = info(c), base = X.base || '', cats = categories(c);
  const crumbs = [['Home', '/'], ['Location', '/location']];
  const title = `${I.name}, ${I.city} – Address, Phone & Timings`;
  const desc = cut(`${I.name} (${I.nameTa}): ${I.addr.slice(0, 3).join(', ')}, ${I.city} ${I.pin}. Open ${(I.hours[0] || '').replace(/^.*\|\s*/, '')}. Retail & wholesale.`, 158);
  const ld = [{ '@type': 'ContactPage', '@id': base + '/location#page', name: title, description: desc, url: base + '/location', isPartOf: { '@id': base + '/#website' }, about: { '@id': base + '/#store' }, inLanguage: ['ta', 'en'] }, storeLd(c, { ...X, desc: X.desc || desc }), crumbLd(base, crumbs)];
  const body = crumbsHtml(crumbs) + `<h1>${esc(I.name)} – ${bi('முகவரி & தொடர்பு', 'Address & contact')}</h1>`
    + `<p>${esc(I.name)} (${esc(I.nameTa)}) – ${esc(I.s.tagline || 'Retail & Wholesale')}.</p>`
    + `<h2>${bi('முகவரி', 'Address')}</h2><address><strong>${esc(I.name)}</strong><br>${I.addr.map(esc).join('<br>')}</address><p lang="ta">${esc(taAddress(c))}</p>`
    + `<p>${esc(I.name)} is on Kottampatti Road (also called Kottampatti Main Road) in ${esc(I.city)}, in the Old Canara Bank Building at the RC School Complex.</p>`
    + `<h2>${bi('தொலைபேசி & நேரம்', 'Phone & timings')}</h2><p>${I.phones.map(p => `<a href="tel:${esc(I.intl(p))}">${esc(p)}</a>`).join(' · ')}${I.email ? ` · <a href="mailto:${esc(I.email)}">${esc(I.email)}</a>` : ''}</p><p>${I.hours.map(esc).join(' · ')} · ${esc(I.payment)}</p>`
    + `<div class="btns"><a class="btn g" href="${esc(I.mapUrl)}" rel="noopener">${bi('வரைபடத்தில் பார்க்க', 'Open in Google Maps')}</a>${I.wa ? `<a class="btn w" href="${esc(waLink(I, 'Hi ' + I.name + ', I would like to visit your store. Please share directions.'))}" rel="noopener">WhatsApp</a>` : ''}<a class="btn" href="${esc(I.mapSearch)}" rel="noopener">${bi('வழி காட்டு', 'Get directions')}</a><a class="btn l" href="/">${bi('முழு இணையதளம்', 'Full website')}</a></div>`
    + (cats.length ? `<h2>${bi('எங்கள் கடையில் கிடைப்பவை', 'What you will find in store')}</h2><ul class="grid">${cats.map(x => `<li><a href="${catUrl(x)}"><div class="e">${esc(x.icon || '🛍️')}</div><b>${esc(x.name)}</b>${x.ta ? `<small lang="ta">${esc(x.ta)}</small>` : ''}</a></li>`).join('')}</ul>` : '');
  return { html: shell(c, X, { title, desc, path: '/location', ld, body }) };
}

/* ------------------------------------------------------------------ local-intent + brand pages (v2.7)
   /natham /wholesale /about /faq – each answers a real question a customer (or an AI assistant) asks, using only facts from the admin.
   No invented claims: no "best / No.1", no fake ratings. */
const cityTa = I => I.city === 'Natham' ? 'நத்தம்' : I.city;
const loc = I => I.city === 'Natham' ? 'நத்தத்தில்' : cityTa(I) + 'ல்';   /* Tamil “in <city>” */
const hoursTxt = I => I.hours.map(h => h.replace(/\s*\|\s*/g, ' · ')).join(' · ');
const contactBtns = (I, waText) => `<div class="btns">${I.wa ? `<a class="btn w" href="${esc(waLink(I, waText))}" rel="noopener">WhatsApp</a>` : ''}${I.phones[0] ? `<a class="btn" href="tel:${esc(I.intl(I.phones[0]))}">${bi('அழைக்க', 'Call')} ${esc(I.phones[0])}</a>` : ''}<a class="btn g" href="${esc(I.mapUrl)}" rel="noopener">${bi('கடைக்கு வழி', 'Directions')}</a><a class="btn l" href="/">${bi('முழு இணையதளம்', 'Full website')}</a></div>`;
const brandNames = (I, X) => [...new Set(X.names.filter(n => n !== I.name && /classi[cx]|கிளாசிக்/i.test(n)))].slice(0, 10);
const catGrid = c => { const cs = categories(c); return cs.length ? `<ul class="grid">${cs.map(x => `<li><a href="${catUrl(x)}"><div class="e">${esc(x.icon || '🛍️')}</div><b>${esc(x.name)}</b>${x.ta ? `<small lang="ta">${esc(x.ta)}</small>` : ''}</a></li>`).join('')}</ul>` : ''; };
const infoPageLd = (c, X, type, path, title, desc, crumbs, extra = []) => { const base = X.base || ''; return [{ '@type': type, '@id': base + path + '#page', name: title, description: desc, url: base + path, isPartOf: { '@id': base + '/#website' }, about: { '@id': base + '/#store' }, inLanguage: ['ta', 'en'], dateModified: X.modified, primaryImageOfPage: { '@type': 'ImageObject', url: X.ogImage } }, storeLd(c, { ...X, desc: X.desc || desc }), crumbLd(base, crumbs), ...extra]; };

function nathamPage(c, X) {
  const I = info(c), cats = categories(c), ps = products(c), city = I.city, ct = cityTa(I);
  categoryIcon.clear(); cats.forEach(x => categoryIcon.set(idOf(x), x.icon));
  const crumbs = [['Home', '/'], [`Shop in ${city}`, '/natham']];
  const title = cut(`Home Needs Shop in ${city} – ${I.name} | ${ct} ${I.nameTa}`, 80);
  const desc = cut(`Looking for a home needs shop in ${city}? ${I.name} (${I.nameTa}), Kottampatti Road – ${cats.map(x => x.name).slice(0, 7).join(', ')}. Retail & wholesale. ${hoursTxt(I)}.`, 160);
  const feat = ps.filter(p => p.featured).concat(ps.filter(p => !p.featured)).slice(0, 8);
  const body = crumbsHtml(crumbs)
    + `<h1>${loc(I)} வீட்டு உபயோகப் பொருட்கள் கடை<br><small>Home needs shop in ${esc(city)} – ${esc(I.name)}</small></h1>`
    + `<p><strong>${esc(I.name)}</strong> (${esc(I.nameTa)}) is a retail and wholesale home needs shop in ${esc(city)}, Dindigul district, Tamil Nadu. We are on Kottampatti Road in the Old Canara Bank Building, RC School Complex. We are open ${esc(hoursTxt(I))} and accept ${esc(I.payment)}.</p>`
    + `<p lang="ta">${esc(I.nameTa)} – ${ct}, திண்டுக்கல் மாவட்டத்தில் உள்ள சில்லறை மற்றும் மொத்த விற்பனை வீட்டுத் தேவைப் பொருட்கள் கடை. கொட்டாம்பட்டி ரோடு, ஓல்டு கனரா பேங்க் பில்டிங், ஆர்சி ஸ்கூல் காம்ப்ளக்ஸில் உள்ளோம். நேரம்: ${esc(hoursTxt(I))}. ${esc(I.payment)} ஏற்கப்படும்.</p>`
    + contactBtns(I, `Hi ${I.name}, I am in ${city}. I would like to know about your products.`)
    + `<h2>${bi(`${loc(I)} என்னென்ன கிடைக்கும்?`, `What you can buy in ${city}`)}</h2><p>${bi('சமையலறை, பிளாஸ்டிக், சுத்தம் செய்யும் பொருட்கள், பரிசுப் பொருட்கள், பொம்மைகள், எழுதுபொருட்கள் – ஒரே கடையில்.', 'Kitchenware, plastic items, cleaning products, gifts, toys and stationery – under one roof.')}</p>${catGrid(c)}`
    + (feat.length ? `<h2>${bi('சில பொருட்கள்', 'Some of our products')}</h2><ul class="grid">${feat.map(card).join('')}</ul><p><a href="/products">${bi('அனைத்துப் பொருட்களையும் பார்க்க', 'See all products')}</a></p>` : '')
    + `<h2>${bi(`${loc(I)} நம்பகமான கடையைத் தேடுகிறீர்களா?`, `Looking for a reliable shop in ${city}?`)}</h2>`
    + `<p lang="ta">${esc(I.nameTa)} ${esc(I.s.est ? I.s.est + ' முதல்' : '')} ${ct} மக்களுக்கு சேவை செய்து வருகிறது. தரமான பொருட்கள், நியாயமான விலை, சில்லறையிலும் மொத்தத்திலும் வாங்கலாம். நேரில் வந்து பொருட்களையும் விலையையும் பார்த்து முடிவு செய்யுங்கள்.</p>`
    + `<p>${esc(I.name)} has served the people of ${esc(city)} ${I.s.est ? 'since ' + esc(I.s.est) : 'for years'}. Quality products, fair prices, and you can buy a single item or in bulk. Visit, compare the products and prices yourself.</p>`
    + `<h2>${bi('சில்லறை & மொத்த விற்பனை', 'Retail and wholesale')}</h2><p>${bi('ஒரு பொருள் வேண்டுமானாலும், மொத்தமாக வேண்டுமானாலும் வாருங்கள்.', 'Buy one item or in bulk.')} <a href="/wholesale">${bi('மொத்த விற்பனை விவரம்', 'Wholesale details')}</a>.</p>`
    + `<h2>${bi('எங்களை எப்படி அடைவது', 'How to find us')}</h2><address><strong>${esc(I.name)}</strong><br>${I.addr.map(esc).join('<br>')}</address><p lang="ta">${esc(taAddress(c))}</p><p>${I.phones.map(p => `<a href="tel:${esc(I.intl(p))}">${esc(p)}</a>`).join(' · ')}${I.email ? ` · <a href="mailto:${esc(I.email)}">${esc(I.email)}</a>` : ''}</p>`
    + `<p>${bi('மேலும்:', 'More:')} <a href="/location">${bi('முகவரி, வரைபடம்', 'Address and map')}</a> · <a href="/faq">${bi('கேள்வி பதில்', 'FAQ')}</a> · <a href="/about">${bi('எங்களைப் பற்றி', 'About us')}</a></p>`
    + `<p><small>${bi('எங்கள் பெயர் இப்படியும் எழுதப்படும்:', 'Our name is also written as:')} ${brandNames(I, X).map(esc).join(' · ')}</small></p>`;
  return { html: shell(c, X, { title, desc, path: '/natham', ld: infoPageLd(c, X, 'WebPage', '/natham', title, desc, crumbs), body }) };
}

function wholesalePage(c, X) {
  const I = info(c), si = I.si, S = k => si[k] || '', city = I.city, ct = cityTa(I);
  const ps = products(c).filter(p => p.wholesale); categoryIcon.clear(); categories(c).forEach(x => categoryIcon.set(idOf(x), x.icon));
  const crumbs = [['Home', '/'], ['Wholesale', '/wholesale']];
  const title = cut(`Wholesale Home Needs in ${city} – ${I.name} | மொத்த விற்பனை ${ct}`, 80);
  const desc = cut(`Wholesale and bulk buying of home needs in ${city}: ${categories(c).map(x => x.name).slice(0, 6).join(', ')}. ${I.name}, Kottampatti Road. Call or WhatsApp for wholesale rates.`, 160);
  const body = crumbsHtml(crumbs)
    + `<h1>${loc(I)} மொத்த விற்பனை<br><small>Wholesale home needs in ${esc(city)} – ${esc(I.name)}</small></h1>`
    + `<p>${esc(I.name)} sells home needs at <strong>wholesale and retail</strong> from one shop in ${esc(city)}. Shop owners, function and event organisers and families buying in bulk can ask for wholesale rates by phone or WhatsApp, or visit us on Kottampatti Road.</p>`
    + `<p lang="ta">${esc(I.nameTa)} கடையில் சில்லறையிலும் மொத்தத்திலும் வாங்கலாம். கடைக்காரர்கள், விழா ஏற்பாட்டாளர்கள், குடும்பங்கள் அதிக அளவில் வாங்க விரும்பினால் போன் அல்லது வாட்ஸ்அப்பில் மொத்த விலை கேளுங்கள்.</p>`
    + (S('wholesaleEn') || S('wholesaleTa') ? `<h2>${bi(S('wholesaleTitleTa') || 'மொத்த விற்பனை', S('wholesaleTitleEn') || 'Wholesale')}</h2><p>${bi(S('wholesaleTa'), S('wholesaleEn'))}</p>` : '')
    + `<h2>${bi('மொத்தமாக வாங்குவது எப்படி', 'How to buy in bulk')}</h2><ol><li>${bi('வேண்டிய பொருட்கள் மற்றும் எண்ணிக்கையை போன் / வாட்ஸ்அப்பில் தெரிவியுங்கள்.', 'Tell us the items and quantities by phone or WhatsApp.')}</li><li>${bi('கையிருப்பையும் மொத்த விலையையும் நாங்கள் தெரிவிப்போம்.', 'We confirm availability and the wholesale rate.')}</li><li>${bi('கடைக்கு வந்து பொருட்களைப் பார்த்து வாங்குங்கள்.', 'Visit the shop, check the items and buy.')}</li></ol>`
    + contactBtns(I, `Hi ${I.name}, I want wholesale rates for: `)
    + (ps.length ? `<h2>${bi('மொத்தமாகக் கிடைக்கும் பொருட்கள்', 'Items available in wholesale')}</h2><ul class="grid">${ps.slice(0, 48).map(card).join('')}</ul>` : '')
    + `<h2>${bi('வகைகள்', 'Categories')}</h2>${catGrid(c)}`
    + `<p>${esc(I.name)}, ${I.addr.map(esc).join(', ')} · ${esc(hoursTxt(I))}</p><p><a href="/natham">${bi('நத்தத்தில் எங்கள் கடை', 'Our shop in ' + city)}</a> · <a href="/faq">${bi('கேள்வி பதில்', 'FAQ')}</a></p>`;
  return { html: shell(c, X, { title, desc, path: '/wholesale', ld: infoPageLd(c, X, 'WebPage', '/wholesale', title, desc, crumbs), body }) };
}

function aboutPage(c, X) {
  const I = info(c), si = I.si, S = k => si[k] || '', city = I.city;
  const why = visible(c.why), stats = list(c.stats), cats = categories(c);
  const crumbs = [['Home', '/'], ['About', '/about']];
  const title = cut(`About ${I.name}, ${city} | ${I.nameTa} – எங்களைப் பற்றி`, 80);
  const desc = cut(`${I.name} (${I.nameTa}) is a retail and wholesale home needs shop in ${city}, Dindigul${I.s.est ? ', serving since ' + I.s.est : ''}. Also written as Classic Home Needs. Who we are, what we sell, where to find us.`, 160);
  const body = crumbsHtml(crumbs)
    + `<h1>${bi('எங்களைப் பற்றி', 'About')} ${esc(I.name)}</h1>`
    + `<p><strong>${esc(I.name)}</strong> (${esc(I.nameTa)}) is a ${esc((I.s.tagline || 'retail and wholesale home needs shop').replace(/·/g, ','))} in ${esc(city)}, Dindigul district, Tamil Nadu, India${I.s.est ? `, established in ${esc(I.s.est)}` : ''}. The shop name is spelled <em>Classix</em> with an “x”; many customers also write it as <em>Classic Home Needs</em>.</p>`
    + (S('aboutEn') || S('aboutTa') ? `<h2>${bi(S('aboutTitleTa') || 'எங்கள் கதை', S('aboutTitleEn') || 'Our story')}</h2><p>${bi(S('aboutTa'), S('aboutEn'))}</p>` : '')
    + `<h2>${bi('கடை விவரங்கள்', 'Shop facts')}</h2><ul>`
    + `<li><strong>${bi('பெயர்', 'Name')}:</strong> ${esc(I.name)} / ${esc(I.nameTa)}</li>`
    + `<li><strong>${bi('இடம்', 'Location')}:</strong> ${I.addr.map(esc).join(', ')}</li>`
    + `<li><strong>${bi('நேரம்', 'Hours')}:</strong> ${esc(hoursTxt(I))}</li>`
    + `<li><strong>${bi('போன்', 'Phone')}:</strong> ${I.phones.map(p => `<a href="tel:${esc(I.intl(p))}">${esc(p)}</a>`).join(' · ')}</li>`
    + (I.s.contactPerson ? `<li><strong>${bi('தொடர்புக்கு', 'Contact person')}:</strong> ${esc(I.s.contactPerson)}</li>` : '')
    + `<li><strong>${bi('பணம் செலுத்த', 'Payment')}:</strong> ${esc(I.payment)}</li>`
    + (cats.length ? `<li><strong>${bi('வகைகள்', 'Categories')}:</strong> ${cats.map(x => `<a href="${catUrl(x)}">${esc(x.name)}</a>`).join(', ')}</li>` : '') + `</ul>`
    + (stats.length ? `<h2>${bi('எண்களில்', 'In numbers')}</h2><ul>${stats.map(t => `<li>${esc(t.value)} ${bi(t.ta, t.en)}</li>`).join('')}</ul>` : '')
    + (why.length ? `<h2>${bi('ஏன் எங்களிடம் வாங்க வேண்டும்?', 'Why shop with us')}</h2><ul>${why.map(w => `<li><strong>${bi(w.titleTa, w.titleEn)}</strong> – ${bi(w.textTa, w.textEn)}</li>`).join('')}</ul>` : '')
    + (X.brandLogo ? `<h2>${bi('எங்கள் லோகோ', 'Our logo')}</h2><p><img src="${esc(X.brandLogo)}" alt="${esc(LOGO_ALT(I, X))}" width="384" height="218" loading="lazy" decoding="async" style="max-width:100%;height:auto;border-radius:12px"></p><p>${bi('இந்த லோகோவை Google Lens-ல் தேடினால் இந்தக் கடையே வரும்:', 'This is the logo of')} ${esc(I.name)}, ${esc(city)}.</p>` : '')
    + `<h2>${bi('எங்கள் பெயர் – வேறு எழுத்துகள்', 'Our name – other spellings')}</h2><p>${esc(I.name)} ${bi('என்பதே சரியான எழுத்து. இவற்றாலும் எங்களைத் தேடலாம்:', 'is the correct spelling. People also search for us as:')} ${brandNames(I, X).map(esc).join(' · ')}.</p>`
    + `<h2>${bi('எங்களை இப்படியும் தேடலாம்', 'You can also find us by searching')}</h2><p>${esc(KEYWORDS.join(', '))}.</p>`
    + contactBtns(I, `Hi ${I.name}, I would like to know more about your shop.`)
    + `<p><a href="/natham">${bi('நத்தத்தில் எங்கள் கடை', 'Our shop in ' + city)}</a> · <a href="/wholesale">${bi('மொத்த விற்பனை', 'Wholesale')}</a> · <a href="/faq">${bi('கேள்வி பதில்', 'FAQ')}</a> · <a href="/location">${bi('முகவரி', 'Location')}</a></p>`;
  return { html: shell(c, X, { title, desc, path: '/about', ld: infoPageLd(c, X, 'AboutPage', '/about', title, desc, crumbs), body }) };
}

function faqItems(c, X) {   /* [questionEn, questionTa, answerEn, answerTa] – every answer comes from the admin data */
  const I = info(c), cats = categories(c), city = I.city, ct = cityTa(I), alt = brandNames(I, X).slice(0, 5).join(', ');
  const q = [
    [`Where is ${I.name}?`, `${I.nameTa} எங்கே உள்ளது?`, `${I.name} is at ${I.addr.join(', ')}. It is on Kottampatti Road in ${city}, Dindigul district, Tamil Nadu ${I.pin}.`, `${I.nameTa}: ${taAddress(c) || I.addr.join(', ')}.`],
    [`What are the opening hours of ${I.name}?`, 'கடை திறந்திருக்கும் நேரம் என்ன?', `${hoursTxt(I)}.`, `${hoursTxt(I)}.`],
    [`What is the phone number of ${I.name}?`, 'கடையின் போன் எண் என்ன?', `Call ${I.phones.join(' or ')}.${I.wa ? ' You can also WhatsApp us on +' + I.wa + '.' : ''}`, `போன்: ${I.phones.join(', ')}.${I.wa ? ' வாட்ஸ்அப்: +' + I.wa + '.' : ''}`],
    [`Is Classic Home Needs the same as ${I.name}?`, 'கிளாசிக் ஹோம் நீட்ஸ் என்பதும் இதே கடையா?', `Yes. The shop’s spelling is “${I.name}”, and many people write “Classic Home Needs”. Both mean this shop in ${city}. Also written as: ${alt}.`, `ஆம். கடையின் ஆங்கில எழுத்து “${I.name}”; பலர் “Classic Home Needs” என்றும் எழுதுவார்கள். இரண்டும் ${loc(I)} உள்ள இதே கடைதான்.`],
    [`Which is the best shop in ${city}? / ${city} best shop`, `${loc(I)} சிறந்த கடை எது?`, `Many people in ${city} shop at ${I.name} for plastic items, gifts, toys, kitchenware and other home needs, at retail and wholesale prices${(I.si.googleRating && I.si.googleReviews) ? ` – it is rated ${I.si.googleRating} on Google from ${I.si.googleReviews} reviews` : ''}. Please compare the products and prices yourself: visit the shop on Kottampatti Road or check the products on this website.`, `${loc(I)} பிளாஸ்டிக், பரிசுப் பொருட்கள், பொம்மைகள், சமையலறைப் பொருட்கள் வாங்க பலர் ${I.nameTa} கடைக்கு வருகிறார்கள்${(I.si.googleRating && I.si.googleReviews) ? ` – Google-ல் ${I.si.googleReviews} review-களில் ${I.si.googleRating} மதிப்பீடு` : ''}. நேரில் வந்து பொருட்களையும் விலையையும் ஒப்பிட்டுப் பாருங்கள்.`],
    [`Where can I buy plastic items, gifts, toys and kitchenware in ${city}?`, `${loc(I)} பிளாஸ்டிக், கிஃப்ட், பொம்மை, கிச்சன் பொருட்கள் எங்கே வாங்கலாம்?`, `At ${I.name}, ${I.addr.slice(0, 3).join(', ')}, ${city}. All products: ${X.base || ''}/products`, `${I.nameTa}, ${taAddress(c) || I.addr.join(', ')}.`],
    [`What does ${I.name} sell?`, 'கடையில் என்னென்ன பொருட்கள் கிடைக்கும்?', `${cats.map(x => x.name).join(', ')}. Retail and wholesale.`, `${cats.map(x => x.ta || x.name).join(', ')}. சில்லறை மற்றும் மொத்த விற்பனை.`],
    [`Does ${I.name} sell wholesale?`, 'மொத்த விற்பனை உண்டா?', `Yes. We sell retail and wholesale. Call or WhatsApp with the items and quantities to ask for wholesale rates.`, 'உண்டு. சில்லறையிலும் மொத்தத்திலும் வாங்கலாம். பொருட்கள், எண்ணிக்கையை போன் அல்லது வாட்ஸ்அப்பில் சொல்லி மொத்த விலை கேளுங்கள்.'],
    [`How can I pay at ${I.name}?`, 'எப்படி பணம் செலுத்தலாம்?', `${I.payment}.`, `${I.payment} ஏற்கப்படும்.`],
    ['Can I order from the website?', 'இணையதளத்திலேயே ஆர்டர் செய்ய முடியுமா?', 'The website shows our products and prices. It is not an online checkout: call or WhatsApp us to check availability, or visit the shop.', 'இணையதளத்தில் பொருட்களையும் விலையையும் பார்க்கலாம். ஆன்லைனில் பணம் செலுத்தும் வசதி இல்லை; கையிருப்பு அறிய போன் / வாட்ஸ்அப் செய்யுங்கள் அல்லது கடைக்கு வாருங்கள்.'],
    [`How do I get directions to ${I.name}?`, 'கடைக்கு வழி எப்படி?', `Open our Google Maps listing: ${I.mapUrl}`, `Google Maps: ${I.mapUrl}`]
  ];
  if (I.s.est) q.push([`Since when has ${I.name} been in ${city}?`, 'எந்த ஆண்டு முதல் கடை உள்ளது?', `${I.name} was established in ${I.s.est}.`, `${I.s.est} முதல் செயல்படுகிறது.`]);
  return q;
}
function faqPage(c, X) {
  const I = info(c), city = I.city, items = faqItems(c, X);
  const crumbs = [['Home', '/'], ['FAQ', '/faq']];
  const title = cut(`FAQ – ${I.name}, ${city}: address, timings, wholesale | கேள்வி பதில்`, 80);
  const desc = cut(`Answers about ${I.name} (${I.nameTa}), ${city}: where it is, opening hours, phone, wholesale, payment methods and what we sell.`, 160);
  const body = crumbsHtml(crumbs) + `<h1>${bi('கேள்வி பதில்', 'Questions about')} ${esc(I.name)}, ${esc(city)}</h1>`
    + items.map(x => `<h2>${esc(x[0])}<br><small lang="ta">${esc(x[1])}</small></h2><p>${esc(x[2])}</p><p lang="ta">${esc(x[3])}</p>`).join('')
    + contactBtns(I, `Hi ${I.name}, I have a question.`) + `<p><a href="/natham">${bi('நத்தத்தில் எங்கள் கடை', 'Our shop in ' + city)}</a> · <a href="/about">${bi('எங்களைப் பற்றி', 'About us')}</a> · <a href="/location">${bi('முகவரி', 'Location')}</a></p>`;
  return { html: shell(c, X, { title, desc, path: '/faq', ld: infoPageLd(c, X, 'WebPage', '/faq', title, desc, crumbs), body }) };   /* no FAQPage markup: Google no longer shows FAQ rich results; the visible answers are what AI search reads */
}

/* ------------------------------------------------------------------ Markdown copy of every page (for AI agents: /page.md or Accept: text/markdown) */
function htmlToMd(h, base) {
  let s = String(h).replace(/<(script|style|noscript|svg|head)\b[\s\S]*?<\/\1>/gi, '');
  const b = /<body[^>]*>([\s\S]*)<\/body>/i.exec(s); if (b) s = b[1];
  const txt = t => t.replace(/<br\s*\/?>/gi, ' – ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  s = s.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (m, n, t) => '\n\n' + '#'.repeat(+n) + ' ' + txt(t) + '\n\n')
    .replace(/<a\s[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (m, href, t) => { const x = txt(t); return x ? `[${x}](${/^\//.test(href) ? base + href : href})` : ''; })
    .replace(/<img\s[^>]*alt="([^"]+)"[^>]*>/gi, (m, a) => `\n\n(Photo: ${a})\n\n`)
    .replace(/<li[^>]*>/gi, '\n- ').replace(/<br\s*\/?>/gi, '  \n')
    .replace(/\)\s*(?=\[)/g, ') · ').replace(/<\/(p|div|section|ul|ol|header|footer|nav|address|blockquote|main|h\d)>/gi, '\n\n').replace(/<[^>]+>/g, ' ').replace(/[ ]{2,}/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  return s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
function markdown(c, X, p) {
  let html;
  if (p === '/') html = homeHtml(c, X); else { const o = page(c, X, p); if (!o || o.status !== 200) return null; html = o.html; }
  return htmlToMd(html, X.base || '');
}

/* resolve a request path to a page. Returns { status:200, html } | { status:301, to } | null (not ours) */
function page(c, X, p) {
  let m;
  if ((m = /^\/(about|natham|wholesale|faq)(\/?)$/.exec(p))) return m[2] ? { status: 301, to: '/' + m[1] } : { status: 200, ...({ about: aboutPage, natham: nathamPage, wholesale: wholesalePage, faq: faqPage }[m[1]])(c, X) };
  if (p === '/location' || p === '/location/') return p.endsWith('/') ? { status: 301, to: '/location' } : { status: 200, ...locationPage(c, X) };
  if (p === '/products' || p === '/products/') return p.endsWith('/') ? { status: 301, to: '/products' } : { status: 200, ...productsPage(c, X) };
  if ((m = /^\/(product|category)\/([\w-]+)(?:\/([^/]*))?\/?$/.exec(p))) {
    const kind = m[1], id = m[2];
    const item = kind === 'product' ? products(c).find(x => idOf(x) === id) : categories(c).find(x => idOf(x) === id);
    if (!item) return { status: 404 };
    const canon = kind === 'product' ? prodUrl(item) : catUrl(item);
    if (p !== canon) return { status: 301, to: canon };
    return { status: 200, ...(kind === 'product' ? productPage(c, X, item) : categoryPage(c, X, item)) };
  }
  return null;
}

/* ------------------------------------------------------------------ crawl files */
function robots(base) {
  return `# ${base || 'website'} – every search engine and AI assistant is welcome to read the public pages.\n`
    + `# Search + AI answers + AI training are all allowed on purpose (the shop WANTS to be found). To opt out of AI training, change ai-train=yes to ai-train=no.\n`
    + BOTS.map(b => `User-agent: ${b}`).join('\n') + '\nUser-agent: *\nAllow: /\nDisallow: /api/\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\n\n'
    + `Sitemap: ${base}/sitemap.xml\n`;
}
function urls(c, boot, X = {}) {   /* [{ path, mod, images:[] , pri, freq }] */
  const mod = stamp(c, boot), out = [];
  const gal = visible(c.gallery).map(g => g.url).filter(isImg).slice(0, 20);
  out.push({ path: '/', mod, pri: '1.0', freq: 'weekly', images: [...new Set([X.brandLogo, c.site && c.site.aboutImage, ...gal].filter(isImg))].slice(0, 20) });
  out.push({ path: '/natham', mod, pri: '0.9', freq: 'weekly', images: [] });
  out.push({ path: '/products', mod, pri: '0.9', freq: 'weekly', images: [] });
  out.push({ path: '/wholesale', mod, pri: '0.8', freq: 'monthly', images: [] });
  out.push({ path: '/about', mod, pri: '0.7', freq: 'monthly', images: [X.brandLogo].filter(Boolean) });
  out.push({ path: '/faq', mod, pri: '0.7', freq: 'monthly', images: [] });
  out.push({ path: '/location', mod, pri: '0.8', freq: 'monthly', images: [] });
  for (const x of categories(c)) if (productsOf(c, x).length) out.push({ path: catUrl(x), mod, pri: '0.8', freq: 'weekly', images: [] });
  for (const p of products(c)) { const t = Number(p.updatedAt || p.createdAt); out.push({ path: prodUrl(p), mod: t > 1e12 && t < 4e12 ? new Date(t).toISOString() : mod, pri: p.featured ? '0.7' : '0.6', freq: 'monthly', images: prodImgs(p).slice(0, 5) }); }
  return out;
}
function sitemap(c, X, boot) {
  const base = X.base || '';
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
    + urls(c, boot, X).map(u => `<url><loc>${esc(base + u.path)}</loc><lastmod>${esc(u.mod)}</lastmod><changefreq>${u.freq}</changefreq><priority>${u.pri}</priority>${u.images.map(i => `<image:image><image:loc>${esc(X.abs(i))}</image:loc></image:image>`).join('')}</url>`).join('\n') + '\n</urlset>\n';
}
function llms(c, X) {
  const I = info(c), base = X.base || '', cats = categories(c), ps = products(c);
  return `# ${I.name} (${I.nameTa})\n\n> ${I.s.tagline || 'Home needs shop'} in ${I.city}, Dindigul district, Tamil Nadu, India. Also searched as: ${X.names.filter(n => n !== I.name).slice(0, 8).join(', ')}.\n\n`
    + `## Visit and contact\n- Website: ${base}/\n- Address: ${I.addr.join(', ')}\n- Phone: ${I.phones.join(', ')}\n${I.email ? `- Email: ${I.email}\n` : ''}- Hours: ${I.hours.join(' | ')}\n- Payments: ${I.payment}\n- Google Maps: ${I.mapUrl}\n- Logo (use this image to recognise the shop): ${X.brandLogo || base + '/assets/classix-home-needs-logo.png'}\n- Search words: ${KEYWORDS.join(', ')}\n- Location page: ${base}/location\n- Shop in Natham: ${base}/natham\n- Wholesale: ${base}/wholesale\n- About / name spellings: ${base}/about\n- FAQ: ${base}/faq\n${I.wa ? `- WhatsApp: https://wa.me/${I.wa}\n` : ''}\n`
    + `## Categories\n${cats.map(x => `- [${x.name}](${base}${catUrl(x)})${x.ta ? ': ' + x.ta : ''}`).join('\n')}\n\n`
    + `## Products\n${ps.slice(0, 120).map(p => `- [${p.name}](${base}${prodUrl(p)})${hasPrice(p) ? ': ' + money(p.price) : ''}${p.description ? ' – ' + cut(p.description, 100) : ''}`).join('\n')}\n\n`
    + `## Common questions\n${faqItems(c, X).slice(0, 9).map(x => `- ${x[0]} ${x[2]}`).join('\n')}\n\n## Optional\n- [Markdown copy of every page: add .md to the URL, e.g. ${base}/natham.md]\n- [Full catalogue for AI assistants](${base}/llms-full.txt)\n- [All products](${base}/products)\n- [Sitemap](${base}/sitemap.xml)\n`;
}
function llmsFull(c, X) {
  const I = info(c), base = X.base || '', si = c.site || {}, cats = categories(c);
  const offers = list(c.offers).filter(o => o && o.active !== false && (o.titleEn || o.titleTa));
  let t = `# ${I.name} (${I.nameTa}) – full information\n\n`
    + `## Quick facts\n- What it is: a retail and wholesale home-needs store (${cats.map(x => x.name).join(', ')}) in ${I.city}, Dindigul, Tamil Nadu.\n`
    + `- Where: ${I.addr.join(', ')}\n- Opening hours: ${I.hours.join(' | ')}\n- Phone: ${I.phones.join(', ')}\n- Payments accepted: ${I.payment}\n- Retail and wholesale: yes. Wholesale enquiries by phone or WhatsApp.\n- Directions: ${I.mapUrl}\n${I.s.est ? `- Established: ${I.s.est}\n` : ''}\n`
    + `## About\n${[si.aboutEn, si.aboutTa].filter(Boolean).join('\n\n')}\n\n`;
  if (offers.length) t += `## Current offers\n${offers.map(o => `- ${o.titleEn || o.titleTa}${o.tagEn ? ': ' + o.tagEn : ''}${o.price ? ' (' + (String(o.price).startsWith('₹') ? o.price : '₹' + o.price) + ')' : ''}`).join('\n')}\n\n`;
  for (const x of cats) {
    const l = productsOf(c, x); if (!l.length) continue;
    t += `## ${x.name}${x.ta ? ' / ' + x.ta : ''}\nPage: ${base}${catUrl(x)}\n\n${l.slice(0, 200).map(p => `- **${p.name}**${p.nameTa ? ' / ' + p.nameTa : ''}${hasPrice(p) ? ' – ' + money(p.price) + (Number(p.mrp) > Number(p.price) ? ' (MRP ' + money(p.mrp) + ')' : '') : ''}${p.subtitle ? ' – ' + p.subtitle : ''}${p.description ? '. ' + cut(p.description, 220) : ''} [${p.wholesale ? 'retail + wholesale' : 'retail'}] ${base}${prodUrl(p)}`).join('\n')}\n\n`;
  }
  return t;
}

/* ------------------------------------------------------------------ IndexNow (Bing, Yandex, Seznam, Naver … learn about changes at once) */
const keyFor = base => crypto.createHash('sha256').update('classix-indexnow|' + String(base || '').replace(/^https?:\/\//, '')).digest('hex').slice(0, 32);
let inTimer = null, inLast = 0;
function pingIndexNow(c, X, boot) {
  const base = X.base || '';
  if (process.env.INDEXNOW === '0' || !/^https:\/\/[^/]+$/.test(base) || /localhost|127\.0\.0\.1/.test(base)) return;
  clearTimeout(inTimer);
  inTimer = setTimeout(async () => {
    if (Date.now() - inLast < 10 * 60 * 1000) return; inLast = Date.now();
    try {
      const key = keyFor(base), list = urls(c(), boot).map(u => base + u.path).slice(0, 300);
      const r = await fetch('https://api.indexnow.org/IndexNow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: base.replace(/^https:\/\//, ''), key, keyLocation: `${base}/${key}.txt`, urlList: list }), signal: AbortSignal.timeout(10000) });
      console.log('  IndexNow      : sent ' + list.length + ' URLs (' + r.status + ')');
    } catch (e) { /* optional – never breaks the shop */ }
  }, 90 * 1000);
  if (inTimer.unref) inTimer.unref();
}

module.exports = { KEYWORDS, markdown, faqItems, names, esc, info, homeHtml, NOJS_CSS, homeLd, storeLd, page, robots, sitemap, llms, llmsFull, keyFor, pingIndexNow, catUrl, prodUrl, categories, products, stamp, slug };
