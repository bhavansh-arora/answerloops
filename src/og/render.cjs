// Renders one 1200×630 OG image per page into src/assets/img/og/. Run: node src/og/render.cjs (after node build.mjs)
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..');
const pages = JSON.parse(fs.readFileSync(path.join(__dirname, 'pages.json'), 'utf8'));
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(ROOT, 'src/assets/fonts', f)).toString('base64');
const MARK = 'M8.6 53.4 L15 24.8 C16.4 17.6 21.8 12.9 28.8 12.9 C36.4 12.9 42.6 18.8 42.6 26.4 L42.6 42.4 C42.6 48.2 37.8 52.6 31.8 52.6 C25.9 52.6 21.2 47.9 21.2 42 C21.2 36.1 25.9 31.6 31.8 31.6 L41 31.6 C49.2 31.6 55.6 37.8 55.6 45 C55.6 49.4 53.4 52.4 50.6 54';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = (t) => `<!doctype html><html><head><style>
@font-face{font-family:IT;src:url(${font('inter-tight.woff2')});font-weight:100 900}
@font-face{font-family:IS;src:url(${font('instrument-serif-italic.woff2')});font-style:italic}
@font-face{font-family:GM;src:url(${font('geist-mono-500.woff2')})}
body{margin:0;width:1200px;height:630px;background:#021a30;color:#fff;font-family:IT;position:relative;overflow:hidden}
.g{position:absolute;inset:0;background:radial-gradient(50% 60% at 85% 25%,rgba(7,135,161,.55),transparent 70%),radial-gradient(40% 50% at 5% 100%,rgba(234,88,12,.25),transparent 70%)}
.m{position:absolute;right:-60px;bottom:-90px;width:560px;opacity:.16}
.in{position:absolute;inset:72px 80px;display:flex;flex-direction:column;justify-content:space-between}
.b{display:flex;align-items:center;gap:14px;font-size:34px;font-weight:650;letter-spacing:-1px}.b b{color:#4fd1e3;font-weight:650}
h1{text-wrap:balance;font-size:76px;line-height:1.02;letter-spacing:-3px;font-weight:650;margin:0;max-width:960px}
.k{font-family:GM;font-size:20px;letter-spacing:2px;text-transform:uppercase;color:#4fd1e3}
</style></head><body><div class="g"></div>
<svg class="m" viewBox="4 8 56 50"><path d="${MARK}" fill="none" stroke="#4fd1e3" stroke-width="3" stroke-linecap="round"/></svg>
<div class="in"><div class="b"><svg width="46" height="42" viewBox="4 8 56 50"><path d="${MARK}" fill="none" stroke="#fff" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="31.8" cy="42.4" r="3" fill="#4fd1e3"/></svg><span>answer<b>Loops</b></span></div>
<h1>${esc(t.title)}</h1><div class="k">Open-source AI support · drafted from your docs · approved by you</div></div></body></html>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const seen = new Set();
  for (const t of pages) {
    if (seen.has(t.id)) continue; seen.add(t.id);
    await p.setContent(html(t)); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(ROOT, 'src/assets/img/og', t.id + '.png') });
  }
  await b.close();
  console.log('OG images:', seen.size);
})();
