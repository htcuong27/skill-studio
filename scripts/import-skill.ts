import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  RawSkillItemSchema,
  type RawSkillItem,
  type RiskLevel,
} from "../src/lib/schema";

export interface RawGithubTarget {
  rawUrl: string;
  repo: string;
  skillPath: string;
  githubUrl: string;
}

export interface ParsedFrontmatter {
  name?: string;
  description?: string;
  raw: Record<string, string>;
  body: string;
}

export interface StaticRiskReport {
  riskLevel: RiskLevel;
  riskLabel: { en: string; vi: string };
  permissions: { en: string[]; vi: string[] };
  requiresCli: string[];
  findings: string[];
}

export interface BuildSkillDraftMeta {
  repo: string;
  skillPath: string;
  githubUrl: string;
  slug?: string;
}

const KNOWN_CLIS = [
  "gcloud",
  "kubectl",
  "docker",
  "npx",
  "pnpm",
  "supabase",
  "wrangler",
  "gh",
  "terraform",
  "bq",
] as const;

const ELEVATED_PATTERNS: ReadonlyArray<{
  regex: RegExp;
  label: string;
  permission: { en: string; vi: string };
}> = [
  {
    regex: /\bcurl\b[^|\n]*\|\s*(?:sudo\s+)?(?:ba|z)?sh\b/i,
    label: "Phát hiện lệnh pipe script từ mạng (`curl ... | sh/bash`)",
    permission: {
      en: "Remote shell execution",
      vi: "Thực thi script từ xa (Remote shell execution)",
    },
  },
  {
    regex: /\bwget\b[^|\n]*\|\s*(?:sudo\s+)?(?:ba|z)?sh\b/i,
    label: "Phát hiện lệnh pipe script từ mạng (`wget ... | sh/bash`)",
    permission: {
      en: "Remote shell execution",
      vi: "Thực thi script từ xa (Remote shell execution)",
    },
  },
  {
    regex: /\brm\s+-[a-zA-Z]*r[a-zA-Z]*f\b|\brm\s+-[a-zA-Z]*f[a-zA-Z]*r\b/i,
    label: "Phát hiện lệnh xóa đệ quy nguy hiểm (`rm -rf`)",
    permission: {
      en: "Destructive filesystem access",
      vi: "Xóa file/thư mục hệ thống (Destructive filesystem)",
    },
  },
  {
    regex: /(?:^|[\s;&|`(])sudo\s+/m,
    label: "Phát hiện yêu cầu quyền quản trị (`sudo`)",
    permission: {
      en: "Elevated privileges",
      vi: "Đặc quyền quản trị (Elevated privileges)",
    },
  },
  {
    regex: /\beval\s*\(/i,
    label: "Phát hiện lời gọi thực thi động (`eval(`)",
    permission: {
      en: "Dynamic code execution",
      vi: "Thực thi mã động (Dynamic code execution)",
    },
  },
  {
    regex: /\bchmod\s+(?:\+x|777)\b/i,
    label: "Phát hiện cấp quyền thực thi file (`chmod +x` / `777`)",
    permission: {
      en: "Modify file execute permissions",
      vi: "Thay đổi quyền thực thi file",
    },
  },
];

const ARBITRARY_SHELL_PATTERNS: ReadonlyArray<{ regex: RegExp; label: string }> = [
  {
    regex: /\bchild_process\b|\bexecSync\s*\(|\bspawnSync\s*\(|\bsubprocess\.(?:run|Popen|call)\b|\bos\.system\s*\(/i,
    label: "Phát hiện gọi shell command từ code (child_process/subprocess/os.system)",
  },
  {
    regex: /\bcurl\s+(?:-[a-zA-Z]+\s+)*https?:\/\/|\bwget\s+https?:\/\//i,
    label: "Phát hiện lệnh tải dữ liệu từ URL ngoài (`curl`/`wget`)",
  },
];

function stripQueryAndHash(raw: string): string {
  return raw.split(/[?#]/, 1)[0]?.replace(/\/+$/, "") ?? "";
}

function normalizeSkillPath(p: string): string {
  const cleaned = p.replace(/^\/+/, "").replace(/\/+$/, "");
  if (!cleaned) return "SKILL.md";
  return /\.md$/i.test(cleaned) ? cleaned : `${cleaned}/SKILL.md`;
}

export function toRawGithubUrl(input: string): RawGithubTarget {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error("GitHub URL or shorthand must not be empty.");
  }

  // Case 1: Shorthand owner/repo@skill
  const atMatch = trimmed.match(/^([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)@([A-Za-z0-9_.-]+)$/);
  if (atMatch) {
    const repo = atMatch[1];
    const skill = atMatch[2];
    const skillPath = `skills/${skill}/SKILL.md`;
    return {
      rawUrl: `https://raw.githubusercontent.com/${repo}/main/${skillPath}`,
      repo,
      skillPath,
      githubUrl: `https://github.com/${repo}/blob/main/${skillPath}`,
    };
  }

  // Case 2: Full URL (github.com or raw.githubusercontent.com)
  if (/^https?:\/\//i.test(trimmed)) {
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      throw new Error(`Invalid URL: "${trimmed}"`);
    }

    const segments = stripQueryAndHash(parsed.pathname)
      .split("/")
      .filter(Boolean);

    if (parsed.hostname === "raw.githubusercontent.com") {
      if (segments.length < 4) {
        throw new Error(`Invalid raw GitHub URL (expected /owner/repo/ref/path): "${trimmed}"`);
      }
      const [owner, repoName, ref, ...rest] = segments;
      const repo = `${owner}/${repoName}`;
      const skillPath = normalizeSkillPath(rest.join("/"));
      return {
        rawUrl: `https://raw.githubusercontent.com/${repo}/${ref}/${skillPath}`,
        repo,
        skillPath,
        githubUrl: `https://github.com/${repo}/blob/${ref}/${skillPath}`,
      };
    }

    if (parsed.hostname === "github.com" || parsed.hostname === "www.github.com") {
      if (segments.length < 2) {
        throw new Error(`Invalid GitHub URL (expected /owner/repo/...): "${trimmed}"`);
      }
      const [owner, repoName, mode, ref, ...rest] = segments;
      const repo = `${owner}/${repoName}`;

      if (!mode) {
        const skillPath = "SKILL.md";
        return {
          rawUrl: `https://raw.githubusercontent.com/${repo}/main/${skillPath}`,
          repo,
          skillPath,
          githubUrl: `https://github.com/${repo}/blob/main/${skillPath}`,
        };
      }

      if (mode === "blob" || mode === "raw") {
        if (!ref || rest.length === 0) {
          throw new Error(`Invalid GitHub ${mode} URL (missing ref or file path): "${trimmed}"`);
        }
        const skillPath = rest.join("/");
        return {
          rawUrl: `https://raw.githubusercontent.com/${repo}/${ref}/${skillPath}`,
          repo,
          skillPath,
          githubUrl: `https://github.com/${repo}/blob/${ref}/${skillPath}`,
        };
      }

      if (mode === "tree") {
        if (!ref) {
          throw new Error(`Invalid GitHub tree URL (missing branch/ref): "${trimmed}"`);
        }
        const skillPath = normalizeSkillPath(rest.join("/"));
        return {
          rawUrl: `https://raw.githubusercontent.com/${repo}/${ref}/${skillPath}`,
          repo,
          skillPath,
          githubUrl: `https://github.com/${repo}/blob/${ref}/${skillPath}`,
        };
      }

      throw new Error(`Unsupported GitHub URL path mode "${mode}": "${trimmed}"`);
    }

    throw new Error(`Unsupported host "${parsed.hostname}". Only github.com and raw.githubusercontent.com are supported.`);
  }

  // Case 3: Shorthand owner/repo/path/to/SKILL.md (or directory)
  const cleanShorthand = stripQueryAndHash(trimmed);
  const parts = cleanShorthand.split("/").filter(Boolean);
  if (parts.length >= 3 && /^[A-Za-z0-9_.-]+$/.test(parts[0]) && /^[A-Za-z0-9_.-]+$/.test(parts[1])) {
    const repo = `${parts[0]}/${parts[1]}`;
    const skillPath = normalizeSkillPath(parts.slice(2).join("/"));
    return {
      rawUrl: `https://raw.githubusercontent.com/${repo}/main/${skillPath}`,
      repo,
      skillPath,
      githubUrl: `https://github.com/${repo}/blob/main/${skillPath}`,
    };
  }

  throw new Error(
    `Cannot parse GitHub reference "${trimmed}". Use a github.com blob/tree URL, raw.githubusercontent.com URL, owner/repo@skill, or owner/repo/path/to/SKILL.md.`,
  );
}

function unquoteYamlScalar(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed
      .slice(1, -1)
      .replace(/\\n/g, "\n")
      .replace(/\\t/g, "\t")
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, "\\");
  }
  if (trimmed.length >= 2 && trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }
  return trimmed;
}

function foldYamlLines(lines: string[]): string {
  const paragraphs: string[] = [];
  let current: string[] = [];

  for (const line of lines) {
    if (line.trim() === "") {
      if (current.length > 0) {
        paragraphs.push(current.join(" "));
        current = [];
      }
      paragraphs.push("");
    } else {
      current.push(line.trim());
    }
  }
  if (current.length > 0) {
    paragraphs.push(current.join(" "));
  }

  return paragraphs
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function parseFrontmatter(markdown: string): ParsedFrontmatter {
  const normalized = markdown.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) {
    return { raw: {}, body: normalized.trim() };
  }

  const yamlBlock = match[1];
  const body = normalized.slice(match[0].length).trim();
  const lines = yamlBlock.split("\n");
  const raw: Record<string, string> = {};

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) {
      i += 1;
      continue;
    }

    const kvMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kvMatch) {
      i += 1;
      continue;
    }

    const key = kvMatch[1];
    const valuePart = kvMatch[2].trim();

    if (/^[>|][-+]?$/.test(valuePart)) {
      const style = valuePart[0];
      const blockLines: string[] = [];
      i += 1;
      let baseIndent: number | null = null;

      while (i < lines.length) {
        const nextLine = lines[i];
        if (nextLine.trim() === "") {
          blockLines.push("");
          i += 1;
          continue;
        }
        const indentMatch = nextLine.match(/^(\s+)/);
        if (!indentMatch) {
          break;
        }
        if (baseIndent === null) {
          baseIndent = indentMatch[1].length;
        }
        blockLines.push(nextLine.slice(Math.min(baseIndent, indentMatch[1].length)));
        i += 1;
      }

      if (style === ">") {
        raw[key] = foldYamlLines(blockLines);
      } else {
        raw[key] = blockLines.join("\n").replace(/\n+$/, "").trim();
      }
      continue;
    }

    // Single-line scalar (optionally followed by indented continuation lines for unquoted text)
    if (
      (valuePart.startsWith('"') && valuePart.endsWith('"')) ||
      (valuePart.startsWith("'") && valuePart.endsWith("'"))
    ) {
      raw[key] = unquoteYamlScalar(valuePart);
      i += 1;
      continue;
    }

    const continuation: string[] = valuePart ? [valuePart] : [];
    i += 1;
    while (i < lines.length) {
      const nextLine = lines[i];
      if (!/^\s+\S/.test(nextLine)) {
        break;
      }
      continuation.push(nextLine.trim());
      i += 1;
    }
    raw[key] = continuation.join(" ").trim();
  }

  return {
    name: raw.name || undefined,
    description: raw.description || undefined,
    raw,
    body,
  };
}

export function estimateTokens(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return Math.max(1, Math.ceil(trimmed.length / 4));
}

function extractExternalUrls(markdown: string): string[] {
  const matches = markdown.match(/https?:\/\/[^\s)>"'`\]]+/gi) ?? [];
  const unique = new Set<string>();
  for (const raw of matches) {
    const cleaned = raw.replace(/[.,;:!?]+$/, "");
    try {
      const url = new URL(cleaned);
      if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
        continue;
      }
      unique.add(cleaned);
    } catch {
      // Ignore malformed URLs in sample snippets
    }
  }
  return Array.from(unique);
}

function hasShellCodeBlock(markdown: string): boolean {
  return /```(?:bash|sh|shell|zsh)\b[\s\S]*?```/i.test(markdown);
}

export function scanStaticRisks(markdown: string): StaticRiskReport {
  const findings: string[] = [];
  const permissionsEn = new Set<string>();
  const permissionsVi = new Set<string>();
  const requiresCli: string[] = [];
  let hasElevated = false;
  let hasCaution = false;

  for (const pattern of ELEVATED_PATTERNS) {
    if (pattern.regex.test(markdown)) {
      hasElevated = true;
      findings.push(pattern.label);
      permissionsEn.add(pattern.permission.en);
      permissionsVi.add(pattern.permission.vi);
    }
  }

  for (const cli of KNOWN_CLIS) {
    const cliRegex = new RegExp(`(?:^|[\\s\`"'($;&|])${cli}(?:\\s|$|[;&|\`"')])`, "m");
    if (cliRegex.test(markdown)) {
      requiresCli.push(cli);
    }
  }
  if (requiresCli.length > 0) {
    hasCaution = true;
    findings.push(`Tham chiếu công cụ CLI: ${requiresCli.join(", ")}`);
    permissionsEn.add("Execute local CLI commands");
    permissionsVi.add("Thực thi lệnh CLI cục bộ");
  }

  for (const pattern of ARBITRARY_SHELL_PATTERNS) {
    if (pattern.regex.test(markdown)) {
      hasCaution = true;
      findings.push(pattern.label);
      permissionsEn.add("Invoke shell / network access");
      permissionsVi.add("Gọi shell / truy cập mạng");
    }
  }

  if (hasShellCodeBlock(markdown) && !hasElevated && requiresCli.length === 0) {
    hasCaution = true;
    findings.push("Chứa khối lệnh shell (`bash`/`sh`) cần rà soát trước khi chạy");
    permissionsEn.add("Execute shell commands");
    permissionsVi.add("Thực thi lệnh shell");
  }

  const externalUrls = extractExternalUrls(markdown);
  if (externalUrls.length > 0) {
    const sample = externalUrls.slice(0, 3).join(", ");
    const suffix = externalUrls.length > 3 ? ` (+${externalUrls.length - 3} URL khác)` : "";
    findings.push(`Liên kết URL ngoài (${externalUrls.length}): ${sample}${suffix}`);
  }

  let riskLevel: RiskLevel;
  let riskLabel: { en: string; vi: string };
  if (hasElevated) {
    riskLevel = "elevated";
    riskLabel = {
      en: "High Risk (Manual Audit Required)",
      vi: "Rủi ro cao (Cần kiểm duyệt kỹ)",
    };
  } else if (hasCaution) {
    riskLevel = "caution";
    riskLabel = {
      en: "Caution (CLI / Shell)",
      vi: "Lưu ý (Dùng CLI / shell)",
    };
  } else {
    riskLevel = "safe";
    riskLabel = {
      en: "Read-only Knowledge",
      vi: "Read-only Knowledge",
    };
    permissionsEn.add("Read-only documentation and guidance");
    permissionsVi.add("Chỉ đọc tài liệu & hướng dẫn (Read-only)");
  }

  return {
    riskLevel,
    riskLabel,
    permissions: {
      en: Array.from(permissionsEn),
      vi: Array.from(permissionsVi),
    },
    requiresCli,
    findings,
  };
}

function toKebabCase(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
  return slug || "imported-skill";
}

function deriveSlug(meta: BuildSkillDraftMeta, frontmatterName?: string): string {
  if (meta.slug && meta.slug.trim()) {
    return toKebabCase(meta.slug);
  }
  if (frontmatterName && frontmatterName.trim()) {
    return toKebabCase(frontmatterName);
  }
  const parts = meta.skillPath.split("/").filter(Boolean);
  const fileName = parts[parts.length - 1] ?? "";
  if (fileName.toLowerCase() === "skill.md" && parts.length >= 2) {
    return toKebabCase(parts[parts.length - 2]);
  }
  if (fileName && fileName.toLowerCase() !== "skill.md") {
    return toKebabCase(fileName.replace(/\.md$/i, ""));
  }
  const repoName = meta.repo.split("/")[1] ?? meta.repo;
  return toKebabCase(repoName);
}

function deriveInstallId(repo: string, skillPath: string, slug: string): string {
  const parts = skillPath.split("/").filter(Boolean);
  if (parts.length >= 2 && parts[parts.length - 1].toLowerCase() === "skill.md") {
    return `${repo}@${parts[parts.length - 2]}`;
  }
  return `${repo}@${slug}`;
}

export function buildSkillDraft(markdown: string, meta: BuildSkillDraftMeta): RawSkillItem {
  const parsed = parseFrontmatter(markdown);
  const slug = deriveSlug(meta, parsed.name);
  const name = parsed.name?.trim() || slug;
  const description = parsed.description?.trim() || "";
  const metadataSource = description ? `${name}\n${description}` : name;
  const metadataTokens = Math.max(1, estimateTokens(metadataSource));
  const fullTokens = Math.max(metadataTokens, estimateTokens(markdown));
  const risk = scanStaticRisks(markdown);
  const author = meta.repo.split("/")[0] || "unknown";
  const today = new Date().toISOString().slice(0, 10);

  const notesPartsEn = [
    "TODO: Curator should review the full SKILL.md, permissions, and risk level before publishing.",
  ];
  const notesPartsVi = [
    "TODO: Curator kiểm tra lại toàn bộ SKILL.md, quyền truy cập và mức rủi ro trước khi xuất bản.",
  ];
  if (risk.findings.length > 0) {
    notesPartsEn.push(`Static scan findings: ${risk.findings.join("; ")}.`);
    notesPartsVi.push(`Kết quả quét tĩnh: ${risk.findings.join("; ")}.`);
  }

  const draft: RawSkillItem = {
    id: slug,
    slug,
    name,
    tagline: {
      en: `TODO: Write a concise 1-line English tagline for ${name}.`,
      vi: `TODO: Viết mô tả ngắn 1 dòng tiếng Việt cho skill ${name}.`,
    },
    summary: {
      en: description
        ? `${description} (TODO: Refine into 2-3 clear English sentences.)`
        : `TODO: Add a 2-3 sentence English summary of the value and scope of ${name}.`,
      vi: description
        ? `${description} (TODO: Biên tập lại thành 2-3 câu tiếng Việt rõ ràng, dễ hiểu.)`
        : `TODO: Bổ sung 2-3 câu tóm tắt tiếng Việt về giá trị và phạm vi của skill ${name}.`,
    },
    category: "workflow",
    roles: ["Developer"],
    source: {
      repo: meta.repo,
      skillPath: meta.skillPath,
      githubUrl: meta.githubUrl,
      installId: deriveInstallId(meta.repo, meta.skillPath, slug),
      author,
      verifiedAt: today,
      verifiedBy: "TODO: Curator Review",
    },
    triggers: {
      en: [
        `TODO: Add sample trigger prompt 1 for ${name}`,
        `TODO: Add sample trigger prompt 2 for ${name}`,
        `TODO: Add sample trigger prompt 3 for ${name}`,
      ],
      vi: [
        `TODO: Thêm câu prompt mẫu 1 kích hoạt ${name}`,
        `TODO: Thêm câu prompt mẫu 2 kích hoạt ${name}`,
        `TODO: Thêm câu prompt mẫu 3 kích hoạt ${name}`,
      ],
    },
    workflowSteps: [
      {
        title: {
          en: "Read context & rules",
          vi: "Đọc ngữ cảnh & quy tắc",
        },
        description: {
          en: `TODO: Describe how the agent loads guidance from ${meta.skillPath}.`,
          vi: `TODO: Mô tả bước Agent nạp hướng dẫn từ ${meta.skillPath}.`,
        },
        kind: "read",
      },
      {
        title: {
          en: "Analyze request",
          vi: "Phân tích yêu cầu",
        },
        description: {
          en: "TODO: Describe how the agent evaluates the codebase or prompt against the skill checklist.",
          vi: "TODO: Mô tả cách Agent đánh giá codebase hoặc prompt theo checklist của skill.",
        },
        kind: "analyze",
      },
      {
        title: {
          en: "Output standardized result",
          vi: "Xuất kết quả chuẩn hóa",
        },
        description: {
          en: "TODO: Describe the output format or code edits produced after applying the skill.",
          vi: "TODO: Mô tả định dạng đầu ra hoặc thay đổi code sau khi áp dụng skill.",
        },
        kind: "output",
      },
    ],
    beforeAfter: {
      prompt: {
        en: `TODO: Write a realistic prompt comparing results with and without ${name}.`,
        vi: `TODO: Viết câu prompt thực tế để so sánh hiệu quả của ${name}.`,
      },
      before: {
        en: "TODO: Describe the generic / baseline response without the skill.",
        vi: "TODO: Mô tả phản hồi chung chung / thiếu chuẩn khi chưa bật skill.",
      },
      after: {
        en: "TODO: Describe the precise, best-practice response with the skill enabled.",
        vi: "TODO: Mô tả phản hồi chuẩn xác, bám sát best practices khi đã bật skill.",
      },
      keyDifference: {
        en: "TODO: Summarize the key improvement in one short sentence.",
        vi: "TODO: Tóm tắt điểm khác biệt quan trọng nhất trong 1 câu ngắn.",
      },
    },
    audit: {
      riskLevel: risk.riskLevel,
      riskLabel: risk.riskLabel,
      permissions: risk.permissions,
      requiresCli: risk.requiresCli,
      notes: {
        en: notesPartsEn.join(" "),
        vi: notesPartsVi.join(" "),
      },
    },
    metrics: {
      metadataTokens,
      fullTokens,
    },
    conflictsWith: [],
    supportedAgents: ["antigravity", "claude-code", "cursor", "codex", "gemini-cli"],
  };

  return RawSkillItemSchema.parse(draft);
}

interface CliArgs {
  target: string;
  force: boolean;
  slug?: string;
}

function parseCliArgs(argv: string[]): CliArgs {
  let target = "";
  let force = false;
  let slug: string | undefined;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--force" || arg === "-f") {
      force = true;
    } else if (arg === "--slug") {
      const next = argv[i + 1];
      if (!next) {
        throw new Error("Missing value after --slug");
      }
      slug = next;
      i += 1;
    } else if (arg.startsWith("--slug=")) {
      slug = arg.slice("--slug=".length);
    } else if (!arg.startsWith("-") && !target) {
      target = arg;
    } else {
      throw new Error(`Unexpected argument: ${arg}`);
    }
  }

  if (!target) {
    throw new Error(
      "Usage: pnpm skill:import <github-url-or-shorthand> [--slug <slug>] [--force]",
    );
  }

  return { target, force, slug };
}

async function runCli(): Promise<void> {
  const args = parseCliArgs(process.argv.slice(2));
  const resolved = toRawGithubUrl(args.target);

  console.log(`Fetching ${resolved.rawUrl} ...`);
  const response = await fetch(resolved.rawUrl, {
    headers: { Accept: "text/plain, text/markdown, */*" },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch SKILL.md (HTTP ${response.status} ${response.statusText}) from ${resolved.rawUrl}`,
    );
  }

  const markdown = await response.text();
  if (!markdown.trim()) {
    throw new Error(`Fetched file is empty: ${resolved.rawUrl}`);
  }

  const draft = buildSkillDraft(markdown, {
    repo: resolved.repo,
    skillPath: resolved.skillPath,
    githubUrl: resolved.githubUrl,
    slug: args.slug,
  });

  const outDir = path.join(process.cwd(), "content", "skills");
  const outPath = path.join(outDir, `${draft.slug}.json`);
  if (fs.existsSync(outPath) && !args.force) {
    throw new Error(
      `File already exists: ${path.relative(process.cwd(), outPath)}. Re-run with --force to overwrite.`,
    );
  }

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(draft, null, 2)}\n`, "utf8");

  const risk = scanStaticRisks(markdown);
  console.log(`\n✓ Created draft: content/skills/${draft.slug}.json`);
  console.log(`  Source: ${draft.source.githubUrl}`);
  console.log(
    `  Tokens: metadata=${draft.metrics.metadataTokens}, full=${draft.metrics.fullTokens}`,
  );
  console.log(`  Risk: ${risk.riskLevel} (${risk.riskLabel.en})`);
  if (risk.requiresCli.length > 0) {
    console.log(`  CLIs: ${risk.requiresCli.join(", ")}`);
  }
  if (risk.findings.length > 0) {
    console.log("  Findings:");
    for (const finding of risk.findings) {
      console.log(`    - ${finding}`);
    }
  } else {
    console.log("  Findings: none");
  }
  console.log(
    "\nNext steps: replace all TODO fields in English & Vietnamese, verify risk/category, then run `pnpm validate:content`.",
  );
}

const isMainModule =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMainModule) {
  runCli().catch((err) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`\n✗ Error: ${message}\n`);
    process.exit(1);
  });
}
