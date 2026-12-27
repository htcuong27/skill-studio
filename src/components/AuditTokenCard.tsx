"use client";

import Link from "next/link";
import {
  AlertTriangle,
  BadgeCheck,
  Calendar,
  Cpu,
  ExternalLink,
  KeyRound,
  Terminal,
  UserCheck,
} from "lucide-react";
import { localePath } from "@/lib/i18n";
import type { SkillItem } from "@/lib/schema";
import { useLocale } from "./LocaleContext";
import { RiskBadge } from "./RiskBadge";

export function AuditTokenCard({
  skill,
  conflictingSkills = [],
}: {
  skill: SkillItem;
  conflictingSkills?: SkillItem[];
}) {
  const { locale, messages } = useLocale();
  const numberLocale = locale === "vi" ? "vi-VN" : "en-US";
  const maxMetaRef = 120;
  const maxFullRef = 4000;
  const metaPercent = Math.min(
    100,
    Math.round((skill.metrics.metadataTokens / maxMetaRef) * 100)
  );
  const fullPercent = Math.min(
    100,
    Math.round((skill.metrics.fullTokens / maxFullRef) * 100)
  );

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      {/* Audit & Verification Card */}
      <section className="studio-card min-w-0 rounded-2xl p-5 sm:p-6 lg:col-span-3 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {messages.auditCard.verifiedBadge}
            </div>
            <h3 className="text-base font-bold text-ink">
              {messages.auditCard.auditProfileTitle}
            </h3>
          </div>

          <RiskBadge
            level={skill.audit.riskLevel}
            customLabel={skill.audit.riskLabel}
          />
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 border-y border-line py-3 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
            {messages.auditCard.verifiedAt}{" "}
            <strong className="font-mono text-ink">
              {skill.source.verifiedAt}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <UserCheck className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
            {messages.auditCard.verifiedBy}{" "}
            <strong className="text-ink">{skill.source.verifiedBy}</strong>
          </span>
        </div>

        <p className="text-sm leading-relaxed text-ink-muted">
          {skill.audit.notes}
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <h4 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-subtle">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              {messages.auditCard.permissionsTitle}
            </h4>
            <ul className="space-y-1.5">
              {skill.audit.permissions.map((perm) => (
                <li
                  key={perm}
                  className="flex items-start gap-2 text-xs leading-relaxed text-ink-muted"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  <span>{perm}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-subtle">
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              {messages.auditCard.requiresCliTitle}
            </h4>
            {skill.audit.requiresCli.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {skill.audit.requiresCli.map((cli) => (
                  <span
                    key={cli}
                    className="inline-flex items-center rounded-md border border-line-strong bg-surface-muted px-2.5 py-1 font-mono text-xs font-semibold text-ink"
                  >
                    {cli}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-ink-subtle">
                {messages.auditCard.noCliRequired}
              </p>
            )}
          </div>
        </div>

        {skill.conflictsWith.length > 0 && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
            <div className="space-y-1 text-xs">
              <p className="font-bold text-amber-900 dark:text-amber-200">
                {messages.auditCard.conflictTitle}
              </p>
              <p className="text-amber-800/90 dark:text-amber-300/90">
                {messages.auditCard.conflictAvoidWith}{" "}
                {skill.conflictsWith.map((conflictId, idx) => {
                  const matched = conflictingSkills.find(
                    (s) => s.id === conflictId
                  );
                  return (
                    <span key={conflictId}>
                      {idx > 0 && ", "}
                      {matched ? (
                        <Link
                          href={localePath(locale, `/skills/${matched.slug}`)}
                          className="font-mono font-semibold underline decoration-amber-500/50 underline-offset-2 hover:text-amber-950 dark:hover:text-amber-100"
                        >
                          {matched.name} ({matched.id})
                        </Link>
                      ) : (
                        <span className="font-mono font-semibold">
                          {conflictId}
                        </span>
                      )}
                    </span>
                  );
                })}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Token Budget & Source Link */}
      <section className="studio-card min-w-0 flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-2 space-y-5">
        <div className="space-y-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-subtle">
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              {messages.auditCard.tokenCostTitle}
            </div>
            <p className="text-xs text-ink-muted">
              {messages.auditCard.progressiveDisclosureNote}
            </p>
          </div>

          <div className="space-y-4">
            {/* Metadata bar */}
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-semibold text-ink">
                  {messages.auditCard.metadataTokens}{" "}
                  <span className="font-normal text-ink-subtle">
                    {messages.auditCard.alwaysLoaded}
                  </span>
                </span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  ~{skill.metrics.metadataTokens} tok
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${metaPercent}%` }}
                />
              </div>
              <p className="text-[11px] text-ink-subtle">
                {messages.auditCard.metadataRefNote(maxMetaRef)}
              </p>
            </div>

            {/* Full content bar */}
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-semibold text-ink">
                  {messages.auditCard.fullTokens}{" "}
                  <span className="font-normal text-ink-subtle">
                    {messages.auditCard.onTrigger}
                  </span>
                </span>
                <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                  ~{skill.metrics.fullTokens.toLocaleString(numberLocale)} tok
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-blue-500"
                  style={{ width: `${fullPercent}%` }}
                />
              </div>
              <p className="text-[11px] text-ink-subtle">
                {messages.auditCard.fullRefNote(maxFullRef)}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3 border-t border-line pt-4">
          <div className="space-y-1 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-subtle">
                {messages.auditCard.repository}
              </span>
              <span className="truncate font-mono font-medium text-ink">
                {skill.source.repo}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-subtle">
                {messages.auditCard.author}
              </span>
              <span className="truncate font-medium text-ink">
                {skill.source.author}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-subtle">
                {messages.auditCard.installId}
              </span>
              <span className="truncate font-mono text-[11px] text-ink-muted">
                {skill.source.installId}
              </span>
            </div>
          </div>

          <a
            href={skill.source.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface-muted px-4 text-xs font-semibold text-ink transition-colors hover:border-accent/60 hover:bg-accent-soft hover:text-accent-ink"
          >
            <span>{messages.auditCard.viewSourceOnGithub}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
