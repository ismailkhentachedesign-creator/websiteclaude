import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '@/i18n/ui';

export type Testimonial = CollectionEntry<'testimonials'>;

/** Real testimonials only in production; placeholders (draft) in dev. */
export async function getTestimonials(project?: string): Promise<Testimonial[]> {
  const all = await getCollection(
    'testimonials',
    (t) => (import.meta.env.DEV || !t.data.draft) && (!project || t.data.project === project),
  );
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** Text in the page language, falling back to English (marked for lang/dir). */
export function localized(field: { en: string; ar?: string }, lang: Lang) {
  if (lang === 'ar' && field.ar) return { text: field.ar, attrs: {} };
  if (lang === 'ar') return { text: field.en, attrs: { lang: 'en', dir: 'ltr' as const } };
  return { text: field.en, attrs: {} };
}
