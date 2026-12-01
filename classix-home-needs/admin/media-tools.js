/* Classix admin – media tools (v2.3)
   1. Tap any uploaded photo / video thumbnail -> full-screen preview (video plays with controls).
   2. Every video thumbnail gets a Sound ON / OFF bar underneath. The sound choice is stored in the file address (…mp4?snd=1),
      so it works in Gallery, Offers, Products and Hero slides with no extra setting. Press Save on the page afterwards. */
(function () {
  'use strict';
  var VID = /\.(mp4|webm|mov)($|\?)/i, SND = /[?&]snd=1\b/;
  var base = function (u) { return String(u).replace(/[?&]snd=1\b/, '').replace(/\?$/, ''); };
  var urlOf = function (el) {
    if (el.dataset && el.dataset.vurl) return el.dataset.vurl;
    var m = /url\(["']?([^"')]+)/.exec((el.style && el.style.backgroundImage) || '');
    return m ? m[1] : '';
  };
  var label = function (on) { return on ? '🔊 Sound ON' : '🔇 Sound OFF'; };

  /* ---------- sound bars ---------- */
  var pending = 0;
  function addBars() {
    pending = 0;
    document.querySelectorAll('[data-vurl]').forEach(function (el) {
      if (!el.querySelector('video')) {        /* real video picture (whole frame, no crop) instead of a plain "VIDEO" label */
        var vt = document.createElement('video'); vt.className = 'vthumb'; vt.muted = true; vt.playsInline = true; vt.preload = 'metadata'; vt.setAttribute('aria-hidden', 'true');
        vt.src = base(el.dataset.vurl) + '#t=0.3'; el.insertBefore(vt, el.firstChild);
      }
      if (el.querySelector(':scope > .sndbar')) return;
      var on = SND.test(el.dataset.vurl), b = document.createElement('button');
      b.type = 'button'; b.className = 'sndbar' + (on ? ' on' : ''); b.textContent = label(on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      el.appendChild(b);
    });
  }
  new MutationObserver(function () { if (!pending) pending = requestAnimationFrame(addBars); }).observe(document.documentElement, { childList: true, subtree: true });
  addBars();

  function toggle(btn) {
    var el = btn.parentElement, old = el.dataset.vurl, on = !SND.test(old), nu = on ? base(old) + '?snd=1' : base(old);
    el.dataset.vurl = nu; el.dataset.snd = on ? '1' : '0'; if (el.hasAttribute('data-u')) el.dataset.u = nu;
    var vid = el.querySelector('video'); if (vid) { var t = (vid.getAttribute('src') || '').split('#')[1]; vid.setAttribute('src', nu + (t ? '#' + t : '')); }
    var box = el.closest('.imgf'), hid = box && box.querySelector('input[type=hidden]'); if (hid && hid.value === old) hid.value = nu;
    btn.textContent = label(on); btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    el.dispatchEvent(new CustomEvent('cx-vurl', { bubbles: true, detail: { url: nu, old: old, sound: on } }));
    var t = document.getElementById('toast'); void t;
  }

  /* ---------- full-screen preview ---------- */
  var ov;
  function closePrev() { if (!ov) return; var v = ov.querySelector('video'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } ov.remove(); ov = null; document.documentElement.style.overflow = ''; }
  function openPrev(url) {
    closePrev();
    var vid = VID.test(url), on = SND.test(url);
    ov = document.createElement('div'); ov.id = 'cxPrev';
    ov.innerHTML = '<button type="button" class="pvx" aria-label="Close">✕</button><div class="pvbox"></div>' + (vid && on ? '<div class="pvsnd">' + label(on) + '</div>' : '');
    var box = ov.querySelector('.pvbox');
    if (vid) { var v = document.createElement('video'); v.controls = true; v.autoplay = true; v.loop = true; v.playsInline = true; v.muted = !on; if (!on) { v.classList.add('nosnd'); v.addEventListener('volumechange', function () { if (!v.muted) v.muted = true; }); } v.src = url; box.appendChild(v); var p = v.play(); if (p && p.catch) p.catch(function () { v.muted = true; v.play().catch(function () {}); }); }
    else { var im = document.createElement('img'); im.src = url; im.alt = ''; box.appendChild(im); }
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('.pvx') || e.target === box) closePrev(); });
    document.body.appendChild(ov); document.documentElement.style.overflow = 'hidden';
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePrev(); });
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var bar = t.closest('.sndbar'); if (bar) { e.preventDefault(); e.stopPropagation(); toggle(bar); return; }
    if (e.defaultPrevented || t.closest('#cxPrev,button,label,input,select,textarea,a,[data-pdf]')) return;
    var el = t.closest('[data-vurl],[style*="background-image"]'); if (!el) return;
    var u = urlOf(el); if (!u || (u.indexOf('/uploads/') < 0)) return;
    e.preventDefault(); openPrev(u);
  }, true);

  /* ---------- v2.3 DRAG & DROP: every upload box in the admin accepts files dragged from the computer (laptop / PC).
     The usual "choose file" buttons still work, and on a phone only the buttons are shown. ---------- */
  var SCOPE = '.dz,.pick,[data-img],[data-imgs],.prow,.item,label,.card,.f';
  function okFile(f, accept) {
    if (!accept) return true;
    var n = (f.name || '').toLowerCase(), t = (f.type || '').toLowerCase();
    return accept.split(',').some(function (a) {
      a = a.trim().toLowerCase(); if (!a) return false;
      if (a.charAt(0) === '.') return n.slice(-a.length) === a;
      if (a.slice(-2) === '/*') return t.indexOf(a.slice(0, -1)) === 0;
      return t === a;
    });
  }
  function inputsIn(node) { return Array.prototype.filter.call(node.querySelectorAll('input[type=file]'), function (i) { return !i.hasAttribute('capture') && !i.disabled; }); }
  function scopeOf(el) {
    for (var n = el; n && n !== document.body && n.nodeType === 1; n = n.parentElement) {
      if (n.matches && n.matches(SCOPE)) {
        if (n.id === 'cxPrev' || (n.closest && n.closest('#cxPrev'))) return null;
        var ins = inputsIn(n); if (ins.length) return { node: n, inputs: ins };
        if (n.matches('.card')) return null;
      }
    }
    return null;
  }
  function say(m, bad) { var t = document.getElementById('toast'); if (!t) return; t.textContent = m; t.className = 'toast show' + (bad ? ' err' : ''); clearTimeout(say.t); say.t = setTimeout(function () { t.className = 'toast'; }, bad ? 7000 : 3500); }
  function hasFiles(e) { var t = e.dataTransfer && e.dataTransfer.types; return !!t && Array.prototype.indexOf.call(t, 'Files') >= 0; }
  var over = null;
  function mark(node) { if (over === node) return; if (over) over.classList.remove('dz-over'); over = node; if (over) over.classList.add('dz-over'); }
  document.addEventListener('dragenter', function (e) { if (hasFiles(e)) e.preventDefault(); }, true);
  document.addEventListener('dragover', function (e) {
    if (!hasFiles(e)) return;
    e.preventDefault();                                   /* never let the browser open the dropped file in place of the admin */
    var sc = scopeOf(e.target); if (e.dataTransfer) e.dataTransfer.dropEffect = sc ? 'copy' : 'none'; mark(sc && sc.node);
  }, true);
  document.addEventListener('dragleave', function (e) { if (!e.relatedTarget) mark(null); }, true);
  document.addEventListener('dragend', function () { mark(null); }, true);
  document.addEventListener('drop', function (e) {
    if (!hasFiles(e)) return;
    e.preventDefault(); mark(null);
    var files = Array.prototype.slice.call(e.dataTransfer.files || []); if (!files.length) return;
    var sc = scopeOf(e.target);
    if (!sc) { say('Drop the files on an upload box (the dotted “Drag & drop here” area).', true); return; }
    var best = null, bestN = 0;
    sc.inputs.forEach(function (inp) { var n = files.filter(function (f) { return okFile(f, inp.getAttribute('accept')); }).length; if (n > bestN || (n === bestN && n > 0 && inp.multiple && best && !best.multiple)) { best = inp; bestN = n; } });
    if (!best || !bestN) { say('This box does not accept that file type. Use a photo (JPG, PNG, HEIC), a PDF' + (sc.inputs.some(function (i) { return /video|mp4/.test(i.getAttribute('accept') || ''); }) ? ' or a video (MP4, MOV, WebM)' : '') + '.', true); return; }
    var use = files.filter(function (f) { return okFile(f, best.getAttribute('accept')); });
    if (use.length < files.length) say((files.length - use.length) + ' file(s) skipped – not a supported type.', true);
    if (!best.multiple && use.length > 1) { say('This box takes one file – using “' + use[0].name + '”.'); use = use.slice(0, 1); }
    try { var dt = new DataTransfer(); use.forEach(function (f) { dt.items.add(f); }); best.files = dt.files; best.dispatchEvent(new Event('change', { bubbles: true })); }
    catch (err) { say('Your browser could not take the dropped file. Please use the “Choose File from Computer” button.', true); }
  }, true);
  /* click / Enter on the dotted box = open the normal file chooser (pick the folder and file yourself) */
  function openChooser(dz) { var sc = scopeOf(dz); if (!sc) return; var ins = sc.inputs, pick = ins[ins.length - 1]; for (var i = ins.length - 1; i >= 0; i--) if (ins[i].hasAttribute('data-pick')) { pick = ins[i]; break; } pick.click(); }
  document.addEventListener('click', function (e) { var dz = e.target.closest && e.target.closest('.dz'); if (!dz) return; e.preventDefault(); e.stopPropagation(); openChooser(dz); }, true);
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('dz')) { e.preventDefault(); openChooser(e.target); } });
})();

/* ===== v2.5.5 – photo order: LONG-PRESS a photo, then DRAG it to a new place, or tap "⭐ Change to main".
   Works in Products (photos), Offers (more photos) and Gallery (drag the picture). The first photo is the main one. ===== */
(function () {
  'use strict';
  var LISTS = [
    { list: '.pimgs', item: '.pi', handle: null, mainLabel: '⭐ Change to main' },
    { list: '.imgs .ithumbs', item: '.it', handle: null, mainLabel: '⭐ Change to main' },
    { list: '#gGrid', item: '.item', handle: '.pv', mainLabel: '⤒ Move to first' }
  ];
  var HOLD = 450, SLOP = 9;
  var st = null, menu = null, eatClick = 0;
  var kids = function (list, sel) { return Array.prototype.filter.call(list.children, function (c) { return c.matches(sel); }); };
  function cfgOf(t) {
    for (var i = 0; i < LISTS.length; i++) {
      var c = LISTS[i], it = t.closest(c.item), list = it && it.parentElement;
      if (!it || !list || !list.matches(c.list)) continue;
      if (c.handle && !t.closest(c.handle)) return null;
      return { c: c, it: it, list: list };
    }
    return null;
  }
  function fire(list, from, to) { if (from === to) return; list.dispatchEvent(new CustomEvent('cx-reorder', { bubbles: true, detail: { from: from, to: to } })); }
  function closeMenu() { if (menu) { menu.remove(); menu = null; } document.querySelectorAll('.cx-held').forEach(function (n) { n.classList.remove('cx-held'); }); }
  function openMenu(f) {
    closeMenu();
    var idx = kids(f.list, f.c.item).indexOf(f.it), r = (f.c.handle ? f.it.querySelector(f.c.handle) : f.it).getBoundingClientRect();
    f.it.classList.add('cx-held');
    menu = document.createElement('div'); menu.className = 'cx-omenu'; menu.setAttribute('role', 'menu');
    menu.innerHTML = (idx > 0 ? '<button type="button" data-om="main" role="menuitem">' + f.c.mainLabel + '</button>' : '<span class="cx-om-note">⭐ This is already the main photo</span>') +
      '<span class="cx-om-tip">↔ Keep holding and drag to move</span><button type="button" data-om="x" class="cx-om-x" aria-label="Close">✕</button>';
    document.body.appendChild(menu);
    var mw = menu.offsetWidth, mh = menu.offsetHeight, x = Math.min(Math.max(8, r.left + r.width / 2 - mw / 2), innerWidth - mw - 8), y = r.bottom + 8;
    if (y + mh > innerHeight - 8) y = Math.max(8, r.top - mh - 8);
    menu.style.left = x + 'px'; menu.style.top = y + 'px';
    menu.onclick = function (e) {
      var b = e.target.closest('[data-om]'); if (!b) return; e.preventDefault(); e.stopPropagation();
      if (b.dataset.om === 'main') { var i = kids(f.list, f.c.item).indexOf(f.it); if (f.c.item !== '.item' && f.c.item !== '.pi') f.list.insertBefore(f.it, f.list.firstElementChild); fire(f.list, i, 0); say(f.c.item === '.item' ? 'Moved to first – press Save' : 'Main photo changed – press Save'); }
      closeMenu();
    };
  }
  function say(m) { var t = document.getElementById('toast'); if (!t) return; t.textContent = m; t.className = 'toast show'; clearTimeout(say.t); say.t = setTimeout(function () { t.className = 'toast'; }, 2200); }
  function scroller(n) { for (var p = n.parentElement; p && p !== document.body; p = p.parentElement) { var s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 4) return p; } return document.scrollingElement || document.documentElement; }
  function startDrag() {
    closeMenu();
    var it = st.f.it, src = st.f.c.handle ? it.querySelector(st.f.c.handle) : it, r = src.getBoundingClientRect();
    var g = src.cloneNode(true); g.classList.add('cx-ghost'); g.removeAttribute('id');
    g.querySelectorAll('video').forEach(function (v) { v.muted = true; });
    g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
    st.dx = st.x - r.left; st.dy = st.y - r.top; st.ghost = g; st.dragging = true;
    document.body.appendChild(g); it.classList.add('cx-dragsrc'); document.documentElement.classList.add('cx-dragging');
    moveGhost(st.x, st.y);
  }
  function moveGhost(x, y) { st.ghost.style.transform = 'translate3d(' + (x - st.dx) + 'px,' + (y - st.dy) + 'px,0) scale(1.06)'; }
  function overItem(x, y) {
    var el = document.elementFromPoint(x, y); if (!el) return null;
    var it = el.closest(st.f.c.item); return it && it.parentElement === st.f.list && it !== st.f.it ? it : null;
  }
  function dragMove(x, y) {
    moveGhost(x, y);
    var tgt = overItem(x, y);
    if (!tgt) st.lastT = null; else if (tgt === st.lastT) tgt = null; else st.lastT = tgt;   /* swap once per item, no flip-flop while the finger is still on it */
    if (tgt) { var all = kids(st.f.list, st.f.c.item), a = all.indexOf(st.f.it), b = all.indexOf(tgt); st.f.list.insertBefore(st.f.it, b > a ? tgt.nextSibling : tgt); }
    var sc = st.sc, edge = 70, v = y < edge ? -(edge - y) / 4 : y > innerHeight - edge ? (y - innerHeight + edge) / 4 : 0;
    cancelAnimationFrame(st.raf); if (v) { var step = function () { sc.scrollTop += v; var t2 = overItem(st.lx, st.ly); void t2; st.raf = requestAnimationFrame(step); }; st.raf = requestAnimationFrame(step); }
  }
  function end(drop) {
    if (!st) return;
    clearTimeout(st.timer); cancelAnimationFrame(st.raf);
    if (st.dragging) {
      st.ghost.remove(); st.f.it.classList.remove('cx-dragsrc'); document.documentElement.classList.remove('cx-dragging');
      var to = kids(st.f.list, st.f.c.item).indexOf(st.f.it);
      if (drop && to !== st.from) { fire(st.f.list, st.from, to); say(to === 0 && st.f.c.item !== '.item' ? 'Main photo changed – press Save' : 'Order changed – press Save'); }
      else if (!drop) { var all = kids(st.f.list, st.f.c.item); st.f.list.insertBefore(st.f.it, all[st.from + (st.from > to ? 1 : 0)] || null); }
      eatClick = Date.now();
    }
    st = null;
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.button > 0 || !e.target.closest) return;
    if (menu && !e.target.closest('.cx-omenu')) closeMenu();
    if (e.target.closest('button,input,select,textarea,label,a,.sndbar')) return;
    var f = cfgOf(e.target); if (!f) return;
    st = { f: f, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, from: kids(f.list, f.c.item).indexOf(f.it), armed: false, dragging: false, id: e.pointerId, sc: scroller(f.list) };
    st.timer = setTimeout(function () { if (!st) return; st.armed = true; eatClick = Date.now() + 100000; if (navigator.vibrate) try { navigator.vibrate(25); } catch (x) { /* ignore */ } openMenu(f); }, HOLD);
  }, true);
  document.addEventListener('pointermove', function (e) {
    if (!st || e.pointerId !== st.id) return;
    st.lx = e.clientX; st.ly = e.clientY;
    var d = Math.abs(e.clientX - st.x) + Math.abs(e.clientY - st.y);
    if (!st.armed) { if (d > SLOP) { clearTimeout(st.timer); st = null; } return; }      /* moved before the hold = normal scrolling */
    if (!st.dragging && d > SLOP) startDrag();
    if (st.dragging) { e.preventDefault(); dragMove(e.clientX, e.clientY); }
  }, { capture: true, passive: false });
  document.addEventListener('touchmove', function (e) {                /* some phones stop sending pointer moves once a touch is held: follow the finger here too */
    if (!st || !st.armed) return; e.preventDefault();
    var t = e.touches[0]; if (!t) return; st.lx = t.clientX; st.ly = t.clientY;
    if (!st.dragging && Math.abs(t.clientX - st.x) + Math.abs(t.clientY - st.y) > SLOP) startDrag();
    if (st.dragging) dragMove(t.clientX, t.clientY);
  }, { capture: true, passive: false });
  document.addEventListener('touchend', function () { if (st && st.dragging) end(true); }, true);
  document.addEventListener('pointerup', function (e) { if (!st) return; var wasArmed = st.armed; end(true); if (wasArmed) eatClick = Date.now(); }, true);
  document.addEventListener('pointercancel', function () { if (st && st.dragging) return; end(false); }, true);
  /* the tap that ends a long-press must not open the full-screen preview */
  window.addEventListener('click', function (e) { if (eatClick && Date.now() - eatClick < 450 && !e.target.closest('.cx-omenu')) { e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && cfgOf(e.target)) e.preventDefault(); }, true);
  addEventListener('scroll', function () { if (menu && !(st && st.armed)) closeMenu(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); end(false); } });
})();
