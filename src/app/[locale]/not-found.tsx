"use client";

import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { localePath } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleContext";

export default function LocaleNotFound() {
  const { locale, messages } = useLocale();

  return (
    <div className="studio-backdrop flex min-h-[65vh] items-center justify-center px-4 py-16">
      <div className="studio-card max-w-md rounded-3xl p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-muted text-ink-subtle">
          <SearchX className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-5 font-mono text-xs font-bold uppercase tracking-widest text-accent-ink">
          {messages.notFound.eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink">
          {messages.notFound.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {messages.notFound.description}
        </p>
        <Link
          href={localePath(locale)}
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {messages.notFound.backHome}
        </Link>
      </div>
    </div>
  );
}
