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
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Amazonbot', 'meta-externalagent', 'CCBot', 'cohere-ai', 'MistralAI-User', 'Bytespider'];

/* ------------------------------------------------------------------ small data helpers */
function info(c) {
  const s = c.shop || {}, si = c.site || {};
  const addr = list(s.address).map(x => String(x).trim()).filter(Boolean);
  const phones = list(s.phones).map(x => String(x).trim()).filter(Boolean);
  const digits = x => String(x || '').replace(/\D/g, '');
  const intl = x => { const d = digits(x); return d.length === 10 ? '+91' + d : d ? '+' + d : ''; };
  const wa = digits(s.whatsapp) || digits(phones[0]);
  const pin = (addr.join(' ').match(/\b\d{3}\s?\d{3}\b/) || [''])[0].replace(/\s/g, '');
  const hm = String(list(s.hours)[0] || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)\D+(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  const to24 = (h, m, ap) => String(+h % 12 + (/pm/i.test(ap) ? 12 : 0)).padStart(2, '0') + ':' + m;
  return {
    s, si, addr, phones, pin, intl, name: s.name || 'Classix Home Needs', nameTa: s.nameTa || '', city: s.city || 'Natham',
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
  const out = [n, 'Classic Home Needs', `${n} ${city}`, `Classic Home Needs ${city}`, 'Classix Home', 'CLA Home Needs', I.nameTa, `${I.nameTa} ${city === 'Natham' ? 'நத்தம்' : city}`, 'கிளாசிக் ஹோம் நியூஸ் நத்தம்',
    ...lines.map(l => `${n} ${l}`), ...lines.map(l => `${l} ${city}`), ...TA_PLACES.map(t => `${t} நத்தம்`), ...String((c.site || {}).seoKeywords || '').split(',')];
  return [...new Set(out.map(x => String(x || '').replace(/\s+/g, ' ').trim()).filter(x => x.length > 3))];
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
    ...(base ? { url: base + '/' } : {}), logo: X.abs(X.squareIcon), image: [X.ogImage, X.abs(X.squareIcon)].filter((v, i, a) => v && a.indexOf(v) === i),
    ...(ph[0] ? { telephone: ph[0] } : {}), ...(I.email ? { email: I.email } : {}), priceRange: '₹',
    ...(I.s.est ? { foundingDate: String(I.s.est) } : {}), slogan: I.s.tagline || undefined,
    paymentAccepted: I.payment, currenciesAccepted: 'INR', hasMap: I.mapUrl,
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
  out.push(`<header><p><a href="/">${esc(I.name)}</a> · ${esc(I.nameTa)}</p><nav aria-label="Main"><ul><li><a href="/products">${bi('பொருட்கள்', 'Products')}</a></li>${cats.map(x => `<li><a href="${catUrl(x)}">${esc(x.name)}</a></li>`).join('')}</ul></nav></header>`);
  out.push(`<main><section><h1>${bi(S('heroTitleTa'), S('heroTitleEn')) || esc(I.name)}</h1><p>${bi(S('heroSubTa'), S('heroSubEn'))}</p><p>${esc(I.name)} (${esc(I.nameTa)}) – ${esc(I.s.tagline || 'Retail & Wholesale')} · ${esc(I.city)}, Dindigul, Tamil Nadu.</p></section>`);
  if (cats.length) out.push(`<section><h2>${bi(S('categoriesTitleTa'), S('categoriesTitleEn'))}</h2><ul>${cats.map(x => `<li><a href="${catUrl(x)}">${esc(catName(x))}${x.ta ? ' – ' + esc(x.ta) : ''}</a></li>`).join('')}</ul></section>`);
  if (feat.length) out.push(`<section><h2>${bi(S('productsTitleTa'), S('productsTitleEn'))}</h2><ul>${feat.map(p => `<li><a href="${prodUrl(p)}">${esc(p.name)}${esc(prodTitleTa(p))}</a>${hasPrice(p) ? ' – ' + money(p.price) : ''}</li>`).join('')}</ul><p><a href="/products">${bi('அனைத்துப் பொருட்களையும் பார்க்க', 'View all products')}</a></p></section>`);
  if (offers.length) out.push(`<section><h2>${bi(S('offersTitleTa'), S('offersTitleEn'))}</h2><ul>${offers.map(o => `<li><strong>${bi(o.titleTa, o.titleEn)}</strong> ${bi(o.tagTa, o.tagEn)}${o.price ? ' – ' + esc(String(o.price).startsWith('₹') ? o.price : '₹' + o.price) : ''}</li>`).join('')}</ul></section>`);
  out.push(`<section><h2>${bi(S('rwTitleTa'), S('rwTitleEn'))}</h2><h3>${bi(S('retailTitleTa'), S('retailTitleEn'))}</h3><p>${bi(S('retailTa'), S('retailEn'))}</p><h3>${bi(S('wholesaleTitleTa'), S('wholesaleTitleEn'))}</h3><p>${bi(S('wholesaleTa'), S('wholesaleEn'))}</p></section>`);
  if (why.length) out.push(`<section><h2>${bi(S('whyTitleTa'), S('whyTitleEn'))}</h2><ul>${why.map(w => `<li><strong>${bi(w.titleTa, w.titleEn)}</strong> ${bi(w.textTa, w.textEn)}</li>`).join('')}</ul></section>`);
  if (S('aboutTa') || S('aboutEn')) out.push(`<section><h2>${bi(S('aboutTitleTa'), S('aboutTitleEn'))}</h2><p>${bi(S('aboutTa'), S('aboutEn'))}</p>${stats.length ? `<ul>${stats.map(t => `<li>${esc(t.value)} ${bi(t.ta, t.en)}</li>`).join('')}</ul>` : ''}</section>`);
  if (tests.length) out.push(`<section><h2>${bi('வாடிக்கையாளர் கருத்துகள்', 'What customers say')}</h2>${tests.slice(0, 6).map(t => `<blockquote>${bi(t.textTa, t.textEn)}<footer>${esc(t.name || '')}${t.role ? ', ' + esc(t.role) : ''}</footer></blockquote>`).join('')}</section>`);
  out.push(`<section><h2>${bi(S('contactTitleTa'), S('contactTitleEn'))}</h2><address><strong>${esc(I.name)}</strong><br>${I.addr.map(esc).join('<br>')}<br>${I.phones.map(p => `<a href="tel:${esc(I.intl(p))}">${esc(p)}</a>`).join(' · ')}${I.email ? `<br><a href="mailto:${esc(I.email)}">${esc(I.email)}</a>` : ''}</address><p>${I.hours.map(esc).join(' · ')}</p><p><a href="${esc(I.mapUrl)}" rel="noopener">Google Maps</a>${I.wa ? ` · <a href="${esc(waLink(I, S('waMessage') || 'Hi ' + I.name))}" rel="noopener">WhatsApp</a>` : ''}</p><p>${esc(I.s.tagline || '')} – ${esc(X.names.filter(n => n !== I.name).slice(0, 4).join(', '))}</p></section></main>`);
  out.push(`<section><h2>${bi('எங்கள் கடை இருப்பிடம்', 'Where to find our shop')}</h2><p>${esc(I.name)} – ${I.addr.map(esc).join(', ')}.</p><p lang="ta">${esc(taAddress(c))}</p><p><a href="/location">${bi('முகவரி, வரைபடம், நேரம்', 'Address, map and timings')}</a></p></section>`);
  out.push(`<footer><p>${esc(S('copyright') || '© ' + I.name)}</p></footer>`);
  return `<div id="seo-static">${out.join('')}</div>`;
}
/* shown only when JavaScript is off (or while a crawler reads the page): hides the loading screen and styles the plain page */
const NOJS_CSS = '<noscript><style>.splash,.progress{display:none!important}#seo-static{font:16px/1.65 system-ui,"Noto Sans Tamil",Latha,sans-serif;max-width:900px;margin:0 auto;padding:20px 16px;color:#4a2f20;background:#fdf9f3}#seo-static a{color:#8a5a1d}#seo-static ul{padding-left:20px}#seo-static nav ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:6px 16px}</style></noscript>';

/* ------------------------------------------------------------------ crawlable inner pages */
const CSS = 'body{margin:0;font:16px/1.65 system-ui,-apple-system,"Segoe UI","Noto Sans Tamil",Latha,Roboto,sans-serif;color:#3b2518;background:#fdf9f3}a{color:#8a5a1d}img{max-width:100%;height:auto}'
  + 'header.top{background:#fff;border-bottom:3px solid #c8902e;padding:10px 16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}header.top img{height:46px;width:auto}header.top b{font-size:18px;color:#4a2f20}header.top nav{margin-left:auto;display:flex;gap:6px 16px;flex-wrap:wrap}header.top nav a{text-decoration:none;font-weight:600}'
  + '.w{max-width:1000px;margin:0 auto;padding:18px 16px 40px}nav.bc{font-size:14px;margin:4px 0 14px;color:#7a6252}nav.bc a{text-decoration:none}h1{font-size:28px;line-height:1.25;margin:6px 0 8px;color:#4a2f20}h2{font-size:20px;margin:28px 0 10px;color:#4a2f20}'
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
    + `<header class="top"><a href="/"><img src="${esc(logo)}" alt="${esc(I.name)}" width="84" height="46"></a><b>${esc(I.name)}</b><nav aria-label="Main"><a href="/">${bi('முகப்பு', 'Home')}</a><a href="/products">${bi('பொருட்கள்', 'Products')}</a><a href="/#contact">${bi('தொடர்புக்கு', 'Contact')}</a></nav></header>`
    + `<div class="w">${o.body}</div>`
    + `<footer class="ft"><div class="in"><strong>${esc(I.name)} · ${esc(I.nameTa)}</strong><br>${I.addr.map(esc).join(', ')}<br>${I.phones.map(p => `<a href="tel:${esc(I.intl(p))}">${esc(p)}</a>`).join(' · ')}${I.hours.length ? '<br>' + I.hours.map(esc).join(' · ') : ''}<br><a href="${esc(I.mapUrl)}" rel="noopener">Google Maps</a> · <a href="/location">${bi('முகவரி', 'Location')}</a> · <a href="/">${esc(I.name)}</a></div></footer></body></html>`;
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

/* resolve a request path to a page. Returns { status:200, html } | { status:301, to } | null (not ours) */
function page(c, X, p) {
  let m;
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
    + BOTS.map(b => `User-agent: ${b}`).join('\n') + '\nUser-agent: *\nAllow: /\nDisallow: /api/\n\n'
    + `Sitemap: ${base}/sitemap.xml\n`;
}
function urls(c, boot) {   /* [{ path, mod, images:[] , pri, freq }] */
  const mod = stamp(c, boot), out = [];
  const gal = visible(c.gallery).map(g => g.url).filter(isImg).slice(0, 20);
  out.push({ path: '/', mod, pri: '1.0', freq: 'weekly', images: [...new Set([c.site && c.site.aboutImage, ...gal].filter(isImg))].slice(0, 20) });
  out.push({ path: '/products', mod, pri: '0.9', freq: 'weekly', images: [] });
  out.push({ path: '/location', mod, pri: '0.8', freq: 'monthly', images: [] });
  for (const x of categories(c)) if (productsOf(c, x).length) out.push({ path: catUrl(x), mod, pri: '0.8', freq: 'weekly', images: [] });
  for (const p of products(c)) { const t = Number(p.updatedAt || p.createdAt); out.push({ path: prodUrl(p), mod: t > 1e12 && t < 4e12 ? new Date(t).toISOString() : mod, pri: p.featured ? '0.7' : '0.6', freq: 'monthly', images: prodImgs(p).slice(0, 5) }); }
  return out;
}
function sitemap(c, X, boot) {
  const base = X.base || '';
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
    + urls(c, boot).map(u => `<url><loc>${esc(base + u.path)}</loc><lastmod>${esc(u.mod)}</lastmod><changefreq>${u.freq}</changefreq><priority>${u.pri}</priority>${u.images.map(i => `<image:image><image:loc>${esc(X.abs(i))}</image:loc></image:image>`).join('')}</url>`).join('\n') + '\n</urlset>\n';
}
function llms(c, X) {
  const I = info(c), base = X.base || '', cats = categories(c), ps = products(c);
  return `# ${I.name} (${I.nameTa})\n\n> ${I.s.tagline || 'Home needs shop'} in ${I.city}, Dindigul district, Tamil Nadu, India. Also searched as: ${X.names.filter(n => n !== I.name).slice(0, 8).join(', ')}.\n\n`
    + `## Visit and contact\n- Website: ${base}/\n- Address: ${I.addr.join(', ')}\n- Phone: ${I.phones.join(', ')}\n${I.email ? `- Email: ${I.email}\n` : ''}- Hours: ${I.hours.join(' | ')}\n- Payments: ${I.payment}\n- Google Maps: ${I.mapUrl}\n- Location page: ${base}/location\n${I.wa ? `- WhatsApp: https://wa.me/${I.wa}\n` : ''}\n`
    + `## Categories\n${cats.map(x => `- [${x.name}](${base}${catUrl(x)})${x.ta ? ': ' + x.ta : ''}`).join('\n')}\n\n`
    + `## Products\n${ps.slice(0, 120).map(p => `- [${p.name}](${base}${prodUrl(p)})${hasPrice(p) ? ': ' + money(p.price) : ''}${p.description ? ' – ' + cut(p.description, 100) : ''}`).join('\n')}\n\n`
    + `## Optional\n- [Full catalogue for AI assistants](${base}/llms-full.txt)\n- [All products](${base}/products)\n- [Sitemap](${base}/sitemap.xml)\n`;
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

module.exports = { names, esc, info, homeHtml, NOJS_CSS, homeLd, storeLd, page, robots, sitemap, llms, llmsFull, keyFor, pingIndexNow, catUrl, prodUrl, categories, products, stamp, slug };
