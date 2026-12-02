/* answerLoops preview — motion layer (GSAP + ScrollTrigger + Lenis). Content never depends on this file. */
(function () {
  'use strict';
  var d = document, h = d.documentElement;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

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
  // footer wordmark letters
  $$('.ftr-letters').forEach(function (el) {
    if (el.__split) return; el.__split = true;
    el.innerHTML = el.textContent.split('').map(function (c) { return '<span class="ch">' + c + '</span>'; }).join('');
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
      opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.035, delay: inHero ? 0.1 : 0,
      scrollTrigger: inHero ? null : { trigger: el, start: 'top 92%', once: true }
    });
  });

  // ---------- generic reveals: batched, ~0.5s, tight stagger, just before entering ----------
  ST.batch('[data-reveal]', {
    start: 'top 95%',
    once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05, overwrite: true }); }
  });
  // anything already in view on load (e.g. short pages, deep links)
  requestAnimationFrame(function () {
    $$('[data-reveal]').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) gsap.to(el, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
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
    gsap.fromTo(p, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', delay: 0.3 });
  });

  // ---------- answer-loop: the loop line draws as you scroll through the demo ----------
  var loopSec = d.querySelector('[data-loop]');
  if (loopSec) {
    var lp = loopSec.querySelector('.stage-loopsvg .mark-line');
    if (lp) gsap.fromTo(lp, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: loopSec.querySelector('.loop-steps'), start: 'top 70%', end: 'bottom 70%', scrub: true } });
    var conf = loopSec.querySelector('.lp-review .conf-bar i');
    if (conf) gsap.fromTo(conf, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power2.out', scrollTrigger: { trigger: '[data-loop-step="2"]', start: 'top 60%', toggleActions: 'restart none none reverse' } });
  }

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
    gsap.ticker.add(function () { rate += (target - rate) * 0.08; target += (1 - target) * 0.05; anims.forEach(function (a) { a.playbackRate = rate; }); });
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

  // ---------- footer wordmark (re-arms: replays after scrolling back up) ----------
  var fw = d.querySelector('.ftr-word');
  if (fw) {
    var chars = $$('.ch', fw), fm = fw.querySelector('.mark-line');
    var tl = gsap.timeline({ paused: true });
    tl.fromTo(chars, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.035 }, 0);
    if (fm) tl.fromTo(fm, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0);
    ST.create({ trigger: fw, start: 'top 98%', onEnter: function () { tl.restart(); }, onLeaveBack: function () { tl.pause(0); } });
  }

  // Recompute after fonts/images settle (tall pages drift otherwise)
  var refresh = function () { ST.refresh(); };
  window.addEventListener('load', refresh);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(refresh);
  var ro; window.addEventListener('resize', function () { clearTimeout(ro); ro = setTimeout(refresh, 200); });
})();
