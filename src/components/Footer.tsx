import Link from "next/link";
import { ShieldCheck, Sparkles } from "lucide-react";
import { localePath, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

export function Footer({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);

  return (
    <footer className="mt-20 border-t border-line bg-surface/60 pb-28 pt-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-accent/15 text-accent">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold tracking-tight text-ink">
              Skill Studio
            </span>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-ink-subtle">
            {messages.footer.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-ink-muted">
          <Link
            href={localePath(locale, "#packs")}
            className="transition-colors hover:text-ink"
          >
            {messages.footer.starterPacks}
          </Link>
          <Link
            href={localePath(locale, "#catalog")}
            className="transition-colors hover:text-ink"
          >
            {messages.footer.exploreCatalog}
          </Link>
          <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {messages.footer.manuallyVerified}
          </span>
        </div>
      </div>
    </footer>
  );
}
