// トップページのスクロール演出（data.js・app.js のあとに読み込む）
// 3D（assets/hero3d.js）は表示のあとで読み込む。動かない端末・「視差効果を減らす」設定では静止画のまま
(function () {
  'use strict';
  var D = document, H = D.documentElement, RM = H.classList.contains('rm');
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var seg = function (t, a, b) { return clamp((t - a) / (b - a), 0, 1); };
  var ease = function (t) { return t * t * (3 - 2 * t); };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var easeIn = function (t) { return t * t * t; };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  var VH = innerHeight;

  // ---------- スクロールに合わせて動くもの ----------
  var scenes = [];
  function scene(el, fn, sticky) { if (el) scenes.push({ el: el, fn: fn, sticky: !!sticky }); }
  var ticking = false;
  function tick() {
    ticking = false;
    for (var i = 0; i < scenes.length; i++) {
      var s = scenes[i], r = s.el.getBoundingClientRect();
      if (r.bottom < -VH * 0.6 || r.top > VH * 1.6) continue;
      var p = s.sticky ? (r.height - VH > 0 ? clamp(-r.top / (r.height - VH), 0, 1) : 0)
                       : clamp((VH - r.top) / (VH + r.height), 0, 1);
      s.fn(p, r);
    }
    header();
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }

  // ---------- ヘッダー（色・飛行ルートの進み具合） ----------
  var hdr = $('#site-header'), heroEl = $('.hero3d'), toggle = $('.nav-toggle');
  function header() {
    var y = scrollY, end = heroEl ? heroEl.offsetTop + heroEl.offsetHeight - VH - 40 : 40;
    var open = toggle && toggle.getAttribute('aria-expanded') === 'true';
    hdr.classList.toggle('solid', y > end || open);
    var max = H.scrollHeight - VH;
    hdr.style.setProperty('--fp', (max > 0 ? clamp(y / max, 0, 1) : 0).toFixed(4));
  }
  if (toggle) toggle.addEventListener('click', function () { setTimeout(header, 0); });

  // ---------- 出てくる動き ----------
  // 自動更新で並ぶカード（最初の表示分だけ。タブを切り替えたあとは、すぐ見える）
  [['#sns-grid', '.sns-item'], ['#feed-grid', '.feed-card'], ['#pick-grid', '.pick'], ['#invite-grid', '.invite'], ['#review-list', '.review']].forEach(function (g) {
    var box = $(g[0]); if (!box) return;
    $$(g[1], box).forEach(function (el, i) { el.classList.add('rv'); el.style.setProperty('--d', (i % 4) * 90 + 'ms'); });
  });
  $$('.yt-cats li').forEach(function (el, i) { el.style.setProperty('--d', i * 90 + 'ms'); });
  $$('.timeline li').forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 80 + 'ms'; });
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }) : null;
  $$('[data-reveal], .rv, .timeline li, .landing').forEach(function (el) { if (io && !RM) io.observe(el); else el.classList.add('in'); });

  if (RM) { // 動きを減らす設定：最終の状態だけ出す
    $$('.pass-stamp').forEach(function (el) { el.classList.add('on'); });
    addEventListener('scroll', function () { requestAnimationFrame(header); }, { passive: true });
    header();
    return;
  }

  // ---------- 1. トップの3D ----------
  var stage = $('.hero-stage'), canvas = $('#hero-canvas'), tagBox = $('#hero-tags');
  var heroP = 0, H3 = null, raf3 = 0, pS = 0, last = 0, T0 = performance.now(), heroVisible = true;
  var CUT = 0.5;
  function dipOf(p) { return ease(1 - clamp(Math.abs(p - CUT) / 0.055, 0, 1)); }
  scene(heroEl, function (p) {
    heroP = p;
    var st = stage.style;
    st.setProperty('--co', (1 - seg(p, 0.03, 0.15)).toFixed(3));
    st.setProperty('--cy', (-seg(p, 0, 0.2) * 70).toFixed(1) + 'px');
    st.setProperty('--sc', (1 - seg(p, 0, 0.04)).toFixed(3));
    st.setProperty('--ca', (seg(p, 0.17, 0.25) * (1 - seg(p, 0.37, 0.44))).toFixed(3));
    st.setProperty('--cb', (seg(p, 0.62, 0.7) * (1 - seg(p, 0.9, 0.97))).toFixed(3));
    if (!H3) { st.setProperty('--dip', dipOf(p).toFixed(3)); st.setProperty('--pb', p >= CUT ? 1 : 0); }
    else if (!raf3) start3D();
  }, true);

  var tagEls = {};
  function placeTags(tags, fade) {
    var w = stage.clientWidth, h = stage.clientHeight, seen = {};
    tags.forEach(function (t) {
      var el = tagEls[t.s];
      if (!el) { el = D.createElement('div'); el.className = 'tag'; el.innerHTML = '<i></i><b></b>'; el.lastChild.textContent = t.s; tagBox.appendChild(el); tagEls[t.s] = el; }
      var x = t.x * w, y = t.y * h, shift = Math.max(0, 76 - x) - Math.max(0, x - (w - 76));
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      el.lastChild.style.transform = 'translateX(calc(-50% + ' + shift.toFixed(0) + 'px))';
      el.style.opacity = (t.a * fade).toFixed(3);
      seen[t.s] = 1;
    });
    for (var k in tagEls) if (!seen[k]) tagEls[k].style.opacity = 0;
  }
  var lastSize = '';
  function size3D() {
    if (!H3) return;
    var w = stage.clientWidth, h = stage.clientHeight, key = w + 'x' + h;
    if (key !== lastSize) { lastSize = key; H3.resize(w, h); }
  }
  var frames = 0, acc = 0, step = 0;
  function loop(now) {
    raf3 = 0;
    if (!H3 || !heroVisible || D.hidden) return;
    raf3 = requestAnimationFrame(loop);
    var dt = Math.min(0.1, last ? (now - last) / 1000 : 0.016); last = now;
    pS += (heroP - pS) * (1 - Math.exp(-dt * 7));
    if (Math.abs(heroP - pS) < 1e-4) pS = heroP;
    var tags = H3.frame(pS, (now - T0) / 1000, CUT, 1);
    stage.style.setProperty('--dip', dipOf(pS).toFixed(3));
    placeTags(tags, seg(pS, 0.07, 0.12));
    // 重い端末では画質を下げ、それでも重ければ静止画に戻す
    frames++;
    if (frames > 20) { acc += dt; }
    if (frames === 80) {
      var avg = acc / 60; frames = 0; acc = 0;
      if (avg > 0.045 && step === 0) { step = 1; H3.setQuality({ dpr: 1, bloom: false }); }
      else if (avg > 0.06 && step === 1) { step = 2; canvas.classList.remove('on'); H3 = null; tagBox.innerHTML = ''; tagEls = {}; req(); }
      else frames = 81; // 問題なし → 以後は測らない
    }
  }
  function start3D() { if (H3 && heroVisible && !raf3) { last = 0; raf3 = requestAnimationFrame(loop); } }
  function webgl2() { try { return !!D.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
  function load3D() {
    var c = navigator.connection;
    if (!canvas || !webgl2() || (c && c.saveData)) return;
    var mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
    var s = D.createElement('script'); s.src = 'assets/hero3d.js'; s.async = true;
    s.onload = function () {
      if (!window.KetoHero3D) return;
      window.KetoHero3D.create(canvas, { dataUrl: 'assets/haneda.json', dpr: Math.min(window.devicePixelRatio || 1, 1.5), bloom: true, mobile: mobile }).then(function (h3) {
        H3 = h3; size3D(); pS = heroP; H3.frame(pS, 0, CUT, 1);
        requestAnimationFrame(function () { canvas.classList.add('on'); stage.style.setProperty('--pb', 0); start3D(); });
      }).catch(function (e) { if (window.console) console.warn('3D', e); H3 = null; });
    };
    D.head.appendChild(s);
  }
  if (heroEl && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; start3D(); }).observe(heroEl);
  D.addEventListener('visibilitychange', start3D);
  addEventListener('load', function () {
    var go = function () { load3D(); };
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 400);
  });

  // ---------- 2. 搭乗券 ----------
  var pass = $('.home .pass'), stamp = $('.pass-stamp'), counted = false;
  // 数字（HTMLに書いてある値）を0から数え上げる。値を直すときは index.html の数字だけ直せばよい
  var nums = $$('.pass-num, .pass-breakdown b').map(function (el) {
    var tn = Array.prototype.find.call(el.childNodes, function (n) { return n.nodeType === 3 && /\d/.test(n.nodeValue); });
    if (!tn) return null;
    var orig = tn.nodeValue, m = orig.match(/[\d,]+/);
    return { tn: tn, orig: orig, target: +m[0].replace(/,/g, ''), pre: orig.slice(0, m.index), post: orig.slice(m.index + m[0].length) };
  }).filter(Boolean);
  var rec = $('#record');
  if (rec && rec.getBoundingClientRect().top > VH * 0.6) nums.forEach(function (n) { n.tn.nodeValue = n.pre + '0' + n.post; });
  function countUp(n, dur) {
    var t0 = performance.now();
    (function stepFn(now) {
      var t = Math.min(1, (now - t0) / dur);
      n.tn.nodeValue = t < 1 ? n.pre + Math.round(n.target * easeOut(t)).toLocaleString('en-US') + n.post : n.orig;
      if (t < 1) requestAnimationFrame(stepFn);
    })(t0);
  }
  scene(rec, function (p) {
    if (!pass) return;
    var q = easeOut(seg(p, 0.04, 0.42));
    pass.style.setProperty('--rx', mix(24, 0, q).toFixed(2) + 'deg');
    pass.style.setProperty('--rz', mix(-2.5, 0, q).toFixed(2) + 'deg');
    pass.style.setProperty('--ty', mix(70, 0, q).toFixed(1) + 'px');
    pass.style.setProperty('--po', seg(p, 0.02, 0.2).toFixed(3));
    if (!counted && p > 0.3) { counted = true; nums.forEach(function (el, i) { countUp(el, 1500 + i * 60); }); }
    if (stamp && p > 0.4) stamp.classList.add('on');
  });

  // ---------- 3. 飛行機が横切る ----------
  var fly = $('.flyby');
  if (fly) {
    var fst = $('.flyby-stage', fly), big = $('.fly-plane-big', fly), far = $('.fly-plane-far', fly);
    var tr = [$('.t1', fly), $('.t2', fly), $('.t3', fly)], gr = [$('#trail-g1'), $('#trail-g2'), $('#trail-g3')];
    var back = $('.clouds-back', fly), front = $('.clouds-front', fly), B0 = 400, F0 = 40;
    // 雲：丸をいくつも重ねて、もくもくの形にする（下は平ら）
    var clouds = function (layer, n, seed, w0, w1, y0, y1, spread, o0) {
      var R = rng(seed);
      for (var i = 0; i < n; i++) {
        var c = D.createElement('div'), w = mix(w0, w1, R()), k = 5 + Math.floor(R() * 3);
        c.className = 'cl'; c.style.width = w + 'vmax'; c.style.height = w * 0.5 + 'vmax';
        c.style.left = (i / n * spread * 100 + R() * 18 - 12) + '%'; c.style.top = mix(y0, y1, R()) + '%'; c.style.opacity = mix(o0, 1, R()).toFixed(2);
        var html = '<i style="left:0;top:58%;width:100%;height:42%"></i>';
        for (var j = 0; j < k; j++) {
          var u = j / (k - 1), d = mix(0.22, 0.5, (1 - Math.abs(u - 0.5) * 2) * 0.7 + R() * 0.3), x = u * (1 - d) * 100, top = 100 - d * 200 * mix(0.82, 1, R()) - 8;
          html += '<i style="left:' + x.toFixed(1) + '%;top:' + top.toFixed(1) + '%;width:' + (d * 100).toFixed(1) + '%;height:' + (d * 200).toFixed(1) + '%"></i>';
        }
        c.innerHTML = html; layer.appendChild(c);
      }
    };
    var streaks = function (layer, n, seed) {
      var R = rng(seed);
      for (var i = 0; i < n; i++) {
        var c = D.createElement('div'), w = mix(26, 60, R());
        c.className = 'streak'; c.style.width = w + 'vmax'; c.style.height = w * mix(0.035, 0.06, R()) + 'vmax';
        c.style.left = (i / n * 230 + R() * 20 - 15) + '%'; c.style.top = mix(16, 46, R()) + '%'; c.style.opacity = mix(0.18, 0.4, R()).toFixed(2);
        layer.appendChild(c);
      }
    };
    clouds(back, 14, 11, 14, 32, 56, 92, 2.3, 0.55); streaks(back, 7, 5);
    clouds(front, 7, 29, 30, 54, 76, 104, 2.6, 0.8);
    var layoutFly = function () { var m = Math.min(fst.clientWidth, fst.clientHeight); B0 = m * 0.5; F0 = m * 0.075; big.style.width = B0 + 'px'; big.style.height = B0 * 1.1 + 'px'; far.style.width = F0 + 'px'; far.style.height = F0 * 1.1 + 'px'; };
    layoutFly();
    // 機体の中心からの位置（viewBox 200×220 の単位）→ 画面の位置
    var at = function (cx, cy, ang, k, lx, ly) { var sa = Math.sin(ang), ca = Math.cos(ang); return [cx + k * (-lx * sa - ly * ca), cy + k * (lx * ca - ly * sa)]; };
    var trail = function (el, g, pts, wdt) {
      if (pts.length < 2) { el.setAttribute('d', ''); return; }
      el.setAttribute('d', 'M' + pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' L'));
      el.setAttribute('stroke-width', wdt.toFixed(1));
      var a = pts[0], b = pts[pts.length - 1];
      g.setAttribute('x1', a[0]); g.setAttribute('y1', a[1]); g.setAttribute('x2', b[0]); g.setAttribute('y2', b[1]);
    };
    scene(fly, function (p) {
      var w = fst.clientWidth, h = fst.clientHeight, st = fst.style;
      var P0 = [-0.2 * w, 0.95 * h], P1 = [0.42 * w, 0.62 * h], P2 = [1.25 * w, 0.02 * h];
      var bz = function (t, i) { return (1 - t) * (1 - t) * P0[i] + 2 * (1 - t) * t * P1[i] + t * t * P2[i]; };
      var dz = function (t, i) { return 2 * (1 - t) * (P1[i] - P0[i]) + 2 * t * (P2[i] - P1[i]); };
      var sc = function (t) { return mix(1.15, 0.42, t); };
      var q = seg(p, 0.06, 0.94);
      var cx = bz(q, 0), cy = bz(q, 1), ang = Math.atan2(dz(q, 1), dz(q, 0)), s = sc(q);
      big.style.transform = 'translate3d(' + (cx - B0 / 2).toFixed(1) + 'px,' + (cy - B0 * 0.55).toFixed(1) + 'px,0) rotate(' + (ang * 180 / Math.PI + 90).toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
      // 飛行機雲（通った道に残る）
      var L = [], Rt = [], q0 = Math.max(0, q - 0.55);
      for (var i = 0; i <= 18; i++) {
        var t = mix(q0, q, i / 18), x = bz(t, 0), y = bz(t, 1), a = Math.atan2(dz(t, 1), dz(t, 0)), k = B0 * sc(t) / 200;
        L.push(at(x, y, a, k, -38, 14)); Rt.push(at(x, y, a, k, 38, 14));
      }
      var kw = B0 * s / 200;
      trail(tr[0], gr[0], q > 0.01 ? L : [], kw * 5.5); trail(tr[1], gr[1], q > 0.01 ? Rt : [], kw * 5.5);
      // 遠くを逆向きに飛ぶもう1機
      var q2 = seg(p, 0.0, 1), fx = mix(1.1 * w, -0.15 * w, q2), fy = mix(0.24 * h, 0.13 * h, q2), fa = Math.atan2(-0.11 * h, -1.25 * w);
      far.style.transform = 'translate3d(' + (fx - F0 / 2).toFixed(1) + 'px,' + (fy - F0 * 0.55).toFixed(1) + 'px,0) rotate(' + (fa * 180 / Math.PI + 90).toFixed(2) + 'deg)';
      var fk = F0 / 200, ft = at(fx, fy, fa, fk, 0, 110);
      trail(tr[2], gr[2], [[Math.min(1.15 * w, ft[0] + 0.45 * w), ft[1] + 0.04 * h], ft], Math.max(1.2, fk * 7));
      back.style.transform = 'translate3d(' + (-p * 0.55 * w).toFixed(1) + 'px,' + (p * 30).toFixed(1) + 'px,0)';
      front.style.transform = 'translate3d(' + (-p * 1.35 * w).toFixed(1) + 'px,' + (p * 60).toFixed(1) + 'px,0)';
      st.setProperty('--sb', (seg(p, 0.25, 0.85) * 0.9).toFixed(3));
      st.setProperty('--sy', (-p * 18).toFixed(2) + 'vh');
      st.setProperty('--fc', (seg(p, 0.2, 0.32) * (1 - seg(p, 0.72, 0.84))).toFixed(3));
    }, true);
  }

  // ---------- 4. 今月の案件（出発案内板） ----------
  var board = $('#pickup'), flapped = false;
  $$('.board-head .latin').forEach(function (el) {
    var t = el.textContent; el.textContent = '';
    Array.prototype.forEach.call(t, function (c, i) { var f = D.createElement('span'); f.className = 'flap'; f.textContent = c; f.style.setProperty('--i', i); el.appendChild(f); });
  });
  function scramble(el, dur) {
    var fin = el.textContent, ch = Array.prototype.slice.call(fin), t0 = performance.now();
    el.classList.add('scrambling');
    (function stepFn(now) {
      var t = (now - t0) / dur, out = '';
      ch.forEach(function (c, i) { out += (t >= 0.25 + 0.75 * (i + 1) / ch.length || !/\d/.test(c)) ? c : String(Math.floor(Math.random() * 10)); });
      el.textContent = t < 1 ? out : fin;
      if (t < 1) requestAnimationFrame(stepFn); else el.classList.remove('scrambling');
    })(t0);
  }
  scene(board, function (p) {
    if (flapped || p < 0.22) return;
    flapped = true;
    $$('.board-head', board).forEach(function (el) { el.classList.add('flipping'); });
    $$('.pick-rank, .pick-now, .pick-usual', board).forEach(function (el, i) { setTimeout(function () { scramble(el, 1000); }, 200 + (i % 3) * 120 + Math.floor(i / 3) * 140); });
  });

  // ---------- 5. 流れる文字 ----------
  var mq = $('.marquee'), track = mq && $('.marquee-track', mq);
  scene(mq, function () { var half = track.scrollWidth / 2 || 1; track.style.setProperty('--mx', (-((scrollY * 0.32) % half)).toFixed(1) + 'px'); });

  // ---------- 6. 窓 → 外の世界 ----------
  var win = $('.window');
  if (win) {
    var wst = $('.window-stage', win), wbox = $('.window-box', win), vid = $('.window-video', win), Z = 3;
    var layoutWin = function () {
      var w = wst.clientWidth, h = wst.clientHeight, bw = h * 9 / 16;
      wbox.classList.toggle('cover', bw >= w * 0.98);
      // 窓の開いている所（動画の幅の約62%・高さの約58%）が画面をうめるまで近づく
      Z = Math.max(w / (bw * 0.62 * 0.74), 1 / (0.58 * 0.74)) * 1.04;
    };
    layoutWin();
    scene(win, function (p) {
      var st = wst.style;
      st.setProperty('--wd', (1 - easeOut(seg(p, 0, 0.12))).toFixed(3));
      var intro = mix(0.86, 1, easeOut(seg(p, 0, 0.2)));
      st.setProperty('--wz', (intro * Math.pow(Z, easeIn(seg(p, 0.38, 0.86)))).toFixed(4));
      st.setProperty('--wc', (seg(p, 0.1, 0.2) * (1 - seg(p, 0.33, 0.42))).toFixed(3));
      st.setProperty('--ww', ease(seg(p, 0.66, 0.84)).toFixed(3));
    }, true);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { if (!vid.getAttribute('src')) { vid.src = vid.getAttribute('data-src'); } var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); }
      else vid.pause();
    }, { rootMargin: '80% 0px 80% 0px' }).observe(win);
  }
  var ytf = $('.yt-first'), kb = ytf && $('.yt-thumb img', ytf);
  scene(ytf, function (p) { kb.style.setProperty('--kb', mix(1.07, 1, ease(seg(p, 0.05, 0.7))).toFixed(4)); });

  // ---------- 7. はじめての方へ（ルートを進む飛行機） ----------
  var route = $('.route');
  if (route) {
    var dash = $('.rail-dash', route), done = $('.rail-done', route), rplane = $('.route-plane', route), lis = $$('.steps li', route), pts = [], vertical = false, total = 1;
    var layoutRoute = function () {
      pts = lis.map(function (li) { var n = $('.route-node', li); return [li.offsetLeft + n.offsetLeft + n.offsetWidth / 2, li.offsetTop + n.offsetTop + n.offsetHeight / 2]; });
      vertical = Math.abs(pts[0][0] - pts[pts.length - 1][0]) < 10;
      var d = 'M' + pts[0][0] + ',' + pts[0][1];
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i];
        if (vertical) d += ' L' + b[0] + ',' + b[1];
        else { var mx = (a[0] + b[0]) / 2, up = (i % 2 ? -1 : 1) * 16; d += ' C' + mx + ',' + (a[1] + up) + ' ' + mx + ',' + (b[1] + up) + ' ' + b[0] + ',' + b[1]; }
      }
      dash.setAttribute('d', d); done.setAttribute('d', d);
      total = done.getTotalLength() || 1; done.style.strokeDasharray = total + ' ' + total;
    };
    layoutRoute();
    scene(route, function (p, r) {
      var q = vertical ? clamp((VH * 0.58 - r.top - pts[0][1]) / (pts[pts.length - 1][1] - pts[0][1]), 0, 1) : ease(seg(p, 0.3, 0.62));
      var len = q * total, P = done.getPointAtLength(len), Pn = done.getPointAtLength(Math.min(total, len + 2)), Pb = done.getPointAtLength(Math.max(0, len - 2));
      var ang = Math.atan2(Pn.y - Pb.y, Pn.x - Pb.x) * 180 / Math.PI;
      done.style.strokeDashoffset = (total - len).toFixed(1);
      rplane.style.transform = 'translate(' + P.x.toFixed(1) + 'px,' + P.y.toFixed(1) + 'px) rotate(' + (ang + 90).toFixed(1) + 'deg)';
      lis.forEach(function (li, i) { li.classList.toggle('lit', q >= i / (lis.length - 1) - 0.03); });
    });
  }

  // ---------- 8. カードを少し傾ける（マウスのとき） ----------
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.invite, .pick, .yt-cats li').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateY(' + (x * 5).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg) translateY(-3px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  addEventListener('scroll', req, { passive: true });
  var rt = 0;
  addEventListener('resize', function () {
    VH = innerHeight;
    clearTimeout(rt);
    rt = setTimeout(function () { if (fly) layoutFly(); if (win) layoutWin(); if (route) layoutRoute(); size3D(); req(); }, 120);
    req();
  });
  addEventListener('load', function () { if (route) layoutRoute(); req(); });
  tick();
})();
