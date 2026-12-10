(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* hero letters + load state */
  window.addEventListener('load', function () { document.body.classList.add('is-loaded'); });
  setTimeout(function () { document.body.classList.add('is-loaded'); }, 900);

  /* hero film: pick the framing that fits the viewport */
  var video = $('#heroVideo');
  if (video) {
    var wide = window.matchMedia('(min-width: 820px)');
    var src = function () {
      var s = wide.matches ? 'assets/film-wide.mp4' : 'assets/film.mp4';
      if (video.getAttribute('data-src') === s) return;
      video.setAttribute('data-src', s);
      video.src = s;
      if (!reduce) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
    };
    src();
    if (wide.addEventListener) wide.addEventListener('change', src);
    if (reduce) { video.removeAttribute('autoplay'); video.pause(); }
    document.addEventListener('visibilitychange', function () {
      if (reduce) return;
      if (document.hidden) { video.pause(); }
      else { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
    });
  }

  /* nav */
  var nav = $('#nav'), lastY = 0;
  function onNav() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) {
      nav.classList.toggle('is-scrolled', y > 40);
      nav.classList.toggle('is-hidden', y > 420 && y > lastY && !document.body.classList.contains('menu-open'));
    }
    lastY = y;
  }
  onNav();
  window.addEventListener('scroll', onNav, { passive: true });

  var burger = $('#burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      $('#menu').setAttribute('aria-hidden', open ? 'false' : 'true');
      document.documentElement.style.overflow = open ? 'hidden' : '';
    });
    $$('#menu a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('menu-open');
        burger.setAttribute('aria-expanded', 'false');
        document.documentElement.style.overflow = '';
      });
    });
  }

  /* reveals */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 }) : null;

  var items = $$('[data-reveal], [data-lines]');
  if (!io || reduce) { items.forEach(function (el) { el.classList.add('in'); }); }
  else { items.forEach(function (el) { io.observe(el); }); }

  /* stagger lines */
  $$('[data-lines]').forEach(function (block) {
    $$('.ln > span', block).forEach(function (s, i) { s.style.transitionDelay = (i * 0.075) + 's'; });
  });

  /* parallax */
  var px = $$('[data-px]');
  var heroFilm = $('#heroFilm');
  var ticking = false;
  function frame() {
    var vh = window.innerHeight;
    px.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var p = (vh - r.top) / (vh + r.height);
      var amt = parseFloat(el.getAttribute('data-px')) || 0.1;
      var y = (p - 0.5) * amt * vh;
      y = Math.max(-30, Math.min(30, y));
      el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0) scale(1.16)';
    });
    if (heroFilm) {
      var hy = Math.min(window.scrollY || 0, vh);
      heroFilm.style.transform = 'translate3d(0,' + (hy * 0.28).toFixed(1) + 'px,0) scale(' + (1 + hy / vh * 0.06).toFixed(3) + ')';
    }
    ticking = false;
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  if (!reduce && px.length) {
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    frame();
  }

  /* sticky extrait name swap */
  var swap = $('#swap');
  var rows = $$('.extrait');
  if (swap && rows.length && 'IntersectionObserver' in window) {
    var spans = $$('span', swap);
    var active = 0;
    var so = new IntersectionObserver(function () {
      var mid = window.innerHeight / 2, best = 0, bestD = Infinity;
      rows.forEach(function (r, i) {
        var b = r.getBoundingClientRect();
        if (b.bottom < 0 || b.top > window.innerHeight) return;
        var d = Math.abs((b.top + b.bottom) / 2 - mid);
        if (d < bestD) { bestD = d; best = i; }
      });
      if (best !== active) {
        active = best;
        spans.forEach(function (s, k) { s.classList.toggle('on', k === best); });
      }
    }, { rootMargin: '-10% 0px -10% 0px', threshold: [0, 0.25, 0.5] });
    rows.forEach(function (r) { so.observe(r); });
    window.addEventListener('scroll', function () { so.unobserve(rows[0]); so.observe(rows[0]); }, { passive: true, once: true });
  }

  /* debug: ?y=N jumps to an offset (used for screenshots) */
  var qp = new URLSearchParams(location.search);
  if (qp.get('flat')) {
    var st = document.createElement('style');
    st.textContent = '.hero{height:844px!important;min-height:844px!important}' +
      '.hero__word span{opacity:1!important;transform:none!important;transition:none!important}' +
      '.marquee__track{animation:none!important}';
    document.head.appendChild(st);
    document.body.classList.add('is-loaded');
    $$('[data-reveal], [data-lines]').forEach(function (el) { el.classList.add('in'); });
  }
  if (qp.get('y')) {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, parseInt(qp.get('y'), 10) || 0);
  }

  /* order form */
  var form = $('#orderForm');
  if (form) {
    var extrait = new URLSearchParams(location.search).get('extrait');
    var sel = $('#f-extrait');
    if (extrait && sel) { sel.value = extrait; }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var sent = $('#sent');
      var name = ($('#f-name').value || '').trim().split(' ')[0];
      $('#sent-name').textContent = name ? name + ', your' : 'Your';
      form.style.display = 'none';
      sent.classList.add('on');
      sent.setAttribute('tabindex', '-1');
      sent.focus();
      sent.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  }
})();
