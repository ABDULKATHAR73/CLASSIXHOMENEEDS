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
