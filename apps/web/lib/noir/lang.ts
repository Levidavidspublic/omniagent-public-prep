// Language for the Noir screens. `?lang=he` flips the page to Hebrew and
// right-to-left; the choice is kept in one cookie so the site opens the same
// way next time (see the Cookies page).

export type Lang = "en" | "he";

export const LANG_COOKIE = "oa_lang";
export const LANG_HEADER = "x-oa-lang";
export const LANG_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function parseLang(raw: string | null | undefined): Lang | null {
  if (raw === "he" || raw === "en") {
    return raw;
  }
  return null;
}

/** The query string wins over the cookie; anything else is English. */
export function resolveLang(
  query: string | null | undefined,
  cookie: string | null | undefined
): Lang {
  return parseLang(query) ?? parseLang(cookie) ?? "en";
}

export function langDir(lang: Lang): "rtl" | "ltr" {
  return lang === "he" ? "rtl" : "ltr";
}

export function translator(lang: Lang): (en: string, he: string) => string {
  return (en, he) => (lang === "he" ? he : en);
}
