/* حكايتنا — صفحة الهدية (محرّك العرض) */
(function () {
  'use strict';

  var CSS = String.raw`
@import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700&family=Amiri:ital,wght@0,400;0,700;1,400&display=swap');

.gp-root{
  --cream:#fdf6ee;--paper:#fffdf9;--ink:#3a2a25;--muted:#8a736a;
  --rose:#c2617a;--rose-soft:#f4dde1;--gold:#bfa15a;--line:rgba(58,42,37,.13);
  position:fixed;inset:0;z-index:9000;overflow-y:auto;overflow-x:hidden;
  background:
    radial-gradient(120% 60% at 100% 0%,#fbe9e3 0%,rgba(251,233,227,0) 60%),
    radial-gradient(120% 60% at 0% 100%,#f6e6ef 0%,rgba(246,230,239,0) 55%),
    var(--cream);
  color:var(--ink);font-family:'Tajawal',system-ui,-apple-system,'Segoe UI',sans-serif;
  direction:rtl;text-align:right;line-height:1.85;
  -webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent;
}
.gp-root *{box-sizing:border-box}
.gp-root.gp-embed{position:absolute;inset:0;z-index:auto}

/* ---------- شاشة القفل ---------- */
.gp-lock{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;
  padding:34px 22px 40px;gap:16px;text-align:center;position:relative;transition:opacity .6s ease}
.gp-lock.gp-gone{opacity:0;pointer-events:none}

.gp-env{width:238px;height:162px;position:relative;margin:4px 0 8px;perspective:900px}
.gp-env .body{position:absolute;inset:0;border-radius:10px;overflow:hidden;
  background:linear-gradient(160deg,#f8ebdf,#eed6c7);box-shadow:0 18px 34px rgba(96,60,45,.22),0 2px 0 rgba(255,255,255,.7) inset}
.gp-env .ph{position:absolute;left:14px;right:14px;top:14px;bottom:30px;border-radius:6px;background-size:cover;background-position:center;
  background-color:#e7d3c6;box-shadow:0 2px 10px rgba(80,50,35,.18)}
.gp-env .ph.empty{display:flex;align-items:center;justify-content:center;font-size:30px;color:#c9a98f}
.gp-env .flap{position:absolute;left:0;right:0;top:0;height:60%;border-radius:10px 10px 0 0;
  background:linear-gradient(180deg,#f6e5d7,#e8cdba);clip-path:polygon(0 0,100% 0,50% 100%);
  transform-origin:top center;transition:transform .9s cubic-bezier(.5,-0.3,.4,1.4);z-index:3;
  box-shadow:0 6px 14px rgba(90,60,45,.12)}
.gp-env.open .flap{transform:rotateX(-168deg)}
.gp-env .seal{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);width:46px;height:46px;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#e2c27e,#b08e46);color:#fff8e7;display:flex;align-items:center;justify-content:center;
  font-size:19px;box-shadow:0 4px 12px rgba(120,90,40,.35);z-index:4;transition:opacity .4s,transform .4s}
.gp-env.open .seal{opacity:0;transform:translate(-50%,-50%) scale(.6)}

.gp-eyebrow{font-size:12px;font-weight:500;color:var(--gold)}
.gp-to{font-family:'Amiri',serif;font-size:31px;line-height:1.5;margin:2px 0 0}
.gp-sub{font-size:14px;color:var(--muted);margin:0}

.gp-field{display:flex;gap:8px;width:100%;max-width:330px;margin-top:6px}
.gp-field input{flex:1;min-width:0;border:1px solid var(--line);background:#fff;border-radius:15px;
  padding:14px 16px;font:inherit;font-size:16px;text-align:center;color:var(--ink);outline:none;transition:border-color .2s,box-shadow .2s}
.gp-field input:focus{border-color:var(--rose);box-shadow:0 0 0 4px rgba(194,97,122,.12)}
.gp-btn{border:0;border-radius:15px;padding:14px 22px;font:inherit;font-size:15px;font-weight:700;cursor:pointer;
  background:linear-gradient(180deg,#cf7189,#b8556f);color:#fff;box-shadow:0 10px 20px rgba(184,85,111,.28);white-space:nowrap}
.gp-btn:active{transform:translateY(1px)}
.gp-err{color:#b4453f;font-size:13px;min-height:20px}
.gp-hint{font-size:13px;color:var(--muted);max-width:300px}
.gp-shake{animation:gpshake .4s}
@keyframes gpshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}

.gp-hearts{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}
.gp-hearts i{position:absolute;bottom:-30px;color:rgba(194,97,122,.28);font-size:16px;animation:gpfloat linear infinite}
@keyframes gpfloat{0%{transform:translateY(0) rotate(0);opacity:0}10%{opacity:1}100%{transform:translateY(-110vh) rotate(40deg);opacity:0}}

/* ---------- الحكاية ---------- */
.gp-story{display:none;padding:0 0 92px;position:relative;z-index:1}
.gp-story.on{display:block;animation:gpfade .9s ease both}
@keyframes gpfade{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}

.gp-hero{padding:58px 26px 26px;text-align:center}
.gp-hero h1{font-family:'Amiri',serif;font-size:33px;font-weight:700;margin:6px 0 8px;line-height:1.55}
.gp-hero p{margin:0;color:var(--muted);font-size:14px}
.gp-rule{width:54px;height:1px;background:linear-gradient(90deg,transparent,var(--gold),transparent);margin:18px auto}

.gp-intro{padding:0 26px;margin-bottom:28px}
.gp-intro p{margin:0 0 12px;font-size:16px;color:#4a3730}
.gp-typed::after{content:'|';color:var(--rose);animation:gpcaret 1s steps(1) infinite}
@keyframes gpcaret{50%{opacity:0}}

.gp-photo{background:var(--paper);padding:11px 11px 0;border-radius:7px;margin:0 22px 30px;
  box-shadow:0 14px 28px rgba(58,42,37,.13),0 1px 0 #fff inset;
  opacity:0;transform:translateY(24px) rotate(var(--rot,-1.2deg));transition:opacity .9s ease,transform .9s cubic-bezier(.2,.7,.3,1)}
.gp-photo.in{opacity:1;transform:rotate(var(--rot,-1.2deg))}
.gp-photo img{width:100%;display:block;border-radius:4px;aspect-ratio:4/5;object-fit:cover;background:#efe1d6}
.gp-photo figcaption{font-family:'Amiri',serif;text-align:center;padding:11px 6px 14px;font-size:16px;color:#5b463f}

.gp-quote{margin:0 30px 30px;padding-right:14px;border-right:2px solid var(--rose-soft);color:#5b463f;font-size:15.5px}

.gp-sec-title{text-align:center;font-size:12px;font-weight:500;color:var(--gold);margin:34px 0 12px}
.gp-sec-title::before,.gp-sec-title::after{content:'';display:inline-block;width:22px;height:1px;background:rgba(191,161,90,.5);vertical-align:middle;margin:0 8px}
.gp-count{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 22px 8px}
.gp-count div{background:#fff;border:1px solid var(--line);border-radius:15px;padding:12px 2px;text-align:center}
.gp-count b{display:block;font-size:21px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.5}
.gp-count span{font-size:10.5px;color:var(--muted)}

.gp-closing{margin:32px 22px 0;background:linear-gradient(180deg,#fffdf9,#fbf0e9);border:1px solid var(--line);
  border-radius:20px;padding:28px 22px;text-align:center;box-shadow:0 12px 26px rgba(58,42,37,.08)}
.gp-closing p{font-family:'Amiri',serif;font-size:18px;margin:0 0 16px;color:#4a3730;line-height:2}
.gp-sign{font-size:14px;color:var(--muted)}
.gp-sign b{display:block;font-family:'Amiri',serif;font-size:20px;color:var(--rose);font-weight:700;margin-top:2px}

.gp-music{position:fixed;bottom:18px;left:18px;z-index:20;width:52px;height:52px;border-radius:50%;border:1px solid var(--line);
  background:rgba(255,253,249,.92);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;gap:2px;
  cursor:pointer;box-shadow:0 8px 20px rgba(58,42,37,.16)}
.gp-embed .gp-music{position:absolute}
.gp-music i{display:block;width:3px;height:9px;border-radius:2px;background:var(--rose);opacity:.55}
.gp-music.playing i{animation:gpeq .9s ease-in-out infinite}
.gp-music.playing i:nth-child(2){animation-delay:.15s}
.gp-music.playing i:nth-child(3){animation-delay:.3s}
.gp-music.playing i:nth-child(4){animation-delay:.45s}
.gp-music i:nth-child(4){display:none}
.gp-music.playing i:nth-child(4){display:block}
@keyframes gpeq{0%,100%{height:6px}50%{height:18px}}
`;

  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function norm(s) {
    return String(s == null ? '' : s)
      .trim().toLowerCase()
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0629/g, '\u0647')
      .replace(/\u0649/g, '\u064a')
      .replace(/[\u064b-\u0652\u0640]/g, '')
      .replace(/\s+/g, '');
  }

  function dateLine(iso) {
    if (!iso) return '';
    var d = new Date(iso + (iso.length <= 10 ? 'T00:00:00' : ''));
    if (isNaN(d.getTime())) return '';
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  /* ---------------- الموسيقى ---------------- */
  var Music = {
    ctx: null, master: null, timer: null, playing: false, audio: null, kind: null,

    styles: {
      musicbox: {
        wave: 'sine', beat: 0.44, gain: 0.16, decay: 2.4,
        chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
      },
      piano: {
        wave: 'triangle', beat: 0.5, gain: 0.13, decay: 2.9,
        chords: [[57, 60, 64, 69], [53, 57, 60, 65], [48, 52, 55, 60], [55, 59, 62, 67]]
      },
      oud: {
        wave: 'sawtooth', beat: 0.46, gain: 0.10, decay: 1.5,
        chords: [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 48, 52]]
      }
    },

    build: function (st) {
      var notes = [];
      st.chords.forEach(function (ch, ci) {
        var b = ci * 4;
        notes.push([b, ch[0] - 12, 3.4, 0.55]);
        for (var i = 0; i < ch.length; i++) notes.push([b + i * 0.95, ch[i], 1.15, 0.34]);
        notes.push([b + 1.9, ch[ch.length - 1] + 12, 1.7, 0.4]);
        notes.push([b + 3.1, ch[0] + 12, 1.2, 0.28]);
      });
      return { notes: notes, len: st.chords.length * 4 };
    },

    tone: function (st, midi, at, dur, vel) {
      var ctx = this.ctx, f = 440 * Math.pow(2, (midi - 69) / 12);
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = st.wave; o.frequency.value = f;
      var peak = st.gain * vel;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(peak, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + st.decay);
      var node = o;
      if (st.wave === 'sawtooth') {
        var lp = ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 1400; lp.Q.value = 0.6;
        o.connect(lp); node = lp;
      }
      node.connect(g); g.connect(this.master);
      o.start(at); o.stop(at + st.decay + 0.1);
    },

    loop: function () {
      var self = this, st = this.styles[this.kind] || this.styles.musicbox;
      var built = this.build(st);
      var t0 = this.ctx.currentTime + 0.08;
      built.notes.forEach(function (n) {
        self.tone(st, n[1], t0 + n[0] * st.beat, n[2] * st.beat, n[3]);
      });
      var ms = built.len * st.beat * 1000;
      this.timer = setTimeout(function () { if (self.playing) self.loop(); }, ms - 150);
    },

    start: function (kind, src) {
      this.stop();
      this.kind = kind || 'musicbox';
      if (src) {
        var a = new Audio(src);
        a.loop = true; a.volume = 0.72;
        this.audio = a; this.playing = true;
        a.play().catch(function () {});
        return;
      }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.ctx) {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.9;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.playing = true;
      this.loop();
    },

    stop: function () {
      this.playing = false;
      if (this.timer) { clearTimeout(this.timer); this.timer = null; }
      if (this.audio) { this.audio.pause(); this.audio = null; }
    }
  };

  /* ---------------- العرض ---------------- */
  function render(root, data, opts) {
    opts = opts || {};
    data = data || {};
    var doc = root.ownerDocument || document;
    if (!doc.getElementById('gp-style')) {
      var st = doc.createElement('style');
      st.id = 'gp-style'; st.textContent = CSS;
      doc.head.appendChild(st);
    }

    var wrap = doc.createElement('div');
    wrap.className = 'gp-root' + (opts.embed ? ' gp-embed' : '');
    wrap.innerHTML = '';
    root.innerHTML = '';
    root.appendChild(wrap);

    var to = data.to || 'حبيبتي';
    var from = data.from || '';
    var startTxt = dateLine(data.start);
    var photos = data.photos || [];
    var cover = data.cover || (photos[0] && photos[0].src) || '';

    /* --- القفل --- */
    var lock = doc.createElement('div');
    lock.className = 'gp-lock';
    var hearts = '';
    for (var h = 0; h < 7; h++) {
      hearts += '<i style="left:' + (6 + h * 13) + '%;animation-duration:' + (11 + h * 1.7) + 's;animation-delay:' + (h * 1.6) + 's">♥</i>';
    }
    lock.innerHTML =
      '<div class="gp-hearts">' + hearts + '</div>' +
      '<div class="gp-env' + (cover ? '' : ' noimg') + '">' +
        '<div class="body">' +
          '<div class="ph' + (cover ? '' : ' empty') + '"' + (cover ? ' style="background-image:url(' + cover.replace(/"/g, '%22') + ')"' : '') + '>' + (cover ? '' : '♥') + '</div>' +
        '</div>' +
        '<div class="flap"></div>' +
        '<div class="seal">♥</div>' +
      '</div>' +
      '<div class="gp-eyebrow">هدية صغيرة</div>' +
      '<h2 class="gp-to">إلى ' + esc(to) + '</h2>' +
      '<p class="gp-sub">' + (from ? 'من ' + esc(from) : '') + '</p>' +
      '<div class="gp-field"><input type="text" inputmode="text" autocomplete="off" placeholder="الكلمة السرية" aria-label="الكلمة السرية"><button class="gp-btn" type="button">افتحي</button></div>' +
      '<div class="gp-err"></div>' +
      '<div class="gp-hint"></div>';
    wrap.appendChild(lock);

    var input = lock.querySelector('input');
    var btn = lock.querySelector('.gp-btn');
    var err = lock.querySelector('.gp-err');
    var hintBox = lock.querySelector('.gp-hint');
    var tries = 0;

    /* --- الحكاية --- */
    var story = doc.createElement('div');
    story.className = 'gp-story';
    var lines = (data.lines || []).filter(function (l) { return String(l).trim() !== ''; });
    var html = '';

    html += '<div class="gp-hero">' +
      '<div class="gp-eyebrow">حكايتنا</div>' +
      '<h1>' + esc(to) + '</h1>' +
      '<div class="gp-rule"></div>' +
      '<p>' + (startTxt ? 'من ' + startTxt + ' وإحنا مع بعض' : 'كل يوم معاكي أحلى من اللي قبله') + '</p>' +
      '</div>';

    var intro = lines.slice(0, 2);
    if (intro.length) {
      html += '<div class="gp-intro">' + intro.map(function (l, i) {
        return '<p class="' + (i === 0 ? 'gp-typed' : '') + '" data-line="' + esc(l) + '"></p>';
      }).join('') + '</div>';
    }

    photos.forEach(function (p, i) {
      var extra = lines[2 + i];
      if (extra) html += '<div class="gp-quote gp-reveal">' + esc(extra) + '</div>';
      html += '<figure class="gp-photo" style="--rot:' + (i % 2 ? 1.3 : -1.2) + 'deg">' +
        '<img src="' + esc(p.src) + '" alt="" loading="lazy">' +
        (p.cap ? '<figcaption>' + esc(p.cap) + '</figcaption>' : '') +
        '</figure>';
    });

    var rest = lines.slice(2 + photos.length);
    rest.forEach(function (l) { html += '<div class="gp-quote gp-reveal">' + esc(l) + '</div>'; });

    html += '<div class="gp-sec-title">عدّاد أيامنا</div>' +
      '<div class="gp-count">' +
        '<div><b id="gp-d">0</b><span>يوم</span></div>' +
        '<div><b id="gp-h">0</b><span>ساعة</span></div>' +
        '<div><b id="gp-m">0</b><span>دقيقة</span></div>' +
        '<div><b id="gp-s">0</b><span>ثانية</span></div>' +
      '</div>';

    if (data.closing) {
      html += '<div class="gp-closing gp-reveal"><p>' + esc(data.closing) + '</p>' +
        '<div class="gp-sign">من<b>' + esc(data.sign || from || '') + '</b></div></div>';
    }

    story.innerHTML = html;
    wrap.appendChild(story);

    var musicBtn = doc.createElement('button');
    musicBtn.className = 'gp-music';
    musicBtn.type = 'button';
    musicBtn.setAttribute('aria-label', 'الموسيقى');
    musicBtn.innerHTML = '<i></i><i></i><i></i><i></i>';
    musicBtn.style.display = 'none';
    wrap.appendChild(musicBtn);

    var tick = null;

    function startCounter() {
      var start = new Date((data.start || '') + (String(data.start || '').length <= 10 ? 'T00:00:00' : ''));
      if (isNaN(start.getTime())) return;
      var d = story.querySelector('#gp-d'), hh = story.querySelector('#gp-h'),
        mm = story.querySelector('#gp-m'), ss = story.querySelector('#gp-s');
      function upd() {
        var diff = Math.max(0, Date.now() - start.getTime());
        var s = Math.floor(diff / 1000);
        d.textContent = Math.floor(s / 86400);
        hh.textContent = Math.floor(s % 86400 / 3600);
        mm.textContent = Math.floor(s % 3600 / 60);
        ss.textContent = s % 60;
      }
      upd();
      tick = setInterval(upd, 1000);
    }

    function typeLines() {
      var targets = story.querySelectorAll('.gp-typed');
      if (!targets.length) return;
      var full = targets[0].getAttribute('data-line') || '';
      var i = 0;
      targets[0].classList.add('gp-typed');
      var iv = setInterval(function () {
        i += 2;
        targets[0].textContent = full.slice(0, i);
        if (i >= full.length) {
          clearInterval(iv);
          targets[0].classList.remove('gp-typed');
        }
      }, 45);
    }

    function revealAll() {
      var items = Array.prototype.slice.call(story.querySelectorAll('.gp-photo, .gp-reveal'));
      if (!items.length) return;
      var ticking = false;
      function check() {
        var vh = wrap.clientHeight || window.innerHeight || 700;
        var base = wrap.getBoundingClientRect().top;
        items.forEach(function (el) {
          if (el.classList.contains('in')) return;
          var r = el.getBoundingClientRect();
          var top = r.top - base;
          if (top < vh * 0.94 && top + r.height > -40) el.classList.add('in');
        });
      }
      check();
      wrap.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () { ticking = false; check(); });
      }, { passive: true });
      window.addEventListener('resize', check);
      setTimeout(check, 450);
      setTimeout(check, 1500);
    }

    function unlock() {
      var m = data.music || {};
      try { Music.start(m.type === 'file' ? null : (m.id || 'musicbox'), m.type === 'file' ? m.src : null); } catch (e) {}
      musicBtn.style.display = 'flex';
      musicBtn.classList.add('playing');
      lock.classList.add('gp-gone');
      setTimeout(function () { lock.style.display = 'none'; }, 620);
      story.classList.add('on');
      wrap.scrollTop = 0;
      typeLines();
      revealAll();
      startCounter();
    }

    musicBtn.addEventListener('click', function () {
      if (Music.playing) { Music.stop(); musicBtn.classList.remove('playing'); }
      else {
        var m = data.music || {};
        Music.start(m.type === 'file' ? null : (m.id || 'musicbox'), m.type === 'file' ? m.src : null);
        musicBtn.classList.add('playing');
      }
    });

    function stopAll() { Music.stop(); if (tick) clearInterval(tick); }
    if (opts.unlocked) { lock.style.display = 'none'; unlock(); return { stop: stopAll }; }

    function attempt() {
      var ok = norm(input.value) === norm(data.secret);
      if (ok) { unlock(); return; }
      tries++;
      input.value = '';
      lock.classList.remove('gp-shake');
      void lock.offsetWidth;
      lock.classList.add('gp-shake');
      err.textContent = tries === 1 ? 'مش دي الكلمة، جرّبي تاني' : 'لسه مش صح.. خدي نفس وهاتيها';
      if (tries >= 2 && data.hint) hintBox.textContent = 'تلميح: ' + data.hint;
      if (tries >= 4) hintBox.textContent = (data.hint ? 'تلميح: ' + data.hint + ' — ' : '') + 'لو نسيتيها، اطلبيها من ' + (from || 'صاحب الهدية');
    }
    btn.addEventListener('click', attempt);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') attempt(); });
    setTimeout(function () { if (!opts.embed) input.focus(); }, 400);

    return { stop: stopAll };
  }

  window.GiftPage = { render: render, css: CSS, normalize: norm };
})();
