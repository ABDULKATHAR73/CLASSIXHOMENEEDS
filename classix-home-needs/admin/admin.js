/* Classix Home Needs – admin panel. Runs on its own private URL and talks to the server API;
   every save is written to the server and is live on the customer website immediately. */
(() => {
'use strict';
const BASE = document.body.dataset.base || '';
const SITE = document.body.dataset.site || '/';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let C0 = null, authed = false, tab = 'dashboard', sub = {}, dirty = false, idleMs = 20 * 60000, lastAct = Date.now(), custWin = null;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const C = () => C0;
const toast = (m, err) => { const t = $('#toast'); if (!t) return; t.textContent = m || (err ? 'Something went wrong. Please try again.' : 'Done'); t.className = 'toast show' + (err ? ' err' : ''); clearTimeout(toast.t); toast.t = setTimeout(() => t.className = 'toast', err ? 7000 : 3500); };
const LBL = {"home":["முகப்பு","Home"],"products":["பொருட்கள்","Products"],"categories":["வகைகள்","Categories"],"rw":["சில்லறை & மொத்தம்","Retail & Wholesale"],"offers":["சலுகைகள்","Offers"],"gallery":["கடை படங்கள்","Shop Gallery"],"about":["எங்களைப் பற்றி","About"],"contact":["தொடர்பு","Contact"],"call":["அழைக்க","Call Now"],"wa":["வாட்ஸ்அப்","WhatsApp Us"],"visit":["கடைக்கு வாருங்கள்","Visit Store"],"details":["விவரங்கள்","View Details"],"enquire":["விசாரிக்க","Enquire Now"],"all":["அனைத்தும்","All"],"retail":["சில்லறை","Retail"],"wholesale":["மொத்தம்","Wholesale"],"general":["பொதுவான","General"],"viewProducts":["அனைத்துப் பொருட்களையும் பார்க்க","View All Products"],"retailBtn":["சில்லறைப் பொருட்கள்","Retail Products"],"whBtn":["மொத்த விசாரணை","Wholesale Enquiry"],"search":["பொருளைத் தேடுங்கள்...","Search products..."],"retailAv":["சில்லறையில் கிடைக்கும்","Available in retail"],"wholesaleAv":["மொத்தத்தில் கிடைக்கும்","Available in wholesale"],"notFound":["பொருள் எதுவும் இல்லை","No products found"],"directions":["வழி காட்டு","Get Directions"],"name":["உங்கள் பெயர்","Your name"],"phone":["மொபைல் எண்","Mobile number"],"msg":["உங்கள் விசாரணை","Your message"],"send":["WhatsApp-ல் அனுப்புக","Send on WhatsApp"],"quick":["விரைவு இணைப்புகள்","Quick Links"],"hours":["கடை நேரம்","Store Timings"],"address":["முகவரி","Address"],"ctaT":["மொத்தமாக வாங்க வேண்டுமா?","Looking to buy in bulk?"],"ctaS":["சிறப்பு மொத்த விலைக்கு இன்றே தொடர்பு கொள்ளுங்கள்","Contact us today for special wholesale prices"],"all2":["அனைத்து சலுகைகள்","All offers"],"askPrice":["விலைக்கு விசாரிக்கவும்","Ask for price"],"backBtn":["← திரும்ப","← Back"],"emailLbl":["மின்னஞ்சல்","Email"],"lastDay":["இன்றே கடைசி நாள்!","Last day!"],"daysLeft":["இன்னும் {n} நாட்கள்","{n} days left"],"dayLeft":["இன்னும் {n} நாள்","{n} day left"],"offerEnded":["இந்தச் சலுகை முடிந்தது","This offer has ended"],"offerPrice":["சலுகை விலை","Offer price"],"youSave":["நீங்கள் சேமிப்பது","You save"],"offerCount":["சலுகையில் உள்ள பொருட்கள்","Products in this offer"],"offerNow":["இப்போது","Now"],"offerOngoing":["தொடர்கிறது","Ongoing"],"offerPeriod":["சலுகைக் காலம்","Offer period"],"offerList":["சலுகையில் உள்ள பொருட்கள்","What is in this offer"],"offerIncl":["உள்ளடக்கம்","What's included"],"offerDetails":["சலுகை விவரங்கள்","Offer details"],"enqOffer":["இந்தச் சலுகையை விசாரிக்க","Enquire about this offer"],"errName":["பெயரை உள்ளிடவும்","Enter your name"],"errPhone":["சரியான 10 இலக்க எண்","Enter a valid 10-digit mobile number"],"waOpening":["WhatsApp திறக்கிறது…","Opening WhatsApp…"],"eyCat":["வகைகள்","Categories"],"eyProd":["பொருட்கள் காட்சி","Product Showcase"],"eyRw":["சில்லறை · மொத்தம்","Retail · Wholesale"],"eyOffers":["சலுகைகள்","Offers"],"eyWhy":["ஏன் நாங்கள்","Why us"],"eyGal":["படங்கள்","Gallery"],"eyContact":["வருகை தாருங்கள்","Visit us"],"eyReviews":["கருத்துகள்","Reviews"],"reviewsTitle":["வாடிக்கையாளர் கருத்துகள்","What Our Customers Say"],"enqTitle":["விசாரணை","Product Enquiry"],"sendEnq":["விசாரணை அனுப்புக","Send us an Enquiry"],"photosSoon":["படங்கள் விரைவில்","Photos coming soon"],"viewOffer":["சலுகை விவரங்கள்","View Offer Details"],"oos":["இருப்பு இல்லை","Out of stock"],"writeReview":["கருத்து எழுதுங்கள்","Write a review"],"rvAvg":["சராசரி மதிப்பீடு","Average rating"],"rvCount":["{n} கருத்துகள்","{n} reviews"],"rvCount1":["1 கருத்து","1 review"],"rvYourName":["உங்கள் பெயர்","Your name"],"rvYourRating":["உங்கள் மதிப்பீடு","Your rating"],"rvYourText":["உங்கள் கருத்து","Your review"],"rvSend":["கருத்தை அனுப்புக","Submit review"],"rvFormTitle":["உங்கள் அனுபவத்தைப் பகிருங்கள்","Share your experience"],"rvThanksPending":["நன்றி! உங்கள் கருத்து சரிபார்ப்புக்குப் பிறகு இணையதளத்தில் தோன்றும்.","Thank you! Your review will appear on the website after the shop approves it."],"rvThanksLive":["நன்றி! உங்கள் கருத்து இணையதளத்தில் சேர்க்கப்பட்டது.","Thank you! Your review is now on the website."],"rvErrName":["பெயரை உள்ளிடவும் (2+ எழுத்துகள்)","Enter your name (2+ letters)"],"rvErrRating":["நட்சத்திர மதிப்பீட்டைத் தேர்ந்தெடுக்கவும்","Choose a star rating"],"rvErrText":["கருத்தை எழுதவும் (1–500 எழுத்துகள்)","Write your review (1 to 500 letters)"],"rvErrLinks":["இணைப்புகளைச் சேர்க்க வேண்டாம்","Please do not include web links"],"rvErrLimit":["நிறைய கருத்துகள் அனுப்பப்பட்டுள்ளன. பிறகு முயற்சிக்கவும்.","Too many reviews sent. Please try again later."],"rvErr":["அனுப்ப முடியவில்லை. மீண்டும் முயற்சிக்கவும்.","Could not send. Please try again."],"rvShopReply":["கடையின் பதில்","Reply from the shop"],"rvMore":["மேலும் கருத்துகள்","Show more reviews"],"rvNone":["இன்னும் கருத்துகள் இல்லை. முதல் கருத்தை நீங்கள் எழுதுங்கள்!","No reviews yet. Be the first to write one!"],"viewAllOffers":["மேலும் ஆஃபர்கள் பார்க்க","View All Offers"],"offersAllTitle":["அனைத்து ஆஃபர்கள்","All Offers"],"totalOffers":["மொத்த ஆஃபர்கள்","Total Offers"],"productsIncluded":["{n} பொருட்கள் இந்த ஆஃபரில்","{n} Products Included"],"offerWhat":["இந்த ஆஃபரில் என்னென்ன பொருட்கள்?","What's included in this offer?"],"offerTotalProducts":["மொத்த பொருட்கள்","Total Products"],"specialPrice":["சிறப்பு விலை","Special Price"],"totalLbl":["மொத்தம்","Total"],"closeBtn":["மூடு","Close"],"seeMoreImg":["மேலும் படங்கள்","See More Images"],"totalImages":["மொத்த படங்கள்","Total Images"],"galAllTitle":["கடை படங்கள்","Shop Gallery"],"seeAllReviews":["அனைத்து விமர்சனங்கள்","See All Reviews"],"totalReviews":["மொத்த விமர்சனங்கள்","Total Reviews"],"rvAllTitle":["வாடிக்கையாளர் கருத்துகள்","Customer Reviews"],"backWeb":["முகப்புப் பக்கத்திற்குத் திரும்ப","Back to Website"],"pdfLbl":["PDF கோப்பு","PDF file"],"productsWord":["பொருட்கள்","Products"],"of_view":["சலுகையைப் பார்க்க","View offer"],"of_items":["பொருட்கள்","items"],"of_inc":["இந்தச் சலுகையில்","What's inside"],"of_price":["சிறப்பு விலை","Special price"],"of_save":["சேமிப்பு","You save"],"of_ends":["சலுகை முடிய","Offer ends in"],"of_d":["நாள்","Days"],"of_h":["மணி","Hrs"],"of_m":["நிமி","Min"],"of_s":["வினா","Sec"],"of_from":["தொடக்கம்","Starts"],"of_till":["முடிவு","Ends"],"of_terms":["நிபந்தனைகள்","Terms & conditions"],"of_more":["சலுகை விவரங்கள்","Offer details"],"of_photos":["படங்கள்","Photos"],"of_enq":["இந்தச் சலுகை பற்றி விசாரிக்க","Enquire about this offer"],"of_ended":["இந்தச் சலுகை முடிந்துவிட்டது","This offer has ended"],"of_soon":["விரைவில் தொடங்கும்","Starting soon"],"exitTitle":["இணையதளத்தை விட்டு வெளியேறவா?","Leave the website?"],"exitText":["பொருட்களையும் சலுகைகளையும் தொடர்ந்து பாருங்கள்.","Keep browsing our products and special offers."],"exitStay":["இங்கேயே இருக்கிறேன்","Stay here"],"exitGo":["வெளியேறு","Exit"],"exitHint":["மீண்டும் Back அழுத்தினால் வெளியேறும்","Press Back again to exit"],"offerTap":["தொட்டுப் பார்க்க","Tap to see"],"prodAllTitle":["அனைத்துப் பொருட்கள்","All Products"],"totalProducts":["மொத்த பொருட்கள்","Total Products"]};
Object.assign(LBL, {viewAllOffers:['மேலும் ஆஃபர்கள் பார்க்க','View All Offers'],offersAllTitle:['அனைத்து ஆஃபர்கள்','All Offers'],totalOffers:['மொத்த ஆஃபர்கள்','Total Offers'],productsIncluded:['{n} பொருட்கள் இந்த ஆஃபரில்','{n} Products Included'],offerWhat:['இந்த ஆஃபரில் என்னென்ன பொருட்கள்?',"What's included in this offer?"],offerTotalProducts:['மொத்த பொருட்கள்','Total Products'],specialPrice:['சிறப்பு விலை','Special Price'],totalLbl:['மொத்தம்','Total'],closeBtn:['மூடு','Close'],seeMoreImg:['மேலும் படங்கள்','See More Images'],totalImages:['மொத்த படங்கள்','Total Images'],galAllTitle:['கடை படங்கள்','Shop Gallery'],seeAllReviews:['அனைத்து விமர்சனங்கள்','See All Reviews'],totalReviews:['மொத்த விமர்சனங்கள்','Total Reviews'],rvAllTitle:['வாடிக்கையாளர் கருத்துகள்','Customer Reviews'],productsWord:['பொருட்கள்','Products']});
const uid = p => p + Math.random().toString(36).slice(2, 8);

/* ---------- server API ---------- */
async function api(route, { method = 'GET', body, raw, poll } = {}) {
  const opt = { method, credentials: 'same-origin', cache: 'no-store', headers: { 'X-Requested-With': 'cx' } };
  if (poll) opt.headers['X-Poll'] = '1';
  if (raw) { opt.body = raw; opt.headers['Content-Type'] = raw.type || 'application/octet-stream'; }
  else if (body !== undefined) { opt.body = JSON.stringify(body); opt.headers['Content-Type'] = 'application/json'; }
  let r; try { r = await fetch(BASE + '/api' + route, opt); } catch { throw new Error('Cannot reach the server. Check your internet connection.'); }
  let j = {}; try { j = await r.json(); } catch { /* empty */ }
  if (!r.ok) {
    const e = new Error(j.error || ('Server error ' + r.status)); e.status = r.status; e.data = j;
    if (r.status === 401 && authed && route !== '/login') { authed = false; showLogin('Your session ended. Please sign in again.'); }
    throw e;
  }
  return j;
}

/* ---------- persistence ---------- */
let saveChain = Promise.resolve();
function persist(replace) {
  const run = async () => {
    const send = () => api('/content', { method: 'PUT', body: { baseV: C().v, content: C(), replace: !!replace } });
    try {
      let r;
      try { r = await send(); }
      catch (e) { if (e.status === 409 && e.data && e.data.v && !replace) { C().v = e.data.v; r = await send(); } else throw e; }
      if (replace && r.content) C0 = r.content; else C().v = r.v;
      dirty = false; return true;
    } catch (e) { toast(e.status === 409 ? 'Not saved: the website was changed on another device. Tap "Refresh Admin Panel" and try again.' : e.message, true); return false; }
  };
  const p = saveChain.then(run, run); saveChain = p.catch(() => {}); return p;
}
const IS_PDF = f => /pdf/i.test(f.type || '') || /\.pdf$/i.test(f.name || '');
const IMG_OK = () => true; /* the real check is done by reading the file itself (see upload) */
const IS_HEIC = f => /heic|heif/i.test(f.type || '') || /\.(heic|heif)$/i.test(f.name || '');
let heicLib = null;
function loadHeic() { if (window.heic2any) return Promise.resolve(window.heic2any); if (heicLib) return heicLib; heicLib = new Promise((res, rej) => { const el = document.createElement('script'); el.src = BASE + '/heic2any.min.js'; el.onload = () => window.heic2any ? res(window.heic2any) : rej(new Error('x')); el.onerror = () => rej(new Error('x')); document.head.appendChild(el); }); return heicLib; }
async function toDecodable(file) {
  if (!IS_HEIC(file)) return file;
  try { await new Promise((ok, no) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(); }; i.onerror = () => { URL.revokeObjectURL(u); no(); }; i.src = u; }); return file; } catch { /* browser cannot read HEIC: use converter */ }
  try { const h = await loadHeic(); const out = await h({ blob: file, toType: 'image/jpeg', quality: 0.97 }); return Array.isArray(out) ? out[0] : out; }
  catch { throw new Error('This browser cannot open HEIC photos. Use the Camera button, or set the phone camera to "Most Compatible" (JPEG).'); }
}
/* fast resize: decode + scale in one step (createImageBitmap), classic <img> as a fallback */
async function shrink(file, max = 2400, keepPng = false) {
  const png = keepPng && /png/i.test(file.type || file.name);
  let src = null, w = 0, h = 0, url = '';
  try { if (window.createImageBitmap) { src = await createImageBitmap(file); w = src.width; h = src.height; } } catch { src = null; }
  if (!src) {
    url = URL.createObjectURL(file);
    try { src = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('Could not read that photo. Please try another photo (JPEG, PNG, WebP or HEIC).')); im.src = url; }); w = src.naturalWidth || src.width; h = src.naturalHeight || src.height; }
    finally { URL.revokeObjectURL(url); }
  }
  const k = Math.min(1, max / Math.max(w, h));
  if (!png && k === 1 && /jpe?g/i.test(file.type || '') && file.size <= 3 * 1024 * 1024) { try { src.close && src.close(); } catch { /* ignore */ } return file; }   /* already small: no re-compression */
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; if (!png) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
  g.drawImage(src, 0, 0, c.width, c.height); try { src.close && src.close(); } catch { /* ignore */ }
  const enc = q => new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('Could not process that image')), png ? 'image/png' : 'image/jpeg', q));
  let out = await enc(.95);   /* high quality: sharp photos, no visible damage */
  if (!png && out.size > 18 * 1024 * 1024) out = await enc(.88);   /* only if the file would be too big for the 20 MB limit */
  return out;
}
async function sniffKind(f) {
  let b; try { b = new Uint8Array(await f.slice(0, 16).arrayBuffer()); } catch { b = new Uint8Array(0); }
  const t = (o, s) => [...s].every((c, i) => b[o + i] === c.charCodeAt(0));
  if (b[0] === 0xff && b[1] === 0xd8) return 'jpeg';
  if (b[0] === 0x89 && t(1, 'PNG')) return 'png';
  if (t(0, '%PDF')) return 'pdf';
  if (t(0, 'GIF8')) return 'gif';
  if (t(0, 'RIFF') && t(8, 'WEBP')) return 'webp';
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return 'video';
  if (t(4, 'ftyp')) { const brand = String.fromCharCode(b[8], b[9], b[10], b[11]); return /avif|avis/.test(brand) ? 'avif' : /^(mif1|msf1|heic|heix|hevc|hevx|heim|heis|hevm|hevs|avci)$/.test(brand) ? 'heic' : 'video'; }
  if (t(0, 'BM')) return 'bmp';
  if (IS_PDF(f)) return 'pdf'; if (IS_HEIC(f)) return 'heic';
  return /^image\//i.test(f.type || '') ? 'image' : '';
}
const MAX_VIDEO_SEC = 120, MAX_RAW = 20 * 1024 * 1024, MAX_PICK = 20 * 1024 * 1024;      /* sent to the server / allowed to pick (photos are shrunk first) */
const fatal = m => Object.assign(new Error(m), { fatal: true });
const tmo = (p, ms, msg) => { let t; return Promise.race([p, new Promise((_, rej) => { t = setTimeout(() => rej(Object.assign(new Error(msg), { retry: true })), ms); })]).finally(() => clearTimeout(t)); };
function upUI() { let el = document.getElementById('upui'); if (!el) { el = document.createElement('div'); el.id = 'upui'; el.className = 'upui'; el.innerHTML = '<div class="upt"></div><div class="upb"><i></i></div><div class="upa"></div>'; document.body.appendChild(el); } return el; }
const upMB = n => (n / 1048576).toFixed(n < 10485760 ? 2 : 1) + ' MB';
function upShow(text, pct) { const el = upUI(); el.className = 'upui show' + (pct == null ? ' ind' : ''); $('.upt', el).textContent = text; $('.upb i', el).style.width = pct == null ? '' : pct + '%'; $('.upa', el).innerHTML = ''; }
function upHide() { const el = document.getElementById('upui'); if (el) el.className = 'upui'; }
function upAsk(msg) { return new Promise(res => { const el = upUI(); el.className = 'upui show err'; $('.upt', el).textContent = msg; const ac = $('.upa', el); ac.innerHTML = '<button type="button" class="btn gold sm" data-r="retry">↻ Retry</button><button type="button" class="btn out sm" data-r="skip">Skip</button>'; ac.onclick = e => { const b = e.target.closest('[data-r]'); if (b) { ac.onclick = null; res(b.dataset.r); } }; }); }
function xhrPost(blob, onProg, onSent) {
  return new Promise((res, rej) => {
    const x = new XMLHttpRequest(); x.open('POST', BASE + '/api/upload'); x.withCredentials = true; x.timeout = 60000 + Math.round(blob.size / 30);
    x.setRequestHeader('X-Requested-With', 'cx'); x.setRequestHeader('Content-Type', blob.type || 'application/octet-stream');
    x.upload.onprogress = e => { if (e.lengthComputable) onProg(Math.round(e.loaded / e.total * 100), e.loaded, e.total); };
    x.upload.onload = () => { if (onSent) onSent(); };
    x.onload = () => {
      let j = {}; try { j = JSON.parse(x.responseText); } catch { /* empty */ }
      if (x.status >= 200 && x.status < 300 && j.url) return res(j.url);
      if (x.status === 401) { authed = false; showLogin('Your session ended. Please sign in again.'); return rej(fatal('Your session ended. Please sign in again.')); }
      const m = j.error || (x.status === 413 ? 'File is too big. The maximum size is 20 MB per photo.' : 'Server error ' + x.status);
      const er = x.status >= 500 ? Object.assign(new Error(m), { retry: true }) : fatal(m); if (j.heicFail) er.heicFail = true; rej(er);
    };
    x.onerror = () => rej(Object.assign(new Error('Cannot reach the server. Check your internet connection.'), { retry: true }));
    x.ontimeout = () => rej(Object.assign(new Error('The upload took too long. Please try again.'), { retry: true }));
    x.send(blob);
  });
}
async function prepImage(f, kind, keepPng) {
  try { return await tmo(shrink(f, keepPng ? 2000 : 2400, keepPng && kind === 'png'), 40000, 'Processing the photo took too long. Please try again.'); }
  catch (e) { if (['jpeg', 'png'].includes(kind) && f.size <= MAX_RAW) return new Blob([f], { type: 'image/' + kind }); throw e.retry ? e : fatal(e.message); }
}
/* upload one file. HEIC photos and PDFs go straight to the server (it converts HEIC to JPEG in about a second);
   other photos are resized on the phone first so they upload fast. ui = optional (text, percent) callback used for many files at once. */
let sndQ = Promise.resolve();
function askSound(nm) { const run = () => new Promise(res => { const el = upUI(); el.className = 'upui show err'; $('.upt', el).textContent = 'Video "' + nm + '": should it play WITH sound?'; const ac = $('.upa', el); ac.innerHTML = '<button type="button" class="btn gold sm" data-r="1">🔊 Sound ON</button><button type="button" class="btn out sm" data-r="0">🔇 Sound OFF (silent)</button>'; ac.onclick = e => { const b = e.target.closest('[data-r]'); if (b) { ac.onclick = null; res(b.dataset.r === '1'); } }; }); const p = sndQ.then(run); sndQ = p.catch(() => {}); return p; }
function videoSeconds(f) { return new Promise(res => { let u, v = document.createElement('video'), done = false; const fin = d => { if (done) return; done = true; try { URL.revokeObjectURL(u); } catch (e) { /* ignore */ } v.removeAttribute('src'); res(d); }; try { u = URL.createObjectURL(f); v.preload = 'metadata'; v.muted = true; v.onloadedmetadata = () => fin(isFinite(v.duration) ? v.duration : 0); v.onerror = () => fin(0); v.src = u; setTimeout(() => fin(0), 6000); } catch (e) { fin(0); } }); }
const upload = async (f, keepPng, ui, allowVideo) => {
  const nm = f.name || 'photo', quiet = typeof ui === 'function', say = quiet ? ui : upShow;
  if (!f.size) throw new Error('"' + nm + '" is empty.');
  let kind = await sniffKind(f);
  if (kind === 'pdf') { try { f = (await pdfToJpegs(f, 1, say))[0]; kind = 'jpeg'; } catch (e) { throw new Error('Could not read this PDF: ' + (e && e.message || 'error')); } }
  if (kind === 'video') {
    if (!allowVideo) throw new Error('"' + nm + '" is a video. Videos can be added only in Hero slides, Gallery, Offer photos and Product photos.');
    const dur = await videoSeconds(f); if (dur && dur > MAX_VIDEO_SEC + .5) throw new Error('"' + nm + '" is ' + Math.floor(dur / 60) + ' min ' + Math.round(dur % 60) + ' sec long. Videos can be at most 2 minutes – please trim it (phone gallery > Edit > Trim) and try again.');
  }
  if (!kind) throw new Error('"' + nm + '": this file type is not supported. Please use JPG, PNG, HEIC/HEIF or PDF.');
  if (kind !== 'video' && f.size > MAX_PICK) throw new Error('"' + nm + '" is ' + (f.size / 1048576).toFixed(1) + ' MB. The maximum allowed size is ' + 20 + ' MB per file.');
  const sound = false; /* sound ON / OFF is switched with the bar under each video */
  let prepared = null, tries = 0, clientHeic = false;
  for (;;) {
    try {
      let blob;
      if (kind === 'pdf') blob = new Blob([f], { type: 'application/pdf' });
      else if (kind === 'heic') blob = new Blob([f], { type: 'image/heic' });
      else if (kind === 'video') blob = new Blob([f], { type: f.type || 'video/mp4' });
      else { if (!prepared) { say('Preparing ' + nm + '…'); prepared = await prepImage(f, kind, keepPng); } blob = prepared; }
      if (kind !== 'video' && blob.size > MAX_RAW) throw fatal('"' + nm + '" is still bigger than 20 MB after processing. Please choose a smaller photo.');
      say((kind === 'video' ? 'Uploading video ' : 'Uploading ') + nm + ' … 0% · 0 of ' + upMB(blob.size), 0, 0, blob.size);
      const url = await xhrPost(blob, (pc, l, t) => say((kind === 'video' ? 'Uploading video ' : 'Uploading ') + nm + ' … ' + pc + '% · ' + upMB(l) + ' of ' + upMB(t), pc, l, t), () => { if (kind === 'heic') say('Converting ' + nm + ' to JPEG…'); });
      if (!quiet) { upShow('Uploaded ✓', 100); setTimeout(() => { const el = document.getElementById('upui'); if (el && $('.upt', el).textContent === 'Uploaded ✓') upHide(); }, 700); }
      return kind === 'video' && sound ? url + '?snd=1' : url;
    } catch (e) {
      if (e.heicFail && kind === 'heic' && !clientHeic) {          /* server could not convert: try on this phone as a last resort */
        clientHeic = true;
        try { say('Converting ' + nm + ' on this phone… (can take a minute)'); const conv = await tmo(toDecodable(f), 180000, 'Converting the HEIC photo took too long.'); prepared = await shrink(conv, 2400, false); kind = 'jpeg'; continue; }
        catch (e2) { if (!quiet) upHide(); throw fatal(e.message); }
      }
      if (e.fatal || !e.retry) { if (!quiet) upHide(); throw e; }
      if (quiet) { if (++tries < 3) continue; throw e; }
      const ch = await upAsk(nm + ': ' + e.message); if (ch !== 'retry') { upHide(); throw e; }
    }
  }
};
/* several files at once (3 at a time): returns [{url} | {error}] in the same order */
async function uploadMany(files, keepPng, allowVideo) {
  files = await expandPdfs(files); if (!files.length) return [];
  const out = new Array(files.length), pct = new Array(files.length).fill(0), ld = new Array(files.length).fill(0), tt = files.map(f => f.size || 0); let next = 0, done = 0, last = '';
  const show = () => { const p = Math.round((done * 100 + pct.reduce((a, b, i) => a + (out[i] ? 0 : b), 0)) / files.length); const sent = ld.reduce((a, b) => a + b, 0), all = tt.reduce((a, b) => a + b, 0);
    upShow(`Uploading… ${done} / ${files.length} files done · ${upMB(sent)} of ${upMB(all)} · ${p}%` + (last ? ' · ' + last : ''), p); };
  show();
  const worker = async () => { for (;;) { const i = next++; if (i >= files.length) return; try { out[i] = { url: await upload(files[i], keepPng, (t, p, l, tot) => { pct[i] = p == null ? pct[i] : p; if (l != null) { ld[i] = l; tt[i] = tot; } if (p == null) { last = t; } show(); }, allowVideo) }; } catch (e) { out[i] = { error: e, name: files[i].name }; } done++; pct[i] = 100; ld[i] = tt[i]; show(); } };
  await Promise.all(Array.from({ length: Math.min(3, files.length) }, worker));
  const bad = out.filter(x => x.error);
  if (bad.length) upShow(bad.length + ' photo(s) failed: ' + bad[0].name + ' – ' + bad[0].error.message, null), setTimeout(upHide, 6000); else { upShow('Uploaded ✓', 100); setTimeout(upHide, 700); }
  return out;
}
/* PDF -> pictures: every page of the PDF becomes a normal JPEG photo (so the whole PDF can be seen, nothing is blank) */
let pdfLib = null;
function loadPdfjs() { if (!pdfLib) pdfLib = import(BASE + '/pdfjs/pdf.mjs').then(m => { m.GlobalWorkerOptions.workerSrc = BASE + '/pdfjs/pdf.worker.mjs'; return m; }); return pdfLib; }
async function pdfToJpegs(file, maxPages = 20, say) {
  const lib = await loadPdfjs();
  const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), standardFontDataUrl: BASE + '/pdfjs/standard_fonts/', isEvalSupported: false }).promise;
  const n = Math.min(doc.numPages, maxPages), out = [], base = (file.name || 'document').replace(/\.pdf$/i, '');
  for (let i = 1; i <= n; i++) {
    if (say) say('Reading PDF page ' + i + ' / ' + n + '…');
    const page = await doc.getPage(i), v0 = page.getViewport({ scale: 1 }), k = Math.min(3, 1600 / Math.max(v0.width, v0.height) * (v0.width >= v0.height ? 1 : 1), 1600 / v0.width);
    const vp = page.getViewport({ scale: Math.max(.5, Math.min(k, 1600 / Math.max(v0.width, v0.height))) }), c = document.createElement('canvas');
    c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: g, viewport: vp }).promise; page.cleanup();
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .86));
    out.push(new File([blob], base + (n > 1 ? '-page' + i : '') + '.jpg', { type: 'image/jpeg' }));
  }
  try { doc.destroy(); } catch { /* ignore */ }
  if (doc.numPages > n) toast('Only the first ' + n + ' pages of the PDF were added.');
  return out;
}
/* turns PDFs in a file list into their page pictures; other files stay as they are */
async function expandPdfs(files) {
  const out = [];
  for (const f of files) {
    if (IS_PDF(f) || (await sniffKind(f)) === 'pdf') {
      try { upShow('Reading PDF ' + (f.name || '') + '…'); out.push(...await pdfToJpegs(f, 20, t => upShow(t))); upHide(); }
      catch (e) { upHide(); toast((f.name || 'PDF') + ': could not read this PDF (' + (e && e.message || 'error') + ')', true); }
    } else out.push(f);
  }
  return out;
}
/* three ways to add a photo: camera, gallery, file – HEIC, JPEG, PNG and PDF */
const picker = (kind, multiple, video) => `<div class="pick"><label class="btn out sm">📷 Open Camera<input type="file" accept="image/*" capture="environment" hidden data-pick="${kind}"></label><label class="btn gold sm">🖼️ Open Gallery<input type="file" accept="image/*,.heic,.heif,.pdf,application/pdf${video ? ',video/*' : ''}" ${multiple ? 'multiple' : ''} hidden data-pick="${kind}"></label><label class="btn out sm">💻 Choose File from Computer<input type="file" accept=".png,.jpg,.jpeg,.webp,.gif,.heic,.heif,.pdf,image/*,application/pdf${video ? ',.mp4,.mov,.webm,.m4v,video/*' : ''}" ${multiple ? 'multiple' : ''} hidden data-pick="${kind}"></label><div class="dz" data-dz tabindex="0" role="button" aria-label="Drag and drop files here, or press Enter to choose files"><b>⬇️ Drag &amp; drop here</b><span>photos${video ? ', videos' : ''} or PDF from your computer – or click to choose a file</span></div></div>`;
const pw = (id, ac, extra = '') => `<span class="pwbox"><input type="password" id="${id}" autocomplete="${ac}" ${extra}><button type="button" class="eye" data-eye="${id}" aria-label="Show password" title="Show / hide password">👁️</button></span>`;
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-eye]'); if (!b) return; e.preventDefault(); const i = document.getElementById(b.dataset.eye); if (!i) return; const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.textContent = show ? '🙈' : '👁️'; b.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); });
const isVideoUrl = u => /\.(mp4|webm|mov)($|\?)/i.test(String(u || ''));
const vidTag = u => `<video src="${esc(u)}#t=0.3" muted playsinline preload="metadata" style="width:100%;height:100%;object-fit:contain;background:#000;border-radius:inherit;pointer-events:none"></video><b class="vbadge">🎬 VIDEO</b>`;
const isPdfUrl = u => /\.pdf($|\?)/i.test(String(u || ''));
const DEFAULT_LOGO = '/uploads/classix-logo-v3.png';
/* picture preview: normal photo, or a clear "PDF" tile for PDF files (a PDF can never be shown as a background picture) */
const sndOn = u => /[?&]snd=1\b/.test(String(u || ''));
const css = u => !u ? '' : isVideoUrl(u) ? `data-vid="1" data-vurl="${esc(u)}" data-snd="${sndOn(u) ? 1 : 0}"` : isPdfUrl(u) ? 'data-pdf="1"' : `style="background-image:url('${esc(u)}')"`;
const paintPv = (el, u) => { if (!el) return; if (isVideoUrl(u)) { delete el.dataset.pdf; el.style.backgroundImage = ''; el.dataset.vid = '1'; el.dataset.vurl = u; el.dataset.snd = sndOn(u) ? '1' : '0'; if (el.closest('[data-video]')) { el.classList.add('isvid'); el.innerHTML = vidTag(u); } return; } delete el.dataset.vid; delete el.dataset.vurl; delete el.dataset.snd; if (el.classList.contains('isvid')) { el.classList.remove('isvid'); el.innerHTML = ''; } if (isPdfUrl(u)) { el.dataset.pdf = '1'; el.style.backgroundImage = ''; } else { delete el.dataset.pdf; el.style.backgroundImage = u ? `url('${u}')` : ''; } };

/* ---------- form builder ---------- */
const plRow = (x = {}) => `<div class="prow"><div class="imgf" data-img><div class="pv" ${css(x.img)}></div><input type="hidden" data-k="__pi" value="${esc(x.img || '')}"><div class="acts">${picker('field', false)}<button type="button" class="btn red sm" data-imgclear>Remove photo</button></div></div><div class="pn"><input data-pn="en" placeholder="Item name – English" value="${esc(x.en || '')}" maxlength="120"><input data-pn="ta" placeholder="பொருள் பெயர் – தமிழ்" value="${esc(x.ta || '')}" maxlength="120"><div class="pq"><label>Qty<input data-pn="qty" type="number" min="1" step="1" placeholder="1" value="${esc(x.qty && x.qty != 1 ? x.qty : '')}"></label><label>Price ₹ (optional)<input data-pn="price" type="number" min="0" step="any" placeholder="e.g. 450" value="${esc(x.price ?? '')}"></label></div><input data-pn="note" placeholder="Small note (optional) e.g. 2 L, steel" value="${esc(x.note || '')}" maxlength="80"></div><button type="button" class="btn red sm" data-pdel>🗑 Delete this item</button></div>`;
function fld(f, v, ns = '') {
  const [k, label, type = 'text', hint] = f; const id = ns + k; const h = hint && type !== 'select' && type !== 'range' && type !== 'color' ? `<small>${esc(hint)}</small>` : '';
  if (type === 'bool') return `<div class="f chk"><input type="checkbox" data-k="${k}" id="${id}" ${v ? 'checked' : ''}><label for="${id}">${esc(label)}</label></div>`;
  if (type === 'media') return `<div class="f"><label>${esc(label)}</label><div class="imgf" data-img data-video="1"><div class="pv ${isVideoUrl(v) ? 'isvid' : ''}" ${css(v)}>${isVideoUrl(v) ? vidTag(v) : ''}</div><input type="hidden" data-k="${k}" value="${esc(v)}"><div class="acts">${picker('field', false, true)}<button type="button" class="btn red sm" data-imgclear>Remove</button></div></div>${h}</div>`;
  if (type === 'img') return `<div class="f"><label>${esc(label)}</label><div class="imgf" data-img><div class="pv ${k === 'logo' ? 'logo-pv' : ''}" ${css(v || (k === 'logo' ? DEFAULT_LOGO : ''))}></div><input type="hidden" data-k="${k}" value="${esc(v)}"><div class="acts">${picker('field', false)}<button type="button" class="btn red sm" data-imgclear>Remove</button></div></div>${h}</div>`;
  if (type === 'plist') { const arr = Array.isArray(v) ? v : []; return `<div class="f"><label>${esc(label)}</label><div class="plist" data-k="${k}" data-plist><div class="prows">${arr.map(plRow).join('')}</div><button type="button" class="btn gold sm" data-padd>➕ Add product</button></div><small>${esc(hint || '')}</small></div>`; }
  if (type === 'imgs') { const arr = Array.isArray(v) ? v.filter(Boolean) : [], max = Number(hint) || 5;
    return `<div class="f"><label>${esc(label)} <small>(<b data-cnt>${arr.length}</b>${max >= 999 ? '' : '/' + max})</small></label><div class="imgs" data-imgs data-k="${k}" data-max="${max}"><div class="ithumbs">${arr.map(u => `<div class="it" data-u="${esc(u)}" ${css(u)}><button type="button" data-imgdel aria-label="Remove">✕</button></div>`).join('')}</div><div class="pickwrap" ${arr.length >= max ? 'hidden' : ''}>${picker('multi', true, true)}</div></div><small>HEIC, JPEG, PNG, PDF – or a short VIDEO (MP4 / MOV / WebM, max 20 seconds). ${max >= 999 ? 'Add unlimited photos' : 'You can add up to ' + max + ' photos'} – customers see them on the offer's detail page.</small></div>`; }
  if (type === 'color') { const val = /^#[0-9a-f]{6}$/i.test(String(v)) ? v : hint; return `<div class="f"><label>${esc(label)}</label><input type="color" data-k="${k}" value="${esc(val)}" style="height:46px;padding:4px"></div>`; }
  if (type === 'range') { const [mn, mx, st, un = ''] = hint; const val = v === '' || v == null ? mn : v; return `<div class="f"><label>${esc(label)}: <b data-rv>${esc(val)}${esc(un)}</b></label><input type="range" data-k="${k}" data-unit="${esc(un)}" min="${mn}" max="${mx}" step="${st}" value="${esc(val)}"></div>`; }
  if (type === 'area') return `<div class="f"><label>${esc(label)}</label><textarea data-k="${k}">${esc(v)}</textarea>${h}</div>`;
  if (type === 'lines') return `<div class="f"><label>${esc(label)}</label><textarea data-k="${k}" data-lines>${esc(Array.isArray(v) ? v.join('\n') : v)}</textarea>${h}</div>`;
  if (type === 'select') return `<div class="f"><label>${esc(label)}</label><select data-k="${k}">${hint.map(o => `<option value="${esc(o[0])}" ${o[0] === v ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></div>`;
  return `<div class="f"><label>${esc(label)}</label><input data-k="${k}" type="${type === 'num' ? 'number' : type === 'date' ? 'date' : 'text'}" ${type === 'num' ? 'step="any" min="0"' : ''} value="${esc(v ?? '')}">${h}</div>`;
}
const form = (fields, obj, ns) => fields.map(f => f[0] === '-' ? `<h3 style="grid-column:1/-1;margin:8px 0 4px;font-size:14px;color:var(--gold)">${esc(f[1])}</h3>` : fld(f, obj[f[0]] ?? (f[4] !== undefined ? f[4] : ''), ns)).join('');
function read(el, fields) {
  const o = {};
  for (const f of fields) { if (f[0] === '-') continue; const n = $(`[data-k="${f[0]}"]`, el); if (!n) continue;
    o[f[0]] = n.hasAttribute('data-plist') ? $$('.prow', n).map(r => ({ ta: $('[data-pn=ta]', r).value.trim(), en: $('[data-pn=en]', r).value.trim(), img: $('[data-k=__pi]', r).value, qty: Math.max(1, Math.round(Number($('[data-pn=qty]', r).value) || 1)), price: $('[data-pn=price]', r).value === '' ? '' : Number($('[data-pn=price]', r).value), note: $('[data-pn=note]', r).value.trim() })).filter(x => x.ta || x.en || x.img) : n.hasAttribute('data-imgs') ? $$('[data-u]', n).map(x => x.dataset.u) : n.type === 'checkbox' ? n.checked : n.type === 'range' ? Number(n.value) : (n.hasAttribute('data-lines') ? n.value.split('\n').map(x => x.trim()).filter(Boolean) : (f[2] === 'num' ? (n.value === '' ? null : Number(n.value)) : n.value.trim ? (f[2] === 'area' ? n.value : n.value) : n.value)); }
  return o;
}
const pair = (k, label, type = 'text') => [[k + 'Ta', label + ' – Tamil / தமிழ்', type], [k + 'En', label + ' – English', type]];
const pairs = (...a) => a.flatMap(x => pair(...x));
const wide = el => $$('.f', el).forEach(f => { if ($('textarea', f) || $('[data-img]', f) || $('[data-imgs]', f) || $('[data-plist]', f)) f.style.gridColumn = '1/-1'; });

/* ---------- list editor ---------- */
function listEditor(key, fields, items, titleFn, addLabel, top) {
  const add = `<button type="button" class="btn ${top ? 'gold' : 'out'} addbtn" data-add>+ ${esc(addLabel)}</button>`;
  return `<div data-list="${key}">${top ? add + '<p class="ps newest">The newest item is always shown first on the website. Use ⤒ ↑ ↓ to change the order.</p>' : ''}${items.map((it, i) => `<div class="item" data-i="${i}" data-id="${esc(it.id || '')}"><div class="ih"><span>${esc(titleFn(it, i))}</span>${key === 'offers' ? '<button type="button" class="btn out sm" data-prevoffer title="Open this offer on the website">👁 Preview</button>' : ''}${top ? '<button type="button" class="btn out ic" data-mv="-9999" title="Move to the top">⤒</button>' : ''}<button type="button" class="btn out ic" data-mv="-1">↑</button><button type="button" class="btn out ic" data-mv="1">↓</button><button type="button" class="btn red ic" data-del>✕</button></div><div class="grid2">${form(fields, it, key + i)}</div></div>`).join('')}${top ? '' : add}</div>`;
}
function bindList(el, key, fields, items, blank, redraw, top) {
  const box = $(`[data-list="${key}"]`, el); if (!box) return () => items;
  /* keeps hidden values (like the time an item was added) that have no box on the screen */
  const sync = () => $$(':scope > .item', box).map((n, k) => ({ ...(items[k] || {}), id: n.dataset.id, ...read(n, fields) }));
  $$('.grid2', box).forEach(wide);
  box.onclick = e => {
    const it = e.target.closest('.item');
    const pv = e.target.closest('[data-prevoffer]'); if (pv && it) { const id = it.dataset.id; if (!id || !(C().offers || []).some(o => o.id === id)) return toast('Press Save first, then Preview.', true); openCustomer('#offer-' + id); return; }
    const cur = sync();
    if (e.target.closest('[data-add]')) { const n = { id: '', ...blank, ...(top ? { addedAt: Date.now() } : {}) }; top ? cur.unshift(n) : cur.push(n); items.splice(0, items.length, ...cur); redraw(); const nb = $(`[data-list="${key}"]`, el); const first = nb && (top ? $(':scope > .item', nb) : $$(':scope > .item', nb).pop()); if (first) { first.classList.add('fresh'); first.scrollIntoView({ behavior: 'smooth', block: 'start' }); } return; }
    if (!it) return; const i = +it.dataset.i;
    if (e.target.closest('[data-del]')) { if (!confirm('Delete this item?')) return; cur.splice(i, 1); items.splice(0, items.length, ...cur); redraw(); }
    const mv = e.target.closest('[data-mv]'); if (mv) { const d = +mv.dataset.mv, ts = key === 'testimonials'; if (ts) cur.forEach((x, k) => { if (!x.addedAt) x.addedAt = 1e9 - k; }); if (d === -9999) { if (i === 0) return; if (ts) cur[i].addedAt = Date.now(); const [x] = cur.splice(i, 1); cur.unshift(x); } else { const j = i + d; if (j < 0 || j >= cur.length) return; if (ts) { const t = cur[i].addedAt; cur[i].addedAt = cur[j].addedAt; cur[j].addedAt = t; } [cur[i], cur[j]] = [cur[j], cur[i]]; } items.splice(0, items.length, ...cur); redraw(); }
  };
  return sync;
}
const withIds = (arr, p) => arr.map((x, i) => ({ ...x, id: x.id || uid(p) }));
async function saveContent(body) {
  const c = C();
  for (const k of ['shop', 'site', 'social']) if (body[k]) c[k] = { ...c[k], ...body[k] };
  for (const k of ['slides', 'offers', 'why', 'stats', 'strips', 'galleryCategories', 'gallery', 'testimonials']) if (body[k]) c[k] = withIds(body[k], k[0]);
  if (body.gallery) { const ids = new Set(c.galleryCategories.map(g => g.id)); c.gallery = c.gallery.filter(g => g.url).map(g => ({ ...g, category: ids.has(g.category) ? g.category : '' })); }
  if (body.galleryCategories) c.galleryCategories = c.galleryCategories.filter(g => g.name).map(g => ({ ...g, id: g.id.startsWith('g') && !g.id.match(/^g[a-z0-9]{6}$/) ? g.id : g.id }));
  if (await persist()) { toast('Saved – live on the website ✓'); return true; } return false;
}

/* ---------- layout ---------- */
const NAV_ALL = { dashboard: ['📊', 'Dashboard'], chrome: ['🧱', 'Header & Footer'], banner: ['🎞️', 'Offers Banner Studio'], home: ['🏠', 'Home Page Settings'], categories: ['🗂️', 'Categories'], products: ['📦', 'Products'], prices: ['💰', 'Price List'], rw: ['🏪', 'Retail & Wholesale Settings'], offers: ['🏷️', 'Offers & Festivals'], gallery: ['🖼️', 'Gallery Management'], reviews: ['⭐', 'Customer Reviews'], contact: ['📞', 'Contact Settings'], social: ['🔗', 'Social Media Settings'], store: ['⚙️', 'Store Settings'], display: ['📐', 'Display & Sizes'], typography: ['🔤', 'Typography Settings'], menu: ['🧭', 'Menu & Sections'], labels: ['✏️', 'Website Text & Labels'], stats: ['📈', 'Visitor Stats'], backup: ['🛡️', 'Backup & Security'] };
/* The admin menu follows the customer website from top to bottom: header, offers banner, hero, then every home-page section in the order chosen in Menu & Sections, then the footer and the site-wide settings. */
const SEC_TO_NAV = { categories: ['categories'], products: ['products', 'prices'], rw: ['rw'], offers: ['offers'], gallery: ['gallery'], testimonials: ['reviews'], contact: ['contact'] };
function buildNav() {
  const DEF = ['stats', 'strips', 'categories', 'products', 'rw', 'offers', 'why', 'gallery', 'about', 'testimonials', 'contact', 'cta'];
  let order = DEF; try { const sv = (typeof C === 'function' && C().site && Array.isArray(C().site.sections)) ? C().site.sections.map(x => x && x.id).filter(id => DEF.includes(id)) : []; order = [...new Set([...sv, ...DEF])]; } catch { /* default order */ }
  const keys = ['dashboard', 'chrome', 'banner', 'home'];
  for (const id of order) for (const k of (SEC_TO_NAV[id] || [])) if (!keys.includes(k)) keys.push(k);
  for (const k of ['social', 'store', 'display', 'typography', 'menu', 'labels', 'stats', 'backup']) keys.push(k);
  return keys.map(k => [k, NAV_ALL[k][0], NAV_ALL[k][1]]);
}
let NAV = buildNav();
const MQ = matchMedia('(max-width:860px)');
let sideOpen = false;
function setSide(open, focus = true) {
  sideOpen = open; const sh = $('#shell'); if (!sh) return;
  sh.classList.toggle('side-open', open); $('#side').setAttribute('aria-hidden', open ? 'false' : 'true'); $('#menuBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
  document.body.classList.toggle('noscroll', open && MQ.matches);
  if (focus) (open ? $('#sideClose') : $('#menuBtn')).focus();
  if (!MQ.matches) { try { localStorage.setItem('cx-side', open ? '1' : '0'); } catch { /* ignore */ } }
  aSync();
}
function layout() {
  if (!$('#shell')) {
    $('#app').innerHTML = `<div class="shell" id="shell"><div class="scrim" id="scrim"></div>
    <aside id="side" aria-label="Admin menu" aria-hidden="true"><div class="side-top"><div><img class="alogo side" src="${esc((C() && C().site && C().site.logo) || DEFAULT_LOGO)}" alt="Classix Home Needs"><div class="lg">Classix Home Needs</div><div class="sm">Admin Dashboard</div></div><button type="button" class="side-close" id="sideClose" aria-label="Close menu">✕ <span>Close</span></button></div>
    <button type="button" class="nv find-nv" id="findBtn" title="Open the website here, tap anything, and see every setting for it"><span>🎯</span>Find setting</button>
    <div class="nvs"><input type="search" id="navSearch" placeholder="Search any option… (whatsapp, price, phone)" autocomplete="off" aria-label="Search admin options"></div><div id="navRes" class="nv-res" hidden></div><nav aria-label="Admin sections">${(NAV = buildNav()).map(([k, i, l]) => `<button type="button" class="nv" data-tab="${k}"><span>${i}</span>${l}</button>`).join('')}</nav>
</aside>
    <div class="main"><div class="top"><button type="button" class="btn out ic menu-btn" id="menuBtn" aria-controls="side" aria-expanded="false" aria-label="Open menu">☰ <span>Menu</span></button><b>Admin</b>
      <div class="tools" role="group" aria-label="Refresh buttons"><button type="button" class="btn out sm" id="adminRefresh" title="Reload the data in this admin panel (you stay on this page)">↻ Refresh Admin Panel</button><button type="button" class="btn gold sm" id="customerRefresh" title="Open or reload the customer website in another tab">🌐 Refresh Customer Website</button></div></div>
    <div class="content" id="content"></div></div></div>`;
    $$('#side [data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; if (MQ.matches) setSide(false, false); layout(); render(); window.scrollTo(0, 0); });
    const NAV_KW = { dashboard: 'overview summary home today', products: 'product item stock add edit delete photo image', prices: 'price rate mrp cost list', categories: 'category categories group type', offers: 'offer festival discount sale deepavali pongal diwali coupon', banner: 'banner swipe slider animation effect smooth speed height size preview button countdown confetti lag', reviews: 'review rating feedback comment testimonial', home: 'home hero banner slider welcome stats counter', chrome: 'header footer logo name top bottom', display: 'display size font whatsapp button floating chat icon width', typography: 'typography font style text letter bold tamil', stats: 'visitors visits views traffic analytics online', menu: 'menu section order show hide arrange move', labels: 'text label words language tamil english translate title', gallery: 'gallery photo photos image picture shop', rw: 'retail wholesale bulk minimum quantity', contact: 'contact phone mobile call address map email timing hours opening closing location', store: 'store shop open close holiday settings', social: 'social facebook instagram youtube whatsapp group channel link telegram twitter on off', backup: 'backup restore zip download upload password security login admin sign' };;
    /* ---- deep search: every menu, section and setting field ---- */
    const EXTRA = [
      ['backup', 'Download full backup (ZIP)', 'Backup & Security', 'zip download everything photos settings'], ['backup', 'Restore full backup', 'Backup & Security', 'upload zip restore recover'],
      ['backup', 'Include admin login in backup', 'Backup & Security', 'password hash login tick'], ['backup', 'Change admin password', 'Backup & Security', 'password username security sign in'],
      ['backup', 'Cloud storage (Supabase) status', 'Backup & Security', 'supabase cloud sync database safe data loss'], ['backup', 'Keep-awake status', 'Backup & Security', 'sleep awake render ping uptime'],
      ['reviews', 'Approve / hide / delete a review', 'Customer Reviews', 'approve reject spam moderate rating star'], ['stats', 'Visitors online now, views today, total visitors', 'Visitor Stats', 'live traffic count graph'],
      ['dashboard', 'Quick overview of products, offers, visitors', 'Dashboard', 'summary kpi']
    ];
    let FIDX = null;
    const clean = t => String(t || '').replace(/\s+/g, ' ').trim();
    function buildIdx() {
      if (FIDX) return FIDX; FIDX = [];
      const SKIP = ['dashboard', 'stats', 'reviews', 'backup'];
      for (const b of $$('#side nav [data-tab]')) FIDX.push({ tab: b.dataset.tab, tabName: clean(b.textContent), label: clean(b.textContent), sec: '', hint: NAV_KW[b.dataset.tab] || '', menu: true });
      for (const [t, label, tabName, kw] of EXTRA) FIDX.push({ tab: t, tabName, label, sec: '', hint: kw });
      const keep = { tab, sub: { ...sub }, dirty }, dae = document.addEventListener, wae = window.addEventListener;
      const mount = document.createElement('div'); mount.id = 'idxMount'; mount.setAttribute('aria-hidden', 'true'); mount.style.cssText = 'position:fixed;left:-99999px;top:0;width:900px;visibility:hidden;pointer-events:none';
      document.body.insertBefore(mount, document.body.firstChild);   /* first in the page, so any id lookups inside a view resolve to this copy, not the live page */
      document.addEventListener = () => {}; window.addEventListener = () => {};
      try {
        for (const b of $$('#side nav [data-tab]')) {
          const k = b.dataset.tab; if (SKIP.includes(k) || !views[k]) continue;
          const box = document.createElement('div'); mount.appendChild(box);
          try { tab = k; sub = {}; views[k](box); } catch { continue; }
          const tn = clean(b.textContent); let sec = '';
          box.querySelectorAll('h3, .f').forEach(n => {
            if (n.tagName === 'H3') { sec = clean(n.textContent).slice(0, 60); return; }
            const lb = n.querySelector(':scope > label'); const label = clean(lb ? lb.textContent : ''); if (!label || label.length > 140) return;
            FIDX.push({ tab: k, tabName: tn, label, sec, hint: clean((n.querySelector(':scope > small') || {}).textContent).slice(0, 120) });
          });
          mount.removeChild(box);
        }
      } finally { document.addEventListener = dae; window.addEventListener = wae; mount.remove(); tab = keep.tab; sub = keep.sub; dirty = keep.dirty; }
      const seen = new Set(); FIDX = FIDX.filter(e => { const k = e.tab + '|' + e.label + '|' + e.menu; if (seen.has(k)) return false; seen.add(k); return true; });   /* list items repeat the same fields */
      return FIDX;
    }
    const esc2 = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    let navHits = [];
    const navFilter = () => {
      const raw = ($('#navSearch').value || '').trim().toLowerCase(), nav = $('#side nav'), res = $('#navRes');
      if (!raw) { nav.hidden = false; res.hidden = true; res.innerHTML = ''; navHits = []; return; }
      const q = raw.split(/\s+/).filter(Boolean);
      navHits = buildIdx().filter(e => { const hay = (e.tabName + ' ' + e.sec + ' ' + e.label + ' ' + e.hint).toLowerCase(); return q.every(w => hay.includes(w)); })
        .sort((x, y) => { const sc = e => { const l = e.label.toLowerCase(); return q.every(w => l.includes(w)) ? (e.menu ? 0 : 1) : (e.menu ? 2 : 3); }; return sc(x) - sc(y); }).slice(0, 40);
      nav.hidden = true; res.hidden = false;
      res.innerHTML = navHits.length ? navHits.map((e, i) => `<button type="button" class="sr" data-i="${i}"><b>${esc2(e.label)}</b><small>${esc2(e.menu ? 'Open this page' : e.tabName + (e.sec ? ' › ' + e.sec : ''))}</small></button>`).join('') : '<div class="nv-none">No option found</div>';
    };
    const openHit = e => {
      const btn = $(`#side nav [data-tab="${e.tab}"]`); if (!btn) return; btn.click();
      if (e.menu) return;
      setTimeout(() => {
        const lb = $$('#content .f > label').find(l => clean(l.textContent) === e.label); const f = lb && lb.parentElement; if (!f) return;
        f.scrollIntoView({ block: 'center', behavior: 'smooth' }); f.classList.add('hl'); const inp = $('input,select,textarea', f); if (inp && inp.type !== 'file') { try { inp.focus({ preventScroll: true }); } catch { /* ignore */ } }
        setTimeout(() => f.classList.remove('hl'), 3200);
      }, 120);
    };
    $('#navSearch').oninput = navFilter;
    $('#navRes').onclick = ev => { const b = ev.target.closest('.sr'); if (!b) return; openHit(navHits[+b.dataset.i]); $('#navSearch').value = ''; navFilter(); };
    $('#navSearch').onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); if (navHits[0]) { openHit(navHits[0]); $('#navSearch').value = ''; navFilter(); } } else if (ev.key === 'Escape') { $('#navSearch').value = ''; navFilter(); } };
    $('#menuBtn').onclick = () => setSide(!sideOpen); $('#sideClose').onclick = () => setSide(false); $('#scrim').onclick = () => setSide(false, false);
    $('#adminRefresh').onclick = refreshAdmin; $('#findBtn').onclick = () => { if (MQ.matches) setSide(false, false); openPick(); }; $('#customerRefresh').onclick = () => openCustomer();
    let stored = '1'; try { stored = localStorage.getItem('cx-side') || '1'; } catch { /* ignore */ }
    setSide(!MQ.matches && stored !== '0', false);
  }
  $$('#side [data-tab]').forEach(b => { b.classList.toggle('on', b.dataset.tab === tab); b.toggleAttribute('aria-current', b.dataset.tab === tab); });
}
MQ.addEventListener('change', () => { if ($('#shell')) { let st = '1'; try { st = localStorage.getItem('cx-side') || '1'; } catch { /* ignore */ } setSide(!MQ.matches && st !== '0', false); } });
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || !sideOpen || e.defaultPrevented) return; const t = e.target; if (t && t.matches && t.matches('input,textarea,select') ) return; setSide(false); });
/* ---------- v4.17 Find setting: tap anything on the customer website, the admin opens (and highlights) that exact setting ---------- */
const pkClean = t => String(t || '').replace(/\s+/g, ' ').trim();
const pkNorm = t => String(t || '').normalize('NFC').replace(/[\u00a0\u00ad\u200b-\u200d\u2060\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
const pkPath = u => { try { return decodeURIComponent(new URL(u, location.href).pathname); } catch { return String(u || '').split('?')[0]; } };
const PK_SEC = { top: 'chrome', foot: 'chrome', fest: 'banner', home: 'home', stats: 'home', strips: 'home', why: 'home', about: 'home', cta: 'home', categories: 'categories', products: 'products', rw: 'rw', offers: 'offers', gallery: 'gallery', testimonials: 'reviews', contact: 'contact' };
const PK_CTX = { offer: 'offers', product: 'products', enquiry: 'labels', review: 'labels' };
function pkCollect(root) {
  const out = [], secOf = el => {
    let n = el.closest('.f, .lrow, tr, .item') || el;
    while (n && !(n.classList && n.classList.contains('card'))) { let q = n; while ((q = q.previousElementSibling)) if (q.tagName === 'H3') return pkClean(q.textContent).slice(0, 60); n = n.parentElement; }
    const cd = el.closest('.card'), h = cd && cd.querySelector('h3'); return h ? pkClean(h.textContent).slice(0, 60) : '';
  };
  const itemOf = el => { const it = el.closest('.item'); if (!it) return ''; const f = it.querySelector('input:not([type]),input[type=text],textarea'); return f ? pkClean(f.value).slice(0, 40) : ''; };
  root.querySelectorAll('input, textarea').forEach(inp => {
    const t = (inp.type || 'text').toLowerCase(), f = inp.closest('.f'), lb = f && f.querySelector(':scope > label');
    const box = inp.closest('.lrow, tr[data-pid], .f') || inp.parentElement; if (!box) return;
    if (t === 'hidden') { const v = inp.value; if (/^(\/uploads\/|\/assets\/|https?:)/.test(v)) out.push({ box, vals: [], imgs: [v], label: pkClean(lb ? lb.textContent : 'Photo'), sec: secOf(inp), item: itemOf(inp) }); return; }
    if (inp.id === 'navSearch') return;
    if (['checkbox', 'range', 'color', 'number'].includes(t)) {
      if (!f || inp.closest('tr[data-pid]')) return;
      let lab = pkClean(lb ? lb.textContent : ''); if (f.querySelector('[data-rv]')) lab = lab.replace(/:\s*-?[\d.]+\s*[a-z%]*$/i, ''); if (!lab) return;
      out.push({ box, vals: [], imgs: [], label: lab, sec: secOf(inp), item: itemOf(inp), ctl: true, cur: t === 'checkbox' ? (inp.checked ? 'ON' : 'OFF') : (inp.value + (inp.dataset.unit || '')) }); return;
    }
    if (['radio', 'file', 'password', 'search', 'date', 'button', 'submit'].includes(t)) return;
    let vals = inp.tagName === 'TEXTAREA' && inp.hasAttribute('data-lines') ? inp.value.split('\n') : [inp.value], ph = false;
    if (!vals.some(v => pkClean(v)) && inp.placeholder) { vals = [inp.placeholder]; ph = true; }
    vals = vals.map(pkClean).filter(Boolean); if (!vals.length) return;
    let label = pkClean(lb ? lb.textContent : (inp.placeholder || ''));
    const row = inp.closest('.lrow'); if (row) { const b = row.querySelector(':scope > b'); label = (b ? pkClean(b.textContent) + ' – ' : '') + label; }
    out.push({ box, vals, imgs: [], label: label || 'Text', sec: secOf(inp), item: itemOf(inp), ph });
  });
  root.querySelectorAll('select').forEach(sl => { const f = sl.closest('.f'), lb = f && f.querySelector(':scope > label'); if (!f || !lb || sl.closest('tr[data-pid]')) return; const o = sl.options[sl.selectedIndex]; out.push({ box: f, vals: [], imgs: [], label: pkClean(lb.textContent), sec: secOf(sl), item: itemOf(sl), ctl: true, cur: o ? pkClean(o.textContent).slice(0, 30) : '' }); });
  root.querySelectorAll('[data-imgs]').forEach(w => { const urls = [...w.querySelectorAll('[data-u]')].map(x => x.dataset.u).filter(Boolean); if (!urls.length) return; const f = w.closest('.f'), lb = f && f.querySelector(':scope > label'); out.push({ box: f || w, vals: [], imgs: urls, label: pkClean(lb ? lb.textContent : 'Photos').replace(/\(.*$/, '').trim(), sec: secOf(w), item: itemOf(w) }); });
  root.querySelectorAll('.pv').forEach(p => { if (p.closest('[data-img]')) return; const m = /url\(["']?([^"')]+)/.exec(p.getAttribute('style') || ''); if (m) out.push({ box: p.closest('.item') || p, vals: [], imgs: [m[1]], label: 'Photo', sec: secOf(p), item: itemOf(p) }); });
  return out;
}
function pkScore(en, info) {
  let best = 0;
  for (const t0 of info.texts) {
    const t = pkNorm(t0); if (t.length < 2) continue;
    for (const v0 of en.vals) {
      const v = pkNorm(v0); if (!v) continue; let s = 0; const mn = Math.min(v.length, t.length), mx = Math.max(v.length, t.length);
      if (v === t) s = 100; else if (mn >= 3 && (v.includes(t) || t.includes(v))) { s = 40 + 40 * mn / mx; if (s < 60 && mn < 10) s = 0; }
      if (s > best) best = s;
    }
  }
  if (info.useImg) for (const u of info.imgs) { const p = pkPath(u); if (p && en.imgs.some(w => pkPath(w) === p)) best = Math.max(best, 95); }
  return en.ph ? best * 0.96 : best;
}
let PK_IDX = null;
function pkBuildIdx() {
  if (PK_IDX && PK_IDX.c === C() && PK_IDX.v === (C() && C().v)) return PK_IDX.list;
  const list = [], keep = { tab, sub: { ...sub }, dirty }, dae = document.addEventListener, wae = window.addEventListener;
  const mount = document.createElement('div'); mount.setAttribute('aria-hidden', 'true'); mount.style.cssText = 'position:fixed;left:-99999px;top:0;width:900px;visibility:hidden;pointer-events:none';
  document.body.insertBefore(mount, document.body.firstChild);
  document.addEventListener = () => {}; window.addEventListener = () => {};
  const draw = (k, s) => { const box = document.createElement('div'); mount.appendChild(box); tab = k; sub = s ? { [k]: s } : {}; try { views[k](box); return box; } catch { box.remove(); return null; } };
  try {
    for (const b of $$('#side nav [data-tab]')) {
      const k = b.dataset.tab; if (['dashboard', 'stats', 'reviews', 'backup'].includes(k) || !views[k]) continue;
      const tn = pkClean(b.textContent), first = draw(k, ''); if (!first) continue;
      const subs = [...first.querySelectorAll('.tabs [data-s]')].map(x => x.dataset.s), on = first.querySelector('.tabs [data-s].on'), cur = on ? on.dataset.s : '';
      const add = (bx, s) => pkCollect(bx).forEach(en => { delete en.box; list.push({ ...en, tab: k, sub: s, tabName: tn }); });
      add(first, cur); first.remove();
      for (const s of subs) { if (s === cur) continue; const bx = draw(k, s); if (bx) { add(bx, s); bx.remove(); } }
    }
    /* every product has its own edit form – index each one so tapping a product on the website finds its fields */
    for (const pr of ((C() && C().products) || []).slice(0, 200)) {
      tab = 'products'; sub = { editP: pr.id }; const bx = document.createElement('div'); mount.appendChild(bx);
      try { views.products(bx); pkCollect(bx).forEach(en => { delete en.box; list.push({ ...en, tab: 'products', sub: '', edit: pr.id, item: pr.name || '', tabName: '📦Products' }); }); } catch { /* skip this product */ }
      bx.remove();
    }
  } finally { document.addEventListener = dae; window.addEventListener = wae; mount.remove(); tab = keep.tab; sub = keep.sub; dirty = keep.dirty; }
  PK_IDX = { c: C(), v: C() && C().v, list }; return list;
}
const PK_NAME = { top: 'Header', foot: 'Footer', fest: 'Offers banner', home: 'Hero (top of the home page)', stats: 'Numbers strip', strips: 'Highlight strip', categories: 'Categories', products: 'Products', rw: 'Retail & Wholesale', offers: 'Offers', gallery: 'Gallery', testimonials: 'Reviews', contact: 'Contact', why: 'Why choose us', about: 'About', cta: 'Bulk-buy banner' };
const PK_KW = { top: 'header menu logo', foot: 'footer', fest: 'banner', home: 'hero', stats: 'number counter', strips: 'strip', categories: 'categor', products: 'product', rw: 'retail wholesale', offers: 'offer', gallery: 'gallery', testimonials: 'review', contact: 'contact', why: 'why', about: 'about', cta: 'banner bulk' };
const PK_KIND = { button: 'Button', heading: 'Heading', text: 'Text', photo: 'Photo' };
function pkAnalyze(info) {
  const idx = pkBuildIdx(); info.useImg = false;   /* the words you tapped come first; photos only when no words match */
  const home = PK_CTX[info.ctx] || PK_SEC[info.sec], bonus = en => (en.tab === home ? 4 : 0);   /* the page that owns the part you tapped comes first */
  const rank = () => idx.map(en => { const s = pkScore(en, info); return { en, s: s > 0 ? s + bonus(en) : 0 }; }).filter(h => h.s > 0).sort((a, b) => b.s - a.s);
  let hits = rank();
  if (!hits.length) { info.useImg = true; hits = rank(); }
  if (!hits.length) return null;
  const prim = hits.filter(h => h.s >= hits[0].s - 5).slice(0, 8).map(h => h.en), p = prim[0];
  const same = prim.filter(e => e.tab === p.tab && (e.sub || '') === (p.sub || ''));
  const secs = new Set(same.map(e => e.sec));
  const near = idx.filter(e => e.tab === p.tab && (e.sub || '') === (p.sub || '') && secs.has(e.sec) && (!p.item || e.item === p.item) && !prim.includes(e)).slice(0, 14);
  const kw = (PK_KW[info.sec] || '').split(' ').filter(Boolean), kk = { button: ['button', 'btn'], heading: ['title', 'heading', 'font', 'size'], text: ['font', 'size', 'text'], photo: ['photo', 'image', 'picture', 'height', 'size', 'ratio'] }[info.kind] || ['size', 'font'];
  const style = idx.filter(e => ['display', 'typography'].includes(e.tab) && !prim.includes(e)).map(e => { const l = e.label.toLowerCase(); let n = 0; kk.forEach(w => { if (l.includes(w)) n += 2; }); kw.forEach(w => { if (l.includes(w)) n += 3; }); return { e, n }; }).filter(x => x.n >= 2).sort((a, b) => b.n - a.n).slice(0, 10).map(x => x.e);
  return { prim, near, style };
}
function pkGo(en) {
  const btn = $(`#side nav [data-tab="${en.tab}"]`); if (!btn) return;
  if (en.sub) sub[en.tab] = en.sub; else delete sub[en.tab];
  if (en.edit) sub.editP = en.edit; else if (en.tab === 'products') delete sub.editP;
  btn.click();
  setTimeout(() => {
    const c = $('#content'); if (!c) return;
    const all = pkCollect(c), same = (a, b) => a.label === b.label && a.sec === b.sec;
    const hit = all.find(x => same(x, en) && x.item === en.item && (en.vals[0] || '') === (x.vals[0] || '')) || all.find(x => same(x, en) && x.item === en.item) || all.find(x => same(x, en)) || all.find(x => x.label === en.label);
    if (!hit) { toast('Page opened – use the search bar on the left for the exact setting'); return; }
    let n = hit.box; while ((n = n.parentElement)) if (n.tagName === 'DETAILS') n.open = true;
    hit.box.classList.add('pkhl'); hit.box.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const i = hit.box.querySelector('input:not([type=file]):not([type=hidden]),textarea'); if (i) { try { i.focus({ preventScroll: true }); } catch { /* ignore */ } }
    toast('👉 Change it here, then press Save');
    setTimeout(() => hit.box.classList.remove('pkhl'), 7000);
  }, 160);
}
function pkClosePick() { const o = $('#pickOv'); if (o) o.remove(); }
function openPick() {
  pkClosePick();
  const ov = document.createElement('div'); ov.id = 'pickOv'; ov.className = 'pick-ov';
  ov.innerHTML = '<div class="pick-top"><span>🎯 Tap what you want to change</span><button type="button" class="btn out sm" data-pkx>✕ Close</button></div><iframe title="Customer website" src="/?pick=1&_r=' + Date.now() + '"></iframe>';
  document.body.appendChild(ov);
  ov.querySelector('[data-pkx]').onclick = pkClosePick;
}
function pkSheet(info, r) {
  const old = $('#pickRes'); if (old) old.remove();
  const all = []; const row = (e, tag) => { all.push(e); const v = e.ctl ? e.cur : (e.vals[0] || (e.imgs[0] ? '🖼 photo' : '')); return `<div class="pk-row" role="button" tabindex="0" data-i="${all.length - 1}"><b>${esc(e.item ? e.item + ' › ' : '')}${esc(e.label)}</b><small>${esc(e.tabName)}${e.sec ? ' › ' + esc(e.sec) : ''}</small>${v ? `<em>${esc(String(v).slice(0, 60))}</em>` : ''}</div>`; };
  const grp = (t, list) => list.length ? `<h4>${t}</h4>${list.map(e => row(e)).join('')}` : '';
  const shown = info.texts.filter(Boolean)[0] || '';
  const o = document.createElement('div'); o.id = 'pickRes'; o.className = 'pick-res';
  o.innerHTML = `<div class="pick-box"><div class="pk-head"><b>🎯 ${esc(PK_KIND[info.kind] || 'Item')} you tapped</b>${shown ? `<span>“${esc(shown.slice(0, 70))}”</span>` : ''}<small>📍 On the website: ${esc(PK_NAME[info.sec] || 'this page')}</small></div>${grp('✏️ Change the words / photo here', r.prim)}${grp('📋 Other settings of the same part (link, colour, show / hide…)', r.near)}${grp('📐 Size, font &amp; style', r.style)}<button type="button" class="btn red sm" data-x>Close</button></div>`;
  document.body.appendChild(o);
  o.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-i]')) { e.preventDefault(); e.target.click(); } };
  o.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { o.remove(); pkGo(all[+b.dataset.i]); } else if (e.target.closest('[data-x]') || e.target === o) o.remove(); };
}
function pkHandle(raw) {
  const str = a => (Array.isArray(a) ? a : []).filter(x => typeof x === 'string').map(x => x.slice(0, 400)).slice(0, 8);
  const info = { texts: str(raw.texts), imgs: str(raw.imgs), sec: String(raw.sec || '').slice(0, 40), ctx: String(raw.ctx || '').slice(0, 20), kind: ['button', 'heading', 'text', 'photo'].includes(raw.kind) ? raw.kind : 'text' };
  let r = null; try { r = pkAnalyze(info); } catch (ex) { console.error(ex); }
  if (r) return pkSheet(info, r);
  const k = PK_CTX[info.ctx] || PK_SEC[info.sec];
  if (k && $(`#side nav [data-tab="${k}"]`)) { $(`#side nav [data-tab="${k}"]`).click(); toast('No exact setting found – opened the closest page. Use the search bar for the rest.'); }
  else toast('No setting found for that – try the search bar on the left', true);
}
window.addEventListener('message', ev => {
  if (ev.origin !== location.origin || !ev.data || !ev.data.cxpick || !authed) return;
  const fr = $('#pickOv iframe'); if (!fr || ev.source !== fr.contentWindow) return;
  pkClosePick(); pkHandle(ev.data.cxpick);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#pickOv')) pkClosePick(); });
/* Button A: reload this admin panel's data, same section, no page reload */
async function refreshAdmin() {
  const b = $('#adminRefresh'); if (!b || b.disabled) return;
  if (dirty && !confirm('You have changes that are not saved yet. Refresh anyway? Unsaved changes will be lost.')) return;
  b.disabled = true; const y = window.scrollY;
  try {
    const st = await api('/session');
    if (!st.authed) { authed = false; return showLogin('Your session ended. Please sign in again.'); }
    C0 = await api('/content'); dirty = false; layout(); render(); window.scrollTo(0, y); toast('Admin panel refreshed ✓');
  } catch (ex) { if (ex.status !== 401) toast(ex.message, true); }
  finally { const bb = $('#adminRefresh'); if (bb) bb.disabled = false; }
}
/* Button B: open the customer website in its own tab, or reload that tab if it is already open */
function openCustomer(hash) {
  const url = SITE + (SITE.includes('?') ? '&' : '?') + '_r=' + Date.now() + (typeof hash === 'string' && hash[0] === '#' ? hash : '');
  try { if (custWin && !custWin.closed) { custWin.location.replace(url); custWin.focus(); return; } } catch { /* different origin: open normally */ }
  const w = window.open(url, 'cx_customer_site');
  if (!w) return toast('Your browser blocked the new tab. Please allow pop-ups for this page and try again.', true);
  try { w.opener = null; } catch { /* ignore */ } custWin = w;
}
const head = (t, s) => `<h2 class="pt">${t}</h2><p class="ps">${s || ''}</p>`;
const tabsBar = (id, list, cur) => `<div class="tabs" id="${id}">${list.map(([k, l]) => `<button data-s="${k}" class="${k === cur ? 'on' : ''}">${l}</button>`).join('')}</div>`;
const saveBar = (label = 'Save changes') => `<div class="savebar"><button class="btn gold" id="saveBtn">💾 ${label}</button><button type="button" class="btn out" data-viewsite>View website</button></div>`;
async function updateBadge() { try { const d = await api('/reviews', { poll: true }); const b = $('#side [data-tab=reviews]'); if (!b) return; let x = $('.badge', b); if (d.pending) { if (!x) { x = document.createElement('em'); x.className = 'badge'; b.appendChild(x); } x.textContent = d.pending; } else if (x) x.remove(); } catch { /* ignore */ } }
let lastNav = null, navPop = false, aSkip = 0, aLayer = 0, aExit = false;
const navKey = () => tab + '|' + (sub && sub[tab] || '') + '|' + (sub && sub.editP !== undefined ? 'e' + sub.editP : '');
/* leave the product editor = ONE step back (same as the phone Back button), so the history never piles up */
function leaveEditor() { try { const hs = history.state; if (hs && hs.cxa === 'products' && hs.sub && hs.sub.editP !== undefined && history.length > 1 && tab === 'products') { history.back(); return; } } catch { /* ignore */ } delete sub.editP; render(); }
function pageFx(kind) { const c = $('#content'); if (!c) return; c.classList.remove('pg-fwd', 'pg-back'); void c.offsetWidth; c.classList.add(kind); }
function render() {
  updateBadge(); dirty = false; const c = $('#content');
  const k = navKey();
  if (authed && lastNav !== null && lastNav !== k && !navPop) { try { history.pushState({ cxa: tab, sub: { ...sub } }, '', location.href); } catch { /* ignore */ } pageFx('pg-fwd'); }
  lastNav = k;
  (views[tab] || views.dashboard)(c);
}
function aSync() {
  const n = sideOpen && MQ.matches ? 1 : 0;
  while (aLayer < n) { try { history.pushState({ cxl: 1 }, '', location.href); } catch { break; } aLayer++; }
  if (aLayer > n) { const d = aLayer - n; aLayer = n; aSkip++; try { history.go(-d); } catch { aSkip--; } }
}
function aExitBox(show) {
  let ov = $('#aExit');
  if (!ov) { ov = document.createElement('div'); ov.id = 'aExit'; ov.className = 'a-exit'; ov.innerHTML = '<div class="a-exit-bg" data-aex="stay"></div><div class="a-exit-box"><img src="' + esc((C() && C().site && C().site.logo) || DEFAULT_LOGO) + '" alt=""><b style="display:block;margin-top:6px;color:var(--brown)">Classix Home Needs</b><h3>Leave the admin panel?</h3><p>Your unsaved changes (if any) will be lost.</p><div class="row"><button type="button" class="btn gold" data-aex="stay">Stay here</button><button type="button" class="btn out" data-aex="go">Exit</button></div></div>'; document.body.appendChild(ov); void ov.offsetWidth; }
  aExit = !!show; ov.classList.toggle('open', !!show);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-aex]'); if (!b) return; if (b.dataset.aex === 'stay') aExitBox(false); else { aExit = false; aSkip = 0; try { history.go(-2); } catch { /* ignore */ } setTimeout(() => aExitBox(false), 700); } });
function aGuard() {
  try { const hs = history.state; if (!(hs && (hs.cxa || hs.cxag))) { history.replaceState({ cxag: 1 }, '', location.href); history.pushState({ cxa: tab, sub: {} }, '', location.href); } else history.replaceState({ cxa: tab, sub: {} }, '', location.href); } catch { /* ignore */ }
  lastNav = navKey();
}
addEventListener('popstate', e => {
  if (!authed) return;
  if (aSkip > 0) { aSkip--; return; }
  const st = e.state || {};
  if (st.cxag) { if (aExit) { aExit = false; try { history.back(); } catch { /* ignore */ } return; } try { history.pushState({ cxa: tab, sub: { ...sub } }, '', location.href); } catch { /* ignore */ } if (sideOpen) setSide(false, false); aLayer = 0; aExitBox(true); return; }
  if (aExit) aExitBox(false);
  if (aLayer > 0) { aLayer--; if (sideOpen) { sideOpen = false; setSide(false, false); } return; }
  if (st.cxa) { tab = st.cxa; sub = st.sub || {}; navPop = true; try { layout(); render(); window.scrollTo(0, 0); pageFx('pg-back'); } finally { navPop = false; } }
});
document.addEventListener('input', e => { if (e.target.closest && e.target.closest('#content')) dirty = true; });

const OFFER_F = [
  ['-', '① Basic details'],
  ['active', 'Show this offer on the website', 'bool'],
  ['topBar', 'Also show this offer in the swipe banner at the very top of the website', 'bool', null, true],
  ['theme', 'Design / colour theme', 'select', [['special', '✨ Special (gold)'], ['diwali', '🪔 Diwali / தீபாவளி'], ['pongal', '🌾 Pongal / பொங்கல்'], ['puthandu', '🌼 Tamil New Year'], ['christmas', '🎄 Christmas'], ['eid', '🌙 Ramzan / Eid'], ['newyear', '🎆 New Year'], ['sale', '🏷️ Sale (red)'], ['wholesale', '📦 Wholesale (blue)'], ['new', '🆕 New arrivals (green)'], ['gift', '🎁 Gifts (pink)']]],
  ['badge', 'Badge text (e.g. NEW, LIMITED)'],
  ['titleTa', 'Title – Tamil / தமிழ்'], ['titleEn', 'Title – English'],
  ['tagTa', 'Short line under the title – Tamil / தமிழ்', 'area'], ['tagEn', 'Short line under the title – English', 'area'],
  ['-', '② Price'],
  ['price', 'Special price ₹', 'num', 'Example: 5000 – shown big on the offer'],
  ['oldPrice', 'Regular price ₹ (optional – shown struck out, discount % is calculated automatically)', 'num', 'Example: 6500'],
  ['-', '③ Items in this offer'],
  ['items', 'Items – add, edit or delete (photo, name Tamil / English, quantity, price, note)', 'plist', 'The total count is calculated automatically from the quantities.'],
  ['-', '④ Dates and countdown'],
  ['startDate', 'Starts on (optional)', 'date', 'Empty = starts immediately'], ['endDate', 'Ends on (optional)', 'date', 'The offer hides itself automatically after this day'],
  ['timer', 'Show the live countdown timer (needs an end date)', 'bool'],
  ['-', '⑤ Pictures'],
  ['image', 'Main banner picture (optional)', 'img'],
  ['photos', 'More photos – add as many as you like', 'imgs', 9999],
  ['-', '⑥ Details, conditions and buttons'],
  ['detailsTa', 'Full offer details – Tamil', 'area'], ['detailsEn', 'Full offer details – English', 'area'],
  ['termsTa', 'Terms & conditions – Tamil (one line each)', 'lines'], ['termsEn', 'Terms & conditions – English (one line each)', 'lines'],
  ['wa', 'Show the WhatsApp enquiry button', 'bool'],
  ['ctaTa', 'Extra button text – Tamil'], ['ctaEn', 'Extra button text – English'],
  ['link', 'Extra button link (optional)', 'text', '#products  #rw  #contact  #gallery  or https://…'],
  ['-', '⑦ Top swipe banner – make it attractive (every part can be edited, and switched on / off)'],
  ['bnBadgeOn', 'Show the badge (the small glowing tag – text is "Badge text" in ① above)', 'bool', null, true],
  ['bnTitleOn', 'Show the title', 'bool', null, true],
  ['bnTitleTa', 'Banner title – Tamil (empty = same as the offer title)'], ['bnTitleEn', 'Banner title – English (empty = same as the offer title)'],
  ['bnTagOn', 'Show the short line under the title', 'bool', null, true],
  ['bnTagTa', 'Banner short line – Tamil (empty = same as ①)', 'area'], ['bnTagEn', 'Banner short line – English (empty = same as ①)', 'area'],
  ['bnPriceOn', 'Show the special price (and the struck-out regular price)', 'bool', null, true],
  ['bnPctOn', 'Show the "% OFF" sticker', 'bool', null, true],
  ['bnTimerOn', 'Show the live countdown (days and hh:mm:ss)', 'bool', null, true],
  ['bnImgOn', 'Show the offer picture (round, glowing) – uses the main picture from ⑤', 'bool', null, true],
  ['bnEmojiOn', 'Show the big emoji when there is no picture', 'bool', null, true],
  ['bnEmoji', 'Banner emoji (empty = the theme emoji). Example: 🎁 🔥 🛍️'],
  ['bnFx', 'Moving effect behind the text', 'select', [['confetti', '🎈 Floating emojis (confetti)'], ['party', '🎉 Party mix (emoji + sparkles)'], ['sparkle', '✨ Twinkling stars'], ['none', 'No effect']], 'confetti'],
  ['bnCustom', 'Use my own banner colours (instead of the theme colours)', 'bool'],
  ['bnC1', 'Banner colour 1 (edges)', 'color', '#7c2d12'], ['bnC2', 'Banner colour 2 (middle glow)', 'color', '#f59e0b'],
  ['bnBtnOn', 'Show the button on this banner', 'bool', null, true],
  ['bnBtnTa', 'Button text – Tamil (empty = the default text in Offers Banner Studio)'], ['bnBtnEn', 'Button text – English (empty = the default text)'],
  ['bnBtnIcon', 'Arrow / icon after the button text (empty = ›, type none to hide). Example: → 🔥 👉'],
  ['bnBtnStyle', 'Button colour', 'select', [['white', 'White'], ['gold', 'Gold'], ['green', 'Green'], ['red', 'Red'], ['dark', 'Dark brown']], 'white'],
  ['bnBtnGo', 'When the customer taps the button', 'select', [['offer', 'Open this offer page'], ['wa', 'Open WhatsApp enquiry for this offer']], 'offer']];
const WHY_F = [['icon', 'Icon (emoji)'], ['titleTa', 'Title – Tamil / தமிழ்'], ['titleEn', 'Title – English'], ['textTa', 'Text – Tamil'], ['textEn', 'Text – English']];
const STAT_F = [['value', 'Number (e.g. 7+, 1000+)'], ['ta', 'Label – Tamil / தமிழ்'], ['en', 'Label – English']];
const STRIP_F = [['ta', 'Text – Tamil / தமிழ்'], ['en', 'Text – English']];
const SLIDE_F = [['image', 'Slide photo OR video (Open Gallery / Upload File accept both)', 'media', 'Video: MP4 / WebM / MOV, up to 2 minutes (any file size). Hero slides work best with 10–20 seconds, 720p (it loops behind the hero text).'], ['tagTa', 'Tag – Tamil'], ['tagEn', 'Tag – English'], ['titleTa', 'Caption title – Tamil'], ['titleEn', 'Caption title – English'], ['textTa', 'Caption text – Tamil'], ['textEn', 'Caption text – English']];
const TESTI_F = [['name', 'Customer name'], ['role', 'Role / place (e.g. Natham)'], ['textTa', 'Words – Tamil / தமிழ்', 'area'], ['textEn', 'Words – English', 'area']];

/* ---------- visitor statistics widgets ---------- */
const nf = n => Number(n || 0).toLocaleString('en-IN');
const pv = n => nf(n) + (Number(n) === 1 ? ' page view' : ' page views');
function visitorCards(s, withMonth) {
  const k = (l, v, sub, cls = '') => `<div class="kpi ${cls}" style="cursor:default"><b>${nf(v)}</b><span>${l}</span>${sub ? `<small class="ksub">${sub}</small>` : ''}</div>`;
  return k('🟢 Online right now', s.live, 'visitors on the website', 'live') + k('Total visitors', s.total.visitors, pv(s.total.views)) + k('Today', s.today.visitors, pv(s.today.views)) + k('Last 7 days', s.d7.visitors, pv(s.d7.views)) + k('Last 30 days', s.d30.visitors, pv(s.d30.views)) + (withMonth ? k('This month', s.month.visitors, pv(s.month.views)) : '') + k('Page views (all time)', s.total.views, 'Today: ' + nf(s.today.views));
}
const emptyStats = () => '<div class="empty" style="grid-column:1/-1">📭 <b>No visits recorded yet.</b><br>Numbers appear here as soon as customers open your website. Everything shown on this page comes from real visits.</div>';
const barsHtml = days => { const mx = Math.max(1, ...days.map(d => d.visitors)); return `<div class="bars">${days.map(d => `<div class="bar" title="${esc(d.date)}: ${d.visitors} visitors, ${d.views} views"><i style="height:${Math.max(3, Math.round(d.visitors / mx * 100))}%"></i><b>${d.visitors}</b><span>${esc(d.date.slice(8))}/${esc(d.date.slice(5, 7))}</span></div>`).join('')}</div>`; };

/* ---------- storage size helpers ---------- */
const fmtSize = b => { b = Number(b) || 0; return b >= 1073741824 ? (b / 1073741824).toFixed(2) + ' GB' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(0, Math.round(b / 1024)) + ' KB'; };
const LVL = { ok: ['#2e7d32', '✅ Plenty of space'], warn: ['#b26a00', '⚠️ Storage is getting full'], high: ['#d84315', '⚠️ Storage almost full – act soon'], critical: ['#b3261e', '🚨 Storage is FULL soon – new photos may fail'] };
const storageWarn = j => { if (!j || !j.enabled || j.level === 'ok' || !j.level) return ''; const l = LVL[j.level]; return `<div class="storewarn" style="background:${l[0]};color:#fff;padding:12px 14px;border-radius:12px;margin-bottom:14px;font-weight:600;line-height:1.5">${l[1]}: <b>${fmtSize(j.usedBytes)}</b> used of <b>${fmtSize(j.limitBytes)}</b> (${j.usedPercent}%) – only <b>${fmtSize(j.freeBytes)}</b> free. Delete unused photos (Backup &amp; Security → Free up space) or upgrade the Supabase plan.</div>`; };
function storageBlock(j) {
  const l = LVL[j.level] || LVL.ok, pct = j.usedPercent || 0, p = j.parts || {};
  return `<div style="margin:12px 0"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;font-weight:700"><span>💾 Storage used: ${fmtSize(j.usedBytes)} of ${fmtSize(j.limitBytes)}</span><span style="color:${l[0]}">${pct}%</span></div><div style="height:14px;background:#eadfce;border-radius:99px;overflow:hidden;margin:6px 0"><i style="display:block;height:100%;width:${Math.max(1, pct)}%;background:${l[0]};border-radius:99px"></i></div><p class="ps"><b style="color:${l[0]}">${l[1]}</b> · Free: <b>${fmtSize(j.freeBytes)}</b><br>Photos &amp; PDFs: <b>${fmtSize(p.uploads)}</b> · Automatic backups: <b>${fmtSize(p.backups)}</b> · Settings, reviews &amp; stats: <b>${fmtSize(p.data)}</b><br>Plan limit used for the calculation: ${fmtSize(j.limitBytes)} (Supabase free = 1 GB; on a paid plan set <code>SUPABASE_LIMIT_MB</code> in Render). Warnings appear at 70%, 85% and 95%.</p></div>`;
}

/* ---------- server memory (RAM) card ---------- */
const MLVL = { ok: ['#2e7d32', '✅ Memory is fine'], warn: ['#b26a00', '⚠️ Memory is getting high'], high: ['#d84315', '⚠️ Memory is almost full – act soon'], critical: ['#b3261e', '🚨 Memory is FULL soon – the website may restart or slow down'] };
const memAdvice = 'What to do: in your host (Render) open the service and press <b>Manual Deploy → Restart</b> (this clears memory in about a minute), or move to a bigger plan if it keeps coming back.';
const memWarn = j => { if (!j || !j.level || j.level === 'ok') return ''; const l = MLVL[j.level]; return `<div class="storewarn" style="background:${l[0]};color:#fff;padding:12px 14px;border-radius:12px;margin-bottom:14px;font-weight:600;line-height:1.5">${l[1]}: <b>${fmtSize(j.usedBytes)}</b> used of <b>${fmtSize(j.limitBytes)}</b> (${j.usedPercent}%) – only <b>${fmtSize(j.freeBytes)}</b> left. ${memAdvice}</div>`; };
function memBlock(j) {
  const l = MLVL[j.level] || MLVL.ok, pct = j.usedPercent || 0, h = Math.floor((j.uptime || 0) / 3600), m = Math.floor(((j.uptime || 0) % 3600) / 60);
  return `<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;font-weight:700"><span>🧠 Memory used: ${fmtSize(j.usedBytes)} of ${fmtSize(j.limitBytes)}</span><span style="color:${l[0]}">${pct}%</span></div><div style="height:14px;background:#eadfce;border-radius:99px;overflow:hidden;margin:6px 0"><i style="display:block;height:100%;width:${Math.max(1, pct)}%;background:${l[0]};border-radius:99px;transition:width .4s"></i></div><p class="ps"><b style="color:${l[0]}">${l[1]}</b> · Balance left: <b>${fmtSize(j.freeBytes)}</b><br>Server CPU now: <b>${j.cpuPercent}%</b> · Running for: <b>${h} h ${m} min</b> · Visits served since start: <b>${j.requests}</b> · Server errors: <b>${j.serverErrors}</b></p>${j.level !== 'ok' ? `<p class="ps">${memAdvice}</p>` : ''}${j.limitSource === 'setting' ? '' : '<p class="ps" style="opacity:.7">Limit is read from your host automatically (free Render = 512 MB). If it looks wrong, set <code>MEMORY_LIMIT_MB</code> in the host settings.</p>'}`;
}
async function memCard(c) {
  const box = $('#memBox', c); if (!box) return;
  const draw = j => { box.innerHTML = memBlock(j); };
  try { draw(await api('/memory')); } catch { box.innerHTML = '<p class="ps">Could not read the memory. Try again later.</p>'; return; }
  if (memCard.iv) clearInterval(memCard.iv); memCard.iv = setInterval(async () => { if (!document.body.contains(box)) return clearInterval(memCard.iv); if (document.hidden) return; try { draw(await api('/memory', { poll: true })); } catch (e) { /* ignore */ } }, 15000);
}

/* ---------- cloud / keep-awake status card ---------- */
async function cloudCard(c) {
  const box = $('#cloudBox', c); if (!box) return;
  const ago = t => { if (!t) return 'not yet'; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago'; };
  const draw = j => {
    const ka = j.keepAwake || {};
    const cloud = !j.enabled
      ? `<p class="ps"><b>⚠️ Cloud storage is OFF.</b> On a free host (e.g. Render) photos and settings can disappear when the server restarts. Connect Supabase: add <code>SUPABASE_URL</code> and <code>SUPABASE_SERVICE_KEY</code> in your host's environment settings (steps are in <b>SUPABASE-SETUP.md</b>), then redeploy.</p>`
      : `<p class="ps"><b>${j.connected ? '✅ Connected to Supabase' : '⚠️ Not connected right now'}</b> (${esc(j.host)} / ${esc(j.bucket)})<br>Files protected: <b>${j.synced}</b> · Last saved to cloud: <b>${ago(j.lastSync)}</b></p>${storageBlock(j)}<p class="ps">${j.pending ? ' · waiting: ' + j.pending : ''}${j.restored ? '<br>Restored ' + j.restored + ' file(s) from the cloud when the server last started.' : ''}${j.lastError ? '<br><span style="color:#b3261e">Last problem: ' + esc(j.lastError) + '</span>' : ''}</p><button type="button" class="btn out sm" id="cloudSync">↻ Refresh storage (live from Supabase)</button>`;
    const on = ka.enabled !== false;
    box.innerHTML = storageWarn(j) + cloud + `<p class="ps" style="margin-top:10px"><b>${on ? '✅ Keep-awake is ON.' : '⏸ Keep-awake is OFF.'}</b> ${on ? 'The server visits its own address every <b>' + (ka.minutes || 8) + ' minutes</b> so a free host does not put it to sleep.' : 'A free host may sleep after 15 minutes without visitors (first visit then takes 30–60 seconds).'}${ka.url ? '<br>Address: ' + esc(ka.url) : '<br>Address will be learned from the first visitor.'} · Successful visits: <b>${ka.ok || 0}</b>${ka.failed ? ' · failed: ' + ka.failed : ''} <button type="button" class="btn out sm" id="kaReset" style="margin-left:6px">↺ Reset counter to 0</button></p><div class="row" style="align-items:center;gap:8px;margin:6px 0"><label for="kaMin">Visit every</label><input type="number" id="kaMin" min="1" max="14" value="${ka.minutes || 8}" style="width:70px"><span>minutes (1–14)</span><button type="button" class="btn out sm" id="kaSave">Save</button></div><button type="button" class="btn ${on ? 'out' : 'gold'} sm" id="kaToggle">${on ? '⏸ Turn Keep-awake OFF' : '▶ Turn Keep-awake ON'}</button>`;
  };
  try { draw(await api('/cloud/status?live=1')); } catch { box.innerHTML = '<p class="ps">Could not read the status. Try again later.</p>'; return; }
  if (cloudCard.iv) clearInterval(cloudCard.iv); cloudCard.iv = setInterval(async () => { if (!document.body.contains(box)) return clearInterval(cloudCard.iv); if (document.hidden || (box.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) return; try { draw(await api('/cloud/status', { poll: true })); } catch (e) { /* ignore */ } }, 15000);
  box.onclick = async e => {
    const rs = e.target.closest('#kaReset');
    if (rs) { if (!confirm('Set the “Successful visits” counter back to 0?')) return; rs.disabled = true; try { draw(await api('/keepawake/reset', { method: 'POST', body: {} })); toast('Counter reset to 0 ✓'); } catch { rs.disabled = false; toast('Could not reset the counter', true); } return; }
    const sv = e.target.closest('#kaSave');
    if (sv) { const m = Math.round(Number($('#kaMin', box).value)); if (!(m >= 1 && m <= 14)) { toast('Enter a number from 1 to 14'); return; } sv.disabled = true; try { draw(await api('/keepawake', { method: 'POST', body: { minutes: m } })); toast('Keep-awake: every ' + m + ' min ✓'); } catch { sv.disabled = false; toast('Could not save'); } return; }
    const t = e.target.closest('#kaToggle');
    if (t) { t.disabled = true; try { const cur = await api('/cloud/status'); const next = (cur.keepAwake || {}).enabled === false; draw(await api('/keepawake', { method: 'POST', body: { enabled: next } })); toast('Keep-awake ' + (next ? 'ON' : 'OFF') + ' ✓'); } catch { t.disabled = false; toast('Could not change Keep-awake'); } return; }
    const b = e.target.closest('#cloudSync'); if (!b) return; b.disabled = true; b.textContent = 'Reading Supabase…';
    try { draw(await api('/cloud/sync', { method: 'POST', body: {} })); toast('Storage updated ✓'); } catch { b.disabled = false; b.textContent = '↻ Refresh storage (live from Supabase)'; toast('Could not refresh'); }
  };
}

/* ---------- views ---------- */
const views = {
  dashboard(c) {
    const d = C(); const k = (n, l, go) => `<div class="kpi" data-go="${go}"><b>${n}</b><span>${l}</span></div>`;
    c.innerHTML = head('Dashboard', 'A quick look at your shop website.') + `<div class="card"><h3>📈 Visitor statistics <button type="button" class="btn out sm" data-go="stats">Open detailed Visitor Stats →</button></h3><div id="dashStats" class="kpis vk"><div class="empty">Loading visitor statistics…</div></div><div id="dashBars"></div></div>
    <div class="kpis">${k((d.products || []).length, 'Total Products', 'products')}${k(d.categories.length, 'Total Categories', 'categories')}${k(d.gallery.length, 'Gallery Images', 'gallery')}${k(d.offers.filter(o => o.active).length, 'Active Offers', 'offers')}</div>
    <div class="hint"><b>Live editing:</b> everything you save here goes live on the customer website straight away. Use <b>Refresh Customer Website</b> at the top to see your change.</div>
    <div class="card"><h3>Quick actions</h3><div class="row"><button class="btn gold" data-go="home">✏️ Edit Home Page</button><button class="btn out" data-go="gallery">🖼️ Manage Gallery</button><button class="btn out" data-go="products">➕ Products</button><button class="btn out" data-go="offers">🏷️ Offers</button><button class="btn out" data-go="typography">🔤 Typography</button><button class="btn out" data-go="backup">🛡️ Backup</button></div></div>`;
    $$('[data-go]', c).forEach(b => b.onclick = () => { tab = b.dataset.go; layout(); render(); window.scrollTo(0, 0); });
    api('/memory', { poll: true }).then(j => { const w = memWarn(j); if (w && document.body.contains(c) && tab === 'dashboard') { const hd = c.querySelector('.card'); if (hd) hd.insertAdjacentHTML('beforebegin', w); } }).catch(() => {});
    api('/cloud/status', { poll: true }).then(j => { const w = storageWarn(j); if (w && document.body.contains(c) && tab === 'dashboard') { const hd = c.querySelector('.card'); if (hd) hd.insertAdjacentHTML('beforebegin', w); } }).catch(() => {});
    const load = async () => { try { const x = await api('/stats', { poll: true }); const el = $('#dashStats', c); if (!el) return; el.innerHTML = x.total.views ? visitorCards(x) : emptyStats(); $('#dashBars', c).innerHTML = x.total.views ? `<h4 class="subh">Last 14 days</h4>${barsHtml(x.days)}` : ''; } catch (ex) { const el = $('#dashStats', c); if (el && ex.status !== 401) el.innerHTML = '<div class="empty">Visitor statistics are not available right now.</div>'; } };
    load(); const iv = setInterval(() => { if (!document.body.contains(c) || tab !== 'dashboard') return clearInterval(iv); load(); }, 20000);
  },
  reviews(c) {
    c.innerHTML = head('Customer Reviews', 'Reviews that customers write on your website. New ones wait here until you approve them. You can edit anything, reply, hide or delete.') + '<div class="empty">Loading reviews…</div>';
    const F = sub.rvf || 'pending';
    const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
    const dlocal = d => { try { const x = new Date(d); return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10); } catch { return ''; } };
    const draw = async () => {
      let data; try { data = await api('/reviews'); } catch (ex) { c.innerHTML = head('Customer Reviews') + `<div class="err">${esc(ex.message)}</div>`; return; }
      const all = data.items, cnt = k => all.filter(r => r.status === k).length;
      const list = all.filter(r => F === 'all' || r.status === F);
      const s = C().site;
      c.innerHTML = head('Customer Reviews', 'Reviews that customers write on your website. New ones wait here until you approve them. You can edit anything, reply, hide or delete.') + `
      <div class="card"><h3>Settings</h3><div class="grid2">
        <div class="f"><label><input type="checkbox" id="rvForm" ${s.reviewForm !== false ? 'checked' : ''}> Let customers write reviews on the website</label></div>
        <div class="f"><label><input type="checkbox" id="rvAuto" ${s.reviewAuto === true ? 'checked' : ''}> Publish new reviews immediately (not recommended – default is to approve each one first)</label></div></div>
        <button class="btn out" id="rvSet">Save settings</button></div>
      <div class="card"><div class="row" id="rvTabs">${[['pending', 'Waiting'], ['approved', 'Published'], ['hidden', 'Hidden'], ['all', 'All']].map(([k, l]) => `<button class="btn ${F === k ? 'gold' : 'out'}" data-f="${k}">${l} (${k === 'all' ? all.length : cnt(k)})</button>`).join('')}<button class="btn out" id="rvAdd" style="margin-left:auto">+ Add a review myself</button></div></div>
      <div id="rvList">${list.length ? list.map(r => `<div class="card rvadm" data-id="${esc(r.id)}"><div class="row" style="justify-content:space-between"><b>${esc(r.name)} <span style="color:#e7a914">${stars(r.rating)}</span></b><span class="pill ${r.status === 'approved' ? 'g' : r.status === 'pending' ? 'o' : 'r'}">${r.status === 'approved' ? 'Published' : r.status === 'pending' ? 'Waiting for approval' : 'Hidden'}</span></div>
        <small style="color:var(--muted)">${r.source === 'admin' ? 'Added by you' : 'From a customer'} · ${esc(dlocal(r.date))}</small>
        <div class="grid2" style="margin-top:10px"><div class="f"><label>Customer name</label><input data-k="name" value="${esc(r.name)}" maxlength="60"></div>
        <div class="f"><label>Stars</label><select data-k="rating">${[5, 4, 3, 2, 1].map(n => `<option value="${n}" ${r.rating === n ? 'selected' : ''}>${n} ★</option>`).join('')}</select></div>
        <div class="f" style="grid-column:1/-1"><label>Review</label><textarea data-k="text" maxlength="500" style="min-height:80px">${esc(r.text)}</textarea></div>
        <div class="f" style="grid-column:1/-1"><label>Your reply (shown under the review, optional)</label><textarea data-k="reply" maxlength="500" style="min-height:56px">${esc(r.reply || '')}</textarea></div>
        <div class="f"><label>Date</label><input type="date" data-k="date" value="${esc(dlocal(r.date))}"></div>
        <div class="f"><label><input type="checkbox" data-k="featured" ${r.featured ? 'checked' : ''}> Show first (featured)</label></div></div>
        <div class="row" style="margin-top:8px"><button class="btn gold" data-a="save">💾 Save</button>${r.status !== 'approved' ? '<button class="btn out" data-a="approved">✔ Publish</button>' : ''}${r.status !== 'hidden' ? '<button class="btn out" data-a="hidden">🙈 Hide</button>' : ''}<button class="btn out" data-a="del" style="color:var(--red)">🗑 Delete</button></div></div>`).join('') : '<div class="empty">📭 Nothing here yet.</div>'}</div>`;
      $('#rvSet', c).onclick = async () => { C().site.reviewForm = $('#rvForm', c).checked; C().site.reviewAuto = $('#rvAuto', c).checked; if (await persist()) toast('Review settings saved ✓'); };
      $$('#rvTabs [data-f]', c).forEach(b => b.onclick = () => { sub.rvf = b.dataset.f; views.reviews(c); });
      $('#rvAdd', c).onclick = () => {
        const old = $('#rvNew', c); if (old) { old.remove(); return; }
        const box = document.createElement('div'); box.className = 'card fresh'; box.id = 'rvNew';
        box.innerHTML = `<h3>Add a review myself <small style="font-weight:400;color:var(--muted)">(shown first on the website)</small></h3><div class="grid2"><div class="f"><label>Customer name</label><input id="nrN" maxlength="60"></div><div class="f"><label>Stars</label><select id="nrS">${[5, 4, 3, 2, 1].map(n => `<option value="${n}">${n} ★</option>`).join('')}</select></div><div class="f" style="grid-column:1/-1"><label>Review <small id="nrC">0 / 500</small></label><textarea id="nrT" maxlength="500" style="min-height:90px"></textarea></div></div><div class="row"><button class="btn gold" id="nrOk">💾 Add review</button><button class="btn out" id="nrNo">Cancel</button></div>`;
        $('#rvList', c).before(box); box.scrollIntoView({ behavior: 'smooth', block: 'center' }); $('#nrN', box).focus();
        $('#nrT', box).oninput = e => { $('#nrC', box).textContent = e.target.value.length + ' / 500'; };
        $('#nrNo', box).onclick = () => box.remove();
        $('#nrOk', box).onclick = async () => { const name = $('#nrN', box).value.trim(), text = $('#nrT', box).value.trim(); if (name.length < 2) return toast('Enter the customer name', true); if (!text) return toast('Write the review text', true); try { await api('/reviews', { method: 'POST', body: { name, text, rating: +$('#nrS', box).value, status: 'approved' } }); sub.rvf = 'approved'; toast('Review added – it is shown first ✓'); views.reviews(c); updateBadge(); } catch (ex) { toast(ex.message, true); } };
      };
      $$('.rvadm', c).forEach(el => el.addEventListener('click', async e => {
        const a = e.target.closest('[data-a]'); if (!a) return; const id = el.dataset.id;
        const body = () => ({ name: $('[data-k=name]', el).value, rating: +$('[data-k=rating]', el).value, text: $('[data-k=text]', el).value, reply: $('[data-k=reply]', el).value, date: $('[data-k=date]', el).value, featured: $('[data-k=featured]', el).checked });
        try {
          if (a.dataset.a === 'del') { if (!confirm('Delete this review for good?')) return; await api('/reviews/' + id, { method: 'DELETE' }); toast('Deleted'); }
          else if (a.dataset.a === 'save') { await api('/reviews/' + id, { method: 'PUT', body: body() }); toast('Saved ✓'); }
          else { await api('/reviews/' + id, { method: 'PUT', body: { ...body(), status: a.dataset.a } }); toast(a.dataset.a === 'approved' ? 'Published on the website ✓' : 'Hidden from the website'); }
          draw(); updateBadge();
        } catch (ex) { toast(ex.message, true); }
      }));
    };
    draw();
  },
  products(c) {
    const cats = C().categories; const products = C().products;
    if (sub.editP !== undefined) return productForm(c, sub.editP);
    const q = (sub.q || '').toLowerCase(); const list = products.filter(p => !q || (p.name + ' ' + (p.nameTa || '')).toLowerCase().includes(q));
    c.innerHTML = head('Products', 'Showcase products – no cart. Customers send an enquiry on WhatsApp.') + `
    <div class="card"><div class="row"><button class="btn gold" id="addP">+ Add product</button><button class="btn out" id="genTaAll" title="Fills the Tamil name of every product that has none">↻ Make Tamil names for all</button><input id="pq" placeholder="Search products…" value="${esc(sub.q || '')}" style="flex:1;min-width:160px;border:1.5px solid var(--line);border-radius:12px;padding:9px 12px;font:inherit"></div></div>
    <div class="card"><h3>Product order on the website</h3><div class="grid2">
      <div class="f"><label>Which product comes first?</label><select id="po-order">${[['newest', '1. Newest first – the LAST product I add comes FIRST (recommended)'], ['pinned', '2. Only the products I tick “Show first on website” come first, then newest'], ['oldest', '3. Oldest first'], ['az', '4. Name A → Z'], ['priceLow', '5. Price: low → high'], ['priceHigh', '6. Price: high → low']].map(([v, t]) => `<option value="${v}" ${(C().site.productOrder || 'newest') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="f" style="grid-column:1/-1"><label>How many products show on the website home page: <b id="po-n-v"></b></label><input type="range" id="po-n" min="0" max="50" step="1" style="width:100%"><small class="hint">0 = show ALL products · 6 = only 6 · 50 = up to 50. Same number for every category; the rest open with “View all products”.</small></div>
      <div class="f"><label>Which products show on the HOME page?</label><select id="po-home">${[['order', 'All products – in the order chosen on the left'], ['picked', 'Only the products I tick “Show on home page” (the rest open with View all products)']].map(([v, t]) => `<option value="${v}" ${(C().site.homeProducts || 'order') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
      <p class="ps">Tick “Show on home page” inside each product (or in Home Page Settings). Nothing changes on the website until you press Save.</p><button class="btn gold" id="po-save" type="button">💾 Save product display settings</button></div>
    <div class="card tw"><table><thead><tr><th></th><th>Product</th><th>Category</th><th>Price</th><th>Retail / Wholesale</th><th>Status</th><th></th></tr></thead><tbody>
    ${list.map(p => { const ct = cats.find(x => x.id === p.category) || {}; const im = (p.images || [])[0]; return `<tr><td><div class="thumb" ${css(im)}>${im ? '' : esc(ct.icon || '🛍️')}</div></td><td><b>${esc(p.name)}</b><br><small>${esc(p.nameTa || '')}</small></td><td>${esc(ct.name || '')}</td><td>${p.price != null && p.price !== '' ? '₹' + p.price : '—'}</td><td>${p.retail ? '<span class="pill g">Retail</span> ' : ''}${p.wholesale ? '<span class="pill o">Wholesale</span>' : ''}</td><td>${p.visible === false ? '<span class="pill r">Hidden</span>' : p.featured ? '<span class="pill g">Featured</span>' : 'Shown'}${p.onHome ? ' <span class="pill o">Home</span>' : ''}</td><td><div class="row" style="flex-wrap:nowrap"><button class="btn out sm" data-edit="${p.id}">Edit</button><button class="btn red sm" data-del="${p.id}">Delete</button></div></td></tr>`; }).join('') || '<tr><td colspan="7">No products</td></tr>'}</tbody></table></div>`;
    { const rn = $('#po-n'), rv = $('#po-n-v'), cur = C().site.productsHomeCount, v0 = cur === undefined || cur === null || cur === '' || !isFinite(Number(cur)) ? 8 : Math.max(0, Math.min(50, Math.floor(Number(cur)))); rn.value = v0; const lab = v => rv.textContent = +v === 0 ? '0 (all products)' : v; lab(v0); rn.oninput = () => lab(rn.value); }
    $('#po-save').onclick = async () => { const st = C().site; st.productOrder = $('#po-order').value; st.homeProducts = $('#po-home').value; st.productsHomeCount = +$('#po-n').value; if (await persist()) toast('Saved ✓ – live on the website now'); };
    $('#addP').onclick = () => { sub.editP = ''; render(); };
    $('#genTaAll').onclick = async () => { const todo = C().products.filter(p => !String(p.nameTa || '').trim()); if (!todo.length) return toast('All products already have a Tamil name'); if (!confirm('Make a Tamil name for ' + todo.length + ' product(s) that have none? Names that already exist are not changed.')) return; todo.forEach(p => { p.nameTa = trText(p.name); }); await persist(); toast('Tamil names made for ' + todo.length + ' products ✓ – open a product to correct any word'); render(); };
    $('#pq').oninput = e => { sub.q = e.target.value; const p = e.target.selectionStart; render(); const n = $('#pq'); n.focus(); n.setSelectionRange(p, p); };
    $$('[data-edit]', c).forEach(b => b.onclick = () => { sub.editP = b.dataset.edit; render(); window.scrollTo(0, 0); });
    $$('[data-del]', c).forEach(b => b.onclick = async () => { if (!confirm('Delete this product?')) return; C().products = C().products.filter(p => p.id !== b.dataset.del); await persist(); toast('Deleted'); render(); });
  },
  categories(c) {
    const cats = C().categories;
    c.innerHTML = head('Categories', 'Add, edit, reorder, hide or delete categories. Order here = order on the website.') + `
    <div class="card"><h3>Category cards</h3><div class="ci-row"><span><b>Show item count</b> (e.g. "4 items") on all category cards</span><label class="sw"><input type="checkbox" id="cc-all" ${C().site.catCountShow !== false ? 'checked' : ''}><i></i></label></div></div>
    <div class="card"><h3>Add category</h3><div class="grid2"><div class="f"><label>Icon (emoji)</label><input id="nc-i" value="🛍️"></div><div class="f"><label>English name</label><input id="nc-n"></div><div class="f"><label>Tamil name / தமிழ்</label><input id="nc-t"></div></div><button class="btn gold" id="nc-add">+ Add category</button></div>
    ${cats.map((x, i) => `<div class="card" data-cid="${esc(x.id)}"><div class="grid2"><div class="f"><label>Icon</label><input data-k="icon" value="${esc(x.icon)}"></div><div class="f"><label>English name</label><input data-k="name" value="${esc(x.name)}"></div><div class="f"><label>Tamil name</label><input data-k="ta" value="${esc(x.ta)}"></div><div class="f chk"><input type="checkbox" data-k="visible" id="cv${i}" ${x.visible !== false ? 'checked' : ''}><label for="cv${i}">Show on website</label></div><div class="f chk"><input type="checkbox" data-k="showCount" id="cs${i}" ${x.showCount !== false ? 'checked' : ''}><label for="cs${i}">Show item count on this card</label></div></div>
    <details class="cat-items"><summary>Items in this category (${C().products.filter(p => p.category === x.id).length}) – switch on / off</summary>${C().products.filter(p => p.category === x.id).map(p => `<div class="ci-row"><span>${esc(p.name)} <small>${esc(p.nameTa || '')}</small></span><label class="sw"><input type="checkbox" data-pv="${esc(p.id)}" ${p.visible !== false ? 'checked' : ''}><i></i></label></div>`).join('') || '<p class="ps">No items yet.</p>'}</details>
    <div class="row"><button class="btn gold sm" data-save>Save</button><button class="btn out ic" data-mv="-1">↑</button><button class="btn out ic" data-mv="1">↓</button><button class="btn red sm" data-delc>Delete</button></div></div>`).join('')}`;
    $('#nc-add').onclick = async () => { const name = $('#nc-n').value.trim(); if (!name) return toast('Enter the category name', true); let id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'cat'; const base = id; let n = 2; while (cats.some(x => x.id === id)) id = base + '-' + n++; cats.push({ id, name, ta: $('#nc-t').value.trim(), icon: $('#nc-i').value.trim() || '🛍️', visible: true }); await persist(); toast('Category added'); render(); };
    $('#cc-all').onchange = async e => { C().site.catCountShow = e.target.checked; if (await persist()) toast('Saved – live on the website ✓'); };
    $$('[data-cid]', c).forEach(el => { const id = el.dataset.cid; const cat = () => cats.find(x => x.id === id);
      $('[data-save]', el).onclick = async () => { const o = cat(); o.name = $('[data-k=name]', el).value.trim() || o.name; o.ta = $('[data-k=ta]', el).value.trim(); o.icon = $('[data-k=icon]', el).value.trim() || '🛍️'; o.visible = $('[data-k=visible]', el).checked; o.showCount = $('[data-k=showCount]', el).checked; $$('[data-pv]', el).forEach(sw => { const p = C().products.find(x => x.id === sw.dataset.pv); if (p) p.visible = sw.checked; }); if (await persist()) toast('Saved – live on the website ✓'); };
      $$('[data-pv]', el).forEach(sw => sw.onchange = async () => { const p = C().products.find(x => x.id === sw.dataset.pv); if (!p) return; p.visible = sw.checked; if (await persist()) toast(sw.checked ? 'Item is ON' : 'Item is OFF'); else { sw.checked = !sw.checked; p.visible = sw.checked; } });
      $('[data-delc]', el).onclick = async () => { const used = C().products.filter(p => p.category === id).length; if (used) return toast(`${used} product(s) use this category. Move them first.`, true); if (!confirm('Delete this category?')) return; C().categories = cats.filter(x => x.id !== id); await persist(); render(); };
      $$('[data-mv]', el).forEach(b => b.onclick = async () => { const i = cats.findIndex(x => x.id === id), j = i + +b.dataset.mv; if (j < 0 || j >= cats.length) return; [cats[i], cats[j]] = [cats[j], cats[i]]; await persist(); render(); }); });
  },
  offers(c) {
    const TPL = {
      diwali: { theme: 'diwali', badge: 'DIWALI', titleTa: 'தீபாவளி சிறப்புச் சலுகை', titleEn: 'Diwali Special Offer', tagTa: 'தீபாவளி கொண்டாட்டத்திற்கான சிறப்பு விலை!', tagEn: 'Festive prices for your Diwali shopping!' },
      pongal: { theme: 'pongal', badge: 'PONGAL', titleTa: 'பொங்கல் சிறப்புச் சலுகை', titleEn: 'Pongal Special Offer', tagTa: 'பொங்கல் பானை, சமையலறைப் பொருட்களுக்கு சிறப்பு விலை.', tagEn: 'Special prices on Pongal pots and kitchenware.' },
      puthandu: { theme: 'puthandu', badge: 'NEW YEAR', titleTa: 'தமிழ் புத்தாண்டு சலுகை', titleEn: 'Tamil New Year Offer', tagTa: 'புத்தாண்டை புதிய பொருட்களுடன் தொடங்குங்கள்.', tagEn: 'Start the new year with new things.' },
      christmas: { theme: 'christmas', badge: 'CHRISTMAS', titleTa: 'கிறிஸ்துமஸ் சலுகை', titleEn: 'Christmas Offer', tagTa: 'பரிசுகளுக்கும் அலங்காரங்களுக்கும் சிறப்பு விலை.', tagEn: 'Special prices on gifts and decorations.' },
      eid: { theme: 'eid', badge: 'EID', titleTa: 'ரம்ஜான் சிறப்புச் சலுகை', titleEn: 'Ramzan & Eid Offer', tagTa: 'ரம்ஜான் கொண்டாட்டத்திற்கான சிறப்பு விலைகள்.', tagEn: 'Special festive prices for Ramzan and Eid.' },
      newyear: { theme: 'newyear', badge: 'NEW YEAR', titleTa: 'புத்தாண்டு சலுகை', titleEn: 'New Year Offer', tagTa: 'புத்தாண்டு சிறப்புச் சலுகைகள்.', tagEn: 'Special New Year deals.' },
      sale: { theme: 'sale', badge: 'SALE', titleTa: 'சிறப்பு விற்பனை', titleEn: 'Special Sale', tagTa: 'குறைந்த காலத்திற்கு மட்டும்.', tagEn: 'For a limited time only.' }
    };
    const top = `<div class="card"><h3>Quick add a festival offer</h3><p class="ps" style="margin-bottom:10px">Tap a festival to add a ready-made offer, then add its items, price and dates. Press <b>Save</b> to publish.</p><div class="row">${[['diwali', '🪔 Diwali'], ['pongal', '🌾 Pongal'], ['puthandu', '🌼 Tamil New Year'], ['christmas', '🎄 Christmas'], ['eid', '🌙 Ramzan / Eid'], ['newyear', '🎆 New Year'], ['sale', '🏷️ Sale']].map(([k, l]) => `<button type="button" class="btn out sm" data-tpl="${k}">${l}</button>`).join('')}</div></div>`;
    listPage(c, { title: 'Offers & Festivals', sub: 'Create attractive offers with a theme, items, special price, countdown and photos. Offers show and hide automatically by date.', top, hint: 'Newest offers appear first. Switch “Show this offer” off to hide an offer without deleting it.', lists: [{ key: 'offers', title: 'Offers', fields: OFFER_F, titleFn: it => (it.active ? '' : '(hidden) ') + (it.titleEn || it.titleTa || 'New offer'), add: 'Add new offer', blank: { v7: true, active: true, theme: 'special', timer: true, wa: true, items: [], photos: [], termsTa: [], termsEn: [] }, top: true }], extra: [{ group: 'site', fields: pairs(['offersTitle', 'Offers section title'], ['offersSub', 'Offers section subtitle']) }],
      onTop(el, { syncs, lists, draw }) { $$('[data-tpl]', el).forEach(b => b.onclick = () => { const l = lists[0], cur = syncs.offers(); cur.unshift({ v7: true, id: '', active: true, startDate: '', endDate: '', timer: true, wa: true, ctaTa: '', ctaEn: '', link: '', items: [], photos: [], termsTa: [], termsEn: [], addedAt: Date.now(), ...TPL[b.dataset.tpl] }); l.items.splice(0, l.items.length, ...cur); draw(l); toast('Offer added at the top – fill in the details, then press Save'); const first = $('[data-list=offers] > .item', el); if (first) { first.classList.add('fresh'); first.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }); } });
  },
  stats(c) {
    const LS = 'cx_stats_ui';
    const W = [['kpi', 'Summary numbers'], ['chart', 'Day-by-day chart'], ['newret', 'New vs returning visitors'], ['dev', 'Phone / computer (device)'], ['br', 'Browser'], ['src', 'Where visitors came from'], ['secs', 'Website sections viewed'], ['prod', 'Top products'], ['off', 'Top offers'], ['gal', 'Top gallery photos']];
    const RANGES = [['today', 'Today'], ['yesterday', 'Yesterday'], ['7', '7 days'], ['14', '14 days'], ['30', '30 days'], ['90', '90 days'], ['month', 'This month'], ['all', 'All time'], ['custom', '📅 Pick dates']];
    let ui = { range: '7', from: '', to: '', cmp: true, view: 'graph', hide: {} };
    try { const j = JSON.parse(localStorage.getItem(LS) || '{}'); if (j && typeof j === 'object') ui = { ...ui, ...j, hide: j.hide || {} }; } catch { /* default */ }
    const save = () => { try { localStorage.setItem(LS, JSON.stringify(ui)); } catch { /* ignore */ } };
    const fd = k => k ? new Date(k + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
    const dr = (a, b) => fd(a) + (a !== b ? ' – ' + fd(b) : '');
    let R = null;
    c.innerHTML = head('Visitor Stats', 'See how many people visit, what they open and where they come from. Choose any dates you like. Updates automatically.') + `
<div class="card" id="stCtl">
  <h3>📅 Choose what to look at</h3>
  <div class="rng" id="stRng">${RANGES.map(([k, l]) => `<button type="button" class="chip" data-rng="${k}">${l}</button>`).join('')}</div>
  <div class="rng viewsw" id="stView"><span class="vl">Show as:</span><button type="button" class="chip" data-view="graph">📊 Graph view</button><button type="button" class="chip" data-view="list">📋 List view</button></div>
  <div class="sdates" id="stDates">
    <label>From <input type="date" id="stFrom"></label><label>To <input type="date" id="stTo"></label><button type="button" class="btn sm" id="stGo">Show</button>
    <label class="one">Or see one day <input type="date" id="stDay"></label>
  </div>
  <label class="cmp"><input type="checkbox" id="stCmp"> Compare with the period before (▲ more / ▼ less)</label>
  <details class="cust"><summary>⚙️ Customize this page (choose what to show)</summary>
    <div class="cgrid">${W.map(([k, l]) => `<label><input type="checkbox" data-w="${k}"> ${l}</label>`).join('')}</div>
  </details>
</div>
<div id="stBody"><div class="empty">Loading…</div></div>
<div class="card" id="stDel">
  <h3>🗑️ Delete visitor data</h3>
  <p class="ps" style="margin-bottom:10px" id="stSince"></p>
  <div class="delrow"><label>One day <input type="date" id="dDay"></label><button type="button" class="btn out sm" data-del="day">Delete that day</button></div>
  <div class="delrow"><label>Everything before <input type="date" id="dBefore"></label><button type="button" class="btn out sm" data-del="before">Delete older data</button></div>
  <div class="delrow"><span id="dRangeTxt" class="ps"></span><button type="button" class="btn out sm" data-del="range">Delete the dates shown above</button></div>
  <div class="delrow"><span class="ps">Start again from zero – removes every visit, count and chart.</span><button type="button" class="btn sm dng" data-del="all">⚠️ Delete ALL and start fresh</button></div>
  <p class="ps" style="margin-top:8px">Deleted data cannot be brought back. Your products, offers and settings are not touched.</p>
</div>`;
    const body = $('#stBody', c);
    const icoDev = { Android: '🤖', iPhone: '📱', iPad: '📲', Windows: '🪟', Mac: '🍎', Linux: '🐧', Chromebook: '💻', Other: '❔' };
    const SECN = { stats: 'Number counters', strips: 'Highlights strip', categories: 'Categories', products: 'Products', rw: 'Retail & Wholesale', offers: 'Offers', why: 'Why choose us', gallery: 'Gallery', about: 'About', testimonials: 'Customer reviews', contact: 'Contact', cta: 'Call to action', 'whatsapp-group': 'WhatsApp group' };
    const rows = (list, o = {}) => {
      if (!list || !list.length) return '<div class="empty" style="padding:14px">Nothing recorded for these dates yet.</div>';
      const tot = o.total || list.reduce((a, x) => a + x.n, 0) || 1, mx = Math.max(...list.map(x => x.n));
      return '<div class="brk">' + list.map(x => `<div class="br"><div class="bn">${o.icon ? (o.icon[x.name] || '') + ' ' : ''}${esc(o.name ? o.name(x) : x.name)}</div><div class="bt"><i style="width:${Math.max(2, Math.round(x.n / mx * 100))}%"></i></div><div class="bv"><b>${nf(x.n)}</b> <small>${Math.round(x.n / tot * 100)}%</small></div></div>`).join('') + '</div>';
    };
    const PAL = ['#c8902e', '#3b2414', '#2e7d32', '#1565c0', '#c2185b', '#6a1b9a', '#00838f', '#ef6c00', '#7b8a2f'];
    const donut = (list, o = {}) => {
      if (!list || !list.length) return '<div class="empty" style="padding:14px">Nothing recorded for these dates yet.</div>';
      let L = list.slice(0, 8); const rest = list.slice(8).reduce((a, x) => a + x.n, 0); if (rest) L = L.concat([{ name: 'Other', n: rest }]);
      const tot = o.total || L.reduce((a, x) => a + x.n, 0) || 1; let acc = 0;
      const seg = L.map((x, i) => { const p = x.n / tot * 100, el = `<circle cx="21" cy="21" r="15.9155" fill="none" stroke="${PAL[i % PAL.length]}" stroke-width="6" stroke-dasharray="${p.toFixed(3)} ${(100 - p).toFixed(3)}" stroke-dashoffset="${(25 - acc).toFixed(3)}"><title>${esc(o.name ? o.name(x) : x.name)}: ${x.n}</title></circle>`; acc += p; return el; }).join('');
      return `<div class="donut"><svg viewBox="0 0 42 42" role="img" aria-label="Chart"><circle cx="21" cy="21" r="15.9155" fill="none" stroke="#f1e7d6" stroke-width="6"/>${seg}<text x="21" y="22.5" text-anchor="middle" font-size="6" font-weight="700" fill="#3b2414">${nf(tot)}</text></svg><div class="dleg">${L.map((x, i) => `<div><i style="background:${PAL[i % PAL.length]}"></i><span>${o.icon && o.icon[x.name] ? o.icon[x.name] + ' ' : ''}${esc(o.name ? o.name(x) : x.name)}</span><b>${nf(x.n)}</b> <small>${Math.round(x.n / tot * 100)}%</small></div>`).join('')}</div></div>`;
    };
    const view = (list, o = {}) => ui.view === 'graph' ? donut(list, o) : rows(list, o);
    const lineChart = s => {
      const W = 640, H = 230, L = 38, Rr = 12, T = 14, B = 34, n = s.length, mx = Math.max(1, ...s.map(d => Math.max(d.visitors, d.views))), nice = Math.max(4, Math.ceil(mx / 4) * 4), pw = W - L - Rr, ph = H - T - B;
      const X = i => L + (n === 1 ? pw / 2 : i * pw / (n - 1)), Y = v => T + ph - v / nice * ph, step = Math.ceil(n / 8);
      const grid = [0, 1, 2, 3, 4].map(g => { const v = nice / 4 * g; return `<line x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#eadfce"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#8a7461">${Math.round(v)}</text>`; }).join('');
      const xl = s.map((d, i) => i % step === 0 || (i === n - 1 && (n - 1) % step > step / 2) ? `<text x="${X(i)}" y="${H - 12}" text-anchor="middle" font-size="11" fill="#8a7461">${esc(d.date.slice(8))}/${esc(d.date.slice(5, 7))}</text>` : '').join('');
      const line = (key, col, dash) => `<polyline fill="none" stroke="${col}" stroke-width="2.5" ${dash ? 'stroke-dasharray="6 4"' : ''} stroke-linejoin="round" points="${s.map((d, i) => X(i) + ',' + Y(d[key])).join(' ')}"/>`;
      const pts = s.map((d, i) => `<g data-bar="${esc(d.date)}" style="cursor:pointer"><circle cx="${X(i)}" cy="${Y(d.visitors)}" r="${n > 45 ? 3 : 5}" fill="#c8902e"/><circle cx="${X(i)}" cy="${Y(d.views)}" r="${n > 45 ? 2.5 : 4}" fill="#3b2414"/><rect x="${X(i) - pw / Math.max(1, n) / 2}" y="${T}" width="${Math.max(10, pw / Math.max(1, n))}" height="${ph}" fill="transparent"><title>${esc(fd(d.date))}: ${d.visitors} visitors, ${d.views} page views (tap to open this day)</title></rect></g>`).join('');
      return `<div class="lgd"><span><i style="background:#c8902e"></i> Visitors</span><span><i style="background:#3b2414"></i> Page views</span></div><svg class="line" viewBox="0 0 ${W} ${H}" role="img" aria-label="Visitors and page views for each day">${grid}${xl}${line('views', '#3b2414', true)}${line('visitors', '#c8902e')}${pts}</svg>`;
    };
    const box = (key, title, inner, note) => ui.hide[key] ? '' : `<div class="card sbox"><h3>${title}</h3>${inner}${note ? `<p class="ps" style="margin-top:8px">${note}</p>` : ''}</div>`;
    const delta = (cur, prev) => {
      if (!ui.cmp || ui.range === 'all' || !R) return '';
      if (!prev) return cur > 0 ? '<span class="dl up">▲ new</span>' : '';
      const p = Math.round((cur - prev) / prev * 100); if (p === 0) return '<span class="dl">● same as before</span>';
      return `<span class="dl ${p > 0 ? 'up' : 'dn'}">${p > 0 ? '▲' : '▼'} ${Math.abs(p)}%</span> <small>(was ${nf(prev)})</small>`;
    };
    const barChart = s => {
      const n = s.length, mx = Math.max(1, ...s.map(d => d.visitors)), step = Math.ceil(n / 12);
      return `<div class="bars${n > 16 ? ' dense' : ''}${n > 45 ? ' vdense' : ''}">${s.map((d, i) => `<div class="bar" data-bar="${esc(d.date)}" title="${esc(fd(d.date))}: ${d.visitors} visitors, ${d.views} page views (tap to open this day)"><i style="height:${Math.max(3, Math.round(d.visitors / mx * 100))}%"></i><b>${d.visitors}</b><span>${i % step === 0 || n <= 16 ? esc(d.date.slice(8)) + '/' + esc(d.date.slice(5, 7)) : '&nbsp;'}</span></div>`).join('')}</div>`;
    };
    function draw() {
      if (!R) return;
      const cu = R.cur, pv = R.prev, one = R.len === 1, label = dr(R.from, R.to) + (R.len > 1 ? ` · ${R.len} days` : '');
      $$('#stRng .chip', c).forEach(b => b.classList.toggle('on', b.dataset.rng === ui.range));
      $('#stDates', c).style.display = ui.range === 'custom' ? '' : 'none';
      $('#stFrom', c).value = R.from; $('#stTo', c).value = R.to; $('#stFrom', c).max = $('#stTo', c).max = $('#stDay', c).max = R.today;
      $('#stCmp', c).checked = !!ui.cmp;
      $$('[data-w]', c).forEach(i => i.checked = !ui.hide[i.dataset.w]);
      $$('#stView .chip', c).forEach(b => b.classList.toggle('on', b.dataset.view === ui.view));
      $('#dRangeTxt', c).textContent = 'Shown now: ' + dr(R.from, R.to);
      $('#stSince', c).innerHTML = R.firstDay ? `Visits are stored from <b>${fd(R.since || R.firstDay)}</b> · ${R.storedDays} day${R.storedDays === 1 ? '' : 's'} saved · all-time: <b>${nf(R.total.visitors)}</b> visitors, <b>${nf(R.total.views)}</b> page views.` : 'No data is stored right now (fresh start).';
      const k = (l, v, sub, cls = '') => `<div class="kpi ${cls}" style="cursor:default"><b>${nf(v)}</b><span>${l}</span>${sub ? `<small class="ksub">${sub}</small>` : ''}</div>`;
      let h = `<h3 class="rngh">${esc(label)}${R.from === R.today && R.to === R.today ? ' <small>(today)</small>' : ''}</h3>`;
      if (!ui.hide.kpi) h += `<div class="kpis vk">${k('🟢 Online right now', R.live, 'visitors on the website', 'live')}${k('👥 Visitors', cu.visitors, delta(cu.visitors, pv.visitors))}${k('📄 Page views', cu.views, delta(cu.views, pv.views))}${k('🆕 New visitors', cu.nw, delta(cu.nw, pv.nw))}${k('🔁 Returning visitors', cu.rt, delta(cu.rt, pv.rt))}${k('📊 Pages per visitor', cu.visitors ? Math.round(cu.views / cu.visitors * 10) / 10 : 0, one ? '' : 'Average: ' + (R.len ? Math.round(cu.visitors / R.len * 10) / 10 : 0) + ' visitors a day')}</div>`;
      if (!cu.views && !R.total.views) h += '<div class="empty">📭 <b>No visits recorded yet.</b><br>Numbers appear here as soon as customers open your website.</div>';
      if (!one) h += box('chart', '📈 Visitors each day', ui.view === 'graph' ? lineChart(R.series) : barChart(R.series), 'Tap any point or bar to see that single day. A visitor is counted once per day per phone / computer.');
      const nt = cu.nw + cu.rt;
      h += '<div class="g2">';
      h += box('newret', '🆕 New vs returning', view([{ name: 'New visitors', n: cu.nw }, { name: 'Returning visitors', n: cu.rt }].filter(x => nt), { total: nt }), 'Returning = the same phone / computer was seen on an earlier day.');
      const dv = R.dev, ph = dv.filter(x => /^(Android|iPhone)$/.test(x.name)).reduce((a, x) => a + x.n, 0), tb = dv.filter(x => x.name === 'iPad').reduce((a, x) => a + x.n, 0), cm = dv.filter(x => /^(Windows|Mac|Linux|Chromebook)$/.test(x.name)).reduce((a, x) => a + x.n, 0), dt = dv.reduce((a, x) => a + x.n, 0);
      h += box('dev', '📱 Phone / computer', (dt ? `<p class="ps" style="margin-bottom:8px">📱 Phones <b>${nf(ph)}</b> · 📲 Tablets <b>${nf(tb)}</b> · 💻 Computers <b>${nf(cm)}</b></p>` : '') + view(dv, { icon: icoDev }), 'Only visits after this version was installed are counted here.');
      h += box('br', '🌐 Browser', view(R.br));
      h += box('src', '🔗 Where they came from', view(R.src), '“Direct / WhatsApp / typed” = no website was recorded (opened from WhatsApp, a saved link or typed). Tip: add <code>?src=poster</code> to a link or QR code to see it here as “Link: poster”.');
      h += box('secs', '🧭 Website sections viewed', view(R.secs, { name: x => SECN[x.name] || x.name }), 'Counted once per visit when the section is on screen.');
      h += box('prod', '📦 Top products opened', view(R.items.p), 'Counted once per visitor visit.');
      h += box('off', '🏷️ Top offers opened', view(R.items.o));
      h += box('gal', '🖼️ Top gallery photos opened', view(R.items.g));
      h += '</div>';
      body.innerHTML = h;
    }
    async function load(poll) {
      const b = { range: ui.range }; if (ui.range === 'custom') { b.from = ui.from; b.to = ui.to; }
      try { R = await api('/stats/report', { method: 'POST', body: b, poll: !!poll }); draw(); } catch (e) { if (!poll) body.innerHTML = '<div class="empty">Could not load statistics. ' + esc(e.message || '') + '</div>'; }
    }
    const setRange = (r, from, to) => { ui.range = r; if (from) { ui.from = from; ui.to = to || from; } save(); load(); };
    c.addEventListener('click', e => {
      const r = e.target.closest('[data-rng]'); if (r) { if (r.dataset.rng === 'custom') { ui.range = 'custom'; if (R && !ui.from) { ui.from = R.from; ui.to = R.to; } save(); load(); } else setRange(r.dataset.rng); return; }
      const vw = e.target.closest('[data-view]'); if (vw) { ui.view = vw.dataset.view; save(); draw(); return; }
      const bar = e.target.closest('[data-bar]'); if (bar) { setRange('custom', bar.dataset.bar, bar.dataset.bar); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (e.target.id === 'stGo') { const f = $('#stFrom', c).value, t = $('#stTo', c).value; if (!f || !t) { toast('Choose both dates'); return; } setRange('custom', f <= t ? f : t, f <= t ? t : f); return; }
      const d = e.target.closest('[data-del]'); if (d) doDelete(d.dataset.del);
    });
    c.addEventListener('change', async e => {
      const t = e.target;
      if (t.id === 'stDay' && t.value) { setRange('custom', t.value, t.value); t.value = ''; return; }
      if (t.id === 'stCmp') { ui.cmp = t.checked; save(); draw(); return; }
      if (t.dataset && t.dataset.w) { ui.hide[t.dataset.w] = !t.checked; save(); draw(); return; }
      return;
    });
    async function doDelete(mode) {
      let b = { mode }, msg = '';
      if (mode === 'day') { const v = $('#dDay', c).value; if (!v) { toast('Choose the day first'); return; } b.date = v; msg = 'Delete all visitor data of ' + fd(v) + '?'; }
      else if (mode === 'before') { const v = $('#dBefore', c).value; if (!v) { toast('Choose the date first'); return; } b.date = v; msg = 'Delete ALL visitor data before ' + fd(v) + ' (that day is kept)?'; }
      else if (mode === 'range') { if (!R) return; b.from = R.from; b.to = R.to; msg = 'Delete all visitor data for ' + dr(R.from, R.to) + '?'; }
      else { msg = 'Delete ALL visitor data and start fresh from zero?'; }
      if (!confirm(msg + '\n\nThis cannot be undone.')) return;
      if (mode === 'all' && !confirm('Are you sure? Every visit, chart and total will become 0.')) return;
      try { await api('/stats/delete', { method: 'POST', body: b }); toast('Deleted ✓'); await load(); } catch (e) { toast(e.message || 'Could not delete'); }
    }
    load();
    const iv = setInterval(() => { if (!document.body.contains(c) || tab !== 'stats') return clearInterval(iv); if (R && R.to === R.today && !document.activeElement.matches('input')) load(true); }, 15000);
  },
  chrome(c) {
    formPage(c, 'Header & Footer', 'Everything at the very top and very bottom of the customer website: announcement bar, header, footer, “Website created by” credit and the title shown on Google. To change the SIZE of the shop name, logo, language button and menu button, open Display & Sizes → Header.', [{ group: 'site', fields: [
      ['-', 'Top announcement bar (colourful, animated)'], ['annOn', 'Show the announcement bar on the website (untick = fully hidden)', 'bool', '', true], ['announcementTa', 'Announcement text – Tamil / தமிழ்'], ['announcement', 'Announcement text – English'], ['annStyle', 'Colour design', 'select', [['festive', '🎆 Festive (pink – orange – gold)'], ['rainbow', '🌈 Rainbow'], ['gold', '👑 Royal gold'], ['green', '🌿 Fresh green'], ['royal', '💜 Royal purple'], ['brown', '🤎 Classic brown'], ['custom', '🎨 My own colours (set below)']]], ['annC1', 'My own colour – first (used only for “My own colours”)', 'color', '#c2185b'], ['annC2', 'My own colour – second (used only for “My own colours”)', 'color', '#ff6f00'], ['annTextColor', 'Text colour', 'color', '#ffffff'], ['annEffect', 'Text animation', 'select', [['shine', '✨ Shine – light sweeps across'], ['marquee', '➡️ Scrolling text (moves right to left)'], ['pulse', '💓 Gentle pulse'], ['bounce', '⬆️ Soft bounce'], ['glow', '🌟 Glowing text'], ['none', '⛔ No text animation']]], ['annSpeed', 'Animation speed – seconds for one round (smaller = faster)', 'range', [4, 40, 1, ' s'], 10], ['annFlow', 'Moving colour flow in the background', 'bool', '', true], ['annBold', 'Bold text', 'bool', '', true], ['uiAnnH', 'Bar height – the box of the top announcement (px). Small number = thin bar, big number = tall bar. Empty = automatic', 'num', 'Example: 30 = thin, 40 = normal, 60 = tall'], ['annDeco', 'Small emojis on both sides (empty = none)', 'text', 'Example: ✨ 🎉 – separate with a space'],
      ['-', 'Header'], ['estShow', 'Show “EST. year” above the shop name (computers)', 'bool', '', true], ['callPill', 'Show the phone-number button in the header (computers)', 'bool', '', true], ['langBtn', 'Show the Tamil / English language switch', 'bool', '', true], ['uiHdrLayout', 'Header layout on computers, laptops and tablets', 'select', [['split', 'Logo in the left corner, shop name in the centre'], ['together', 'Logo and shop name together in the centre']]],
      ['-', 'Footer'], ...pairs(['footerText', 'Footer text']), ['copyright', 'Copyright text'], ['footerShowGst', 'Show GSTIN in the footer (set it in Store Settings)', 'bool', '', false],
      ['-', '“Website created by” credit'], ['creatorShow', 'Show the credit line', 'bool', '', true], ['creatorLabelTa', 'Wording – Tamil / தமிழ் (optional)'], ['creatorLabelEn', 'Wording – English', 'text', 'Default: Website created by'], ['creatorName', 'Creator name'], ['creatorPhone', 'Creator mobile (visitors can tap to call)'], ['creatorLink', 'Creator website link (optional)', 'text', 'https://…'],
      ['-', '“Leave the website?” box (shown when a visitor presses Back on the first page)'], ['exitLogoOn', 'Show the logo in this box', 'bool', '', true], ['exitLogo', 'Logo for this box (empty = the shop logo)', 'img'], ['exitLogoSize', 'Logo height (px)', 'num', 'Leave empty = automatic'], ['exitNameOn', 'Show the shop name in this box (the name comes from Store Settings automatically)', 'bool', '', true], ...pairs(['exitTitle', 'Question / title'], ['exitText', 'Message under the title'], ['exitStay', '“Stay” button'], ['exitGo', '“Exit” button'], ['exitHint', 'Small hint at the bottom']),
      ['-', 'How the website appears on Google and in the browser tab'], ['seoTitle', 'Page title', 'text', 'Leave empty to use the shop name automatically'], ['seoDesc', 'Short description', 'area', 'Leave empty to build it from your tagline'], ['seoKeywords', 'Other names people search for (comma separated)', 'text', 'Example: Classic Home Needs, Classix Home Needs Natham, CLA Home Needs. Used in the Google data of the page.'], ['googleVerify', 'Google Search Console verification code (optional)', 'text', 'Paste only the code from the “HTML tag” method, e.g. abc123XYZ…'], ['googleRating', 'Google rating shown in the FAQ (optional)', 'text', 'Only if true today, e.g. 4.9. Shown with the review count below, not as star markup.'], ['googleReviews', 'Google review count (optional)', 'text', 'Example: 190'], ['bingVerify', 'Bing Webmaster verification code (optional)', 'text', 'Bing Webmaster Tools > HTML meta tag method: paste only the content value.'], ['geoLat', 'Shop latitude (optional, for Google Maps data)', 'text', 'Open the shop on Google Maps, right-click the pin, click the first number. Example: 10.22345. Leave empty if not sure.'], ['geoLng', 'Shop longitude (optional)', 'text', 'The second number from the same click. Example: 78.23456']] }]);
  },
  typography(c) {
    const T = window.CXTypo; const cur = T.resolve(C().site); let st = { ...cur };
    const sel = (k, label, list) => `<div class="f"><label>${label}</label><select data-t="${k}">${list.map(f => `<option value="${f.id}" ${f.id === st[k] ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></div>`;
    const rng = (k, label, un = '') => { const [, lo, hi, stp] = T.NUM[k]; return `<div class="f"><label>${label}: <b data-tv="${k}">${st[k]}${un}</b></label><input type="range" data-t="${k}" data-un="${un}" min="${lo}" max="${hi}" step="${stp}" value="${st[k]}"></div>`; };
    c.innerHTML = head('Typography Settings', 'Choose the fonts and spacing for Tamil and English text. The preview changes instantly; press Save & apply to publish it on the website and in this admin panel.') + `<div class="typo-grid"><div>
      <div class="card"><h3>Fonts</h3>${sel('taFont', 'Tamil font', T.TAMIL)}${sel('enFont', 'English font (text)', T.ENGLISH)}${sel('enHeadFont', 'English font (headings)', T.ENGLISH)}</div>
      <div class="card"><h3>Size</h3>${rng('taSize', 'Tamil text size', '%')}${rng('enSize', 'English text size', '%')}${rng('paraScale', 'Paragraph text size', '%')}${rng('headScale', 'Heading size', '%')}</div>
      <div class="card"><h3>Line height</h3><p class="ps" style="margin-bottom:8px">Tamil letters have marks above and below, so they need more line height than English.</p>${rng('taLine', 'Tamil paragraph line height', '×')}${rng('enLine', 'English paragraph line height', '×')}${rng('headLineTa', 'Tamil heading line height', '×')}${rng('headLineEn', 'English heading line height', '×')}</div>
      <div class="card"><h3>Letter &amp; word spacing</h3>${rng('taLetter', 'Tamil letter spacing', ' em')}${rng('enLetter', 'English letter spacing', ' em')}${rng('headLetter', 'Heading letter spacing', ' em')}${rng('taWord', 'Tamil word spacing', ' em')}${rng('enWord', 'English word spacing', ' em')}</div></div>
      <div class="typo-side"><div class="card"><h3>Live preview <span class="tp-sizes" role="group" aria-label="Preview width"><button type="button" data-w="360">📱 Phone</button><button type="button" data-w="768">Tablet</button><button type="button" data-w="100%" class="on">Desktop</button></span></h3>
      <div class="tp-frame" id="tpf"><div class="tp" id="tp"><h2><span class="ta">தரமான வீட்டு உபயோகப் பொருட்கள்</span><span class="en">Quality Home Needs</span></h2>
      <p><span class="ta">எங்கள் கடையில் சமையலறை பாத்திரங்கள், பிளாஸ்டிக் பொருட்கள் மற்றும் பரிசுப் பொருட்கள் அனைத்தும் சில்லறை மற்றும் மொத்த விலையில் கிடைக்கும்.</span><span class="en">Kitchenware, plastic items and gifts, all available at retail and wholesale prices in one friendly shop.</span></p>
      <h3><span class="ta">இன்றைய சிறப்புச் சலுகை</span><span class="en">Today's special offer</span></h3><ul><li><span class="ta">பிரஷர் குக்கர் – 5 லிட்டர்</span><span class="en">Pressure cooker – 5 litre</span></li><li><span class="ta">சில்வர் டிபன் பாக்ஸ் செட்</span><span class="en">Steel tiffin box set</span></li></ul>
      <span class="tp-btn"><span class="ta">இப்போதே விசாரிக்க</span><span class="en">Enquire now</span></span></div></div></div>
      <div class="card"><div class="row"><button type="button" class="btn gold" id="tySave">💾 Save &amp; apply</button><button type="button" class="btn out" id="tyDiscard">Discard changes</button><button type="button" class="btn out" id="tyReset">Reset to recommended</button><button type="button" class="btn out" id="tySite">🌐 Check on website</button></div><p class="ps" id="tyMsg" style="margin:10px 0 0"></p></div></div></div>`;
    const tp = $('#tp', c); const loaded = new Set();
    const paint = () => { Object.entries(T.vars(st)).forEach(([k, v]) => tp.style.setProperty(k, v)); const href = T.fontsHref(st); if (!loaded.has(href)) { loaded.add(href); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); } const same = JSON.stringify(T.resolve({ typo: st })) === JSON.stringify(cur); $('#tyMsg', c).textContent = same ? 'Showing the saved settings.' : 'Preview only – not saved yet.'; };
    c.addEventListener('input', e => { const el = e.target.closest('[data-t]'); if (!el) return; const k = el.dataset.t; st[k] = el.tagName === 'SELECT' ? el.value : Number(el.value); const b = $(`[data-tv="${k}"]`, c); if (b) b.textContent = st[k] + (el.dataset.un || ''); paint(); });
    c.addEventListener('change', e => { const el = e.target.closest('select[data-t]'); if (el) { st[el.dataset.t] = el.value; paint(); } });
    $$('.tp-sizes button', c).forEach(b => b.onclick = () => { $$('.tp-sizes button', c).forEach(x => x.classList.toggle('on', x === b)); $('#tpf', c).style.maxWidth = b.dataset.w === '100%' ? '100%' : b.dataset.w + 'px'; });
    const redraw = () => { const y = window.scrollY; views.typography(c); window.scrollTo(0, y); };
    $('#tyDiscard').onclick = () => { st = { ...cur }; redraw(); };
    $('#tyReset').onclick = () => { if (!confirm('Put every typography setting back to the recommended values? (Press Save & apply afterwards to publish.)')) return; st = { ...T.DEFAULTS }; redraw(); };
    $('#tySite').onclick = () => openCustomer();
    $('#tySave').onclick = async () => {
      const b = $('#tySave'); b.disabled = true; const prev = C().site.typo;
      C().site.typo = T.resolve({ typo: st });
      if (await persist()) { const old = $('#cx-typo'); const css = T.css(C().site.typo); if (old) old.textContent = css; else { const el = document.createElement('style'); el.id = 'cx-typo'; el.textContent = css; document.head.appendChild(el); } toast('Typography saved – live on the website ✓'); render(); } else { C().site.typo = prev; b.disabled = false; }
    };
    paint();
  },
  menu(c) {
    const DEF_MENU = ['home', 'products', 'categories', 'rw', 'offers', 'gallery', 'about', 'contact'];
    const DEF_SECS = ['stats', 'strips', 'categories', 'products', 'rw', 'offers', 'why', 'gallery', 'about', 'testimonials', 'contact', 'cta'];
    const SEC_NAME = { stats: 'Number counters (years of service, products…)', strips: 'Scrolling highlights strip', categories: 'Categories', products: 'Products', rw: 'Retail & Wholesale', offers: 'Offers (appears only while an offer is live)', why: 'Why choose us', gallery: 'Shop gallery', about: 'About the store', testimonials: 'Customer reviews', contact: 'Contact, map & enquiry form', cta: 'Bulk-buy banner' };
    const site = C().site;
    const norm = (list, defs) => { const out = [], seen = new Set(); for (const x of (Array.isArray(list) ? list : [])) if (x && x.id && !seen.has(x.id)) { seen.add(x.id); out.push({ ...x }); } for (const id of defs) if (!seen.has(id)) out.push({ id, show: true }); return out.filter(x => defs.includes(x.id) || x.custom); };
    let menu = norm(site.menu, DEF_MENU), secs = norm(site.sections, DEF_SECS);
    const dflt = id => (LBL[id] || ['', '']);
    const read = () => { menu = $$('#mn-list .item', c).map(el => ({ id: el.dataset.id, custom: el.dataset.custom === '1', show: $('[data-k=show]', el).checked, ta: $('[data-k=ta]', el).value.trim(), en: $('[data-k=en]', el).value.trim(), link: el.dataset.custom === '1' ? $('[data-k=link]', el).value.trim() : '' })); secs = $$('#sc-list .item', c).map(el => ({ id: el.dataset.id, show: $('[data-k=show]', el).checked })); };
    const draw = () => {
      c.innerHTML = head('Menu & Sections', 'Choose which menu items and which home-page sections are shown, and the order they appear in.') + `
      <div class="card"><h3>Menu bar <small style="font-weight:400;color:var(--muted)">(the pills under the header on phones, the top bar on computers, and the side menu)</small></h3><div id="mn-list">${menu.map((m, i) => `<div class="item mrow" data-id="${esc(m.id)}" data-custom="${m.custom ? 1 : 0}"><div class="ih"><label class="swt"><input type="checkbox" data-k="show" ${m.show !== false ? 'checked' : ''}><span>Show</span></label><span style="flex:1"></span><button type="button" class="btn out ic" data-mv="-1">↑</button><button type="button" class="btn out ic" data-mv="1">↓</button>${m.custom ? '<button type="button" class="btn red ic" data-del>✕</button>' : ''}</div>
        <div class="grid2"><div class="f"><label>Name – Tamil</label><input data-k="ta" value="${esc(m.ta || '')}" placeholder="${esc(dflt(m.id)[0])}"></div><div class="f"><label>Name – English</label><input data-k="en" value="${esc(m.en || '')}" placeholder="${esc(dflt(m.id)[1])}"></div>${m.custom ? `<div class="f" style="grid-column:1/-1"><label>Link</label><input data-k="link" value="${esc(m.link || '')}" placeholder="#products  or  https://…"></div>` : ''}</div></div>`).join('')}</div>
        <button type="button" class="btn out" id="mn-add">+ Add a menu link</button></div>
      <div class="card"><h3>Home-page sections <small style="font-weight:400;color:var(--muted)">(top to bottom)</small></h3><div id="sc-list">${secs.map(m => `<div class="item mrow" data-id="${esc(m.id)}"><div class="ih"><label class="swt"><input type="checkbox" data-k="show" ${m.show !== false ? 'checked' : ''}><span>${esc(SEC_NAME[m.id] || m.id)}</span></label><span style="flex:1"></span><button type="button" class="btn out ic" data-mv="-1">↑</button><button type="button" class="btn out ic" data-mv="1">↓</button></div></div>`).join('')}</div></div>
      <div class="savebar"><button class="btn gold" id="saveBtn">💾 Save menu &amp; sections</button><button type="button" class="btn out" data-viewsite>View website</button><button type="button" class="btn red" id="mn-reset">Reset to default</button></div>`;
      const move = (listId, arr, e) => { const it = e.target.closest('.item'); const mv = e.target.closest('[data-mv]'); if (!it || !mv) return false; read(); const i = $$(`#${listId} .item`, c).indexOf(it), j = i + +mv.dataset.mv; if (j < 0 || j >= arr().length) return true; const a = arr(); [a[i], a[j]] = [a[j], a[i]]; draw(); return true; };
      $('#mn-list').onclick = e => { if (move('mn-list', () => menu, e)) return; if (e.target.closest('[data-del]')) { read(); const it = e.target.closest('.item'); menu = menu.filter(m => m.id !== it.dataset.id); draw(); } };
      $('#sc-list').onclick = e => { move('sc-list', () => secs, e); };
      $('#mn-add').onclick = () => { read(); menu.push({ id: uid('m'), custom: true, show: true, ta: '', en: 'New link', link: '#products' }); draw(); };
      $('#mn-reset').onclick = async () => { if (!confirm('Reset the menu and the section order to the default?')) return; C().site.menu = []; C().site.sections = []; if (await persist()) { toast('Reset – live on the website ✓'); render(); } };
      $('#saveBtn').onclick = async () => { read(); if (!menu.some(m => m.show)) return toast('Keep at least one menu item shown', true); C().site.menu = menu; C().site.sections = secs; if (await persist()) toast('Saved – live on the website ✓'); };
    };
    draw();
  },
  labels(c) {
    const G = [
      ['Buttons', ['call', 'wa', 'visit', 'details', 'enquire', 'viewProducts', 'retailBtn', 'whBtn', 'directions', 'send', 'viewOffer', 'all', 'all2']],
      ['Products & prices', ['search', 'notFound', 'retail', 'wholesale', 'retailAv', 'wholesaleAv', 'askPrice', 'oos']],
      ['Enquiry form', ['enqTitle', 'sendEnq', 'general', 'name', 'phone', 'msg']],
      ['Footer & contact headings', ['quick', 'hours', 'address']],
      ['Bulk-buy banner', ['ctaT', 'ctaS']],
      ['Small headings above section titles', ['eyCat', 'eyProd', 'eyRw', 'eyOffers', 'eyWhy', 'eyGal', 'eyContact', 'eyReviews']],
      ['Offer details page', ['offerEnded', 'offerPrice', 'youSave', 'offerCount', 'offerNow', 'offerOngoing', 'offerPeriod', 'offerList', 'offerIncl', 'offerDetails', 'enqOffer', 'lastDay', 'daysLeft', 'dayLeft', 'backBtn']],
      ['Messages', ['errName', 'errPhone', 'waOpening']],
      ['Customer reviews', ['reviewsTitle', 'writeReview', 'rvFormTitle', 'rvYourName', 'rvYourRating', 'rvYourText', 'rvSend', 'rvThanksPending', 'rvThanksLive', 'rvErrName', 'rvErrRating', 'rvErrText', 'rvErrLinks', 'rvErrLimit', 'rvErr', 'rvShopReply', 'rvMore', 'rvNone', 'rvCount', 'rvCount1']],
      ['Offers, gallery & reviews pages', ['viewAllOffers', 'offersAllTitle', 'totalOffers', 'productsIncluded', 'offerWhat', 'offerTotalProducts', 'specialPrice', 'totalLbl', 'closeBtn', 'seeMoreImg', 'totalImages', 'galAllTitle', 'seeAllReviews', 'totalReviews', 'rvAllTitle', 'productsWord']],
      ['New offer cards & offer page', ['of_view','of_items','of_inc','of_price','of_save','of_ends','of_d','of_h','of_m','of_s','of_from','of_till','of_terms','of_more','of_photos','of_enq','of_ended','of_soon']],
      ['“Leave the website?” box (visitor presses Back)', ['exitTitle', 'exitText', 'exitStay', 'exitGo', 'exitHint']],
      ['Products page', ['prodAllTitle', 'totalProducts', 'offerTap']],
      ['Other texts', ['photosSoon', 'emailLbl', 'rvAvg', 'backWeb', 'pdfLbl']]
    ];
    const NAME = { exitTitle: 'Box title', exitText: 'Box message', exitStay: 'Button: stay on the website', exitGo: 'Button: leave', exitHint: 'Small hint (press Back again)', prodAllTitle: 'All-products page title', totalProducts: 'Word “Total Products”', offerTap: 'Offer banner hint “Tap to see”', of_view: 'Offer card button', of_items: 'Word “items”', of_inc: 'Offer page: “What\'s inside” heading', of_price: 'Offer page: special price label', of_save: 'Offer page: “You save”', of_ends: 'Offer page: countdown title', of_d: 'Countdown: days', of_h: 'Countdown: hours', of_m: 'Countdown: minutes', of_s: 'Countdown: seconds', of_from: 'Offer starts label', of_till: 'Offer ends label', of_terms: 'Terms heading', of_more: 'Offer details heading', of_photos: 'Offer photos heading', of_enq: 'Offer WhatsApp button', of_ended: 'Offer ended message', of_soon: 'Offer starting soon message', rvAvg: 'Reviews: average label', backWeb: 'Back to website button', pdfLbl: 'PDF label', viewAllOffers: '“View All Offers” button', offersAllTitle: 'All Offers page title', totalOffers: '“Total Offers” label', productsIncluded: 'Offer card: products included – use {n}', offerWhat: 'Offer page: list heading', offerTotalProducts: 'Offer page: total products', specialPrice: 'Special price label', totalLbl: '“Total” (price label)', closeBtn: 'Close button', seeMoreImg: '“See More Images” button', totalImages: '“Total Images” label', galAllTitle: 'All images page title', seeAllReviews: '“See All Reviews” button', totalReviews: '“Total Reviews” label', rvAllTitle: 'All reviews page title', productsWord: '“Products” word', call: 'Call button', wa: 'WhatsApp button', visit: 'Visit store button', details: 'Product “details” button', enquire: 'Product “enquire” button', viewProducts: '“View all products” button', retailBtn: 'Retail products button', whBtn: 'Wholesale enquiry button', directions: 'Directions button', send: 'Send enquiry button', viewOffer: 'Offer “view details” button', all: '“All” filter', all2: '“All offers”', search: 'Search box hint', notFound: 'No products found', retail: 'Retail tag', wholesale: 'Wholesale tag', retailAv: 'Available in retail', wholesaleAv: 'Available in wholesale', askPrice: 'Price not set', oos: 'Out of stock', enqTitle: 'Enquiry window title', sendEnq: 'Enquiry form title', general: '“General” enquiry type', name: 'Name box', phone: 'Mobile box', msg: 'Message box', quick: 'Footer “Quick links”', hours: 'Store timings heading', address: 'Address heading', ctaT: 'Banner title', ctaS: 'Banner text', eyCat: 'Above Categories', eyProd: 'Above Products', eyRw: 'Above Retail & Wholesale', eyOffers: 'Above Offers', eyWhy: 'Above Why choose us', eyGal: 'Above Gallery', eyContact: 'Above Contact', eyReviews: 'Above Reviews', reviewsTitle: 'Reviews section title', photosSoon: 'Empty gallery message', emailLbl: 'Email heading (contact)', backBtn: 'Back button (offer page)', lastDay: 'Offer: last day', daysLeft: 'Offer: days left – use {n} for the number', dayLeft: 'Offer: 1 day left – use {n} for the number', offerEnded: 'Offer: ended notice', offerPrice: 'Offer: “Offer price”', youSave: 'Offer: “You save”', offerCount: 'Offer: number of products', offerNow: 'Offer: starts now', offerOngoing: 'Offer: no end date', offerPeriod: 'Offer: “Offer period”', offerList: 'Offer: products heading', offerIncl: 'Offer: “What’s included”', offerDetails: 'Offer: “Offer details”', enqOffer: 'Offer: enquire button', errName: 'Enquiry form: name missing', errPhone: 'Enquiry form: bad mobile number', waOpening: 'Message when WhatsApp opens', writeReview: 'Write-a-review button', rvFormTitle: 'Review window title', rvYourName: 'Review: name box', rvYourRating: 'Review: rating heading', rvYourText: 'Review: text box', rvSend: 'Review: submit button', rvThanksPending: 'Review: thanks (waits for approval)', rvThanksLive: 'Review: thanks (published at once)', rvErrName: 'Review: name missing', rvErrRating: 'Review: rating missing', rvErrText: 'Review: text too short', rvErrLinks: 'Review: links not allowed', rvErrLimit: 'Review: too many sent', rvErr: 'Review: could not send', rvShopReply: 'Review: “Reply from the shop”', rvMore: 'Review: show-more button', rvNone: 'Review: no reviews yet', rvCount: 'Review count – use {n}', rvCount1: 'Review count (one review)' };
    const L = C().site.labels || {};
    c.innerHTML = head('Website Text & Labels', 'Change the words on buttons, tags, forms and small headings. Leave a box empty to keep the original wording. Section titles are in Home Page Settings; menu names are in Menu & Sections.') +
      G.map(([t, keys]) => `<div class="card"><h3>${esc(t)}</h3>${keys.map(k => { const d = LBL[k], v = L[k] || ['', '']; return `<div class="lrow" data-k="${k}"><b>${esc(NAME[k] || k)}</b><div class="grid2"><div class="f"><label>Tamil</label><input data-ta value="${esc(v[0] || '')}" placeholder="${esc(d[0])}"></div><div class="f"><label>English</label><input data-en value="${esc(v[1] || '')}" placeholder="${esc(d[1])}"></div></div></div>`; }).join('')}</div>`).join('') +
      '<div class="savebar"><button class="btn gold" id="saveBtn">💾 Save texts</button><button type="button" class="btn out" data-viewsite>View website</button><button type="button" class="btn red" id="lb-reset">Reset all texts</button></div>';
    const collect = () => { const o = {}; $$('.lrow', c).forEach(r => { const ta = $('[data-ta]', r).value.trim(), en = $('[data-en]', r).value.trim(); if (ta || en) o[r.dataset.k] = [ta, en]; }); return o; };
    $('#saveBtn').onclick = async () => { C().site.labels = collect(); if (await persist()) toast('Saved – live on the website ✓'); };
    $('#lb-reset').onclick = async () => { if (!confirm('Put every text back to the original wording?')) return; C().site.labels = {}; if (await persist()) { toast('Reset – live on the website ✓'); render(); } };
  },
  prices(c) {
    const cats = C().categories, q0 = (sub.pq || '').toLowerCase(), cf = sub.pc || '';
    c.innerHTML = head('Price List', 'Quickly update price, MRP, unit and availability of all products. Press Save once at the bottom.') + `
    <div class="card"><div class="row"><input id="pl-q" placeholder="Search products…" value="${esc(sub.pq || '')}" style="flex:1;min-width:160px;border:1.5px solid var(--line);border-radius:12px;padding:9px 12px;font:inherit"><select id="pl-c" style="border:1.5px solid var(--line);border-radius:12px;padding:9px 12px;font:inherit"><option value="">All categories</option>${cats.map(x => `<option value="${esc(x.id)}" ${x.id === cf ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div></div>
    <div class="card tw"><table class="pl"><thead><tr><th>Product</th><th>Price ₹</th><th>MRP ₹</th><th>Unit</th><th>In stock</th><th>Show</th></tr></thead><tbody>
    ${C().products.map(p => `<tr data-pid="${esc(p.id)}" data-name="${esc((p.name + ' ' + (p.nameTa || '')).toLowerCase())}" data-cat="${esc(p.category)}"><td><b>${esc(p.name)}</b><br><small>${esc((cats.find(x => x.id === p.category) || {}).name || '')}</small></td><td><input type="number" min="0" step="any" data-f="price" value="${esc(p.price ?? '')}"></td><td><input type="number" min="0" step="any" data-f="mrp" value="${esc(p.mrp ?? '')}"></td><td><input data-f="unit" value="${esc(p.unit || '')}" placeholder="Each"></td><td><input type="checkbox" data-f="inStock" ${p.inStock !== false ? 'checked' : ''}></td><td><input type="checkbox" data-f="visible" ${p.visible !== false ? 'checked' : ''}></td></tr>`).join('') || '<tr><td colspan="6">No products yet</td></tr>'}</tbody></table></div>${saveBar('Save prices')}`;
    const filt = () => { const k = $('#pl-q').value.trim().toLowerCase(), cc = $('#pl-c').value; sub.pq = $('#pl-q').value; sub.pc = cc; $$('tr[data-pid]', c).forEach(r => r.style.display = (!k || r.dataset.name.includes(k)) && (!cc || r.dataset.cat === cc) ? '' : 'none'); };
    $('#pl-q').oninput = filt; $('#pl-c').onchange = filt; filt();
    $('#saveBtn').onclick = async () => {
      $$('tr[data-pid]', c).forEach(r => { const p = C().products.find(x => x.id === r.dataset.pid); if (!p) return; const g = f => $(`[data-f=${f}]`, r); p.price = g('price').value === '' ? null : Number(g('price').value); p.mrp = g('mrp').value === '' ? null : Number(g('mrp').value); p.unit = g('unit').value.trim(); p.inStock = g('inStock').checked; p.visible = g('visible').checked; });
      if (await persist()) toast('Prices saved – live on the website ✓');
    };
  },
  gallery(c) { galleryPage(c); },
  rw(c) { formPage(c, 'Retail & Wholesale Settings', 'Texts of the Retail Shopping and Wholesale Enquiry sections.', [{ group: 'site', fields: [['-', 'Retail / Wholesale tags on products'], ['showAvail', 'Show “Retail / Wholesale available” on product cards and product pages (off = hidden on the website and the product form)', 'bool'], ['-', 'Section heading'], ...pairs(['rwTitle', 'Section title'], ['rwSub', 'Section subtitle']), ['-', 'Retail Shopping'], ...pairs(['retailTitle', 'Retail title'], ['retail', 'Retail description', 'area']), ['retailPointsTa', 'Retail points – Tamil (one per line)', 'area'], ['retailPointsEn', 'Retail points – English (one per line)', 'area'], ['-', 'Wholesale Enquiry'], ...pairs(['wholesaleTitle', 'Wholesale title'], ['wholesale', 'Wholesale description', 'area']), ['wholesalePointsTa', 'Wholesale points – Tamil (one per line)', 'area'], ['wholesalePointsEn', 'Wholesale points – English (one per line)', 'area']] }]); },
  contact(c) { formPage(c, 'Contact Settings', 'Phone, WhatsApp, email, address, store timings and Google Map.', [{ group: 'shop', fields: [['phones', 'Phone numbers (one per line)', 'lines'], ['whatsapp', 'WhatsApp number with country code', 'text', 'Example: 919942875331'], ['email', 'Email'], ['address', 'Store address (one line per row)', 'lines'], ['hours', 'Store timings (one per line, use | between day and time)', 'lines', 'Example: Monday – Saturday | 9:00 AM – 8:30 PM'], ['mapQuery', 'Google Maps search text', 'text', 'Shop name + town. The map and Directions button use this.'], ['countryCode', 'Country code for phone and WhatsApp links (digits only)', 'text', 'India = 91. Numbers you type without a country code get this added so “tap to call” works.']] }, { group: 'site', fields: [['-', 'Contact section'], ['mapShow', 'Show the Google Map', 'bool', '', true], ...pairs(['contactTitle', 'Contact section title'], ['contactSub', 'Contact section subtitle'])] }]); },
  store(c) { formPage(c, 'Store Settings', 'Logo, shop name and basic details.', [{ group: 'site', fields: [['-', 'Shop logo'], ['logo', 'Logo image', 'img', 'Shown in the header, footer, loading screen and browser tab. Use a PNG with a transparent background – it is shown exactly as it is. Press Remove to go back to the Classix default logo.']] }, { group: 'shop', fields: [['name', 'Shop name (English)'], ['nameTa', 'Shop name (Tamil / தமிழ்)'], ['tagline', 'Shop tagline (English)'], ['city', 'City'], ['est', 'Established year'], ['estLabel', 'Word under the year (default EST.)'], ['gstin', 'GSTIN (optional)'], ['gstNote', 'GST note (optional)']] }]); },
  banner(c) {
    const DEFB = { festScale: 100, festBarOn: true, festAuto: 5, festBtnOn: true, festBtnTa: '', festBtnEn: '', festH: 0, festFont: 0, festTagFont: 0, festPriceFont: 0, festBtnFont: 0, festBtnPad: 0, festPicSize: 0, festQuality: 'auto', festSpeed: 100, festFxAmount: 7, festShine: true, festPulse: true, festFloat: true, festEntrance: true };
    const G = [
      { group: 'site', fields: [
        ['-', '① Banner, button and auto-slide'],
        ['festBarOn', 'Show the swipe offers banner at the top of the website (customers swipe left / right)', 'bool', null, true],
        ['festAuto', 'Slide to the next offer automatically every … seconds (0 = swipe only)', 'range', [0, 20, 1, ' s'], 5],
        ['festBtnOn', 'Show the button on every banner', 'bool', null, true],
        ['festBtnTa', 'Default button text – Tamil (empty = சலுகையைப் பார்க்க)'], ['festBtnEn', 'Default button text – English (empty = View offer)']] },
      { group: 'site', fields: [
        ['-', '② Sizes – move a slider, then scroll down to see the live preview (0 = automatic)'],
        ['festScale', 'OVERALL banner size – make everything smaller or bigger together (100% = recommended small size)', 'range', [60, 200, 5, ' %'], 100],
        ['festH', 'Banner height (0 = automatic)', 'range', [0, 400, 4, ' px'], 0],
        ['festFont', 'Title text size (0 = automatic)', 'range', [0, 48, 1, ' px'], 0],
        ['festTagFont', 'Short line text size (0 = automatic)', 'range', [0, 26, 1, ' px'], 0],
        ['festPriceFont', 'Price size (0 = automatic)', 'range', [0, 44, 1, ' px'], 0],
        ['festBtnFont', 'Button text size (0 = automatic)', 'range', [0, 28, 1, ' px'], 0],
        ['festBtnPad', 'Button height / thickness (0 = automatic)', 'range', [0, 30, 1, ' px'], 0],
        ['festPicSize', 'Round picture / emoji size (0 = automatic)', 'range', [0, 150, 2, ' px'], 0]] },
      { group: 'site', fields: [
        ['-', '③ Effects and speed – every effect is light and runs on the phone graphics chip, so it stays smooth'],
        ['festQuality', 'Smoothness mode', 'select', [['auto', 'Auto – full effects, lighter on weak phones (recommended)'], ['full', 'Full effects on every phone'], ['lite', 'Light – fewer effects, smoothest on old phones'], ['off', 'No animation at all']], 'auto'],
        ['festSpeed', 'Animation speed (100% = normal)', 'range', [40, 200, 10, ' %'], 100],
        ['festFxAmount', 'How many floating emojis / stars behind the text (0 = none)', 'range', [0, 12, 1, ''], 7],
        ['festShine', 'Shining light sweeping over the banner and button', 'bool', null, true],
        ['festPulse', 'Button, badge and “% OFF” sticker pulse', 'bool', null, true],
        ['festFloat', 'Picture / emoji floats and glows', 'bool', null, true],
        ['festEntrance', 'Text and button slide in when a new offer appears', 'bool', null, true]] }];
    const prev = `<div class="card" id="bnPrev"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><h3 style="margin:0">👁️ Live preview</h3><div class="row" style="gap:6px;flex-wrap:wrap"><button type="button" class="btn out sm" data-pvw="390">📱 Phone</button><button type="button" class="btn out sm" data-pvw="820">📟 Tablet</button><button type="button" class="btn out sm" data-pvw="100%">🖥️ Computer</button></div></div><div style="background:#efe6da;border-radius:12px;overflow:hidden;display:flex;justify-content:center;margin-top:10px"><iframe id="bnFrame" src="/?pv=1" title="Banner preview" style="border:0;width:390px;max-width:100%;height:240px;background:transparent;display:block"></iframe></div><p class="ps" style="margin:8px 0 0">The preview shows your saved offers. Every slider and switch above changes this preview instantly. Press <b>Save</b> (bottom) to publish. Banner texts, colours and buttons of each offer: Offers &amp; Festivals → open an offer → “⑦ Top swipe banner”.</p></div>`;
    formPage(c, 'Offers Banner Studio', 'Design the swipe banner at the top of your website: size, speed and effects, with a live preview.', G, prev + '<div class="card"><h3>Reset</h3><button type="button" class="btn red" id="bnReset">Reset the banner to the recommended settings</button></div>');
    c.querySelector('.card').insertAdjacentHTML('beforebegin', '<div style="margin:0 0 12px"><button type="button" class="btn out sm" id="goPrev">👁️ Go to the live preview ↓</button></div>');
    $('#goPrev', c).onclick = () => $('#bnPrev', c).scrollIntoView({ behavior: 'smooth', block: 'center' });
    const fr = $('#bnFrame', c); let q = 0;
    const all = () => { const o = {}; G.forEach((g, gi) => Object.assign(o, read($(`[data-g="${gi}"]`, c), g.fields))); return o; };
    const send = () => { try { fr.contentWindow.postMessage({ cxfest: all() }, location.origin); } catch { /* ignore */ } };
    const soon = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; send(); }); };
    c.addEventListener('input', soon); c.addEventListener('change', soon); fr.addEventListener('load', () => { send(); setTimeout(send, 400); });
    $$('[data-pvw]', c).forEach(b => b.onclick = () => { fr.style.width = b.dataset.pvw.endsWith('%') ? '100%' : b.dataset.pvw + 'px'; setTimeout(send, 150); });
    const onMsg = e => { if (e.origin !== location.origin || !e.data || typeof e.data.cxfestH !== 'number') return; const f = document.getElementById('bnFrame'); if (!f) { removeEventListener('message', onMsg); return; } if (e.data.cxfestH > 0) f.style.height = Math.min(520, e.data.cxfestH + 2) + 'px'; };
    addEventListener('message', onMsg);
    $('#bnReset', c).onclick = async () => { if (!confirm('Reset the banner sizes and effects to the recommended values?')) return; Object.assign(C().site, DEFB); if (await persist()) { toast('Banner reset – live on the website ✓'); render(); } };
  },
  display(c) {
    const DEF = { uiZoom: 100, uiHeroHeightM: 420, uiHeroHeightD: 600, uiHeroTitleM: 26, uiHeroTitleD: 54, uiLogo: 56, uiNameShow: true, uiFabLabel: false, offersHomeCount: 3, galleryHomeCount: 6, festBarOn: true, festAuto: 5, festBtnOn: true, uiBrandWrap: false, festH: null, festFont: null, festBtnFont: null, uiBrandFont: null, uiBrandTaFont: null, uiLangH: null, uiLangFont: null, uiMenuBtn: null, uiQnavH: null, uiQnavFont: null, uiAnnFont: null, uiAnnH: null, uiBtnH: null, uiBtnFont: null, uiBtnPadX: null, uiBtnRadius: null, uiCardBtnFont: null, uiCardBtnH: null, uiCardTitleFont: null, uiCardTextFont: null, uiPriceFont: null, uiSecTitleFont: null, uiFooterFont: null, reviewsHomeCount: 1, offerItemPrices: true, imgFit: 'contain', imgFitHero: 'contain', imgFitProducts: 'contain', imgFitGallery: 'contain', imgFitOffers: 'contain', imgFitAbout: 'contain', uiColsM: '2', uiColsD: '4', uiRatio: '1/1', uiCatIcon: 72, uiCatColsM: '2', uiGalColsM: '2', uiGalColsD: '4', uiSecPad: 56, uiRadius: 20, uiAnim: 'full', uiPageFx: 'zoom', uiGlow: true, glowBoxes: true, glowSecHero: true, glowSecFest: true, glowSecCategories: true, glowSecProducts: true, glowSecRw: true, glowSecOffers: true, glowSecWhy: true, glowSecStats: true, glowSecGallery: true, glowSecAbout: true, glowSecReviews: true, glowSecContact: true, glowSecFab: true, glowSecHeader: true, glowSecFooter: true, mouseOn: true, mouseStyle: 'soft', mouseSize: 300, mouseC1: '#e8c97a', mouseC2: '#ff9a3c', mouseOpacity: 100, mouseLag: 35, glowW: 2.5, glowSpeed: 1.6, glowArc: 30, uiColorBrown: '', uiColorBrown2: '', uiColorGold: '', uiColorGold2: '', uiColorCream: '' };
    const F = [
      ['-', 'Header – shop name, logo and the two side buttons'], ['uiBrandFont', 'Shop name size – English (px)', 'num', 'Leave empty = automatic'], ['uiBrandTaFont', 'Shop name size – Tamil (px)', 'num', 'Leave empty = automatic'], ['uiBrandWrap', 'Let a long shop name wrap onto two lines (instead of “…”)', 'bool'], ['uiLangH', 'Language button (த | EN) – height (px)', 'num', 'Leave empty = automatic'], ['uiLangFont', 'Language button – text size (px)', 'num', 'Leave empty = automatic'], ['uiMenuBtn', 'Menu button (☰) – size (px)', 'num', 'Leave empty = automatic'], ['uiQnavH', 'Quick menu pills under the header – height (px)', 'num', 'Leave empty = automatic'], ['uiQnavFont', 'Quick menu pills – text size (px)', 'num', 'Leave empty = automatic'], ['uiAnnFont', 'Top announcement text size (px)', 'num', 'Leave empty = automatic'], ['uiAnnH', 'Top announcement bar – box height (px)', 'num', 'Leave empty = automatic. Small = thin bar, big = tall bar'],
      ['-', 'Buttons (all buttons on the website)'], ['uiBtnH', 'Button height (px)', 'num', 'Leave empty = automatic'], ['uiBtnFont', 'Button text size (px)', 'num', 'Leave empty = automatic'], ['uiBtnPadX', 'Space inside buttons – left & right (px)', 'num', 'Leave empty = automatic'], ['uiBtnRadius', 'Button corner roundness (px)', 'num', 'Leave empty = automatic'], ['uiCardBtnFont', 'Product-card buttons (Details / Enquire) – text size (px)', 'num', 'Leave empty = automatic'], ['uiPdpBtnH', 'Product page: Call / Enquire / WhatsApp buttons – height (px) (all 3 are the same size)', 'num', 'Empty = 44'], ['uiPdpBtnFont', 'Product page: Call / Enquire / WhatsApp buttons – text size (px)', 'num', 'Empty = 13'], ['uiCardBtnH', 'Product-card buttons – height (px)', 'num', 'Leave empty = automatic'],
      ['-', 'Text sizes – cards, prices, titles, footer'], ['uiCardTitleFont', 'Product name size (px)', 'num', 'Leave empty = automatic'], ['uiCardTextFont', 'Product description size (px)', 'num', 'Leave empty = automatic'], ['uiPriceFont', 'Price size (px)', 'num', 'Leave empty = automatic'], ['uiSecTitleFont', 'Section heading size (px)', 'num', 'Leave empty = automatic'], ['uiFooterFont', 'Footer text size (px)', 'num', 'Leave empty = automatic'],
      ['-', 'Animations & effects'], ['uiAnim', 'Scroll animations', 'select', [['full', 'Full (recommended)'], ['light', 'Light (smoother on old phones)'], ['off', 'Off']]], ['uiScrollFx', 'Scroll effect style (how items appear while scrolling)', 'select', [['rise', 'Rise up & fade (default)'], ['zoom', 'Zoom in'], ['slide', 'Slide in from the sides'], ['bounce', 'Bouncy pop']], 'rise'], ['uiPageFx', 'How pages open & close (View details, Offers, Gallery, all sub pages)', 'select', [['zoom', '🔍 Zoom in – smooth open, smooth close (recommended)'], ['zoomout', '🔎 Zoom out (comes from big to normal)'], ['fade', '🌫️ Soft fade only'], ['rise', '⬆️ Rise up from the bottom'], ['drop', '⬇️ Drop down from the top'], ['slide', '➡️ Slide in from the right side'], ['flip', '🃏 Flip (3D tilt)']], 'zoom'], ['uiGlow', 'Glowing, shining button effects', 'bool'], ['glowBoxes', 'Running glow light round every box (ON / OFF)', 'bool'], ['glowC1', 'Glow colour 1', 'color', '#ff3b6b'], ['glowC2', 'Glow colour 2', 'color', '#ffb02e'], ['glowC3', 'Glow colour 3', 'color', '#3ddc84'], ['glowC4', 'Glow colour 4', 'color', '#3fb4ff'], ['glowC5', 'Glow colour 5 (set all 5 the same for a single colour)', 'color', '#a78bfa'], ['glowW', 'Glow line thickness', 'range', [1, 6, 0.5, ' px']], ['glowSpeed', 'Time for one round of the box (smaller = faster)', 'range', [0.6, 20, 0.1, ' s']], ['glowArc', 'Colour length: how much of the border is coloured (the rest stays white)', 'range', [5, 100, 5, ' %']],
      ['-', 'Glow light – choose the sections (tick = glow ON, untick = glow OFF for that section only)'], ['glowSecHero', 'Hero (top big picture): glowing buttons, floating lights', 'bool', '', true],['glowSecFest', 'Offers swipe banner (top of the website)', 'bool', '', true],['glowSecCategories', 'Categories section', 'bool', '', true],['glowSecProducts', 'Products section', 'bool', '', true],['glowSecRw', 'Retail & Wholesale section', 'bool', '', true],['glowSecOffers', 'Offers & Festivals section', 'bool', '', true],['glowSecWhy', 'Why Choose Us section', 'bool', '', true],['glowSecStats', 'Numbers / counters boxes', 'bool', '', true],['glowSecGallery', 'Shop Gallery section', 'bool', '', true],['glowSecAbout', 'About Our Store section', 'bool', '', true],['glowSecReviews', 'Customer Reviews section', 'bool', '', true],['glowSecContact', 'Contact section (boxes, form, buttons)', 'bool', '', true],['glowSecFab', 'Floating WhatsApp button', 'bool', '', true],['glowSecHeader', 'Header / menu', 'bool', '', true],['glowSecFooter', 'Footer', 'bool', '', true], ['-', 'Mouse light (laptop / PC only – the light that follows the mouse)'], ['mouseOn', 'Show the mouse light', 'bool', '', true], ['mouseStyle', 'Effect', 'select', [['soft', 'Soft glow'], ['ring', 'Glowing ring'], ['dot', 'Dot + ring'], ['trail', 'Colour trail (comet)'], ['spark', 'Sparkles']], 'soft'], ['mouseSize', 'Size', 'range', [40, 600, 10, ' px'], 300], ['mouseC1', 'Colour 1', 'color', '#e8c97a'], ['mouseC2', 'Colour 2 (ring edge, trail end, sparkles)', 'color', '#ff9a3c'], ['mouseOpacity', 'Brightness', 'range', [10, 100, 5, ' %'], 100], ['mouseLag', 'Smoothness (bigger = follows slower and silkier)', 'range', [0, 90, 5, ' %'], 35],
      ['-', 'Button colours (all buttons on the website)'], ['uiBtnGlass1', 'Hero / dark buttons (e.g. Contact Us) – colour 1', 'color', '#6b4631'], ['uiBtnGlass2', 'Hero / dark buttons – colour 2', 'color', '#3f2616'], ['uiBtnHover', 'Mouse-over glow colour', 'color', '#c99a2e'], ['uiBtnLine', 'Outline buttons (e.g. Details) – border & text colour', 'color', '#4a2f20'], ['uiBtnLineBg', 'Outline buttons – fill colour', 'color', '#fff8e6'],
      ['-', 'Brand colours (leave as is to keep the current look)'], ['uiColorBrown', 'Main dark colour (header text, buttons, footer)', 'color', '#4a2f20'], ['uiColorBrown2', 'Second dark colour', 'color', '#5c3d2e'], ['uiColorGold', 'Accent colour (gold)', 'color', '#b08a2e'], ['uiColorGold2', 'Light accent colour', 'color', '#e8c97a'], ['uiColorCream', 'Page background colour', 'color', '#faf6ef'],
      ['-', 'Whole page'], ['uiZoom', 'Overall size of all page content', 'range', [70, 130, 5, '%']], ['uiSecPad', 'Space between sections', 'range', [16, 140, 4, ' px']], ['uiRadius', 'Rounded corners', 'range', [0, 40, 2, ' px']],
      ['-', 'Logo & header'], ['uiLogo', 'Logo size', 'range', [28, 140, 2, ' px']], ['uiNameShow', 'Show the shop name in the header – ON by default, turns OFF only if you untick this', 'bool', '', true],
      ['-', 'Top banner (hero) – phones'], ['uiHeroHeightM', 'Minimum banner height on phones', 'range', [260, 800, 10, ' px']], ['uiHeroTitleM', 'Main title size on phones', 'range', [16, 56, 1, ' px']],
      ['-', 'Top banner (hero) – computers & tablets'], ['uiHeroHeightD', 'Minimum banner height on computers', 'range', [360, 900, 10, ' px']], ['uiHeroTitleD', 'Main title size on computers', 'range', [24, 96, 2, ' px']],
      ['-', 'Products'], ['uiColsM', 'Products per row on phones', 'select', [['1', '1 (large cards)'], ['2', '2 (recommended)']]], ['uiColsD', 'Products per row on computers', 'select', [['3', '3'], ['4', '4'], ['5', '5']]], ['uiRatio', 'Product photo shape', 'select', [['1/1', 'Square'], ['4/3', 'Wide'], ['3/4', 'Tall']]],
      ['-', 'Categories'], ['uiCatIcon', 'Category icon size', 'range', [40, 130, 2, ' px']], ['uiCatColsM', 'Categories per row on phones', 'select', [['2', '2'], ['3', '3']]],
      ['-', 'Shop gallery'], ['uiGalColsM', 'Gallery photos per row on phones', 'select', [['1', '1'], ['2', '2'], ['3', '3']]], ['uiGalColsD', 'Gallery photos per row on computers', 'select', [['3', '3'], ['4', '4'], ['5', '5']]],
      ['-', 'Home page lists  (0 = show all)'], ['offersHomeCount', 'How many offers to show on the home page', 'range', [0, 30, 1, '']], ['galleryHomeCount', 'How many shop photos to show first (rest open with “See More Images”)', 'range', [0, 60, 1, '']], ['reviewsHomeCount', 'How many reviews to show first (rest open with “See All Reviews”)', 'range', [0, 30, 1, '']], ['offerItemPrices', 'Offer page: also show each product’s price (off = names only, with total price)', 'bool', '', true], ['-', 'Photo display – choose for each area'], ['imgFitHero', 'Home banner / slider photos', 'select', [['contain', 'Show the FULL photo (nothing cut off)'], ['cover', 'Fill the box (edges may be cropped)']]], ['imgFitProducts', 'Product photos', 'select', [['contain', 'Show the FULL photo (nothing cut off)'], ['cover', 'Fill the box (edges may be cropped)']]], ['imgFitGallery', 'Shop gallery photos', 'select', [['contain', 'Show the FULL photo (nothing cut off)'], ['cover', 'Fill the box (edges may be cropped)']]], ['imgFitOffers', 'Offer photos', 'select', [['contain', 'Show the FULL photo (nothing cut off)'], ['cover', 'Fill the box (edges may be cropped)']]], ['imgFitAbout', 'About us photos', 'select', [['contain', 'Show the FULL photo (nothing cut off)'], ['cover', 'Fill the box (edges may be cropped)']]],
      ['-', 'WhatsApp button'], ['uiFabLabel', 'Show the words “WhatsApp Us” on the floating button on phones (off = small round button)', 'bool']
    ];
    formPage(c, 'Display & Sizes', 'Control the size and layout of everything on the customer website: header (shop name, logo, side buttons), buttons, cards, prices, footer. Fonts, text sizes and spacing are in Typography Settings. Press Save, then use Refresh Customer Website to see the result.', [{ group: 'site', fields: F }], '<div class="card"><h3>Reset</h3><button type="button" class="btn red" id="uiReset">Reset all sizes to the recommended values</button></div>');
    $('#uiReset').onclick = async () => { if (!confirm('Reset every size on this page to the recommended values?')) return; Object.assign(C().site, DEF); if (await persist()) { toast('Sizes reset – live on the website ✓'); render(); } };
  },
  social(c) {
    formPage(c, 'Social Media Settings', 'Links appear as icons in the footer. Leave empty to hide an icon. The WhatsApp group button appears on the website only while the switch below is ON and a valid invite link is saved. Press Save, then Refresh Customer Website.', [{ group: 'social', fields: [['facebook', 'Facebook page link', 'text', 'https://facebook.com/...'], ['instagram', 'Instagram link', 'text', 'https://instagram.com/...'], ['youtube', 'YouTube link', 'text', 'https://youtube.com/...'], ['website', 'Other website link', 'text', 'https://...'], ['-', 'WhatsApp group'], ['whatsappGroupOn', 'Show the WhatsApp group button & banner on the website (tick = ON, untick = OFF)', 'bool'], ['whatsappGroup', 'WhatsApp group invitation link', 'text', 'Paste the invite link from WhatsApp → Group info → Invite via link. It looks like https://chat.whatsapp.com/AbCdEfGhIjKlMn. Your link is kept even when the switch is OFF.'], ['whatsappGroupLabelTa', 'Join button text – Tamil / தமிழ்'], ['whatsappGroupLabelEn', 'Join button text – English'], ['whatsappGroupTitleTa', 'Banner heading – Tamil / தமிழ்'], ['whatsappGroupTitleEn', 'Banner heading – English'], ['whatsappGroupTextTa', 'Banner text – Tamil / தமிழ்', 'area'], ['whatsappGroupTextEn', 'Banner text – English', 'area']] }],
      '<div class="card"><h3>Test the group link</h3><p class="ps" style="margin-bottom:10px">Opens the link you typed above exactly as visitors will see it.</p><button type="button" class="btn out" id="waTest">Open WhatsApp group link</button></div>',
      { validate: b => { const so = b.social || {}; for (const k of ['facebook', 'instagram', 'youtube', 'website']) { const v = (so[k] || '').trim(); if (v && !/^https?:\/\/\S+$/i.test(v)) return `The ${k} link must start with https://`; } const g = (so.whatsappGroup || '').trim(); if (g && !WA_RE.test(g)) return 'The WhatsApp group link must look like https://chat.whatsapp.com/AbCdEfGhIjK (copy it from WhatsApp → Group info → Invite via link).'; so.whatsappGroup = g; return ''; } });
    $('#waTest').onclick = () => { const g = ($('[data-k=whatsappGroup]', c).value || '').trim(); if (!WA_RE.test(g)) return toast('Enter a valid link first: https://chat.whatsapp.com/…', true); window.open(g, '_blank', 'noopener,noreferrer'); };
  },
  backup(c) {
    setTimeout(() => cloudCard(c), 0); setTimeout(() => memCard(c), 0);
    c.innerHTML = head('Backup & Security', 'Keep your content safe and protect your admin account.') + `
    <div class="card"><h3>🖥️ Server memory (RAM)</h3><div id="memBox"><div class="empty">Checking…</div></div></div>
    <div class="card"><h3>☁️ Data safety &amp; always-awake</h3><div id="cloudBox"><div class="empty">Checking…</div></div></div>
    <div class="card"><h3>Change admin login</h3><p class="ps" style="margin-bottom:10px">You can sign in with <b>either Password 1 or Password 2</b>. Enter one current password, then change the username and/or either password. Leave a box empty to keep it. Each password needs 8+ characters with letters and numbers, and the two must be different.</p><div class="grid2"><div class="f"><label>Current password (1 or 2)</label>${pw('pw1', 'off')}</div><div class="f"><label>New username (optional)</label><input id="pwU" autocomplete="off" maxlength="40"></div><div class="f"><label>New password 1 (optional)</label>${pw('pw2', 'new-password')}</div><div class="f"><label>New password 2 (optional)</label>${pw('pw2b', 'new-password')}</div></div><button class="btn out" id="pwBtn">Change login</button></div>
    <div class="card"><h3>Full website backup (ZIP)</h3><p class="ps" style="margin-bottom:12px">Downloads EVERYTHING in one ZIP: shop details, offers, products, prices, gallery, reviews, all settings (social links, WhatsApp group switch, typography, menu, sizes), every uploaded photo/PDF, visitor statistics and saved content versions. Upload the same ZIP later (on this site or a brand-new copy) and the website comes back exactly as it was.</p><div class="f chk" style="margin-bottom:12px"><input type="checkbox" id="zipAuth"><label for="zipAuth">Also include / restore the admin login (username + password hashes). Tick this for a complete copy; keep the ZIP private.</label></div><div class="row"><button class="btn gold" id="zipExp">⬇ Download full backup (.zip)</button><label class="btn out" id="zipImpL">⬆ Restore full backup (.zip)<input type="file" id="zipImp" accept=".zip,application/zip,application/x-zip-compressed,application/octet-stream" hidden></label></div><div class="zprog" id="zipProg" hidden><div class="zp-top"><b id="zpTitle">…</b><span id="zpPct">0%</span></div><div class="zp-bar"><i id="zpFill"></i></div><div class="zp-sub" id="zpSub"></div><div class="zp-warn" id="zpWarn"></div><button type="button" class="btn red sm" id="zpCancel">✕ Cancel</button></div><p class="ps" style="margin-top:10px">Restore takes every valid file from the ZIP; wrong or damaged files are skipped automatically and never stop the restore. Before restoring, a safety copy of the current data is created. Without the tick above, restore keeps your current admin password. Store downloaded backups somewhere private.</p></div><div class="card"><h3>Content-only backup (JSON)</h3><p class="ps" style="margin-bottom:12px">For text, products and settings only; photos are not included in this small backup.</p><div class="row"><button class="btn out" id="exp">⬇ Export content (.json)</button><label class="btn out">⬆ Import content<input type="file" id="imp" accept=".json,application/json" hidden></label></div></div>
    <div class="card"><h3>Automatic backups</h3><p class="ps" style="margin-bottom:12px">A copy of the previous version is kept every time you save (latest 20 are kept). Restore one if something goes wrong. Big ZIP safety copies (made automatically before a restore) are listed here too – delete them to free space.</p><div id="bk">Loading…</div><div class="row" style="margin-top:10px"><button class="btn out sm" id="bkTrim">🧹 Keep only the latest 5 – delete the rest</button></div></div>
    <div class="card"><h3>Free up space</h3><p class="ps" style="margin-bottom:12px">Deletes uploaded photos that are not used anywhere (including in the automatic backups).</p><button class="btn out" id="clean">Delete unused photos</button></div>
    <div class="card"><h3>Sign out</h3><button class="btn red" id="out2">Sign out of this device</button></div>`;
    const dl = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
    $('#pwBtn').onclick = async () => { try { await api('/password', { method: 'POST', body: { current: $('#pw1').value, username: $('#pwU').value.trim(), next1: $('#pw2').value, next2: $('#pw2b').value } }); toast('Login details changed ✓'); ['pw1', 'pwU', 'pw2', 'pw2b'].forEach(i => $('#' + i).value = ''); } catch (ex) { toast(ex.message, true); } };
    $('#exp').onclick = async () => { try { const d = await api('/content'); dl('classix-home-needs-content.json', JSON.stringify(d, null, 2), 'application/json'); } catch (ex) { toast(ex.message, true); } };
    const zp = { box: $('#zipProg'), t: $('#zpTitle'), pct: $('#zpPct'), fill: $('#zpFill'), sub: $('#zpSub'), warn: $('#zpWarn'), cancel: $('#zpCancel') };
    let zMode = '', zAbort = null, zPoll = 0;
    const mb = n => (n / 1048576).toFixed(1) + ' MB';
    const zShow = (title, pct, sub, indet) => { zp.box.hidden = false; zp.t.textContent = title; zp.pct.textContent = indet ? '' : Math.round(pct) + '%'; zp.fill.style.width = (indet ? 100 : Math.max(2, Math.min(100, pct))) + '%'; zp.box.classList.toggle('indet', !!indet); zp.sub.textContent = sub || ''; };
    const zLock = on => { $('#zipExp').disabled = on; $('#zipImpL').classList.toggle('dis', on); zp.cancel.hidden = !on; };
    const zEnd = () => { clearInterval(zPoll); zPoll = 0; zMode = ''; zAbort = null; zLock(false); };
    const zWatch = title => { clearInterval(zPoll); zPoll = setInterval(async () => { try { const r = await fetch(BASE + '/api/backup/progress', { credentials: 'same-origin', cache: 'no-store', headers: { 'X-Requested-With': 'cx', 'X-Poll': '1' } }); const j = await r.json(); if (!j.active) return; if (j.total) zShow(title, j.done / j.total * 100, (j.phase || '') + ' · ' + j.done + ' / ' + j.total); else zShow(title, 0, j.phase || '', true); } catch { /* ignore */ } }, 500); };
    zp.cancel.onclick = async () => {
      if (zMode === 'restoring') { zp.cancel.disabled = true; zp.sub.textContent = 'Cancelling…'; try { await fetch(BASE + '/api/backup/cancel', { method: 'POST', credentials: 'same-origin', headers: { 'X-Requested-With': 'cx', 'Content-Type': 'application/json' }, body: '{}' }); } catch { /* ignore */ } }
      else if (zAbort) zAbort();
    };
    $('#zipExp').onclick = async () => {
      if (zMode) return; zMode = 'download'; zLock(true); zp.cancel.disabled = false; zp.warn.textContent = '';
      const ab = new AbortController(); zAbort = () => ab.abort();
      zShow('Preparing your backup…', 0, 'Collecting files', true); zWatch('Preparing your backup…');
      try {
        const r = await fetch(BASE + '/api/backup/export' + ($('#zipAuth').checked ? '?auth=1' : ''), { credentials: 'same-origin', cache: 'no-store', headers: { 'X-Requested-With': 'cx' }, signal: ab.signal });
        clearInterval(zPoll);
        if (!r.ok) { let j = {}; try { j = await r.json(); } catch { /* ignore */ } throw new Error(j.error || 'Backup download failed'); }
        const total = Number(r.headers.get('Content-Length')) || 0, rd = r.body && r.body.getReader ? r.body.getReader() : null, chunks = []; let got = 0;
        if (rd) { for (;;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); got += value.length; zShow('Downloading backup…', total ? got / total * 100 : 0, mb(got) + (total ? ' of ' + mb(total) : ''), !total); } }
        else { const ab2 = new Uint8Array(await r.arrayBuffer()); chunks.push(ab2); got = ab2.length; }
        const blob = new Blob(chunks, { type: 'application/zip' }), a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; const d = new Date(), z2 = n => String(n).padStart(2, '0');
        a.download = 'classix-home-needs-full-backup-' + d.getFullYear() + '-' + z2(d.getMonth() + 1) + '-' + z2(d.getDate()) + '_' + z2(d.getHours()) + '-' + z2(d.getMinutes()) + '-' + z2(d.getSeconds()) + '.zip'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 8000);
        zShow('Download complete ✓', 100, mb(got) + ' saved to your device'); toast('Full ZIP backup downloaded ✓');
      } catch (ex) { if (ex && ex.name === 'AbortError') { zShow('Download cancelled', 0, 'Nothing was changed.'); toast('Download cancelled'); } else { zShow('Download failed', 0, ex.message || 'Please try again'); toast(ex.message || 'Backup download failed', true); } }
      finally { zEnd(); }
    };
    $('#zipImp').onchange = async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f || zMode) return;
      if (!/\.zip$/i.test(f.name) && !/zip/i.test(f.type)) { toast('Please choose a ZIP backup file', true); return; }
      if (!confirm('Restore this ZIP?\n\nEvery valid file inside is restored. Wrong or damaged files are skipped automatically. A safety copy of your current data is saved first.' + ($('#zipAuth').checked ? '' : '\nYour current admin password stays unchanged.'))) return;
      zMode = 'uploading'; zLock(true); zp.cancel.disabled = false; zp.warn.textContent = '';
      const xhr = new XMLHttpRequest(); zAbort = () => xhr.abort();
      zShow('Uploading backup…', 0, '0 MB of ' + mb(f.size));
      const res = await new Promise(done => {
        xhr.open('POST', BASE + '/api/backup/restore' + ($('#zipAuth').checked ? '?auth=1' : '')); xhr.withCredentials = true;
        xhr.setRequestHeader('X-Requested-With', 'cx'); xhr.setRequestHeader('Content-Type', 'application/zip');
        xhr.upload.onprogress = ev => { if (ev.lengthComputable) zShow('Uploading backup…', ev.loaded / ev.total * 100, mb(ev.loaded) + ' of ' + mb(ev.total)); };
        xhr.upload.onload = () => { zMode = 'restoring'; zShow('Restoring your website…', 0, 'Reading the ZIP', true); zWatch('Restoring your website…'); };
        xhr.onload = () => { let j = {}; try { j = JSON.parse(xhr.responseText); } catch { /* ignore */ } done({ ok: xhr.status >= 200 && xhr.status < 300, j }); };
        xhr.onerror = () => done({ err: 'Network problem – please try again.' }); xhr.onabort = () => done({ aborted: true }); xhr.ontimeout = () => done({ err: 'The upload took too long.' });
        xhr.send(f);
      });
      clearInterval(zPoll);
      try {
        if (res.aborted) { zShow('Upload cancelled', 0, 'Nothing was changed.'); toast('Restore cancelled – nothing was changed'); }
        else if (res.err) { zShow('Restore failed', 0, res.err); toast(res.err, true); }
        else if (!res.ok) { const m = (res.j && res.j.error) || 'Restore failed'; zShow('Restore failed', 0, m); toast(m, true); }
        else if (res.j.cancelled) { zShow('Restore cancelled', 0, res.j.message); toast('Restore cancelled'); }
        else {
          zShow('Restore complete ✓', 100, res.j.message || ''); if (res.j.warnings && res.j.warnings.length) zp.warn.textContent = '⚠ ' + res.j.warnings.join('  ⚠ ');
          if (res.j.loggedOut) { toast(res.j.message); setTimeout(() => location.reload(), 3500); return; }
          C0 = res.j.content || await api('/content'); toast('Backup restored ✓'); setTimeout(() => { if (tab === 'backup') { const keep = zp.box.hidden; render(); } }, 6000);
        }
      } finally { zEnd(); }
    };
    $('#imp').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const d = JSON.parse(await f.text()); if (!d.shop || !d.site || !d.categories) throw new Error('This is not a content file'); if (!confirm('Replace ALL current website content with this file?')) return; d.v = C().v; C0 = d; if (await persist(true)) { toast('Imported – live on the website ✓'); render(); } else C0 = await api('/content'); } catch (ex) { toast(ex.message, true); } e.target.value = ''; };
    const loadBk = async () => { try { const r = await api('/backups'); const fz = b => b.size >= 1048576 ? (b.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b.size / 1024)) + ' KB';
      $('#bk').innerHTML = r.backups.length ? `<p class="ps">Total used by backups: <b>${fz({ size: r.total })}</b></p><div class="tw"><table><tbody>${r.backups.slice(0, 30).map(b => `<tr><td>${esc(new Date(b.time).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }))}${b.zip ? ' <small>(ZIP safety copy)</small>' : ''}</td><td>${fz(b)}</td><td>${b.zip ? '' : `<button class="btn out sm" data-restore="${esc(b.name)}">Restore</button> `}<button class="btn red sm" data-delbk="${esc(b.name)}">🗑</button></td></tr>`).join('')}</tbody></table></div>` : 'No backups yet – one is created the first time you save.';
      $$('[data-restore]', $('#bk')).forEach(b => b.onclick = async () => { if (!confirm('Restore this version? Your current content is backed up first.')) return; try { const x = await api('/restore', { method: 'POST', body: { name: b.dataset.restore } }); C0 = x.content; toast('Restored – live on the website ✓'); render(); } catch (ex) { toast(ex.message, true); } });
      $$('[data-delbk]', $('#bk')).forEach(b => b.onclick = async () => { if (!confirm('Delete this backup permanently?')) return; b.disabled = true; try { const x = await api('/backups/delete', { method: 'POST', body: { names: [b.dataset.delbk] } }); toast('Deleted – freed ' + (x.freed / 1048576).toFixed(1) + ' MB ✓'); loadBk(); } catch (ex) { b.disabled = false; toast(ex.message, true); } }); } catch (ex) { $('#bk').textContent = ex.message; } };
    $('#bkTrim').onclick = async () => { if (!confirm('Keep only the latest 5 backups and delete all older ones (and old ZIP safety copies)?')) return; try { const x = await api('/backups/delete', { method: 'POST', body: { keepLatest: 5 } }); toast(`Deleted ${x.removed} file(s), freed ${(x.freed / 1048576).toFixed(1)} MB ✓`); loadBk(); } catch (ex) { toast(ex.message, true); } };
    loadBk();
    $('#clean').onclick = async () => { try { const r = await api('/cleanup', { method: 'POST', body: {} }); toast(r.removed ? `Removed ${r.removed} unused photo(s), freed ${(r.bytes / 1048576).toFixed(1)} MB` : 'No unused photos found'); } catch (ex) { toast(ex.message, true); } };
    $('#out2').onclick = askSignOut;
  },
  home(c) {
    const T = [['hero', 'Hero'], ['sections', 'Category Title'], ['showcase', 'Product Showcase'], ['why', 'Why Choose Us'], ['about', 'About'], ['reviews', 'Reviews'], ['footer', 'WhatsApp Button']]; const cur = sub.home || 'hero';
    c.innerHTML = head('Home Page Settings', 'Edit every text and photo of the website. No code needed – press Save and it updates.') + tabsBar('ht', T, cur) + '<div id="hb"></div>';
    $$('#ht button').forEach(b => b.onclick = () => { sub.home = b.dataset.s; render(); });
    const hb = $('#hb');
    if (cur === 'hero') formPage(hb, null, null, [{ group: 'site', fields: [['-', 'Hero heading'], ...pairs(['heroTag', 'Small tag above title']), ['heroTitleTa', 'Main hero title – Tamil / தமிழ்', 'area'], ['heroTitleEn', 'Main hero title – English', 'area'], ...pairs(['heroSub', 'Subtitle']), ...pairs(['promo', 'Promotional text']), ...pairs(['storeTagline', 'Store tagline']), ['-', 'Hero buttons'], ...[1, 2, 3].flatMap(n => [[`btn${n}TextTa`, `Button ${n} text – Tamil`], [`btn${n}TextEn`, `Button ${n} text – English`], [`btn${n}Link`, `Button ${n} link`, 'text', '#products  #rw  #contact  #gallery  or https://… or tel:+91…']])] }], '', { slides: true });
    else if (cur === 'sections') formPage(hb, null, null, [{ group: 'site', fields: pairs(['categoriesTitle', 'Category section title'], ['categoriesSub', 'Category section subtitle']) }]);
    else if (cur === 'showcase') {
      hb.innerHTML = `<div id="fw"></div><div class="card"><h3>Featured products (shown first)</h3><p class="hint">Tick the products you want shown first in the Product Showcase.</p>${C().products.map(p => `<div class="f chk"><input type="checkbox" data-fp="${p.id}" id="f${p.id}" ${p.featured ? 'checked' : ''}><label for="f${p.id}">${esc(p.name)} <small>${esc(p.nameTa || '')}</small></label></div>`).join('')}<button class="btn gold" id="fpSave">💾 Save featured products</button></div><div class="card"><h3>Show on home page (pick products)</h3><p class="hint">Tick the products to show on the home page. Works when Products › “Which products show on the HOME page?” = only ticked products.</p>${C().products.map(p => `<div class="f chk"><input type="checkbox" data-hp="${p.id}" id="h${p.id}" ${p.onHome ? 'checked' : ''}><label for="h${p.id}">${esc(p.name)} <small>${esc(p.nameTa || '')}</small></label></div>`).join('')}<button class="btn gold" id="hpSave">💾 Save home page products</button></div>`;
      formPage($('#fw'), null, null, [{ group: 'site', fields: [...pairs(['productsTitle', 'Product showcase title'], ['productsSub', 'Description']), ['-', 'Tamil product names'], ['showProdTa', 'Show Tamil product names on the website (on cards and product pages). Each product also has its own switch in its edit page.', 'bool', '', true], ['-', 'Products on the home page'], ['productsHomeCount', 'How many products to show on the home page first (0 = show all). The rest open on the “View All Products” page.', 'range', [0, 60, 1, ''], 8]] }]);
      $('#hpSave').onclick = async () => { C().products.forEach(p => p.onHome = $(`[data-hp="${p.id}"]`).checked); await persist(); toast('Saved ✓'); };
      $('#fpSave').onclick = async () => { C().products.forEach(p => p.featured = $(`[data-fp="${p.id}"]`).checked); await persist(); toast('Saved ✓'); };
    }
    else if (cur === 'why') listPage(hb, { lists: [{ key: 'why', title: 'Why Choose Us points', fields: WHY_F, titleFn: it => it.titleEn || 'Point', add: 'Add point', blank: { icon: '⭐' } }, { key: 'stats', title: 'Numbers (animated counters)', fields: STAT_F, titleFn: it => it.en || 'Number', add: 'Add number', blank: {} }, { key: 'strips', title: 'Scrolling highlights strip', fields: STRIP_F, titleFn: it => it.en || 'Highlight', add: 'Add highlight', blank: {} }], extra: [{ group: 'site', fields: pairs(['whyTitle', 'Section title'], ['whySub', 'Section subtitle']) }] });
    else if (cur === 'about') formPage(hb, null, null, [{ group: 'site', fields: [...pairs(['aboutTitle', 'About title']), ['aboutTa', 'About content – Tamil / தமிழ்', 'area'], ['aboutEn', 'About content – English', 'area'], ['aboutImage', 'About photo', 'img'], ['-', 'The “EST. year” badge on the photo (e.g. 2018 EST.)'], ['aboutEstOn', 'Show the EST badge', 'bool', '', true], ['aboutEstX', 'Badge position – LEFT (0) ↔ RIGHT (100)', 'range', [0, 100, 1, ' %'], 3], ['aboutEstY', 'Badge position – TOP (0) ↕ BOTTOM (100)', 'range', [0, 100, 1, ' %'], 97], ['aboutEstSize', 'Badge size – smaller ↔ bigger', 'range', [40, 220, 5, ' %'], 100]] }]);
    else if (cur === 'reviews') { C().testimonials = C().testimonials || []; listPage(hb, { lists: [{ key: 'testimonials', title: 'Customer reviews', fields: TESTI_F, titleFn: it => it.name || 'Review', add: 'Add review', blank: {}, top: true }], hint: 'Use real customer words only. The review you add last is shown first. Remove all reviews to hide this section.' }); }
    else formPage(hb, null, null, [{ group: 'site', fields: [['-', 'Floating WhatsApp button'], ['waButton', 'Show WhatsApp button on the website', 'bool'], ['waButtonMode', 'The floating WhatsApp button opens', 'select', [['contact', 'A chat with the shop (number in Contact Settings)'], ['group', 'The WhatsApp group (link in Social Media Settings)']]], ['waLabel', 'Button label'], ['waPos', 'Button side', 'select', [['right', 'Right'], ['left', 'Left']]], ['waSize', 'Button size', 'range', [44, 84, 2, ' px']], ['waBottom', 'Height from the bottom', 'range', [8, 160, 2, ' px']], ['waSide', 'Distance from the screen edge', 'range', [4, 60, 2, ' px']], ['waAutoHide', 'Hide the button while scrolling on phones (off = always visible)', 'bool'], ['waMessage', 'Preset message', 'area']] }]);
  }
};

const WA_RE = /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]{10,40}\/?(\?[^\s#]*)?$/;
/* generic pages */
function formPage(c, title, subt, groups, extraHtml = '', opts = {}) {
  const slides = opts.slides ? C().slides.map(x => ({ ...x })) : null;
  c.innerHTML = (title ? head(title, subt) : '') + groups.map((g, gi) => `<div class="card" data-g="${gi}"><div class="grid2">${form(g.fields, C()[g.group], 'g' + gi)}</div></div>`).join('') + (slides ? '<div class="card"><h3>Hero photo slides</h3><p class="hint">These photos / videos slide automatically behind the hero text. Up to 6. A video plays muted in a loop until the next slide.</p><div id="sl"></div></div>' : '') + extraHtml + saveBar();
  $$('.grid2', c).forEach(wide); $$('.grid2 h3', c).forEach(h => h.style.gridColumn = '1/-1');
  let sync;
  const draw = () => { if (!slides) return; $('#sl', c).innerHTML = listEditor('slides', SLIDE_F, slides, (it, i) => 'Slide ' + (i + 1), 'Add slide'); sync = bindList(c, 'slides', SLIDE_F, slides, {}, draw); };
  draw();
  $('#saveBtn', c).onclick = async () => {
    const body = {}; groups.forEach((g, gi) => { body[g.group] = { ...(body[g.group] || {}), ...read($(`[data-g="${gi}"]`, c), g.fields) }; });
    if (opts.validate) { const err = opts.validate(body); if (err) return toast(err, true); }
    if (slides) { body.slides = sync(); if (body.slides.some(s => !s.image)) return toast('Every slide needs a photo or video', true); }
    await saveContent(body);
  };
}
function listPage(c, o) {
  const lists = o.lists.map(l => ({ ...l, items: (C()[l.key] || []).map(x => ({ ...x })) })); const syncs = {};
  c.innerHTML = (o.title ? head(o.title, o.sub) : '') + (o.top || '') + (o.hint ? `<div class="hint">${esc(o.hint)}</div>` : '') + (o.extra || []).map((g, gi) => `<div class="card" data-g="${gi}"><div class="grid2">${form(g.fields, C()[g.group], 'x' + gi)}</div></div>`).join('') + lists.map(l => `<div class="card"><h3>${esc(l.title || 'Items')}</h3><div id="L-${l.key}"></div></div>`).join('') + saveBar();
  $$('.grid2', c).forEach(wide);
  const draw = l => { $('#L-' + l.key, c).innerHTML = listEditor(l.key, l.fields, l.items, l.titleFn, l.add, l.top); syncs[l.key] = bindList(c, l.key, l.fields, l.items, l.blank, () => draw(l), l.top); };
  lists.forEach(draw);
  if (o.onTop) o.onTop(c, { syncs, lists, draw });
  $('#saveBtn', c).onclick = async () => { const body = {}; (o.extra || []).forEach((g, gi) => { body[g.group] = { ...(body[g.group] || {}), ...read($(`[data-g="${gi}"]`, c), g.fields) }; }); lists.forEach(l => body[l.key] = syncs[l.key]()); await saveContent(body); };
}

/* gallery management */
function galleryPage(c) {
  let items = C().gallery.map(x => ({ ...x })), gcats = C().galleryCategories.map(x => ({ ...x }));
  const sync = () => { $$('#gGrid .item', c).forEach(el => { const i = +el.dataset.i; items[i] = { ...items[i], title: $('[data-k=title]', el).value, description: $('[data-k=description]', el).value, category: $('[data-k=category]', el).value, visible: $('[data-k=visible]', el).checked }; }); };
  const syncCats = () => { gcats = $$('#gcats .item', c).map(el => ({ id: el.dataset.id, ...read(el, [['name'], ['ta']]) })); };
  const draw = () => {
    c.innerHTML = head('Gallery Management', 'Upload, edit, reorder, hide or delete shop photos. The photo you add last is shown first on the website.') +
    `<div class="card"><h3>Upload photos</h3><div class="row">${picker('gal', true, true)}<span id="gMsg" style="color:var(--muted)"></span></div></div>
    <div class="card" id="gtext"><h3>Gallery section text</h3><div class="grid2">${form(pairs(['galleryTitle', 'Gallery title'], ['galleryDesc', 'Gallery description', 'area']), C().site, 'gt')}</div></div>
    <div class="card"><h3>Gallery categories <small style="font-weight:400;color:var(--muted)">(filter buttons)</small></h3><div id="gcats">${gcats.map(g => `<div class="item" data-id="${esc(g.id)}"><div class="grid2"><div class="f"><label>English name</label><input data-k="name" value="${esc(g.name)}"></div><div class="f"><label>Tamil name</label><input data-k="ta" value="${esc(g.ta)}"></div></div><button class="btn red sm" data-gcdel>Delete</button></div>`).join('')}</div><button class="btn out" id="gcAdd">+ Add category</button></div>
    <h3 style="margin:18px 0 10px;color:var(--brown)">Photos (${items.length})</h3>
    <div class="gal" id="gGrid">${items.map((g, i) => `<div class="item" data-i="${i}"><div class="pv ${g.visible === false ? 'off' : ''}" ${css(g.url)}><em>${i + 1}</em></div>
      <div class="f"><label>Title</label><input data-k="title" value="${esc(g.title)}"></div><div class="f"><label>Description</label><textarea data-k="description" style="min-height:60px">${esc(g.description)}</textarea></div>
      <div class="f"><label>Category</label><select data-k="category"><option value="">— none —</option>${gcats.map(x => `<option value="${esc(x.id)}" ${x.id === g.category ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      <div class="f chk"><input type="checkbox" data-k="visible" id="gv${i}" ${g.visible !== false ? 'checked' : ''}><label for="gv${i}">Show on website</label></div>
      <div class="row"><button class="btn out ic" data-mv="-9999" title="Move to the top">⤒</button><button class="btn out ic" data-mv="-1">↑</button><button class="btn out ic" data-mv="1">↓</button><label class="btn out sm">Replace<input type="file" accept="image/*,.heic,.heif,.pdf,application/pdf" hidden data-rep></label><button class="btn red sm" data-del>Delete</button></div></div>`).join('')}</div>${saveBar('Save gallery')}`;
    $$('.grid2', c).forEach(wide);
    const gUpH = async e => { const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return; sync(); syncCats(); $('#gMsg').textContent = `Uploading ${fs.length} file(s)…`; const rs = await uploadMany(fs, false, true); const add = []; rs.forEach((r, i) => { if (r.url) add.push({ id: '', url: r.url, title: '', description: '', category: '', visible: true }); else toast(fs[i].name + ': ' + r.error.message, true); }); items.unshift(...add); draw(); if (add.length) toast(add.length + ' photo / video(s) added at the top – press Save gallery'); };
    $$('[data-pick=gal]', c).forEach(inp => inp.onchange = gUpH);
    $('#gcAdd').onclick = () => { sync(); syncCats(); gcats.push({ id: uid('c'), name: 'New category', ta: '' }); draw(); };
    $$('[data-gcdel]', c).forEach(b => b.onclick = () => { sync(); syncCats(); gcats.splice($$('#gcats .item').indexOf(b.closest('.item')), 1); draw(); });
    $('#gGrid').addEventListener('cx-reorder', e => { sync(); const { from, to } = e.detail; if (from < 0 || from >= items.length) return; const [x] = items.splice(from, 1); items.splice(Math.max(0, Math.min(to, items.length)), 0, x); draw(); });
    $('#gGrid').addEventListener('cx-vurl', e => { const it = e.target.closest('.item'); if (it && items[+it.dataset.i]) items[+it.dataset.i].url = e.detail.url; });
    $('#gGrid').onclick = e => { const it = e.target.closest('.item'); if (!it) return; const i = +it.dataset.i; sync();
      if (e.target.closest('[data-del]')) { if (!confirm('Delete this photo?')) return; items.splice(i, 1); draw(); }
      const mv = e.target.closest('[data-mv]'); if (mv) { const d = +mv.dataset.mv; if (d === -9999) { if (i === 0) return; const [x] = items.splice(i, 1); items.unshift(x); } else { const j = i + d; if (j < 0 || j >= items.length) return; [items[i], items[j]] = [items[j], items[i]]; } draw(); } };
    $$('[data-rep]', c).forEach(inp => inp.onchange = async () => { if (!inp.files[0]) return; const i = +inp.closest('.item').dataset.i; sync(); try { items[i].url = await upload(inp.files[0]); inp.value = ''; draw(); toast('Photo replaced – press Save gallery'); } catch (ex) { toast(ex.message, true); } });
    $('#saveBtn').onclick = async () => { sync(); syncCats(); const site = read($('#gtext'), pairs(['galleryTitle', 'x'], ['galleryDesc', 'x']).map(f => [f[0]])); if (await saveContent({ galleryCategories: gcats, gallery: items, site })) { items = C().gallery.map(x => ({ ...x })); gcats = C().galleryCategories.map(x => ({ ...x })); draw(); } };
  };
  draw();
}

/* ---------- English -> Tamil (transliteration: the SOUND is written in Tamil letters) ---------- */
const TL_DICT = {
  plastic: 'பிளாஸ்டிக்', steel: 'ஸ்டீல்', box: 'பாக்ஸ்', boxes: 'பாக்ஸ்', set: 'செட்', sets: 'செட்', of: 'ஆஃப்', with: 'வித்', and: 'அண்ட்', lid: 'லிட்', lids: 'லிட்', bucket: 'பக்கெட்', basket: 'பாஸ்கெட்', jar: 'ஜார்', jars: 'ஜார்', food: 'ஃபுட்', storage: 'ஸ்டோரேஜ்', container: 'கண்டெய்னர்', containers: 'கண்டெய்னர்', bottle: 'பாட்டில்', bottles: 'பாட்டில்', water: 'வாட்டர்', flask: 'ஃப்ளாஸ்க்', insulated: 'இன்சுலேட்டட்', printed: 'பிரிண்டட்', plain: 'பிளெயின்', colour: 'கலர்', color: 'கலர்', colours: 'கலர்ஸ்', colors: 'கலர்ஸ்', airtight: 'ஏர்டைட்', multi: 'மல்டி', hair: 'ஹேர்', clip: 'கிளிப்', clips: 'கிளிப்ஸ்', fancy: 'ஃபேன்சி', assorted: 'அசார்ட்டட்', photo: 'போட்டோ', frame: 'ஃப்ரேம்', gift: 'கிஃப்ட்', gifts: 'கிஃப்ட்ஸ்', toy: 'டாய்', toys: 'டாய்ஸ்', kitchen: 'கிச்சன்', home: 'ஹோம்', needs: 'நீட்ஸ்', classix: 'கிளாசிக்ஸ்', classic: 'கிளாசிக்', lunch: 'லஞ்ச்', tiffin: 'டிஃபன்', plate: 'பிளேட்', plates: 'பிளேட்ஸ்', bowl: 'பவுல்', bowls: 'பவுல்ஸ்', cup: 'கப்', cups: 'கப்ஸ்', glass: 'கிளாஸ்', glasses: 'கிளாஸ்', spoon: 'ஸ்பூன்', spoons: 'ஸ்பூன்', fork: 'ஃபோர்க்', knife: 'நைஃப்', tray: 'ட்ரே', tub: 'டப்', mug: 'மக்', can: 'கேன்', bag: 'பேக்', bags: 'பேக்ஸ்', chair: 'சேர்', table: 'டேபிள்', stool: 'ஸ்டூல்', rack: 'ராக்', stand: 'ஸ்டாண்ட்', organizer: 'ஆர்கனைசர்', organiser: 'ஆர்கனைசர்', hanger: 'ஹேங்கர்', mat: 'மேட்', brush: 'பிரஷ்', broom: 'ப்ரூம்', mop: 'மாப்', dustbin: 'டஸ்ட்பின்', bin: 'பின்', soap: 'சோப்', pot: 'பாட்', pan: 'பேன்', cooker: 'குக்கர்', kettle: 'கெட்டில்', strainer: 'ஸ்ட்ரெய்னர்', grater: 'கிரேட்டர்', peeler: 'பீலர்', cutter: 'கட்டர்', board: 'போர்டு', roll: 'ரோல்', small: 'ஸ்மால்', medium: 'மீடியம்', large: 'லார்ஜ்', big: 'பிக்', mini: 'மினி', pack: 'பேக்', packs: 'பேக்ஸ்', pcs: 'பீஸ்', pc: 'பீஸ்', piece: 'பீஸ்', pieces: 'பீஸ்', dozen: 'டஜன்', new: 'நியூ', offer: 'ஆஃபர்', stationery: 'ஸ்டேஷனரி', pen: 'பேனா', pencil: 'பென்சில்', notebook: 'நோட்புக்', school: 'ஸ்கூல்', drawer: 'டிராயர்', unbreakable: 'அன்பிரேக்கபிள்', handle: 'ஹேண்டில்', organize: 'ஆர்கனைஸ்', multipurpose: 'மல்டிபர்ப்பஸ்', compartment: 'காம்பார்ட்மென்ட்', tool: 'டூல்', tools: 'டூல்ஸ்', transparent: 'டிரான்ஸ்பரன்ட்', round: 'ரவுண்ட்', square: 'ஸ்கொயர்', rectangle: 'ரெக்டாங்கிள்', double: 'டபுள்', single: 'சிங்கிள்', red: 'ரெட்', blue: 'புளூ', green: 'கிரீன்', yellow: 'எல்லோ', white: 'வைட்', black: 'பிளாக்', pink: 'பிங்க்', brown: 'பிரவுன்', gold: 'கோல்டு', silver: 'சில்வர்', rice: 'ரைஸ்', oil: 'ஆயில்', tea: 'டீ', coffee: 'காபி', milk: 'மில்க்', salt: 'சால்ட்', sugar: 'சுகர்', spice: 'ஸ்பைஸ்', masala: 'மசாலா', idli: 'இட்லி', dosa: 'தோசை', chapati: 'சப்பாத்தி', roti: 'ரொட்டி', pooja: 'பூஜை', puja: 'பூஜை', doll: 'டால்', car: 'கார்', ball: 'பால்', game: 'கேம்', games: 'கேம்ஸ்', kids: 'கிட்ஸ்', baby: 'பேபி', ladies: 'லேடீஸ்', gents: 'ஜென்ட்ஸ்', wall: 'வால்', clock: 'கிளாக்', lamp: 'லேம்ப்', light: 'லைட்', flower: 'ஃப்ளவர்', vase: 'வாஸ்', pot: 'பாட்', decor: 'டெகர்', decoration: 'டெகரேஷன்', home: 'ஹோம்', house: 'ஹவுஸ்', shop: 'ஷாப்', store: 'ஸ்டோர்', sale: 'சேல்', discount: 'டிஸ்கவுண்ட்', festival: 'ஃபெஸ்டிவல்', special: 'ஸ்பெஷல்', combo: 'காம்போ', free: 'ஃப்ரீ', buy: 'பை', get: 'கெட்', off: 'ஆஃப்', day: 'டே', days: 'டேஸ்', wholesale: 'ஹோல்சேல்', retail: 'ரீடெய்ல்', enquire: 'என்கொயரி', now: 'நவ்', view: 'வியூ', details: 'டீட்டெயில்ஸ்', all: 'ஆல்', products: 'ப்ராடக்ட்ஸ்', product: 'ப்ராடக்ட்', categories: 'கேட்டகிரீஸ்', category: 'கேட்டகரி', offers: 'ஆஃபர்ஸ்', gallery: 'கேலரி', about: 'அபௌட்', contact: 'காண்டாக்ட்', us: 'அஸ்', the: 'தி', a: 'அ', in: 'இன்', for: 'ஃபார்', to: 'டு', on: 'ஆன்', my: 'மை', your: 'யுவர்', our: 'அவர்', best: 'பெஸ்ட்', quality: 'குவாலிட்டி', price: 'பிரைஸ்', low: 'லோ', high: 'ஹை', top: 'டாப்', good: 'குட்', easy: 'ஈசி', clean: 'கிளீன்', cleaning: 'கிளீனிங்', cover: 'கவர்', covers: 'கவர்ஸ்', cloth: 'கிளாத்', towel: 'டவல்', napkin: 'நாப்கின்', holder: 'ஹோல்டர்', dispenser: 'டிஸ்பென்சர்', sprayer: 'ஸ்பிரேயர்', spray: 'ஸ்பிரே', ml: 'மி.லி', kg: 'கிலோ', gm: 'கிராம்', gms: 'கிராம்', l: 'லிட்டர்', ltr: 'லிட்டர்', cm: 'செ.மீ', mm: 'மி.மீ', inch: 'இன்ச்', w: 'வாட்', v: 'வோல்ட்',
  abdul: 'அப்துல்', khader: 'காதர்', kader: 'காதர்', mohamed: 'முகமது', mohammed: 'முகமது', muhammad: 'முகமது', ahmed: 'அகமது', ali: 'அலி', hussain: 'உசேன்', ibrahim: 'இப்ராஹிம்', ismail: 'இஸ்மாயில்', kumar: 'குமார்', raja: 'ராஜா', murugan: 'முருகன்', selvam: 'செல்வம்', ravi: 'ரவி', mani: 'மணி', natham: 'நத்தம்', madurai: 'மதுரை', tamil: 'தமிழ்', nadu: 'நாடு', india: 'இந்தியா'
};
/* extra everyday shop words (only added when the word is not already in the list above) */
{ const X = { order: 'ஆர்டர்', now: 'நவ்', call: 'கால்', visit: 'விசிட்', store: 'ஸ்டோர்', shop: 'ஷாப்', office: 'ஆபிஸ்', for: 'ஃபார்', good: 'குட்', strong: 'ஸ்ட்ராங்', best: 'பெஸ்ட்', new: 'நியூ', offer: 'ஆஃபர்', offers: 'ஆஃபர்ஸ்', price: 'பிரைஸ்', quality: 'குவாலிட்டி', home: 'ஹோம்', kitchen: 'கிச்சன்', gift: 'கிஃப்ட்', gifts: 'கிஃப்ட்ஸ்', toy: 'டாய்', toys: 'டாய்ஸ்', school: 'ஸ்கூல்', bag: 'பேக்', bottle: 'பாட்டில்', cooker: 'குக்கர்', idli: 'இட்லி', frame: 'ஃபிரேம்', photo: 'போட்டோ', big: 'பிக்', small: 'ஸ்மால்', large: 'லார்ஜ்', lunch: 'லஞ்ச்', great: 'கிரேட்', all: 'ஆல்', day: 'டே', free: 'ஃப்ரீ', delivery: 'டெலிவரி', retail: 'ரீடெயில்', wholesale: 'ஹோல்சேல்', details: 'டீடெய்ல்ஸ்', view: 'வியூ', more: 'மோர்', contact: 'காண்டாக்ட்', us: 'அஸ்', whatsapp: 'வாட்ஸ்அப்', enquire: 'என்கொயர்', enquiry: 'என்கொயரி', stock: 'ஸ்டாக்', available: 'அவைலபிள்', product: 'ப்ராடக்ட்', products: 'ப்ராடக்ட்ஸ்', about: 'அபௌட்', reviews: 'ரிவியூஸ்', gallery: 'கேலரி', welcome: 'வெல்கம்', the: 'தி', your: 'யுவர்', our: 'அவர்', you: 'யூ', are: 'ஆர்', from: 'ஃப்ரம்', to: 'டு', in: 'இன்', at: 'அட்', on: 'ஆன்', a: 'ஏ', office_: '' }; for (const w in X) if (X[w] && !(w in TL_DICT)) TL_DICT[w] = X[w]; }
const TL_CONS = [['tch', 'ச்ச'], ['sch', 'ஸ்க'], ['sh', 'ஷ'], ['ch', 'ச'], ['th', 'த'], ['ph', 'ஃப'], ['kh', 'க'], ['gh', 'க'], ['ck', 'க'], ['ng', 'ங'], ['qu', 'க்வ'], ['wh', 'வ'], ['dg', 'ஜ'], ['b', 'ப'], ['c', 'க'], ['d', 'ட'], ['f', 'ஃப'], ['g', 'க'], ['h', 'ஹ'], ['j', 'ஜ'], ['k', 'க'], ['l', 'ல'], ['m', 'ம'], ['n', 'ன'], ['p', 'ப'], ['q', 'க'], ['r', 'ர'], ['s', 'ஸ'], ['t', 'ட'], ['v', 'வ'], ['w', 'வ'], ['x', 'க்ஸ'], ['z', 'ஜ'], ['y', 'ய']];
const TL_VOW = [['eau', 'ோ', 'ஓ'], ['ee', 'ீ', 'ஈ'], ['oo', 'ூ', 'ஊ'], ['ea', 'ீ', 'ஈ'], ['ai', 'ே', 'ஏ'], ['ay', 'ே', 'ஏ'], ['ey', 'ே', 'ஏ'], ['ou', 'ௌ', 'ஔ'], ['ow', 'ௌ', 'ஔ'], ['oa', 'ோ', 'ஓ'], ['au', 'ா', 'ஆ'], ['aw', 'ா', 'ஆ'], ['ie', 'ீ', 'ஈ'], ['ue', 'ூ', 'ஊ'], ['oi', 'ொய்', 'ஒய்'], ['a', 'ா', 'அ'], ['e', 'ெ', 'எ'], ['i', 'ி', 'இ'], ['o', 'ொ', 'ஒ'], ['u', 'ு', 'உ']];
function trRule(w) {
  w = w.replace(/([b-df-hj-np-tv-z])\1+/g, '$1');                         /* double letters count once */
  if (/[b-df-hj-np-tv-z]e$/.test(w) && /[aeiou]/.test(w.slice(0, -1))) w = w.slice(0, -1);   /* silent final e */
  let out = '', i = 0, first = true;
  const isV = ch => 'aeiou'.includes(ch);
  while (i < w.length) {
    const rest = w.slice(i);
    /* a vowel on its own (word start, or after another vowel) */
    const vm = TL_VOW.find(v => rest.startsWith(v[0]));
    if (vm && (i === 0 || isV(w[i - 1]))) { out += vm[2]; i += vm[0].length; first = false; continue; }
    /* y at the very end after a consonant sounds like ி */
    if (rest === 'y' && i > 0) { out += 'ி'; i++; continue; }
    const cm = TL_CONS.find(c => rest.startsWith(c[0]));
    if (!cm) { out += w[i]; i++; continue; }
    let base = cm[1], k = cm[0];
    if (k === 'c' && /^c[eiy]/.test(rest)) base = 'ஸ';
    if (k === 'g' && /^g[ei]/.test(rest) && i + 2 >= w.length) base = 'ஜ';
    i += k.length;
    const after = w.slice(i); const vv = TL_VOW.find(v => after.startsWith(v[0]));
    if (vv && !(vv[0] === 'y')) { /* consonant + vowel */
      let sign = vv[1];
      if (vv[0] === 'a' && !first) sign = '';                              /* later "a" is the short inherent sound */
      if (vv[0] === 'a' && first && /^a$/.test(after) === false && after.length === 1) sign = 'ா';
      out += base + sign; i += vv[0].length; first = false;
    } else { out += base + '்'; }                                          /* consonant alone -> pulli */
  }
  return out;
}
function trWord(w) {
  const lw = w.toLowerCase().replace(/'s$/, '');
  if (TL_DICT[lw]) return TL_DICT[lw];
  if (/\d/.test(w)) return w;
  return trRule(lw);
}
const trSound = t => String(t || '').replace(/[A-Za-z][A-Za-z0-9']*/g, m => trWord(m));
/* real English -> Tamil translation (offline dictionary + grammar); words it does not know are written in Tamil letters */
function trText(t) { try { return window.taTranslate ? window.taTranslate(t, trSound) : trSound(t); } catch { return trSound(t); } }


/* auto Tamil – works in EVERY Tamil box of the admin (product name + description, categories, menu, banners, offers, section titles, texts, lists ...).
   Type the English text and the Tamil box next to it fills itself (sound written in Tamil letters).
   If you type or change the Tamil yourself it is never overwritten – only the "↻ Tamil" button does that. */
(function () {
  const isTxt = el => el && ((el.tagName === 'INPUT' && (el.type === 'text' || el.type === 'search' || !el.type)) || el.tagName === 'TEXTAREA');
  const keyOf = el => el.dataset.k || (el.dataset.pn ? 'pn:' + el.dataset.pn : '') || (el.hasAttribute('data-en') ? 'lbl:en' : el.hasAttribute('data-ta') ? 'lbl:ta' : '');
  /* the Tamil box that belongs to an English box (null when there is none) */
  function taOf(t) {
    const k = t.dataset.k, pn = t.dataset.pn; let cands = [];
    if (t.hasAttribute('data-en')) cands = [['data-ta', '']];
    else if (pn) { if (pn !== 'en') return null; cands = [['data-pn', 'ta']]; }
    else if (k) {
      if (/Ta$/.test(k) || k === 'ta') return null;
      if (k === 'en') cands = [['data-k', 'ta']];
      else if (/En$/.test(k)) cands = [['data-k', k.slice(0, -2) + 'Ta']];
      else cands = [['data-k', k + 'Ta'], ['data-k', 'ta']];
    } else return null;
    let box = t.parentElement;
    while (box && box !== document.body) {
      for (const [at, v] of cands) { const tg = box.querySelector(v === '' ? `[${at}]` : `[${at}="${v}"]`); if (tg && tg !== t && isTxt(tg)) return tg; }
      /* stop at an item / form so we never jump into a neighbouring item */
      if (box.matches('.item, .prow, .card, #pf, .grid2, form, [data-plist]')) { /* look one level up only if this level had nothing */ if (!box.matches('.grid2')) break; }
      box = box.parentElement;
    }
    return null;
  }
  const tr = (el, txt, fn = trText) => el.tagName === 'TEXTAREA' ? String(txt || '').split('\n').map(x => fn(x)).join('\n') : fn(txt);
  document.addEventListener('input', e => {
    const t = e.target; if (!isTxt(t) || !keyOf(t)) return;
    const k = t.dataset.k;
    if (k === 'ta' || /Ta$/.test(k || '') || t.dataset.pn === 'ta' || t.hasAttribute('data-ta')) { if (e.isTrusted) t.dataset.auto = '0'; return; }
    const tg = taOf(t); if (!tg) return;
    const prevEn = t.dataset.lastEn !== undefined ? t.dataset.lastEn : t.defaultValue;
    const wasAuto = tg.dataset.auto === '1' || !tg.value.trim() || (tg.dataset.auto === undefined && tg.value === tr(tg, prevEn));
    t.dataset.lastEn = t.value;
    if (!wasAuto) return;
    tg.value = tr(tg, t.value); tg.dataset.auto = '1';
  });
  /* a small "↻ Tamil" button under every Tamil box that has an English box */
  function decorate(root) {
    (root || document).querySelectorAll('input[data-k],textarea[data-k],input[data-pn],input[data-en]').forEach(en => {
      if (en.dataset.trBtn || !isTxt(en)) return;
      const tg = taOf(en); en.dataset.trBtn = '1'; if (!tg || tg.dataset.trBtn === '2') return;
      tg.dataset.trBtn = '2';
      /* two buttons under every Tamil box:  1) ஒலிபெயர்ப்பு = only the SOUND in Tamil letters   2) மொழிபெயர்ப்பு = the MEANING in Tamil */
      const row = document.createElement('div'); row.className = 'tr-row'; row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:6px';
      const mk = (label, fn, hint) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn out sm tr-btn'; b.textContent = label; b.title = hint; b.style.cssText = 'font-size:12px;min-height:34px;padding:4px 12px';
        b.onclick = () => { if (!en.value.trim()) { toast('Type the English text first'); return; } tg.value = tr(tg, en.value, fn); tg.dataset.auto = '1'; en.dataset.lastEn = en.value; tg.dispatchEvent(new Event('input', { bubbles: false })); tg.dispatchEvent(new Event('change', { bubbles: true })); }; return b; };
      row.appendChild(mk('🔊 ஒலிபெயர்ப்பு (Transliterate)', trSound, 'Only the sound is written in Tamil letters: Basket → பாஸ்கெட்'));
      row.appendChild(mk('🌐 மொழிபெயர்ப்பு (Translate)', trText, 'The meaning is translated into Tamil: Basket → கூடை'));
      tg.insertAdjacentElement('afterend', row);
    });
  }
  let raf = 0; const run = () => { raf = 0; try { decorate(document); } catch { /* ignore */ } };
  new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(run); }).observe(document.documentElement, { childList: true, subtree: true });
  run();
})();

/* product form */
function productForm(c, id) {
  const p = id ? C().products.find(x => x.id === id) : { retail: true, wholesale: true, visible: true, inStock: true, featured: false, images: [] };
  p.inStock = p.inStock !== false; let imgs = [...(p.images || [])];
  const F = [['name', 'Product name (English)'], ['nameTa', 'Product name (Tamil / தமிழ்) – fills itself from the English name; you can edit it'], ['showTa', 'Show the Tamil name for THIS product on the website (switch off to hide it)', 'bool', '', true], ['rating', 'Star rating shown on the website (0 – 5, e.g. 4.5 – leave empty to hide the stars)', 'num'], ['category', 'Category', 'select', C().categories.map(x => [x.id, x.name])], ['subtitle', 'Short line (shown on card)'], ['description', 'Description (English)', 'area'], ['descriptionTa', 'Description (Tamil)', 'area'], ['price', 'Price ₹ (optional)', 'num', 'Leave empty to show “Ask for price”'], ['mrp', 'MRP ₹ (optional)', 'num'], ['unit', 'Unit (e.g. Each, Set, Dozen)'], ['badge', 'Offer badge (e.g. 10% OFF, NEW)'], ['inStock', 'In stock (switch off to show “Out of stock”)', 'bool'], ...(C().site.showAvail === true ? [['retail', 'Available in retail', 'bool'], ['wholesale', 'Available in wholesale', 'bool'], ['wholesaleNote', 'Wholesale note (e.g. Min 12 pieces)']] : []), ['featured', 'Show first on website (used when Product order = “2. Only the products I tick…”)', 'bool'], ['onHome', 'Show on home page (used when “Which products show on the HOME page?” = only ticked products)', 'bool'], ['visible', 'Show on website', 'bool']];
  c.innerHTML = head(id ? 'Edit product' : 'Add product', '') + `<div class="card"><div class="grid2" id="pf">${form(F, p, 'p')}</div><div class="f"><label>Photos (add as many as you like, first one is the main photo) <small style="font-weight:400;color:var(--muted)">– long-press a photo to drag it or make it main</small></label><div class="pimgs" id="pimgs"></div><div style="margin-top:8px">${picker('prod', true, true)}</div></div><div class="err" id="perr"></div></div>
  <div class="savebar"><button class="btn gold" id="pSave">💾 Save product</button><button class="btn out" id="pBack">Back</button></div>`;
  wide($('#pf'));
  { const nta = $('[data-k=nameTa]', $('#pf')), nen = $('[data-k=name]', $('#pf')); if (nta && nen) nta.dataset.auto = !nta.value.trim() || nta.value === trText(nen.value) ? '1' : '0'; }
  const draw = () => { $('#pimgs').innerHTML = imgs.map((u, i) => `<div class="pi ${i ? '' : 'main'}" ${css(u)}>${i ? '' : '<i>Main</i>'}<button data-x="${i}">✕</button></div>`).join(''); $$('[data-x]').forEach(b => b.onclick = () => { imgs.splice(+b.dataset.x, 1); draw(); }); }; draw();
  const pAddH = async e => { const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return; const rs = await uploadMany(fs, false, true); rs.forEach((r, i) => { if (r.url) imgs.push(r.url); else toast(fs[i].name + ': ' + r.error.message, true); }); draw(); };
  $$('[data-pick=prod]').forEach(inp => inp.onchange = pAddH);
  $('#pimgs').addEventListener('cx-reorder', e => { const { from, to } = e.detail; if (from < 0 || from >= imgs.length) return; const [x] = imgs.splice(from, 1); imgs.splice(Math.max(0, Math.min(to, imgs.length)), 0, x); draw(); });
  $('#pimgs').addEventListener('cx-vurl', e => { const i = [...$('#pimgs').children].indexOf(e.target.closest('.pi')); if (i >= 0) imgs[i] = e.detail.url; });
  $('#pBack').onclick = () => leaveEditor();
  $('#pSave').onclick = async () => {
    const b = read($('#pf'), F); if (!b.name.trim()) { $('#perr').textContent = 'Product name is required'; return; }
    const rt = b.rating === '' || b.rating == null ? '' : Math.round(Math.min(5, Math.max(0, Number(b.rating) || 0)) * 10) / 10;
    const o = { ...(id ? p : { id: uid('p'), createdAt: Date.now() }), ...b, name: b.name.trim(), images: imgs, price: b.price, mrp: b.mrp, rating: rt === 0 ? '' : rt };
    if (id) C().products = C().products.map(x => x.id === id ? o : x); else C().products.unshift(o);
    await persist(); toast('Product saved ✓'); leaveEditor();
  };
}

/* ---------- sign in / start ---------- */
document.addEventListener('input', e => { const r = e.target.closest('input[type=range]'); if (!r) return; const b = r.closest('.f').querySelector('[data-rv]'); if (b) b.textContent = r.value + (r.dataset.unit || ''); });
document.addEventListener('change', async e => {
  const inp = e.target.closest('[data-img] input[type=file]'); if (!inp || !inp.files[0]) return;
  const box = inp.closest('[data-img]'); try { const hk = $('input[type=hidden]', box); const u = await upload(inp.files[0], hk && hk.dataset.k === 'logo', null, !!box.dataset.video); $('input[type=hidden]', box).value = u; paintPv($('.pv', box), u); toast((isVideoUrl(u) ? 'Video' : 'Photo') + ' ready – press Save'); } catch (ex) { toast(ex.message, true); } inp.value = '';
});
document.addEventListener('change', async e => {
  const inp = e.target.closest('[data-imgs] input[type=file]'); if (!inp) return;
  const box = inp.closest('[data-imgs]'), max = +box.dataset.max || 5, th = $('.ithumbs', box);
  const files = [...inp.files]; inp.value = ''; if (!files.length) return;
  const room = max - $$('[data-u]', box).length; if (room <= 0) return toast(`You can add only ${max} photos`, true);
  if (files.length > room) toast(`Only ${room} more photo(s) can be added – extra ones skipped`, true);
  const use = files.slice(0, room), rs = await uploadMany(use, false, true); let bad = 0;
  rs.forEach((r, i) => { if (!r.url) { bad++; toast(use[i].name + ': ' + r.error.message, true); return; } const d = document.createElement('div'); d.className = 'it'; d.dataset.u = r.url; paintPv(d, r.url); d.innerHTML = '<button type="button" data-imgdel aria-label="Remove">✕</button>'; th.appendChild(d); });
  imgsSync(box); if (!bad) toast('Photos ready – press Save');
});
function imgsSync(box) { const n = $$('[data-u]', box).length, max = +box.dataset.max || 5; const cn = box.closest('.f').querySelector('[data-cnt]'); if (cn) cn.textContent = n; $('.pickwrap', box).hidden = n >= max; }
document.addEventListener('click', e => {
  const pa = e.target.closest('[data-padd]'); if (pa) { const rows = $('.prows', pa.closest('[data-plist]')); rows.insertAdjacentHTML('beforeend', plRow({})); const last = rows.lastElementChild; const ip = $('[data-pn=en]', last); if (ip) ip.focus(); return; }
  const pdl = e.target.closest('[data-pdel]'); if (pdl) { if (confirm('Delete this product from the offer?')) pdl.closest('.prow').remove(); return; }
  const dl = e.target.closest('[data-imgdel]'); if (dl) { const box = dl.closest('[data-imgs]'); dl.closest('.it').remove(); imgsSync(box); }
  const c = e.target.closest('[data-imgclear]'); if (c) { const b = c.closest('[data-img]'), hk = $('input[type=hidden]', b); hk.value = ''; paintPv($('.pv', b), hk.dataset.k === 'logo' ? DEFAULT_LOGO : ''); }
  if (e.target.closest('[data-viewsite]')) openCustomer();
});
/* Sign out always asks first: Yes = sign out, No = stay exactly where you are */
function askSignOut() {
  if (document.getElementById('soConf')) return;
  const o = document.createElement('div'); o.id = 'soConf'; o.className = 'a-conf'; o.setAttribute('role', 'alertdialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'soT');
  o.innerHTML = '<div class="a-conf-bg" data-no></div><div class="a-conf-box"><div class="ci" aria-hidden="true">🚪</div><h3 id="soT">Sign out?</h3><p><b>நீங்கள் வெளியே போகிறீர்களா?</b><br>Do you want to sign out of the admin panel?</p><div class="row"><button type="button" class="btn gold" data-no>No, stay here<small>இல்லை, இங்கேயே இருக்கிறேன்</small></button><button type="button" class="btn red" data-yes>Yes, sign out<small>ஆம், வெளியேறு</small></button></div></div>';
  const close = () => { document.removeEventListener('keydown', key, true); o.remove(); };
  const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
  o.addEventListener('click', e => { if (e.target.closest('[data-yes]')) { close(); logout(); } else if (e.target.closest('[data-no]')) close(); });
  document.addEventListener('keydown', key, true);
  document.body.appendChild(o); const stay = o.querySelector('button[data-no]'); if (stay) stay.focus();
}
async function logout() { try { await api('/logout', { method: 'POST', body: {} }); } catch { /* ignore */ } authed = false; C0 = null; document.body.classList.remove('noscroll'); showLogin(''); }
/* automatic lock: nothing typed/clicked for the idle time, or the tab was left and you come back later */
['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(ev => addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true, capture: true }));
async function idleCheck() { if (!authed || Date.now() - lastAct <= idleMs) return; try { await api('/logout', { method: 'POST', body: {} }); } catch { /* ignore */ } authed = false; C0 = null; document.body.classList.remove('noscroll'); showLogin('You were signed out because the admin panel was inactive. Please sign in again.'); }
setInterval(idleCheck, 15000); document.addEventListener('visibilitychange', () => { if (!document.hidden) idleCheck(); });
function showLogin(msg, ok) {
  $('#app').innerHTML = `<div class="login"><form id="lf" autocomplete="on"><img class="alogo" src="${esc(((document.getElementById('admwrap') || {}).dataset || {}).logo || DEFAULT_LOGO)}" alt="Classix Home Needs"><h1>Classix Home Needs</h1><p>Admin Dashboard – sign in</p>
    <div class="f"><label for="lu">Username</label><input id="lu" autocomplete="username" autocapitalize="characters" spellcheck="false" maxlength="60"></div>
    <div class="f" style="margin-bottom:4px"><label for="lp">Password</label>${pw('lp', 'current-password', 'maxlength="200"')}</div>
    <div class="${ok ? 'okmsg' : 'err'}" id="le" role="alert">${esc(msg || '')}</div><button class="btn gold" style="width:100%" type="submit">Sign in</button></form></div>`;
  $('#lf').onsubmit = async e => { e.preventDefault(); const b = $('#lf button[type=submit]'); b.disabled = true; try { const r = await api('/login', { method: 'POST', body: { username: $('#lu').value, password: $('#lp').value } }); authed = true; lastAct = Date.now(); if (r.idleMinutes) idleMs = r.idleMinutes * 60000; await enter(); } catch (ex) { $('#le').className = 'err'; $('#le').textContent = ex.message; b.disabled = false; } };
  setTimeout(() => $('#lu') && $('#lu').focus(), 50);
}
async function enter() {
  try { C0 = await api('/content'); } catch (ex) { return showLogin(ex.message); }
  tab = 'dashboard'; sub = {}; layout(); render(); updateBadge(); aGuard();
}
(async () => {
  try {
    const st = await api('/session?fresh=1'); if (st.idleMinutes) idleMs = st.idleMinutes * 60000;
    showLogin('Please sign in to continue.');
  } catch (ex) { showLogin(ex.message); }
})();
})();

/* PDF files show a small PDF tile instead of a broken picture */
(function () {
  const fix = () => document.querySelectorAll('img').forEach(i => { const s = i.getAttribute('src') || ''; if (/\.pdf($|\?)/i.test(s) && !i.dataset.pdfFixed) { i.dataset.pdfFixed = 1; const t = document.createElement('span'); t.className = 'pdf-tile'; t.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;flex-direction:column;width:' + (i.width || 72) + 'px;height:' + (i.height || 72) + 'px;min-width:56px;min-height:56px;background:#fff3da;border:2px solid #e3d3b4;border-radius:12px;font-weight:900;font-size:11px;color:#7a2a12'; t.innerHTML = '<b style="font-size:26px">📄</b>PDF'; i.replaceWith(t); } });
  new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true }); fix();
})();

/* number boxes: scrolling with the mouse wheel never changes a value by accident */
document.addEventListener('wheel', e => { const t = e.target; if (t && t.matches && t.matches('input[type=number]') && document.activeElement === t) t.blur(); }, { passive: true });

/* sliders only move after you tap them once (so scrolling the page never changes a value by accident) */
(() => {
  let on = null, tm = 0;
  const off = () => { if (on) on.classList.remove('rg-on'); on = null; clearTimeout(tm); };
  document.addEventListener('click', e => {
    const f = e.target.closest('.f'); const has = f && f.querySelector('input[type=range]');
    if (!has) return off();
    if (on !== f) { off(); on = f; f.classList.add('rg-on'); }
    clearTimeout(tm); tm = setTimeout(off, 8000);
  }, true);
  document.addEventListener('input', e => { if (e.target.matches && e.target.matches('input[type=range]')) { clearTimeout(tm); tm = setTimeout(off, 8000); } });
})();

/* ---------- Admin only: in every form the ENGLISH box comes first, the Tamil box second ---------- */
(() => {
  const enKeys = k => k === 'ta' ? ['en'] : /Ta$/.test(k) ? [k.slice(0, -2) + 'En', k.slice(0, -2)] : null;
  let busy = false, raf = 0;
  const fix = () => {
    if (busy) return; busy = true;
    try {
      document.querySelectorAll('#content [data-k],.pick-box [data-k],.modal [data-k]').forEach(n => {
        const k = n.getAttribute('data-k'), c = enKeys(k || ''); if (!c) return;
        const w = n.closest('.f'); if (!w || !w.parentNode) return;
        for (const e of c) {
          const m = [...w.parentNode.children].find(x => x !== w && x.matches('.f') && x.querySelector(':scope > [data-k="' + e + '"]'));
          if (!m) continue;
          if (m.compareDocumentPosition(w) & Node.DOCUMENT_POSITION_PRECEDING) m.parentNode.insertBefore(w, m.nextSibling);
          break;
        }
      });
    } catch (e) { /* ignore */ }
    busy = false;
  };
  new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fix); }).observe(document.body, { childList: true, subtree: true });
  fix();
})();
