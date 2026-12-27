"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe } from "lucide-react";
import {
  LOCALE_META,
  LOCALE_STORAGE_KEY,
  SUPPORTED_LOCALES,
  switchLocalePath,
  type Locale,
} from "@/lib/i18n";
import { useLocale } from "./LocaleContext";

export function LanguageSwitcher() {
  const { locale, messages } = useLocale();
  const pathname = usePathname() || `/${locale}`;

  const persistLocale = (target: Locale) => {
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, target);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div
      role="group"
      aria-label={messages.header.languageSwitcherAria}
      className="inline-flex h-9 items-center gap-0.5 rounded-lg border border-line bg-surface p-0.5"
    >
      <Globe
        className="ml-1.5 mr-0.5 hidden h-3.5 w-3.5 text-ink-subtle sm:inline"
        aria-hidden="true"
      />
      {SUPPORTED_LOCALES.map((code) => {
        const meta = LOCALE_META[code];
        const isActive = code === locale;
        const href = switchLocalePath(pathname, code);

        return (
          <Link
            key={code}
            href={href}
            aria-current={isActive ? "page" : undefined}
            title={meta.label}
            onClick={() => persistLocale(code)}
            className={`inline-flex h-7.5 items-center justify-center rounded-md px-2 text-xs font-semibold tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
              isActive
                ? "bg-accent text-white shadow-xs"
                : "text-ink-muted hover:bg-surface-muted hover:text-ink"
            }`}
          >
            {meta.shortLabel}
          </Link>
        );
      })}
    </div>
  );
}
