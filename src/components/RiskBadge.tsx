"use client";

import { ShieldAlert, ShieldCheck, TriangleAlert } from "lucide-react";
import type { RiskLevel } from "@/lib/schema";
import { useLocale } from "./LocaleContext";

const RISK_META: Record<
  RiskLevel,
  {
    classes: string;
    icon: typeof ShieldCheck;
  }
> = {
  safe: {
    classes:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300",
    icon: ShieldCheck,
  },
  caution: {
    classes:
      "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-300",
    icon: TriangleAlert,
  },
  elevated: {
    classes:
      "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:border-rose-400/25 dark:bg-rose-400/10 dark:text-rose-300",
    icon: ShieldAlert,
  },
};

export function RiskBadge({
  level,
  compact = false,
  customLabel,
}: {
  level: RiskLevel;
  compact?: boolean;
  customLabel?: string;
}) {
  const { messages } = useLocale();
  const meta = RISK_META[level];
  const Icon = meta.icon;

  const defaultLabels: Record<RiskLevel, { label: string; shortLabel: string }> =
    {
      safe: {
        label: messages.riskBadge.safeLabel,
        shortLabel: messages.riskBadge.safeShort,
      },
      caution: {
        label: messages.riskBadge.cautionLabel,
        shortLabel: messages.riskBadge.cautionShort,
      },
      elevated: {
        label: messages.riskBadge.elevatedLabel,
        shortLabel: messages.riskBadge.elevatedShort,
      },
    };

  const text =
    customLabel ??
    (compact ? defaultLabels[level].shortLabel : defaultLabels[level].label);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight whitespace-nowrap ${meta.classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}
