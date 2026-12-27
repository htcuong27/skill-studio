"use client";

import Link from "next/link";
import { Layers, Sparkles } from "lucide-react";
import { localePath } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useLocale } from "./LocaleContext";
import { useStack } from "./StackContext";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const { locale, messages } = useLocale();
  const { selectedIds, conflicts, openDrawer, hydrated } = useStack();
  const count = hydrated ? selectedIds.length : 0;
  const hasConflict = hydrated && conflicts.length > 0;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            href={localePath(locale)}
            className="group inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded-lg"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm transition-transform group-hover:scale-105">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="flex items-baseline gap-1.5">
              <span className="text-[15px] font-bold tracking-tight text-ink">
                Skill Studio
              </span>
              <span className="hidden rounded border border-line bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-subtle sm:inline-block">
                {messages.header.curatedBadge}
              </span>
            </span>
          </Link>

          <nav
            aria-label={messages.header.navAriaLabel}
            className="hidden items-center gap-1 md:flex"
          >
            <Link
              href={localePath(locale, "#catalog")}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              {messages.header.explore}
            </Link>
            <Link
              href={localePath(locale, "#packs")}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              {messages.header.starterPacks}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openDrawer}
            className="relative inline-flex h-9 items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-sm font-semibold text-ink shadow-xs transition-all hover:border-accent/60 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 cursor-pointer"
            aria-label={messages.header.openStackAria(count)}
          >
            <Layers className="h-4 w-4 text-accent" aria-hidden="true" />
            <span className="hidden sm:inline">{messages.header.stack}</span>
            <span
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-bold transition-colors ${
                count > 0
                  ? "bg-accent text-white"
                  : "bg-surface-muted text-ink-subtle"
              }`}
            >
              {count}
            </span>
            {hasConflict && (
              <span
                className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-canvas"
                title={messages.header.conflictTitle}
              />
            )}
          </button>

          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
