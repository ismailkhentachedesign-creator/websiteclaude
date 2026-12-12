import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Case studies. One MDX file per project per language:
 *   src/content/work/en/<slug>.mdx
 *   src/content/work/ar/<slug>.mdx   (falls back to English until written)
 * Images live in src/assets/work/<slug>/ (cover.jpg, 01.jpg, 02.jpg …).
 * A missing or wrong field fails the build with a clear message.
 */
const work = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** One sentence for cards and meta descriptions — taken from the PDF. */
      summary: z.string(),
      /** Optional short line for the home page cards. The full summary stays on the Work page and the case page. */
      teaser: z.string().optional(),
      client: z.string(),
      /** ISO-like key, see i18n countries map. Leave empty if unknown (TODO). */
      country: z.enum(['uae', 'kuwait', 'algeria', 'poland', 'saudi-arabia']).optional(),
      // Optional so a project can go live before its year is confirmed (it is then simply not shown).
      year: z.number().int().optional(),
      industry: z.enum([
        'media',
        'health',
        'furniture',
        'equestrian',
        'association',
        'education',
        'real-estate',
        'telecom',
        'digital',
      ]),
      // Visual identities only (advertising / company profiles archived 2026-11-24)
      category: z.enum(['identity', 'rebrand']),
      /** Meta line "Work / …" from the PDF */
      work: z.string(),
      role: z.string().default('Brand designer'),
      featured: z.boolean().default(false),
      /** true takes the project off the site (no page, no card, no sitemap) while keeping its files. */
      hidden: z.boolean().default(false),
      /** Lower comes first */
      order: z.number().int(),
      cover: image(),
      coverAlt: z.string(),
      gallery: z
        .array(
          z.object({
            src: image(),
            alt: z.string(),
            /** Optional chapter label; consecutive images with the same label are shown together under it */
            group: z.string().optional(),
          }),
        )
        .default([]),
      deliverables: z.array(z.string()).optional(),
    }),
});

/**
 * Blog. One MDX file per article per language:
 *   src/content/blog/en/<slug>.mdx
 *   src/content/blog/ar/<slug>.mdx
 * `draft: true` posts show in `npm run dev` only and are never built.
 */
const blog = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** One or two sentences for the list and search results. */
      description: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      coverAlt: z.string().optional(),
    }),
});

/**
 * Testimonials — real client words only. All entries live in one file:
 *   src/content/testimonials.json
 * `draft: true` entries (the placeholders) show in `npm run dev` only and are
 * never built. The section disappears from the live site until at least one
 * real, non-draft testimonial exists.
 */
const testimonials = defineCollection({
  loader: file('src/content/testimonials.json'),
  schema: z.object({
    /** Slug of the related project in src/content/work, e.g. "tadawi-pharmacies". Optional: leave out for clients whose project is not on the site. */
    project: z.string().optional(),
    name: z.string(),
    role: z.object({ en: z.string(), ar: z.string().optional() }).optional(),
    quote: z.object({ en: z.string(), ar: z.string().optional() }),
    draft: z.boolean().default(false),
    order: z.number().int().default(0),
  }),
});

/**
 * Shop — digital products sold through an external checkout (Gumroad, Lemon Squeezy…).
 * All products live in one file: src/content/shop.json
 * Images: src/assets/shop/<id>/cover.jpg, 01.jpg, 02.jpg …
 * `sample: true` products are design placeholders: they show in `npm run dev` only.
 * The Shop pages and menu link are only built once one real (non-sample) product exists.
 */
const shop = defineCollection({
  loader: file('src/content/shop.json'),
  schema: z.object({
    sample: z.boolean().default(false),
    order: z.number().int().default(0),
    type: z.enum(['mockup', 'template', 'presentation', 'asset']),
    title: z.object({ en: z.string(), ar: z.string().optional() }),
    summary: z.object({ en: z.string(), ar: z.string().optional() }),
    /** Prices in US dollars. Commercial is optional (one price only). */
    price: z.object({ personal: z.number(), commercial: z.number().optional() }),
    formats: z.array(z.string()),
    includes: z.object({ en: z.array(z.string()), ar: z.array(z.string()).optional() }),
    /** Checkout links from the selling platform. Without them the Buy button shows as "coming soon". */
    buyUrl: z.object({ personal: z.string().url().optional(), commercial: z.string().url().optional() }).optional(),
  }),
});

export const collections = { work, blog, testimonials, shop };
