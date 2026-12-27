import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowDownRight,
  Cpu,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getAllSkills, getAllStarterPacks } from "@/lib/content";
import { isLocale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { SkillCatalog } from "@/components/SkillCatalog";
import { StarterPackGrid } from "@/components/StarterPackGrid";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const messages = getMessages(locale);
  const skills = getAllSkills(locale);
  const packs = getAllStarterPacks(locale);
  const safeCount = skills.filter((s) => s.audit.riskLevel === "safe").length;
  const avgMetaTokens =
    skills.length > 0
      ? Math.round(
          skills.reduce((sum, s) => sum + s.metrics.metadataTokens, 0) /
            skills.length
        )
      : 0;

  return (
    <div className="studio-backdrop relative">
      {/* Subtle hero grid overlay */}
      <div
        className="studio-grid pointer-events-none absolute inset-x-0 top-0 h-[440px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="pb-14 pt-14 sm:pb-18 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface/80 px-3.5 py-1 text-xs font-semibold text-ink-muted shadow-xs backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>{messages.home.heroBadge}</span>
            </div>

            <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl sm:leading-[1.12]">
              {messages.home.heroTitlePart1}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-indigo-400 dark:to-violet-400">
                {messages.home.heroTitleHighlight1}
              </span>
              {messages.home.heroTitlePart2}
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-400">
                {messages.home.heroTitleHighlight2}
              </span>
              {messages.home.heroTitleSuffix}
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              {messages.home.heroDescriptionPrefix}
              <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[13px] text-ink">
                SKILL.md
              </code>
              {messages.home.heroDescriptionAfterCode}
              <strong className="font-semibold text-ink">Workflow</strong>
              {messages.home.heroDescriptionAfterWorkflow}
              <strong className="font-semibold text-ink">Before / After</strong>
              {messages.home.heroDescriptionAfterBeforeAfter}
              <strong className="font-semibold text-ink">Audit</strong>
              {messages.home.heroDescriptionAfterAudit}
              <strong className="font-semibold text-ink">Context Health</strong>
              {messages.home.heroDescriptionSuffix}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="#packs"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                {messages.home.ctaStarterPack}
              </Link>
              <Link
                href="#catalog"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-line-strong bg-surface px-5 text-sm font-semibold text-ink shadow-xs transition-all hover:border-accent/50 hover:bg-surface-elevated hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                {messages.home.ctaExplore(skills.length)}
                <ArrowDownRight
                  className="h-4 w-4 text-ink-subtle"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="studio-card rounded-2xl px-4 py-4 text-center">
              <p className="font-mono text-2xl font-bold tracking-tight text-ink">
                {skills.length}
              </p>
              <p className="mt-1 text-xs font-medium text-ink-subtle">
                {messages.home.stats.verifiedSkills}
              </p>
            </div>
            <div className="studio-card rounded-2xl px-4 py-4 text-center">
              <p className="font-mono text-2xl font-bold tracking-tight text-ink">
                {packs.length}
              </p>
              <p className="mt-1 text-xs font-medium text-ink-subtle">
                {messages.home.stats.starterPacks}
              </p>
            </div>
            <div className="studio-card rounded-2xl px-4 py-4 text-center">
              <p className="inline-flex items-center justify-center gap-1 font-mono text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                {safeCount}
              </p>
              <p className="mt-1 text-xs font-medium text-ink-subtle">
                {messages.home.stats.safeReadOnly}
              </p>
            </div>
            <div className="studio-card rounded-2xl px-4 py-4 text-center">
              <p className="inline-flex items-center justify-center gap-1 font-mono text-2xl font-bold tracking-tight text-accent">
                <Cpu className="h-5 w-5" aria-hidden="true" />~{avgMetaTokens}
              </p>
              <p className="mt-1 text-xs font-medium text-ink-subtle">
                {messages.home.stats.avgMetaTokens}
              </p>
            </div>
          </div>
        </section>

        {/* Starter Packs */}
        <section id="packs" className="scroll-mt-24 py-10 sm:py-12">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
                {messages.home.packsSection.eyebrow}
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                {messages.home.packsSection.title}
              </h2>
              <p className="max-w-2xl text-sm text-ink-muted">
                {messages.home.packsSection.description}
              </p>
            </div>
          </div>

          <StarterPackGrid packs={packs} skills={skills} />
        </section>

        {/* Skill Catalog */}
        <section id="catalog" className="scroll-mt-24 py-10 sm:py-14">
          <div className="mb-6 space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
              {messages.home.catalogSection.eyebrow}
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {messages.home.catalogSection.title}
            </h2>
            <p className="max-w-2xl text-sm text-ink-muted">
              {messages.home.catalogSection.description}
            </p>
          </div>

          <SkillCatalog skills={skills} />
        </section>
      </div>
    </div>
  );
}
