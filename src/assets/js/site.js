/* answerLoops preview — site behaviour (no dependencies). */
(function () {
  'use strict';
  var d = document, h = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) h.classList.add('reduced');
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };

  /* ---------- header: solid after scroll, hides on scroll down ---------- */
  var hdr = $('[data-hdr]'), mbar = $('[data-mbar]');
  var lastY = window.scrollY, ticking = false;
  function onScroll() {
    var y = window.scrollY;
    if (hdr) {
      hdr.classList.toggle('is-solid', y > 24);
      if (!h.classList.contains('menu-open')) {
        if (y > lastY + 6 && y > 320) hdr.classList.add('is-hidden');
        else if (y < lastY - 6 || y < 320) hdr.classList.remove('is-hidden');
      }
    }
    if (mbar) {
      var nearEnd = (window.innerHeight + y) > (d.documentElement.scrollHeight - 260);
      mbar.classList.toggle('is-on', y > window.innerHeight * 0.6 && !nearEnd);
    }
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window) {
    var vis = new Set();
    var endIO = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); }); h.classList.toggle('mbar-off', vis.size > 0); });
    $$('.cta-band, .ftr').forEach(function (el) { endIO.observe(el); });
  }

  /* ---------- full-screen mobile menu ---------- */
  var burger = $('[data-burger]'), menu = $('[data-mmenu]');
  var kbOpen = false;
  function setMenu(open) {
    if (!menu || !burger) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    h.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      if (window.__lenis) window.__lenis.stop();
      if (kbOpen) { var first = $('a', menu); if (first) first.focus(); }
    } else {
      menu.hidden = true;
      if (window.__lenis) window.__lenis.start();
    }
  }
  if (burger) {
    burger.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') kbOpen = true; });
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); kbOpen = false; });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && h.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1100 && h.classList.contains('menu-open')) setMenu(false); });
  }

  /* ---------- desktop dropdown: keyboard / touch ---------- */
  $$('[data-drop]').forEach(function (drop) {
    drop.addEventListener('keydown', function (e) { if (e.key === 'Escape') { drop.classList.remove('is-open'); $('a', drop).focus(); } });
    drop.addEventListener('focusout', function (e) { if (!drop.contains(e.relatedTarget)) drop.classList.remove('is-open'); });
  });

  /* ---------- plain-English toggle ---------- */
  function setPlain(on) {
    h.classList.toggle('plain-on', on);
    $$('[data-plain-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    store.set('al-plain', on ? '1' : '0');
    if (window.ScrollTrigger) setTimeout(function () { window.ScrollTrigger.refresh(); }, 50);
  }
  $$('[data-plain-toggle]').forEach(function (b) {
    b.addEventListener('click', function () { setPlain(!h.classList.contains('plain-on')); });
  });
  setPlain(h.classList.contains('plain-on'));

  /* ---------- pricing: monthly / annual ---------- */
  var billBtns = $$('[data-bill]');
  function setBill(mode) {
    billBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-bill') === mode ? 'true' : 'false'); });
    $$('[data-price-m]').forEach(function (el) { el.textContent = el.getAttribute(mode === 'annual' ? 'data-price-a' : 'data-price-m'); });
    $$('[data-sub-m]').forEach(function (el) { el.textContent = el.getAttribute(mode === 'annual' ? 'data-sub-a' : 'data-sub-m'); });
    store.set('al-bill', mode);
    d.dispatchEvent(new CustomEvent('al:bill', { detail: mode }));
  }
  billBtns.forEach(function (b) { b.addEventListener('click', function () { setBill(b.getAttribute('data-bill')); }); });
  if (billBtns.length) setBill(store.get('al-bill') || 'annual');
  function billMode() { var p = $('[data-bill][aria-pressed="true"]'); return p ? p.getAttribute('data-bill') : 'annual'; }

  /* ---------- hours-saved calculator ---------- */
  $$('[data-calc]').forEach(function (root) {
    var inputs = {};
    $$('[data-in]', root).forEach(function (el) {
      var k = el.getAttribute('data-in');
      (inputs[k] = inputs[k] || []).push(el);
      el.addEventListener('input', function () {
        inputs[k].forEach(function (o) { if (o !== el) o.value = el.value; });
        calc();
      });
    });
    function val(k) { var el = inputs[k] && inputs[k][0]; var v = el ? parseFloat(el.value) : 0; return isFinite(v) ? Math.max(0, v) : 0; }
    function out(k, v) { $$('[data-out="' + k + '"]', root).forEach(function (el) { el.textContent = v; }); }
    function calc() {
      var q = val('q'), mins = val('mins'), cover = Math.min(val('cover'), 100) / 100, review = val('review'), rate = val('rate');
      var perMonth = q * 52 / 12;
      var drafts = perMonth * cover;
      var savedMin = drafts * Math.max(mins - review, 0);
      var hours = savedMin / 60;
      out('hours', hours >= 10 ? fmt(hours) : (Math.round(hours * 10) / 10).toString());
      out('perMonth', fmt(perMonth));
      out('drafts', fmt(drafts));
      out('manual', fmt(perMonth - drafts));
      out('weekly', (Math.round(hours / (52 / 12) * 10) / 10).toString());
      out('value', rate ? '$' + fmt(hours * rate) : '—');
      var plan, why;
      if (drafts <= 500) { plan = 'Standard'; why = 'About ' + fmt(drafts) + ' drafts a month sits inside Standard’s included AI usage (roughly 500 replies’ worth).'; }
      else if (drafts <= 3000) { plan = 'Pro'; why = 'About ' + fmt(drafts) + ' drafts a month is more than Standard covers. Pro includes roughly 3,000.'; }
      else { plan = 'Pro + your own AI key, or Enterprise'; why = 'At about ' + fmt(drafts) + ' drafts a month, connect your own AI provider (no limit, you pay them directly) or ask about Enterprise (unlimited).'; }
      out('plan', plan); out('planWhy', why);
      var link = $('[data-calc-link]', root);
      if (link) link.setAttribute('href', '/pricing.html?q=' + encodeURIComponent(Math.round(perMonth)) + '#picker');
    }
    calc();
  });

  /* ---------- "which plan fits" picker ---------- */
  $$('[data-picker]').forEach(function (root) {
    var params = new URLSearchParams(location.search);
    var preQ = parseInt(params.get('q'), 10);
    if (preQ) {
      var vol = preQ <= 500 ? 'low' : preQ <= 3000 ? 'mid' : 'high';
      var r = $('input[name="vol"][value="' + vol + '"]', root); if (r) r.checked = true;
    }
    var plans = {
      self: { name: 'Self-hosted (free)', m: '$0', a: '$0', note: 'You run it on your own server. You cover hosting and AI costs.' },
      std: { name: 'Standard', m: '$49/mo', a: '$39/mo billed annually ($468/yr)', note: '' },
      pro: { name: 'Pro', m: '$149/mo', a: '$119/mo billed annually ($1,428/yr)', note: '' },
      ent: { name: 'Enterprise', m: 'Custom pricing', a: 'Custom pricing', note: '' }
    };
    var limits = {
      std: ['Around 500 AI replies a month', 'Standard includes AI usage for roughly 500 replies. When it runs out, automatic replies pause until next month — new questions still reach your team’s queue. Connect your own AI account (OpenAI, Anthropic and others) to remove the limit; you then pay that provider directly.'],
      pro: ['Around 3,000 AI replies a month', 'Past 3,000 automatic replies, Pro keeps going at $5 per extra 100. Only replies that post on their own count — drafts your team approves or edits don’t.'],
      ent: ['No reply limit', 'Unlimited AI replies with no overage charges, plus local or custom models such as Ollama or vLLM.'],
      self: ['No answerLoops limit', 'The open-source edition has no reply limit. You pay your own hosting and AI provider.']
    };
    function update() {
      var vol = ($('input[name="vol"]:checked', root) || {}).value || 'low';
      var self = ($('input[name="host"]:checked', root) || {}).value === 'self';
      var needs = $$('input[name="need"]:checked', root).map(function (i) { return i.value; });
      var entNeeds = needs.filter(function (n) { return /^ent-/.test(n); });
      var proNeeds = needs.filter(function (n) { return /^pro-/.test(n); });
      var key = 'std', why = [];
      if (self) { key = 'self'; why.push('You want to run it on your own infrastructure — the open-source edition is free under AGPL-3.0, with every feature unlocked.'); }
      else {
        if (entNeeds.length) { key = 'ent'; why.push('You picked ' + entNeeds.length + ' Enterprise-only need' + (entNeeds.length > 1 ? 's' : '') + ': ' + entNeeds.map(label).join(', ') + '.'); }
        else if (vol === 'high') { key = 'ent'; why.push('More than 3,000 questions a month: Enterprise has no reply limit. Pro with your own AI key is the other option.'); }
        else if (vol === 'mid' || proNeeds.length) {
          key = 'pro';
          if (vol === 'mid') why.push('500–3,000 questions a month fits Pro’s roughly 3,000 included replies.');
          if (proNeeds.length) why.push('You need ' + proNeeds.map(label).join(', ') + ' — Pro features.');
        } else { why.push('Under 500 questions a month fits Standard’s included usage.'); why.push('Every channel, the website widget, MCP and API access are already included.'); }
      }
      var p = plans[key], mode = billMode();
      $('[data-pick-plan]', root).textContent = p.name;
      $('[data-pick-price]', root).textContent = mode === 'annual' ? p.a : p.m;
      $('[data-pick-why]', root).innerHTML = why.map(function (w) { return '<li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + w + '</span></li>'; }).join('');
      $('[data-limit-h]', root).textContent = limits[key][0];
      $('[data-limit-p]', root).textContent = limits[key][1];
      var cta = $('[data-pick-cta]', root);
      if (cta) {
        if (key === 'self') { cta.textContent = 'Read the self-hosting guide'; cta.href = cta.getAttribute('data-self'); }
        else if (key === 'ent') { cta.textContent = 'Talk to us about Enterprise'; cta.href = cta.getAttribute('data-talk'); }
        else { cta.textContent = 'Start your 14-day free trial'; cta.href = cta.getAttribute('data-trial'); }
      }
    }
    function label(v) { var i = $('input[value="' + v + '"]', root); return i ? i.getAttribute('data-label') : v; }
    root.addEventListener('change', update);
    d.addEventListener('al:bill', update);
    update();
  });

  /* ---------- confidence threshold demo ---------- */
  $$('[data-thresh]').forEach(function (root) {
    var range = $('input[type="range"]', root), outEl = $('[data-thresh-val]', root);
    function upd() {
      var t = parseInt(range.value, 10);
      outEl.textContent = t + '%';
      $$('[data-score]', root).forEach(function (li) {
        var s = parseInt(li.getAttribute('data-score'), 10), auto = s >= t;
        li.classList.toggle('auto', auto); li.classList.toggle('held', !auto);
        $('.route', li).textContent = auto ? '✓ Posts automatically (if auto-reply is on)' : '→ Waits for your team';
      });
    }
    range.addEventListener('input', upd); upd();
  });

  /* ---------- hero mini-loop (cycles states) ---------- */
  var hv = $('[data-hv]');
  if (hv && !reduced) {
    var st = 0;
    var steps = { 1: 1800, 2: 1800, 3: 4200 };
    st = 3;
    var next = function () { st = st === 3 ? 1 : st + 1; hv.setAttribute('data-hv', st); setTimeout(next, steps[st]); };
    hv.setAttribute('data-hv', '3'); setTimeout(next, 4200);
  }

  /* ---------- answer-loop demo: plays by itself while in view; click a step to jump ---------- */
  var stage = $('[data-stage]');
  if (stage) {
    var loopSecEl = stage.closest('[data-loop]') || d.body;
    var stepEls = $$('[data-loop-step]');
    var rail = $$('[data-rail]', stage);
    var cur = 0, timer = null, held = false, inView = false, DUR = 3800;
    var setStep = function (n) {
      cur = n;
      stage.setAttribute('data-step', n);
      stepEls.forEach(function (el, i) { el.classList.toggle('is-active', i === n); el.setAttribute('aria-pressed', i === n ? 'true' : 'false'); });
      rail.forEach(function (el) { el.classList.toggle('done', parseInt(el.getAttribute('data-rail'), 10) <= n); });
      stage.classList.toggle('pulse-approve', false);
      if (n === 3) { stage.classList.add('pulse-approve'); setTimeout(function () { stage.classList.toggle('pulse-approve', false); }, 900); }
    };
    var tick = function () {
      clearTimeout(timer);
      loopSecEl.classList.toggle('ticking', false);
      if (reduced || held || !inView) return;
      void loopSecEl.offsetWidth;
      loopSecEl.classList.add('ticking');
      timer = setTimeout(function () { setStep((cur + 1) % stepEls.length); tick(); }, DUR);
    };
    window.__setLoopStep = setStep;
    setStep(reduced ? 4 : 0);
    stepEls.forEach(function (el, i) {
      el.addEventListener('click', function () { held = true; setStep(i); tick(); clearTimeout(window.__loopResume); window.__loopResume = setTimeout(function () { held = false; tick(); }, 7000); });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; tick(); }, { threshold: 0.35 }).observe(loopSecEl);
    }
  }

  /* ---------- product tour tabs ---------- */
  $$('[data-tour]').forEach(function (tour) {
    var tabs = $$('[role="tab"]', tour), panels = $$('[role="tabpanel"]', tour);
    var show = function (i, focus) {
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i ? 'true' : 'false'); t.tabIndex = j === i ? 0 : -1; });
      panels.forEach(function (p, j) { p.classList.toggle('is-on', j === i); });
      if (focus) tabs[i].focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show((i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length, true); }
      });
    });
    show(0);
    var warm = function () { $$('img', tour).forEach(function (im) { im.loading = 'eager'; }); };
    if (d.readyState === 'complete') warm(); else window.addEventListener('load', warm);
  });

  /* ---------- decorative graphics fade in when they come into view ---------- */
  var decos = $$('.deco');
  if (decos.length) {
    if ('IntersectionObserver' in window) {
      var dio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); dio.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
      decos.forEach(function (el) { dio.observe(el); });
    } else decos.forEach(function (el) { el.classList.add('is-in'); });
  }
  // ih-lines: a light pulse travels each incoming line
  $$('.ih-lines path').forEach(function (path, i) {
    var dot = d.createElement('span'); dot.className = 'ih-pulse'; dot.style.offsetPath = 'path("' + path.getAttribute('d') + '")';
    dot.style.animationDelay = (-i * 0.48) + 's';
    path.closest('.ih-lw').appendChild(dot);
  });

  /* ---------- page transitions: curtain covers, next page uncovers ---------- */
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download') || reduced) return;
    var u; try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (u.origin !== location.origin) return;
    if (u.pathname === location.pathname && u.search === location.search) return;
    if (/\.(png|webp|svg|xml|txt|pdf|jpg)$/i.test(u.pathname)) return;
    e.preventDefault();
    if (h.classList.contains('pt-out')) return;
    var names = { '/': 'Home', '/index.html': 'Home', '/how-it-works.html': 'How it works', '/integrations.html': 'Integrations', '/pricing.html': 'Pricing', '/security.html': 'Security & data', '/use-cases/': 'Use cases', '/use-cases/index.html': 'Use cases', '/use-cases.html': 'Use cases', '/preview-pack.html': 'Preview pack',
      '/use-cases/community-managers.html': 'Community managers', '/use-cases/courses-memberships.html': 'Courses & memberships', '/use-cases/support-teams.html': 'Customer support', '/use-cases/devrel-open-source.html': 'DevRel & open source', '/use-cases/creators.html': 'Creators', '/use-cases/forum-moderators.html': 'Forum moderators' };
    var name = names[u.pathname] || (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 32) || 'answerLoops';
    var pg = d.querySelector('[data-ct-page]'); if (pg) pg.textContent = name;
    try { sessionStorage.setItem('al-pt', '1'); sessionStorage.setItem('al-pt-name', name); } catch (err) {}
    h.classList.remove('pt-in'); h.classList.add('pt-out');
    setTimeout(function () { location.href = u.href; }, 1050);
    clearTimeout(window.__ptSafe);
    window.__ptSafe = setTimeout(clearCurtain, 6000); // navigation cancelled or very slow: never leave the page covered
  });
  function clearCurtain() { h.classList.remove('pt-out'); h.classList.remove('pt-in'); }
  window.addEventListener('pageshow', function (e) { if (e.persisted) { clearTimeout(window.__ptSafe); clearCurtain(); } });
  // warm the next page on hover / touch so the hand-off is near-instant
  var warmed = {};
  var warmLink = function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var u; try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (u.origin !== location.origin || u.pathname === location.pathname || warmed[u.pathname]) return;
    warmed[u.pathname] = 1;
    var l = d.createElement('link'); l.rel = 'prefetch'; l.href = u.pathname; d.head.appendChild(l);
  };
  d.addEventListener('mouseover', warmLink, { passive: true });
  d.addEventListener('touchstart', warmLink, { passive: true });

  /* ---------- notes mode (?notes=1) ---------- */
  if (h.classList.contains('notes-on')) {
    var banner = $('[data-notes-banner]'); if (banner) banner.hidden = false;
    $$('[data-note]').forEach(function (el, i) {
      var pin = d.createElement('div');
      pin.className = 'note-pin';
      pin.innerHTML = '<button type="button" aria-expanded="false" aria-label="Design note ' + (i + 1) + '">' + (i + 1) + '</button><div class="note-pop" role="note"><b>Note ' + (i + 1) + '</b></div>';
      $('.note-pop', pin).appendChild(d.createTextNode(el.getAttribute('data-note')));
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      pin.style.left = '8px'; pin.style.top = '8px';
      el.appendChild(pin);
      var btn = $('button', pin);
      btn.addEventListener('click', function (e) { e.stopPropagation(); var o = pin.classList.toggle('open'); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    });
    d.addEventListener('click', function () { $$('.note-pin.open').forEach(function (p) { p.classList.remove('open'); }); });
    $$('a[href^="/"]').forEach(function (a) {
      var href = a.getAttribute('href');
      if (href.indexOf('notes=1') === -1 && !/\.(png|webp|svg|xml|txt)$/.test(href)) {
        var parts = href.split('#');
        a.setAttribute('href', parts[0] + (parts[0].indexOf('?') > -1 ? '&' : '?') + 'notes=1' + (parts[1] ? '#' + parts[1] : ''));
      }
    });
  }

  /* ---------- year-agnostic: copy buttons etc. (none) ---------- */
})();
