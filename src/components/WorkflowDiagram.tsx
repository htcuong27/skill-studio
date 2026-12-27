"use client";

import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  FileOutput,
  Sparkles,
  TerminalSquare,
} from "lucide-react";
import type { SkillItem, WorkflowStepKind } from "@/lib/schema";
import { useLocale } from "./LocaleContext";

const STEP_KIND_META: Record<
  WorkflowStepKind,
  {
    icon: typeof BookOpen;
    badge: string;
    border: string;
    indexBg: string;
  }
> = {
  read: {
    icon: BookOpen,
    badge:
      "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-sky-300",
    border: "border-sky-500/20",
    indexBg: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  },
  analyze: {
    icon: Sparkles,
    badge:
      "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:border-violet-400/25 dark:bg-violet-400/10 dark:text-violet-300",
    border: "border-violet-500/20",
    indexBg: "bg-violet-500/12 text-violet-700 dark:text-violet-300",
  },
  command: {
    icon: TerminalSquare,
    badge:
      "border-amber-500/25 bg-amber-500/10 text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-300",
    border: "border-amber-500/25",
    indexBg: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
  },
  output: {
    icon: FileOutput,
    badge:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300",
    border: "border-emerald-500/20",
    indexBg: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  },
};

export function WorkflowDiagram({
  steps,
}: {
  steps: SkillItem["workflowSteps"];
}) {
  const { messages } = useLocale();

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-0">
      {steps.map((step, index) => {
        const meta = STEP_KIND_META[step.kind];
        const Icon = meta.icon;
        const isLast = index === steps.length - 1;

        return (
          <div
            key={`${index}-${step.title}`}
            className="flex flex-col lg:flex-1 lg:flex-row lg:items-center"
          >
            <div
              className={`studio-card flex h-full flex-1 flex-col rounded-2xl border p-4 transition-colors ${meta.border}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono text-[11px] font-bold ${meta.indexBg}`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badge}`}
                >
                  <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                  {messages.workflowSteps[step.kind]}
                </span>
              </div>

              <h3 className="mt-3 text-sm font-bold leading-snug text-ink">
                {step.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                {step.description}
              </p>
            </div>

            {!isLast && (
              <div
                className="flex items-center justify-center py-1 text-ink-subtle lg:px-2 lg:py-0"
                aria-hidden="true"
              >
                <ArrowDown className="h-4 w-4 lg:hidden" />
                <ArrowRight className="hidden h-4 w-4 shrink-0 lg:block" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
