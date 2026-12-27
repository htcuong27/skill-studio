"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Cpu, Plus, TriangleAlert } from "lucide-react";
import { localePath } from "@/lib/i18n";
import type { SkillItem } from "@/lib/schema";
import { getCategoryLabels } from "@/lib/stack";
import { useLocale } from "./LocaleContext";
import { RiskBadge } from "./RiskBadge";
import { useStack } from "./StackContext";

export function SkillCard({ skill }: { skill: SkillItem }) {
  const { locale, messages } = useLocale();
  const categoryLabels = getCategoryLabels(locale);
  const { hasSkill, toggleSkill, hydrated } = useStack();
  const isSelected = hydrated && hasSkill(skill.id);
  const hasConflictHint = skill.conflictsWith.length > 0;
  const detailHref = localePath(locale, `/skills/${skill.slug}`);

  return (
    <article
      className={`studio-card group relative flex h-full flex-col rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 ${
        isSelected
          ? "border-accent/60 ring-1 ring-accent/25"
          : "hover:border-line-strong"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-md border border-line bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-ink-muted">
          {categoryLabels[skill.category]}
        </span>
        <RiskBadge level={skill.audit.riskLevel} compact />
      </div>

      <div className="mt-4 flex-1">
        <Link
          href={detailHref}
          className="group/link inline-flex items-start gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded"
        >
          <h3 className="text-[16px] font-bold tracking-tight text-ink transition-colors group-hover/link:text-accent">
            {skill.name}
          </h3>
          <ArrowUpRight
            className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:text-accent"
            aria-hidden="true"
          />
        </Link>

        <p className="mt-1 font-mono text-[11px] text-ink-subtle truncate">
          {skill.source.repo}
        </p>

        <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
          {skill.tagline}
        </p>

        {hasConflictHint && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-300">
            <TriangleAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>
              {messages.skillCard.overlapsWith}{" "}
              <span className="font-mono">{skill.conflictsWith.join(", ")}</span>
            </span>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-4">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-muted px-2 py-1 font-mono text-[11px] font-medium text-ink-muted"
            title={messages.skillCard.tokenTooltip(
              skill.metrics.metadataTokens,
              skill.metrics.fullTokens
            )}
          >
            <Cpu className="h-3 w-3 text-ink-subtle" aria-hidden="true" />
            {skill.metrics.metadataTokens} tok
          </span>
          <Link
            href={detailHref}
            className="rounded-md px-2 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            {messages.skillCard.details}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => toggleSkill(skill.id)}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 cursor-pointer ${
            isSelected
              ? "bg-accent text-white hover:bg-blue-700"
              : "border border-line-strong bg-surface text-ink hover:border-accent/60 hover:bg-accent-soft hover:text-accent-ink"
          }`}
        >
          {isSelected ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {messages.skillCard.selected}
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {messages.skillCard.addToStack}
            </>
          )}
        </button>
      </div>
    </article>
  );
}
