/* حكايتنا — مولّد صفحات الهدايا */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var KEY_DRAFT = 'hadiya.draft.v1';
  var KEY_LIB = 'hadiya.library.v1';
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  /* ---------- أدوات ---------- */
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function dateLine(iso) {
    if (!iso) return '';
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return '';
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  var draft = load(KEY_DRAFT, null) || {
    to: '', from: '', secret: '', hint: '', start: todayISO(), openAt: '', cover: '',
    photos: [], lines: [''], closing: '', sign: '', music: { type: 'builtin', id: 'musicbox' },
    song: 'وانت معايا', counterLine: 'كل ثانية بتعدي وانت في قلبي', tags: ['كل سنة وانتي بخير', 'دايماً مع بعض', 'بحبك', 'لحد آخر العمر'], handle: 'حكايتنا'
  };
  if (!draft.photos) draft.photos = [];
  if (!draft.lines || !draft.lines.length) draft.lines = [''];
  if (!draft.music) draft.music = { type: 'builtin', id: 'musicbox' };
  if (!draft.tags) draft.tags = [];
  if (draft.song == null) draft.song = 'وانت معايا';
  if (draft.counterLine == null) draft.counterLine = 'كل ثانية بتعدي وانت في قلبي';
  if (draft.handle == null) draft.handle = 'حكايتنا';
  var lib = load(KEY_LIB, []) || [];

  function persistDraft() {
    var copy = draft;
    if (draft.music && draft.music.type === 'file' && draft.music.src) {
      copy = JSON.parse(JSON.stringify(draft));
      delete copy.music.src;
      copy.music.pending = true;
    }
    return save(KEY_DRAFT, copy);
  }

  /* ---------- الضغط والترميز ---------- */
  function b64uFromBytes(bytes) {
    var s = '', chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      s += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function bytesFromB64u(str) {
    var s = str.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function norm(s) {
    return String(s == null ? '' : s).trim().toLowerCase()
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0629/g, '\u0647')
      .replace(/\u0649/g, '\u064a').replace(/[\u064b-\u0652\u0640]/g, '').replace(/\s+/g, '');
  }
  var PBKDF2_ITER = 150000;
  function hasCrypto() {
    return !!(window.crypto && window.crypto.subtle && window.crypto.subtle.encrypt && window.crypto.subtle.importKey);
  }
  function deriveKey(word, salt, usage) {
    var raw = new TextEncoder().encode(norm(word));
    return window.crypto.subtle.importKey('raw', raw, 'PBKDF2', false, ['deriveKey']).then(function (base) {
      return window.crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: salt, iterations: PBKDF2_ITER, hash: 'SHA-256' },
        base, { name: 'AES-GCM', length: 256 }, false, [usage]);
    });
  }
  function compressBytes(bytes) {
    if (typeof CompressionStream === 'undefined') return Promise.resolve(null);
    var stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Response(stream).arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
  }
  function packHeader(obj) {
    var d = new Date(String(obj.start || '') + 'T00:00:00');
    var ok = !isNaN(d.getTime());
    var m = ok ? d.getMonth() : -1;
    var h = { v: 2, y: ok ? d.getFullYear() : new Date().getFullYear(), s: (m === 11 || m === 0) ? 'happy new year' : 'with love' };
    var t = obj.openAt ? new Date(obj.openAt).getTime() : 0;
    if (t > 0) h.o = t;
    return h;
  }
  function pack(obj, secret) {
    var bytes = new TextEncoder().encode(JSON.stringify(obj));
    if (!secret) {
      return compressBytes(bytes).then(function (comp) {
        return comp ? 'z.' + b64uFromBytes(comp) : 'u.' + b64uFromBytes(bytes);
      });
    }
    if (!hasCrypto()) return Promise.reject(new Error('no-crypto'));
    return compressBytes(bytes).then(function (comp) {
      var body = comp || bytes;
      var salt = window.crypto.getRandomValues(new Uint8Array(16));
      var iv = window.crypto.getRandomValues(new Uint8Array(12));
      return deriveKey(secret, salt, 'encrypt').then(function (key) {
        return window.crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, body);
      }).then(function (ct) {
        var all = new Uint8Array(28 + ct.byteLength);
        all.set(salt, 0); all.set(iv, 16); all.set(new Uint8Array(ct), 28);
        var head = b64uFromBytes(new TextEncoder().encode(JSON.stringify(packHeader(obj))));
        return 'e.' + head + '.' + b64uFromBytes(all);
      });
    });
  }
  function unpack(str) {
    var tag = str.slice(0, 2), bytes = bytesFromB64u(str.slice(2));
    if (tag === 'u.') return Promise.resolve(JSON.parse(new TextDecoder().decode(bytes)));
    var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Response(stream).arrayBuffer().then(function (ab) {
      return JSON.parse(new TextDecoder().decode(ab));
    });
  }
  function baseUrl() { return location.origin + location.pathname; }

  /* ---------- الصور ---------- */
  function readFile(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(fr.result); };
      fr.onerror = rej;
      fr.readAsDataURL(file);
    });
  }
  function loadImg(src) {
    return new Promise(function (res, rej) {
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = rej;
      im.src = src;
    });
  }
  function shrink(src, maxW, q) {
    return loadImg(src).then(function (im) {
      var scale = Math.min(1, maxW / (im.width || maxW));
      var w = Math.max(1, Math.round((im.width || maxW) * scale));
      var h = Math.max(1, Math.round((im.height || maxW) * scale));
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      var ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      ctx.drawImage(im, 0, 0, w, h);
      return c.toDataURL('image/jpeg', q);
    });
  }
  function addPhoto(file) {
    if (!/^image\//.test(file.type)) return;
    if (draft.photos.length >= 10) { toast('الحد الأقصى ١٠ صور'); return; }
    readFile(file).then(function (dataUrl) {
      return shrink(dataUrl, 900, 0.72);
    }).then(function (small) {
      var first = draft.photos.length === 0;
      draft.photos.push({ src: small, cap: '', role: first ? 'cover' : 'story' });
      if (first || !draft.cover) draft.cover = small;
      persistDraft();
      renderPhotos();
      renderCounterPreview();
    }).catch(function () { toast('مش قادر أقرأ الصورة دي'); });
  }

  /* ---------- الحالة ---------- */
  var appEl, barEl;

  function shell() {
    return '' +
      '<div class="app">' +
        '<div class="head">' +
          '<div class="brand"><div class="mark">♥</div><div><h1>حكايتنا</h1><small>هدايا صغيرة تفضل معاهم</small></div></div>' +
        '</div>' +
        '<div class="tabs"><button data-tab="new" class="on">هدية جديدة</button><button data-tab="lib">هداياي (<span id="libCount">' + lib.length + '</span>)</button></div>' +
        '<div style="text-align:center;font-size:12.5px;color:#8a736a;margin:-6px 0 12px">مش عارفة تبدأي؟ <a href="demo.html" style="color:#b8556f;font-weight:700">شوفي مثال جاهز</a></div>' +
        '<div id="view-new">' +
          card(1, 'مين الهدية لمين', '' +
            '<div class="two">' +
              '<div><label class="f">اسمها</label><input type="text" id="f-to" placeholder="مثلاً: مريم" value="' + esc(draft.to) + '"></div>' +
              '<div><label class="f">اسمك</label><input type="text" id="f-from" placeholder="مثلاً: أحمد" value="' + esc(draft.from) + '"></div>' +
            '</div>') +
          card(2, 'الكلمة السرية', '<div class="note">هي اللي هتفتح الهدية. خليها حاجة بينكم.</div>' +
            '<div class="two">' +
              '<div><label class="f">الكلمة السرية</label><input type="text" id="f-secret" placeholder="مثلاً: بطيخة" value="' + esc(draft.secret) + '"></div>' +
              '<div><label class="f">تلميح (اختياري)</label><input type="text" id="f-hint" placeholder="أول حرف من اسمنا" value="' + esc(draft.hint) + '"></div>' +
            '</div>') +
          card(3, 'بداية الحكاية', '<div class="note">من التاريخ ده يبدأ عدّاد الأيام والساعات.</div>' +
            '<label class="f">التاريخ</label><input type="date" id="f-start" value="' + esc(draft.start) + '">' +
            '<div id="counterPreview" style="margin-top:10px;font-size:13.5px;color:#8a736a"></div>' +
            '<label class="f" style="margin-top:16px">تفتح الهدية إمتى؟ (اختياري)</label>' +
            '<input type="datetime-local" id="f-open" value="' + esc(draft.openAt || '') + '">' +
            '<div class="note" style="margin-top:8px">لو سيبتيها فاضية، الهدية تفتح بالكلمة السرية على طول. لو حطيتي ميعاد، اللي هيستلم الهدية يشوف عدّاد تنازلي لحد الميعاد، وبعدها تظهرله شاشة الكلمة السرية.</div>') +
          card(4, 'الصور', '<div class="note">حددي كل صورة فين تظهر: غلاف الظرف، ولا زينة على الشجرة، ولا صفحة في القصة. الترتيب هنا هو نفسه الترتيب جوه الهدية.</div>' +
            '<div class="drop" id="drop">اضغطي هنا لاختيار الصور<br><b>أو اسحبيها هنا</b></div>' +
            '<input type="file" id="fileInput" accept="image/*" multiple class="hidden">' +
            '<div class="rolebar" id="roleCounts"></div>' +
            '<div class="thumbs" id="thumbs"></div>') +
          card(5, 'الكلام', '<div class="note">أول سطرين بيتكتبوا حرف حرف، والباقي بيتوزّع بين الصور.</div>' +
            '<div class="lines" id="lines"></div>' +
            '<button class="btn soft mini" id="addLine" style="margin-top:8px">+ سطر جديد</button>') +
          card(6, 'الموسيقى', '<div class="note">نغمات جاهزة (خفيفة وحجمها صفر) أو ارفعي أغنيتك.</div>' +
            '<div class="chips" id="musicChips">' +
              chip('musicbox', 'صندوق موسيقى') + chip('piano', 'بيانو هادي') + chip('oud', 'عود') +
              '<button class="chip" data-music="file">🎵 أغنيتي (رفع)</button>' +
            '</div>' +
            '<input type="file" id="audioInput" accept="audio/*" class="hidden">' +
            '<div id="audioName" style="font-size:12.5px;color:#8a736a;margin-top:8px"></div>') +
          card(7, 'الختام', '' +
            '<label class="f">الرسالة الأخيرة</label>' +
            '<textarea id="f-closing" placeholder="كل سنة وأنتِ أحلى حاجة حصلتلي..">' + esc(draft.closing) + '</textarea>' +
            '<label class="f">التوقيع</label>' +
            '<input type="text" id="f-sign" placeholder="اسمك" value="' + esc(draft.sign) + '">') +
          card(8, 'لمسات أخيرة', '<div class="note">الشريط اللي تحت، والجملة اللي تحت العدّاد، وتاجات الختام.</div>' +
            '<div class="two">' +
              '<div><label class="f">اسم الأغنية</label><input type="text" id="f-song" value="' + esc(draft.song) + '"></div>' +
              '<div><label class="f">الاسم تحت الهدية</label><input type="text" id="f-handle" value="' + esc(draft.handle) + '"></div>' +
            '</div>' +
            '<label class="f">الجملة اللي تحت العدّاد</label>' +
            '<input type="text" id="f-counterline" value="' + esc(draft.counterLine) + '">' +
            '<label class="f">تاجات الختام (كل واحدة في سطر)</label>' +
            '<textarea id="f-tags" placeholder="كل سنة وانتي بخير">' + esc((draft.tags || []).join('\n')) + '</textarea>') +
        '</div>' +
        '<div id="view-lib" class="hidden"></div>' +
      '</div>' +
      '<div class="bar" id="bar"><div class="in">' +
        '<button class="btn ghost" id="previewBtn">معاينة</button>' +
        '<button class="btn primary" id="publishBtn">خلصت، جهّز اللينك</button>' +
      '</div></div>' +
      '<div class="toast" id="toast"></div>';
  }
  function card(n, title, body) {
    return '<div class="card"><h3><span class="n">' + n + '</span>' + title + '</h3>' + body + '</div>';
  }
  function chip(id, label) {
    var on = draft.music.type === 'builtin' && draft.music.id === id;
    return '<button class="chip' + (on ? ' on' : '') + '" data-music="' + id + '">' + label + '</button>';
  }

  /* ---------- الأجزاء ---------- */
  var ROLE_LABEL = { cover: 'غلاف الظرف', orn: 'زينة الشجرة', story: 'صفحة القصة' };

  function roleOf(p) { return (p && p.role) || 'story'; }

  function setRole(i, role) {
    var p = draft.photos[i];
    if (!p) return;
    if (role === 'cover') {
      draft.photos.forEach(function (q, j) {
        if (j !== i && roleOf(q) === 'cover') q.role = 'story';
      });
      p.role = 'cover';
      draft.cover = p.src;
    } else {
      p.role = role;
      if (draft.cover === p.src) {
        var other = draft.photos.filter(function (q) { return roleOf(q) === 'cover'; })[0];
        draft.cover = other ? other.src : '';
      }
    }
  }

  function renderRoleCounts() {
    var el = $('#roleCounts');
    if (!el) return;
    var c = { cover: 0, orn: 0, story: 0 };
    draft.photos.forEach(function (p) { var r = roleOf(p); c[r] = (c[r] || 0) + 1; });
    el.innerHTML =
      '<span class="rc"><i class="d cov"></i>غلاف ' + arNum(c.cover) + '</span>' +
      '<span class="rc"><i class="d orn"></i>زينة ' + arNum(c.orn) + '</span>' +
      '<span class="rc"><i class="d sto"></i>قصة ' + arNum(c.story) + '</span>';
  }

  var SHORT_LABEL = { cover: 'غلاف', orn: 'زينة', story: 'قصة' };
  var AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function arNum(n) { return String(n).split('').map(function (d) { return AR_DIGITS[+d] || d; }).join(''); }

  function renderPhotos() {
    var box = $('#thumbs');
    if (!box) return;
    draft.photos.forEach(function (p) { if (!p.role) p.role = (p.src === draft.cover ? 'cover' : 'story'); });
    box.innerHTML = draft.photos.map(function (p, i) {
      var role = roleOf(p);
      function seg(r) {
        return '<button data-act="role" data-role="' + r + '" class="' + (role === r ? 'on' : '') + '" aria-pressed="' + (role === r) + '">' + SHORT_LABEL[r] + '</button>';
      }
      return '<div class="pcard' + (role === 'cover' ? ' cov' : '') + '" data-i="' + i + '">' +
        '<div class="prow">' +
          '<div class="pthumb"><img src="' + p.src + '" alt=""></div>' +
          '<input class="pcap" type="text" data-act="cap" placeholder="تعليق على الصورة" value="' + esc(p.cap || '') + '">' +
        '</div>' +
        '<div class="prow2">' +
          '<div class="pseg">' + seg('cover') + seg('orn') + seg('story') + '</div>' +
          '<div class="pacts">' +
            '<button data-act="up" title="قدّم" aria-label="قدّم">▲</button>' +
            '<button data-act="down" title="أخّر" aria-label="أخّر">▼</button>' +
            '<button data-act="del" title="امسح" aria-label="امسح" class="del">✕</button>' +
          '</div>' +
        '</div>' +
        '</div>';
    }).join('');
    renderRoleCounts();
  }

  function renderLines() {
    var box = $('#lines');
    if (!box) return;
    box.innerHTML = draft.lines.map(function (l, i) {
      return '<div class="line" data-i="' + i + '">' +
        '<textarea data-act="line" placeholder="' + (i === 0 ? 'أول حاجة عايز تقولها..' : 'سطر جديد') + '">' + esc(l) + '</textarea>' +
        '<div class="side">' +
          (i > 0 ? '<button data-act="lup">▲</button>' : '') +
          (draft.lines.length > 1 ? '<button data-act="ldel">✕</button>' : '') +
        '</div></div>';
    }).join('');
  }

  function renderCounterPreview() {
    var el = $('#counterPreview');
    if (!el) return;
    if (!draft.start) { el.textContent = ''; return; }
    var start = new Date(draft.start + 'T00:00:00');
    if (isNaN(start.getTime())) { el.textContent = ''; return; }
    var s = Math.max(0, Math.floor((Date.now() - start.getTime()) / 1000));
    el.innerHTML = 'العدّاد هيبدأ من <b>' + dateLine(draft.start) + '</b> — يعني دلوقتي <b>' +
      Math.floor(s / 86400) + '</b> يوم و<b>' + Math.floor(s % 86400 / 3600) + '</b> ساعة.';
  }

  function renderMusicState() {
    $$('#musicChips .chip').forEach(function (c) {
      var v = c.getAttribute('data-music');
      var on = draft.music.type === 'builtin' ? v === draft.music.id : v === 'file';
      c.classList.toggle('on', on);
    });
    var an = $('#audioName');
    if (an) {
      if (draft.music.type === 'file' && draft.music.name) {
        an.innerHTML = draft.music.src
          ? 'الأغنية: <b>' + esc(draft.music.name) + '</b> — هتشتغل جوه ملف الهدية.'
          : 'الأغنية: <b>' + esc(draft.music.name) + '</b> — محتاجة تترفعيها تاني (الصوت مش بيتحفظ بعد إغلاق الصفحة).';
      } else { an.textContent = ''; }
    }
  }

  function renderLibrary() {
    var box = $('#view-lib');
    var n = $('#libCount');
    if (n) n.textContent = lib.length;
    if (!box) return;
    if (!lib.length) {
      box.innerHTML = '<div class="empty"><div class="big">🎁</div>لسه مفيش هدايا. اعملي أول واحدة من تاب «هدية جديدة».</div>';
      return;
    }
    box.innerHTML = '<div class="lib">' + lib.map(function (g) {
      return '<div class="item" data-id="' + g.id + '">' +
        '<div class="pic" style="background-image:url(' + (g.cover || '') + ')"></div>' +
        '<div class="meta"><b>إلى ' + esc(g.to || '—') + '</b><span>' + (g.createdTxt || '') + '</span></div>' +
        '<div class="acts">' +
          '<button class="btn soft mini" data-act="open">فتح</button>' +
          '<button class="btn ghost mini" data-act="share">اللينك</button>' +
          '<button class="btn ghost mini" data-act="del">حذف</button>' +
        '</div></div>';
    }).join('') + '</div>';
  }

  /* ---------- ربط ---------- */
  function bind() {
    // tabs
    $$('.tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.tabs button').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        var t = b.getAttribute('data-tab');
        $('#view-new').classList.toggle('hidden', t !== 'new');
        $('#view-lib').classList.toggle('hidden', t !== 'lib');
        $('#bar').classList.toggle('hidden', t !== 'new');
        document.body.style.paddingBottom = t === 'new' ? '96px' : '24px';
        if (t === 'lib') renderLibrary();
      });
    });

    // basic fields
    var map = { 'f-to': 'to', 'f-from': 'from', 'f-secret': 'secret', 'f-hint': 'hint', 'f-start': 'start', 'f-open': 'openAt',
      'f-closing': 'closing', 'f-sign': 'sign', 'f-song': 'song', 'f-handle': 'handle', 'f-counterline': 'counterLine' };
    Object.keys(map).forEach(function (id) {
      var el = $('#' + id);
      if (!el) return;
      el.addEventListener('input', function () {
        draft[map[id]] = el.value;
        persistDraft();
        if (id === 'f-start') renderCounterPreview();
      });
    });

    var tagsEl = $('#f-tags');
    if (tagsEl) tagsEl.addEventListener('input', function () {
      draft.tags = tagsEl.value.split('\n').map(function (t) { return t.trim(); }).filter(Boolean);
      persistDraft();
    });

    // photos
    var fi = $('#fileInput');
    $('#drop').addEventListener('click', function () { fi.click(); });
    fi.addEventListener('change', function () {
      Array.prototype.slice.call(fi.files || []).forEach(addPhoto);
      fi.value = '';
    });
    var drop = $('#drop');
    ['dragover', 'dragenter'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.style.borderColor = '#c2617a'; });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.style.borderColor = ''; });
    });
    drop.addEventListener('drop', function (e) {
      Array.prototype.slice.call((e.dataTransfer && e.dataTransfer.files) || []).forEach(addPhoto);
    });

    $('#thumbs').addEventListener('click', function (e) {
      var t = e.target.closest('[data-act]');
      var host = e.target.closest('.pcard');
      if (!t || !host) return;
      var i = +host.getAttribute('data-i'), act = t.getAttribute('data-act');
      if (act === 'del') {
        var removed = draft.photos.splice(i, 1)[0];
        if (removed && draft.cover === removed.src) {
          var cov = draft.photos.filter(function (q) { return roleOf(q) === 'cover'; })[0];
          draft.cover = cov ? cov.src : '';
        }
      } else if (act === 'up' && i > 0) {
        var tmp = draft.photos[i - 1]; draft.photos[i - 1] = draft.photos[i]; draft.photos[i] = tmp;
      } else if (act === 'down' && i < draft.photos.length - 1) {
        var tmp2 = draft.photos[i + 1]; draft.photos[i + 1] = draft.photos[i]; draft.photos[i] = tmp2;
      } else if (act === 'role') {
        setRole(i, t.getAttribute('data-role'));
      }
      persistDraft(); renderPhotos();
    });
    $('#thumbs').addEventListener('input', function (e) {
      var t = e.target.closest('[data-act="cap"]');
      if (!t) return;
      var host = e.target.closest('.pcard');
      var i = +host.getAttribute('data-i');
      draft.photos[i].cap = t.value;
      persistDraft();
    });
    $('#thumbs').addEventListener('dblclick', function (e) {
      var host = e.target.closest('.pcard');
      if (!host) return;
      var i = +host.getAttribute('data-i');
      setRole(i, 'cover');
      persistDraft(); renderPhotos();
    });

    // lines
    $('#lines').addEventListener('input', function (e) {
      var t = e.target.closest('[data-act="line"]');
      if (!t) return;
      var i = +e.target.closest('.line').getAttribute('data-i');
      draft.lines[i] = t.value;
      persistDraft();
    });
    $('#lines').addEventListener('click', function (e) {
      var t = e.target.closest('[data-act]');
      if (!t) return;
      var i = +e.target.closest('.line').getAttribute('data-i');
      var act = t.getAttribute('data-act');
      if (act === 'ldel') draft.lines.splice(i, 1);
      if (act === 'lup' && i > 0) { var x = draft.lines[i - 1]; draft.lines[i - 1] = draft.lines[i]; draft.lines[i] = x; }
      if (!draft.lines.length) draft.lines = [''];
      persistDraft(); renderLines();
    });
    $('#addLine').addEventListener('click', function () {
      draft.lines.push('');
      persistDraft(); renderLines();
      var tas = $$('#lines textarea');
      if (tas.length) tas[tas.length - 1].focus();
    });

    // music
    $('#musicChips').addEventListener('click', function (e) {
      var b = e.target.closest('[data-music]');
      if (!b) return;
      var v = b.getAttribute('data-music');
      if (v === 'file') { $('#audioInput').click(); return; }
      draft.music = { type: 'builtin', id: v };
      persistDraft(); renderMusicState();
    });
    $('#audioInput').addEventListener('change', function () {
      var f = this.files && this.files[0];
      this.value = '';
      if (!f) return;
      var MB = 1024 * 1024;
      if (!/^audio\//.test(f.type) && !/\.(mp3|m4a|wav|ogg|aac)$/i.test(f.name)) {
        toast('الملف ده مش ملف صوت. اختاري mp3.');
        return;
      }
      if (f.size > 3 * MB) {
        toast('الأغنية كبيرة (' + (f.size / MB).toFixed(1) + ' ميجا) والحد ٣ ميجا. قلّلي جودة الملف أو قصّريه، وبعد كده ارفعيه تاني.');
        return;
      }
      readFile(f).then(function (d) {
        draft.music = { type: 'file', src: d, name: f.name };
        persistDraft(); renderMusicState();
        toast('اتضافت الأغنية. هتشتغل جوه ملف الهدية — اللينك مش بيشيل صوت.');
      });
    });

    // actions
    $('#previewBtn').addEventListener('click', openPreview);
    $('#publishBtn').addEventListener('click', publish);
  }

  /* ---------- المعاينة ---------- */
  var previewStop = null;
  function dataForGift() {
    return {
      v: 1, to: draft.to || 'حبيبتي', from: draft.from || '', secret: draft.secret || '1',
      hint: draft.hint || '', start: draft.start, openAt: draft.openAt || '', cover: draft.cover,
      photos: draft.photos, lines: draft.lines.filter(function (l) { return l && l.trim(); }),
      closing: draft.closing, sign: draft.sign, music: draft.music,
      song: draft.song, counterLine: draft.counterLine, tags: draft.tags, handle: draft.handle
    };
  }
  function openPreview() {
    if (!draft.photos.length) { toast('ضيفي صورة واحدة على الأقل'); return; }
    if (!draft.secret) { toast('اكتبي الكلمة السرية الأول'); return; }
    var m = document.createElement('div');
    m.className = 'modal wide';
    m.innerHTML = '<div class="sheet"><div class="phone"><div class="screen" id="prevScreen"></div></div>' +
      '<div style="text-align:center;margin-top:14px"><button class="btn ghost" id="closePrev">إغلاق</button></div></div>';
    document.body.appendChild(m);
    previewStop = GiftPage.render($('#prevScreen', m), dataForGift(), { embed: true });
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    $('#closePrev', m).addEventListener('click', close);
    function close() { if (previewStop && previewStop.stop) previewStop.stop(); previewStop = null; m.remove(); }
  }

  function openGiftPreview(data) {
    var m = document.createElement('div');
    m.className = 'modal wide';
    m.innerHTML = '<div class="sheet"><div class="phone"><div class="screen" id="prevScreen2"></div></div>' +
      '<div style="text-align:center;margin-top:14px"><button class="btn ghost" id="closePrev2">إغلاق</button></div></div>';
    document.body.appendChild(m);
    var api = GiftPage.render($('#prevScreen2', m), data, { embed: true });
    function close() { if (api && api.stop) api.stop(); m.remove(); }
    $('#closePrev2', m).addEventListener('click', close);
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
  }

  /* ---------- النشر ---------- */
  function sizeInfo(len) {
    var kb = (len / 1024).toFixed(0);
    if (len < 3500) return { cls: '', txt: 'اللينك قصير (' + kb + ' كيلو) — هيتابع مع أي حد على واتساب' };
    if (len < 55000) return { cls: 'warn', txt: 'اللينك متوسط (' + kb + ' كيلو) — غالباً هيتابع، بس ممكن يبان طويل' };
    return { cls: 'bad', txt: 'اللينك طويل (' + kb + ' كيلو) — واتساب ممكن يقصّه. استخدمي ملف HTML' };
  }

  var STEPS = [{ w: 900, q: 0.72 }, { w: 760, q: 0.66 }, { w: 640, q: 0.6 }, { w: 540, q: 0.55 }, { w: 460, q: 0.5 }, { w: 400, q: 0.44 }, { w: 340, q: 0.4 }];

  function repackAt(data, step) {
    var ps = data.photos.map(function (p) { return shrink(p.src, step.w, step.q); });
    return Promise.all(ps).then(function (srcs) {
      var copy = JSON.parse(JSON.stringify(data));
      copy.photos = data.photos.map(function (p, i) { return { src: srcs[i], cap: p.cap, role: p.role }; });
      var cov = data.cover;
      var ci = data.photos.findIndex(function (p) { return p.src === cov; });
      copy.cover = ci >= 0 ? copy.photos[ci].src : (copy.photos[0] || {}).src || '';
      return copy;
    });
  }

  function fit(data, budget, secret) {
    var base = baseUrl().length + 3;
    var i = 0;
    function tryStep() {
      if (i === 0) return pack(data, secret).then(check);
      return repackAt(data, STEPS[i]).then(function (d) { return pack(d, secret).then(function (p) { return check(p, d); }); });
      function check(payload, d) {
        if (payload.length + base <= budget || i >= STEPS.length - 1) {
          return { data: d || data, payload: payload, fitted: i };
        }
        i++;
        return tryStep();
      }
    }
    return tryStep();
  }

  function publish() {
    if (!draft.photos.length) { toast('ضيفي صورة واحدة على الأقل'); return; }
    if (!draft.secret) { toast('اكتبي الكلمة السرية الأول'); return; }
    if (!draft.to) { toast('اكتبي اسمها'); return; }

    var data = dataForGift();
    var hasAudio = !!(data.music && data.music.type === 'file' && data.music.src);
    var lostAudio = !!(data.music && data.music.type === 'file' && !data.music.src);
    var linkData = JSON.parse(JSON.stringify(data));
    if (hasAudio || lostAudio) linkData.music = { type: 'builtin', id: 'musicbox' };
    toast('بجهّز اللينك...');
    fit(linkData, 52000, data.secret).then(function (res) {
      var link = baseUrl() + '#g=' + res.payload;
      var gift = {
        id: uid(), created: Date.now(),
        createdTxt: dateLine(todayISO()),
        to: data.to, cover: data.cover || (data.photos[0] ? data.photos[0].src : ''),
        payload: res.payload, data: res.data, dataFull: data,
        audio: hasAudio ? 'file' : (lostAudio ? 'lost' : '')
      };
      lib.unshift(gift);
      if (!save(KEY_LIB, lib)) {
        lib.shift();
        toast('مساحة المتصفح امتلأت — امسحي هدية قديمة');
      }
      renderLibrary();
      $('#toast').classList.remove('on');
      showPublish(gift, link, res);
    }).catch(function (e) {
      console.error(e);
      if (e && e.message === 'no-crypto') toast('المتصفح ده مش بيدعم تشفير الهدية — جرّبي من كروم أو سفاري');
      else toast('حصلت مشكلة، جرّبي تاني');
    });
  }

  function showPublish(gift, link, res) {
    var info = sizeInfo(link.length);
    var m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = '<div class="sheet">' +
      '<h2>الهدية جاهزة</h2>' +
      '<p>ابعتيهالها على واتساب أو أي مكان. اللينك بيفتح لوحده على الموبايل.</p>' +
      '<div class="linkbox"><input type="text" id="linkOut" readonly value="' + esc(link) + '"></div>' +
      '<div class="meter ' + info.cls + '"><span class="dot"></span><span>' + info.txt + '</span></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button class="btn primary" id="copyLink" style="flex:1">انسخي اللينك</button>' +
        '<button class="btn ghost" id="shareLink" style="flex:1">مشاركة</button>' +
      '</div>' +
      (gift.audio === 'file'
        ? '<div class="warnbox">الأغنية اللي رفعتيها مش هتشتغل جوه اللينك، لأن اللينك مش بيشيل صوت. عشان تسمعها نزّلي ملف الهدية تحت وابعتي الملف نفسه.</div>'
        : (gift.audio === 'lost'
          ? '<div class="warnbox">الأغنية مش محمّلة دلوقتي (الصوت مش بيتحفظ بعد إغلاق الصفحة). ارفعيها تاني من خطوة الموسيقى قبل ما تنزّلي الملف.</div>'
          : '')) +
      '<div style="margin-top:14px;border-top:1px solid rgba(58,42,37,.1);padding-top:12px">' +
        '<p style="margin-bottom:8px">لو اللينك طويل أو عايزة حاجة تفضل للأبد: نزّلي ملف HTML واحد فيه كل حاجة.</p>' +
        '<button class="btn soft block" id="dlFile">' + (gift.audio === 'file' ? 'تحميل ملف الهدية (فيه الأغنية)' : 'تحميل ملف الهدية') + '</button>' +
      '</div>' +
      '<div style="text-align:center;margin-top:14px"><button class="btn ghost" id="closePub">تمام</button></div>' +
      '</div>';
    document.body.appendChild(m);

    $('#copyLink', m).addEventListener('click', function () {
      var inp = $('#linkOut', m);
      inp.select();
      var done = function () { toast('اتنسخ ✓'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(inp.value).then(done, function () { document.execCommand('copy'); done(); });
      } else { document.execCommand('copy'); done(); }
    });
    $('#shareLink', m).addEventListener('click', function () {
      if (navigator.share) {
        navigator.share({ title: 'هدية لـ ' + gift.to, url: link }).catch(function () {});
      } else { $('#copyLink', m).click(); }
    });
    $('#dlFile', m).addEventListener('click', function () {
      downloadHTML(gift.dataFull || gift.data, gift.to);
    });
    $('#closePub', m).addEventListener('click', function () { m.remove(); });
    m.addEventListener('click', function (e) { if (e.target === m) m.remove(); });
  }

  function downloadHTML(data, name) {
    Promise.all([fetch('gift.js').then(function (r) { return r.text(); }), pack(data, data.secret)]).then(function (both) {
      var src = both[0], payload = both[1];
      var html = '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n<meta charset="utf-8">\n' +
        '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">\n' +
        '<meta name="theme-color" content="#5c1d25">\n<title>هدية لـ ' + esc(data.to) + '</title>\n' +
        '<style>html,body{margin:0;padding:0;background:#5c1d25}</style>\n</head>\n<body>\n<div id="g"></div>\n' +
        '<script>' + src + '<\/script>\n' +
        '<script>GiftPage.open(document.getElementById("g"), ' + JSON.stringify(payload) + ');<\/script>\n' +
        '</body>\n</html>';
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'هدية-' + (name || 'حكايتنا').replace(/[\\/:*?"<>|]/g, '') + '.html';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast('الملف نزل على جهازك');
    }).catch(function (e) {
      console.error(e);
      if (e && e.message === 'no-crypto') toast('المتصفح ده مش بيدعم تشفير الهدية — جرّبي من كروم أو سفاري');
      else toast('مش قادر أجهّز الملف');
    });
  }

  /* ---------- المكتبة ---------- */
  function bindLibrary() {
    var box = $('#view-lib');
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b) return;
      var item = e.target.closest('.item');
      var id = item.getAttribute('data-id');
      var g = lib.find(function (x) { return x.id === id; });
      if (!g) return;
      var act = b.getAttribute('data-act');
      if (act === 'del') {
        if (!confirm('تحذفي «' + (g.to || 'هدية') + '» من المكتبة؟')) return;
        lib = lib.filter(function (x) { return x.id !== id; });
        save(KEY_LIB, lib);
        renderLibrary();
      } else if (act === 'copy') {
        var link = baseUrl() + '#g=' + g.payload;
        if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { toast('اتنسخ ✓'); });
      } else if (act === 'open') {
        openGiftPreview(g.data);
      } else if (act === 'share') {
        showPublish(g, baseUrl() + '#g=' + g.payload, { data: g.data });
      }
    });
  }

  /* ---------- الراوتر ---------- */
  function routeGift(payload) {
    appEl.style.display = 'none';
    barEl.style.display = 'none';
    document.body.style.paddingBottom = '0';
    var root = document.getElementById('gift');
    root.style.display = 'block';
    document.title = 'هدية';
    GiftPage.open(root, payload, {});
  }

  /* ---------- بداية ---------- */
  function init() {
    appEl = document.getElementById('app');
    appEl.innerHTML = shell();
    barEl = document.getElementById('bar');
    bind();
    renderPhotos();
    renderLines();
    renderCounterPreview();
    renderMusicState();
    renderLibrary();
    bindLibrary();

    var hash = location.hash || '';
    if (hash.indexOf('#g=') === 0) {
      routeGift(decodeURIComponent(hash.slice(3)));
    }
    setInterval(function () { if (!$('#view-new').classList.contains('hidden')) renderCounterPreview(); }, 30000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
