# answerLoops redesign: what changed and why it helps

This compares the new preview site (answerloops.codebunny.net) with the current live site (answerloops.com, December 2026).

## Summary

The current site is a long Next.js landing page with docs, a blog and comparison pages linked from the footer. It explains the product well, but it shows the product through static mockups and asks visitors to read a lot before they understand it.

The redesign turns the same facts into a site visitors can **use**: they can watch an answer loop run, pick a plan, estimate their cost, and read jargon in plain English. Each main question a buyer has now gets its own page. All the copy, prices and screenshots come from answerLoops' own material. Nothing is invented, and every example is labelled.

---

## 1. Structure: one long page becomes focused pages

| Before | After | Why it helps |
|---|---|---|
| Features, website chat, dual-agent review, MCP, audiences and FAQ all sit on one homepage | Separate pages for **Home, How it works, Integrations, Pricing, Security & data, Use cases** | Visitors go straight to the question they have. Each page can rank for its own search terms. |
| Audiences are six cards on the homepage with no page behind them | **Six use-case pages** (community managers, courses & memberships, customer support, DevRel & open source, creators, forum moderators), each with examples for that audience | Each audience sees its own situation, which converts better than a generic pitch. These pages also give paid campaigns somewhere specific to land. |
| Integrations live inside the docs | A marketing **Integrations page** (channels, knowledge sources, AI providers, MCP/API) with a "one queue" hub graphic | Buyers see coverage at a glance without opening technical docs. |
| No security page: a Cycode badge in the footer, and SSO/DPA only through "contact us" | A dedicated **Security & data page** with an FAQ | Security is often what blocks larger buyers. This answers their questions before a sales call. |

## 2. The product is shown working, not described

- **Interactive answer-loop demo** (How it works and Home). The five steps run on their own: question, draft, second-AI check, team approval, posted. Visitors can click any step, and autoplay starts again after a pause. The old site used static chat mockups.
- **Threshold demo.** A slider shows which example drafts would post automatically and which would wait for a human at a given confidence level. It explains the "approved by your team" promise in a few seconds.
- **Before / after comparison.** "Without answerLoops" lines get struck through as the visitor scrolls.
- **Product screenshots** with gentle parallax, a guided product tour, and stacking cards in place of a flat feature grid.

## 3. Pricing: clearer, with tools to decide

- **One consistent set of prices.** On the live pricing page, the plan cards show $39 / $119 while the FAQ says $49 / $149 monthly. The new page has a **Monthly / Annual toggle** that shows $49 / $149 monthly and $39 / $119 billed annually everywhere. *(Please confirm these figures are current.)*
- **Plan picker.** A few questions recommend a plan and explain why.
- **Cost calculator.** Visitors estimate their monthly cost from expected reply volume, overage included.
- **Comparison table** with a sticky first column, so it stays readable on a phone.

## 4. Plain-English mode

A site-wide **plain-English toggle** explains MCP, API, SLA, self-hosting and other terms inline. The visitor's choice is remembered between pages. Community managers and creators, who are a large share of the audience, are often not technical. They no longer have to leave the page to look terms up.

## 5. Look, feel and motion

- **Dark, premium visual system** in answerLoops' own teal and navy, with self-hosted fonts (Inter Tight, Instrument Serif italic, Geist Mono).
- **Branded welcome animation** on the first visit: the logo reveals and the tagline fades in. It plays once per session.
- **Branded page-change transition.** A teal wake and a dark panel sweep across the screen, show the name of the page you're going to, then lift away. The next page is preloaded when you hover a link, so the switch is near-instant. *Latest fix:* the old page now sinks back as you leave. The new page's headline, hero and cards now animate in **after** the panel lifts. Before the fix, they finished playing underneath it, so the page change looked flat.
- **Scroll motion.** Headlines reveal word by word, a key statement lights up as you scroll, the channel row speeds up with scroll speed, counters count up, and there is ambient light and orbit graphics in otherwise empty space.
- **Animations run on the compositor:** they change only transform and opacity, so they stay smooth on mid-range laptops and phones and don't stall while the page loads.

## 6. Mobile and conversion

- A **sticky mobile CTA bar** ("Start free trial · 14 days · no card") appears once the visitor scrolls past the hero.
- There is a **single, consistent closing CTA** on every page. Buttons link straight to the trial and login pages instead of going through dub.sh first, which removes one redirect.
- Customer quote slots are built into Home and every use-case page, ready for the first testimonials.

## 7. Accessibility, robustness and SEO

- **Works with JavaScript off.** Content is visible by default, and the demo shows its final state.
- **Respects "reduce motion."** If the visitor's operating system asks for reduced motion, the welcome, the page transitions and the scroll effects switch off, and everything is shown at once.
- A skip link, labelled controls and descriptive alt text.
- **SEO.** Every page has its own title, meta description, canonical URL and **custom Open Graph image**, plus SoftwareApplication structured data with both plans' prices, a sitemap.xml and robots.txt.
- **Simple, fast stack.** Plain HTML, CSS and JS from a small build script, and WebP images. It needs no framework runtime and can be hosted almost anywhere.

## 8. Built for review

- **Notes mode:** add `?notes=1` to any URL to see numbered notes that explain each design decision.
- A **preview pack** page summarises the redesign for stakeholders.

---

## What the current site has that the preview doesn't yet

To be fair, the live site still has things this preview doesn't recreate:
- the **blog** (15 posts)
- the **changelog** and **About** page
- the **docs** site
- **12 "vs" comparison pages** and the resource pages (dual-agent, self-hosted, MCP and so on)

These are valuable for SEO and should be kept or carried over when the redesign goes live. The redesign replaces the marketing front end, not the content library.

## Items for the client to confirm

These are customer quotes and logos, the GitHub star count, the "Talk to us" booking link, the scan scores on the Security page, the example questions and scores (labelled as illustrations), the prices, and UTM tracking on the CTAs. The README has the full list.
