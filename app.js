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

/* ---------- extraits: 3D ring carousel ---------- */
(function () {
  var stage = document.getElementById('stage');
  var ring = document.getElementById('ring');
  if (!stage || !ring) return;

  var DATA = [
    { name: 'Zafir', num: 'Extrait no. 01', time: '01:00 \u2014 the exhale', tag: 'Cold skin, warm room.',
      notes: [['Top', 'Black fig, bergamot rind'], ['Heart', 'Iris root, orris butter'], ['Base', 'Smoked cedar, ambrette seed']],
      price: '5,400 EGP', slug: 'zafir' },
    { name: 'Sakta', num: 'Extrait no. 03', time: '03:00 \u2014 the silence', tag: 'What is left when the talking stops.',
      notes: [['Top', 'Saffron, bitter almond'], ['Heart', 'Taif rose, leather'], ['Base', 'Oud, vetiver, labdanum']],
      price: '6,800 EGP', slug: 'sakta' },
    { name: 'Shahqa', num: 'Extrait no. 05', time: '05:00 \u2014 the gasp', tag: 'The first breath of a morning you did not plan to see.',
      notes: [['Top', 'Pink pepper, bergamot'], ['Heart', 'Tuberose, orange blossom'], ['Base', 'Ambergris, salt, white musk']],
      price: '4,900 EGP', slug: 'shahqa' }
  ];

  var items = Array.prototype.slice.call(ring.querySelectorAll('.bottle'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('#dots button'));
  var info = document.getElementById('info');
  var swapSpans = Array.prototype.slice.call(document.querySelectorAll('#swap span'));
  var n = items.length, step = 360 / n;
  var active = 0, angle = 0, radius = 300, dragging = false, startX = 0, startAngle = 0, moved = 0, pid = null;

  function measure() { radius = window.innerWidth < 820 ? 190 : 300; }

  function place() {
    measure();
    items.forEach(function (el, i) {
      el.style.transform = 'rotateY(' + (i * step) + 'deg) translateZ(' + radius + 'px)';
    });
    apply(false);
  }

  function apply(animate) {
    ring.classList.toggle('is-drag', !animate);
    ring.style.transform = 'translateZ(' + (-radius) + 'px) rotateY(' + angle + 'deg)';
  }

  function shortest(target) {
    while (target - angle > 180) target -= 360;
    while (target - angle < -180) target += 360;
    return target;
  }

  function paint(changed) {
    items.forEach(function (el, i) {
      var d = Math.min(Math.abs(i - active), n - Math.abs(i - active));
      el.classList.toggle('is-active', i === active);
      el.classList.toggle('is-far', d > 0 && d >= Math.ceil(n / 2));
      el.setAttribute('aria-current', i === active ? 'true' : 'false');
    });
    dots.forEach(function (b, i) { b.classList.toggle('on', i === active); });
    swapSpans.forEach(function (s, i) { s.classList.toggle('on', i === active); });
    var d = DATA[active];
    document.getElementById('cNum').textContent = d.num;
    document.getElementById('cTime').textContent = d.time;
    document.getElementById('cName').textContent = d.name;
    document.getElementById('cTag').textContent = d.tag;
    document.getElementById('cPrice').textContent = d.price;
    document.getElementById('cBuy').setAttribute('href', 'commande.html?extrait=' + d.slug);
    var notes = document.getElementById('cNotes');
    notes.innerHTML = d.notes.map(function (r) {
      return '<div><span>' + r[0] + '</span><span>' + r[1] + '</span></div>';
    }).join('');
    if (changed) {
      info.classList.remove('swap');
      void info.offsetWidth;
      info.classList.add('swap');
    }
  }

  function goTo(i, animate) {
    active = ((i % n) + n) % n;
    angle = shortest(-active * step);
    apply(animate !== false);
    paint(true);
  }

  /* click a bottle */
  items.forEach(function (el, i) {
    el.addEventListener('click', function () {
      if (moved > 8) return;
      if (i === active) return;
      goTo(i, true);
    });
  });

  /* dots + arrows */
  dots.forEach(function (b, i) { b.addEventListener('click', function () { goTo(i, true); }); });
  Array.prototype.slice.call(document.querySelectorAll('.carousel__arrow')).forEach(function (b) {
    b.addEventListener('click', function () { goTo(active + Number(b.getAttribute('data-go')), true); });
  });

  /* drag to rotate, snap on release */
  stage.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    dragging = true; moved = 0; pid = e.pointerId;
    startX = e.clientX; startAngle = angle;
    ring.classList.add('is-drag');
    stage.classList.add('is-drag');
    try { stage.setPointerCapture(pid); } catch (err) {}
  });

  stage.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    angle = startAngle + dx * 0.32;
    apply(false);
  });

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('is-drag');
    var idx = Math.round(-angle / step);
    active = ((idx % n) + n) % n;
    angle = shortest(-active * step);
    apply(true);
    paint(true);
    setTimeout(function () { moved = 0; }, 60);
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('pointerleave', function () { if (dragging) endDrag(); });

  /* keyboard */
  stage.setAttribute('tabindex', '0');
  stage.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { goTo(active + 1, true); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { goTo(active - 1, true); e.preventDefault(); }
  });

  window.addEventListener('resize', function () { place(); });

  /* debug hooks for deterministic screenshots: ?active=2  ?angle=55 */
  var qp = new URLSearchParams(location.search);
  place();
  if (qp.has('active')) {
    active = ((Number(qp.get('active')) % n) + n) % n;
    angle = -active * step;
    apply(false);
    paint(false);
  }
  if (qp.has('angle')) {
    ring.classList.add('is-drag');
    angle = Number(qp.get('angle'));
    apply(false);
  }
})();

/* ---------- motion layer ---------- */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* billboard the carousel bottles toward the camera */
  var ring = document.getElementById('ring');
  if (ring) {
    var items = $$('.bottle', ring);
    var obs = new MutationObserver(function () {
      var m = /rotateY\((-?[\d.]+)deg\)/.exec(ring.style.transform || '');
      if (!m) return;
      var a = Number(m[1]);
      items.forEach(function (el, i) {
        var base = el.dataset.base || (el.dataset.base = el.style.transform);
        var step = 360 / items.length;
        el.style.transform = base + ' rotateY(' + (-0.72 * (a + i * step)).toFixed(2) + 'deg)';
      });
    });
    obs.observe(ring, { attributes: true, attributeFilter: ['style'] });
  }

  /* split headings into words for staggered reveals */
  $$('.manifesto__body, .closing__line .ln>span').forEach(function (el) {
    if (el.querySelector('[data-x]')) return;
    var words = el.textContent.trim().split(/\s+/);
    if (words.length < 3) return;
    el.setAttribute('data-split', '');
    el.innerHTML = words.map(function (w, i) {
      return '<span class="w"><i style="transition-delay:' + (i * 55) + 'ms">' + w + '</i></span>';
    }).join(' ');
    el.classList.add('in');
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    $$('[data-split]').forEach(function (el) { el.classList.remove('in'); io.observe(el); });
  }

  /* hero holds a beat before the letters rise */
  var hero = $('.hero');
  if (hero && !reduce) {
    document.body.classList.remove('is-loaded');
    setTimeout(function () { document.body.classList.add('is-loaded'); }, 520);
  }

  /* scroll: lag on big type + marquee reacts to direction */
  var lag = $$('.manifesto__body, .closing__line, .carousel__name, .hero__word');
  var marquee = $('.marquee__track');
  var last = window.scrollY, vel = 0, raf = null;
  function tick() {
    raf = null;
    var y = window.scrollY;
    vel += ((y - last) - vel) * 0.18;
    last = y;
    if (!reduce) {
      lag.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
        var off = Math.max(-26, Math.min(26, vel * 0.55));
        el.style.transform = 'translate3d(0,' + off.toFixed(2) + 'px,0)';
      });
      if (marquee) {
        marquee.style.animationDirection = vel < -0.6 ? 'reverse' : 'normal';
        marquee.style.animationDuration = (28 - Math.min(12, Math.abs(vel) * 0.9)).toFixed(1) + 's';
      }
    }
  }
  window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });

  /* images scale slightly as they enter */
  if ('IntersectionObserver' in window && !reduce) {
    var imgs = $$('.editorial__media img, .prose__img img, .page-head__media img');
    imgs.forEach(function (img) { img.style.transform = 'scale(1.08)'; img.style.transition = 'transform 1.6s cubic-bezier(.19,1,.22,1)'; });
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.style.transform = 'scale(1)'; io2.unobserve(e.target); } });
    }, { threshold: 0.2 });
    imgs.forEach(function (i) { io2.observe(i); });
  }

  /* cursor follower, desktop only */
  if (window.matchMedia('(hover:hover) and (min-width:820px)').matches && !reduce) {
    var c = document.createElement('div');
    c.className = 'cursor';
    document.body.appendChild(c);
    var cx = window.innerWidth / 2, cy = window.innerHeight / 2, tx = cx, ty = cy;
    document.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY; c.classList.add('on');
    });
    (function loop() {
      cx += (tx - cx) * 0.16; cy += (ty - cy) * 0.16;
      c.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();
    $$('a, button, .bottle').forEach(function (el) {
      el.addEventListener('mouseenter', function () { c.classList.add('grow'); });
      el.addEventListener('mouseleave', function () { c.classList.remove('grow'); });
    });
  }
})();
