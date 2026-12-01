import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '@/i18n/ui';

export type WorkEntry = CollectionEntry<'work'>;

/** "en/321-studio" -> "321-studio" */
export function slugOf(entry: WorkEntry): string {
  return entry.id.split('/').slice(1).join('/');
}

/**
 * All projects for a language, sorted by `order`.
 * Arabic falls back to the English entry until ar/<slug>.mdx exists.
 */
export async function getWork(lang: Lang): Promise<WorkEntry[]> {
  const all = await getCollection('work');
  const bySlug = new Map<string, WorkEntry>();
  for (const e of all) {
    const [entryLang] = e.id.split('/');
    if (entryLang === 'en' && !bySlug.has(slugOf(e))) bySlug.set(slugOf(e), e);
  }
  if (lang !== 'en') {
    for (const e of all) {
      if (e.id.startsWith(`${lang}/`)) bySlug.set(slugOf(e), e);
    }
  }
  return [...bySlug.values()]
    .filter((e) => !e.data.hidden)
    .sort((a, b) => a.data.order - b.data.order);
}

export async function getFeatured(lang: Lang): Promise<WorkEntry[]> {
  return (await getWork(lang)).filter((e) => e.data.featured);
}

/** Whether this entry is written in the requested language (vs. fallback). */
export function isTranslated(entry: WorkEntry, lang: Lang): boolean {
  return entry.id.startsWith(`${lang}/`);
}

/** lang/dir attributes for fallback English content shown on an Arabic page. */
export function fallbackAttrs(entry: WorkEntry, lang: Lang): { lang?: string; dir?: 'ltr' } {
  return isTranslated(entry, lang) ? {} : { lang: 'en', dir: 'ltr' };
}
