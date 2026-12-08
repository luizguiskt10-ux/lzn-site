/* LZN Loja — fitas 35mm da logo (LZN_03_fita-35mm-ticker) cruzando o topo em X
   e rasgando quando a pessoa clica para acessar um curso na Hotmart.
   Injetado em cursos.html (PT/EN/ES) por build-tools/tools/loja_fitas.py */
(function () {
  'use strict';
  var me = document.currentScript && document.currentScript.src;
  var TILE = new URL('../media/lzn-fita-tile.svg', me || location.href).href;
  var RATIO = 685.72 / 156; /* largura/altura do módulo da fita */
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css = document.createElement('style');
  css.textContent = [
    /* topo: esconde a logo pequena e coloca o X */
    '.hh .hcx>img[alt="LZN Films"]{display:none!important}',
    '.hh .hcx,.hh .hbx,.hh .rcb{z-index:3!important}.hh .lzx{position:absolute;inset:0;z-index:1;opacity:.95;-webkit-mask-image:radial-gradient(ellipse 34% 40% at 50% 52%,rgba(0,0,0,.14) 0,rgba(0,0,0,.14) 55%,#000 100%);mask-image:radial-gradient(ellipse 34% 40% at 50% 52%,rgba(0,0,0,.14) 0,rgba(0,0,0,.14) 55%,#000 100%);pointer-events:none;overflow:hidden}',
    '.lzf{position:absolute;left:50%;width:170%;height:var(--fh,72px);background:url("' + TILE + '") repeat-x 0 0/auto 100%;box-shadow:0 18px 50px rgba(0,0,0,.55);will-change:background-position}',
    '.hh .lzf{top:var(--fy,52%);transform:translate(-50%,-50%) rotate(var(--fr,-9deg))}',
    '.lzf.run{animation:lzfr var(--fd,38s) linear infinite}',
    '.lzf.rev{animation-direction:reverse}',
    '@keyframes lzfr{to{background-position:calc(var(--tw,320px) * -1) 0}}',
    '.hh h1,.hh .hcx>div,.hh .hcx>p{text-shadow:0 2px 24px rgba(5,7,12,.95),0 0 3px rgba(5,7,12,.9)}',
    /* rasgo */
    '#lzt{position:fixed;inset:0;z-index:99999;pointer-events:none;overflow:hidden}',
    '#lzt .bk{position:absolute;inset:0;background:#05070C;opacity:0;transition:opacity .35s}',
    '#lzt.on .bk{opacity:.82}',
    '#lzt .ax{position:absolute;left:50%;top:50%;width:0;height:0}',
    '#lzt .ax .lzf{left:0;top:0;transform:translate(-50%,-50%) scaleX(.2);opacity:0;transition:transform .32s cubic-bezier(.2,.9,.2,1),opacity .2s}',
    '#lzt.on .ax .lzf{transform:translate(-50%,-50%);opacity:1}',
    '#lzt .lzf.l{clip-path:polygon(0 0,50% 0,48.6% 14%,50.8% 27%,48.2% 41%,51.2% 55%,48.4% 70%,50.6% 84%,49% 100%,0 100%)}',
    '#lzt .lzf.r{clip-path:polygon(50% 0,100% 0,100% 100%,49% 100%,50.6% 84%,48.4% 70%,51.2% 55%,48.2% 41%,50.8% 27%,48.6% 14%)}',
    '#lzt.tear .lzf.l{transition:transform .55s cubic-bezier(.6,0,.3,1),opacity .55s .15s;transform:translate(-50%,-50%) translateX(-58vw) rotate(-7deg);opacity:0}',
    '#lzt.tear .lzf.r{transition:transform .55s cubic-bezier(.6,0,.3,1),opacity .55s .15s;transform:translate(-50%,-50%) translateX(58vw) rotate(7deg);opacity:0}',
    '#lzt .fl{position:absolute;left:50%;top:50%;width:2px;height:0;background:#F4F4F2;box-shadow:0 0 30px 8px rgba(51,195,224,.7);transform:translate(-50%,-50%);opacity:0}',
    '#lzt.tear .fl{animation:lztf .45s ease-out}',
    '@keyframes lztf{0%{height:0;opacity:1}40%{height:70vh;opacity:1}100%{height:90vh;opacity:0}}',
    /* valores: 4 cards alinhados, sem buraco */
    '.vl{grid-template-columns:repeat(4,minmax(0,1fr))!important}',
    '@media (max-width:1100px){.vl{grid-template-columns:repeat(2,minmax(0,1fr))!important}}',
    '@media (max-width:560px){.vl{grid-template-columns:1fr!important}}'
  ].join('');
  document.head.appendChild(css);

  function fitStrip(el, h) {
    el.style.setProperty('--fh', h + 'px');
    el.style.setProperty('--tw', (h * RATIO).toFixed(2) + 'px');
  }
  function stripH() { return Math.round(Math.max(44, Math.min(84, innerWidth * 0.055))); }

  /* ---------- X no topo ---------- */
  function hero(tries) {
    var h = document.querySelector('.hh');
    if (!h || !h.clientHeight) { if ((tries || 0) < 60) setTimeout(function () { hero((tries || 0) + 1); }, 120); return; }
    if (h.querySelector('.lzx')) return;
    var box = document.createElement('div'); box.className = 'lzx'; box.setAttribute('aria-hidden', 'true');
    var a = document.createElement('div'), b = document.createElement('div');
    a.className = 'lzf' + (RM ? '' : ' run'); b.className = 'lzf' + (RM ? '' : ' run rev');
    a.style.setProperty('--fr', '-9deg'); b.style.setProperty('--fr', '9deg');
    a.style.setProperty('--fd', '42s'); b.style.setProperty('--fd', '42s');
    box.appendChild(a); box.appendChild(b);
    var g = h.querySelector('.grn'); h.insertBefore(box, g ? g.nextSibling : h.firstChild);
    function sz() { var s = stripH(); fitStrip(a, s); fitStrip(b, s); }
    sz(); addEventListener('resize', sz);
  }

  /* ---------- rasgo ao acessar ---------- */
  function isBuy(a) {
    var u = a.getAttribute('href') || '';
    return /hotmart|pay\.|checkout/i.test(u);
  }
  var busy = false;
  document.addEventListener('click', function (e) {
    if (busy || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !isBuy(a) || RM) return;
    e.preventDefault(); busy = true;
    var href = a.href, blank = a.target === '_blank';
    var o = document.createElement('div'); o.id = 'lzt'; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<div class="bk"></div><div class="fl"></div>' +
      '<div class="ax" style="transform:rotate(-9deg)"><div class="lzf l"></div><div class="lzf r"></div></div>' +
      '<div class="ax" style="transform:rotate(9deg)"><div class="lzf l"></div><div class="lzf r"></div></div>';
    document.body.appendChild(o);
    var s = Math.round(stripH() * 1.25);
    [].forEach.call(o.querySelectorAll('.lzf'), function (el) { fitStrip(el, s); el.style.width = Math.max(innerWidth, innerHeight) * 1.7 + 'px'; });
    void o.offsetWidth; setTimeout(function () { o.classList.add('on'); }, 20);
    setTimeout(function () { o.classList.add('tear'); }, 380);
    setTimeout(function () {
      if (blank) { var w = window.open(href, '_blank'); if (w) { try { w.opener = null; } catch (x) {} } else location.href = href; }
      else location.href = href;
    }, 760);
    setTimeout(function () { o.remove(); busy = false; }, 1300);
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { hero(); }); else hero();
})();
