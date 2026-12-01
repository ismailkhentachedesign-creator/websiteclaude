# Ismail Khentache — website

Bilingual (English at `/`, Arabic at `/ar`) portfolio for Ismail Khentache, Strategic Brand Designer.
Astro 7 + TypeScript + plain CSS tokens. Static output, ready for Vercel or Netlify.

## Run it

```powershell
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm run preview    # serve dist/ locally
```

Needs Node 22.23.4 or newer.

## Add a project

1. Put images in `src/assets/work/<slug>/`: `cover.jpg`, then `01.jpg`, `02.jpg` … (JPG or PNG, any size up to ~2560px; the build makes AVIF/WebP).
2. Copy an existing file in `src/content/work/en/` to `src/content/work/en/<slug>.mdx` and edit it.
3. Do the same in `src/content/work/ar/<slug>.mdx` for Arabic. If you skip this, the Arabic site shows the English text, clearly marked.
4. Run `npm run build`. A missing field or wrong image path stops the build with a clear message.

Frontmatter fields (see `src/content.config.ts`):

| Field | Notes |
| --- | --- |
| `title`, `summary`, `client` | Text. Summary is one sentence, used on cards and in search results. |
| `country` | `uae`, `kuwait`, `algeria`, `poland`, `saudi-arabia` — or leave out. |
| `year` | Number. Optional: leave it out and no year is shown. |
| `industry` | `media`, `health`, `furniture`, `equestrian`, `association`, `education`, `real-estate`, `telecom`, `digital`. |
| `category` | `identity` or `rebrand` — the site shows visual identities only. |
| `work`, `role` | The PDF meta line ("Strategic visual identity", "Brand designer"). |
| `featured` | `true` makes it eligible for the home page, which shows the first four by `order`. |
| `order` | Lower comes first. |
| `cover`, `coverAlt` | Image path + a one-line description. |
| `gallery` | List of `src` + `alt`. Wide images (3:2+) span the row; others go two-up. |
| `deliverables` | Optional list. |

The body uses `## Heading` sections. Each gets the red square automatically.
Order: `## The story` (`## القصة`) → Client → Challenge → **challenge images** → Strategic solution.
The frontmatter `gallery` images follow the text as the closing image sequence. Give images a `group`
(e.g. `The mark`, `Colour & type`, `In the studio`) to show them as labelled chapters — see `321-studio.mdx`.

**Challenge images** go inside the text, right after the Challenge paragraph (see `tadawi-pharmacies.mdx`):

```mdx
import CaseImages from '@/components/CaseImages.astro';
import before from '../../../assets/work/<slug>/challenge-01.jpg';

<CaseImages lang="en" images={[{ src: before, alt: 'What the image shows', caption: 'Optional caption' }]} />
```

Add `size="small"` for logos or low-resolution material. Every image on the page opens in the same viewer, in reading order.

## Testimonials

All testimonials live in `src/content/testimonials.json`. Each entry links to a project by its slug and has English (and optional Arabic) text.
`"draft": true` shows an entry in `npm run dev` only; `"draft": false` publishes it. With no published entry, the section is hidden.
A testimonial also appears on its project's case study page.

Removed projects are kept in `archive/` (text and images), outside the site, in case you want them back.
Nawat Academy is there complete, with its testimonial, ready to restore.

## Write a blog article

1. Add `src/content/blog/en/<slug>.mdx` (and `src/content/blog/ar/<slug>.mdx` for Arabic — articles only show in the languages they are written in).
2. Frontmatter: `title`, `description`, `date` (YYYY-MM-DD), optional `tags`, `cover` + `coverAlt`, and `draft`.
3. `draft: true` shows the article in `npm run dev` only; it is never built. Set `draft: false` to publish.
With no published articles, `/blog` shows a "first articles are on the way" page and the home page hides the blog section.

## Where things live

| What | Where |
| --- | --- |
| Colours, type scale, spacing, motion | `src/styles/tokens.css` |
| All interface text (EN + AR) | `src/i18n/ui.ts` |
| Category / industry / country labels | `src/i18n/labels.ts` |
| Contact details | `src/i18n/ui.ts` → `contact` |
| Form endpoint | `src/config.ts` → `/contact.php`; addresses inside `public/contact.php` |
| Domain (canonical, sitemap, OG) | `astro.config.mjs` → `SITE`, and `public/robots.txt` |
| UX rules the site follows | `.ux-profile.md` |

## Before launch — open items

- [ ] **Test the contact form on the live site.** It posts to `public/contact.php`, which runs on Hostinger and emails
      the contact@ismailkhentache.com mailbox (Hostinger) from that same address. It cannot run in `npm run dev`.
- [ ] **Arabic review** by a native reader (UI strings, case studies and their stories, form errors). Confirm خنتاش.
- [ ] **Confirm** the zero one lines and the F.P.O legal name ("First Prom Oran") and Arabic client paragraph.
- [ ] **Challenge images** for APPERC, Horse Harvest DZ, Al Fajr (slots marked `TODO(challenge images)`).
- [ ] Optional: one line per framework step (Discovery … Launch).

Search the code for `TODO(` to find each one in place.

## Deploy

The build output (`dist/`) is plain HTML, CSS, JS and images: any static host works.

- **Netlify Drop (no account setup beyond sign-up):** run `npm run build`, then drag the `dist` folder onto app.netlify.com/drop.
- **Netlify from GitHub (updates automatically):** import the repo; `netlify.toml` sets build command, output folder,
  Node version, cache headers and the bilingual 404 for missing `/ar/*` pages.
- **Vercel from GitHub:** import the repo; `vercel.json` sets build, output and cache headers.

After the first deploy, add the custom domain in the host's dashboard and copy the DNS records it shows into the registrar.
