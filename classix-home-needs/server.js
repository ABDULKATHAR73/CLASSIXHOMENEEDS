'use strict';
/*
 * Classix Home Needs – website server (no external dependencies, Node 18+)
 *
 *   Customer site : /                      (read-only, never links to the admin)
 *   Admin panel   : ADMIN_PATH (default /admin)
 *   Shared data   : DATA_DIR/content.json  (+ uploaded photos in DATA_DIR/uploads)
 *
 * Every admin save is written to disk immediately, and the customer page is
 * rendered from that file on every request (Cache-Control: no-store), so a
 * simple refresh of the customer page always shows the latest changes.
 */
const http = require('http');
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const { Worker } = require('worker_threads');
const T = require('./lib/typography');
const SEO = require('./lib/seo');
const BOOT_AT = Date.now();
const { isHeic } = require('./lib/heic');

/* ------------------------------------------------------------------ config */
const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, 'data'));
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const CONTENT_FILE = path.join(DATA_DIR, 'content.json');
const AUTH_FILE = path.join(DATA_DIR, 'admin.json');
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const IDLE_MS = Math.max(0.05, Number(process.env.ADMIN_IDLE_MINUTES) || 20) * 60000;   // admin locks after this much inactivity
const REAUTH_ON_LOAD = process.env.ADMIN_REAUTH_ON_LOAD !== '0';                    // opening/reloading the admin page asks for the password again
const PUBLIC_URL = String(process.env.PUBLIC_URL || '').trim().replace(/\/+$/, '');   // optional, e.g. https://www.myshop.com
const SITE_URL = PUBLIC_URL ? PUBLIC_URL + '/' : '/';
const FORCE_HTTPS = process.env.FORCE_HTTPS === '1';   // redirect http -> https (needs TRUST_PROXY=1 behind a proxy)
const IS_PROD = process.env.NODE_ENV === 'production';
const DEFAULT_LOGO = '/uploads/classix-logo-v3.png';      /* shop logo used until the owner uploads another one */
const OLD_DEFAULT_LOGO = '/uploads/logo.jpg';
const PREV_DEFAULT_LOGO = '/uploads/classix-logo.png';   /* the default logo before v2.9 - replaced by the new default */

let ADMIN_PATH = String(process.env.ADMIN_PATH || '/admin').trim().replace(/\/+$/, '');
if (!ADMIN_PATH.startsWith('/')) ADMIN_PATH = '/' + ADMIN_PATH;
if (ADMIN_PATH === '' || ['/', '/api', '/assets', '/uploads', '/robots.txt', '/sitemap.xml', '/llms.txt', '/llms-full.txt', '/products', '/location', '/about', '/natham', '/wholesale', '/faq', '/.well-known', '/index.md', '/product', '/category', '/index.html', '/healthz', '/favicon.ico'].includes(ADMIN_PATH)) {
  console.error('ADMIN_PATH is not allowed: ' + ADMIN_PATH);
  process.exit(1);
}

const MAX_JSON = 6 * 1024 * 1024;
const MAX_UPLOAD = 20 * 1024 * 1024; /* photos / PDFs / HEIC: 20 MB per file (HEIC photos are converted + shrunk on the server) */
const MAX_VIDEO = 4 * 1024 * 1024 * 1024; /* videos: no practical size limit (the 2-minute length rule is checked in the admin); streamed to disk, never held in memory */
const MAX_BACKUP_UPLOAD = 100 * 1024 * 1024;
const SESSION_MS = 12 * 60 * 60 * 1000;
const KEEP_BACKUPS = 20;
const APP_VERSION = (() => { try { return require('./package.json').version; } catch { return ''; } })();

/* ----------------------------------------------------------------- helpers */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8', '.pfb': 'application/octet-stream', '.ttf': 'font/ttf', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8'
};
const TEXTY = new Set(['.html', '.css', '.js', '.json', '.svg', '.txt']);
const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const exists = async p => { try { await fsp.access(p); return true; } catch { return false; } };

/* Supabase mirror: keeps all data safe outside the host's disk (see SUPABASE-SETUP.md). Inactive unless SUPABASE_URL + SUPABASE_SERVICE_KEY are set. */
const cloud = require('./lib/cloud')({ dataDir: DATA_DIR, afterPull: async () => { await loadContent(); await loadReviews(); await loadAuth(); loadStats(); } });
async function writeJSONAtomic(file, obj) {
  const tmp = file + '.' + process.pid + '.' + Date.now() + '.tmp';
  await fsp.writeFile(tmp, JSON.stringify(obj, null, 1), 'utf8');
  await fsp.rename(tmp, file);
  cloud.schedule();
}
let chain = Promise.resolve();
const serialize = fn => { const p = chain.then(fn, fn); chain = p.catch(() => {}); return p; };

function baseHeaders(extra = {}) {
  return { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', ...extra };
}
/* Compressed copies are made once and kept (key = what the file/page is), so every visit after the first is instant. */
const zCache = new Map();
function zKey(h, buf) { return h.ETag ? h.ETag + '|' + buf.length : null; }
function zGet(kind, key, buf) {
  const k = key && kind + '|' + key; if (k && zCache.has(k)) return zCache.get(k);
  const z = kind === 'br' ? zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: key ? 9 : 4, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: buf.length } }) : zlib.gzipSync(buf, { level: key ? 9 : 6 });
  if (k) { if (zCache.size > 200) zCache.delete(zCache.keys().next().value); zCache.set(k, z); }
  return z;
}
function send(req, res, status, body, headers = {}) {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body ?? ''), 'utf8');
  const h = baseHeaders(headers);
  const type = String(h['Content-Type'] || '');
  const compressible = /text\/|json|javascript|svg/.test(type);
  const ae = String(req.headers['accept-encoding'] || '');
  if (compressible && buf.length > 900 && /\b(br|gzip)\b/.test(ae)) {
    const kind = /\bbr\b/.test(ae) ? 'br' : 'gzip', z = zGet(kind, zKey(h, buf), buf);
    h['Content-Encoding'] = kind; h['Vary'] = h['Vary'] ? h['Vary'] + ', Accept-Encoding' : 'Accept-Encoding'; h['Content-Length'] = z.length;
    res.writeHead(status, h); res.end(req.method === 'HEAD' ? undefined : z); return;
  }
  h['Content-Length'] = buf.length;
  res.writeHead(status, h); res.end(req.method === 'HEAD' ? undefined : buf);
}
const NO_STORE = { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0', Pragma: 'no-cache', Expires: '0' };
const sendJSON = (req, res, status, obj, extra = {}) => send(req, res, status, JSON.stringify(obj), { 'Content-Type': MIME['.json'], ...NO_STORE, ...extra });

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let n = 0;
    let over = false;
    req.on('data', c => { if (over) return; n += c.length; if (n > limit) { over = true; chunks.length = 0; reject(Object.assign(new Error('Too large'), { status: 413 })); req.resume(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
/* upload receiver: photos are held in memory (max 20 MB); VIDEOS are streamed straight to a temp file while the hash is
   calculated, so even a very large 2-minute video never uses the server's RAM. */
function receiveUpload(req) {
  return new Promise((resolve, reject) => {
    const head = []; let hn = 0, mode = '', ws = null, tmp = '', hash = null, size = 0, ext = '', dead = false;
    const chunks = [];
    const fail = e => { if (dead) return; dead = true; try { ws && ws.destroy(); } catch { /* ignore */ } if (tmp) fsp.unlink(tmp).catch(() => {}); chunks.length = 0; req.resume(); reject(e); };
    const decide = () => {
      const b = Buffer.concat(head); head.length = 0; ext = sniff(b) || '';
      if (['mp4', 'mov', 'webm'].includes(ext)) {
        mode = 'video'; tmp = path.join(UPLOAD_DIR, '.up-' + crypto.randomBytes(8).toString('hex') + '.tmp'); hash = crypto.createHash('sha256');
        ws = fs.createWriteStream(tmp); ws.on('error', fail); hash.update(b); size = b.length; ws.write(b);
      } else { mode = 'mem'; chunks.push(b); size = b.length; }
    };
    req.on('data', c => {
      if (dead) return;
      if (!mode) { head.push(c); hn += c.length; if (hn >= 64) decide(); return; }
      size += c.length;
      if (mode === 'mem') { if (size > MAX_UPLOAD) return fail(Object.assign(new Error('Too large'), { status: 413, photo: true })); chunks.push(c); return; }
      if (size > MAX_VIDEO) return fail(Object.assign(new Error('Too large'), { status: 413 }));
      hash.update(c); if (!ws.write(c)) { req.pause(); ws.once('drain', () => req.resume()); }
    });
    req.on('error', fail);
    req.on('aborted', () => fail(new Error('Upload cancelled')));
    req.on('end', () => {
      if (dead) return;
      if (!mode) decide();
      if (mode === 'mem') return resolve({ buf: Buffer.concat(chunks) });
      ws.end(() => { if (!dead) resolve({ file: tmp, name: hash.digest('hex').slice(0, 24) + '.' + ext, size }); });
    });
  });
}
async function readJSON(req, limit = MAX_JSON) {
  const b = await readBody(req, limit);
  let v; try { v = JSON.parse(b.toString('utf8') || '{}'); } catch { throw Object.assign(new Error('Invalid JSON'), { status: 400 }); }
  /* every route expects an object: null, a number, text or a list is invalid input (was a crash / 500) */
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw Object.assign(new Error('Invalid JSON'), { status: 400 });
  return v;
}

async function serveFile(req, res, file, { cache = 'no-cache', fallbackStatus = 404 } = {}) {
  let st;
  try { st = await fsp.stat(file); if (!st.isFile()) throw 0; } catch { return notFound(req, res, fallbackStatus); }
  const ext = path.extname(file).toLowerCase();
  const etag = '"' + st.size.toString(16) + '-' + Math.round(st.mtimeMs).toString(16) + '"';
  const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': cache, ETag: etag };
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, baseHeaders({ ETag: etag, 'Cache-Control': cache })); return res.end(); }
  if (!TEXTY.has(ext) && st.size > 200 * 1024) {      /* photos / PDFs: stream them (supports Range for PDFs and iOS) */
    const m = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ''));
    let start = 0, end = st.size - 1, code = 200;
    if (m && (m[1] || m[2])) { if (m[1]) { start = +m[1]; if (m[2]) end = Math.min(end, +m[2]); } else { start = Math.max(0, st.size - +m[2]); } if (start > end || start >= st.size) { res.writeHead(416, baseHeaders({ 'Content-Range': 'bytes */' + st.size })); return res.end(); } code = 206; headers['Content-Range'] = `bytes ${start}-${end}/${st.size}`; }
    headers['Accept-Ranges'] = 'bytes'; headers['Content-Length'] = end - start + 1;
    res.writeHead(code, baseHeaders(headers));
    if (req.method === 'HEAD') return res.end();
    const rs = fs.createReadStream(file, { start, end }); rs.on('error', () => res.destroy()); res.on('close', () => rs.destroy()); rs.pipe(res); return;
  }
  const data = await fsp.readFile(file);
  send(req, res, 200, data, headers);
}
function notFound(req, res, status = 404) {
  send(req, res, status, '<!doctype html><html lang="ta"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 – Page not found | Classix Home Needs</title><body style="font-family:system-ui,sans-serif;text-align:center;padding:10vh 20px;color:#4a2f20"><h1>404</h1><p>பக்கம் கிடைக்கவில்லை · Page not found.</p><p><a href="/">முகப்பு / Home</a> · <a href="/products">பொருட்கள் / Products</a> · <a href="/natham">நத்தத்தில் கடை / Shop in Natham</a> · <a href="/location">முகவரி / Location</a> · <a href="/faq">FAQ</a></p>', { 'Content-Type': MIME['.html'], 'X-Robots-Tag': 'noindex', ...NO_STORE });
}
function safeJoin(base, rel) {
  let p; try { p = decodeURIComponent(rel); } catch { return null; }
  if (p.includes('\0')) return null;
  const full = path.resolve(base, '.' + path.posix.normalize('/' + p));
  return full.startsWith(base + path.sep) || full === base ? full : null;
}

/* ----------------------------------------------------------------- content */
let SEED = null;
let content = null;

const WA_RE = /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]{10,40}\/?(\?[^\s#]*)?$/;
const cleanWaGroup = v => { v = String(v || '').trim(); return WA_RE.test(v) ? v : ''; };
function normalize(c) {
  const d = SEED || {};
  const o = {};
  o.v = Number(c && c.v) || 1;
  for (const k of ['shop', 'site', 'social']) o[k] = { ...(d[k] || {}), ...((c && typeof c[k] === 'object' && c[k]) || {}) };
  o.social.whatsappGroup = cleanWaGroup(o.social.whatsappGroup);
  if (!o.site.logo || o.site.logo === PREV_DEFAULT_LOGO || o.site.logo === OLD_DEFAULT_LOGO) o.site.logo = DEFAULT_LOGO;   /* the shop's own logo PNG is the default; an uploaded logo is kept */
  if (o.site.exitLogo === PREV_DEFAULT_LOGO) o.site.exitLogo = DEFAULT_LOGO;
  if (o.site.heroTagEn === undefined && o.site.heroTag) o.site.heroTagEn = o.site.heroTag;   /* the admin edits heroTagEn; keep older saved data working */
  { const fixName = v => typeof v === 'string' ? v.replace(/Classic Home Needs/gi, 'Classix Home Needs') : v;   /* the shop name is spelled "Classix Home Needs" */
    o.shop.name = fixName(o.shop.name); o.shop.mapQuery = fixName(o.shop.mapQuery);
    for (const k of Object.keys(o.site)) if (typeof o.site[k] === 'string') o.site[k] = fixName(o.site[k]); }
  o.social.whatsappGroupOn = !(o.social.whatsappGroupOn === false || o.social.whatsappGroupOn === 'false' || o.social.whatsappGroupOn === 0);   /* ON by default; old data keeps working */
  if (o.site.typo) o.site.typo = T.sanitize(o.site);
  for (const k of ['categories', 'slides', 'offers', 'why', 'stats', 'strips', 'galleryCategories', 'gallery', 'products', 'testimonials']) {
    o[k] = Array.isArray(c && c[k]) ? c[k] : [];
  }
  o.offers = o.offers.map(x => offerV7(x, o.products));
  { const seen = new Set(); for (const x of o.offers) { if (!x || typeof x !== 'object') continue; let id = String(x.id || '').replace(/[^\w-]/g, ''); if (!id || seen.has(id)) id = 'o' + crypto.randomBytes(4).toString('hex'); seen.add(id); x.id = id; } }
  for (const k of ['phones', 'address', 'hours']) if (!Array.isArray(o.shop[k])) o.shop[k] = o.shop[k] ? [String(o.shop[k])] : [];
  if (!o.shop.phones.length) o.shop.phones = [''];
  /* v2.6: the shop's official address (owner's wording). Old data that still says "Kottampatti Main Road" / has no Canara Bank line is corrected once; a later edit in the admin that already contains the Canara Bank line is kept. */
  { const a = o.shop.address.join(' ');
    if (/Kottampatti Main Road/i.test(a) || !/canara/i.test(a)) o.shop.address = ['Old Canara Bank Building', 'RC School Complex', 'Kottampatti Road', 'Natham - 624 401', 'Dindigul Dist., Tamil Nadu'];
    if (/Kottampatti Main Road/i.test(String(o.shop.mapQuery || '')) || !String(o.shop.mapQuery || '').trim()) o.shop.mapQuery = 'Classix Home Needs, Old Canara Bank Building, RC School Complex, Kottampatti Road, Natham 624401'; }
  return o;
}

const DATA_URI = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+/=\s]+)$/;
async function externalize(v) {
  if (typeof v === 'string') {
    const m = DATA_URI.exec(v);
    if (m) { const buf = Buffer.from(m[2], 'base64'); const saved = await saveImage(buf); return saved ? saved.url : ''; }
    return v;
  }
  if (Array.isArray(v)) { const r = []; for (const x of v) r.push(await externalize(x)); return r; }
  if (v && typeof v === 'object') { const r = {}; for (const [k, x] of Object.entries(v)) r[k] = await externalize(x); return r; }
  return v;
}

function sniff(buf) {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length > 12 && buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length > 12 && buf.slice(0, 5).toString('latin1') === '%PDF-') return 'pdf';
  if (buf.length > 12 && buf.slice(0, 4).toString('latin1') === 'GIF8') return 'gif';
  if (buf.length > 12 && buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return 'webm';
  if (buf.length > 16 && buf.slice(4, 8).toString('latin1') === 'ftyp' && !isHeic(buf)) return buf.slice(8, 10).toString('latin1') === 'qt' ? 'mov' : 'mp4';
  if (buf.length > 12 && buf.slice(0, 4).toString('latin1') === 'RIFF' && buf.slice(8, 12).toString('latin1') === 'WEBP') return 'webp';
  return null;
}
/* HEIC/HEIF -> JPEG in a worker thread (never blocks the website) */
function convertHeic(buf) {
  return new Promise((resolve, reject) => {
    let done = false, w;
    const fin = (fn, v) => { if (done) return; done = true; clearTimeout(t); try { w && w.terminate(); } catch { /* ignore */ } fn(v); };
    const t = setTimeout(() => fin(reject, new Error('Converting the HEIC photo took too long.')), 90000);
    try { w = new Worker(path.join(ROOT, 'lib', 'heic-worker.js'), { workerData: { buf, opt: { maxSide: 2400, quality: 93 } }, resourceLimits: { maxOldGenerationSizeMb: 768 } }); }
    catch (e) { return fin(reject, e); }
    w.once('message', m => m && m.ok ? fin(resolve, Buffer.from(m.buf)) : fin(reject, new Error((m && m.error) || 'Could not read this HEIC photo')));
    w.once('error', e => fin(reject, e));
    w.once('exit', c => fin(reject, new Error('The HEIC converter stopped (code ' + c + ')')));
  });
}
async function saveImage(buf) {
  const ext = sniff(buf); if (!ext) return null;
  const name = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 24) + '.' + ext;
  const file = path.join(UPLOAD_DIR, name);
  if (!(await exists(file))) { const tmp = file + '.tmp'; await fsp.writeFile(tmp, buf); await fsp.rename(tmp, file); cloud.schedule(1500); }
  return { name, url: '/uploads/' + name };
}

const strOf = (o, k) => (typeof o[k] === 'string' ? o[k] : '');
function validate(c) {
  if (!c || typeof c !== 'object' || Array.isArray(c)) return 'Content must be an object';
  for (const k of ['shop', 'site', 'social']) if (!c[k] || typeof c[k] !== 'object' || Array.isArray(c[k])) return `"${k}" is missing`;
  for (const k of ['categories', 'products', 'gallery']) if (!Array.isArray(c[k])) return `"${k}" must be a list`;
  if (!strOf(c.shop, 'name').trim()) return 'Shop name is required';
  const wg = strOf(c.social, 'whatsappGroup').trim();
  if (wg && !WA_RE.test(wg)) return 'The WhatsApp group link must look like https://chat.whatsapp.com/AbCdEfGhIjK (copy it from WhatsApp → Group info → Invite via link).';
  const em = strOf(c.shop, 'email').trim(); if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return 'The shop email address does not look right.';
  const wn = strOf(c.shop, 'whatsapp').replace(/\D/g, ''); if (strOf(c.shop, 'whatsapp').trim() && (wn.length < 8 || wn.length > 15)) return 'The WhatsApp number needs 8 to 15 digits (with country code), for example 919942875331.';
  if (Array.isArray(c.shop.phones)) for (const ph of c.shop.phones) if (String(ph).trim() && String(ph).replace(/\D/g, '').length < 7) return `The phone number "${ph}" is too short.`;
  const cl = strOf(c.site, 'creatorLink').trim(); if (cl && !/^https?:\/\/\S+$/i.test(cl)) return 'The creator website link must start with https://';
  for (const p of c.products) for (const k of ['price', 'mrp']) { const v = p[k]; if (v !== null && v !== undefined && v !== '' && (!isFinite(Number(v)) || Number(v) < 0)) return `Product "${p.name}": ${k === 'mrp' ? 'MRP' : 'price'} must be a number, zero or more.`; }
  for (const o of c.offers || []) for (const k of ['startDate', 'endDate']) if (o && o[k] && !/^\d{4}-\d{2}-\d{2}$/.test(o[k])) return 'An offer has a date that is not valid.';
  for (const k of ['facebook', 'instagram', 'youtube', 'website']) { const v = strOf(c.social, k).trim(); if (v && !/^https?:\/\/[^\s]+$/i.test(v)) return `The ${k} link must start with https://`; }
  for (const p of c.products) if (!p || typeof p !== 'object' || !p.id || !String(p.name || '').trim()) return 'Every product needs an id and a name';
  const ids = new Set();
  for (const p of c.products) { if (ids.has(p.id)) return 'Duplicate product id ' + p.id; ids.add(p.id); }
  const cids = new Set();
  for (const g of c.categories) { if (!g || typeof g !== 'object') return 'A category is not valid'; if (g.id === undefined || g.id === null || g.id === '') continue; if (cids.has(g.id)) return 'Duplicate category id ' + g.id; cids.add(g.id); }
  return null;
}

/* One-time upgrade of data saved by older versions (a backup copy is made first).
   v6: new default logo, and newest-first order for offers and gallery photos. */
const MIGRATION = 10;
/* v7 offers: one clean structure (theme, tagline, price + old price, items with photo / qty / price, terms, countdown) */
const OFFER_THEMES = ['special', 'diwali', 'pongal', 'puthandu', 'christmas', 'eid', 'newyear', 'sale', 'wholesale', 'new', 'gift'];
function offerV7(o, products) {
  if (!o || typeof o !== 'object') return o;
  if (o.v7) return o;
  const s = v => (v == null ? '' : String(v));
  let items = (Array.isArray(o.plist) ? o.plist : []).filter(x => x && (x.ta || x.en || x.img)).map(x => ({ ta: s(x.ta), en: s(x.en), img: s(x.img), qty: 1, price: '', note: '' }));
  if (!items.length && Array.isArray(o.includes)) items = o.includes.filter(Boolean).map(x => ({ ta: '', en: s(x), img: '', qty: 1, price: '', note: '' }));
  if (!items.length && Array.isArray(o.items)) items = o.items.map(it => { const p = (products || []).find(x => x.id === it.id); return p ? { ta: s(p.nameTa), en: s(p.name), img: s((p.images || [])[0]), qty: Math.max(1, Math.round(Number(it.qty) || 1)), price: it.price === '' || it.price == null ? '' : Number(it.price), note: '' } : null; }).filter(Boolean);
  const th = OFFER_THEMES.includes(o.festival) ? o.festival : (OFFER_THEMES.includes(o.badge && String(o.badge).toLowerCase()) ? String(o.badge).toLowerCase() : 'special');
  return { v7: true, id: o.id, active: o.active !== false, theme: th, badge: s(o.badge), titleTa: s(o.titleTa), titleEn: s(o.titleEn), tagTa: s(o.textTa), tagEn: s(o.textEn),
    image: s(o.image), photos: Array.isArray(o.photos) ? o.photos.filter(Boolean) : [], startDate: s(o.startDate), endDate: s(o.endDate), timer: true,
    price: o.bundlePrice === '' || o.bundlePrice == null ? '' : Number(o.bundlePrice), oldPrice: '', items, detailsTa: s(o.detailsTa), detailsEn: s(o.detailsEn), termsTa: '', termsEn: '',
    ctaTa: s(o.ctaTa), ctaEn: s(o.ctaEn), link: s(o.link), wa: true, addedAt: Number(o.addedAt) || 0 };
}
async function migrateRaw(raw) {
  if (!raw || typeof raw !== 'object' || !raw.site) return raw;
  if ((Number(raw.site.mig) || 0) >= MIGRATION) return raw;
  try { await fsp.copyFile(CONTENT_FILE, path.join(BACKUP_DIR, `content-before-upgrade-${Date.now()}.json`)); } catch { /* first start */ }
  if (!raw.site.logo || raw.site.logo === OLD_DEFAULT_LOGO) { raw.site.logo = DEFAULT_LOGO; raw.site.uiLogoText = false; }
  if (raw.site.logo === PREV_DEFAULT_LOGO) raw.site.logo = DEFAULT_LOGO;   /* v2.9: the shop's own logo PNG is the default everywhere; a logo uploaded in the admin is never touched */
  if (raw.site.exitLogo === PREV_DEFAULT_LOGO) raw.site.exitLogo = DEFAULT_LOGO;
  if ((Number(raw.site.mig) || 0) < 6) { if (Array.isArray(raw.offers)) raw.offers.reverse(); if (Array.isArray(raw.gallery)) raw.gallery.reverse(); }
  if (Array.isArray(raw.offers)) raw.offers = raw.offers.map(o => offerV7(o, raw.products));
  if ((Number(raw.site.mig) || 0) < 8) { raw.site.uiNameShow = true; delete raw.site.exitName; delete raw.site.exitNameTa; }   // v4.16: shop name is ON by default; the leave box always uses the shop name
  if ((Number(raw.site.mig) || 0) < 9) raw = require('./lib/main-catalog').addMainCatalog(raw);   // v2.3: the 7 main categories + starter products
  raw.site.mig = MIGRATION;
  await writeJSONAtomic(CONTENT_FILE, raw);
  return raw;
}
async function loadContent() {
  try { content = normalize(await migrateRaw(JSON.parse(await fsp.readFile(CONTENT_FILE, 'utf8')))); }
  catch (e) { console.error('Could not read content.json, using starter content:', e.message); content = normalize(SEED); }
}
async function backupCurrent() {
  if (!(await exists(CONTENT_FILE))) return;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  await fsp.copyFile(CONTENT_FILE, path.join(BACKUP_DIR, `content-${stamp}-v${content.v}.json`));
  const files = (await fsp.readdir(BACKUP_DIR)).filter(f => f.startsWith('content-')).sort();
  for (const f of files.slice(0, Math.max(0, files.length - KEEP_BACKUPS))) await fsp.unlink(path.join(BACKUP_DIR, f)).catch(() => {});
}
function saveContent(next) {
  return serialize(async () => {
    await backupCurrent();
    const v = Math.max(Date.now(), content.v + 1);
    const out = normalize({ ...next, v });
    await writeJSONAtomic(CONTENT_FILE, out);
    content = out;
    try { SEO.pingIndexNow(() => content, { base: SITE_BASE_NOW() }, BOOT_AT); } catch { /* optional */ }
    return out;
  });
}

async function referencedUploads() {
  const refs = new Set();
  const scan = v => {
    if (typeof v === 'string') { const m = v.match(/\/uploads\/[A-Za-z0-9._-]+/g); if (m) m.forEach(x => refs.add(x.slice(9))); }
    else if (Array.isArray(v)) v.forEach(scan);
    else if (v && typeof v === 'object') Object.values(v).forEach(scan);
  };
  scan(content); refs.add(DEFAULT_LOGO.slice(9));
  for (const f of await fsp.readdir(BACKUP_DIR).catch(() => [])) {
    try { scan(JSON.parse(await fsp.readFile(path.join(BACKUP_DIR, f), 'utf8'))); } catch { /* ignore */ }
  }
  return refs;
}

/* -------------------------------------------------------------------- auth */
// Login = username + ONE password: either password 1 or password 2 works. Only scrypt hashes are stored.
let auth = null, authMtime = 0; // { user, s1, h1, s2, h2, mustChange, epoch }
const sessions = new Map(); // token -> { c: created, l: last activity, ep: auth epoch }
const attempts = new Map(); // ip -> { n, until }
const globalFail = { n: 0, until: 0 };

const hashPw = (pw, salt) => crypto.scryptSync(String(pw), salt, 64).toString('hex');
const pwOk = next => typeof next === 'string' && next.length >= 8 && next.length <= 200 && /[A-Za-z]/.test(next) && /[0-9]/.test(next);
const PW_RULE = 'Each password needs at least 8 characters with letters and numbers, and password 1 and 2 must be different.';
const userOk = u => typeof u === 'string' && /^[A-Za-z0-9._@-]{3,40}$/.test(u.trim());
const authValid = a => a && typeof a.user === 'string' && ['s1', 'h1', 's2', 'h2'].every(k => typeof a[k] === 'string' && a[k]);
async function readAuthFile() { const a = JSON.parse(await fsp.readFile(AUTH_FILE, 'utf8')); if (!authValid(a)) throw 0; auth = a; authMtime = (await fsp.stat(AUTH_FILE)).mtimeMs; }
async function loadAuth() {
  try { await readAuthFile(); return; } catch { /* create from the built-in defaults */ }
  const d = JSON.parse(await fsp.readFile(path.join(ROOT, 'lib', 'default-admin.json'), 'utf8'));
  auth = { ...d, mustChange: false, epoch: Date.now() };
  await writeJSONAtomic(AUTH_FILE, auth); authMtime = (await fsp.stat(AUTH_FILE)).mtimeMs;
  console.log('  Admin login created with the default username and passwords. Change them in Backup & Security.');
}
async function refreshAuth() { try { const st = await fsp.stat(AUTH_FILE); if (st.mtimeMs !== authMtime) await readAuthFile(); } catch { /* keep current */ } }
async function saveAuth(user, p1, p2) {   // p1 / p2: new password, or null to keep the current one
  const n = { user, s1: auth.s1, h1: auth.h1, s2: auth.s2, h2: auth.h2, mustChange: false, epoch: Date.now() };
  if (p1) { n.s1 = crypto.randomBytes(16).toString('hex'); n.h1 = hashPw(p1, n.s1); }
  if (p2) { n.s2 = crypto.randomBytes(16).toString('hex'); n.h2 = hashPw(p2, n.s2); }
  auth = n; await writeJSONAtomic(AUTH_FILE, auth); authMtime = (await fsp.stat(AUTH_FILE)).mtimeMs;
}
function eqHash(pw, salt, hash) {
  if (typeof pw !== 'string' || pw.length > 200) return false;
  const a = Buffer.from(hashPw(pw, salt), 'hex'), b = Buffer.from(hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const checkPw = p => { const x = eqHash(p, auth.s1, auth.h1), y = eqHash(p, auth.s2, auth.h2); return x || y; };   // password 1 OR 2
const checkUser = u => { const a = Buffer.from(sha256(String(u || '').trim().toLowerCase()), 'hex'), b = Buffer.from(sha256(auth.user.toLowerCase()), 'hex'); return crypto.timingSafeEqual(a, b); };
const clientIp = req => (TRUST_PROXY && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress || 'x';
function cookies(req) {
  const o = {}; String(req.headers.cookie || '').split(';').forEach(p => { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = p.slice(i + 1).trim(); });
  return o;
}
function sessionOf(req, touch = true) {
  const t = cookies(req).cx_sid; if (!t) return null;
  const s = sessions.get(t); if (!s) return null;
  const now = Date.now();
  if (now - s.c > SESSION_MS || now - s.l > IDLE_MS || s.ep !== (auth.epoch || 0)) { sessions.delete(t); return null; }
  if (touch) s.l = now;
  return t;
}
const isHttps = req => !!req.socket.encrypted || (TRUST_PROXY && req.headers['x-forwarded-proto'] === 'https') || FORCE_HTTPS || process.env.FORCE_SECURE_COOKIE === '1';
/* maxAge null = browser-session cookie (disappears when the browser is closed) */
function cookieHeader(req, token, maxAge) {
  return `cx_sid=${token}; HttpOnly; SameSite=Strict; Path=${ADMIN_PATH}${maxAge == null ? '' : '; Max-Age=' + maxAge}${isHttps(req) ? '; Secure' : ''}`;
}
setInterval(() => { const n = Date.now(); for (const [t, s] of sessions) if (n - s.c > SESSION_MS || n - s.l > IDLE_MS) sessions.delete(t); for (const [k, v] of attempts) if (v.until < n) attempts.delete(k); }, 5 * 60 * 1000).unref();
const sha256 = x => crypto.createHash('sha256').update(String(x)).digest('hex');


/* ------------------------------------------------------------ visitor stats */
const STATS_FILE = path.join(DATA_DIR, 'stats.json');
const TZ_MIN = Number(process.env.STATS_TZ_OFFSET_MIN || 330);       // minutes ahead of UTC (330 = India)
const dayKey = (ms = Date.now()) => new Date(ms + TZ_MIN * 60000).toISOString().slice(0, 10);
/* seen: visitorHash -> 1 (ever)   days[d] = { views, visitors, ids:[hash], nw, rt, dev:{}, br:{}, src:{}, items:{}, secs:{} }
   labels: item key -> readable name      since: day the counting (re)started */
let stats = { total: { views: 0, visitors: 0 }, seen: {}, days: {}, labels: {}, since: '' };
const live = new Map(), hitRate = new Map(); let statsDirty = false;
const vhash = s => crypto.createHash('sha256').update('cx|' + s).digest('hex').slice(0, 14);
function loadStats() {
  try {
    const j = JSON.parse(fs.readFileSync(STATS_FILE, 'utf8'));
    if (j && j.days) { stats = { total: j.total || { views: 0, visitors: 0 }, seen: j.seen || {}, days: j.days, labels: j.labels || {}, since: j.since || '' }; for (const d of Object.values(stats.days)) delete d.area; }   // old place data from earlier test versions is dropped
  } catch { /* first run */ }
}
const DIM_KEYS = ['dev', 'br', 'src', 'items', 'secs'];
function saveStats() {
  if (!statsDirty) return; statsDirty = false;
  const keep = Object.keys(stats.days).sort().slice(-800); const d = {}; for (const k of keep) d[k] = stats.days[k];
  const cut = dayKey(Date.now() - 70 * 86400000);
  for (const k of Object.keys(d)) if (k < cut && d[k].ids) { const o = { views: d[k].views, visitors: d[k].visitors ?? d[k].ids.length, nw: d[k].nw || 0, rt: d[k].rt || 0 }; for (const m of DIM_KEYS) if (d[k][m]) o[m] = d[k][m]; d[k] = o; }
  stats.days = d;
  const tmp = STATS_FILE + '.tmp'; try { fs.writeFileSync(tmp, JSON.stringify(stats)); fs.renameSync(tmp, STATS_FILE); } catch (e) { console.error('stats save failed', e.message); }
}
/* add 1 to a counter map; a map never grows past 150 different names (the rest go to "Other") */
const bump = (o, k, n = 1) => { k = String(k).slice(0, 60); if (!(k in o) && Object.keys(o).length >= 150) k = 'Other'; o[k] = (o[k] || 0) + n; };
function parseUA(ua, touch) {
  let os = 'Other';
  if (/iPhone|iPod/.test(ua)) os = 'iPhone'; else if (/iPad/.test(ua)) os = 'iPad'; else if (/Android/.test(ua)) os = 'Android';
  else if (/Windows/.test(ua)) os = 'Windows'; else if (/Macintosh|Mac OS X/.test(ua)) os = touch > 1 ? 'iPad' : 'Mac';
  else if (/CrOS/.test(ua)) os = 'Chromebook'; else if (/Linux|X11/.test(ua)) os = 'Linux';
  let br = 'Other';
  if (/FBAN|FBAV/.test(ua)) br = 'Facebook app'; else if (/Instagram/.test(ua)) br = 'Instagram app'; else if (/EdgA?\/|Edg\//.test(ua)) br = 'Edge';
  else if (/OPR\/|Opera|OPT\//.test(ua)) br = 'Opera'; else if (/SamsungBrowser/.test(ua)) br = 'Samsung Internet'; else if (/UCBrowser/.test(ua)) br = 'UC Browser';
  else if (/Firefox|FxiOS/.test(ua)) br = 'Firefox'; else if (/CriOS|Chrome\//.test(ua)) br = 'Chrome'; else if (/Safari\//.test(ua)) br = 'Safari';
  return { os, br };
}
/* where did the visitor come from: ?src=… / utm_source (QR codes, posters, ads) first, then the referring website */
function sourceOf(req, body) {
  const tag = String(body.s || '').toLowerCase().replace(/[^\w.-]/g, '').slice(0, 24); if (tag) return 'Link: ' + tag;
  let h = String(body.r || '').toLowerCase().replace(/^www\./, '').replace(/[^\w.-]/g, '').slice(0, 80); if (!h) return 'Direct / WhatsApp / typed';
  const own = String(req.headers.host || '').toLowerCase().replace(/^www\./, ''); if (h === own) return 'Direct / WhatsApp / typed';
  if (/google\./.test(h)) return 'Google'; if (/bing\.com|duckduckgo|yahoo\./.test(h)) return 'Other search'; if (/facebook\.com|fb\.com|fb\.me/.test(h)) return 'Facebook';
  if (/instagram\.com/.test(h)) return 'Instagram'; if (/whatsapp|wa\.me/.test(h)) return 'WhatsApp'; if (/youtube\.com|youtu\.be/.test(h)) return 'YouTube';
  if (/(^|\.)t\.co$|twitter\.com|x\.com/.test(h)) return 'X / Twitter'; if (/t\.me|telegram/.test(h)) return 'Telegram';
  return h;
}
function recordHit(req, body) {
  const ua = String(req.headers['user-agent'] || ''); if (!ua || /bot|crawl|spider|slurp|preview|curl|wget|facebookexternalhit|monitor|uptime/i.test(ua)) return;
  const ip = clientIp(req), now = Date.now(); const r = hitRate.get(ip) || { n: 0, t: now }; if (now - r.t > 60000) { r.n = 0; r.t = now; } if (++r.n > 90) return; hitRate.set(ip, r);
  const raw = String(body.v || '').replace(/[^\w-]/g, '').slice(0, 40); if (raw.length < 8) return;
  const id = vhash(raw); live.set(id, now);
  const t = body.t, k = dayKey(now);
  if (t === 'item' || t === 'sec') {                                  // which product / offer / photo / section was opened
    const key = String(body.k || ''); const day = stats.days[k]; if (!day) return;   // only after the visit itself was counted
    if (t === 'item') {
      if (!/^[pog]:[\w-]{1,40}$/.test(key)) return;
      day.items = day.items || {}; bump(day.items, key);
      const lb = String(body.n || '').replace(/[<>]/g, '').slice(0, 80); if (lb && (stats.labels[key] || Object.keys(stats.labels).length < 800)) stats.labels[key] = lb;
    } else { if (!/^[a-z][\w-]{0,29}$/.test(key)) return; day.secs = day.secs || {}; bump(day.secs, key); }
    statsDirty = true; return;
  }
  if (t !== 'view') return;
  const d = stats.days[k] || (stats.days[k] = { views: 0, ids: [], visitors: 0 });
  if (!d.ids) d.ids = [];
  d.views++; stats.total.views++;
  if (!stats.since) stats.since = k;
  if (!d.ids.includes(id)) {                                          // first time this visitor is seen today
    const wasSeen = !!stats.seen[id];
    d.ids.push(id); d.visitors = d.ids.length;
    if (wasSeen) d.rt = (d.rt || 0) + 1; else d.nw = (d.nw || 0) + 1;
    const dv = parseUA(ua, Number(body.tp) || 0);
    d.dev = d.dev || {}; bump(d.dev, dv.os); d.br = d.br || {}; bump(d.br, dv.br);
    d.src = d.src || {}; bump(d.src, sourceOf(req, body));
  }
  if (!stats.seen[id]) { stats.seen[id] = 1; stats.total.visitors++; }
  statsDirty = true;
}
function statsSummary() {
  const now = Date.now(), today = dayKey(now), month = today.slice(0, 7), d7 = new Set(Array.from({ length: 7 }, (_, i) => dayKey(now - i * 86400000))), d30 = new Set(Array.from({ length: 30 }, (_, i) => dayKey(now - i * 86400000)));
  const agg = pred => { let views = 0; const ids = new Set(); let extra = 0; for (const [k, d] of Object.entries(stats.days)) if (pred(k)) { views += d.views || 0; if (d.ids) d.ids.forEach(x => ids.add(x)); else extra += d.visitors || 0; } return { views, visitors: ids.size + extra }; };
  const days = Array.from({ length: 14 }, (_, i) => { const k = dayKey(now - (13 - i) * 86400000), d = stats.days[k] || {}; return { date: k, views: d.views || 0, visitors: d.ids ? d.ids.length : (d.visitors || 0) }; });
  let liveN = 0; for (const [id, ts] of live) { if (now - ts < 75000) liveN++; else if (now - ts > 600000) live.delete(id); }
  return { live: liveN, today: agg(k => k === today), d7: agg(k => d7.has(k)), d30: agg(k => d30.has(k)), month: agg(k => k.startsWith(month)), total: { ...stats.total }, days, tz: TZ_MIN };
}
/* ---- report for any date range (admin "Visitor Stats" page) ---- */
const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s)) && !isNaN(Date.parse(s + 'T00:00:00Z'));
const addDays = (k, n) => new Date(Date.parse(k + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
const dayList = (from, to) => { const out = []; for (let k = from; k <= to && out.length < 800; k = addDays(k, 1)) out.push(k); return out; };
function aggDays(keys) {
  const o = { views: 0, visitors: 0, nw: 0, rt: 0, dev: {}, br: {}, src: {}, items: {}, secs: {} }, ids = new Set(); let extra = 0;
  for (const k of keys) {
    const d = stats.days[k]; if (!d) continue;
    o.views += d.views || 0; o.nw += d.nw || 0; o.rt += d.rt || 0;
    if (d.ids) d.ids.forEach(x => ids.add(x)); else extra += d.visitors || 0;
    for (const m of DIM_KEYS) if (d[m]) for (const [n, v] of Object.entries(d[m])) o[m][n] = (o[m][n] || 0) + v;
  }
  o.visitors = ids.size + extra; return o;
}
const topList = (m, n = 15) => Object.entries(m).map(([name, v]) => ({ name, n: v })).sort((a, b) => b.n - a.n).slice(0, n);
function statsReport(from, to) {
  const today = dayKey(); if (!isDay(to)) to = today; if (!isDay(from)) from = addDays(to, -6);
  if (from > to) [from, to] = [to, from];
  if (Date.parse(to) - Date.parse(from) > 400 * 86400000) from = addDays(to, -400);
  const keys = dayList(from, to), len = keys.length, pFrom = addDays(from, -len), pTo = addDays(from, -1);
  const cur = aggDays(keys), prev = aggDays(dayList(pFrom, pTo));
  const series = keys.map(k => { const d = stats.days[k] || {}; return { date: k, views: d.views || 0, visitors: d.ids ? d.ids.length : (d.visitors || 0) }; });
  const items = { p: [], o: [], g: [] };
  for (const [key, v] of Object.entries(cur.items)) { const ty = key[0]; if (items[ty]) items[ty].push({ key, name: stats.labels[key] || key.slice(2), n: v }); }
  for (const ty of Object.keys(items)) items[ty] = items[ty].sort((a, b) => b.n - a.n).slice(0, 15);
  const stored = Object.keys(stats.days).sort(); let liveN = 0; const now = Date.now(); for (const ts of live.values()) if (now - ts < 75000) liveN++;
  return {
    from, to, len, today, live: liveN, since: stats.since || stored[0] || '', storedDays: stored.length, firstDay: stored[0] || '', lastDay: stored[stored.length - 1] || '',
    cur: { views: cur.views, visitors: cur.visitors, nw: cur.nw, rt: cur.rt }, prev: { from: pFrom, to: pTo, views: prev.views, visitors: prev.visitors, nw: prev.nw, rt: prev.rt },
    series, dev: topList(cur.dev, 12), br: topList(cur.br, 12), src: topList(cur.src, 12), secs: topList(cur.secs, 20), items, total: { ...stats.total }
  };
}
function recomputeTotals() {
  const a = aggDays(Object.keys(stats.days)); stats.total = { views: a.views, visitors: a.visitors };
  const first = Object.keys(stats.days).sort()[0]; stats.since = first || '';
}
function deleteStats(b) {
  const mode = String(b.mode || '');
  if (mode === 'all') { stats = { total: { views: 0, visitors: 0 }, seen: {}, days: {}, labels: {}, since: '' }; live.clear(); }
  else {
    let del;
    if (mode === 'day' && isDay(b.date)) del = k => k === b.date;
    else if (mode === 'before' && isDay(b.date)) del = k => k < b.date;
    else if (mode === 'range' && isDay(b.from) && isDay(b.to)) del = k => k >= b.from && k <= b.to;
    else return false;
    for (const k of Object.keys(stats.days)) if (del(k)) delete stats.days[k];
    recomputeTotals();
  }
  statsDirty = true; saveStats(); return true;
}
loadStats(); setInterval(saveStats, 10000).unref(); setInterval(() => { const n = Date.now(); for (const [k, v] of hitRate) if (n - v.t > 120000) hitRate.delete(k); }, 120000).unref();
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { saveStats(); let done = false; const bye = () => { if (!done) { done = true; process.exit(0); } }; setTimeout(bye, 9500); cloud.flush(9000).then(bye, bye); });
process.on('exit', saveStats);

/* --------------------------- safe ZIP backup helpers (no dependencies) */
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0); }
  return (c ^ 0xffffffff) >>> 0;
}
function makeZip(entries) {
  const locals = [], centrals = []; let offset = 0;
  for (const ent of entries) {
    const name = Buffer.from(ent.name.replace(/\\/g, '/'), 'utf8');
    const raw = Buffer.isBuffer(ent.data) ? ent.data : Buffer.from(ent.data);
    const deflated = zlib.deflateRawSync(raw, { level: 6 });
    const useDeflate = deflated.length < raw.length; const body = useDeflate ? deflated : raw; const method = useDeflate ? 8 : 0; const crc = crc32(raw);
    const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50,0); lh.writeUInt16LE(20,4); lh.writeUInt16LE(0x0800,6); lh.writeUInt16LE(method,8); lh.writeUInt32LE(crc,14); lh.writeUInt32LE(body.length,18); lh.writeUInt32LE(raw.length,22); lh.writeUInt16LE(name.length,26);
    locals.push(lh,name,body);
    const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50,0); ch.writeUInt16LE(20,4); ch.writeUInt16LE(20,6); ch.writeUInt16LE(0x0800,8); ch.writeUInt16LE(method,10); ch.writeUInt32LE(crc,16); ch.writeUInt32LE(body.length,20); ch.writeUInt32LE(raw.length,24); ch.writeUInt16LE(name.length,28); ch.writeUInt32LE(offset,42);
    centrals.push(ch,name); offset += lh.length + name.length + body.length;
  }
  const central = Buffer.concat(centrals), local = Buffer.concat(locals), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50,0); end.writeUInt16LE(entries.length,8); end.writeUInt16LE(entries.length,10); end.writeUInt32LE(central.length,12); end.writeUInt32LE(local.length,16);
  return Buffer.concat([local,central,end]);
}
function readZip(buf) {
  /* Tolerant reader: uses the ZIP's central directory (works with ZIPs made by phones, Windows, macOS, WhatsApp, etc.).
     A damaged / unsupported / unsafe file is skipped and listed in out.bad - it never stops the whole restore. */
  const out = new Map(); out.bad = [];
  const short = n => String(n).split('/').pop().slice(0, 60);
  const take = (name, method, flags, crc, csize, usize, dataStart) => {
    if (!name || name.endsWith('/') || /(^|\/)(__MACOSX|\.DS_Store)/.test(name)) return;
    if (name.startsWith('/') || name.includes('\\') || name.split('/').some(x => x === '..')) return;
    try {
      if (flags & 1) throw new Error('encrypted');
      if (dataStart + csize > buf.length || usize > MAX_BACKUP_UPLOAD) throw new Error('cut');
      const comp = buf.subarray(dataStart, dataStart + csize); let data;
      if (method === 0) data = Buffer.from(comp); else if (method === 8) data = zlib.inflateRawSync(comp); else throw new Error('method');
      if (crc32(data) !== crc) throw new Error('crc');
      out.set(name, data);   /* a repeated name: the last one wins */
    } catch { out.bad.push(short(name)); }
  };
  let entries = [];
  try {
    let e = -1; for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { e = i; break; }
    if (e >= 0) {
      const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16);
      for (let k = 0; k < n && p + 46 <= buf.length && buf.readUInt32LE(p) === 0x02014b50; k++) {
        const nl = buf.readUInt16LE(p + 28), el = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32);
        entries.push({ flags: buf.readUInt16LE(p + 8), method: buf.readUInt16LE(p + 10), crc: buf.readUInt32LE(p + 16), csize: buf.readUInt32LE(p + 20), usize: buf.readUInt32LE(p + 24), lho: buf.readUInt32LE(p + 42), name: buf.subarray(p + 46, p + 46 + nl).toString('utf8') });
        p += 46 + nl + el + cl;
      }
    }
  } catch { entries = []; }
  if (entries.length) {
    if (entries.length > 20000) entries.length = 20000;
    for (const x of entries) {
      try {
        if (x.lho + 30 > buf.length || buf.readUInt32LE(x.lho) !== 0x04034b50) throw new Error('header');
        take(x.name, x.method, x.flags, x.crc, x.csize, x.usize, x.lho + 30 + buf.readUInt16LE(x.lho + 26) + buf.readUInt16LE(x.lho + 28));
      } catch { out.bad.push(short(x.name)); }
    }
  } else {   /* no central directory (cut-off file): read the entries one after another as far as possible */
    let p = 0, count = 0;
    while (p + 30 <= buf.length && buf.readUInt32LE(p) === 0x04034b50 && ++count <= 20000) {
      const flags = buf.readUInt16LE(p + 6), method = buf.readUInt16LE(p + 8), crc = buf.readUInt32LE(p + 14), csize = buf.readUInt32LE(p + 18), usize = buf.readUInt32LE(p + 22), nl = buf.readUInt16LE(p + 26), el = buf.readUInt16LE(p + 28);
      if (flags & 8) break;   /* sizes unknown without the central directory */
      const name = buf.subarray(p + 30, p + 30 + nl).toString('utf8'), ds = p + 30 + nl + el;
      take(name, method, flags, crc, csize, usize, ds); p = ds + csize;
    }
  }
  if (!out.size) throw new Error('no readable files inside');
  return out;
}
/* ----------------------------------------------------------- customer reviews */
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json');
let reviews = [];
const RV_STATUS = ['pending', 'approved', 'hidden'];
async function loadReviews() { try { const j = JSON.parse(await fsp.readFile(REVIEWS_FILE, 'utf8')); reviews = Array.isArray(j.items) ? j.items : []; } catch { reviews = []; } }
let rvVer = 1;
const saveReviews = () => { rvVer++; return serialize(() => writeJSONAtomic(REVIEWS_FILE, { items: reviews })); };
const rvClean = (v, max) => String(v ?? '').replace(/<[^>]*>/g, ' ').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
const rvStar = v => Math.min(5, Math.max(1, Math.round(Number(v)) || 5));
const rvDate = v => { const t = Date.parse(v); return Number.isFinite(t) ? new Date(t).toISOString() : new Date().toISOString(); };
function publicReviews() {
  return reviews.filter(r => r.status === 'approved').sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || String(b.date).localeCompare(String(a.date))).slice(0, 120)
    .map(r => ({ id: r.id, name: r.name, rating: r.rating, text: r.text, date: r.date, reply: r.reply || '', featured: !!r.featured }));
}
const publicContent = () => ({ ...content, reviews: publicReviews() });
const rvRate = new Map();
function rvLimited(req) {
  const ip = clientIp(req), now = Date.now(); const a = (rvRate.get(ip) || []).filter(t => now - t < 3600000);
  if (a.length >= 3) { rvRate.set(ip, a); return true; } a.push(now); rvRate.set(ip, a);
  if (rvRate.size > 5000) for (const [k, v] of rvRate) if (!v.some(t => now - t < 3600000)) rvRate.delete(k);
  return false;
}
async function submitReview(req, res) {
  const o = req.headers.origin; if (o) { try { if (new URL(o).host !== req.headers.host) return sendJSON(req, res, 403, { error: 'Forbidden' }); } catch { return sendJSON(req, res, 403, { error: 'Forbidden' }); } }
  if (content.site.reviewForm === false) return sendJSON(req, res, 403, { error: 'Reviews are closed.' });
  let b; try { b = await readJSON(req, 8192); } catch (e) { return sendJSON(req, res, e.status || 400, { error: 'Invalid request' }); }
  if (b.website || b.url) return sendJSON(req, res, 200, { ok: true, status: 'pending' });          // honeypot: pretend success
  if (Number(b.t) < 2500) return sendJSON(req, res, 200, { ok: true, status: 'pending' });          // submitted faster than a human can
  const name = rvClean(b.name, 60), text = rvClean(b.text, 500), rating = Number(b.rating);
  if (name.length < 2) return sendJSON(req, res, 400, { error: 'name' });
  if (text.length < 1) return sendJSON(req, res, 400, { error: 'text' });
  if (!(rating >= 1 && rating <= 5)) return sendJSON(req, res, 400, { error: 'rating' });
  if (/https?:\/\/|www\./i.test(text + ' ' + name)) return sendJSON(req, res, 400, { error: 'links' });
  if (rvLimited(req)) return sendJSON(req, res, 429, { error: 'limit' });
  if (reviews.some(r => r.text === text && r.name === name)) return sendJSON(req, res, 200, { ok: true, status: 'pending' });
  if (reviews.filter(r => r.status === 'pending').length >= 300) return sendJSON(req, res, 503, { error: 'busy' });
  const status = content.site.reviewAuto === true ? 'approved' : 'pending';
  reviews.push({ id: 'r' + crypto.randomBytes(6).toString('hex'), name, rating: rvStar(rating), text, status, source: 'customer', date: new Date().toISOString(), reply: '', featured: false });
  await saveReviews();
  return sendJSON(req, res, 200, { ok: true, status });
}
function rvFromAdmin(b, base = {}) {
  const r = { ...base };
  if ('name' in b) r.name = rvClean(b.name, 60);
  if ('text' in b) r.text = rvClean(b.text, 1000);
  if ('rating' in b) r.rating = rvStar(b.rating);
  if ('status' in b && RV_STATUS.includes(b.status)) r.status = b.status;
  if ('reply' in b) r.reply = rvClean(b.reply, 500);
  if ('date' in b) r.date = rvDate(b.date);
  if ('featured' in b) r.featured = !!b.featured;
  if ('note' in b) r.note = rvClean(b.note, 300);
  return r;
}
async function reviewsAdmin(req, res, route, method) {
  if (route === '/reviews' && method === 'GET') return sendJSON(req, res, 200, { items: [...reviews].sort((a, b) => String(b.date).localeCompare(String(a.date))), pending: reviews.filter(r => r.status === 'pending').length });
  if (route === '/reviews' && method === 'POST') {
    const r = rvFromAdmin(await readJSON(req, 16384), { id: 'r' + crypto.randomBytes(6).toString('hex'), status: 'approved', source: 'admin', date: new Date().toISOString(), rating: 5, reply: '', featured: false });
    if (!r.name || r.name.length < 2 || !r.text || r.text.length < 1) return sendJSON(req, res, 400, { error: 'Enter the customer name and the review text.' });
    reviews.push(r); await saveReviews(); return sendJSON(req, res, 200, { ok: true, item: r });
  }
  const m = route.match(/^\/reviews\/(r[0-9a-f]{12})$/); if (!m) return null;
  const i = reviews.findIndex(r => r.id === m[1]); if (i < 0) return sendJSON(req, res, 404, { error: 'Review not found' });
  if (method === 'PUT') {
    const n = rvFromAdmin(await readJSON(req, 16384), reviews[i]);
    if (!n.name || n.name.length < 2 || !n.text || n.text.length < 1) return sendJSON(req, res, 400, { error: 'Name and review text cannot be empty.' });
    reviews[i] = n; await saveReviews(); return sendJSON(req, res, 200, { ok: true, item: n });
  }
  if (method === 'DELETE') { reviews.splice(i, 1); await saveReviews(); return sendJSON(req, res, 200, { ok: true }); }
  return sendJSON(req, res, 405, { error: 'Method not allowed' });
}

const RP = { active: false, kind: '', phase: '', done: 0, total: 0, cancel: false };   /* backup / restore progress (read by the admin panel) */
async function fullBackupZip(includeAuth, track) {
  const list = []; let bigSkipped = 0;   /* videos over 50 MB stay on the server only (a ZIP is built in memory) */
  const addF = async (file, name) => { if (await exists(file)) list.push({ file, name }); };
  await addF(CONTENT_FILE,'data/content.json'); await addF(STATS_FILE,'data/stats.json'); await addF(REVIEWS_FILE,'data/reviews.json');
  if (includeAuth) await addF(AUTH_FILE,'data/admin.json');   /* optional: admin username + password HASHES (never plain passwords) */
  for (const dir of [UPLOAD_DIR, BACKUP_DIR]) {
    if (!(await exists(dir))) continue;
    for (const f of await fsp.readdir(dir)) {
      if (dir===BACKUP_DIR && !/^content-[\w.-]+\.json$/.test(f)) continue;
      const fp=path.join(dir,f); try { const st0 = await fsp.stat(fp); if (st0.isFile() && st0.size > 50 * 1048576) { bigSkipped++; continue; } if (st0.isFile()) list.push({ file: fp, name: (dir===UPLOAD_DIR?'data/uploads/':'data/backups/')+f }); } catch { /* skip */ }
    }
  }
  if (track) { RP.active = true; RP.kind = 'export'; RP.phase = 'Collecting files'; RP.done = 0; RP.total = list.length; RP.cancel = false; }
  const entries=[];
  try {
    for (const it of list) { try { entries.push({ name: it.name, data: await fsp.readFile(it.file) }); } catch { /* unreadable file is skipped */ } if (track) RP.done++; }
    entries.push({name:'manifest.json',data:JSON.stringify({app:'classix-home-needs',appVersion:APP_VERSION,backupFormat:2,created:new Date().toISOString(),includesAdminLogin:!!includeAuth},null,1)});
    entries.push({name:'BACKUP-INFO.txt',data:'Classix Home Needs full data backup. Includes ALL website content and settings (shop details, offers, products, gallery, social links, WhatsApp group switch, typography, menu, sizes), every uploaded photo/PDF, customer reviews, visitor statistics and content-version backups.'+(includeAuth?' It ALSO contains the admin login (username + hashed passwords) - keep this ZIP private.':'')});
    if (track) RP.phase = 'Packing the ZIP';
    return makeZip(entries);
  } finally { if (track) { RP.active = false; RP.phase = 'Ready to download'; } }
}

/* Restore a backup ZIP. Tolerant by design: every readable, valid file is restored; damaged / unknown / unsafe files are skipped
   (and listed in the warnings); the restore never stops because one file is wrong. */
const trim60 = n => String(n).split('/').pop().slice(0, 60);
function repairContent(c) {   /* fix the things validate() rejects, so a slightly-off backup can still be restored */
  const bad = v => v !== null && v !== undefined && v !== '' && (!isFinite(Number(v)) || Number(v) < 0);
  try {
    if (!strOf(c.shop, 'name').trim()) c.shop.name = (SEED && SEED.shop && SEED.shop.name) || 'Classix Home Needs';
    if (strOf(c.social, 'whatsappGroup').trim() && !WA_RE.test(strOf(c.social, 'whatsappGroup').trim())) c.social.whatsappGroup = '';
    const em = strOf(c.shop, 'email').trim(); if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) c.shop.email = '';
    const wn = strOf(c.shop, 'whatsapp').replace(/\D/g, ''); if (strOf(c.shop, 'whatsapp').trim() && (wn.length < 8 || wn.length > 15)) c.shop.whatsapp = '';
    if (Array.isArray(c.shop.phones)) c.shop.phones = c.shop.phones.filter(ph => !String(ph).trim() || String(ph).replace(/\D/g, '').length >= 7);
    const cl = strOf(c.site, 'creatorLink').trim(); if (cl && !/^https?:\/\/\S+$/i.test(cl)) c.site.creatorLink = '';
    for (const k of ['facebook', 'instagram', 'youtube', 'website']) { const v = strOf(c.social, k).trim(); if (v && !/^https?:\/\/[^\s]+$/i.test(v)) c.social[k] = ''; }
    c.products = (c.products || []).filter(p => p && typeof p === 'object' && p.id && String(p.name || '').trim());
    const ids = new Set(); c.products = c.products.filter(p => { if (ids.has(p.id)) return false; ids.add(p.id); return true; });
    for (const p of c.products) for (const k of ['price', 'mrp']) if (bad(p[k])) p[k] = '';
    for (const o of c.offers || []) if (o) for (const k of ['startDate', 'endDate']) if (o[k] && !/^\d{4}-\d{2}-\d{2}$/.test(o[k])) o[k] = '';
    for (const k of ['categories', 'gallery']) if (!Array.isArray(c[k])) c[k] = [];
  } catch { /* validate() decides */ }
  return c;
}
async function restoreBackup(req, res) {
  if (RP.active && RP.kind === 'restore') return sendJSON(req, res, 409, { error: 'A restore is already running. Please wait a moment.' });
  RP.active = true; RP.kind = 'restore'; RP.phase = 'Receiving the file'; RP.done = 0; RP.total = 0; RP.cancel = false;
  try { return await restoreInner(req, res); } catch (e) { console.error('restore failed:', e); return sendJSON(req, res, 500, { error: 'The restore could not be completed: ' + (e && e.message || 'unknown problem') + '. Your current website was not damaged.' }); }
  finally { RP.active = false; RP.phase = 'Finished'; }
}
async function restoreInner(req, res) {
  let raw; try { raw = await readBody(req, MAX_BACKUP_UPLOAD); } catch (e) { return sendJSON(req, res, e.status || 400, { error: e.status === 413 ? 'This backup is larger than 100 MB.' : 'The upload was interrupted. Please try again.' }); }
  RP.phase = 'Reading the ZIP';
  let files; try { files = readZip(raw); } catch (e) { return sendJSON(req, res, 400, { error: 'This file could not be opened as a ZIP (' + e.message + '). Please choose another file.' }); }
  const warnings = files.bad.map(n => 'Skipped damaged file: ' + n);
  const wantAuth = new URL(req.url, 'http://x').searchParams.get('auth') === '1';
  const cand = [], backupsJson = [], uploads = []; let statsObj = null, rvObj = null, authObj = null, skipped = files.bad.length;
  const ignore = /(^|\/)(vendor|pdfjs|public|admin|lib|node_modules)\//;
  for (const [name, data] of files) {
    if (ignore.test(name)) continue;
    const b = name.split('/').pop();
    if (/\.json$/i.test(b)) {
      let j; try { j = JSON.parse(data.toString('utf8').replace(/^\uFEFF/, '')); } catch { warnings.push('Skipped damaged file: ' + trim60(b)); skipped++; continue; }
      if (!j || typeof j !== 'object' || Array.isArray(j)) continue;
      if (/(^|\/)backups\/content-[\w.-]+\.json$/.test(name)) { if (j.shop && j.site) backupsJson.push([b, data]); continue; }
      if (j.shop && j.site && typeof j.shop === 'object' && typeof j.site === 'object') { cand.push({ name, j, pref: /(^|\/)data\/content\.json$/.test(name) ? 3 : /(^|\/)content\.json$/.test(name) ? 2 : 1 }); continue; }
      if (j.days && j.total && typeof j.days === 'object') { statsObj = statsObj || j; continue; }
      if (Array.isArray(j.items) && j.items.some(r => r && typeof r.id === 'string' && typeof r.text === 'string')) { rvObj = rvObj || j; continue; }
      if (j.user && j.s1 && j.h1) { authObj = authObj || j; continue; }
      continue;   /* manifest or another harmless file */
    }
    if (/\.(jpe?g|png|webp|gif|pdf|mp4|webm|mov)$/i.test(b)) {
      if (!/^[A-Za-z0-9._-]+$/.test(b) || b === '.' || b === '..') { warnings.push('Skipped file with an unsupported name: ' + trim60(b)); skipped++; continue; }
      if (!sniff(data)) { warnings.push('Skipped a file that is not a real picture / PDF: ' + trim60(b)); skipped++; continue; }
      if (!/(^|\/)uploads\//.test(name) && /(^|\/)(seed|assets|icons?)\//.test(name) && !/uploads/.test(name)) continue;
      uploads.push([b, data]);
    }
  }
  if (!cand.length && backupsJson.length) { backupsJson.sort((a, b) => (a[0] < b[0] ? 1 : -1)); try { cand.push({ name: backupsJson[0][0], j: JSON.parse(backupsJson[0][1].toString('utf8').replace(/^\uFEFF/, '')), pref: 0 }); } catch { /* none */ } }
  cand.sort((a, b) => b.pref - a.pref || (Number(b.j.v) || 0) - (Number(a.j.v) || 0));
  let normalized = null;
  for (const cd of cand) {   /* the first file that is a valid website content file wins; the others are skipped */
    try {
      let n = normalize(cd.j), v = validate(n);
      if (v) { const merged = { ...SEED, ...cd.j }; for (const k of Object.keys(SEED || {})) if (SEED[k] && typeof SEED[k] === 'object' && !Array.isArray(SEED[k]) && cd.j[k] && typeof cd.j[k] === 'object' && !Array.isArray(cd.j[k])) merged[k] = { ...SEED[k], ...cd.j[k] }; n = normalize(repairContent(merged)); v = validate(n); if (!v) warnings.push('Some settings in the backup were missing or invalid and were fixed automatically.'); }
      if (!v) { normalized = n; break; }
      warnings.push('Skipped a content file that could not be used: ' + trim60(cd.name)); skipped++;
    } catch { warnings.push('Skipped a content file that could not be read: ' + trim60(cd.name)); skipped++; }
  }
  if (!normalized && !uploads.length && !statsObj && !rvObj && !(wantAuth && authObj)) return sendJSON(req, res, 400, { error: 'Nothing in this ZIP could be restored (no website content, pictures, statistics or reviews were found). Please choose a backup ZIP downloaded from this admin panel.' });
  RP.total = uploads.length + backupsJson.length + 5; RP.done = 0;
  RP.phase = 'Saving a safety copy'; 
  try { await backupCurrent(); const oldZip = await fullBackupZip(true); await fsp.writeFile(path.join(BACKUP_DIR, `pre-restore-${Date.now()}.zip`), oldZip); const pre = (await fsp.readdir(BACKUP_DIR)).filter(f => /^pre-restore-\d+\.zip$/.test(f)).sort(); for (const f of pre.slice(0, Math.max(0, pre.length - 1))) { await fsp.unlink(path.join(BACKUP_DIR, f)).catch(() => {}); cloud.removeKeys(['backups/' + f]).catch(() => {}); } } catch { /* the safety copy is a bonus - never block the restore */ }
  RP.done++;
  await fsp.mkdir(UPLOAD_DIR, { recursive: true }).catch(() => {}); await fsp.mkdir(BACKUP_DIR, { recursive: true }).catch(() => {});
  RP.phase = 'Restoring pictures and PDFs'; let pics = 0;
  for (const [b, data] of uploads) {   /* pictures first, so the content never points to a missing picture; existing uploads are kept */
    if (RP.cancel) break;
    try { await fsp.writeFile(path.join(UPLOAD_DIR, b), data); pics++; } catch { warnings.push('Could not save picture: ' + trim60(b)); skipped++; }
    RP.done++;
  }
  if (RP.cancel) return sendJSON(req, res, 200, { ok: true, cancelled: true, message: 'Restore cancelled. Website content was NOT changed' + (pics ? ' (' + pics + ' pictures that were already copied were kept - they do no harm).' : '.') });
  const did = [];
  if (normalized) {
    RP.phase = 'Restoring website content';
    try { normalized.v = Math.max(Date.now(), (content && content.v || 0) + 1); await writeJSONAtomic(CONTENT_FILE, normalized); content = normalized; did.push('website content'); } catch { warnings.push('Website content could not be saved.'); }
  } else warnings.push('No usable website content file was found - your current content was kept.');
  RP.done++;
  if (pics) did.push(pics + ' picture' + (pics > 1 ? 's' : '') + '/PDF' + (pics > 1 ? 's' : ''));
  if (statsObj && statsObj.days && statsObj.total) { RP.phase = 'Restoring visitor statistics'; try { await writeJSONAtomic(STATS_FILE, statsObj); stats = statsObj; stats.labels = stats.labels || {}; stats.since = stats.since || ''; for (const d of Object.values(stats.days)) delete d.area; statsDirty = false; did.push('visitor statistics'); } catch { warnings.push('Visitor statistics could not be restored.'); } }
  RP.done++;
  if (rvObj) { RP.phase = 'Restoring reviews'; try { reviews = rvObj.items.filter(r => r && typeof r.id === 'string' && typeof r.name === 'string' && typeof r.text === 'string' && RV_STATUS.includes(r.status)).slice(0, 5000); await saveReviews(); did.push('reviews'); } catch { warnings.push('Reviews could not be restored.'); } }
  RP.done++;
  RP.phase = 'Restoring saved versions'; let bk = 0;
  for (const [b, data] of backupsJson) { try { await fsp.writeFile(path.join(BACKUP_DIR, b), data); bk++; } catch { /* skip */ } RP.done++; }
  if (bk) did.push(bk + ' saved versions');
  let loggedOut = false, authRestored = false;
  if (wantAuth && authObj) { try { if (authValid(authObj)) { auth = { user: authObj.user, s1: authObj.s1, h1: authObj.h1, s2: authObj.s2, h2: authObj.h2, mustChange: false, epoch: Date.now() }; await writeJSONAtomic(AUTH_FILE, auth); authMtime = (await fsp.stat(AUTH_FILE)).mtimeMs; sessions.clear(); loggedOut = true; authRestored = true; did.push('admin login'); } } catch { warnings.push('The admin login could not be restored - your current login was kept.'); } }
  cloud.schedule(500);
  const msg = 'Restored: ' + (did.length ? did.join(', ') : 'nothing new') + (skipped ? '. ' + skipped + ' wrong/damaged file' + (skipped > 1 ? 's were' : ' was') + ' skipped automatically.' : '.') + (authRestored ? ' Please sign in again with the backup\'s username and password.' : ' Your admin password was kept unchanged.');
  return sendJSON(req, res, 200, { ok: true, loggedOut, skipped, warnings: warnings.slice(0, 12), message: msg, content });
}

/* -------------------------------------------------------------- admin API */
async function adminApi(req, res, route) {
  const method = req.method;
  await refreshAuth();
  const mutating = method !== 'GET' && method !== 'HEAD';
  if (mutating) {
    if (req.headers['x-requested-with'] !== 'cx') return sendJSON(req, res, 403, { error: 'Forbidden' });
    const o = req.headers.origin;
    if (o) { try { if (new URL(o).host !== req.headers.host) return sendJSON(req, res, 403, { error: 'Forbidden' }); } catch { return sendJSON(req, res, 403, { error: 'Forbidden' }); } }
  }

  if (route === '/session' && method === 'GET') {
    await refreshAuth();
    let t = sessionOf(req, false); const extra = {};
    if (t && REAUTH_ON_LOAD && new URL(req.url, 'http://x').searchParams.get('fresh') === '1') { sessions.delete(t); t = null; extra['Set-Cookie'] = cookieHeader(req, '', 0); }
    return sendJSON(req, res, 200, { authed: !!t, mustChange: !!(t && auth.mustChange), idleMinutes: IDLE_MS / 60000 }, extra);
  }
  if (route === '/login' && method === 'POST') {
    await refreshAuth();
    const ip = clientIp(req); const a = attempts.get(ip) || { n: 0, until: 0 };
    if ((a.n >= 5 && a.until > Date.now()) || (globalFail.n >= 50 && globalFail.until > Date.now())) return sendJSON(req, res, 429, { error: 'Too many attempts. Try again in a few minutes.' });
    const body = await readJSON(req, 10 * 1024);
    const uOk = checkUser(body.username), pOk = checkPw(body.password);
    if (!(uOk && pOk)) {
      a.n += 1; a.until = Date.now() + 15 * 60 * 1000; attempts.set(ip, a);
      globalFail.n += 1; globalFail.until = Date.now() + 15 * 60 * 1000;
      await new Promise(r => setTimeout(r, 500 + Math.min(a.n, 6) * 300));
      return sendJSON(req, res, 401, { error: 'Wrong username or password' });
    }
    attempts.delete(ip); globalFail.n = 0;
    const token = crypto.randomBytes(32).toString('hex'), now = Date.now();
    sessions.set(token, { c: now, l: now, ep: auth.epoch || 0 });
    return sendJSON(req, res, 200, { ok: true, mustChange: !!auth.mustChange, idleMinutes: IDLE_MS / 60000 }, { 'Set-Cookie': cookieHeader(req, token, null) });
  }
  const tok = sessionOf(req, req.headers['x-poll'] !== '1');
  if (!tok) return sendJSON(req, res, 401, { error: 'Please sign in' });

  if (route === '/logout' && method === 'POST') {
    sessions.delete(tok);
    return sendJSON(req, res, 200, { ok: true }, { 'Set-Cookie': cookieHeader(req, '', 0) });
  }
  if (route === '/password' && method === 'POST') {
    const b = await readJSON(req, 10 * 1024);
    if (!checkPw(b.current)) return sendJSON(req, res, 400, { error: 'Current password is wrong' });
    const user = String(b.username || auth.user).trim(), n1 = b.next1 || null, n2 = b.next2 || null;
    if (!userOk(user)) return sendJSON(req, res, 400, { error: 'Username: 3-40 letters, numbers or . _ @ -' });
    if ((n1 && !pwOk(n1)) || (n2 && !pwOk(n2)) || (n1 && n2 && n1 === n2) || (n1 && eqHash(n1, auth.s2, auth.h2)) || (n2 && eqHash(n2, auth.s1, auth.h1))) return sendJSON(req, res, 400, { error: PW_RULE });
    await saveAuth(user, n1, n2); sessions.clear();
    const now = Date.now(); sessions.set(tok, { c: now, l: now, ep: auth.epoch });
    return sendJSON(req, res, 200, { ok: true, username: auth.user });
  }

  /* everything below needs the password to have been changed first */
  if (auth.mustChange) return sendJSON(req, res, 403, { error: 'Please change the default password first', mustChange: true });

  if (route === '/content' && method === 'GET') return sendJSON(req, res, 200, content);

  if (route === '/content' && method === 'PUT') {
    const body = await readJSON(req);
    if (Number(body.baseV) !== content.v) return sendJSON(req, res, 409, { error: 'The website content was changed somewhere else (another tab or device). Reload this page and try again.', v: content.v });
    let next = body.content;
    const err = validate(next); if (err) return sendJSON(req, res, 400, { error: err });
    next = await externalize(next);
    const out = await saveContent(next);
    return sendJSON(req, res, 200, { ok: true, v: out.v, content: body.replace ? out : undefined });
  }

  if (route === '/upload' && method === 'POST') {
    let up; try { up = await receiveUpload(req); } catch (e) { if (e.status === 413) return sendJSON(req, res, 413, { error: e.photo ? 'File is too big. The maximum size is 20 MB per photo.' : 'This video is too large for the server disk limit.' }); throw e; }
    if (up.file) {   /* video, already on disk */
      const final = path.join(UPLOAD_DIR, up.name);
      if (await exists(final)) await fsp.unlink(up.file).catch(() => {}); else { await fsp.rename(up.file, final); cloud.schedule(1500); }
      return sendJSON(req, res, 200, { ok: true, url: '/uploads/' + up.name });
    }
    let buf = up.buf;
    if (!buf.length) return sendJSON(req, res, 400, { error: 'The file is empty.' });
    if (isHeic(buf)) {
      try { buf = await convertHeic(buf); }
      catch (e) { console.error('HEIC conversion failed:', e.message); return sendJSON(req, res, 422, { error: 'This HEIC photo could not be converted. Please set the phone camera to "Most Compatible" (JPEG) or try another photo.', heicFail: true }); }
    }
    const saved = await saveImage(buf);
    if (!saved) return sendJSON(req, res, 400, { error: 'This file type is not allowed. Please use JPG, PNG, HEIC, PDF or (hero slides) MP4 / WebM / MOV video.' });
    return sendJSON(req, res, 200, { ok: true, url: saved.url });
  }

  if (route === '/backup/export' && method === 'GET') {
    const zip = await fullBackupZip(new URL(req.url, 'http://x').searchParams.get('auth') === '1', true);
    const d = new Date();
    const stamp = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}_${String(d.getHours()).padStart(2,'0')}-${String(d.getMinutes()).padStart(2,'0')}-${String(d.getSeconds()).padStart(2,'0')}`;
    return send(req, res, 200, zip, { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="classix-home-needs-full-backup-${stamp}.zip"`, ...NO_STORE });
  }
  if (route === '/backup/restore' && method === 'POST') return await restoreBackup(req, res);
  if (route === '/backup/progress' && method === 'GET') return sendJSON(req, res, 200, { active: RP.active, kind: RP.kind, phase: RP.phase, done: RP.done, total: RP.total });
  if (route === '/backup/cancel' && method === 'POST') { RP.cancel = true; return sendJSON(req, res, 200, { ok: true }); }
  if (route === '/keepawake/reset' && method === 'POST') { keepAwakeOk = 0; keepAwakeFail = 0; return sendJSON(req, res, 200, { ...cloud.status(), keepAwake: kaInfo() }); }
  if (route === '/memory' && method === 'GET') return sendJSON(req, res, 200, memoryStatus());
  if (route === '/cloud/status' && method === 'GET') { if (cloud.enabled && req.url.includes('live=1')) await cloud.refresh().catch(() => {}); return sendJSON(req, res, 200, { ...cloud.status(), keepAwake: kaInfo() }); }
  if (route === '/keepawake' && method === 'POST') {
    const b = (await readJSON(req)) || {}; if ('enabled' in b) KEEP_AWAKE_ON = !!b.enabled; if ('minutes' in b) { KEEP_AWAKE_MIN = clampMin(b.minutes); kaRestart(); }
    await writeJSONAtomic(KA_FILE, { keepAwake: KEEP_AWAKE_ON, minutes: KEEP_AWAKE_MIN });
    return sendJSON(req, res, 200, { ...cloud.status(), keepAwake: kaInfo() });
  }
  if (route === '/cloud/sync' && method === 'POST') { await cloud.refresh(); return sendJSON(req, res, 200, { ...cloud.status(), keepAwake: kaInfo() }); }
  if (route === '/stats' && method === 'GET') return sendJSON(req, res, 200, statsSummary());
  if (route === '/stats/report' && method === 'POST') {
    const b = (await readJSON(req)) || {}, td = dayKey(), r = String(b.range || ''); let from = String(b.from || ''), to = String(b.to || '');
    if (r === 'today') from = to = td; else if (r === 'yesterday') from = to = addDays(td, -1); else if (r === 'month') { from = td.slice(0, 7) + '-01'; to = td; }
    else if (r === 'all') { from = Object.keys(stats.days).sort()[0] || td; to = td; }
    else if (/^\d{1,3}$/.test(r) && +r >= 1) { to = td; from = addDays(td, -(+r - 1)); }
    return sendJSON(req, res, 200, statsReport(from, to));
  }
  if (route === '/stats/delete' && method === 'POST') {
    const b = (await readJSON(req)) || {};
    if (!deleteStats(b)) return sendJSON(req, res, 400, { error: 'Choose a valid date first' });
    cloud.schedule(500);
    return sendJSON(req, res, 200, { ok: true, report: statsReport('', '') });
  }
  if (route === '/backups' && method === 'GET') {
    const files = (await fsp.readdir(BACKUP_DIR)).filter(f => /^content-[\w.-]+\.json$/.test(f) || /^pre-restore-\d+\.zip$/.test(f)).sort().reverse();
    const list = [];
    for (const f of files) { try { const st = await fsp.stat(path.join(BACKUP_DIR, f)); list.push({ name: f, time: st.mtimeMs, size: st.size, zip: f.endsWith('.zip') }); } catch { /* vanished */ } }
    return sendJSON(req, res, 200, { backups: list, total: list.reduce((a, b) => a + b.size, 0) });
  }
  if (route === '/backups/delete' && method === 'POST') {
    const b = await readJSON(req, 20 * 1024); let names = [];
    const all = (await fsp.readdir(BACKUP_DIR)).filter(f => /^content-[\w.-]+\.json$/.test(f) || /^pre-restore-\d+\.zip$/.test(f));
    if (b.keepLatest !== undefined) { const keep = Math.max(1, Math.min(100, Math.round(Number(b.keepLatest) || 5))); const js = all.filter(f => f.startsWith('content-')).sort(); const zs = all.filter(f => f.endsWith('.zip')).sort(); names = [...js.slice(0, Math.max(0, js.length - keep)), ...zs.slice(0, Math.max(0, zs.length - 1))]; }
    else names = (Array.isArray(b.names) ? b.names : []).map(n => path.basename(String(n))).filter(n => all.includes(n));
    let freed = 0, removed = 0;
    for (const n of names) { try { const st = await fsp.stat(path.join(BACKUP_DIR, n)); await fsp.unlink(path.join(BACKUP_DIR, n)); freed += st.size; removed++; } catch { /* skip */ } }
    if (removed) await cloud.removeKeys(names.map(n => 'backups/' + n)).catch(() => {});
    if (cloud.enabled) await cloud.refresh().catch(() => {});
    return sendJSON(req, res, 200, { ok: true, removed, freed });
  }
  if (route === '/restore' && method === 'POST') {
    const b = await readJSON(req, 10 * 1024);
    const name = path.basename(String(b.name || ''));
    if (!/^content-[\w.-]+\.json$/.test(name)) return sendJSON(req, res, 400, { error: 'Bad backup name' });
    let data; try { data = JSON.parse(await fsp.readFile(path.join(BACKUP_DIR, name), 'utf8')); } catch { return sendJSON(req, res, 404, { error: 'Backup not found' }); }
    const err = validate(normalize(data)); if (err) return sendJSON(req, res, 400, { error: err });
    const out = await saveContent(data);
    return sendJSON(req, res, 200, { ok: true, v: out.v, content: out });
  }
  if (route === '/cleanup' && method === 'POST') {
    const refs = await referencedUploads(); let removed = 0, bytes = 0;
    for (const f of await fsp.readdir(UPLOAD_DIR)) {
      if (f.endsWith('.tmp') || refs.has(f)) continue;
      const p = path.join(UPLOAD_DIR, f); const st = await fsp.stat(p);
      if (Date.now() - st.mtimeMs < 60 * 60 * 1000) continue; // keep very recent uploads
      await fsp.unlink(p).catch(() => {}); removed++; bytes += st.size;
    }
    return sendJSON(req, res, 200, { ok: true, removed, bytes });
  }
  if (route === '/reviews' || route.startsWith('/reviews/')) { if (!sessionOf(req, true)) return sendJSON(req, res, 401, { error: 'Please sign in' }); const r = await reviewsAdmin(req, res, route, method); if (r !== null) return r; }
  return sendJSON(req, res, 404, { error: 'Not found' });
}

/* ------------------------------------------------------------------ pages */
/* version number of a file (changes when the file changes) so browsers can keep it for a year */
const verCache = new Map();
function fileVer(file) {
  try { const st = fs.statSync(file), k = file + st.mtimeMs + st.size; const c = verCache.get(file); if (c && c.k === k) return c.v; const v = Math.round(st.mtimeMs).toString(36) + st.size.toString(36); verCache.set(file, { k, v }); return v; } catch { return '0'; }
}
/* shared bits the search-engine layer (lib/seo.js) needs */
const SITE_BASE_NOW = () => (PUBLIC_URL || String(process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, '') || (/^https?:\/\/(?!localhost$)/.test(reqBaseNow) ? reqBaseNow : ''));
function SEO_CTX(c, o = {}) {
  const base = o.base !== undefined ? o.base : SITE_BASE_NOW();
  const abs = o.abs || (u => (base && String(u).startsWith('/') ? base + u : u));
  const si = c.site || {}, lg = si.logo || DEFAULT_LOGO, custom = lg !== DEFAULT_LOGO;
  return { names: [], desc: '', title: '', brandLogo: abs('/assets/classix-home-needs-logo.png'), modified: SEO.stamp(c, BOOT_AT), squareIcon: custom ? lg : '/assets/icon-512.png', logoPath: lg,
    ogImage: abs(custom ? lg : '/assets/og-default.png'), ...o, base, abs };
}
const pageCache = new WeakMap();
const seoPageCache = new WeakMap();
/* shared product link  /?p=<id> : same page, but WhatsApp / Facebook previews show that product (name, price line, photo) */
function shareTweak(html, h, prod) {
  if (!prod) return [html, h];
  const e = escHtml, img0 = (prod.images || []).find(x => /\.(jpe?g|png|webp|gif)(\?|$)/i.test(String(x))), t = e(prod.name + ' – ' + (content.shop.name || '')),
    d = e([prod.nameTa, prod.price != null && prod.price !== '' ? '₹' + prod.price : '', prod.description || ''].filter(Boolean).join(' · ').slice(0, 200));
  let o = html.replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${t}">`).replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${d}">`)
    .replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${t}">`).replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${d}">`);
  if (img0) { const u = (PUBLIC_URL || reqBaseNow) && img0.startsWith('/') ? (PUBLIC_URL || reqBaseNow) + img0 : img0; o = o.replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${e(u)}">`).replace(/<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${e(u)}">`).replace(/<meta name="twitter:card" content="[^"]*">/, '<meta name="twitter:card" content="summary_large_image">'); }
  return [o, { ...h, ETag: h.ETag.replace(/"$/, '-s' + String(prod.id).replace(/[^\w-]/g, '') + '"') }];
}
let reqBaseNow = '';
async function renderCustomerPage(req, res, prod) {
  const out = (html, h) => { const [a, b] = shareTweak(html, h, prod); return send(req, res, 200, a, b); };
  const hit = pageCache.get(content);
  if (hit && hit.base === SITE_BASE_NOW() && hit.rv === rvVer && hit.sv === fileVer(path.join(ROOT, 'public', 'assets', 'site.js')) + fileVer(path.join(ROOT, 'public', 'assets', 'site.css')) && hit.t === fileVer(path.join(ROOT, 'public', 'index.html'))) return out(hit.html, hit.h);
  let tpl = await fsp.readFile(path.join(ROOT, 'public', 'index.html'), 'utf8');
  const c = content, s = c.shop, si = c.site;
  const SITE_BASE = SITE_BASE_NOW();
  const cityTa = s.city === 'Natham' ? 'நத்தம்' : (s.city || '');
  const defTitle = `${s.name}, ${s.city || ''} | ${s.nameTa || ''} ${cityTa} – Retail & Wholesale`;
  const title = String(si.seoTitle || '').trim() || defTitle;
  const adr = (Array.isArray(s.address) ? s.address : []).slice(0, 3).join(', ');
  const catNames = (Array.isArray(c.categories) ? c.categories : []).filter(x => x && x.visible !== false && x.name).map(x => x.name).slice(0, 6).join(', ');
  const hrs = (Array.isArray(s.hours) && s.hours[0]) ? String(s.hours[0]).replace(/^.*\|\s*/, '') : '';
  const desc = String(si.seoDesc || '').trim() || `${s.name} (also written Classic Home Needs), ${s.city || ''}, Dindigul – retail & wholesale ${catNames || 'home needs'}.${hrs ? ' Open ' + hrs + '.' : ''} ${s.nameTa || ''} ${cityTa}`.trim().replace(/\s+/g, ' ');
  const seed = JSON.stringify({ ...c, reviews: publicReviews() }).replace(/</g, '\\u003c').split(String.fromCharCode(0x2028)).join('\\u2028').split(String.fromCharCode(0x2029)).join('\\u2029');
  const logoPath = si.logo || DEFAULT_LOGO, logo = escHtml(logoPath);
  const customLogo = logoPath !== DEFAULT_LOGO;
  const icon = customLogo ? logoPath : '/assets/icon-512.png';
  const abs = u => PUBLIC_URL && u.startsWith('/') ? PUBLIC_URL + u : u;
  const sv = fileVer(path.join(ROOT, 'public', 'assets', 'site.js')), cv = fileVer(path.join(ROOT, 'public', 'assets', 'site.css'));
  /* ---- Google / sharing data: names people search, shop details, logo ---- */
  const abs2 = u => (SITE_BASE && String(u).startsWith('/') ? SITE_BASE + u : u);
  const squareIcon = customLogo ? logoPath : '/assets/icon-512.png';
  const names = SEO.names(c);
  const addrLines = Array.isArray(s.address) ? s.address : [String(s.address || '')];
  const ogImage = abs2(customLogo ? logoPath : '/assets/og-default.png');
  const X = SEO_CTX(c, { base: SITE_BASE, abs: abs2, names, desc, title, ogImage, squareIcon, logoPath, brandLogo: abs2('/assets/classix-home-needs-logo.png') });
  const ld = SEO.homeLd(c, X);
  const gv = String(si.googleVerify || process.env.GOOGLE_SITE_VERIFICATION || '').trim().replace(/[^\w-]/g, '');
  const hl = SITE_BASE ? `<link rel="alternate" hreflang="ta" href="${escHtml(SITE_BASE + '/')}"><link rel="alternate" hreflang="en" href="${escHtml(SITE_BASE + '/')}"><link rel="alternate" hreflang="x-default" href="${escHtml(SITE_BASE + '/')}">` : '';
  const seoHead = (SITE_BASE ? `<link rel="canonical" href="${escHtml(SITE_BASE + '/')}"><meta property="og:url" content="${escHtml(SITE_BASE + '/')}">` : '') + hl
    + `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"><meta property="og:site_name" content="${escHtml(s.name)}"><meta property="og:locale" content="ta_IN"><meta property="og:locale:alternate" content="en_IN"><meta property="og:image:alt" content="${escHtml(s.name + ' – ' + (s.city || ''))}">`
    + `<meta name="twitter:card" content="${customLogo ? 'summary' : 'summary_large_image'}"><meta name="twitter:title" content="${escHtml(title)}"><meta name="twitter:description" content="${escHtml(desc)}"><meta name="twitter:image" content="${escHtml(ogImage)}"><meta name="application-name" content="${escHtml(s.name)}"><meta name="format-detection" content="telephone=yes">`
    + (customLogo ? '' : '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">')
    + (gv ? `<meta name="google-site-verification" content="${escHtml(gv)}">` : '')
    + ((bv => /^[\w-]{20,60}$/.test(bv) ? `<meta name="msvalidate.01" content="${escHtml(bv)}">` : '')(String(si.bingVerify || process.env.BING_SITE_VERIFICATION || '').trim()))
    + `<link rel="alternate" type="text/markdown" href="/index.md" title="Markdown copy for AI assistants"><link rel="sitemap" type="application/xml" href="/sitemap.xml"><meta name="author" content="${escHtml(s.name)}"><meta name="keywords" content="${escHtml([...new Set([...SEO.KEYWORDS, ...String(si.seoKeywords || '').split(',').map(x => x.trim()).filter(Boolean)])].join(', '))}"><meta name="geo.region" content="IN-TN"><meta name="geo.placename" content="${escHtml(s.city || '')}">`
    + `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` + SEO.NOJS_CSS;
  tpl = tpl.replace('{{SPLASH_MARK}}', `<img class="splash-logo" src="${logo}" alt="" decoding="async" fetchpriority="high">`)
    .replace('{{ICON}}', () => (customLogo
        ? `<link rel="icon" href="${escHtml(icon)}"><link rel="apple-touch-icon" href="${escHtml(icon)}">`
        : `<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="48x48" href="/assets/icon-48.png"><link rel="icon" type="image/png" sizes="96x96" href="/assets/icon-96.png"><link rel="icon" type="image/png" sizes="192x192" href="/assets/icon-192.png"><link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">`)
      + `<link rel="manifest" href="/manifest.webmanifest"><link rel="preload" as="image" href="${logo}">` + seoHead)
    .replace('{{TYPO_FONTS}}', () => { const fh = escHtml(T.fontsHref(c.site.typo ? c.site.typo : T.resolve(c.site))); return `<link rel="stylesheet" href="${fh}" media="print" data-cxfont><noscript><link rel="stylesheet" href="${fh}"></noscript>`; })
    .replace('{{TYPO_STYLE}}', () => `<style id="cx-typo">${T.css(T.resolve(c.site))}</style>`)
    .replace('{{SHOPNAME}}', escHtml(s.name)).replace('{{OGIMG}}', `<meta property="og:image" content="${escHtml(ogImage)}">`)
    .replace('/assets/site.css', '/assets/site.css?v=' + cv).replace(/\/assets\/site\.js(?=")/g, '/assets/site.js?v=' + sv);
  tpl = tpl.replace('{{PRERENDER}}', () => SEO.homeHtml(c, X)).replace(/\{\{TITLE\}\}/g, escHtml(title)).replace(/\{\{DESC\}\}/g, escHtml(desc))
    .replace('{{SEED}}', () => `<script id="seed" type="application/json">${seed}</script>`);
  const h = { 'Content-Type': MIME['.html'], ...NO_STORE, ETag: '"p' + fileVer(path.join(ROOT, 'public', 'index.html')) + '-' + (content.v || 0) + '-' + rvVer + '-' + sv + cv + '"',
    'Content-Security-Policy': "default-src 'self'; media-src 'self' blob: data: https:; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https:; frame-src https://www.google.com https://maps.google.com; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()', Vary: 'Accept', Link: '</sitemap.xml>; rel="sitemap"; type="application/xml", </llms.txt>; rel="describedby"; type="text/plain", </index.md>; rel="alternate"; type="text/markdown"' };
  pageCache.set(content, { base: SITE_BASE, rv: rvVer, sv: sv + cv, t: fileVer(path.join(ROOT, 'public', 'index.html')), html: tpl, h });
  out(tpl, h);
}
function seoNames() { return SEO.names(content); }
/* crawlable pages: /products, /category/<id>/<name>, /product/<id>/<name> – built from the same content the admin edits */
async function renderSeoPage(req, res, p, base) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return notFound(req, res);
  let m = seoPageCache.get(content); if (!m) { m = new Map(); seoPageCache.set(content, m); }
  const key = base + '|' + p;
  let r = m.get(key);
  if (!r) {
    const X = SEO_CTX(content, { base, names: seoNames() });
    const o = SEO.page(content, X, p);
    if (!o) return notFound(req, res);
    r = o.status === 200 ? { status: 200, html: o.html, etag: '"s' + content.v + '-' + crypto.createHash('md5').update(key + APP_VERSION).digest('hex').slice(0, 10) + '"' } : o;
    if (m.size > 600) m.clear(); m.set(key, r);
  }
  if (r.status === 301) { res.writeHead(301, baseHeaders({ Location: r.to, 'Cache-Control': 'public, max-age=3600' })); return res.end(); }
  if (r.status !== 200) return notFound(req, res);
  const h = { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-cache', ETag: r.etag,
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data: https:; base-uri 'none'; form-action 'none'; frame-ancestors 'self'", 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()' };
  if (req.headers['if-none-match'] === r.etag) { res.writeHead(304, baseHeaders({ ETag: r.etag, 'Cache-Control': 'no-cache' })); return res.end(); }
  return send(req, res, 200, r.html, h);
}
async function renderAdminPage(req, res) {
  let tpl = await fsp.readFile(path.join(ROOT, 'admin', 'index.html'), 'utf8');
  const tp = T.resolve(content.site);
  tpl = tpl.replace(/\{\{BASE\}\}\/(admin\.js|admin\.css|media-tools\.js|ta-translate\.js|typography\.js)/g, (m, f) => escHtml(ADMIN_PATH) + '/' + f + '?v=' + fileVer(path.join(ROOT, f === 'typography.js' ? 'lib' : 'admin', f)))
    .replace(/\{\{BASE\}\}/g, escHtml(ADMIN_PATH)).replace(/\{\{SITE_URL\}\}/g, escHtml(SITE_URL)).replace(/\{\{LOGO\}\}/g, escHtml((() => { const l = (content && content.site && content.site.logo) || DEFAULT_LOGO; return /^\/(uploads|assets)\/[\w.-]+$/.test(l) ? l : DEFAULT_LOGO; })()))
    .replace('{{TYPO_FONTS}}', () => `<link rel="stylesheet" href="${escHtml(T.fontsHref(tp))}">`).replace('{{TYPO_STYLE}}', () => `<style id="cx-typo">${T.css(tp)}</style>`);
  send(req, res, 200, tpl, { 'Content-Type': MIME['.html'], ...NO_STORE, 'X-Robots-Tag': 'noindex, nofollow, noarchive', 'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'self'; media-src 'self' blob: data: https:; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'" });
}

/* ----------------------------------------------------------------- router */
async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  let p = url.pathname;
  if (p === '/healthz') {          // uptime monitors / hosting health checks (no secrets, no cookies)
    let writable = true; try { await fsp.access(DATA_DIR, fs.constants.W_OK); } catch { writable = false; }
    return sendJSON(req, res, writable ? 200 : 503, { ok: writable, uptime: Math.round(process.uptime()) });
  }
  if (FORCE_HTTPS && !isHttps(req) && TRUST_PROXY && req.headers['x-forwarded-proto'] === 'http') { res.writeHead(301, { Location: 'https://' + (req.headers.host || '') + req.url }); return res.end(); }
  if (isHttps(req)) res.setHeader('Strict-Transport-Security', 'max-age=15552000');
  if (!['GET', 'HEAD', 'POST', 'PUT', 'DELETE'].includes(req.method)) return send(req, res, 405, 'Method not allowed', { Allow: 'GET, HEAD', 'Content-Type': MIME['.txt'] });

  /* ---- admin (secret path) ---- */
  if (p === ADMIN_PATH || p.startsWith(ADMIN_PATH + '/')) {
    const rest = p.slice(ADMIN_PATH.length) || '/';
    if (rest.startsWith('/api/')) {
      try { return await adminApi(req, res, rest.slice(4)); }
      catch (e) { return sendJSON(req, res, e.status || 500, { error: e.status ? e.message : 'Server error' }); }
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return notFound(req, res);
    if (rest === '/' || rest === '/index.html') return renderAdminPage(req, res);
    const vq = url.searchParams.has('v') ? 'private, max-age=31536000, immutable' : 'no-cache';
    if (rest === '/heic2any.min.js') return serveFile(req, res, path.join(ROOT, 'admin', 'heic2any.min.js'), { cache: 'private, max-age=86400' });
    if (rest.startsWith('/pdfjs/')) { const f = safeJoin(path.join(ROOT, 'admin', 'pdfjs'), rest.slice(7)); if (!f) return notFound(req, res); return serveFile(req, res, f, { cache: 'private, max-age=604800' }); }
    if (rest === '/typography.js') return serveFile(req, res, path.join(ROOT, 'lib', 'typography.js'), { cache: vq });
    if (rest === "/admin.js" || rest === "/admin.css" || rest === "/media-tools.js" || rest === "/ta-translate.js") {
      return serveFile(req, res, path.join(ROOT, 'admin', rest.slice(1)), { cache: vq });
    }
    return notFound(req, res);
  }

  /* ---- visitor counter (anonymous; just counts visits) ---- */
  if (p === '/api/hit' && req.method === 'POST') {
    try { recordHit(req, await readJSON(req, 2048)); } catch { /* ignore bad beacons */ }
    return send(req, res, 204, '', { 'Cache-Control': 'no-store' });
  }
  if (p === '/api/review' && req.method === 'POST') { try { return await submitReview(req, res); } catch (e) { return sendJSON(req, res, e.status || 500, { error: 'Server error' }); } }
  /* ---- public (read-only) ---- */
  if (req.method !== 'GET' && req.method !== 'HEAD') return notFound(req, res);
  const reqBase = () => PUBLIC_URL || String(process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, '') || (() => { const h = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase(); const pr = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https' ? 'https' : 'http'; return /^[a-z0-9.-]+(:\d{1,5})?$/.test(h) ? pr + '://' + h : 'http://localhost'; })();   /* host is checked so a fake Host header can never poison sitemap / canonical links */
  /* ---- Markdown copy for AI agents: /index.md, /natham.md ... or "Accept: text/markdown" ---- */
  { const wantMd = /\.md$/.test(p) || /^text\/markdown/i.test(String(req.headers.accept || '').split(',')[0].trim());
    if (wantMd) {
      const pp = (/\.md$/.test(p) ? p.replace(/\.md$/, '') : p).replace(/^\/index$/, '') || '/';
      const X = SEO_CTX(content, { base: reqBase(), names: seoNames() }), md = SEO.markdown(content, X, pp);
      if (md !== null) return send(req, res, 200, md, { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, max-age=300, must-revalidate', Vary: 'Accept', ETag: '"m' + content.v + '-' + crypto.createHash('md5').update(pp + X.base + APP_VERSION).digest('hex').slice(0, 10) + '"', 'X-Robots-Tag': 'noindex', Link: `<${X.base}${pp === '/' ? '/' : pp}>; rel="canonical"` });
    } }
  if (p === '/.well-known/security.txt') {
    const em = String((content.shop || {}).email || '').trim(), exp = new Date(Date.now() + 300 * 864e5).toISOString();
    if (!em) return notFound(req, res);
    return send(req, res, 200, `Contact: mailto:${em}\nExpires: ${exp}\nPreferred-Languages: ta, en\nCanonical: ${reqBase()}/.well-known/security.txt\n`, { 'Content-Type': MIME['.txt'], 'Cache-Control': 'public, max-age=86400' });
  }
  if (p === '/') { const pid = url.searchParams.get('p'); const prod = pid && (content.products || []).find(x => x && String(x.id) === pid && x.visible !== false); reqBaseNow = reqBase(); return renderCustomerPage(req, res, prod || null); }
  if (p === '/api/ver') return sendJSON(req, res, 200, { v: content.v });
  if (p === '/api/content') return sendJSON(req, res, 200, publicContent());
  if (p === '/favicon.ico') {
    const lg = (content.site && content.site.logo) || DEFAULT_LOGO;
    if (lg === DEFAULT_LOGO) { try { return send(req, res, 200, await fsp.readFile(path.join(ROOT, 'public', 'assets', 'favicon.ico')), { 'Content-Type': MIME['.ico'], 'Cache-Control': 'public, max-age=86400' }); } catch { /* fall through */ } }
    if (/^\/(uploads|assets)\/[\w.-]+$/.test(lg)) { res.writeHead(302, { Location: lg, 'Cache-Control': 'public, max-age=3600' }); return res.end(); }
    return send(req, res, 204, '', { 'Cache-Control': 'public, max-age=3600' });
  }
  if (p === '/manifest.webmanifest') {
    const sh = content.shop || {}, lg = (content.site && content.site.logo) || DEFAULT_LOGO, custom = lg !== DEFAULT_LOGO;
    const icons = custom ? [{ src: lg, sizes: '512x512', purpose: 'any' }] : [{ src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }];
    return sendJSON(req, res, 200, { name: sh.name || 'Classix Home Needs', short_name: String(sh.name || 'Classix').slice(0, 12), start_url: '/', lang: 'ta', description: 'Classix Home Needs, Natham – retail & wholesale home needs', display: 'browser', background_color: '#fdf9f3', theme_color: '#4a2f20', icons }, { 'Content-Type': MIME['.webmanifest'], 'Cache-Control': 'public, max-age=3600' });
  }
  if (p === '/robots.txt' || p === '/sitemap.xml' || p === '/llms.txt' || p === '/llms-full.txt') {
    const X = SEO_CTX(content, { base: reqBase() });
    const ctype = p === '/sitemap.xml' ? MIME['.xml'] : MIME['.txt'];
    const body = p === '/robots.txt' ? SEO.robots(X.base) : p === '/sitemap.xml' ? SEO.sitemap(content, X, BOOT_AT) : p === '/llms.txt' ? SEO.llms(content, { ...X, names: seoNames() }) : SEO.llmsFull(content, { ...X, names: seoNames() });
    return send(req, res, 200, body, { 'Content-Type': ctype, 'Cache-Control': 'public, max-age=300, must-revalidate', ETag: '"s' + content.v + '-' + p.length + '-' + crypto.createHash('md5').update(X.base).digest('hex').slice(0, 8) + '"', 'X-Robots-Tag': p === '/sitemap.xml' ? 'noindex' : 'all' });
  }
  { const km = /^\/([a-f0-9]{32})\.txt$/.exec(p); if (km && km[1] === SEO.keyFor(reqBase())) return send(req, res, 200, km[1], { 'Content-Type': MIME['.txt'], 'Cache-Control': 'public, max-age=86400' }); }
  if (p === '/index.html') { res.writeHead(301, { Location: '/' }); return res.end(); }
  if (/^\/(products|location|about|natham|wholesale|faq)\/?$/.test(p) || p.startsWith('/product/') || p.startsWith('/category/')) return renderSeoPage(req, res, p, reqBase());
  if (p.startsWith('/assets/')) {
    const f = safeJoin(path.join(ROOT, 'public', 'assets'), p.slice(8)); if (!f) return notFound(req, res);
    return serveFile(req, res, f, { cache: url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'public, max-age=3600, must-revalidate' });
  }
  if (p.startsWith('/uploads/')) {
    const f = safeJoin(UPLOAD_DIR, p.slice(9)); if (!f) return notFound(req, res);
    return serveFile(req, res, f, { cache: 'public, max-age=31536000, immutable' });
  }
  return notFound(req, res);
}

/* ------------------------------------------------------------------- boot */
async function copyIfMissing(src, dst) { if (!(await exists(dst))) await fsp.copyFile(src, dst); }
async function init() {
  await fsp.mkdir(UPLOAD_DIR, { recursive: true });
  try { const t = path.join(DATA_DIR, '.write-test'); await fsp.writeFile(t, String(Date.now())); await fsp.unlink(t); }
  catch (e) { console.error(`\nCannot write to the data folder (${DATA_DIR}): ${e.message}\nSet DATA_DIR to a folder the server can write to (on a host: a persistent disk/volume).\n`); process.exit(1); }
  await cloud.pullOnBoot();      /* fresh/wiped disk? bring everything back from Supabase first */
  await fsp.mkdir(BACKUP_DIR, { recursive: true });
  SEED = JSON.parse(await fsp.readFile(path.join(ROOT, 'seed', 'content.json'), 'utf8'));
  if (!(await exists(CONTENT_FILE))) await writeJSONAtomic(CONTENT_FILE, SEED);
  for (const f of await fsp.readdir(path.join(ROOT, 'seed', 'uploads'))) await copyIfMissing(path.join(ROOT, 'seed', 'uploads', f), path.join(UPLOAD_DIR, f));
  await loadContent();
  await loadReviews();
  await loadAuth();
  loadStats();
  cloud.start();
}

process.on('unhandledRejection', e => console.error('Unhandled rejection:', e));
process.on('uncaughtException', e => { console.error('Fatal error, restarting:', e); try { saveStats(); } catch { /* ignore */ } process.exit(1); });   // the host / Docker / systemd restarts the server
/* Keep-awake (always on): free hosts such as Render put a service to sleep after 15 minutes without visitors.
   Every N minutes (default 8, set in Admin) we call our own public address, which counts as a visit and keeps the site awake.
   The address comes from KEEP_AWAKE_URL / RENDER_EXTERNAL_URL / PUBLIC_URL, or is learned from the first real request. */
let SELF_URL = String(process.env.KEEP_AWAKE_URL || process.env.RENDER_EXTERNAL_URL || PUBLIC_URL || '').trim().replace(/\/+$/, '');
const learnSelfUrl = req => {
  if (SELF_URL) return;
  const h = String(req.headers.host || ''); if (!h || /^(localhost|127\.|0\.0\.0\.0|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(h)) return;
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() || (/\.onrender\.com$|\.railway\.app$|\.fly\.dev$/i.test(h) ? 'https' : 'http');
  SELF_URL = proto + '://' + h;
};
const KA_FILE = path.join(DATA_DIR, 'settings.json');   // { keepAwake: true|false } saved from the admin panel; overrides KEEP_AWAKE
let KEEP_AWAKE_ON = !/^(0|off|false|no)$/i.test(String(process.env.KEEP_AWAKE || '').trim());   // KEEP_AWAKE=0 = default OFF
let KEEP_AWAKE_MIN = 8;   // minutes between visits (1-14; free hosts sleep after 15)
const clampMin = n => Math.max(1, Math.min(14, Math.round(Number(n)) || 8));
try { const st = JSON.parse(fs.readFileSync(KA_FILE, 'utf8')); if (typeof st.keepAwake === 'boolean') KEEP_AWAKE_ON = st.keepAwake; if (st.minutes) KEEP_AWAKE_MIN = clampMin(st.minutes); } catch { /* no saved setting */ }
const kaInfo = () => ({ enabled: KEEP_AWAKE_ON, minutes: KEEP_AWAKE_MIN, url: SELF_URL || '', ok: keepAwakeOk, failed: keepAwakeFail });
let kaTimer = null, kaRestart = () => {};
let keepAwakeStarted = false, keepAwakeOk = 0, keepAwakeFail = 0;
function startKeepAwake() {
  if (keepAwakeStarted) return; keepAwakeStarted = true;
  const ping = async () => {
    if (!KEEP_AWAKE_ON || !SELF_URL) return;
    for (const p of ['/healthz', '/']) {
      try { const r = await fetch(SELF_URL + p, { headers: { 'User-Agent': 'keep-awake' }, signal: AbortSignal.timeout(30000) }); if (r.status < 500) { keepAwakeOk++; return; } } catch { /* try next */ }
    }
    keepAwakeFail++;
  };
  const loop = () => { clearTimeout(kaTimer); kaTimer = setTimeout(() => { ping().catch(() => {}).finally(loop); }, KEEP_AWAKE_MIN * 60 * 1000); };
  kaRestart = loop; loop();
  setTimeout(() => { ping().catch(() => {}); }, 90 * 1000);
  console.log('  Keep-awake    : ' + (KEEP_AWAKE_ON ? 'ON (pings the public address every ' + KEEP_AWAKE_MIN + ' min' + (SELF_URL ? ': ' + SELF_URL : '; address is learned from the first visitor') + ')' : 'OFF (switch it on in Admin > Backup & Security)'));
}

/* ----- server memory (RAM) for the admin page: used / limit / free ----- */
const memLimitMb = (() => {
  const env = Number(process.env.MEMORY_LIMIT_MB); if (env > 0) return env;
  for (const f of ['/sys/fs/cgroup/memory.max', '/sys/fs/cgroup/memory/memory.limit_in_bytes']) { try { const v = Number(fs.readFileSync(f, 'utf8').trim()); if (v > 64 * 1048576 && v < 64 * 1073741824) return Math.round(v / 1048576); } catch { /* not available */ } }
  return 512;
})();
let memCpuLast = process.cpuUsage(), memCpuT = Date.now(), memCpuPct = 0;
function memoryStatus() {
  const now = Date.now(); if (now - memCpuT >= 2000) { const c = process.cpuUsage(); memCpuPct = Math.round(((c.user - memCpuLast.user) + (c.system - memCpuLast.system)) / 1000 / (now - memCpuT) * 100); memCpuLast = c; memCpuT = now; }
  const m = process.memoryUsage(), used = m.rss, limit = memLimitMb * 1048576, pct = Math.min(100, used / limit * 100);
  return { usedBytes: used, limitBytes: limit, freeBytes: Math.max(0, limit - used), usedPercent: Math.round(pct * 10) / 10, heapBytes: m.heapUsed, level: pct >= 95 ? 'critical' : pct >= 85 ? 'high' : pct >= 70 ? 'warn' : 'ok', cpuPercent: memCpuPct, uptime: Math.round(process.uptime()), requests: HM.req, serverErrors: HM.e5, limitSource: process.env.MEMORY_LIMIT_MB ? 'setting' : 'host' };
}

/* request / error counters (used by the Admin memory page) */
const HM = { req: 0, e5: 0 };

init().then(() => {
  const server = http.createServer((req, res) => {
    learnSelfUrl(req);
    HM.req++; res.on('finish', () => { if (res.statusCode >= 500) HM.e5++; });
    handle(req, res).catch(e => { console.error(e); if (!res.headersSent) send(req, res, 500, 'Server error', { 'Content-Type': MIME['.txt'] }); else res.end(); });
  });
  server.requestTimeout = 30 * 60 * 1000; server.headersTimeout = 30000; server.keepAliveTimeout = 65000;
  server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. Stop the other program or set PORT to another number.` : e); process.exit(1); });
  server.listen(PORT, HOST, () => {
    console.log(`\nClassix Home Needs is running`);
    console.log(`  Customer site : http://localhost:${PORT}/`);
    console.log(`  Admin panel   : http://localhost:${PORT}${ADMIN_PATH}/   (keep this address private)`);
    console.log(`  Data folder   : ${DATA_DIR}`);
    startKeepAwake();
    console.log('  Cloud storage : ' + (cloud.enabled ? 'Supabase ON (' + cloud.status().host + ')' : 'OFF (set SUPABASE_URL + SUPABASE_SERVICE_KEY to protect data on free hosts)'));
    if (process.env.RENDER && !process.env.DATA_DIR && !cloud.enabled) console.log('  WARNING       : on Render the data folder must be a persistent disk. Set DATA_DIR to the disk mount path (see README).');
    if (IS_PROD && !TRUST_PROXY && !process.env.PUBLIC_URL) console.log('  Tip           : behind HTTPS set TRUST_PROXY=1 and FORCE_HTTPS=1 so cookies are Secure.');
    console.log('');
  });
}).catch(e => { console.error('Startup failed:', e); process.exit(1); });
