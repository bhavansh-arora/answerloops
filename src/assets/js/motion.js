/* answerLoops preview — motion layer (GSAP + ScrollTrigger + Lenis). Content never depends on this file. */
(function () {
  'use strict';
  // keep the main thread free while the welcome logo draws
  var init = function () {
  var d = document, h = d.documentElement;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  // after a page change, hold first-screen reveals until the curtain has lifted past them
  var lead = h.classList.contains('pt-in') ? 0.62 : 0;
  var leadUntil = performance.now() + lead * 1000;
  var leadLeft = function () { return Math.max(0, (leadUntil - performance.now()) / 1000); };

  // Split headings into words (no overflow masks — Safari leaves slivers).
  $$('[data-words]').forEach(function (el) {
    if (el.__split) return; el.__split = true;
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/([ \t\n\r]+)/);
          var frag = d.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^[ \t\n\r]+$/.test(p)) frag.appendChild(d.createTextNode(p));
            else { var s = d.createElement('span'); s.className = 'w'; s.textContent = p; frag.appendChild(s); }
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains('term-plain')) {
          if (n.tagName === 'EM' || n.tagName === 'BR') { if (n.tagName === 'EM') n.classList.add('w'); }
          else walk(n);
        }
      });
    };
    walk(el);
  });
  $$('[data-light]').forEach(function (el) {
    if (el.__split) return; el.__split = true;
    el.innerHTML = el.textContent.trim().split(/[ \t\n\r]+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
  });


  if (!window.gsap || !window.ScrollTrigger) { h.classList.add('motion-failed'); return; }
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  h.classList.add('motion-ready');

  if (reduced) {
    // Show everything, keep the loop demo working (site.js handles step switching).
    $$('.statement[data-light] .w').forEach(function (w) { w.classList.add('on'); });
    return;
  }

  // ---------- Lenis smooth scroll ----------
  if (window.Lenis && hover) {
    var lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (id.length < 2) return;
        var t = d.querySelector(id); if (!t) return;
        e.preventDefault(); lenis.scrollTo(t, { offset: -80 });
      });
    });
  }

  // ---------- word reveals (headlines) ----------
  $$('[data-words]').forEach(function (el) {
    var words = $$('.w', el);
    var inHero = !!el.closest('.hero');
    gsap.to(words, {
      opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.035, delay: inHero ? 0.1 + lead : 0,
      scrollTrigger: inHero ? null : { trigger: el, start: 'top 92%', once: true }
    });
  });

  // ---------- generic reveals: batched, ~0.5s, tight stagger, just before entering ----------
  ST.batch('[data-reveal]', {
    start: 'top 95%',
    once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05, overwrite: true, delay: leadLeft() }); }
  });
  // anything already in view or scrolled past on init (short pages, deep links, scrolling during the welcome)
  requestAnimationFrame(function () {
    $$('[data-reveal]').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) gsap.to(el, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', delay: lead ? lead + Math.max(0, r.top) / window.innerHeight * 0.25 : 0 });
    });
  });

  // ---------- statement lights up word by word ----------
  $$('.statement[data-light]').forEach(function (el) {
    var words = $$('.w', el);
    ST.create({
      trigger: el, start: 'top 88%', end: 'center 60%', scrub: true,
      onUpdate: function (s) { var n = Math.round(s.progress * words.length); words.forEach(function (w, i) { w.classList.toggle('on', i < n); }); },
      onLeave: function () { words.forEach(function (w) { w.classList.add('on'); }); }
    });
  });

  // ---------- hero: logo loop draws itself ----------
  $$('.hv-ring .mark-line, .hero .draw-mark .mark-line').forEach(function (p) {
    gsap.fromTo(p, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', delay: 0.3 + lead });
  });



  // ---------- stacking cards: earlier cards ease back ----------
  $$('[data-stack]').forEach(function (stack) {
    var cards = $$('.stack-card', stack);
    cards.forEach(function (card, i) {
      if (i === cards.length - 1) return;
      gsap.to(card, {
        scale: 0.94, opacity: 0.55, ease: 'none',
        scrollTrigger: { trigger: cards[i + 1], start: 'top 85%', end: 'top 20%', scrub: true }
      });
    });
  });

  // ---------- marquee reacts to scroll speed ----------
  var tracks = $$('.marquee-track');
  if (tracks.length) {
    var anims = tracks.map(function (t) { return t.getAnimations ? t.getAnimations()[0] : null; }).filter(Boolean);
    var target = 1, rate = 1;
    ST.create({ onUpdate: function (s) { target = 1 + Math.min(Math.abs(s.getVelocity()) / 400, 4); } });
    gsap.ticker.add(function () { rate += (target - rate) * 0.08; target += (1 - target) * 0.05; if (Math.abs(rate - (anims.__r || 1)) > 0.02) { anims.__r = rate; anims.forEach(function (a) { if (a.playState !== 'running') a.play(); a.playbackRate = rate; }); } });
  }

  // ---------- parallax on screenshots ----------
  $$('[data-parallax]').forEach(function (el) {
    gsap.fromTo(el, { y: 30 }, { y: -30, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // ---------- magnetic CTAs (mouse only) ----------
  if (hover) {
    $$('.magnetic').forEach(function (b) {
      var xTo = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' }), yTo = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.25); yTo((e.clientY - r.top - r.height / 2) * 0.35); });
      b.addEventListener('mouseleave', function () { xTo(0); yTo(0); });
    });
  }



  // ---------- v6 · designer motion layer ----------
  // scroll progress line under the header
  var hdrEl = d.querySelector('.hdr');
  if (hdrEl) {
    var bar = d.createElement('span'); bar.className = 'hdr-progress'; bar.setAttribute('aria-hidden', 'true'); hdrEl.appendChild(bar);
    gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } });
  }

  // hero screenshot: tilted in 3D, settles flat as you scroll
  var heroFrame = d.querySelector('.hero-home .frame');
  if (heroFrame) {
    gsap.set(heroFrame, { transformPerspective: 1600, transformOrigin: '50% 0%' });
    gsap.fromTo(heroFrame, { rotateX: 16, scale: 0.94, y: 0 }, { rotateX: 0, scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: '.hero-home', start: 'top top', end: '+=560', scrub: 0.6 } });
  }

  // every hero gets the spotlight grid
  $$('.hero').forEach(function (hero) {
    if (!hero.querySelector('.hero-spot')) { var sp = d.createElement('div'); sp.className = 'hero-spot'; sp.setAttribute('aria-hidden', 'true'); hero.insertBefore(sp, hero.firstChild); }
    hero.setAttribute('data-spot', '');
  });
  // inner-page hero visuals tilt toward the cursor
  if (hover) {
    $$('.hero-inner .hero-grid > :last-child').forEach(function (vis) {
      var hero = vis.closest('.hero');
      gsap.set(vis, { transformPerspective: 1200 });
      var rx = gsap.quickTo(vis, 'rotateX', { duration: 0.8, ease: 'power3.out' }), ry = gsap.quickTo(vis, 'rotateY', { duration: 0.8, ease: 'power3.out' });
      hero.addEventListener('mousemove', function (e) { var r = hero.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 8); });
      hero.addEventListener('mouseleave', function () { rx(0); ry(0); });
    });
  }

  // cursor spotlight on the hero grid (mouse only)
  $$('[data-spot]').forEach(function (spotSec) { if (!hover) return;
    var sx = gsap.quickTo(spotSec, '--mx', { duration: 0.6, ease: 'power3.out' });
    var sy = gsap.quickTo(spotSec, '--my', { duration: 0.6, ease: 'power3.out' });
    spotSec.addEventListener('mousemove', function (e) { var r = spotSec.getBoundingClientRect(); sx(e.clientX - r.left); sy(e.clientY - r.top); spotSec.classList.add('spot-on'); });
    spotSec.addEventListener('mouseleave', function () { spotSec.classList.remove('spot-on'); });
  });

  // cursor glow on cards (mouse only)
  if (hover) {
    $$('.tile, .aud-row, .plan, .vs-col, .tour-panel, .fit-card, .sec-card, .int, .fact, .setup-steps li, .uc-mini, .pp-item').forEach(function (card) {
      var g = d.createElement('span'); g.className = 'spot-glow'; g.setAttribute('aria-hidden', 'true');
      if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
      card.classList.add('has-glow'); card.appendChild(g);
      card.addEventListener('mousemove', function (e) { var r = card.getBoundingClientRect(); card.style.setProperty('--gx', (e.clientX - r.left) + 'px'); card.style.setProperty('--gy', (e.clientY - r.top) + 'px'); });
    });
  }

  // count-up numbers (facts, scores): fast, starts as soon as it enters, no width jitter
  $$('.fact b, .score-tile b').forEach(function (b) {
    var tn = b.firstChild; if (!tn || tn.nodeType !== 3) return;
    var m = tn.nodeValue.match(/^(\D*)(\d+)(.*)$/); if (!m) return;
    var pre = m[1], end = parseInt(m[2], 10), suf = m[3], o = { v: 0 };
    var r = b.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0 && window.scrollY > 0) return; // already on screen: leave it
    tn.nodeValue = pre + '0' + suf;
    gsap.to(o, { v: end, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: b, start: 'top bottom-=20', once: true }, onUpdate: function () { tn.nodeValue = pre + Math.round(o.v) + suf; } });
  });

  // before / after: rows slide in, the "without" lines get struck through
  var vs = d.querySelector('[data-vs]');
  if (vs) {
    gsap.from($$('.vs-col', vs), { opacity: 0, y: 30, duration: 0.7, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: vs, start: 'top 85%', once: true } });
    gsap.from($$('li', vs), { opacity: 0, x: -12, duration: 0.5, ease: 'power3.out', stagger: 0.06, delay: 0.2, scrollTrigger: { trigger: vs, start: 'top 85%', once: true } });
    ST.create({ trigger: vs, start: 'top 60%', once: true, onEnter: function () { vs.classList.add('is-in'); } });
    var mid = vs.querySelector('.vs-mid .mark-line');
    if (mid) gsap.fromTo(mid, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: vs, start: 'top 70%', once: true } });
  }

  // staggered lists
  $$('[data-stagger]').forEach(function (list) {
    gsap.from(list.children, { opacity: 0, x: 24, duration: 0.6, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: list, start: 'top 88%', once: true } });
  });

  // closing CTA screenshot drifts up
  var ctaShot = d.querySelector('[data-cta-shot] img');
  if (ctaShot) gsap.fromTo(ctaShot, { y: 60 }, { y: 0, ease: 'none', scrollTrigger: { trigger: ctaShot.closest('.cta-card'), start: 'top bottom', end: 'bottom 85%', scrub: 0.5 } });

  // section headlines: soft blur-in for eyebrows
  $$('.sec .eyebrow, .setup .eyebrow').forEach(function (e) {
    gsap.from(e, { opacity: 0, y: 8, filter: 'blur(4px)', duration: 0.6, ease: 'power2.out', scrollTrigger: { trigger: e, start: 'top 94%', once: true }, clearProps: 'filter' });
  });

  // Recompute after fonts/images settle (tall pages drift otherwise)
  var refresh = function () { ST.refresh(); };
  window.addEventListener('load', refresh);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(refresh);
  var ro; window.addEventListener('resize', function () { clearTimeout(ro); ro = setTimeout(refresh, 200); });
  };
  if (document.documentElement.classList.contains('intro-on')) setTimeout(init, 1450); else init();
})();
