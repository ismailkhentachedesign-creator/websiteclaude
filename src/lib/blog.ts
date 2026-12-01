import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '@/i18n/ui';

export type Post = CollectionEntry<'blog'>;

/** "en/my-post" -> "my-post" */
export function postSlug(post: Post): string {
  return post.id.split('/').slice(1).join('/');
}

/**
 * Posts for one language, newest first. Drafts are visible in dev only and
 * never reach a production build. No cross-language fallback: an article
 * exists in the languages it was written in.
 */
export async function getPosts(lang: Lang): Promise<Post[]> {
  const posts = await getCollection(
    'blog',
    (p) => p.id.startsWith(`${lang}/`) && (import.meta.env.DEV || !p.data.draft),
  );
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function formatDate(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/** Rough reading time from the raw body (≈200 words a minute, min 1). */
export function readingMinutes(post: Post): number {
  const words = (post.body ?? '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
