export const SUPPORTED_LOCALES = ["en", "vi"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_STORAGE_KEY = "skill-studio-locale";

export interface LocaleMeta {
  code: Locale;
  label: string;
  shortLabel: string;
  htmlLang: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: {
    code: "en",
    label: "English",
    shortLabel: "EN",
    htmlLang: "en",
  },
  vi: {
    code: "vi",
    label: "Tiếng Việt",
    shortLabel: "VI",
    htmlLang: "vi",
  },
};

export function isLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function resolvePreferredLocale(
  stored: string | null | undefined
): Locale {
  if (stored && isLocale(stored)) {
    return stored;
  }
  return DEFAULT_LOCALE;
}

export function localePath(locale: Locale, subPath = ""): string {
  const trimmed = subPath.trim();
  if (!trimmed || trimmed === "/") {
    return `/${locale}`;
  }
  if (trimmed.startsWith("#")) {
    return `/${locale}${trimmed}`;
  }
  if (trimmed.startsWith("/#")) {
    return `/${locale}${trimmed.slice(1)}`;
  }
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `/${locale}${normalized}`;
}

export function switchLocalePath(pathname: string, nextLocale: Locale): string {
  const cleaned = pathname.trim() || "/";
  const match = cleaned.match(/^\/([^/?#]+)(\/.*)?$/);
  if (match && isLocale(match[1])) {
    const rest = match[2] ?? "";
    const normalizedRest = rest === "/" ? "" : rest;
    return `/${nextLocale}${normalizedRest}`;
  }
  if (cleaned === "/") {
    return `/${nextLocale}`;
  }
  const normalized = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  return `/${nextLocale}${normalized}`;
}
