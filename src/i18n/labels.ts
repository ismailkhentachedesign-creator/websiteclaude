import type { Lang } from './ui';

// Display labels for case-study enum fields (see src/content.config.ts).

export const categoryLabels = {
  identity: { en: 'Identity', ar: 'هوية بصرية' },
  rebrand: { en: 'Rebrand', ar: 'إعادة بناء الهوية' },
} as const;

export const industryLabels = {
  media: { en: 'Media', ar: 'الإعلام' },
  health: { en: 'Health', ar: 'الصحة' },
  furniture: { en: 'Furniture', ar: 'الأثاث' },
  equestrian: { en: 'Equestrian', ar: 'الفروسية' },
  association: { en: 'Association', ar: 'جمعية' },
  education: { en: 'Education', ar: 'التعليم' },
  'real-estate': { en: 'Real estate', ar: 'العقار' },
  telecom: { en: 'Telecommunication', ar: 'الاتصالات' },
  digital: { en: 'Digital agency', ar: 'وكالة رقمية' },
} as const;

export const countryLabels = {
  uae: { en: 'UAE', ar: 'الإمارات' },
  kuwait: { en: 'Kuwait', ar: 'الكويت' },
  algeria: { en: 'Algeria', ar: 'الجزائر' },
  poland: { en: 'Poland', ar: 'بولندا' },
  'saudi-arabia': { en: 'Saudi Arabia', ar: 'السعودية' },
} as const;

export function label<K extends string>(
  map: Record<K, { en: string; ar: string }>,
  key: K | undefined,
  lang: Lang,
): string | undefined {
  return key ? map[key][lang] : undefined;
}
