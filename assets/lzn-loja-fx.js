/* LZN Loja — tela de carregamento interativa + formas infladas no topo.
   Arquivo independente: injetado em cursos.html (PT/EN/ES) por build-tools/tools/loja_fx.py */
(function () {
  'use strict';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var L = /\/en\//.test(location.pathname) ? 'en' : /\/es\//.test(location.pathname) ? 'es' : 'pt';
  var T = {
    pt: { load: 'carregando a loja', enter: 'Entrar na loja', skip: 'pular', hint: 'arraste e estoure as formas' },
    en: { load: 'loading the store', enter: 'Enter the store', skip: 'skip', hint: 'drag and pop the shapes' },
    es: { load: 'cargando la tienda', enter: 'Entrar a la tienda', skip: 'saltar', hint: 'arrastra y revienta las formas' }
  }[L];

  /* paleta LZN (azul + verde) e cromado */
  var PAL = [
    ['#bfe0ff', '#2b7fff', '#0b2f7a'],
    ['#c9fbff', '#33c3e0', '#0b5466'],
    ['#c8ffeb', '#34d9a6', '#0b5a43'],
    ['#ffffff', '#b9c3cf', '#3b4552']
  ];
  var KINDS = ['ball', 'ring', 'star', 'bolt', 'pill', 'L', 'Z', 'N'];

  /* ---------- desenho das formas infladas ---------- */
  function shapePath(c, k, r) {
    c.beginPath();
    if (k === 'ball') { c.arc(0, 0, r, 0, Math.PI * 2); }
    else if (k === 'ring') { c.arc(0, 0, r, 0, Math.PI * 2); c.moveTo(r * 0.45, 0); c.arc(0, 0, r * 0.45, 0, Math.PI * 2, true); }
    else if (k === 'star') {
      for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.5 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      c.closePath();
    } else if (k === 'bolt') {
      var p = [[0.15, -1], [-0.55, 0.12], [-0.05, 0.12], [-0.25, 1], [0.55, -0.2], [0.05, -0.2], [0.35, -1]];
      p.forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](q[0] * r, q[1] * r); }); c.closePath();
    } else if (k === 'pill') {
      var w = r * 0.55; c.moveTo(-w, -r * 0.5); c.arc(-w, 0, r * 0.5, -Math.PI / 2, Math.PI / 2, true); c.lineTo(w, r * 0.5); c.arc(w, 0, r * 0.5, Math.PI / 2, -Math.PI / 2, true); c.closePath();
    }
  }
  function drawShape(c, s) {
    var r = s.r, col = s.col;
    c.save(); c.translate(s.x, s.y); c.rotate(s.a); c.scale(s.sq, 2 - s.sq);
    var g = c.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.05, 0, 0, r * 1.15);
    g.addColorStop(0, col[0]); g.addColorStop(0.45, col[1]); g.addColorStop(1, col[2]);
    c.lineJoin = 'round'; c.lineCap = 'round';
    if (s.k.length === 1) {
      c.font = '800 ' + (r * 2.1) + 'px Unbounded, "Big Shoulders", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = r * 0.42; c.strokeStyle = g; c.fillStyle = g;
      c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = r * 0.5; c.shadowOffsetY = r * 0.25;
      c.strokeText(s.k, 0, 0); c.shadowColor = 'transparent'; c.fillText(s.k, 0, 0);
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.35; c.fillStyle = '#fff';
      c.font = '800 ' + (r * 1.6) + 'px Unbounded, sans-serif'; c.fillText(s.k, -r * 0.08, -r * 0.12);
    } else {
      shapePath(c, s.k, r);
      c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = r * 0.5; c.shadowOffsetY = r * 0.25;
      c.fillStyle = g; c.fill('evenodd');
      if (s.k === 'star' || s.k === 'bolt') { c.lineWidth = r * 0.28; c.strokeStyle = g; c.stroke(); }
      c.shadowColor = 'transparent';
      /* brilho de balão */
      c.globalAlpha = 0.75;
      var h = c.createRadialGradient(-r * 0.35, -r * 0.5, 0, -r * 0.35, -r * 0.5, r * 0.45);
      h.addColorStop(0, 'rgba(255,255,255,.95)'); h.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = h; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.5, r * 0.42, r * 0.24, -0.6, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }
  function newShape(W, H, opt) {
    opt = opt || {};
    var base = Math.min(W, H);
    return {
      k: opt.k || KINDS[(Math.random() * KINDS.length) | 0], col: PAL[(Math.random() * PAL.length) | 0],
      r: base * (opt.small ? 0.028 + Math.random() * 0.022 : 0.05 + Math.random() * 0.045),
      x: opt.x != null ? opt.x : Math.random() * W, y: opt.y != null ? opt.y : (opt.top ? -Math.random() * H * 0.6 - 40 : Math.random() * H),
      vx: (Math.random() - 0.5) * 2, vy: opt.top ? Math.random() * 2 : (Math.random() - 0.5) * 1.2,
      a: (Math.random() - 0.5) * 0.8, va: (Math.random() - 0.5) * 0.02, sq: 1, sv: 0, born: performance.now()
    };
  }

  /* ---------- motor simples: gravidade (loader) ou flutuação (topo) ---------- */
  function Field(canvas, host, mode) {
    var c = canvas.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, S = [], P = [], ptr = { x: -9999, y: -9999, px: 0, py: 0, down: false, grab: null }, alive = true;
    function size() { var b = host.getBoundingClientRect(); W = b.width; H = b.height; canvas.width = W * dpr; canvas.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); window.addEventListener('resize', size);
    function hit(x, y) { for (var i = S.length - 1; i >= 0; i--) { var s = S[i]; if (Math.hypot(s.x - x, s.y - y) < s.r * 1.1) return s; } return null; }
    function pop(s) {
      var i = S.indexOf(s); if (i < 0) return; S.splice(i, 1);
      for (var j = 0; j < 14; j++) { var a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5; P.push({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: s.col[1], r: s.r * 0.12 }); }
      setTimeout(function () { if (alive) S.push(newShape(W, H, { top: mode === 'fall', small: mode === 'float', y: mode === 'float' ? H + 60 : undefined })); }, 700);
    }
    function loc(e) { var b = host.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
    host.addEventListener('pointermove', function (e) { var p = loc(e); ptr.px = ptr.x; ptr.py = ptr.y; ptr.x = p.x; ptr.y = p.y; if (ptr.grab) { ptr.grab.vx = (p.x - ptr.grab.x) * 0.5; ptr.grab.vy = (p.y - ptr.grab.y) * 0.5; ptr.grab.x = p.x; ptr.grab.y = p.y; } });
    host.addEventListener('pointerleave', function () { ptr.x = ptr.y = -9999; ptr.grab = null; });
    host.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('a,button,input,video[controls]')) return;
      var p = loc(e), s = hit(p.x, p.y); if (!s) return;
      ptr.grab = s; ptr.t0 = performance.now(); ptr.sx = p.x; ptr.sy = p.y; s.sv = -0.12;
    });
    window.addEventListener('pointerup', function (e) {
      var s = ptr.grab; ptr.grab = null; if (!s) return;
      var p = loc(e); if (performance.now() - ptr.t0 < 220 && Math.hypot(p.x - ptr.sx, p.y - ptr.sy) < 8) pop(s);
    });
    this.add = function (o) { S.push(newShape(W, H, o)); };
    this.stop = function () { alive = false; };
    this.count = function () { return S.length; };
    var last = performance.now();
    function step(t) {
      if (!alive) return;
      var dt = Math.min(2, (t - last) / 16.67); last = t;
      c.clearRect(0, 0, W, H);
      for (var i = 0; i < S.length; i++) {
        var s = S[i];
        if (s !== ptr.grab) {
          if (mode === 'fall') s.vy += 0.38 * dt;
          else {
            s.vy += (Math.sin(t / 1400 + s.born) * 0.012 - 0.004) * dt; s.vx += Math.cos(t / 1700 + s.born) * 0.008 * dt;
            /* área do título: as formas escorregam para as laterais */
            var cx = s.x - W / 2, zone = Math.min(W * 0.3, 480);
            if (Math.abs(cx) < zone && s.y > H * 0.12 && s.y < H * 0.82) s.vx += (cx >= 0 ? 1 : -1) * 0.09 * (1 - Math.abs(cx) / zone) * dt;
          }
          /* cursor empurra */
          var dx = s.x - ptr.x, dy = s.y - ptr.y, d = Math.hypot(dx, dy), R = s.r + 90;
          if (d < R && d > 0) { var f = (1 - d / R) * 1.6; s.vx += dx / d * f * dt; s.vy += dy / d * f * dt; s.sv -= 0.02; }
          s.vx *= mode === 'fall' ? 0.995 : 0.985; s.vy *= mode === 'fall' ? 0.995 : 0.985;
          s.x += s.vx * dt; s.y += s.vy * dt;
        }
        s.a += (s.va + s.vx * 0.004) * dt;
        /* paredes e chão com quique de borracha */
        if (s.x < s.r) { s.x = s.r; s.vx = Math.abs(s.vx) * 0.7; }
        if (s.x > W - s.r) { s.x = W - s.r; s.vx = -Math.abs(s.vx) * 0.7; }
        if (mode === 'fall') { if (s.y > H - s.r) { s.y = H - s.r; if (s.vy > 2) s.sv -= s.vy * 0.025; s.vy = -s.vy * 0.55; s.vx *= 0.9; } }
        else { if (s.y < s.r) { s.y = s.r; s.vy = Math.abs(s.vy) * 0.6; } if (s.y > H - s.r) { s.y = H - s.r; s.vy = -Math.abs(s.vy) * 0.6; } }
        /* colisão entre formas */
        for (var j = i + 1; j < S.length; j++) {
          var o = S[j], ex = o.x - s.x, ey = o.y - s.y, ed = Math.hypot(ex, ey), mn = (o.r + s.r) * 0.9;
          if (ed < mn && ed > 0) { var push = (mn - ed) / 2, nx = ex / ed, ny = ey / ed; s.x -= nx * push; s.y -= ny * push; o.x += nx * push; o.y += ny * push;
            var rv = (o.vx - s.vx) * nx + (o.vy - s.vy) * ny; if (rv < 0) { s.vx += rv * nx * 0.8; s.vy += rv * ny * 0.8; o.vx -= rv * nx * 0.8; o.vy -= rv * ny * 0.8; } }
        }
        /* mola de "squash" (borracha) */
        s.sv += (1 - s.sq) * 0.2; s.sv *= 0.78; s.sq = Math.max(0.7, Math.min(1.3, s.sq + s.sv));
        drawShape(c, s);
      }
      for (var k = P.length - 1; k >= 0; k--) {
        var q = P[k]; q.vy += 0.2 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.l -= 0.03 * dt;
        if (q.l <= 0) { P.splice(k, 1); continue; }
        c.globalAlpha = q.l; c.fillStyle = q.c; c.beginPath(); c.arc(q.x, q.y, q.r, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- CSS ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '.intro{display:none!important}#lzld{position:fixed;inset:0;z-index:99999;background:#05070C;color:#EAF6FF;overflow:hidden;touch-action:none;transition:opacity .7s ease,clip-path .9s cubic-bezier(.7,0,.2,1);clip-path:inset(0 0 0 0)}',
    '#lzld.out{opacity:0;clip-path:inset(0 0 100% 0);pointer-events:none}',
    '#lzld canvas{position:absolute;inset:0;width:100%;height:100%}#lzld .ct,#lzld .go,#lzld .hint{z-index:2}',
    '#lzld .glow{position:absolute;inset:-20%;background:radial-gradient(40% 35% at 50% 60%,rgba(43,127,255,.28),transparent 70%),radial-gradient(30% 30% at 70% 30%,rgba(52,217,166,.18),transparent 70%);animation:lzg 6s ease-in-out infinite alternate}',
    '@keyframes lzg{to{transform:translate(3%,-3%) scale(1.08)}}',
    '#lzld .wm{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);font:800 clamp(90px,22vw,320px)/1 Unbounded,sans-serif;letter-spacing:-.04em;pointer-events:none;white-space:nowrap}',
    '#lzld .wm span{display:inline-block;background:linear-gradient(100deg,#2b7fff,#33c3e0 50%,#34d9a6);-webkit-background-clip:text;background-clip:text;color:transparent;opacity:0;transform:translateY(40%) scale(.8);animation:lzi .9s cubic-bezier(.2,1.4,.3,1) forwards}',
    '#lzld .wm span:nth-child(2){animation-delay:.12s}#lzld .wm span:nth-child(3){animation-delay:.24s}',
    '@keyframes lzi{to{opacity:1;transform:none}}',
    '#lzld svg.ink{position:absolute;left:50%;top:44%;width:min(110vw,1500px);transform:translate(-50%,-50%);pointer-events:none;mix-blend-mode:screen}',
    '#lzld svg.ink path{fill:none;stroke-linecap:round;stroke-dasharray:3000;stroke-dashoffset:3000;animation:lzk 1.6s .35s cubic-bezier(.6,0,.2,1) forwards}',
    '@keyframes lzk{to{stroke-dashoffset:0}}',
    '#lzld .ct{position:absolute;left:clamp(20px,4vw,56px);bottom:clamp(20px,4vw,48px);font:800 clamp(56px,10vw,150px)/.85 Unbounded,sans-serif;color:#EAF6FF;letter-spacing:-.03em}',
    '#lzld .ct small{display:block;font:500 12px/1.6 "JetBrains Mono",monospace;letter-spacing:.14em;text-transform:uppercase;color:#8FB8FF;margin-bottom:10px}',
    '#lzld .bar{position:absolute;left:0;bottom:0;height:3px;width:0;background:linear-gradient(90deg,#2b7fff,#33c3e0,#34d9a6);transition:width .2s}',
    '#lzld .hint{position:absolute;left:50%;top:clamp(18px,3vw,32px);transform:translateX(-50%);font:500 11px "JetBrains Mono",monospace;letter-spacing:.14em;text-transform:uppercase;color:#A9A9AD;white-space:nowrap}',
    '#lzld .go{position:absolute;right:clamp(20px,4vw,56px);bottom:clamp(24px,4vw,56px);display:flex;gap:14px;align-items:center}',
    '#lzld .go button{cursor:pointer;border:0;font:600 13px "JetBrains Mono",monospace;letter-spacing:.14em;text-transform:uppercase}',
    '#lzld .en{opacity:0;transform:translateY(12px);transition:.5s;pointer-events:none;padding:16px 26px;border-radius:999px;color:#05070C;background:linear-gradient(100deg,#2b7fff,#33c3e0,#34d9a6);background-size:200%;animation:lzb 3s linear infinite;box-shadow:0 10px 40px rgba(51,195,224,.35)}',
    '#lzld.ready .en{opacity:1;transform:none;pointer-events:auto}',
    '@keyframes lzb{to{background-position:200% 0}}',
    '#lzld .sk{background:none;color:#A9A9AD;padding:8px}',
    '.hh .hcx,.hh .hbx{z-index:2!important}.hh canvas.lzfx{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}',
    '.hh .lzfh{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);z-index:3;font:500 10px "JetBrains Mono",monospace;letter-spacing:.14em;text-transform:uppercase;color:#7FD6C8;opacity:.8;pointer-events:none}',
    '@media (max-width:700px){#lzld .go{left:20px;right:20px;bottom:150px;justify-content:space-between}}'
  ].join('');
  document.head.appendChild(css);

  /* ---------- tela de carregamento (1x por sessão) ---------- */
  function loader() {
    var seen = false; try { seen = sessionStorage.getItem('lzld') === '1'; sessionStorage.setItem('lzld', '1'); } catch (e) {}
    if (seen) return;
    var el = document.createElement('div'); el.id = 'lzld'; el.setAttribute('role', 'status'); el.setAttribute('aria-label', T.load);
    el.innerHTML = '<div class="glow"></div><canvas></canvas>' +
      '<svg class="ink" viewBox="0 0 1500 500" aria-hidden="true"><defs><linearGradient id="lzkg" x1="0" x2="1"><stop offset="0" stop-color="#2b7fff"/><stop offset=".5" stop-color="#33c3e0"/><stop offset="1" stop-color="#34d9a6"/></linearGradient></defs>' +
      '<path d="M60 330 C 300 120, 520 470, 760 250 S 1180 60, 1440 300" stroke="url(#lzkg)" stroke-width="46" opacity=".55"/>' +
      '<path d="M120 380 C 380 260, 640 420, 900 300 S 1250 230, 1400 360" stroke="#EAF6FF" stroke-width="6" opacity=".5" style="animation-delay:.6s"/></svg>' +
      '<div class="wm" aria-hidden="true"><span>L</span><span>Z</span><span>N</span></div>' +
      '<div class="hint">' + T.hint + '</div>' +
      '<div class="ct"><small>' + T.load + '</small><b>0</b>%</div>' +
      '<div class="go"><button class="sk" type="button">' + T.skip + '</button><button class="en" type="button">' + T.enter + ' →</button></div><div class="bar"></div>';
    document.body.appendChild(el);
    document.documentElement.style.overflow = 'hidden';
    var done = false;
    function close() { if (done) return; done = true; el.classList.add('out'); document.documentElement.style.overflow = ''; setTimeout(function () { f && f.stop(); el.remove(); }, 1000); }
    el.querySelector('.sk').onclick = close; el.querySelector('.en').onclick = close;
    addEventListener('keydown', function k(e) { if (e.key === 'Enter' || e.key === 'Escape') { close(); removeEventListener('keydown', k); } });
    if (RM) { el.querySelector('.ct b').textContent = '100'; el.classList.add('ready'); setTimeout(close, 900); return; }
    var f = new Field(el.querySelector('canvas'), el, 'fall');
    var n = innerWidth < 700 ? 9 : 16, i = 0;
    var drop = setInterval(function () { if (i++ >= n || done) return clearInterval(drop); f.add({ top: true, k: i <= 3 ? 'LZN'[i - 1] : undefined }); }, 140);
    /* progresso real (vídeos/imagens do topo) + tempo mínimo */
    var t0 = performance.now(), loaded = document.readyState === 'complete', pct = 0;
    addEventListener('load', function () { loaded = true; });
    var b = el.querySelector('.ct b'), bar = el.querySelector('.bar');
    (function tick() {
      if (done) return;
      var el2 = performance.now() - t0, target = loaded ? 100 : Math.min(92, el2 / 40);
      if (el2 < 1600) target = Math.min(target, el2 / 16);
      pct += (target - pct) * 0.08; if (target === 100 && pct > 99.4) pct = 100;
      b.textContent = Math.round(pct); bar.style.width = pct + '%';
      if (pct >= 100 && !el.classList.contains('ready')) { el.classList.add('ready'); setTimeout(close, 6000); }
      requestAnimationFrame(tick);
    })();
    setTimeout(close, 15000); /* nunca prende o visitante */
  }

  /* ---------- formas infladas no topo da Loja ---------- */
  function hero(tries) {
    if (RM) return;
    var h = document.querySelector('.hh');
    if (!h || !h.clientHeight) { if ((tries || 0) < 50) setTimeout(function () { hero((tries || 0) + 1); }, 120); return; }
    if (h.querySelector('canvas.lzfx')) return;
    var cv = document.createElement('canvas'); cv.className = 'lzfx'; cv.setAttribute('aria-hidden', 'true');
    var v = h.querySelector('.grn') || h.firstChild; h.insertBefore(cv, v ? v.nextSibling : null);
    var hint = document.createElement('div'); hint.className = 'lzfh'; hint.setAttribute('aria-hidden', 'true'); hint.textContent = T.hint; h.appendChild(hint);
    var f = new Field(cv, h, 'float'), n = innerWidth < 700 ? 6 : 11;
    for (var i = 0; i < n; i++) {
      /* mantém as formas nas laterais para não cobrir o título */
      var side = i % 2 ? 0.08 + Math.random() * 0.2 : 0.72 + Math.random() * 0.2;
      f.add({ x: h.clientWidth * side, y: h.clientHeight * (0.15 + Math.random() * 0.7), small: true, k: i < 3 ? 'LZN'[i] : undefined });
    }
  }

  function start() { loader(); hero(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
