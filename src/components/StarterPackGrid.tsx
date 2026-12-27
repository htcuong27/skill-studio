"use client";

import Link from "next/link";
import { Check, Cpu, Layers, Plus } from "lucide-react";
import { localePath } from "@/lib/i18n";
import type { SkillItem, StarterPack } from "@/lib/schema";
import { useLocale } from "./LocaleContext";
import { useStack } from "./StackContext";

const ACCENT_STYLES: Record<
  StarterPack["accentColor"],
  {
    strip: string;
    rolePill: string;
    iconBg: string;
    ring: string;
    button: string;
  }
> = {
  blue: {
    strip: "from-blue-500 to-indigo-500",
    rolePill:
      "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:border-blue-400/25 dark:bg-blue-400/10 dark:text-blue-300",
    iconBg: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    ring: "hover:border-blue-500/40",
    button:
      "bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400",
  },
  emerald: {
    strip: "from-emerald-500 to-teal-500",
    rolePill:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300",
    iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    ring: "hover:border-emerald-500/40",
    button:
      "bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400",
  },
  amber: {
    strip: "from-amber-500 to-orange-500",
    rolePill:
      "border-amber-500/25 bg-amber-500/10 text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-300",
    iconBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    ring: "hover:border-amber-500/40",
    button:
      "bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-400",
  },
  violet: {
    strip: "from-violet-500 to-purple-500",
    rolePill:
      "border-violet-500/20 bg-violet-500/10 text-violet-700 dark:border-violet-400/25 dark:bg-violet-400/10 dark:text-violet-300",
    iconBg: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    ring: "hover:border-violet-500/40",
    button:
      "bg-violet-600 text-white hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-400",
  },
};

export function StarterPackGrid({
  packs,
  skills,
}: {
  packs: StarterPack[];
  skills: SkillItem[];
}) {
  const { locale, messages } = useLocale();
  const { selectedIds, hydrated, loadPack } = useStack();
  const skillMap = new Map(skills.map((s) => [s.id, s]));

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {packs.map((pack) => {
        const accent = ACCENT_STYLES[pack.accentColor];
        const packSkills = pack.skillIds
          .map((id) => skillMap.get(id))
          .filter((s): s is SkillItem => Boolean(s));
        const totalMetaTokens = packSkills.reduce(
          (sum, s) => sum + s.metrics.metadataTokens,
          0
        );
        const isLoaded =
          hydrated &&
          pack.skillIds.length > 0 &&
          pack.skillIds.every((id) => selectedIds.includes(id)) &&
          selectedIds.length === pack.skillIds.length;

        return (
          <article
            key={pack.id}
            className={`studio-card group relative flex flex-col overflow-hidden rounded-2xl transition-all duration-200 hover:-translate-y-0.5 ${accent.ring}`}
          >
            <div
              className={`h-1.5 w-full bg-gradient-to-r ${accent.strip}`}
              aria-hidden="true"
            />

            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${accent.rolePill}`}
                  >
                    <Layers className="h-3 w-3" aria-hidden="true" />
                    {pack.role}
                  </span>
                  <h3 className="text-lg font-bold tracking-tight text-ink">
                    {pack.title}
                  </h3>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 font-mono text-[11px] font-semibold ${accent.iconBg}`}
                  title={messages.packs.tokenTooltip}
                >
                  <Cpu className="h-3 w-3" aria-hidden="true" />~{totalMetaTokens}{" "}
                  tok
                </span>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                {pack.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {packSkills.map((skill) => (
                  <Link
                    key={skill.id}
                    href={localePath(locale, `/skills/${skill.slug}`)}
                    className="inline-flex items-center rounded-md border border-line bg-surface-muted px-2 py-1 font-mono text-[11px] font-medium text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
                  >
                    {skill.id}
                  </Link>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
                <div className="flex items-center gap-3 text-xs text-ink-subtle">
                  <span className="font-semibold text-ink-muted">
                    {messages.packs.skillsCount(packSkills.length)}
                  </span>
                  <span aria-hidden="true">•</span>
                  <span>
                    {messages.packs.recommended}:{" "}
                    <span className="font-mono font-medium text-ink-muted">
                      {pack.recommendedScope}
                    </span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    loadPack(pack.skillIds, pack.title, pack.recommendedScope)
                  }
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 cursor-pointer ${
                    isLoaded
                      ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300"
                      : accent.button
                  }`}
                >
                  {isLoaded ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {messages.packs.loaded}
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      {messages.packs.loadIntoStack}
                    </>
                  )}
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
