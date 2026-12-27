"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronRight,
  Cpu,
  Layers,
  Plus,
  Zap,
} from "lucide-react";
import { localePath } from "@/lib/i18n";
import type { SkillItem, StarterPack } from "@/lib/schema";
import { getAgentOptions, getCategoryLabels } from "@/lib/stack";
import { AuditTokenCard } from "./AuditTokenCard";
import { BeforeAfterShowcase } from "./BeforeAfterShowcase";
import { useLocale } from "./LocaleContext";
import { RiskBadge } from "./RiskBadge";
import { useStack } from "./StackContext";
import { WorkflowDiagram } from "./WorkflowDiagram";

export function SkillDetailView({
  skill,
  conflictingSkills,
  relatedSkills,
  containingPacks,
}: {
  skill: SkillItem;
  conflictingSkills: SkillItem[];
  relatedSkills: SkillItem[];
  containingPacks: StarterPack[];
}) {
  const { locale, messages } = useLocale();
  const categoryLabels = getCategoryLabels(locale);
  const { hasSkill, toggleSkill, openDrawer, hydrated } = useStack();
  const isSelected = hydrated && hasSkill(skill.id);

  const agentLabelMap = new Map(
    getAgentOptions(locale).map((a) => [a.id, a.label])
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-12">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-subtle"
        >
          <Link
            href={localePath(locale)}
            className="transition-colors hover:text-ink"
          >
            {messages.skillDetail.home}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link
            href={localePath(locale, "#catalog")}
            className="transition-colors hover:text-ink"
          >
            {messages.skillDetail.catalog}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="text-ink-muted">{categoryLabels[skill.category]}</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-mono text-ink">{skill.slug}</span>
        </nav>

        <Link
          href={localePath(locale, "#catalog")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {messages.skillDetail.backToCatalog}
        </Link>
      </div>

      {/* Hero Header */}
      <section className="studio-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-accent/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md border border-line bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-ink-muted">
                {categoryLabels[skill.category]}
              </span>
              <RiskBadge level={skill.audit.riskLevel} />
              <span className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-muted px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
                <Cpu className="h-3 w-3 text-ink-subtle" aria-hidden="true" />~
                {skill.metrics.metadataTokens} {messages.skillDetail.tokMetadata}
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {skill.name}
              </h1>
              <p className="text-base font-medium leading-relaxed text-ink-muted sm:text-lg">
                {skill.tagline}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-ink-muted sm:text-[15px]">
              {skill.summary}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
              <span className="text-xs font-semibold text-ink-subtle">
                {messages.skillDetail.supportedAgents}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {skill.supportedAgents.map((agentId) => (
                  <span
                    key={agentId}
                    className="inline-flex items-center rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted"
                  >
                    {agentLabelMap.get(agentId) ?? agentId}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col lg:min-w-[210px]">
            <button
              type="button"
              onClick={() => toggleSkill(skill.id)}
              className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold shadow-sm transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                isSelected
                  ? "border border-emerald-500/35 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300"
                  : "bg-accent text-white hover:bg-blue-700"
              }`}
            >
              {isSelected ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {messages.skillDetail.inStack}
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {messages.skillDetail.addToStack}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              {messages.skillDetail.openStackBuilder}
            </button>
          </div>
        </div>
      </section>

      {/* Trigger Pills */}
      <section className="space-y-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-ink">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            {messages.skillDetail.triggersEyebrow}
          </div>
          <h2 className="text-xl font-bold tracking-tight text-ink">
            {messages.skillDetail.triggersTitle}
          </h2>
          <p className="text-sm text-ink-muted">
            {messages.skillDetail.triggersSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {skill.triggers.map((trigger) => (
            <div
              key={trigger}
              className="studio-card inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink"
            >
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                aria-hidden="true"
              />
              <span>&ldquo;{trigger}&rdquo;</span>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow Diagram */}
      <section className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
            {messages.skillDetail.workflowEyebrow}
          </p>
          <h2 className="text-xl font-bold tracking-tight text-ink">
            {messages.skillDetail.workflowTitle}
          </h2>
          <p className="text-sm text-ink-muted">
            {messages.skillDetail.workflowSubtitle}
          </p>
        </div>

        <WorkflowDiagram steps={skill.workflowSteps} />
      </section>

      {/* Before / After Showcase */}
      <section className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
            {messages.skillDetail.beforeAfterEyebrow}
          </p>
          <h2 className="text-xl font-bold tracking-tight text-ink">
            {messages.skillDetail.beforeAfterTitle}
          </h2>
          <p className="text-sm text-ink-muted">
            {messages.skillDetail.beforeAfterSubtitle}
          </p>
        </div>

        <BeforeAfterShowcase beforeAfter={skill.beforeAfter} />
      </section>

      {/* Audit & Token Cost */}
      <section className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
            {messages.skillDetail.auditEyebrow}
          </p>
          <h2 className="text-xl font-bold tracking-tight text-ink">
            {messages.skillDetail.auditTitle}
          </h2>
        </div>

        <AuditTokenCard skill={skill} conflictingSkills={conflictingSkills} />
      </section>

      {/* Related Packs & Skills */}
      {(containingPacks.length > 0 || relatedSkills.length > 0) && (
        <section className="grid gap-6 border-t border-line pt-10 lg:grid-cols-2">
          {containingPacks.length > 0 && (
            <div className="min-w-0 space-y-3">
              <h2 className="text-base font-bold text-ink">
                {messages.skillDetail.includedInPacks}
              </h2>
              <div className="space-y-2.5">
                {containingPacks.map((pack) => (
                  <Link
                    key={pack.id}
                    href={localePath(locale, "#packs")}
                    className="studio-card flex items-center justify-between gap-3 rounded-xl p-4 transition-colors hover:border-accent/50"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-accent-ink">
                        {pack.role}
                      </p>
                      <p className="truncate text-sm font-bold text-ink">
                        {pack.title}
                      </p>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-ink-subtle"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {relatedSkills.length > 0 && (
            <div className="min-w-0 space-y-3">
              <h2 className="text-base font-bold text-ink">
                {messages.skillDetail.relatedSkills}
              </h2>
              <div className="space-y-2.5">
                {relatedSkills.map((rel) => (
                  <Link
                    key={rel.id}
                    href={localePath(locale, `/skills/${rel.slug}`)}
                    className="studio-card flex items-center justify-between gap-3 rounded-xl p-4 transition-colors hover:border-accent/50"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="truncate text-sm font-bold text-ink">
                        {rel.name}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {rel.tagline}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md border border-line bg-surface-muted px-2 py-0.5 font-mono text-[11px] text-ink-muted">
                      {rel.metrics.metadataTokens} tok
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
