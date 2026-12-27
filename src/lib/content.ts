import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import { DEFAULT_LOCALE, type Locale } from "./i18n";
import {
  RawSkillItemSchema,
  RawStarterPackSchema,
  resolveSkill,
  resolveStarterPack,
  type RawSkillItem,
  type RawStarterPack,
  type SkillItem,
  type StarterPack,
} from "./schema";

const SKILLS_DIR = path.join(process.cwd(), "content", "skills");
const PACKS_DIR = path.join(process.cwd(), "content", "packs");

function loadValidatedCollection<T extends { id: string; slug: string }>(
  dir: string,
  schema: z.ZodType<T>,
  label: string
): T[] {
  if (!fs.existsSync(dir)) {
    return [];
  }

  const files = fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".json"))
    .sort((a, b) => a.localeCompare(b));

  const seenIds = new Set<string>();
  const items: T[] = [];

  for (const file of files) {
    const filePath = path.join(dir, file);
    const expectedId = path.basename(file, ".json");
    let rawJson: unknown;

    try {
      const content = fs.readFileSync(filePath, "utf8");
      rawJson = JSON.parse(content);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Invalid JSON in ${label} file "${filePath}": ${message}`);
    }

    const parsed = schema.safeParse(rawJson);
    if (!parsed.success) {
      const issues = parsed.error.issues
        .map((issue) => `${issue.path.join(".") || "<root>"}: ${issue.message}`)
        .join("; ");
      throw new Error(
        `Schema validation failed for ${label} file "${filePath}": ${issues}`
      );
    }

    if (parsed.data.id !== expectedId) {
      throw new Error(
        `Filename mismatch in ${label} file "${filePath}": expected id "${expectedId}", got "${parsed.data.id}"`
      );
    }

    if (seenIds.has(parsed.data.id)) {
      throw new Error(`Duplicate ${label} id "${parsed.data.id}" in "${filePath}"`);
    }

    seenIds.add(parsed.data.id);
    items.push(parsed.data);
  }

  return items;
}

function getAllRawSkills(): RawSkillItem[] {
  return loadValidatedCollection(SKILLS_DIR, RawSkillItemSchema, "skill").sort(
    (a, b) => a.id.localeCompare(b.id)
  );
}

function getAllRawStarterPacks(): RawStarterPack[] {
  return loadValidatedCollection(
    PACKS_DIR,
    RawStarterPackSchema,
    "pack"
  ).sort((a, b) => a.id.localeCompare(b.id));
}

export function getAllSkillSlugs(): string[] {
  return getAllRawSkills().map((skill) => skill.slug);
}

export function getAllSkills(locale: Locale = DEFAULT_LOCALE): SkillItem[] {
  return getAllRawSkills().map((skill) => resolveSkill(skill, locale));
}

export function getSkillBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE
): SkillItem | undefined {
  const raw = getAllRawSkills().find((skill) => skill.slug === slug);
  return raw ? resolveSkill(raw, locale) : undefined;
}

export function getAllStarterPacks(
  locale: Locale = DEFAULT_LOCALE
): StarterPack[] {
  return getAllRawStarterPacks().map((pack) => resolveStarterPack(pack, locale));
}

export function getStarterPackBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE
): StarterPack | undefined {
  const raw = getAllRawStarterPacks().find((pack) => pack.slug === slug);
  return raw ? resolveStarterPack(raw, locale) : undefined;
}
