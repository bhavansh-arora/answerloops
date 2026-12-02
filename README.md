# answerLoops — preview redesign

A concept redesign of [answerloops.com](https://answerloops.com) by Code Bunny. It is a static multi-page site built from the client's own copy, screenshots, pricing and docs.

**Live preview:** https://answerloops.codebunny.net · **Preview pack:** `/preview-pack.html` · **Design notes:** add `?notes=1` to any URL

## Pages
| Page | File |
|---|---|
| Home | `index.html` |
| How it works | `how-it-works.html` |
| Integrations | `integrations.html` |
| Pricing (plan picker, calculator, comparison) | `pricing.html` |
| Security & data | `security.html` |
| Use cases hub + 6 audience pages | `use-cases/` |
| Preview pack (noindex) | `preview-pack.html` |

## Build
```bash
node build.mjs            # src/ → repo root (pages, assets, sitemap.xml, robots.txt, .nojekyll)
node src/og/render.cjs    # optional: regenerate OG images (needs Playwright), then build again
```
- `src/site.json`: URLs (trial, login, talk-to-us, docs, GitHub) and the canonical origin
- `src/pages/`: pages (meta JSON at the top of each file)
- `src/partials/`: header, footer, plans, calculator, CTA
- `src/usecases.json` + `src/templates/usecase.html`: the six audience pages
- `src/terms.json`: plain-English explanations for MCP, API, SLA and the other technical terms
- `src/assets/css/main.css`: design tokens at the top
- `src/assets/js/site.js`: menu, plain-English toggle, pricing toggle, calculator, plan picker, threshold demo, answer-loop demo and notes mode
- `src/assets/js/motion.js`: GSAP, ScrollTrigger and Lenis (vendored in `assets/vendor`)

Stack: plain HTML, CSS and JS. Fonts are self-hosted (Inter Tight, Instrument Serif italic, Geist Mono). Images are WebP from the answerLoops repo. Every page works with JavaScript off and with reduced motion: content is visible by default, and the loop demo shows its final state.

## Content for the client to confirm
Nothing on the site is invented. These items need Nathan's input:
1. **Customer quotes and logos.** There are dashed placeholder slots on Home (2) and on each use-case page (1 each). Each is labelled "Your first customer quote goes here".
2. **GitHub star count.** We left it out rather than guess. It can be added as a live badge.
3. **"Talk to us" link.** It currently opens an email to hello@answerloops.com. The real booking link sits behind dub.sh/talk-to-us and we couldn't resolve it.
4. **Scan scores (94 overall, Design 100, Security 100).** These appear on the Security page and in the preview pack. Please confirm which scanner they come from and whether to show them publicly.
5. **Example questions and chat snippets on the use-case pages.** We wrote these to illustrate each audience; they are labelled as examples. The Discord/LiPo and RoverKit widget examples come from answerLoops' own mockups.
6. **Example draft scores (94 / 81 / 58%)** in the threshold demo. These are labelled "for illustration".
7. **Answers flagged when docs change.** The brief mentioned this, but we could only verify *visitor* flags (wrong or out of date, grouped by article, Pro). The site claims only that.
8. **Pricing.** The figures come from the live pricing page: $49/$149 monthly and $39/$119 billed annually. Please confirm they are current.
9. **CTA tracking.** Buttons link straight to `app.answerloops.com/start-trial` and `/login` instead of dub.sh. Add UTM parameters if you need attribution.
