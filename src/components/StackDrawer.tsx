"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Cpu,
  Layers,
  Trash2,
  X,
} from "lucide-react";
import { localePath } from "@/lib/i18n";
import type { AgentId, InstallScope } from "@/lib/schema";
import { getAgentOptions } from "@/lib/stack";
import { InstallCommandBox } from "./InstallCommandBox";
import { useLocale } from "./LocaleContext";
import { useStack } from "./StackContext";

const HEALTH_STYLES = {
  optimal: {
    bar: "bg-emerald-500",
    pill: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  moderate: {
    bar: "bg-amber-500",
    pill: "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  heavy: {
    bar: "bg-rose-500",
    pill: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    dot: "bg-rose-500",
  },
};

export function StackDrawer() {
  const { locale, messages } = useLocale();
  const {
    selectedSkills,
    agent,
    scope,
    isDrawerOpen,
    hydrated,
    health,
    conflicts,
    installCommand,
    toast,
    setAgent,
    setScope,
    removeSkill,
    clearStack,
    openDrawer,
    closeDrawer,
    showToast,
  } = useStack();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isDrawerOpen, closeDrawer]);

  const healthStyle = HEALTH_STYLES[health.level];
  const clampedPercent = Math.min(100, Math.max(0, health.percentage));
  const skillNameMap = new Map(selectedSkills.map((s) => [s.id, s.name]));
  const agentOptions = getAgentOptions(locale);
  const activeAgentMeta = agentOptions.find((a) => a.id === agent);
  const numberLocale = locale === "vi" ? "vi-VN" : "en-US";

  return (
    <>
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-ss-slide-up fixed right-4 top-20 z-50 max-w-sm rounded-xl border border-line-strong bg-surface-elevated px-4 py-2.5 text-sm font-medium text-ink shadow-xl"
        >
          <div className="flex items-center gap-2.5">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                toast.tone === "warning"
                  ? "bg-amber-500"
                  : toast.tone === "info"
                  ? "bg-slate-400"
                  : "bg-emerald-500"
              }`}
              aria-hidden="true"
            />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Floating Bottom Bar */}
      {hydrated && selectedSkills.length > 0 && !isDrawerOpen && (
        <div className="animate-ss-slide-up fixed inset-x-0 bottom-4 z-40 px-4 pointer-events-none">
          <div className="pointer-events-auto mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-line-strong bg-surface-elevated/95 px-4 py-3 shadow-2xl backdrop-blur-xl">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent">
                <Layers className="h-5 w-5" aria-hidden="true" />
                {conflicts.length > 0 && (
                  <span
                    className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-rose-500 ring-2 ring-surface-elevated"
                    title={messages.stack.floatingConflictTitle}
                  />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-ink">
                    {messages.stack.floatingSelected(selectedSkills.length)}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${healthStyle.pill}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${healthStyle.dot}`} />
                    {health.label}
                  </span>
                  {conflicts.length > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      {messages.stack.floatingConflicts(conflicts.length)}
                    </span>
                  )}
                </div>

                <div className="mt-1.5 flex items-center gap-2.5">
                  <div className="h-1.5 w-28 overflow-hidden rounded-full bg-surface-muted sm:w-40">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${healthStyle.bar}`}
                      style={{ width: `${clampedPercent}%` }}
                    />
                  </div>
                  <span className="font-mono text-[11px] text-ink-subtle">
                    ~{health.totalMetadataTokens} / {health.maxRecommendedTokens} tok
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              {messages.stack.openStackBuilder}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Slide-over Drawer */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stack-drawer-title"
        >
          {/* Backdrop */}
          <div
            className="animate-ss-fade-in fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={closeDrawer}
            aria-hidden="true"
          />

          {/* Panel */}
          <div className="animate-ss-drawer-in relative z-10 flex h-full w-full max-w-lg flex-col border-l border-line-strong bg-canvas shadow-2xl">
            {/* Drawer Header */}
            <div className="flex items-center justify-between gap-3 border-b border-line bg-surface px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent/12 text-accent">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="stack-drawer-title"
                    className="text-base font-bold tracking-tight text-ink"
                  >
                    {messages.stack.drawerTitle}
                  </h2>
                  <p className="text-xs text-ink-subtle">
                    {messages.stack.drawerSubtitle(selectedSkills.length)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDrawer}
                aria-label={messages.stack.closeDrawerAria}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
              {selectedSkills.length === 0 ? (
                <div className="studio-card flex flex-col items-center justify-center rounded-2xl px-6 py-12 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-muted text-ink-subtle">
                    <Layers className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-ink">
                    {messages.stack.emptyTitle}
                  </h3>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-muted">
                    {messages.stack.emptyDescription}
                  </p>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    className="mt-4 inline-flex h-8 items-center rounded-lg bg-accent px-3.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                  >
                    {messages.stack.exploreSkills}
                  </button>
                </div>
              ) : (
                <>
                  {/* Context Health Meter */}
                  <section className="studio-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                        {messages.stack.contextHealth}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${healthStyle.pill}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${healthStyle.dot}`} />
                        {health.label}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${healthStyle.bar}`}
                          style={{ width: `${clampedPercent}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-ink-subtle">
                        <span>
                          {messages.stack.alwaysLoadedMetadata}{" "}
                          <strong className="text-ink">
                            ~{health.totalMetadataTokens}
                          </strong>{" "}
                          tok
                        </span>
                        <span>
                          {messages.stack.recommendedMax(
                            health.maxRecommendedTokens
                          )}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-ink-muted">
                      {health.advice}
                    </p>

                    <div className="flex items-center justify-between border-t border-line pt-2.5 text-[11px] text-ink-subtle">
                      <span>{messages.stack.totalFullContent}</span>
                      <span className="font-mono font-semibold text-ink-muted">
                        ~{health.totalFullTokens.toLocaleString(numberLocale)} tok
                      </span>
                    </div>
                  </section>

                  {/* Conflict Warning Banner */}
                  {conflicts.length > 0 && (
                    <section
                      role="alert"
                      className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 space-y-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                          aria-hidden="true"
                        />
                        <div className="space-y-1">
                          <h3 className="text-sm font-bold text-rose-800 dark:text-rose-200">
                            {messages.stack.conflictBannerTitle(conflicts.length)}
                          </h3>
                          <p className="text-xs leading-relaxed text-rose-700/90 dark:text-rose-300/90">
                            {messages.stack.conflictBannerDesc}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {conflicts.map((conflict) => (
                          <div
                            key={`${conflict.skillA}-${conflict.skillB}`}
                            className="rounded-xl border border-rose-500/20 bg-surface/90 p-3 space-y-2"
                          >
                            <div className="text-xs font-semibold text-ink">
                              <span className="font-mono text-rose-600 dark:text-rose-400">
                                {conflict.skillA}
                              </span>{" "}
                              ↔{" "}
                              <span className="font-mono text-rose-600 dark:text-rose-400">
                                {conflict.skillB}
                              </span>
                            </div>
                            <p className="text-xs text-ink-muted">
                              {conflict.reason}
                            </p>
                            <div className="flex flex-wrap gap-2 pt-0.5">
                              <button
                                type="button"
                                onClick={() => removeSkill(conflict.skillA)}
                                className="inline-flex h-7 items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300 cursor-pointer"
                              >
                                <X className="h-3 w-3" aria-hidden="true" />
                                {messages.stack.removeSkill(
                                  skillNameMap.get(conflict.skillA) ??
                                    conflict.skillA
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeSkill(conflict.skillB)}
                                className="inline-flex h-7 items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300 cursor-pointer"
                              >
                                <X className="h-3 w-3" aria-hidden="true" />
                                {messages.stack.removeSkill(
                                  skillNameMap.get(conflict.skillB) ??
                                    conflict.skillB
                                )}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Selected Skills List */}
                  <section className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                        {messages.stack.selectedSkillsTitle(
                          selectedSkills.length
                        )}
                      </h3>
                      <button
                        type="button"
                        onClick={clearStack}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        {messages.stack.clearAll}
                      </button>
                    </div>

                    <ul className="space-y-2">
                      {selectedSkills.map((skill) => {
                        const inConflict = conflicts.some(
                          (c) => c.skillA === skill.id || c.skillB === skill.id
                        );
                        return (
                          <li
                            key={skill.id}
                            className={`flex items-center justify-between gap-3 rounded-xl border bg-surface px-3.5 py-2.5 ${
                              inConflict
                                ? "border-rose-500/40"
                                : "border-line"
                            }`}
                          >
                            <div className="min-w-0">
                              <Link
                                href={localePath(locale, `/skills/${skill.slug}`)}
                                onClick={closeDrawer}
                                className="block truncate text-sm font-semibold text-ink hover:text-accent"
                              >
                                {skill.name}
                              </Link>
                              <div className="mt-0.5 flex items-center gap-2 text-[11px] font-mono text-ink-subtle">
                                <span className="truncate">{skill.id}</span>
                                <span>•</span>
                                <span className="inline-flex shrink-0 items-center gap-0.5">
                                  <Cpu className="h-3 w-3" aria-hidden="true" />
                                  {skill.metrics.metadataTokens} tok
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeSkill(skill.id)}
                              aria-label={messages.stack.removeSkillAria(
                                skill.name
                              )}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </section>

                  {/* Agent & Scope Config */}
                  <section className="studio-card rounded-2xl p-4 space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block space-y-1.5">
                        <span className="text-xs font-semibold text-ink-muted">
                          {messages.stack.targetAgent}
                        </span>
                        <select
                          value={agent}
                          onChange={(e) => setAgent(e.target.value as AgentId)}
                          className="ss-select w-full"
                        >
                          {agentOptions.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block space-y-1.5">
                        <span className="text-xs font-semibold text-ink-muted">
                          {messages.stack.installScope}
                        </span>
                        <select
                          value={scope}
                          onChange={(e) => setScope(e.target.value as InstallScope)}
                          className="ss-select w-full"
                        >
                          <option value="project">
                            {messages.stack.scopeProject}
                          </option>
                          <option value="global">
                            {messages.stack.scopeGlobal}
                          </option>
                        </select>
                      </label>
                    </div>

                    {activeAgentMeta && (
                      <p className="text-[11px] text-ink-subtle">
                        {messages.stack.agentNotePrefix} {activeAgentMeta.hint}
                      </p>
                    )}

                    <InstallCommandBox
                      command={installCommand.command}
                      notes={installCommand.notes}
                      onCopied={() =>
                        showToast(messages.stack.toasts.copiedCommand, "success")
                      }
                    />
                  </section>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
