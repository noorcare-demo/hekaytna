/* حكايتنا — صفحة الهدية (محرّك العرض) v2 */
(function () {
  'use strict';

  var CSS = String.raw`
@import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700&family=Amiri:ital,wght@0,400;0,700;1,400&family=Dancing+Script:wght@600&display=swap');

.gp-root{
  --paper:#fdf9f4;--ink:#3d3330;--muted:#9a8580;--rose:#e79aae;--rose-d:#cf6f8c;
  --gold:#c9a86a;--kraft:#c8a982;--line:rgba(61,51,48,.12);
  position:fixed;inset:0;z-index:9000;overflow:hidden;background:var(--paper);color:var(--ink);
  font-family:'Tajawal',system-ui,-apple-system,'Segoe UI','Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji','Twemoji Mozilla',sans-serif;direction:rtl;text-align:right;
  line-height:1.8;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent;
}
.gp-root *{box-sizing:border-box}
.gp-root.gp-embed{position:absolute;inset:0;z-index:auto}
.gp-screen{position:absolute;inset:0;opacity:0;pointer-events:none;transition:opacity .5s ease}
.gp-screen.on{opacity:1;pointer-events:auto}

/* ================= 2) الظرف ================= */
.gpe{background:var(--paper);display:flex;flex-direction:column;align-items:center;justify-content:center;
  padding:26px 20px;gap:6px;overflow-y:auto}
.gpe-wrap{width:100%;max-width:340px;position:relative;perspective:900px;margin-bottom:8px}
.gpe-env{position:relative;width:100%;aspect-ratio:1.6;border-radius:7px;
  background:linear-gradient(165deg,#d2b591 0%,#c9a97f 45%,#bd9c72 100%);
  box-shadow:0 20px 40px rgba(120,85,60,.28),inset 0 1px 0 rgba(255,255,255,.35)}
.gpe-env::after{content:'';position:absolute;inset:0;border-radius:7px;
  background:repeating-linear-gradient(92deg,rgba(255,255,255,.05) 0 2px,rgba(0,0,0,.03) 2px 4px);pointer-events:none}
.gpe-flap{position:absolute;inset:0;background:linear-gradient(178deg,#e0c8a9 0%,#d3b590 45%,#c6a67d 100%);
  clip-path:polygon(0 0,100% 0,50% 64%);border-radius:7px 7px 0 0;transform-origin:top center;
  transition:transform 1s cubic-bezier(.5,-.2,.3,1.3);z-index:4;
  filter:drop-shadow(0 3px 4px rgba(90,60,40,.22))}
.gpe-env::before{content:'';position:absolute;inset:0;border-radius:7px;z-index:3;
  background:linear-gradient(200deg,rgba(255,255,255,.18),rgba(0,0,0,.06) 60%)}
.gpe-env.open .gpe-flap{transform:rotateX(-165deg)}
.gpe-label{position:absolute;top:12px;left:50%;transform:translateX(-50%) rotate(-1.2deg);z-index:6;
  background:#fffdf9;border-radius:4px;padding:10px 26px 12px;min-width:70%;text-align:center;
  box-shadow:0 4px 12px rgba(90,60,40,.16);transition:opacity .5s,transform .5s}
.gpe-label .cap{font-size:10px;letter-spacing:.42em;color:#8c7a6a;margin-bottom:2px}
.gpe-label .scr{font-family:'Dancing Script',cursive;font-size:23px;color:#3d3330;line-height:1.2}
.gpe-star{position:absolute;top:8px;right:12px;width:22px;height:22px;border-radius:50%;background:#d8463c;
  color:#fff;font-size:11px;display:flex;align-items:center;justify-content:center;z-index:7;
  box-shadow:0 2px 6px rgba(160,40,30,.35)}
.gpe-photo{position:absolute;top:56%;left:50%;transform:translate(-50%,-50%);width:86px;height:86px;border-radius:50%;
  background:#efe1d4 center/cover no-repeat;z-index:5;border:3px solid #f6efe6;
  box-shadow:0 0 0 5px #b8352c,0 8px 18px rgba(90,40,30,.35);transition:transform .6s,opacity .6s}
.gpe-env.open .gpe-photo{transform:translate(-50%,-50%) scale(.9);opacity:.9}
.gpe-lock{font-size:15px;color:#c2a894;margin-top:16px}
.gpe-h{font-size:10.5px;letter-spacing:.34em;color:#a08a80;margin:4px 0 12px;text-align:center}
.gpe-field{width:100%;max-width:300px;position:relative}
.gpe-field input{width:100%;border:1px solid rgba(61,51,48,.14);background:#fff;border-radius:26px;
  padding:13px 42px;font:inherit;font-size:15px;text-align:center;color:var(--ink);outline:none;
  box-shadow:0 6px 16px rgba(120,90,80,.08)}
.gpe-field input:focus{border-color:var(--rose);box-shadow:0 0 0 4px rgba(231,154,174,.16)}
.gpe-field .ic{position:absolute;top:50%;transform:translateY(-50%);right:16px;font-size:14px;color:#c2a894}
.gpe-btn{margin-top:14px;border:0;border-radius:26px;padding:13px 42px;font:inherit;font-size:15px;font-weight:700;
  color:#fff;background:linear-gradient(180deg,#e88ba3,#cf6f8c);cursor:pointer;
  box-shadow:0 12px 24px rgba(207,111,140,.34)}
.gpe-btn:active{transform:translateY(1px)}
.gpe-err{font-size:12.5px;color:#c0503f;min-height:18px;margin-top:8px;text-align:center}
.gpe-hint{font-size:12px;color:var(--muted);max-width:290px;text-align:center;margin-top:2px}
.gp-shake{animation:gpshake .4s}
@keyframes gpshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}

/* ================= 3) الصفحات ================= */
.gpp{position:absolute;inset:0;overflow-y:auto;scroll-snap-type:y proximity;-webkit-overflow-scrolling:touch}
.gpp::-webkit-scrollbar{width:0}
.gp-sec{min-height:100%;scroll-snap-align:start;display:flex;flex-direction:column;align-items:center;
  justify-content:center;padding:40px 20px 168px;position:relative;background-size:cover;background-position:center}
.gp-sec::before{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(253,249,244,.35),rgba(253,249,244,.15));pointer-events:none}
.gp-sec > *{position:relative;z-index:1}

.bg1{background-image:url(data:image/jpeg;base64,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)}
.bg2{background-image:url(data:image/jpeg;base64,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)}
.bg3{background-image:url(data:image/jpeg;base64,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)}
.bg4{background-image:linear-gradient(160deg,#fdf4f0,#f7e6ea 60%,#f3dde6)}

.gp-paper{background:rgba(255,252,248,.96);border-radius:8px;padding:40px 24px 34px;width:100%;max-width:352px;
  min-height:min(64vh,470px);display:flex;flex-direction:column;justify-content:center;
  box-shadow:0 20px 44px rgba(120,90,80,.14);position:relative}
.gp-tape{position:absolute;top:-11px;left:50%;transform:translateX(-50%) rotate(-1.4deg);width:96px;height:24px;
  background:linear-gradient(180deg,rgba(232,219,204,.95),rgba(222,206,188,.9));border-radius:2px;
  box-shadow:0 2px 6px rgba(120,90,80,.12)}
.gp-dash{display:flex;align-items:center;justify-content:center;gap:8px;color:#d9c3b6;font-size:10px;margin:2px 0 16px}
.gp-dash::before,.gp-dash::after{content:'';height:1px;width:56px;background:repeating-linear-gradient(90deg,#dcc7ba 0 4px,transparent 4px 8px)}
.gp-emoji{font-size:38px;text-align:center;margin:0 0 18px;line-height:1}
.gp-text{font-family:'Amiri',serif;font-size:19px;line-height:2.15;text-align:center;color:#453a36;white-space:pre-wrap}
.gp-caret::after{content:'';display:inline-block;width:2px;height:19px;background:#b98b76;margin-inline-start:3px;
  vertical-align:-3px;animation:gpc2 1s steps(1) infinite}
@keyframes gpc2{50%{opacity:0}}

.gp-ph{background:#fff;padding:10px 10px 0;border-radius:5px;box-shadow:0 18px 38px rgba(120,90,80,.2);
  max-width:340px;width:100%;transform:rotate(var(--rot,-1.2deg))}
.gp-ph img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:3px;display:block;background:#efe1d6}
.gp-ph figcaption{font-family:'Amiri',serif;text-align:center;padding:10px 6px 13px;font-size:15px;color:#5b463f}

.gp-note{background:rgba(255,252,248,.95);border-radius:26px;padding:14px 22px;max-width:330px;text-align:center;
  font-family:'Amiri',serif;font-size:16px;color:#5b463f;box-shadow:0 12px 26px rgba(120,90,80,.12);margin:14px 0}

.gp-count{background:rgba(255,252,248,.95);border-radius:20px;padding:22px 16px 18px;width:100%;max-width:352px;
  box-shadow:0 20px 44px rgba(120,90,80,.16);text-align:center}
.gp-count h3{font-family:'Amiri',serif;font-size:25px;margin:0 0 6px;font-weight:700}
.gp-count .from{font-size:13px;color:#a08a80;margin-bottom:14px}
.gp-boxes{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.gp-box{background:#f8ece6;border-radius:13px;padding:11px 2px 9px}
.gp-box b{display:block;font-size:20px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.35;color:#4a3b36}
.gp-box span{font-size:10px;color:#9a8580}
.gp-count .foot{font-size:12.5px;color:#a08a80;margin-top:14px}

.gp-closing{background:rgba(255,252,248,.96);border-radius:10px;padding:30px 22px;width:100%;max-width:352px;
  text-align:center;box-shadow:0 20px 44px rgba(120,90,80,.14)}
.gp-closing p{font-family:'Amiri',serif;font-size:18px;line-height:2.1;margin:0 0 18px;color:#453a36}
.gp-sign{font-size:13px;color:#a08a80}
.gp-sign b{display:block;font-family:'Amiri',serif;font-size:21px;color:var(--rose-d);font-weight:700;margin-top:3px}

.gp-tags{position:relative;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;padding-top:30px;max-width:340px}
.gp-tags::before{content:'';position:absolute;top:16px;left:-10px;right:-10px;height:1.5px;
  background:linear-gradient(90deg,transparent,rgba(150,115,85,.45),transparent)}
.gp-tag{position:relative;background:linear-gradient(180deg,#dcbb92,#c69a6d);color:#5b4227;border-radius:5px;
  padding:10px 12px 8px;font-size:11.5px;font-weight:500;box-shadow:0 6px 12px rgba(90,60,40,.2);
  transform:rotate(var(--r,-2deg))}
.gp-tag::before{content:'';position:absolute;top:4px;left:50%;transform:translateX(-50%);width:5px;height:5px;
  border-radius:50%;background:rgba(90,60,40,.55)}
.gp-tag::after{content:'';position:absolute;top:-14px;left:50%;width:1px;height:14px;background:rgba(140,105,75,.45)}
.gp-tag i{display:block;font-style:normal;font-size:8px;color:rgba(90,60,40,.5);text-align:center;margin-top:3px}
.gp-handle{margin-top:26px;background:rgba(255,255,255,.92);border-radius:22px;padding:9px 18px;font-size:12px;
  color:#7d6a62;display:flex;align-items:center;gap:7px;box-shadow:0 8px 18px rgba(120,90,80,.14)}
.gp-handle .dot{width:14px;height:14px;border-radius:50%;background:linear-gradient(160deg,#e79aae,#cf6f8c)}

.gp-hearts{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}
.gp-hearts i{position:absolute;color:rgba(214,120,145,.35);animation:gpfloat linear infinite;bottom:-30px}
@keyframes gpfloat{0%{transform:translateY(0) rotate(0);opacity:0}12%{opacity:1}100%{transform:translateY(-105vh) rotate(35deg);opacity:0}}


/* ================= شجرة الزينة ================= */
.gp-tree-head{font-family:'Amiri',serif;font-size:26px;color:#b0703f;text-align:center;margin:0 0 2px}
.gp-tree-sub{font-size:12.5px;color:#9a8580;text-align:center;margin:0 0 6px}
.gp-garland{display:flex;gap:12px;justify-content:center;margin:0 0 4px;font-size:13px;opacity:.9}
.gp-garland span{animation:gpsway 5s ease-in-out infinite;transform-origin:top center;display:inline-block}
.gp-tree{position:relative;width:min(92vw,340px);height:min(114vw,420px,52vh);margin:0 auto}
.gp-tree svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.gp-orn{position:absolute;width:54px;height:70px;margin-left:-27px;transform-origin:50% 0;
  cursor:pointer;opacity:0;animation:gpsway 4.6s ease-in-out infinite}
.gp-orn.in{opacity:1;transition:opacity .5s ease}
.gp-orn .str{position:absolute;top:0;left:50%;width:1px;height:16px;background:rgba(150,110,85,.45)}
.gp-orn .ball{position:absolute;top:16px;left:0;width:54px;height:54px;border-radius:50%;
  border:3px solid #fff;background:#efe1d6 center/cover no-repeat;
  box-shadow:0 8px 16px rgba(120,80,60,.28),0 0 0 2px rgba(214,150,170,.55)}
.gp-orn .bow{position:absolute;top:-6px;left:50%;transform:translateX(-50%);width:13px;height:7px;
  background:#d2718c;border-radius:4px 4px 2px 2px;box-shadow:0 1px 3px rgba(120,60,80,.3)}
.gp-light{animation:gptw 2.6s ease-in-out infinite}
@keyframes gptw{0%,100%{opacity:.35}50%{opacity:1}}
.gp-lightbox{position:absolute;inset:0;background:rgba(42,28,26,.86);backdrop-filter:blur(7px);z-index:60;
  display:flex;flex-direction:column;align-items:center;justify-content:center;padding:26px 20px;gap:14px;
  opacity:0;pointer-events:none;transition:opacity .28s ease}
.gp-lightbox.on{opacity:1;pointer-events:auto}
.gp-lightbox img{max-width:100%;max-height:62vh;border-radius:5px;border:9px solid #fff;
  box-shadow:0 24px 60px rgba(0,0,0,.45);transform:scale(.94);transition:transform .3s ease}
.gp-lightbox.on img{transform:scale(1)}
.gp-lightbox .cap{font-family:'Amiri',serif;color:#fff;font-size:17px;text-align:center;line-height:1.8}
.gp-lightbox .hint{font-size:11.5px;color:rgba(255,255,255,.55)}

/* ================= شريط الموسيقى + التالي ================= */
.gp-bar{position:fixed;bottom:14px;left:14px;right:14px;z-index:30;height:60px;border-radius:20px;
  background:rgba(255,255,255,.86);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  display:flex;align-items:center;gap:10px;padding:0 12px;box-shadow:0 12px 30px rgba(120,90,80,.2);
  opacity:0;transform:translateY(14px);transition:all .5s ease;pointer-events:none}
.gp-embed .gp-bar{position:absolute}
.gp-bar.on{opacity:1;transform:none;pointer-events:auto}
.gp-bar .art{width:40px;height:40px;border-radius:50%;background:#e9d6ca center/cover no-repeat;flex:none;
  box-shadow:0 2px 8px rgba(120,90,80,.2)}
.gp-bar .meta{flex:1;min-width:0}
.gp-bar .t1{font-size:12.5px;font-weight:600;color:#4a3b36;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gp-bar .prog{height:3px;border-radius:2px;background:rgba(120,90,80,.18);margin-top:6px;overflow:hidden}
.gp-bar .prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#e79aae,#cf6f8c);border-radius:2px;transition:width .4s linear}
.gp-bar .time{font-size:9.5px;color:#a08a80;margin-top:3px;display:flex;justify-content:space-between;direction:ltr}
.gp-bar .ctrls{display:flex;align-items:center;gap:6px;flex:none}
.gp-bar button{border:0;background:transparent;color:#7d6a62;font-size:13px;cursor:pointer;padding:4px;line-height:1}
.gp-bar .play{width:34px;height:34px;border-radius:50%;background:linear-gradient(180deg,#ef9db2,#d2718c);
  color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;box-shadow:0 6px 14px rgba(210,113,140,.3)}
.gp-next{position:fixed;bottom:84px;left:50%;transform:translateX(-50%) translateY(10px);z-index:29;
  border:0;border-radius:24px;padding:11px 26px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;
  background:rgba(255,255,255,.9);color:#8a5f6b;box-shadow:0 10px 24px rgba(120,90,80,.18);
  opacity:0;transition:all .4s ease;pointer-events:none}
.gp-embed .gp-next{position:absolute}
.gp-next.on{opacity:1;transform:translateX(-50%);pointer-events:auto}
`;

  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) {
    return String(s == null ? '' : s).trim().toLowerCase()
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0629/g, '\u0647')
      .replace(/\u0649/g, '\u064a').replace(/[\u064b-\u0652\u0640]/g, '').replace(/\s+/g, '');
  }
  function dateLine(iso) {
    if (!iso) return '';
    var d = new Date(iso + (String(iso).length <= 10 ? 'T00:00:00' : ''));
    if (isNaN(d.getTime())) return '';
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function shortDate(iso) {
    if (!iso) return '';
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return '';
    return String(d.getDate()).padStart(2, '0') + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + d.getFullYear();
  }

  /* ---------------- الموسيقى ---------------- */
  var Music = {
    ctx: null, master: null, timer: null, playing: false, audio: null, kind: null, startedAt: 0, loopLen: 0,

    styles: {
      musicbox: { wave: 'sine', beat: 0.44, gain: 0.16, decay: 2.4, chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]] },
      piano: { wave: 'triangle', beat: 0.5, gain: 0.13, decay: 2.9, chords: [[57, 60, 64, 69], [53, 57, 60, 65], [48, 52, 55, 60], [55, 59, 62, 67]] },
      oud: { wave: 'sawtooth', beat: 0.46, gain: 0.10, decay: 1.5, chords: [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 48, 52]] }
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
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(st.gain * vel, at + 0.02);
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
      built.notes.forEach(function (n) { self.tone(st, n[1], t0 + n[0] * st.beat, n[2] * st.beat, n[3]); });
      this.loopLen = built.len * st.beat;
      this.timer = setTimeout(function () { if (self.playing) self.loop(); }, this.loopLen * 1000 - 150);
    },

    start: function (kind, src) {
      this.stop();
      this.kind = kind || 'musicbox';
      this.startedAt = Date.now();
      if (src) {
        var self = this;
        var a = new Audio(src);
        a.loop = true; a.volume = 0.72;
        this.audio = a; this.playing = true;
        var pr = a.play();
        if (pr && pr.catch) pr.catch(function () { self.playing = false; });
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

    elapsed: function () {
      if (this.audio) return this.audio.currentTime || 0;
      return ((Date.now() - this.startedAt) / 1000) % (this.loopLen || 16);
    },
    length: function () {
      if (this.audio) return this.audio.duration || 18;
      return this.loopLen || 16;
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
    root.innerHTML = '';
    root.appendChild(wrap);

    var to = data.to || 'حبيبتي';
    var from = data.from || '';
    var photos = data.photos || [];
    var anyRole = photos.some(function (p) { return p && p.role; });
    var ornPhotos, storyPhotos;
    if (anyRole) {
      ornPhotos = photos.filter(function (p) { return p.role === 'orn'; });
      storyPhotos = photos.filter(function (p) { return p.role === 'story'; });
      if (!ornPhotos.length) ornPhotos = storyPhotos.slice(0, 8);
    } else {
      ornPhotos = photos.slice(0, 8);
      storyPhotos = photos;
    }
    var cover = data.cover || (photos[0] && photos[0].src) || '';
    var lines = (data.lines || []).filter(function (l) { return String(l).trim() !== ''; });
    var tags = (data.tags || []).filter(function (t) { return String(t).trim() !== ''; });
    var songName = data.song || 'وانت معايا';
    if (data.music && data.music.type === 'file' && data.music.name) {
      songName = String(data.music.name).replace(/\.[a-z0-9]{2,4}$/i, '');
    }
    var counterLine = data.counterLine || 'كل ثانية بتعدي وانت في قلبي';
    var handle = data.handle || 'حكايتنا';

    /* ---------- شاشة الظرف ---------- */
    var envEl = doc.createElement('div');
    envEl.className = 'gp-screen gpe';
    envEl.innerHTML =
      '<div class="gpe-wrap"><div class="gpe-env" id="gpeEnv">' +
        '<div class="gpe-flap"></div>' +
        '<div class="gpe-label"><div class="cap">LOVE</div><div class="scr">my everything ❤️</div>' +
          '<div class="gpe-star">★</div></div>' +
        '<div class="gpe-photo"' + (cover ? ' style="background-image:url(' + cover.replace(/"/g, '%22') + ')"' : '') + '></div>' +
      '</div></div>' +
      '<div class="gpe-lock">🔒</div>' +
      '<div class="gpe-h">ENTER THE SECRET WORD</div>' +
      '<div class="gpe-field"><span class="ic">🔑</span><input type="text" inputmode="text" autocomplete="off" placeholder="الكلمة السرية" aria-label="الكلمة السرية"></div>' +
      '<button class="gpe-btn" type="button">افتحي الهدية</button>' +
      '<div class="gpe-err"></div>' +
      '<div class="gpe-hint"></div>';
    wrap.appendChild(envEl);

    /* ---------- صفحات الحكاية ---------- */
    var pagesEl = doc.createElement('div');
    pagesEl.className = 'gp-screen gpp';
    var html = '';

    // 1) المقدمة
    var intro = lines.slice(0, 2).join('\n');
    html += '<section class="gp-sec bg1"><div class="gp-paper">' +
      '<div class="gp-tape"></div>' +
      '<div class="gp-dash">◆</div>' +
      '<div class="gp-emoji">😍</div>' +
      '<div class="gp-text gp-caret" id="gpTyped" data-full="' + esc(intro) + '"></div>' +
      '</div></section>';

    // 1.5) شجرة الزينة
    var LAYOUTS = {
      1: [[50, 30]],
      2: [[38, 26], [62, 44]],
      3: [[50, 20], [34, 44], [66, 48]],
      4: [[41, 17], [61, 32], [33, 44], [66, 50]],
      5: [[41, 16], [61, 30], [33, 40], [67, 46], [49, 60]],
      6: [[41, 16], [61, 29], [33, 40], [67, 44], [49, 58], [27, 62]],
      7: [[41, 15], [61, 28], [33, 39], [67, 43], [49, 56], [26, 60], [73, 64]],
      8: [[41, 15], [61, 28], [33, 39], [67, 43], [48, 55], [25, 60], [74, 63], [44, 71]]
    };
    var slots = LAYOUTS[Math.min(8, ornPhotos.length)] || [];
    var ornHtml = ornPhotos.map(function (p, i) {
      var sl = slots[i];
      return '<div class="gp-orn" data-i="' + i + '" style="left:' + sl[0] + '%;top:' + sl[1] + '%;animation-delay:' + (i * 0.23) + 's">' +
        '<div class="str"></div><div class="ball" style="background-image:url(' + p.src + ')"><div class="bow"></div></div></div>';
    }).join('');
    var treeSvg = '<svg viewBox="0 0 300 420" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="gt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7d6de"/><stop offset="1" stop-color="#dd97ad"/></linearGradient>' +
        '<linearGradient id="gt2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fce7ec"/><stop offset="1" stop-color="#e9aec0"/></linearGradient>' +
        '<linearGradient id="gt3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c3d0"/><stop offset="1" stop-color="#d2849c"/></linearGradient>' +
      '</defs>' +
      '<ellipse cx="150" cy="414" rx="84" ry="8" fill="rgba(160,110,95,.12)"/>' +
      '<path d="M140 336 h20 v40 h-20 z" fill="#c8a982"/>' +
      '<path d="M150 36 L112 118 L131 118 L93 198 L115 198 L70 284 L134 284 L134 342 L166 342 L166 284 L230 284 L185 198 L207 198 L169 118 L188 118 Z" fill="url(#gt)" stroke="#dd97ad" stroke-width="9" stroke-linejoin="round"/><path d="M150 36 L112 118 L131 118 L93 198 L115 198 L70 284 L134 284 L134 342 L166 342 L166 284 L230 284 L185 198 L207 198 L169 118 L188 118 Z" fill="url(#gt2)" fill-opacity=".55"/><path d="M150 26 l8 16 17 2 -13 12 4 17 -16 -9 -16 9 4 -17 -13 -12 17 -2 z" fill="#e8c987"/>' +
      '<g fill="#fff8dd"><circle class="gp-light" cx="150" cy="70" r="2.6" style="animation-delay:0.2s"/><circle class="gp-light" cx="138" cy="100" r="2.4" style="animation-delay:0.9s"/><circle class="gp-light" cx="162" cy="104" r="2.4" style="animation-delay:0.4s"/><circle class="gp-light" cx="128" cy="150" r="3" style="animation-delay:0.5s"/><circle class="gp-light" cx="172" cy="150" r="3" style="animation-delay:1.3s"/><circle class="gp-light" cx="150" cy="178" r="2.6" style="animation-delay:1.6s"/><circle class="gp-light" cx="110" cy="230" r="3" style="animation-delay:0.8s"/><circle class="gp-light" cx="150" cy="240" r="2.8" style="animation-delay:1.1s"/><circle class="gp-light" cx="190" cy="232" r="3" style="animation-delay:1.7s"/><circle class="gp-light" cx="128" cy="266" r="2.6" style="animation-delay:1.9s"/><circle class="gp-light" cx="172" cy="266" r="2.6" style="animation-delay:0.6s"/></g>' +
      '<rect x="102" y="372" width="96" height="38" rx="6" fill="#f3bccb"/>' +
      '<rect x="102" y="372" width="96" height="10" rx="5" fill="#e79aae"/>' +
      '<rect x="146" y="372" width="8" height="38" fill="#e8c987"/>' +
      '<path d="M150 372 q-16 -16 -26 -4 q11 7 26 4 M150 372 q16 -16 26 -4 q-11 7 -26 4" fill="#e8c987"/>' +
      '</svg>';

    if (ornPhotos.length) html += '<section class="gp-sec bg2 gp-tree-sec">' +
      '<div class="gp-garland"><span>🎀</span><span style="animation-delay:.4s">⭐</span><span style="animation-delay:.8s">🎀</span><span style="animation-delay:1.2s">💗</span><span style="animation-delay:.6s">⭐</span><span style="animation-delay:1s">🎀</span></div>' +
      '<div class="gp-tree-head">زينة شجرتنا</div>' +
      '<div class="gp-tree-sub">كل زينة فيها احنا 💗</div>' +
      '<div class="gp-tree" id="gpTree">' + treeSvg + ornHtml + '</div>' +
      '</section>';

    // 2) الصور + السطور
    storyPhotos.forEach(function (p, i) {
      var extra = lines[2 + i];
      html += '<section class="gp-sec ' + (i % 2 ? 'bg2' : 'bg3') + '">' +
        '<figure class="gp-ph" style="--rot:' + (i % 2 ? 1.1 : -1.3) + 'deg">' +
        '<img src="' + esc(p.src) + '" alt="" loading="lazy">' +
        (p.cap ? '<figcaption>' + esc(p.cap) + '</figcaption>' : '') +
        '</figure>' + (extra ? '<div class="gp-note">' + esc(extra) + '</div>' : '') + '</section>';
    });

    var rest = lines.slice(2 + storyPhotos.length);
    if (rest.length) {
      html += '<section class="gp-sec bg2">' + rest.map(function (l) {
        return '<div class="gp-note">' + esc(l) + '</div>';
      }).join('') + '</section>';
    }

    // 3) العدّاد
    html += '<section class="gp-sec bg1"><div class="gp-count">' +
      '<h3>بدايتنا 💗</h3>' +
      '<div class="from">💗 سوا من <span dir="ltr">' + (shortDate(data.start) || '—') + '</span> 💗</div>' +
      '<div class="gp-boxes">' +
        '<div class="gp-box"><b id="gp-d">0</b><span>يوم</span></div>' +
        '<div class="gp-box"><b id="gp-h">0</b><span>ساعة</span></div>' +
        '<div class="gp-box"><b id="gp-m">0</b><span>دقيقة</span></div>' +
        '<div class="gp-box"><b id="gp-s">0</b><span>ثانية</span></div>' +
      '</div>' +
      '<div class="foot">' + esc(counterLine) + ' 💗</div>' +
      '</div></section>';

    // 4) الختام
    if (data.closing) {
      html += '<section class="gp-sec bg2"><div class="gp-closing">' +
        '<p>' + esc(data.closing) + '</p>' +
        '<div class="gp-sign">من<b>' + esc(data.sign || from || '') + '</b></div></div></section>';
    }

    // 5) التيجات + الهاندل
    html += '<section class="gp-sec bg3">' +
      '<div class="gp-tags">' + (tags.length ? tags : ['كل سنة وانتي بخير', 'دايماً مع بعض', 'بحبك', 'لحد آخر العمر'])
        .map(function (t, i) { return '<div class="gp-tag" style="--r:' + ((i % 2 ? 2.4 : -2.6)) + 'deg">' + esc(t) + '<i>' + (i + 1) + '</i></div>'; }).join('') + '</div>' +
      '<div class="gp-handle"><span class="dot"></span>' + esc(handle) + '</div>' +
      '</section>';

    pagesEl.innerHTML = html;
    wrap.appendChild(pagesEl);

    /* ---------- صندوق الصورة ---------- */
    var lb = doc.createElement('div');
    lb.className = 'gp-lightbox';
    lb.innerHTML = '<img alt=""><div class="cap"></div><div class="hint">اضغط في أي مكان للإغلاق</div>';
    wrap.appendChild(lb);
    lb.addEventListener('click', function () { lb.classList.remove('on'); });

    var orns = Array.prototype.slice.call(pagesEl.querySelectorAll('.gp-orn'));
    orns.forEach(function (o) {
      o.addEventListener('click', function () {
        var p = ornPhotos[+o.getAttribute('data-i')];
        if (!p) return;
        lb.querySelector('img').src = p.src;
        lb.querySelector('.cap').textContent = p.cap || '';
        lb.classList.add('on');
      });
    });
    var treeSec = pagesEl.querySelector('.gp-tree-sec');
    function dropOrns() {
      orns.forEach(function (o, i) { setTimeout(function () { o.classList.add('in'); }, 120 + i * 90); });
    }
    if (treeSec) {
      var seen = false;
      pagesEl.addEventListener('scroll', function () {
        if (seen) return;
        var r = treeSec.getBoundingClientRect(), pr = pagesEl.getBoundingClientRect();
        if (r.top < pr.bottom - 80) { seen = true; dropOrns(); }
      }, { passive: true });
      setTimeout(function () { if (!seen) { seen = true; dropOrns(); } }, 1400);
    }

    /* ---------- شريط الموسيقى + التالي ---------- */
    var bar = doc.createElement('div');
    bar.className = 'gp-bar';
    bar.innerHTML =
      '<div class="art"' + (cover ? ' style="background-image:url(' + cover.replace(/"/g, '%22') + ')"' : '') + '></div>' +
      '<div class="meta"><div class="t1">' + esc(songName) + ' 😍</div>' +
        '<div class="prog"><i id="gpProg"></i></div>' +
        '<div class="time"><span id="gpT1">0:00</span><span id="gpT2">0:18</span></div></div>' +
      '<div class="ctrls"><button id="gpPrev" aria-label="السابق">⏮</button>' +
        '<button class="play" id="gpPlay" aria-label="تشغيل">⏸</button>' +
        '<button id="gpNextBtn" aria-label="التالي">⏭</button></div>';
    wrap.appendChild(bar);

    var nextBtn = doc.createElement('button');
    nextBtn.className = 'gp-next';
    nextBtn.type = 'button';
    nextBtn.textContent = 'التالي ←';
    wrap.appendChild(nextBtn);

    /* ---------- منطق ---------- */
    var secs = Array.prototype.slice.call(pagesEl.querySelectorAll('.gp-sec'));
    var cur = 0;
    function showScreen(el) {
      Array.prototype.slice.call(wrap.querySelectorAll('.gp-screen')).forEach(function (s) { s.classList.remove('on'); });
      el.classList.add('on');
    }
    function updateNext() {
      var last = cur >= secs.length - 1;
      nextBtn.classList.toggle('on', !last);
      nextBtn.textContent = 'التالي ←';
    }
    function goNext() {
      if (cur < secs.length - 1) {
        cur++;
        secs[cur].scrollIntoView({ behavior: 'smooth', block: 'start' });
        updateNext();
      }
    }
    nextBtn.addEventListener('click', goNext);
    pagesEl.addEventListener('scroll', function () {
      var i = Math.round(pagesEl.scrollTop / Math.max(1, pagesEl.clientHeight));
      if (i !== cur && i >= 0 && i < secs.length) { cur = i; updateNext(); }
    }, { passive: true });

    /* الظرف */
    var envBox = envEl.querySelector('#gpeEnv');
    var input = envEl.querySelector('input');
    var err = envEl.querySelector('.gpe-err');
    var hintBox = envEl.querySelector('.gpe-hint');
    var tries = 0;

    function attempt() {
      if (norm(input.value) === norm(data.secret)) { unlock(); return; }
      tries++;
      input.value = '';
      envBox.classList.remove('gp-shake');
      void envBox.offsetWidth;
      envBox.classList.add('gp-shake');
      err.textContent = tries === 1 ? 'مش دي الكلمة، جرّبي تاني' : 'لسه مش صح.. خدي نفس وهاتيها';
      if (tries >= 2 && data.hint) hintBox.textContent = 'تلميح: ' + data.hint;
      if (tries >= 4) hintBox.textContent = (data.hint ? 'تلميح: ' + data.hint + ' · ' : '') + 'لو نسيتيها اطلبيها من ' + (from || 'صاحب الهدية');
    }
    envEl.querySelector('.gpe-btn').addEventListener('click', attempt);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') attempt(); });

    /* العدّاد */
    var tick = null;
    function startCounter() {
      var start = new Date((data.start || '') + (String(data.start || '').length <= 10 ? 'T00:00:00' : ''));
      if (isNaN(start.getTime())) return;
      var d = pagesEl.querySelector('#gp-d'), hh = pagesEl.querySelector('#gp-h'),
        mm = pagesEl.querySelector('#gp-m'), ss = pagesEl.querySelector('#gp-s');
      if (!d) return;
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

    /* الكتابة الحرفية */
    function typeIntro() {
      var el = pagesEl.querySelector('#gpTyped');
      if (!el) return;
      var full = el.getAttribute('data-full') || '';
      el.textContent = '';
      var i = 0;
      var iv = setInterval(function () {
        i += 2;
        el.textContent = full.slice(0, i);
        if (i >= full.length) { clearInterval(iv); el.classList.remove('gp-caret'); }
      }, 42);
    }

    /* الموسيقى */
    var progIv = null;
    function track() {
      var m = data.music || {};
      if (m.type === 'file' && m.src) return { kind: null, src: m.src };
      return { kind: m.type === 'file' ? 'musicbox' : (m.id || 'musicbox'), src: null };
    }
    function startMusic() {
      var t = track();
      Music.start(t.kind, t.src);
      bar.classList.add('on');
      setPlayIcon(true);
      if (progIv) clearInterval(progIv);
      progIv = setInterval(function () {
        var el = pagesEl.querySelector('#gp-d');
        var p = pagesEl.querySelector('#gpProg'), t1 = pagesEl.querySelector('#gpT1'), t2 = pagesEl.querySelector('#gpT2');
        if (!p) return;
        var len = Music.length() || 18, cur2 = Music.elapsed() || 0;
        p.style.width = Math.min(100, (cur2 / len) * 100) + '%';
        t1.textContent = '0:' + String(Math.floor(cur2)).padStart(2, '0');
        t2.textContent = '0:' + String(Math.floor(len)).padStart(2, '0');
      }, 500);
    }
    function setPlayIcon(playing) {
      var b = bar.querySelector('#gpPlay');
      if (b) b.textContent = playing ? '⏸' : '▶';
    }
    bar.querySelector('#gpPlay').addEventListener('click', function () {
      if (Music.playing) { Music.stop(); setPlayIcon(false); }
      else { var t = track(); Music.start(t.kind, t.src); setPlayIcon(true); }
    });
    var KINDS = ['musicbox', 'piano', 'oud'];
    bar.querySelector('#gpNextBtn').addEventListener('click', function () {
      var m = data.music || {};
      if (m.type === 'file') { startMusic(); return; }
      var i = KINDS.indexOf(Music.kind);
      data.music = { type: 'builtin', id: KINDS[(i + 1) % KINDS.length] };
      startMusic();
    });
    bar.querySelector('#gpPrev').addEventListener('click', function () {
      var m = data.music || {};
      if (m.type === 'file') { startMusic(); return; }
      var i = KINDS.indexOf(Music.kind);
      data.music = { type: 'builtin', id: KINDS[(i + 2) % KINDS.length] };
      startMusic();
    });

    function unlock() {
      envBox.classList.add('open');
      setTimeout(function () {
        showScreen(pagesEl);
        pagesEl.scrollTop = 0;
        cur = 0;
        updateNext();
        typeIntro();
        startCounter();
        startMusic();
      }, 620);
    }

    function stopAll() {
      Music.stop();
      if (tick) clearInterval(tick);
      if (progIv) clearInterval(progIv);
    }

    /* البداية */
    if (opts.unlocked) {
      envEl.classList.remove('on');
      showScreen(pagesEl);
      typeIntro(); startCounter(); startMusic(); updateNext();
      return { stop: stopAll };
    }
    showScreen(envEl);
    setTimeout(function () { if (!opts.embed) input.focus(); }, 400);
    return { stop: stopAll };
  }

  window.GiftPage = { render: render, css: CSS, normalize: norm };
})();
