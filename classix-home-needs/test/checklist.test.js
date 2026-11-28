/* "Test AI code like this" checklist – run with:  npm test
   1. Invalid input          2. Empty fields        3. Duplicate entries
   4. Input validation       5. Error handling
   Starts its own copy of the server on a spare port with a temporary data folder (your real data is never touched). */
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

const ROOT = path.join(__dirname, '..');
const PORT = 3200 + Math.floor(Math.random() * 500);
const BASE = 'http://127.0.0.1:' + PORT;
const DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'cx-test-'));
const USER = 'TESTADMIN', PW1 = 'Passw0rd-one', PW2 = 'Passw0rd-two';
let srv, cookie = '';

const hash = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString('hex');
const j = async (method, url, body, extra = {}) => {
  const r = await fetch(BASE + url, { method, headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'cx', ...(cookie ? { Cookie: cookie } : {}), ...extra }, body: body === undefined ? undefined : (typeof body === 'string' ? body : JSON.stringify(body)) });
  const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0];
  let data = null; const t = await r.text(); try { data = JSON.parse(t); } catch { data = t; }
  return { status: r.status, data };
};
const raw = (method, p, headers, body) => new Promise((ok, bad) => { const q = http.request({ host: '127.0.0.1', port: PORT, path: p, method, headers }, res => { let d = ''; res.on('data', c => d += c); res.on('end', () => ok({ status: res.statusCode, body: d })); }); q.on('error', bad); if (body) q.write(body); q.end(); });

before(async () => {
  const s1 = crypto.randomBytes(16).toString('hex'), s2 = crypto.randomBytes(16).toString('hex');
  fs.writeFileSync(path.join(DATA, 'admin.json'), JSON.stringify({ user: USER, s1, h1: hash(PW1, s1), s2, h2: hash(PW2, s2), mustChange: false, epoch: Date.now() }));
  srv = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT), DATA_DIR: DATA, KEEP_AWAKE: '0', NODE_ENV: 'development', FORCE_HTTPS: '0' }, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) { try { const r = await fetch(BASE + '/healthz'); if (r.ok) return; } catch { /* wait */ } await new Promise(r => setTimeout(r, 250)); }
  throw new Error('server did not start');
});
after(() => { try { srv.kill(); } catch { /* ignore */ } try { fs.rmSync(DATA, { recursive: true, force: true }); } catch { /* ignore */ } });

/* ---------------------------------------------------------------- 1. invalid input */
test('1. invalid input – broken / wrong-type JSON never crashes the server', async () => {
  for (const body of ['{bad json', '[]', 'null', '123', '"text"', '{"rating":"abc"}']) {
    const r = await j('POST', '/api/review', body);
    assert.ok(r.status >= 200 && r.status < 500, 'review body ' + body + ' -> ' + r.status);
  }
  const l = await j('POST', '/admin/api/login', '{not json');
  assert.ok([400, 401, 403, 413, 429].includes(l.status), 'login broken json -> ' + l.status);
  assert.equal((await fetch(BASE + '/healthz')).status, 200, 'server still alive');
});
test('1. invalid input – wrong login is refused', async () => {
  const r = await j('POST', '/admin/api/login', { username: USER, password: 'wrong-password-1' });
  assert.equal(r.status, 401);
});
test('1. invalid input – script tags in a review are never stored as HTML', async () => {
  const r = await j('POST', '/api/review', { name: 'Hacker <script>alert(1)</script>', text: '<img src=x onerror=alert(1)> nice shop', rating: 5, t: 9000 });
  assert.ok(r.status === 200 || r.status === 400);
  const pub = await j('GET', '/api/content');
  assert.ok(!JSON.stringify(pub.data).includes('<script>'));
});

/* ---------------------------------------------------------------- 2. empty fields */
test('2. empty fields – a review with an empty name / text / rating is rejected', async () => {
  for (const b of [{ name: '', text: 'good', rating: 5 }, { name: 'Ravi', text: '', rating: 5 }, { name: 'Ravi', text: 'good', rating: '' }, { name: '   ', text: '   ', rating: 3 }, {}]) {
    const r = await j('POST', '/api/review', { ...b, t: 9000 });
    assert.equal(r.status, 400, JSON.stringify(b) + ' -> ' + r.status);
  }
});
test('2. empty fields – empty login and empty upload are refused', async () => {
  assert.equal((await j('POST', '/admin/api/login', { username: '', password: '' })).status, 401);
  cookie = ''; const l = await j('POST', '/admin/api/login', { username: USER, password: PW1 }); assert.equal(l.status, 200);
  const up = await raw('POST', '/admin/api/upload', { 'X-Requested-With': 'cx', Cookie: cookie, 'Content-Type': 'application/octet-stream', 'Content-Length': '0' });
  assert.ok(up.status >= 400 && up.status < 500, 'empty upload -> ' + up.status);
});
test('2. empty fields – saving content without a shop name is refused', async () => {
  const cur = (await j('GET', '/admin/api/content')).data;
  const bad = JSON.parse(JSON.stringify(cur)); bad.shop.name = '   ';
  const r = await j('PUT', '/admin/api/content', { baseV: cur.v, content: bad });
  assert.equal(r.status, 400); assert.match(r.data.error, /name/i);
});

/* ---------------------------------------------------------------- 3. duplicate entries */
test('3. duplicate entries – the same review sent twice is stored once', async () => {
  const b = { name: 'Duplicate Tester', text: 'Very nice shop, same text', rating: 5, t: 9000 };
  const a = await j('POST', '/api/review', b), c = await j('POST', '/api/review', b);
  assert.equal(a.status, 200); assert.equal(c.status, 200);
  const list = (await j('GET', '/admin/api/reviews')).data.items.filter(r => r.name === 'Duplicate Tester');
  assert.equal(list.length, 1);
});
test('3. duplicate entries – duplicate product ids and duplicate category ids are refused', async () => {
  const cur = (await j('GET', '/admin/api/content')).data;
  const p = JSON.parse(JSON.stringify(cur)); p.products = [{ id: 'x1', name: 'A' }, { id: 'x1', name: 'B' }];
  const r1 = await j('PUT', '/admin/api/content', { baseV: cur.v, content: p });
  assert.equal(r1.status, 400); assert.match(r1.data.error, /duplicate/i);
  const c = JSON.parse(JSON.stringify(cur)); c.categories = [{ id: 'k1', name: 'One' }, { id: 'k1', name: 'Two' }];
  const r2 = await j('PUT', '/admin/api/content', { baseV: cur.v, content: c });
  assert.equal(r2.status, 400); assert.match(r2.data.error, /duplicate/i);
});

/* ---------------------------------------------------------------- 4. input validation */
test('4. input validation – rating must be 1-5, links are not allowed in reviews', async () => {
  for (const rating of [0, 6, -1, 99, 'x', null]) assert.equal((await j('POST', '/api/review', { name: 'Valid Name', text: 'ok text', rating, t: 9000 })).status, 400, 'rating ' + rating);
  assert.equal((await j('POST', '/api/review', { name: 'Valid Name', text: 'visit http://spam.example now', rating: 5, t: 9000 })).status, 400);
});
test('4. input validation – bad phone, e-mail, price and link are refused when saving', async () => {
  const cur = (await j('GET', '/admin/api/content')).data;
  const tries = [
    c => { c.shop.email = 'not-an-email'; }, c => { c.shop.whatsapp = '12'; }, c => { c.shop.phones = ['12']; },
    c => { c.social.facebook = 'javascript:alert(1)'; }, c => { c.products = [{ id: 'p9', name: 'Bad price', price: -5 }]; }, c => { c.products = [{ id: 'p9', name: 'Bad price', price: 'abc' }]; },
    c => { c.offers = [{ id: 'o1', startDate: '31-12-2026' }]; },
  ];
  for (const t of tries) { const c = JSON.parse(JSON.stringify(cur)); t(c); const r = await j('PUT', '/admin/api/content', { baseV: cur.v, content: c }); assert.equal(r.status, 400, t.toString() + ' -> ' + r.status); }
});
test('4. input validation – only real photos / videos / PDFs can be uploaded', async () => {
  const r = await raw('POST', '/admin/api/upload', { 'X-Requested-With': 'cx', Cookie: cookie, 'Content-Type': 'text/html', 'X-Filename': 'evil.html' }, '<html><script>alert(1)</script></html>');
  assert.ok(r.status >= 400 && r.status < 500, 'html upload -> ' + r.status);
});
test('4. input validation – saving with an old version number is refused (no overwriting)', async () => {
  const cur = (await j('GET', '/admin/api/content')).data;
  const r = await j('PUT', '/admin/api/content', { baseV: cur.v - 1, content: cur });
  assert.equal(r.status, 409);
});

/* ---------------------------------------------------------------- 5. error handling */
test('5. error handling – unknown pages give a clean 404, never a crash', async () => {
  for (const p of ['/nothing-here', '/uploads/missing.jpg', '/assets/nope.js', '/%00', '/..%2f..%2fserver.js', '/uploads/..%2f..%2fadmin.json']) {
    const r = await raw('GET', p, {}); assert.ok([400, 403, 404].includes(r.status), p + ' -> ' + r.status);
    assert.ok(!/admin\.json|scrypt|at .*\.js:\d+/.test(r.body), p + ' leaked internals');
  }
});
test('5. error handling – admin routes refuse visitors who are not signed in', async () => {
  const saved = cookie; cookie = '';
  for (const [m, p] of [['GET', '/admin/api/content'], ['PUT', '/admin/api/content'], ['POST', '/admin/api/upload'], ['GET', '/admin/api/backup/export'], ['GET', '/admin/api/reviews']]) {
    const r = await j(m, p, m === 'GET' ? undefined : {}); assert.ok([401, 403].includes(r.status), m + ' ' + p + ' -> ' + r.status);
  }
  cookie = saved;
});
test('5. error handling – a request without the admin header is refused (CSRF)', async () => {
  const r = await fetch(BASE + '/admin/api/logout', { method: 'POST', headers: { Cookie: cookie } });
  assert.equal(r.status, 403);
});
test('5. error handling – huge request bodies are cut off', async () => {
  const r = await j('POST', '/api/review', JSON.stringify({ name: 'x'.repeat(200000), text: 'y', rating: 5, t: 9000 }));
  assert.ok(r.status === 413 || r.status === 400, 'big body -> ' + r.status);
});
test('5. error handling – sign out really ends the session', async () => {
  assert.equal((await j('POST', '/admin/api/logout', {})).status, 200);
  const r = await j('GET', '/admin/api/content'); assert.ok([401, 403].includes(r.status));
});

/* ---------------------------------------------------------------- 6. search engines + AI search (v2.6) */
const get = async p => { const r = await fetch(BASE + p, { redirect: 'manual' }); return { status: r.status, loc: r.headers.get('location'), type: r.headers.get('content-type') || '', text: await r.text() }; };
test('6. SEO – home page is readable without JavaScript (h1, categories, address, phone, schema)', async () => {
  const r = await get('/');
  assert.equal(r.status, 200);
  assert.match(r.text, /<div id="site"><div id="seo-static">/); assert.match(r.text, /<h1>[^<]*/); assert.match(r.text, /href="\/category\//); assert.match(r.text, /tel:\+91/);
  assert.match(r.text, /application\/ld\+json/); assert.match(r.text, /"HomeGoodsStore"/); assert.match(r.text, /<title>[^<]+<\/title>/);
  const ld = JSON.parse(r.text.match(/application\/ld\+json">(.*?)<\/script>/s)[1]); assert.ok(ld['@graph'].length >= 3);
});
test('6. SEO – product, category and products pages exist, are unique and have schema', async () => {
  const list = await get('/products'); assert.equal(list.status, 200);
  const href = list.text.match(/href="(\/product\/[^"]+)"/)[1];
  const prod = await get(href); assert.equal(prod.status, 200); assert.match(prod.text, /"@type":"Product"/); assert.match(prod.text, /<h1>/); assert.match(prod.text, /<title>[^<]+<\/title>/);
  const chref = list.text.match(/href="(\/category\/[^"]+)"/)[1];
  const cat = await get(chref); assert.equal(cat.status, 200); assert.match(cat.text, /CollectionPage/);
  assert.notEqual(prod.text.match(/<title>[^<]+/)[0], cat.text.match(/<title>[^<]+/)[0]);
});
test('6. SEO – wrong/short URLs redirect to the one proper address, unknown ones are 404', async () => {
  const list = await get('/products'); const href = list.text.match(/href="(\/product\/[^/"]+)\/[^"]+"/)[1];
  const short = await get(href); assert.equal(short.status, 301); assert.match(short.loc, /^\/product\//);
  assert.equal((await get('/index.html')).status, 301);
  assert.equal((await get('/product/does-not-exist/x')).status, 404);
  assert.equal((await get('/category/does-not-exist')).status, 404);
});
test('6. SEO – robots.txt, sitemap.xml, llms.txt, llms-full.txt are valid and never expose the admin address', async () => {
  const rb = await get('/robots.txt'); assert.match(rb.text, /Sitemap: .*\/sitemap\.xml/); assert.match(rb.text, /GPTBot/); assert.match(rb.text, /ClaudeBot/); assert.match(rb.text, /Bingbot/); assert.ok(!/\/admin/i.test(rb.text));
  const sm = await get('/sitemap.xml'); assert.match(sm.type, /xml/); assert.match(sm.text, /<urlset/); assert.ok((sm.text.match(/<loc>/g) || []).length >= 10); assert.ok(!/\/admin/i.test(sm.text));
  const l1 = await get('/llms.txt'), l2 = await get('/llms-full.txt'); assert.match(l1.text, /^# /); assert.match(l1.text, /Natham/); assert.ok(l2.text.length > l1.text.length);
});
test('6. SEO – the admin panel stays out of search results', async () => {
  const r = await fetch(BASE + '/admin/'); assert.match(r.headers.get('x-robots-tag') || '', /noindex/);
});
test('6. SEO – the official address is used everywhere and every address word is findable', async () => {
  const home = await get('/'), loc = await get('/location');
  assert.equal(loc.status, 200);
  for (const w of ['Old Canara Bank Building', 'RC School Complex', 'Kottampatti Road', 'Natham']) { assert.ok(home.text.includes(w), 'home misses ' + w); assert.ok(loc.text.includes(w), 'location misses ' + w); }
  for (const w of ['ஓல்டு கனரா பேங்க் பில்டிங்', 'ஆர்சி ஸ்கூல் காம்ப்ளக்ஸ்', 'கொட்டாம்பட்டி', 'நத்தம்']) assert.ok(loc.text.includes(w), 'location misses ' + w);
  assert.ok(!/Kottampatti Main Road,/.test(home.text), 'old address line is still on the home page');
  const ld = JSON.parse(loc.text.match(/application\/ld\+json">(.*?)<\/script>/s)[1]); const st = ld['@graph'].find(n => String(n['@type']).includes('Store'));
  assert.ok(!('inLanguage' in st), 'inLanguage is not a valid Store property'); assert.ok(!st.alternateName.includes('CLA') && !st.alternateName.includes('Classic'), 'one-word aliases removed');
  assert.match(st.address.streetAddress, /Old Canara Bank Building, RC School Complex, Kottampatti Road/);
  const sm = await get('/sitemap.xml'); assert.match(sm.text, /\/location</);
});
test('6. SEO – a fake Host header cannot change the sitemap / canonical address', async () => {
  const r = await raw('GET', '/robots.txt', { Host: 'evil.example.com/x y' }); assert.ok(!/evil\.example\.com\/x/.test(r.body));
});
