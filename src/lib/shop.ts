import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import type { Lang } from '@/i18n/ui';

export type Product = CollectionEntry<'shop'>;

// Every product image, keyed by "<id>/<file>"
const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/shop/*/*.{jpg,jpeg,png,webp}', { eager: true });

/** Cover first, then 01, 02 … */
export function imagesOf(p: Product): ImageMetadata[] {
  return Object.entries(files)
    .filter(([path]) => path.split('/').at(-2) === p.id)
    .sort(([a], [b]) => {
      const rank = (s: string) => (/\/cover\.\w+$/.test(s) ? '' : s);
      return rank(a).localeCompare(rank(b));
    })
    .map(([, m]) => m.default);
}

/**
 * Master switch. false hides the shop everywhere (no pages, no menu link),
 * even in `npm run dev`. Set to true when the first real products are ready.
 */
export const SHOP_ON = false;

/**
 * Products to show. Samples (design placeholders) only in `npm run dev`,
 * so the live site never shows a made-up product.
 */
export async function getProducts(): Promise<Product[]> {
  if (!SHOP_ON) return [];
  return (await getCollection('shop'))
    .filter((p) => import.meta.env.DEV || !p.data.sample)
    .sort((a, b) => a.data.order - b.data.order);
}

/** The Shop pages and menu link exist only when there is something to show. */
export async function shopEnabled(): Promise<boolean> {
  return (await getProducts()).length > 0;
}

export function text<T>(v: { en: T; ar?: T }, lang: Lang): { value: T; attrs: { lang?: string; dir?: 'ltr' } } {
  return lang === 'ar' && v.ar !== undefined
    ? { value: v.ar, attrs: {} }
    : { value: v.en, attrs: lang === 'ar' ? { lang: 'en', dir: 'ltr' } : {} };
}

// Same "$19" form in both languages (Arabic "US$" reads clumsily)
export function price(n: number, _lang: Lang): string {
  return new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}
