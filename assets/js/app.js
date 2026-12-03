/* ==========================================================================
   生日礼物页面 · 交互逻辑
   一般情况下不需要改这个文件；要改内容请编辑 assets/js/config.js
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.GIFT_CONFIG || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var afterEnter = [];

  /* ---------------- 小工具 ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function safe(fn) {
    try { fn(); } catch (e) {
      if (window.console && console.warn) console.warn('[gift]', e);
    }
  }
  function onEnter(fn) { afterEnter.push(fn); }

  /* ---------------- 日期 ---------------- */
  function parseDate(value) {
    if (!value) return null;
    var nums = String(value).trim().split(/[-/.年月日]/).filter(Boolean).map(Number);
    if (nums.length >= 3 && nums.slice(0, 3).every(function (n) { return !isNaN(n); })) {
      return new Date(nums[0], nums[1] - 1, nums[2]);
    }
    if (nums.length === 2 && nums.every(function (n) { return !isNaN(n); })) {
      return new Date(new Date().getFullYear(), nums[0] - 1, nums[1]);
    }
    return null;
  }
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function diffDays(from, to) { return Math.round((startOfDay(to) - startOfDay(from)) / 86400000); }
  function fmtCN(d) { return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()); }

  var since = parseDate(CFG.since) || new Date(2021, 1, 8);
  var NAME = CFG.name || '你';

  /* ---------------- 文案填充 ---------------- */
  function initText() {
    document.title = (CFG.pageTitle || '生日快乐') + ' · ' + NAME;
    $('#coverName').textContent = NAME;
    $('#endName').textContent = NAME;
    $('#coverSub').textContent = CFG.coverSub || '一份只属于你的生日礼物';
    $('#enterLabel').textContent = CFG.enterText || '轻触开启';
    $('#coverHint').textContent = CFG.coverHint || '戴上耳机，找一个安静的地方';
    $('#sinceText').textContent = fmtCN(since);
    $('#counterMeta').textContent = '从 ' + fmtCN(since) + ' 到现在';
    $('#endSign').textContent = CFG.signature || '';
    $('#endFoot').textContent = CFG.footer || '';

    var wishBox = $('#endWish');
    (CFG.wishes || []).forEach(function (text) { wishBox.appendChild(el('p', null, text)); });
  }

  /* ---------------- 天数 ---------------- */
  function totalDays() {
    return Math.max(1, diffDays(since, new Date()) + 1);
  }
  function updateDays() {
    var box = $('#daysNum');
    if (box) box.textContent = String(totalDays());
  }
  function initCounter() {
    updateDays();
    if (reduce) return;
    onEnter(function () {
      var target = totalDays();
      var box = $('#daysNum');
      if (!box) return;
      setTimeout(function () {
        var t0 = 0;
        function frame(t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / 1300);
          var eased = 1 - Math.pow(1 - p, 3);
          box.textContent = String(Math.round(target * eased));
          if (p < 1) {
            window.requestAnimationFrame(frame);
          } else {
            box.textContent = String(target);
          }
        }
        window.requestAnimationFrame(frame);
      }, 480);
    });
  }

  /* ---------------- 此刻 / 小句子 ---------------- */
  function initLive() {
    var clock = $('#liveClock');
    function tick() {
      var now = new Date();
      if (clock) clock.textContent = pad2(now.getHours()) + ':' + pad2(now.getMinutes()) + ':' + pad2(now.getSeconds());
    }
    tick();
    window.setInterval(tick, 1000);
    window.setInterval(updateDays, 60000);

    var lines = (CFG.lines && CFG.lines.length) ? CFG.lines : ['今天也很喜欢你。'];
    var lineEl = $('#liveLine');
    if (!lineEl) return;
    var idx = 0;
    lineEl.textContent = lines[0];
    if (!reduce && lines.length > 1) {
      window.setInterval(function () {
        lineEl.style.opacity = '0';
        window.setTimeout(function () {
          idx = (idx + 1) % lines.length;
          lineEl.textContent = lines[idx];
          lineEl.style.opacity = '1';
        }, 450);
      }, 9000);
    }
  }

  /* ---------------- 时间轴 ---------------- */
  function initTimeline() {
    var list = $('#timeline');
    var items = CFG.timeline || [];
    if (!list) return;
    if (!items.length) {
      var sec = $('#timelineSection');
      if (sec) sec.hidden = true;
      return;
    }
    items.forEach(function (item, i) {
      var li = el('li', 't-item reveal');
      li.style.transitionDelay = (i * 70) + 'ms';
      li.appendChild(el('span', 't-date', item.date || ''));
      li.appendChild(el('h3', 't-title', item.title || ''));
      li.appendChild(el('p', 't-text', item.text || ''));
      list.appendChild(li);
    });
  }

  /* ---------------- 照片墙 + 灯箱 ---------------- */
  var PALETTES = [
    ['#3b2430', '#6d3a4c'],
    ['#2b2438', '#584a7a'],
    ['#332a1f', '#7a5a37'],
    ['#1f2e2c', '#3f6b62'],
    ['#3a2436', '#8a4a63'],
    ['#252b3a', '#4b5f8a']
  ];

  /* ---------------- 美好瞬间：横向轮播 ---------------- */
  var momentControls = { pause: function () {}, resume: function () {} };

  function initMoments() {
    var box = $('#carousel');
    var photos = CFG.photos || [];
    if (!box) return;
    if (!photos.length) {
      var sec = $('#momentSection');
      if (sec) sec.hidden = true;
      return;
    }

    var cfg = CFG.moments || {};
    var titleEl = $('#momentTitle');
    var linesBox = $('#momentLines');
    if (titleEl && cfg.title) titleEl.textContent = cfg.title;
    if (linesBox) {
      linesBox.innerHTML = '';
      (Array.isArray(cfg.lines) ? cfg.lines : []).forEach(function (line) {
        linesBox.appendChild(el('p', null, line));
      });
    }

    var stage = $('#carouselStage');
    var dotsBox = $('#carouselDots');
    var slides = [];
    var dots = [];
    var current = 0;
    var timer = 0;
    var dragging = false;
    var startX = 0;
    var startY = 0;
    var suppressClick = false;
    var interval = Math.max(1800, Number(cfg.interval) || 4200);

    photos.forEach(function (photo, i) {
      var btn = el('button', 'moment');
      btn.type = 'button';
      btn.setAttribute('aria-label', '第 ' + (i + 1) + ' 张照片');

      if (photo.src) {
        var img = el('img');
        img.src = photo.src;
        img.alt = photo.caption || ('照片 ' + (i + 1));
        img.loading = 'lazy';
        img.decoding = 'async';
        btn.appendChild(img);
      } else {
        var pal = PALETTES[i % PALETTES.length];
        var holder = el('div', 'moment__ph');
        holder.style.background = 'linear-gradient(150deg,' + pal[0] + ',' + pal[1] + ')';
        holder.appendChild(el('span', 'moment__num', pad2(i + 1)));
        holder.appendChild(el('span', 'moment__tip', '照片待替换'));
        btn.appendChild(holder);
      }

      btn.addEventListener('click', function () { onSlideClick(i); });
      stage.appendChild(btn);
      slides.push(btn);
    });

    if (dotsBox && photos.length > 1) {
      photos.forEach(function (photo, i) {
        var dot = el('button', 'carousel__dot');
        dot.type = 'button';
        dot.setAttribute('aria-label', '第 ' + (i + 1) + ' 张');
        dot.addEventListener('click', function () { go(i); });
        dotsBox.appendChild(dot);
        dots.push(dot);
      });
    }

    function diffOf(i) {
      var total = slides.length;
      var diff = i - current;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
      return diff;
    }

    function update() {
      slides.forEach(function (slide, i) {
        var diff = diffOf(i);
        var abs = Math.abs(diff);
        slide.style.transform = 'translateX(-50%) translateX(' + (diff * 88) + '%) scale(' + (diff === 0 ? 1 : 0.9) + ')';
        slide.style.opacity = diff === 0 ? '1' : (abs === 1 ? '0.55' : '0');
        slide.style.filter = diff === 0 ? 'none' : 'blur(5px) brightness(.6)';
        slide.style.zIndex = String(10 - abs);
        slide.style.pointerEvents = abs <= 1 ? 'auto' : 'none';
        slide.classList.toggle('is-current', diff === 0);
        slide.setAttribute('aria-hidden', diff === 0 ? 'false' : 'true');
      });
      dots.forEach(function (dot, i) { dot.classList.toggle('is-active', i === current); });
    }

    function stopTimer() {
      if (timer) { window.clearInterval(timer); timer = 0; }
    }

    function startTimer() {
      stopTimer();
      if (reduce || slides.length < 2) return;
      timer = window.setInterval(function () {
        current = (current + 1) % slides.length;
        update();
      }, interval);
    }

    function go(index) {
      current = (index + slides.length) % slides.length;
      update();
      startTimer();
    }

    function onSlideClick(i) {
      if (suppressClick) { suppressClick = false; return; }
      if (i === current) openLightbox(photos[i], i);
      else go(i);
    }

    // 手机左右滑动切换
    stage.addEventListener('pointerdown', function (e) {
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
    });
    stage.addEventListener('pointerup', function (e) {
      if (!dragging) return;
      dragging = false;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
        suppressClick = true;
        window.setTimeout(function () { suppressClick = false; }, 360);
        go(current + (dx < 0 ? 1 : -1));
      }
    });
    stage.addEventListener('pointercancel', function () { dragging = false; });

    // 悬停、切后台、灯箱打开时暂停自动切换
    box.addEventListener('mouseenter', stopTimer);
    box.addEventListener('mouseleave', startTimer);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopTimer();
      else startTimer();
    });
    momentControls.pause = stopTimer;
    momentControls.resume = startTimer;

    update();
    startTimer();
  }

  var lightboxReady = false;
  function initLightbox() {
    if (lightboxReady) return;
    lightboxReady = true;
    var lb = $('#lightbox');
    if (!lb) return;
    var close = $('#lbClose');
    function closeBox() { closeLightbox(lb); }
    if (close) close.addEventListener('click', closeBox);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeBox(); });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !lb.hidden) closeBox();
    });
  }
  function openLightbox(photo, i) {
    initLightbox();
    var lb = $('#lightbox');
    var img = $('#lbImg');
    var ph = $('#lbPh');
    var cap = $('#lbCap');
    if (!lb || !img || !ph || !cap) return;
    if (photo.src) {
      img.src = photo.src;
      img.alt = photo.caption || '';
      img.hidden = false;
      ph.hidden = true;
    } else {
      var pal = PALETTES[i % PALETTES.length];
      ph.hidden = false;
      img.hidden = true;
      ph.style.background = 'linear-gradient(150deg,' + pal[0] + ',' + pal[1] + ')';
      ph.textContent = '照片 ' + pad2(i + 1) + ' · 待替换';
    }
    cap.textContent = photo.caption || '';
    lb.hidden = false;
    document.body.classList.add('is-locked');
    momentControls.pause();
    window.requestAnimationFrame(function () { lb.classList.add('is-open'); });
  }
  function closeLightbox(lb) {
    lb.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    momentControls.resume();
    window.setTimeout(function () { lb.hidden = true; }, 360);
  }

  /* ---------------- 情书打字机 ---------------- */
  function initLetter() {
    var root = $('#letter');
    var texts = (CFG.letter || []).slice();
    if (!root) return;
    if (!texts.length) {
      var sec = $('#letterSection');
      if (sec) sec.hidden = true;
      return;
    }

    var nodes = texts.map(function (text) {
      var p = el('p', 'letter__p', text);
      root.appendChild(p);
      return { p: p, text: text };
    });

    // 先量出完整文本的高度，写进 min-height，打字时页面就不会往下跳
    nodes.forEach(function (node) {
      node.h = node.p.offsetHeight;
      node.p.style.minHeight = node.h + 'px';
      node.p.textContent = '';
    });

    var started = false;

    function finish() {
      if (CFG.letterSign) {
        var sign = el('p', 'letter__sign', CFG.letterSign);
        sign.classList.add('reveal');
        root.appendChild(sign);
        window.requestAnimationFrame(function () { sign.classList.add('is-in'); });
      }
    }

    function start() {
      if (started) return;
      started = true;
      if (reduce) {
        nodes.forEach(function (node) { node.p.textContent = node.text; });
        finish();
        return;
      }
      var i = 0;
      function typeNext() {
        if (i >= nodes.length) { finish(); return; }
        var node = nodes[i];
        var chars = Array.from(node.text);
        var caret = el('span', 'letter__caret');
        node.p.appendChild(caret);
        var k = 0;
        function step() {
          if (k >= chars.length) {
            node.p.textContent = node.text;
            i += 1;
            window.setTimeout(typeNext, 340);
            return;
          }
          var ch = chars[k];
          caret.insertAdjacentText('beforebegin', ch);
          k += 1;
          var wait = /[，。！？、…—]/.test(ch) ? 150 : 34;
          window.setTimeout(step, wait);
        }
        step();
      }
      typeNext();
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { start(); io.disconnect(); }
        });
      }, { threshold: 0.18 });
      io.observe(root);
    } else {
      start();
    }
  }

  /* ---------------- 滚动出现 ---------------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduce) {
      els.forEach(function (node) { node.classList.add('is-in'); });
      return;
    }
    onEnter(function () {
      window.setTimeout(function () {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
        els.forEach(function (node) { io.observe(node); });
      }, 140);
    });
  }

  /* ---------------- 音乐 ---------------- */
  function buildMelody() {
    var F = {
      C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
      C5: 523.25, D5: 587.33
    };
    var beat = 0.72;
    var chordLen = beat * 3;
    // C - G/B - Am - F - C - G - F - G   （简易圆舞曲和声进行）
    var prog = [
      ['C3', ['E4', 'G4'], 'C5'],
      ['G3', ['D4', 'G4'], 'B4'],
      ['A3', ['C4', 'E4'], 'A4'],
      ['F3', ['A3', 'C4'], 'F4'],
      ['C3', ['E4', 'G4'], 'C5'],
      ['G3', ['B3', 'D4'], 'G4'],
      ['F3', ['A3', 'C4'], 'A4'],
      ['G3', ['B3', 'D4'], 'D5']
    ];
    var notes = [];
    prog.forEach(function (chord, ci) {
      var t0 = ci * chordLen;
      notes.push({ freq: F[chord[0]], t: t0, dur: beat * 2.2, type: 'sine', gain: 0.8 });
      [beat, beat * 2].forEach(function (offset) {
        chord[1].forEach(function (name, k) {
          notes.push({ freq: F[name], t: t0 + offset + k * 0.012, dur: beat * 1.15, type: 'triangle', gain: 0.34 });
        });
      });
      notes.push({ freq: F[chord[2]], t: t0 + beat * 2.35, dur: beat * 1.5, type: 'sine', gain: 0.22 });
    });
    return { notes: notes, loop: prog.length * chordLen };
  }

  function createMusicBox() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    var ctx = new AC();
    var master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);
    var plan = buildMelody();
    var started = false;

    function schedule(from) {
      plan.notes.forEach(function (n) {
        var t = from + n.t;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = n.type;
        osc.frequency.setValueAtTime(n.freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(n.gain, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + n.dur);
        osc.connect(gain);
        gain.connect(master);
        osc.start(t);
        osc.stop(t + n.dur + 0.06);
      });
      window.setTimeout(function () { schedule(from + plan.loop); }, (plan.loop - 0.25) * 1000);
    }

    return {
      play: function () {
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        if (!started) {
          started = true;
          schedule(ctx.currentTime + 0.15);
        }
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0.16, ctx.currentTime, 0.5);
      },
      mute: function () {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
      }
    };
  }

  function createMusic() {
    var btn = $('#musicBtn');
    var playing = false;
    var audio = null;
    var box = null;
    var useFile = !!(CFG.music && String(CFG.music).trim());

    if (useFile) {
      audio = new Audio(CFG.music);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.55;
      audio.addEventListener('error', function () {
        useFile = false;
        audio = null;
        if (playing) startBox();
      });
    }

    function startBox() {
      if (!box) box = createMusicBox();
      if (box) box.play();
    }
    function syncBtn() {
      if (!btn) return;
      btn.classList.toggle('music--off', !playing);
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    }
    function play() {
      if (playing) return;
      playing = true;
      syncBtn();
      if (!useFile || !audio) { startBox(); return; }
      var promise = audio.play();
      if (promise && promise.catch) {
        promise.catch(function () { useFile = false; startBox(); });
      }
    }
    function pause() {
      if (!playing) return;
      playing = false;
      syncBtn();
      if (audio) audio.pause();
      if (box) box.mute();
    }
    function toggle() { if (playing) pause(); else play(); }
    if (btn) btn.addEventListener('click', toggle);

    return { play: play, pause: pause, toggle: toggle };
  }

  /* ---------------- 粒子 ---------------- */
  var FX = {
    canvas: null,
    ctx: null,
    parts: [],
    sprites: [],
    w: 0,
    h: 0,
    dpr: 1,
    raf: 0,
    last: 0,
    ready: false,
    COLORS: ['#f2a6b8', '#eccb93', '#f8d8df', '#d9698a'],

    makeSprite: function (color) {
      var size = 64;
      var c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      var g = c.getContext('2d');
      if (!g) return c;
      g.translate(size / 2, size / 2);
      g.scale(1.5, 1.5);
      g.beginPath();
      for (var a = 0; a <= Math.PI * 2 + 0.01; a += 0.1) {
        var px = 16 * Math.pow(Math.sin(a), 3);
        var py = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
        if (a === 0) g.moveTo(px, -py);
        else g.lineTo(px, -py);
      }
      g.closePath();
      g.fillStyle = color;
      g.fill();
      return c;
    },

    setup: function () {
      if (reduce) return;
      this.canvas = $('#fx');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      if (!this.ctx) return;
      this.ready = true;
      this.sprites = this.COLORS.map(this.makeSprite);
      var self = this;
      this.resize();
      window.addEventListener('resize', function () { self.resize(); });
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) self.stop();
        else self.start();
      });
    },

    resize: function () {
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    },

    spawn: function (initial) {
      var size = 8 + Math.random() * 14;
      return {
        x: Math.random() * this.w,
        y: initial ? Math.random() * this.h : this.h + size * 2,
        vy: (14 + Math.random() * 26) / 1000,
        vx: (Math.random() - 0.5) / 100,
        s: size,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.0009,
        alpha: 0.16 + Math.random() * 0.46,
        sway: Math.random() * Math.PI * 2,
        swaySpd: 0.0004 + Math.random() * 0.001,
        sprite: this.sprites[Math.floor(Math.random() * this.sprites.length)]
      };
    },

    start: function () {
      if (!this.ready) return;
      if (this.raf) return;
      if (!this.parts.length) {
        for (var i = 0; i < 26; i++) this.parts.push(this.spawn(true));
      }
      var self = this;
      this.last = 0;
      function frame(t) {
        if (!self.ready) return;
        var dt = self.last ? Math.min(48, t - self.last) : 16;
        self.last = t;
        self.update(dt);
        self.draw();
        self.raf = window.requestAnimationFrame(frame);
      }
      this.raf = window.requestAnimationFrame(frame);
    },

    stop: function () {
      if (this.raf) window.cancelAnimationFrame(this.raf);
      this.raf = 0;
    },

    update: function (dt) {
      var i;
      for (i = 0; i < this.parts.length; i++) {
        var p = this.parts[i];
        p.y -= p.vy * dt;
        p.sway += p.swaySpd * dt;
        p.x += Math.sin(p.sway) * 0.3 + p.vx * dt;
        p.rot += p.vr * dt;
        if (p.y < -p.s * 2) {
          this.parts[i] = this.spawn(false);
          this.parts[i].y = this.h + p.s;
        }
      }
    },

    draw: function () {
      var c = this.ctx;
      if (!c) return;
      c.clearRect(0, 0, this.w, this.h);
      for (var i = 0; i < this.parts.length; i++) {
        var p = this.parts[i];
        c.globalAlpha = p.alpha;
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        c.drawImage(p.sprite, -p.s / 2, -p.s / 2, p.s, p.s);
        c.restore();
      }
      c.globalAlpha = 1;
    },

    burst: function (x, y, count) {
      if (!this.ready) return;
      var n = count || 12;
      for (var i = 0; i < n; i++) {
        var p = this.spawn(false);
        p.x = x + (Math.random() - 0.5) * 26;
        p.y = y + (Math.random() - 0.5) * 10;
        p.vy = (60 + Math.random() * 120) / 1000;
        p.vx = (Math.random() - 0.5) / 5;
        p.s = 7 + Math.random() * 9;
        p.alpha = 0.85;
        p.swaySpd = 0.001;
        this.parts.push(p);
      }
      if (this.parts.length > 110) this.parts.splice(0, this.parts.length - 110);
    }
  };

  function initFX() {
    if (reduce) return;
    FX.setup();
    onEnter(function () { FX.start(); });
  }

  /* ---------------- 封面进入 ---------------- */
  function initCover() {
    var cover = $('#cover');
    var btn = $('#enterBtn');
    var main = $('#main');
    var musicBtn = $('#musicBtn');
    if (!cover) return;
    var entered = false;

    function enter() {
      if (entered) return;
      entered = true;
      cover.classList.add('cover--gone');
      document.body.classList.remove('is-locked');
      if (main) {
        main.setAttribute('aria-hidden', 'false');
        main.removeAttribute('inert');
      }
      if (musicBtn) musicBtn.hidden = false;
      if (window.__giftMusic) window.__giftMusic.play();
      window.setTimeout(function () { cover.hidden = true; }, 900);
      window.setTimeout(function () {
        afterEnter.forEach(function (fn) { safe(fn); });
      }, 260);
    }

    if (btn) btn.addEventListener('click', enter);
  }

  /* ---------------- 密码锁 ---------------- */
  function initGate() {
    var gate = $('#gate');
    if (!gate) return;
    var answer = String((CFG.gate && CFG.gate.answer) || '').replace(/\D/g, '');
    if (!CFG.gate || !CFG.gate.enabled || !answer) { gate.hidden = true; return; }
    gate.hidden = false;

    var hint = $('#gateHint');
    var input = $('#gateInput');
    var err = $('#gateErr');
    if (hint) hint.textContent = CFG.gate.hint || '';

    function check() {
      if (!input) return;
      var value = (input.value || '').replace(/\D/g, '');
      if (value && value === answer) {
        gate.hidden = true; // 封面还在，body 保持锁定，等点「轻触开启」
      } else {
        if (err) err.textContent = '好像不对，再想想？';
        input.value = '';
        input.focus();
      }
    }
    var btn = $('#gateBtn');
    if (btn) btn.addEventListener('click', check);
    if (input) {
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
      window.setTimeout(function () { input.focus(); }, 300);
    }
  }

  /* ---------------- 小游戏：记忆配对 ---------------- */
  function initGame() {
    var box = $('#game');
    if (!box) return;
    var cfg = CFG.game || {};
    if (cfg.enabled === false) {
      var section = $('#gameSection');
      if (section) section.hidden = true;
      return;
    }

    var DEFAULT_SYMBOLS = ['🌹', '🍓', '🌙', '⭐', '🎀', '🍬'];
    var symbols = (Array.isArray(cfg.symbols) && cfg.symbols.length ? cfg.symbols : DEFAULT_SYMBOLS)
      .slice(0, 8);
    if (symbols.length < 2) symbols = DEFAULT_SYMBOLS;
    var pairs = symbols.length;
    var encouragements = (Array.isArray(cfg.encouragements) && cfg.encouragements.length)
      ? cfg.encouragements : ['这一张，翻得真好看。'];
    var matchedLines = (Array.isArray(cfg.matched) && cfg.matched.length)
      ? cfg.matched : ['这一对，被我们找到了。'];

    var board = $('#gameBoard');
    var statEl = $('#gameStat');
    var flipsEl = $('#gameFlips');
    var cheerEl = $('#gameCheer');
    var rewardEl = $('#gameReward');
    var rewardText = $('#gameRewardText');
    var rewardTitle = $('#gameRewardTitle');
    var replayBtn = $('#gameReplay');
    var titleEl = $('#gameTitle');
    var subEl = $('#gameSub');

    if (titleEl && cfg.title) titleEl.textContent = cfg.title;
    if (subEl && cfg.subtitle) subEl.textContent = cfg.subtitle;
    if (rewardTitle && cfg.rewardTitle) rewardTitle.textContent = cfg.rewardTitle;
    if (replayBtn && cfg.replayText) replayBtn.textContent = cfg.replayText;

    var deck = [];
    var cards = [];
    var firstCard = null;
    var lock = false;
    var matched = 0;
    var flips = 0;
    var cheerIdx = 0;
    var matchIdx = 0;

    function buildDeck() {
      deck = [];
      symbols.forEach(function (symbol) { deck.push(symbol, symbol); });
      for (var i = deck.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = deck[i];
        deck[i] = deck[j];
        deck[j] = tmp;
      }
    }

    function updateStats() {
      if (statEl) statEl.textContent = '已配对 ' + matched + ' / ' + pairs;
      if (flipsEl) flipsEl.textContent = '翻开 ' + flips + ' 次';
    }

    function cheer(text) {
      if (!cheerEl || !text) return;
      cheerEl.classList.remove('is-pop');
      void cheerEl.offsetWidth; // 强制重排，让动画每次都能重播
      cheerEl.textContent = text;
      cheerEl.classList.add('is-pop');
    }

    function render() {
      if (!board) return;
      board.innerHTML = '';
      cards = deck.map(function (symbol, index) {
        var btn = el('button', 'g-card');
        btn.type = 'button';
        btn.setAttribute('aria-label', '第 ' + (index + 1) + ' 张卡片');
        var inner = el('span', 'g-card__inner');
        inner.appendChild(el('span', 'g-card__face g-card__face--back', '❤'));
        inner.appendChild(el('span', 'g-card__face g-card__face--front', symbol));
        btn.appendChild(inner);
        var card = { symbol: symbol, index: index, matched: false, flipped: false, el: btn };
        btn.addEventListener('click', function () { pick(card); });
        board.appendChild(btn);
        return card;
      });
    }

    function pick(card) {
      if (lock || !card || card.matched || card.flipped) return;
      card.flipped = true;
      card.el.classList.add('is-flipped');
      card.el.setAttribute('aria-label', '第 ' + (card.index + 1) + ' 张卡片，' + card.symbol);
      flips += 1;
      updateStats();
      cheer(encouragements[cheerIdx % encouragements.length]); // 每行动一次都有鼓励
      cheerIdx += 1;

      if (!firstCard) { firstCard = card; return; }

      var a = firstCard;
      var b = card;
      firstCard = null;
      lock = true;

      if (a.symbol === b.symbol) {
        window.setTimeout(function () {
          a.matched = b.matched = true;
          a.el.classList.add('is-matched');
          b.el.classList.add('is-matched');
          a.el.disabled = true;
          b.el.disabled = true;
          matched += 1;
          updateStats();
          cheer(matchedLines[matchIdx % matchedLines.length]);
          matchIdx += 1;
          lock = false;
          if (matched === pairs) win();
        }, reduce ? 0 : 420);
      } else {
        window.setTimeout(function () {
          [a, b].forEach(function (item) {
            item.flipped = false;
            item.el.classList.remove('is-flipped');
            item.el.setAttribute('aria-label', '第 ' + (item.index + 1) + ' 张卡片');
          });
          lock = false;
        }, reduce ? 200 : 950);
      }
    }

    function win() {
      window.setTimeout(function () {
        var rect = box.getBoundingClientRect();
        FX.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
        box.classList.add('is-won');
        if (rewardText) {
          rewardText.innerHTML = '';
          (Array.isArray(cfg.reward) ? cfg.reward : []).forEach(function (paragraph) {
            rewardText.appendChild(el('p', null, paragraph));
          });
        }
        if (rewardEl) rewardEl.hidden = false;
      }, reduce ? 0 : 620);
    }

    function restart() {
      matched = 0;
      flips = 0;
      firstCard = null;
      lock = false;
      cheerIdx = 0;
      matchIdx = 0;
      box.classList.remove('is-won');
      if (rewardEl) rewardEl.hidden = true;
      buildDeck();
      render();
      updateStats();
      cheer(cfg.startHint || '翻开第一张试试？');
      var top = box.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
    }

    if (replayBtn) replayBtn.addEventListener('click', restart);
    buildDeck();
    render();
    updateStats();
    cheer(cfg.startHint || '翻开第一张试试？');
  }

  /* ---------------- 启动 ---------------- */
  safe(initText);
  safe(function () { window.__giftMusic = createMusic(); });
  safe(initFX);
  safe(initGate);
  safe(initCover);
  safe(initCounter);
  safe(initLive);
  safe(initTimeline);
  safe(initMoments);
  safe(initLetter);
  safe(initGame);
  safe(initReveal);
  safe(function () {
    var btn = $('#heartBtn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var rect = btn.getBoundingClientRect();
      FX.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
      btn.classList.add('is-pop');
      window.setTimeout(function () { btn.classList.remove('is-pop'); }, 240);
    });
  });
})();
