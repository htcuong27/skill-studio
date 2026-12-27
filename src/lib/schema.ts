import { z } from "zod";
import type { Locale } from "./i18n";

const kebabCaseRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

const nonEmptyString = z.string().trim().min(1);

export const LocalizedStringSchema = z.object({
  en: nonEmptyString,
  vi: nonEmptyString,
});
export type LocalizedString = z.infer<typeof LocalizedStringSchema>;

export const FlexibleLocalizedStringSchema = z.union([
  nonEmptyString,
  LocalizedStringSchema,
]);
export type FlexibleLocalizedString = z.infer<
  typeof FlexibleLocalizedStringSchema
>;

export function localizedStringListSchema(min: number, max?: number) {
  let itemArray = z.array(nonEmptyString).min(min);
  if (max !== undefined) {
    itemArray = itemArray.max(max);
  }
  return z.object({
    en: itemArray,
    vi: itemArray,
  });
}

export const SkillCategorySchema = z.enum([
  "frontend",
  "backend",
  "cloud",
  "ai-data",
  "security",
  "workflow",
]);
export type SkillCategory = z.infer<typeof SkillCategorySchema>;

export const RiskLevelSchema = z.enum(["safe", "caution", "elevated"]);
export type RiskLevel = z.infer<typeof RiskLevelSchema>;

export const WorkflowStepKindSchema = z.enum([
  "read",
  "analyze",
  "command",
  "output",
]);
export type WorkflowStepKind = z.infer<typeof WorkflowStepKindSchema>;

export const AgentIdSchema = z.enum([
  "antigravity",
  "claude-code",
  "cursor",
  "codex",
  "gemini-cli",
]);
export type AgentId = z.infer<typeof AgentIdSchema>;

export const InstallScopeSchema = z.enum(["project", "global"]);
export type InstallScope = z.infer<typeof InstallScopeSchema>;

export const AccentColorSchema = z.enum(["blue", "emerald", "amber", "violet"]);
export type AccentColor = z.infer<typeof AccentColorSchema>;

export const SkillSourceSchema = z.object({
  repo: z.string().trim().min(1),
  skillPath: z.string().trim().min(1),
  githubUrl: z.string().trim().url(),
  installId: z.string().trim().min(1),
  author: z.string().trim().min(1),
  verifiedAt: z
    .string()
    .trim()
    .regex(isoDateRegex, "verifiedAt must be an ISO date (YYYY-MM-DD)"),
  verifiedBy: z.string().trim().min(1),
});
export type SkillSource = z.infer<typeof SkillSourceSchema>;

export const WorkflowStepSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  kind: WorkflowStepKindSchema,
});
export type WorkflowStep = z.infer<typeof WorkflowStepSchema>;

export const BeforeAfterSchema = z.object({
  prompt: z.string().trim().min(1),
  before: z.string().trim().min(1),
  after: z.string().trim().min(1),
  keyDifference: z.string().trim().min(1),
});
export type BeforeAfter = z.infer<typeof BeforeAfterSchema>;

export const SkillAuditSchema = z.object({
  riskLevel: RiskLevelSchema,
  riskLabel: z.string().trim().min(1),
  permissions: z.array(z.string().trim().min(1)),
  requiresCli: z.array(z.string().trim().min(1)),
  notes: z.string().trim().min(1),
});
export type SkillAudit = z.infer<typeof SkillAuditSchema>;

export const SkillMetricsSchema = z
  .object({
    metadataTokens: z.number().int().positive(),
    fullTokens: z.number().int().positive(),
  })
  .refine((data) => data.fullTokens >= data.metadataTokens, {
    message: "fullTokens must be greater than or equal to metadataTokens",
    path: ["fullTokens"],
  });
export type SkillMetrics = z.infer<typeof SkillMetricsSchema>;

export const SkillItemSchema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(kebabCaseRegex, "id must be lowercase kebab-case"),
    slug: z
      .string()
      .trim()
      .regex(kebabCaseRegex, "slug must be lowercase kebab-case"),
    name: z.string().trim().min(1),
    tagline: z.string().trim().min(1),
    summary: z.string().trim().min(1),
    category: SkillCategorySchema,
    roles: z.array(z.string().trim().min(1)).min(1),
    source: SkillSourceSchema,
    triggers: z.array(z.string().trim().min(1)).min(3).max(5),
    workflowSteps: z.array(WorkflowStepSchema).min(3).max(5),
    beforeAfter: BeforeAfterSchema,
    audit: SkillAuditSchema,
    metrics: SkillMetricsSchema,
    conflictsWith: z.array(
      z.string().trim().regex(kebabCaseRegex, "conflict ID must be kebab-case")
    ),
    supportedAgents: z.array(AgentIdSchema).min(1),
  })
  .refine((data) => data.slug === data.id, {
    message: "slug must equal id",
    path: ["slug"],
  });
export type SkillItem = z.infer<typeof SkillItemSchema>;

export const RawWorkflowStepSchema = z.object({
  title: LocalizedStringSchema,
  description: LocalizedStringSchema,
  kind: WorkflowStepKindSchema,
});
export type RawWorkflowStep = z.infer<typeof RawWorkflowStepSchema>;

export const RawBeforeAfterSchema = z.object({
  prompt: LocalizedStringSchema,
  before: FlexibleLocalizedStringSchema,
  after: FlexibleLocalizedStringSchema,
  keyDifference: LocalizedStringSchema,
});
export type RawBeforeAfter = z.infer<typeof RawBeforeAfterSchema>;

export const RawSkillAuditSchema = z.object({
  riskLevel: RiskLevelSchema,
  riskLabel: FlexibleLocalizedStringSchema,
  permissions: localizedStringListSchema(0),
  requiresCli: z.array(nonEmptyString),
  notes: LocalizedStringSchema,
});
export type RawSkillAudit = z.infer<typeof RawSkillAuditSchema>;

export const RawSkillItemSchema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(kebabCaseRegex, "id must be lowercase kebab-case"),
    slug: z
      .string()
      .trim()
      .regex(kebabCaseRegex, "slug must be lowercase kebab-case"),
    name: nonEmptyString,
    tagline: LocalizedStringSchema,
    summary: LocalizedStringSchema,
    category: SkillCategorySchema,
    roles: z.array(nonEmptyString).min(1),
    source: SkillSourceSchema,
    triggers: localizedStringListSchema(3, 5),
    workflowSteps: z.array(RawWorkflowStepSchema).min(3).max(5),
    beforeAfter: RawBeforeAfterSchema,
    audit: RawSkillAuditSchema,
    metrics: SkillMetricsSchema,
    conflictsWith: z.array(
      z.string().trim().regex(kebabCaseRegex, "conflict ID must be kebab-case")
    ),
    supportedAgents: z.array(AgentIdSchema).min(1),
  })
  .refine((data) => data.slug === data.id, {
    message: "slug must equal id",
    path: ["slug"],
  });
export type RawSkillItem = z.infer<typeof RawSkillItemSchema>;

export const RawStarterPackSchema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(kebabCaseRegex, "id must be lowercase kebab-case"),
    slug: z
      .string()
      .trim()
      .regex(kebabCaseRegex, "slug must be lowercase kebab-case"),
    role: FlexibleLocalizedStringSchema,
    title: FlexibleLocalizedStringSchema,
    description: LocalizedStringSchema,
    accentColor: AccentColorSchema,
    skillIds: z
      .array(
        z.string().trim().regex(kebabCaseRegex, "skillId must be kebab-case")
      )
      .min(1),
    recommendedScope: InstallScopeSchema,
  })
  .refine((data) => data.slug === data.id, {
    message: "slug must equal id",
    path: ["slug"],
  });
export type RawStarterPack = z.infer<typeof RawStarterPackSchema>;

export function resolveLocalizedText(
  value: FlexibleLocalizedString,
  locale: Locale
): string {
  return typeof value === "string" ? value : value[locale];
}

export function resolveSkill(raw: RawSkillItem, locale: Locale): SkillItem {
  return {
    id: raw.id,
    slug: raw.slug,
    name: raw.name,
    tagline: raw.tagline[locale],
    summary: raw.summary[locale],
    category: raw.category,
    roles: raw.roles,
    source: raw.source,
    triggers: raw.triggers[locale],
    workflowSteps: raw.workflowSteps.map((step) => ({
      title: step.title[locale],
      description: step.description[locale],
      kind: step.kind,
    })),
    beforeAfter: {
      prompt: raw.beforeAfter.prompt[locale],
      before: resolveLocalizedText(raw.beforeAfter.before, locale),
      after: resolveLocalizedText(raw.beforeAfter.after, locale),
      keyDifference: raw.beforeAfter.keyDifference[locale],
    },
    audit: {
      riskLevel: raw.audit.riskLevel,
      riskLabel: resolveLocalizedText(raw.audit.riskLabel, locale),
      permissions: raw.audit.permissions[locale],
      requiresCli: raw.audit.requiresCli,
      notes: raw.audit.notes[locale],
    },
    metrics: raw.metrics,
    conflictsWith: raw.conflictsWith,
    supportedAgents: raw.supportedAgents,
  };
}

export function resolveStarterPack(
  raw: RawStarterPack,
  locale: Locale
): StarterPack {
  return {
    id: raw.id,
    slug: raw.slug,
    role: resolveLocalizedText(raw.role, locale),
    title: resolveLocalizedText(raw.title, locale),
    description: raw.description[locale],
    accentColor: raw.accentColor,
    skillIds: raw.skillIds,
    recommendedScope: raw.recommendedScope,
  };
}

export const StarterPackSchema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(kebabCaseRegex, "id must be lowercase kebab-case"),
    slug: z
      .string()
      .trim()
      .regex(kebabCaseRegex, "slug must be lowercase kebab-case"),
    role: z.string().trim().min(1),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    accentColor: AccentColorSchema,
    skillIds: z
      .array(
        z.string().trim().regex(kebabCaseRegex, "skillId must be kebab-case")
      )
      .min(1),
    recommendedScope: InstallScopeSchema,
  })
  .refine((data) => data.slug === data.id, {
    message: "slug must equal id",
    path: ["slug"],
  });
export type StarterPack = z.infer<typeof StarterPackSchema>;
