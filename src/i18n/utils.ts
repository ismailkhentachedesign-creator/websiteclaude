import { ui, defaultLang, type Lang, type UIKey } from './ui';

export function getLang(url: URL): Lang {
  const [, first] = url.pathname.split('/');
  return first === 'ar' ? 'ar' : defaultLang;
}

export function t(lang: Lang) {
  return (key: UIKey): string => ui[lang][key] ?? ui[defaultLang][key];
}

export function dir(lang: Lang): 'rtl' | 'ltr' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

/** Strip the /ar prefix and trailing slash: "/ar/work/" -> "/work", "/ar" -> "/" */
export function basePath(pathname: string): string {
  let p = pathname.replace(/^\/ar(?=\/|$)/, '');
  if (p.length > 1) p = p.replace(/\/+$/, '');
  return p || '/';
}

/** Build a path for a language from a language-neutral path like "/work". */
export function localizePath(path: string, lang: Lang): string {
  const clean = basePath(path);
  if (lang === defaultLang) return clean;
  return clean === '/' ? '/ar' : `/ar${clean}`;
}

/** The same page in the other language. */
export function alternatePath(url: URL, lang: Lang): string {
  // The 404 page is one bilingual page with no /ar twin, so switch to that language's home.
  if (/^\/(ar\/)?404(\.html)?\/?$/.test(url.pathname)) return localizePath('/', lang);
  return localizePath(url.pathname, lang);
}

export function otherLang(lang: Lang): Lang {
  return lang === 'ar' ? 'en' : 'ar';
}

/** True when the nav item path matches the current page (section match for /work). */
export function isCurrent(url: URL, path: string): boolean {
  const current = basePath(url.pathname);
  if (path === '/') return current === '/';
  return current === path || current.startsWith(`${path}/`);
}
