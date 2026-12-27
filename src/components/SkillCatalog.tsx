"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import type { RiskLevel, SkillCategory, SkillItem } from "@/lib/schema";
import { getCategoryLabels } from "@/lib/stack";
import { useLocale } from "./LocaleContext";
import { SkillCard } from "./SkillCard";

type SortOption = "default" | "lightest" | "detailed" | "az";
type RiskFilter = "all" | RiskLevel;
type CategoryFilter = "all" | SkillCategory;

const ALL_CATEGORIES: SkillCategory[] = [
  "frontend",
  "backend",
  "cloud",
  "ai-data",
  "security",
  "workflow",
];

export function SkillCatalog({ skills }: { skills: SkillItem[] }) {
  const { locale, messages } = useLocale();
  const categoryLabels = useMemo(() => getCategoryLabels(locale), [locale]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [risk, setRisk] = useState<RiskFilter>("all");
  const [sort, setSort] = useState<SortOption>("default");

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: skills.length };
    for (const s of skills) {
      counts[s.category] = (counts[s.category] ?? 0) + 1;
    }
    return counts;
  }, [skills]);

  const filteredSkills = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = skills.filter((skill) => {
      if (category !== "all" && skill.category !== category) return false;
      if (risk !== "all" && skill.audit.riskLevel !== risk) return false;
      if (!q) return true;

      const haystack = [
        skill.id,
        skill.name,
        skill.tagline,
        skill.summary,
        skill.source.repo,
        categoryLabels[skill.category],
        ...skill.roles,
        ...skill.triggers,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });

    if (sort === "lightest") {
      return [...list].sort(
        (a, b) => a.metrics.metadataTokens - b.metrics.metadataTokens
      );
    }
    if (sort === "detailed") {
      return [...list].sort(
        (a, b) => b.metrics.fullTokens - a.metrics.fullTokens
      );
    }
    if (sort === "az") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [skills, query, category, risk, sort, categoryLabels]);

  const hasActiveFilters =
    query.trim() !== "" || category !== "all" || risk !== "all" || sort !== "default";

  const resetFilters = () => {
    setQuery("");
    setCategory("all");
    setRisk("all");
    setSort("default");
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="studio-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={messages.catalog.searchPlaceholder}
              aria-label={messages.catalog.searchAriaLabel}
              className="h-10 w-full rounded-[10px] border border-line-strong bg-surface pl-10 pr-9 text-sm text-ink placeholder:text-ink-subtle transition-colors hover:border-accent/50 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={messages.catalog.clearSearchAriaLabel}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-subtle hover:bg-surface-muted hover:text-ink cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-ink-subtle">
              <SlidersHorizontal className="h-3.5 w-3.5 hidden sm:inline" aria-hidden="true" />
              <span className="sr-only">{messages.catalog.riskFilterAriaLabel}</span>
              <select
                value={risk}
                onChange={(e) => setRisk(e.target.value as RiskFilter)}
                className="ss-select min-w-[155px]"
                aria-label={messages.catalog.riskFilterAriaLabel}
              >
                <option value="all">{messages.catalog.riskAll}</option>
                <option value="safe">{messages.catalog.riskSafe}</option>
                <option value="caution">{messages.catalog.riskCaution}</option>
                <option value="elevated">{messages.catalog.riskElevated}</option>
              </select>
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-ink-subtle">
              <span className="sr-only">{messages.catalog.sortAriaLabel}</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="ss-select min-w-[165px]"
                aria-label={messages.catalog.sortAriaLabel}
              >
                <option value="default">{messages.catalog.sortDefault}</option>
                <option value="lightest">{messages.catalog.sortLightest}</option>
                <option value="detailed">{messages.catalog.sortDetailed}</option>
                <option value="az">{messages.catalog.sortAZ}</option>
              </select>
            </label>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={messages.catalog.categoryGroupAriaLabel}
          >
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer ${
                category === "all"
                  ? "bg-ink text-canvas"
                  : "border border-line bg-surface-muted text-ink-muted hover:border-line-strong hover:text-ink"
              }`}
            >
              <span>{messages.catalog.categoryAll}</span>
              <span className="font-mono text-[10px] opacity-75">
                {categoryCounts.all ?? 0}
              </span>
            </button>

            {ALL_CATEGORIES.map((cat) => {
              const isActive = category === cat;
              const count = categoryCounts[cat] ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? "bg-accent text-white"
                      : "border border-line bg-surface-muted text-ink-muted hover:border-line-strong hover:text-ink"
                  }`}
                >
                  <span>{categoryLabels[cat]}</span>
                  <span className="font-mono text-[10px] opacity-75">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-ink-subtle">
            <span className="font-medium">
              {messages.catalog.showingCount(
                filteredSkills.length,
                skills.length
              )}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-semibold text-accent hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                {messages.catalog.reset}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filteredSkills.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSkills.map((skill) => (
            <SkillCard key={skill.id} skill={skill} />
          ))}
        </div>
      ) : (
        <div className="studio-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-ink-subtle">
            <Search className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-bold text-ink">
            {messages.catalog.emptyTitle}
          </h3>
          <p className="mt-1.5 max-w-sm text-sm text-ink-muted">
            {messages.catalog.emptyDescription(skills.length)}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {messages.catalog.resetFilters}
          </button>
        </div>
      )}
    </div>
  );
}
