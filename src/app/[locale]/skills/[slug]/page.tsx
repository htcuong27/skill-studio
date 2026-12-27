import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllSkillSlugs,
  getAllSkills,
  getAllStarterPacks,
  getSkillBySlug,
} from "@/lib/content";
import { isLocale, SUPPORTED_LOCALES } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { SkillDetailView } from "@/components/SkillDetailView";

interface SkillPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  const slugs = getAllSkillSlugs();
  return SUPPORTED_LOCALES.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug }))
  );
}

export async function generateMetadata({
  params,
}: SkillPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) {
    return {};
  }
  const messages = getMessages(locale);
  const skill = getSkillBySlug(slug, locale);
  if (!skill) {
    return { title: messages.meta.skillNotFoundTitle };
  }
  return {
    title: skill.name,
    description: `${skill.tagline} — ${skill.summary}`,
    alternates: {
      canonical: `/${locale}/skills/${slug}`,
      languages: {
        en: `/en/skills/${slug}`,
        vi: `/vi/skills/${slug}`,
        "x-default": `/en/skills/${slug}`,
      },
    },
  };
}

export default async function SkillDetailPage({ params }: SkillPageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const skill = getSkillBySlug(slug, locale);

  if (!skill) {
    notFound();
  }

  const allSkills = getAllSkills(locale);
  const allPacks = getAllStarterPacks(locale);

  const conflictingSkills = allSkills.filter((s) =>
    skill.conflictsWith.includes(s.id)
  );

  const relatedSkills = allSkills
    .filter(
      (s) =>
        s.id !== skill.id &&
        !skill.conflictsWith.includes(s.id) &&
        s.category === skill.category
    )
    .slice(0, 3);

  const containingPacks = allPacks.filter((pack) =>
    pack.skillIds.includes(skill.id)
  );

  return (
    <div className="studio-backdrop">
      <SkillDetailView
        skill={skill}
        conflictingSkills={conflictingSkills}
        relatedSkills={relatedSkills}
        containingPacks={containingPacks}
      />
    </div>
  );
}
