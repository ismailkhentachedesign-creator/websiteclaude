# Ismail Khentache — website plan (Phase 0)

Goal: turn Gulf tech and real-estate founders into inbound project requests.
Stack: Astro + TypeScript + plain CSS tokens, static output, Vercel or Netlify.

---

## 1. Decisions I need from you

| # | Decision | My recommendation |
|---|---|---|
| D1 | **Headline weight.** The `typography` skill caps weights at 3 and never above 700. You asked for Alexandria 800/900. | Use **400 / 500 / 800** across the site. 800 only on display headlines ≥ 2rem; drop 900. This keeps the bold PDF look and still meets the 3-weight rule. Logged as an exception in `.ux-profile.md`. |
| D2 | **Red button contrast.** `#F5F5F5` text on `#ED1C24` measures **4.0:1**, which fails AA (4.5:1) for 16px labels. | Keep `#ED1C24` for the brand marks (rectangles, rules, focus). Fill the primary button with a slightly deeper **`#D41920`** (4.8:1 with white text). It looks the same at a glance. |
| D3 | **Input borders.** The hairline `#262626` is 1.3:1 on the canvas. WCAG 1.4.11 needs 3:1 for form-field edges. | Hairline stays for rules and dividers. Form fields get **`#6B6B6B`** borders (3.7:1). |
| D4 | **Project images.** The PDF pages are flat 1920×1080 renders. | Best: send the original mockup exports (JPG/PNG) for each project. Fallback: I render the PDF pages to images, which gives lower quality and text baked into the image. |
| D5 | **Form endpoint.** | Send me your Formspree form ID (`https://formspree.io/f/xxxx`). I'll build against a placeholder until then. |
| D6 | **Domain.** Needed for canonical URLs, hreflang, sitemap and OG. | Tell me the domain, or I'll use a placeholder `TODO_DOMAIN`. |
| D7 | **Portrait.** `assets/retrato-cinematográfico.png` (5 MB). | Use it on About (as AVIF/WebP, around 150 KB). |

Also note: the `setup-ui-ux-skills` skill **is not installed** here (only the 21 VectorLab skills, from `ux-audit` to `reduced-motion`). I wrote `.ux-profile.md` by hand from your answers. The other skills read that file.

---

## 2. Folder structure

```
ismail-site/
├─ .ux-profile.md              # your UX answers; all skills read this
├─ PLAN.md
├─ astro.config.mjs            # i18n (en default at /, ar at /ar), sitemap, image service
├─ package.json · tsconfig.json
├─ assets/                     # your originals, left untouched
├─ public/
│  ├─ robots.txt · favicon.svg
│  └─ og/                      # generated Open Graph images (en + ar)
└─ src/
   ├─ content.config.ts        # "work" collection schema (typed frontmatter)
   ├─ content/work/
   │  ├─ en/321-studio.mdx …   # one MDX per project per language
   │  └─ ar/321-studio.mdx …
   ├─ assets/
   │  ├─ logo/ (light.svg, dark.svg)
   │  └─ work/<slug>/ hero.jpg, 01.jpg …   # optimised to AVIF/WebP at build
   ├─ i18n/
   │  ├─ ui.ts                 # every UI string, en + ar
   │  └─ utils.ts              # getLang(), localisedPath(), dir()
   ├─ styles/
   │  ├─ tokens.css            # all design tokens (below)
   │  ├─ fonts.css             # Fontsource imports, subset
   │  ├─ base.css              # reset, typography, focus, reduced motion
   │  └─ layout.css            # container, grid, section rhythm
   ├─ components/
   │  ├─ Seo.astro             # title, description, OG, hreflang, canonical
   │  ├─ Header.astro · LangSwitch.astro · MobileMenu.astro · Footer.astro
   │  ├─ MetaRow.astro         # "Portfolio / Design solutions / 2026"
   │  ├─ Heading.astro         # headline + red rectangle mark
   │  ├─ ProofNumbers.astro · ProcessSteps.astro · BeliefStatement.astro
   │  ├─ WorkCard.astro · WorkGrid.astro · WorkFilters.astro · EmptyState.astro
   │  ├─ CaseMeta.astro · ImageSequence.astro · NextProject.astro
   │  ├─ ContactForm.astro · Button.astro · IconButton.astro · Icon.astro (Lucide)
   ├─ layouts/
   │  ├─ BaseLayout.astro      # <html lang dir>, header, footer, skip link
   │  └─ CaseStudyLayout.astro
   └─ pages/
      ├─ index.astro · about.astro · contact.astro · 404.astro
      ├─ work/index.astro · work/[slug].astro
      └─ ar/ (same tree; shared components, Arabic strings + content)
```

Adding a project = drop images in `src/assets/work/<slug>/` and add `en/<slug>.mdx` + `ar/<slug>.mdx`. Missing fields fail the build with a clear message.

**Case-study frontmatter**
```yaml
title: 321 Studio
client: 321 Studio
country: UAE
year: 2023
industry: Media
category: identity        # identity | rebrand | advertising | company-profile
work: Strategic visual identity
role: Brand designer
featured: true            # shows on Home
order: 1
hero: ../../../assets/work/321-studio/hero.jpg
gallery: [ … ]
```
Body sections use the PDF's own headings. Identity and rebrand projects use **Client → Challenge → Strategic solution**. Company profiles use **Design idea → Deliverables**. Campaigns use **Idea → Creative direction → Visual language**. Nothing gets filled in to make sections match.

---

## 3. Design tokens (`src/styles/tokens.css`)

### Colour (60-30-10)
```css
--c-canvas:      #0A0A0A;  /* L0, ~60% */
--c-surface:     #111111;  /* L1 cards, image frames, footer, ~30% with light sections */
--c-hairline:    #262626;  /* rules, dividers only */
--c-border-input:#6B6B6B;  /* D3 */
--c-text:        #F5F5F5;  /* 18.1:1 on canvas */
--c-text-2:      #8A8A8A;  /* 5.7:1 on canvas, 5.5:1 on surface */
--c-accent:      #ED1C24;  /* marks, active nav, focus ring (4.5:1 on canvas) */
--c-accent-fill: #D41920;  /* D2, primary button fill */
--c-light-bg:    #F5F5F5;
--c-light-text:  #1A1A1A;
--c-light-text-2:#5C5C5C;  /* 6.4:1 on light bg */
--c-light-hairline: #D9D9D9;
```
Red is never used for small text on the light section (4.0:1). No shadows on dark sections. Separation comes from hairlines and the one-step `#111` surface.

### Typography: Minor Third (1.2), extended for display
| Token | Size | Weight | Line-height | Use |
|---|---|---|---|---|
| `--t-meta` | 0.75rem (12) | 400 | 1.4 | meta row, captions, legal |
| `--t-secondary` | 0.875rem (14) | 400/500 | 1.5 | labels, nav, card meta |
| `--t-body` | 1rem (16) | 400 | 1.55 (ar 1.6) | body copy |
| `--t-h4` | 1.2rem | 500 | 1.25 | sub-heads, step titles |
| `--t-h3` | 1.44rem | 800 | 1.2 | card titles |
| `--t-h2` | clamp(1.73rem → 2.49rem) | 800 | 1.2 | section heads |
| `--t-h1` | clamp(2.49rem → 3.58rem) | 800 | 1.1 | page titles |
| `--t-display` | clamp(2.99rem → 5.16rem) | 800 | 1.1 | Home hero, proof numbers |

Families: `--f-display: Alexandria` · `--f-latin: Space Grotesk` · `--f-arabic: IBM Plex Sans Arabic`. Display letter-spacing is −0.02em in Latin only, 0 in Arabic. Fonts are self-hosted via Fontsource, subset to latin + arabic, `font-display: swap`, with only the hero face preloaded.

### Spacing (8pt grid, 4pt micro)
`4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128`. Section gaps run 96 mobile and 128 desktop. Container max is 1280px, gutters 16 / 24 / 32px (375 / 768 / 1280). Prose is capped at 68ch. Grid is 4 columns below 768px and 12 from 768px up (the `viewports` skill allows a single breakpoint). All spacing uses logical properties (`margin-inline-start` etc.) so RTL mirrors for free.

### Motion
`--motion-100 / 150 / 200 / 300` (the `motion` skill allows only these), ease-out on enter, ease-in on exit. Only `opacity` and `transform` animate: fade-in plus an 8px slide. Hover colour changes are instant. Under `prefers-reduced-motion: reduce`, there is no transform, and fades are instant or opacity-only.

### Focus and radius
Focus ring is 2px `--c-accent` with a 2px offset on every interactive element. Radius is 0, the Swiss default (the PDF has square corners throughout).

---

## 4. Page patterns (locked per `page-patterns`)

| Page | Route type | Section stack |
|---|---|---|
| Home `/` | **Home / landing** | Meta row → hero (headline + tagline + "Start a project") → proof numbers → selected work (6) → process (5 steps) → belief → CTA band (same "Start a project") → footer |
| Work `/work` | **Portfolio index** | Title → filters (All / Identity / Rebrand / Advertising / Company profile) → visual card grid with in-grid empty state → footer |
| Case `/work/[slug]` | **Case study** | Hero image → meta line → client / challenge / solution (or PDF-equivalent) → image sequence → next project → footer |
| About `/about` | **About** | Story + proof numbers → belief → expertise + industries → process → CTA → footer |
| Contact `/contact` | **Contact** | Short form + WhatsApp / email info column → footer |

Mobile menu is a full-height sheet with focus trap, Escape to close, and focus returned to the trigger (`surfaces`, `keyboard`). Case galleries open in a lightbox with prev/next/close icon buttons (`icon-buttons`).

---

## 5. Content status (from the PDF; nothing invented)

| Project | Text in PDF | Gaps (become TODOs) |
|---|---|---|
| 321 Studio | Client, Challenge, Solution | — |
| Tadawi Pharmacies | Client, Challenge, Solution | PDF spells "Tdawi" once; I'll use "Tadawi" |
| APPERC | Client, Challenge, Solution | — |
| Horse Harvest DZ | Client, Challenge, Solution | — |
| Al Fajr | Client, Challenge, Solution | — |
| DZ Brothers | Client, Challenge, Solution | — |
| Duke Gulf | Design idea, Deliverables | Country |
| Majd Investment | Description, Deliverables | Country |
| Algérie Télécom | Idea, Creative direction, Visual language | Short client intro |
| MiCasa | Idea, Creative direction, Visual language | Short client intro |

The proof numbers (6+ / 35+ / 7+ / 10+) are graphics in the PDF, so I couldn't read them as text. I'm using the figures you gave me.
The Arabic copy will be written fresh in plain Gulf-friendly Arabic, not translated line by line. **Please have a native reader review it before launch.**

**Suggested Home featured six:** 321 Studio (UAE), Tadawi (Kuwait), Duke Gulf, Majd Investment, Horse Harvest DZ, MiCasa. These lead with Gulf and real-estate work, which matches your target client.

---

## 6. Phases (I run the site locally and stop after each)

1. **Foundation:** Astro scaffold, tokens, fonts, i18n routing, BaseLayout, header (logo, nav, lang switch, mobile menu), footer, 404.
2. **Home:** all sections, using the 6 featured projects.
3. **Work + case studies:** content collection, 10 MDX files (en), images, filters + empty state, case template, lightbox.
4. **About + Contact:** contact form with blur validation, loaders, error copy, Formspree, WhatsApp/email links.
5. **Arabic:** `/ar` content and UI strings, RTL checks on every page.
6. **Ship:** SEO (titles, descriptions, OG images, sitemap, robots, hreflang), Lighthouse ≥ 90 mobile, Vercel/Netlify config.

At the end of each phase, I run `anti-slop` on every finished page and then `ux-audit`, and fix what they flag before I hand over.
