"use client";

import { useState } from "react";
import { CheckCircle2, MessageSquare, Sparkles, XCircle } from "lucide-react";
import type { SkillItem } from "@/lib/schema";
import { useLocale } from "./LocaleContext";

export function BeforeAfterShowcase({
  beforeAfter,
}: {
  beforeAfter: SkillItem["beforeAfter"];
}) {
  const { messages } = useLocale();
  const [activeTab, setActiveTab] = useState<"before" | "after">("after");

  return (
    <div className="space-y-4">
      {/* Real Prompt */}
      <div className="studio-card flex items-start gap-3 rounded-2xl p-4 sm:p-5">
        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/12 text-accent">
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
            {messages.beforeAfter.realPrompt}
          </p>
          <p className="text-sm font-medium leading-relaxed text-ink sm:text-[15px]">
            &ldquo;{beforeAfter.prompt}&rdquo;
          </p>
        </div>
      </div>

      {/* Mobile tab toggle */}
      <div
        className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface-muted p-1 lg:hidden"
        role="tablist"
        aria-label={messages.beforeAfter.tablistAria}
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "before"}
          onClick={() => setActiveTab("before")}
          className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTab === "before"
              ? "bg-surface text-ink shadow-xs"
              : "text-ink-muted"
          }`}
        >
          <XCircle className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
          {messages.beforeAfter.mobileBefore}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "after"}
          onClick={() => setActiveTab("after")}
          className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTab === "after"
              ? "bg-surface text-ink shadow-xs"
              : "text-ink-muted"
          }`}
        >
          <CheckCircle2
            className="h-3.5 w-3.5 text-emerald-500"
            aria-hidden="true"
          />
          {messages.beforeAfter.mobileAfter}
        </button>
      </div>

      {/* Side-by-side on desktop, tabbed on mobile */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Before Panel */}
        <div
          className={`${
            activeTab === "before" ? "flex" : "hidden lg:flex"
          } min-w-0 flex-col overflow-hidden rounded-2xl border border-rose-500/25 bg-surface`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-rose-500/20 bg-rose-500/8 px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-300">
              <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{messages.beforeAfter.desktopBefore}</span>
            </div>
            <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:text-rose-300">
              {messages.beforeAfter.baselineBadge}
            </span>
          </div>

          <div className="flex-1 p-3 sm:p-4">
            <pre className="studio-pre h-full overflow-x-auto rounded-xl p-3.5 text-[12px] leading-relaxed whitespace-pre-wrap break-words sm:whitespace-pre sm:break-normal">
              <code>{beforeAfter.before}</code>
            </pre>
          </div>
        </div>

        {/* After Panel */}
        <div
          className={`${
            activeTab === "after" ? "flex" : "hidden lg:flex"
          } min-w-0 flex-col overflow-hidden rounded-2xl border border-emerald-500/30 bg-surface`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-emerald-500/20 bg-emerald-500/10 px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{messages.beforeAfter.desktopAfter}</span>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
              {messages.beforeAfter.withSkillBadge}
            </span>
          </div>

          <div className="flex-1 p-3 sm:p-4">
            <pre className="studio-pre h-full overflow-x-auto rounded-xl p-3.5 text-[12px] leading-relaxed whitespace-pre-wrap break-words sm:whitespace-pre sm:break-normal">
              <code>{beforeAfter.after}</code>
            </pre>
          </div>
        </div>
      </div>

      {/* Key Difference Callout */}
      <div className="flex items-start gap-3 rounded-2xl border border-accent/25 bg-accent-soft p-4 sm:p-5">
        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-white">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-accent-ink">
            {messages.beforeAfter.keyDifference}
          </h3>
          <p className="text-sm leading-relaxed text-ink">
            {beforeAfter.keyDifference}
          </p>
        </div>
      </div>
    </div>
  );
}
