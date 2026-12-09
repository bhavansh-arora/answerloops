// answerLoops preview site — static build.
// Reads src/ (pages, partials, data, assets) and writes the finished site to the repo root.
// Usage: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, 'src');
const read = (p) => fs.readFileSync(path.join(SRC, p), 'utf8');
const json = (p) => JSON.parse(read(p));

const site = json('site.json');
const icons = json('icons.json');
const terms = json('terms.json');
const usecases = json('usecases.json');
const BUILD = Date.now().toString(36);

// ---------- helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const extraIcons = {
  email: '<path d="M3 5.5h18v13H3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m3.5 6 8.5 7 8.5-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  widget: '<path d="M4 4.5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9" cy="10" r="1.2" fill="currentColor"/><circle cx="12" cy="10" r="1.2" fill="currentColor"/><circle cx="15" cy="10" r="1.2" fill="currentColor"/>',
  files: '<path d="M6 3h8l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 3v4h4M9 12h6M9 16h6" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  arrow: '<path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m8.8 12 2.2 2.2 4.4-4.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  server: '<rect x="4" y="4" width="16" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13" width="16" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8" cy="7.5" r="1" fill="currentColor"/><circle cx="8" cy="16.5" r="1" fill="currentColor"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  bug: '<path d="M8 9a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 9v9M4 13h4M16 13h4M5 7l3 2M19 7l-3 2M5 19l3-2M19 19l-3-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  globe: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18" stroke="currentColor" stroke-width="1.8"/>',
  chat: '<path d="M4 5h16v11H10l-4 3.5V16H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  x: '<path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  inbox: '<path d="M3 13.5 5.5 5h13l2.5 8.5V19H3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 13.5h5l1.5 2.5h5l1.5-2.5h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  chart: '<path d="M4 20V4M4 20h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="m7.5 15 4-4.5 3 3L20 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  flask: '<path d="M9.5 3h5M10 3v6.2L4.8 18.4A1.7 1.7 0 0 0 6.3 21h11.4a1.7 1.7 0 0 0 1.5-2.6L14 9.2V3M7.4 14h9.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  plug: '<path d="M9 3v5M15 3v5M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0zM12 17v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  users: '<circle cx="9" cy="8.5" r="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 5.2a3.4 3.4 0 0 1 0 6.6M18 14.8c2 .6 3.2 2.4 3.5 5.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  clock: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  gap: '<path d="M4 6h7M4 12h4M4 18h7M14 6h6M16 12h4M14 18h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M10.5 10.5 13 13.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
};

function icon(name, cls = 'ico') {
  if (icons[name]) return `<svg class="${cls} ico-brand" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="${icons[name]}"/></svg>`;
  if (extraIcons[name]) return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${extraIcons[name]}</svg>`;
  throw new Error('Unknown icon ' + name);
}

const MARK_PATH = 'M8.6 53.4 L15 24.8 C16.4 17.6 21.8 12.9 28.8 12.9 C36.4 12.9 42.6 18.8 42.6 26.4 L42.6 42.4 C42.6 48.2 37.8 52.6 31.8 52.6 C25.9 52.6 21.2 47.9 21.2 42 C21.2 36.1 25.9 31.6 31.8 31.6 L41 31.6 C49.2 31.6 55.6 37.8 55.6 45 C55.6 49.4 53.4 52.4 50.6 54';
function mark(cls = 'mark') {
  return `<svg class="${cls}" viewBox="4 8 56 50" aria-hidden="true" focusable="false"><path class="mark-line" d="${MARK_PATH}" pathLength="1"/><circle class="mark-dot" cx="31.8" cy="42.4" r="3"/></svg>`;
}

function term(key) {
  const t = terms[key];
  if (!t) throw new Error('Unknown term ' + key);
  return `<span class="term"><span class="term-word">${t.word}</span><span class="term-plain"> (${t.plain})</span></span>`;
}

// ---------- templating ----------
function render(tpl, vars, depth = 0) {
  if (depth > 8) throw new Error('Partial recursion');
  let out = tpl.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, name) => render(read(`partials/${name}.html`), vars, depth + 1));
  out = out.replace(/\{\{icon:([\w-]+)(?::([\w-]+))?\}\}/g, (_, n, c) => icon(n, c ? `ico ${c}` : 'ico'));
  out = out.replace(/\{\{term:([\w-]+)\}\}/g, (_, k) => term(k));
  out = out.replace(/\{\{mark(?::([\w-]+))?\}\}/g, (_, c) => mark(c ? `mark ${c}` : 'mark'));
  out = out.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  return out;
}

function parsePage(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const m = raw.match(/^<!--meta\s*([\s\S]*?)-->\s*/);
  if (!m) throw new Error('Missing meta in ' + file);
  return { meta: JSON.parse(m[1]), body: raw.slice(m[0].length) };
}

const navKeys = ['home', 'how', 'integrations', 'usecases', 'pricing', 'security'];

function pageVars(meta) {
  const url = meta.out === 'index.html' ? '/' : '/' + meta.out.replace(/index\.html$/, '');
  const v = {
    ...site,
    ...meta,
    build: BUILD,
    canonical: site.origin + url,
    ogImage: `${site.origin}/assets/img/og/${meta.og || 'home'}.png`,
    robots: meta.noindex ? 'noindex, nofollow' : 'index, follow',
    bodyClass: meta.bodyClass || '',
    schema: meta.schema || '',
    year: new Date().getFullYear()
  };
  for (const k of navKeys) v['cur_' + k] = meta.nav === k ? ' aria-current="page"' : '';
  return v;
}

// ---------- pages ----------
const pages = [];
const walk = (dir) => {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (f.endsWith('.html')) pages.push(parsePage(p));
  }
};
walk(path.join(SRC, 'pages'));

// Use-case pages are generated from data + one template
const ucTpl = read('templates/usecase.html');
for (const uc of usecases) {
  const others = usecases.filter((o) => o.slug !== uc.slug).map((o) => `<a class="uc-mini" href="/use-cases/${o.slug}.html"><span class="mono">${esc(o.kicker)}</span><strong>${esc(o.short)}</strong>${icon('arrow')}</a>`).join('');
  const questions = uc.questions.map((q) => `<li class="q-chip" data-reveal>${esc(q)}</li>`).join('');
  const fits = uc.fits.map((f, i) => `<article class="fit-card" data-reveal><span class="fit-num mono">0${i + 1}</span><h3>${f.h}</h3><p>${f.p}</p></article>`).join('');
  const chans = uc.channels.map((c) => `<span class="chan-pill">${icon(c.icon)}${esc(c.name)}</span>`).join('');
  const reads = uc.reads.map((r) => `<a class="read-link" href="${r.url}" rel="noopener">${esc(r.t)}${icon('ext')}</a>`).join('');
  const body = ucTpl
    .replace('{{uc_questions}}', questions)
    .replace('{{uc_fits}}', fits)
    .replace('{{uc_channels}}', chans)
    .replace('{{uc_others}}', others)
    .replace('{{uc_reads}}', reads);
  pages.push({
    meta: {
      out: `use-cases/${uc.slug}.html`,
      title: uc.seoTitle,
      description: uc.seoDescription,
      nav: 'usecases',
      og: 'uc-' + uc.slug,
      ogTitle: uc.ogTitle,
      bodyClass: 'page-uc theme-' + uc.theme,
      uc_initial: uc.chatUser[0].toUpperCase(),
      ...Object.fromEntries(Object.entries(uc).filter(([, v]) => typeof v === 'string').map(([k, v]) => ['uc_' + k, v]))
    },
    body
  });
}

// ---------- output ----------
const manifestPath = path.join(ROOT, '.build-manifest.json');
const old = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : [];
for (const f of old) { const p = path.join(ROOT, f); if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true }); }
const written = [];
const write = (rel, data) => {
  const p = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, data);
  written.push(rel);
};

// ---------- decorative graphics (aria-hidden, no content claims) ----------
function orbit(side) {
  const core = side === 'l' ? '<span class="do-q">?</span>' : mark('do-mark');
  const chips = side === 'l'
    ? ['Discord', 'Forum', 'Email']
    : ['Cited', 'Checked', 'Approved'];
  return `<span class="deco deco-orbit deco-${side}" aria-hidden="true"><span class="do-ring r1"></span><span class="do-ring r2"></span><span class="do-ring r3"></span>` +
    `<span class="do-arm a1"><i></i></span><span class="do-arm a2"><i></i></span><span class="do-core">${core}</span>` +
    chips.map((c, i) => `<span class="do-chip c${i + 1}">${c}</span>`).join('') + `</span>`;
}
function decorate(body, meta) {
  // centered section heads get a question orbit on the left and an answer orbit on the right
  body = body.replace(/<div class="sec-head center">/g, `<div class="sec-head center">${orbit('l')}${orbit('r')}`);
  // big statements get a slow loop graphic in the empty space beside them
  body = body.replace(/(<p class="statement[^"]*"[^>]*>[\s\S]*?<\/p>)/g, `$1<span class="deco deco-loop" aria-hidden="true"><span class="dl-glow"></span>${mark('dl-mark')}<span class="dl-arm"><i></i></span><span class="dl-arm dl-arm2"><i></i></span></span>`);
  // FAQ: fill the empty column under the heading with a help card
  if (meta.out !== 'security.html') {
    body = body.replace(/(<div class="wrap faq-grid">\s*<div>)([\s\S]*?)(<\/div>\s*<div class="faq")/, (m, a, inner, c) => a + inner +
      `<div class="faq-help" data-reveal><div class="fh-chat" aria-hidden="true"><span class="fh-av">{{mark}}</span><span class="fh-bubble"><i></i><i></i><i></i></span></div>` +
      `<p class="fh-h">Still have a question?</p><p class="fh-p">Ask the answerLoops team, or search the documentation.</p>` +
      `<div class="fh-links"><a class="textlink" href="mailto:{{contactEmail}}">{{contactEmail}} {{icon:arrow}}</a><a class="textlink" href="{{docsUrl}}">Read the docs {{icon:arrow}}</a></div></div>` + c);
  }
  // integrations: a hub tile fills the last row of the channel grid
  body = body.replace(/(<div class="int-grid"[^>]*>)/, `$1<div class="int-hub" data-reveal><div class="ih-copy"><p class="eyebrow">One queue</p><p class="ih-h">Nine channels in. One reviewed answer out.</p><p class="ih-p">Whichever channel a question arrives from, it becomes a ticket in the same queue for your team.</p></div>` +
    `<div class="ih-vis" aria-hidden="true"><div class="ih-ins">${['Discord', 'Slack', 'Discourse', 'Email', '+ 5 more'].map((c) => `<span class="ih-chip">${c}</span>`).join('')}</div>` +
    `<span class="ih-lw"><svg class="ih-lines" viewBox="0 0 90 200">${[20, 60, 100, 140, 180].map((y, i) => `<path d="M0 ${y} C45 ${y} 45 100 90 100"/>`).join('')}</svg></span>` +
    `<div class="ih-node">${mark('ih-mark')}</div><span class="ih-out"><i></i></span><span class="ih-chip ih-team">Your team</span></div></div>`);
  // every hero gets slow drifting light
  body = body.replace(/(<section class="hero[^"]*"[^>]*>)/, '$1<div class="hero-aurora" aria-hidden="true"><i></i><i></i><i></i></div>');
  return body;
}

const layout = read('partials/layout.html');
const ogList = [];
for (const { meta, body } of pages) {
  const vars = pageVars(meta);
  vars.content = render(decorate(body, meta), vars);
  let html = render(layout, vars);
  // no one-word last lines: bind the last two words of headings and statements
  html = html.replace(/(<(?:h1|h2|h3|p class="statement[^"]*")[^>]*>)([\s\S]*?)(<\/(?:h1|h2|h3|p)>)/g, (m, open, inner, close) => {
    const parts = inner.split(/(<[^>]+>)/);
    for (let i = parts.length - 1; i >= 0; i--) {
      if (parts[i].startsWith('<')) continue;
      const t = parts[i].replace(/\s+$/, '');
      const k = t.lastIndexOf(' ');
      if (k > 0) { parts[i] = t.slice(0, k) + '\u00a0' + parts[i].slice(k + 1); break; }
    }
    return open + parts.join('') + close;
  });
  const leftover = html.match(/\{\{[^}]+\}\}/g);
  if (leftover) throw new Error(`Unresolved tokens in ${meta.out}: ${[...new Set(leftover)].join(', ')}`);
  write(meta.out, html);
  if (!meta.noindex) ogList.push({ id: meta.og || 'home', title: meta.ogTitle || meta.title, kicker: meta.ogKicker || '' });
}

// assets
const copyDir = (from, to) => {
  for (const f of fs.readdirSync(from)) {
    const a = path.join(from, f), b = path.join(to, f);
    if (fs.statSync(a).isDirectory()) copyDir(a, b);
    else { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); }
  }
};
copyDir(path.join(SRC, 'assets'), path.join(ROOT, 'assets'));
written.push('assets');

// sitemap + robots
const indexable = pages.filter((p) => !p.meta.noindex && p.meta.out !== '404.html');
const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map((p) => `  <url><loc>${pageVars(p.meta).canonical}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /preview-pack.html\n\nSitemap: ${site.origin}/sitemap.xml\n`);
write('.nojekyll', '');
if (!fs.existsSync(path.join(ROOT, 'CNAME'))) fs.writeFileSync(path.join(ROOT, 'CNAME'), new URL(site.origin).host + '\n');
fs.writeFileSync(path.join(SRC, 'og', 'pages.json'), JSON.stringify(ogList, null, 2));

fs.writeFileSync(manifestPath, JSON.stringify(written, null, 2));
console.log(`Built ${pages.length} pages → repo root (build ${BUILD})`);
