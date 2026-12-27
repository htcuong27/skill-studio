import fs from "node:fs";
import path from "node:path";
import {
  RawSkillItemSchema,
  RawStarterPackSchema,
  type RawSkillItem,
  type RawStarterPack,
  type RiskLevel,
} from "../src/lib/schema";

interface ValidationError {
  file: string;
  messages: string[];
}

function readJsonFiles(dir: string): { files: string[]; error?: string } {
  if (!fs.existsSync(dir)) {
    return { files: [], error: `Directory not found: ${dir}` };
  }
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
  return { files };
}

function formatZodIssues(
  issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }>,
): string[] {
  return issues.map((issue) => {
    const fieldPath = issue.path.length > 0 ? issue.path.map(String).join(".") : "(root)";
    return `${fieldPath}: ${issue.message}`;
  });
}

function main(): void {
  const rootDir = process.cwd();
  const skillsDir = path.join(rootDir, "content", "skills");
  const packsDir = path.join(rootDir, "content", "packs");

  const errors: ValidationError[] = [];
  const skillsById = new Map<string, { item: RawSkillItem; file: string }>();
  const skillSlugs = new Map<string, string>();
  const packsById = new Map<string, { item: RawStarterPack; file: string }>();
  const packSlugs = new Map<string, string>();

  const skillDirResult = readJsonFiles(skillsDir);
  if (skillDirResult.error) {
    errors.push({ file: "content/skills", messages: [skillDirResult.error] });
  } else if (skillDirResult.files.length === 0) {
    errors.push({ file: "content/skills", messages: ["No .json skill files found."] });
  }

  for (const fileName of skillDirResult.files) {
    const relPath = path.join("content/skills", fileName);
    const fullPath = path.join(skillsDir, fileName);
    const baseName = path.basename(fileName, ".json");
    const fileErrors: string[] = [];

    let rawData: unknown;
    try {
      rawData = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push({ file: relPath, messages: [`Invalid JSON: ${msg}`] });
      continue;
    }

    const parsed = RawSkillItemSchema.safeParse(rawData);
    if (!parsed.success) {
      fileErrors.push(...formatZodIssues(parsed.error.issues));
      errors.push({ file: relPath, messages: fileErrors });
      continue;
    }

    const skill = parsed.data;
    if (skill.id !== baseName) {
      fileErrors.push(`id "${skill.id}" must match filename "${baseName}"`);
    }
    if (skill.slug !== skill.id) {
      fileErrors.push(`slug "${skill.slug}" must equal id "${skill.id}"`);
    }

    const existingId = skillsById.get(skill.id);
    if (existingId) {
      fileErrors.push(`Duplicate skill id "${skill.id}" (already defined in ${existingId.file})`);
    } else {
      skillsById.set(skill.id, { item: skill, file: relPath });
    }

    const existingSlug = skillSlugs.get(skill.slug);
    if (existingSlug && existingSlug !== relPath) {
      fileErrors.push(`Duplicate skill slug "${skill.slug}" (already defined in ${existingSlug})`);
    } else {
      skillSlugs.set(skill.slug, relPath);
    }

    if (fileErrors.length > 0) {
      errors.push({ file: relPath, messages: fileErrors });
    }
  }

  const packDirResult = readJsonFiles(packsDir);
  if (packDirResult.error) {
    errors.push({ file: "content/packs", messages: [packDirResult.error] });
  } else if (packDirResult.files.length === 0) {
    errors.push({ file: "content/packs", messages: ["No .json starter pack files found."] });
  }

  for (const fileName of packDirResult.files) {
    const relPath = path.join("content/packs", fileName);
    const fullPath = path.join(packsDir, fileName);
    const baseName = path.basename(fileName, ".json");
    const fileErrors: string[] = [];

    let rawData: unknown;
    try {
      rawData = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push({ file: relPath, messages: [`Invalid JSON: ${msg}`] });
      continue;
    }

    const parsed = RawStarterPackSchema.safeParse(rawData);
    if (!parsed.success) {
      fileErrors.push(...formatZodIssues(parsed.error.issues));
      errors.push({ file: relPath, messages: fileErrors });
      continue;
    }

    const pack = parsed.data;
    if (pack.id !== baseName) {
      fileErrors.push(`id "${pack.id}" must match filename "${baseName}"`);
    }
    if (pack.slug !== pack.id) {
      fileErrors.push(`slug "${pack.slug}" must equal id "${pack.id}"`);
    }

    const existingId = packsById.get(pack.id);
    if (existingId) {
      fileErrors.push(`Duplicate pack id "${pack.id}" (already defined in ${existingId.file})`);
    } else {
      packsById.set(pack.id, { item: pack, file: relPath });
    }

    const existingSlug = packSlugs.get(pack.slug);
    if (existingSlug && existingSlug !== relPath) {
      fileErrors.push(`Duplicate pack slug "${pack.slug}" (already defined in ${existingSlug})`);
    } else {
      packSlugs.set(pack.slug, relPath);
    }

    if (fileErrors.length > 0) {
      errors.push({ file: relPath, messages: fileErrors });
    }
  }

  // Cross-reference validation: conflictsWith
  for (const { item: skill, file } of skillsById.values()) {
    const conflictErrors: string[] = [];
    for (const conflictId of skill.conflictsWith) {
      if (conflictId === skill.id) {
        conflictErrors.push(`conflictsWith must not reference itself ("${conflictId}")`);
      } else if (!skillsById.has(conflictId)) {
        conflictErrors.push(`conflictsWith references unknown skill "${conflictId}"`);
      }
    }
    if (conflictErrors.length > 0) {
      errors.push({ file, messages: conflictErrors });
    }
  }

  // Cross-reference validation: pack.skillIds
  for (const { item: pack, file } of packsById.values()) {
    const refErrors: string[] = [];
    const seen = new Set<string>();
    for (const skillId of pack.skillIds) {
      if (!skillsById.has(skillId)) {
        refErrors.push(`skillIds references unknown skill "${skillId}"`);
      }
      if (seen.has(skillId)) {
        refErrors.push(`skillIds contains duplicate entry "${skillId}"`);
      }
      seen.add(skillId);
    }
    if (refErrors.length > 0) {
      errors.push({ file, messages: refErrors });
    }
  }

  if (errors.length > 0) {
    console.error(`\nContent validation failed (${errors.length} issue group(s)):\n`);
    for (const entry of errors) {
      console.error(`✗ ${entry.file}`);
      for (const msg of entry.messages) {
        console.error(`  - ${msg}`);
      }
    }
    console.error("");
    process.exit(1);
  }

  const allSkills = Array.from(skillsById.values()).map((entry) => entry.item);
  const metaTokens = allSkills.map((s) => s.metrics.metadataTokens);
  const fullTokens = allSkills.map((s) => s.metrics.fullTokens);
  const minMeta = Math.min(...metaTokens);
  const maxMeta = Math.max(...metaTokens);
  const totalMeta = metaTokens.reduce((sum, n) => sum + n, 0);
  const minFull = Math.min(...fullTokens);
  const maxFull = Math.max(...fullTokens);

  const riskCounts: Record<RiskLevel, number> = {
    safe: 0,
    caution: 0,
    elevated: 0,
  };
  for (const skill of allSkills) {
    riskCounts[skill.audit.riskLevel] += 1;
  }

  console.log("✓ Content validation passed");
  console.log(`  Skills: ${allSkills.length} | Starter Packs: ${packsById.size} | Locales: en, vi`);
  console.log(
    `  Metadata tokens: ${minMeta}–${maxMeta} (total ${totalMeta}) | Full tokens: ${minFull}–${maxFull}`,
  );
  console.log(
    `  Risk distribution: safe=${riskCounts.safe}, caution=${riskCounts.caution}, elevated=${riskCounts.elevated}`,
  );
}

main();
