import { describe, expect, it } from "vitest";
import {
  RawSkillItemSchema,
  RawStarterPackSchema,
  resolveSkill,
  resolveStarterPack,
  SkillItemSchema,
  StarterPackSchema,
  type RawSkillItem,
  type RawStarterPack,
  type SkillItem,
} from "../schema";
import {
  AGENT_OPTIONS,
  CATEGORY_LABELS,
  detectStackConflicts,
  evaluateContextHealth,
  generateInstallCommand,
  getAgentOptions,
  getCategoryLabels,
} from "../stack";

function makeSkill(overrides: Partial<SkillItem> & { id: string }): SkillItem {
  return {
    slug: overrides.id,
    name: overrides.name ?? overrides.id,
    tagline: "Tóm tắt ngắn cho skill kiểm thử.",
    summary:
      "Đây là skill dùng cho unit test của Skill Studio. Nó giúp kiểm tra các hàm thuần trong Stack Builder.",
    category: "frontend",
    roles: ["Frontend Developer"],
    source: {
      repo: "example/agent-skills",
      skillPath: `skills/${overrides.id}/SKILL.md`,
      githubUrl: `https://github.com/example/agent-skills/blob/main/skills/${overrides.id}/SKILL.md`,
      installId: `example/agent-skills@${overrides.id}`,
      author: "Example Team",
      verifiedAt: "2026-12-27",
      verifiedBy: "Skill Studio Curator",
    },
    triggers: [
      "Tối ưu hiệu năng component",
      "Review kiến trúc React",
      "Kiểm tra bundle size",
    ],
    workflowSteps: [
      { title: "Đọc mã nguồn", description: "Đọc file liên quan", kind: "read" },
      { title: "Phân tích", description: "Tìm điểm nghẽn", kind: "analyze" },
      { title: "Đề xuất", description: "Xuất bản sửa lỗi", kind: "output" },
    ],
    beforeAfter: {
      prompt: "Tối ưu trang chủ",
      before: "Fetch tuần tự gây waterfall",
      after: "Fetch song song với Promise.all",
      keyDifference: "Giảm thời gian chờ đáng kể",
    },
    audit: {
      riskLevel: "safe",
      riskLabel: "An toàn — Chỉ đọc",
      permissions: ["Read workspace files"],
      requiresCli: [],
      notes: "Không chạy lệnh nguy hiểm.",
    },
    metrics: {
      metadataTokens: 80,
      fullTokens: 1600,
    },
    conflictsWith: [],
    supportedAgents: [
      "antigravity",
      "claude-code",
      "cursor",
      "codex",
      "gemini-cli",
    ],
    ...overrides,
  };
}

describe("schema validation", () => {
  it("validates a well-formed SkillItem and rejects slug/id mismatch", () => {
    const valid = makeSkill({ id: "vercel-react-best-practices" });
    expect(SkillItemSchema.safeParse(valid).success).toBe(true);

    const mismatched = { ...valid, slug: "other-slug" };
    expect(SkillItemSchema.safeParse(mismatched).success).toBe(false);

    const badMetrics = makeSkill({
      id: "bad-metrics",
      metrics: { metadataTokens: 500, fullTokens: 200 },
    });
    expect(SkillItemSchema.safeParse(badMetrics).success).toBe(false);
  });

  it("validates a well-formed StarterPack", () => {
    const pack = {
      id: "frontend-nextjs",
      slug: "frontend-nextjs",
      role: "Frontend Engineer",
      title: "Frontend Next.js Starter",
      description: "Bộ skill cốt lõi cho ứng dụng React/Next.js.",
      accentColor: "blue",
      skillIds: ["vercel-react-best-practices"],
      recommendedScope: "project",
    };
    expect(StarterPackSchema.safeParse(pack).success).toBe(true);
    expect(
      StarterPackSchema.safeParse({ ...pack, skillIds: [] }).success
    ).toBe(false);
  });

  it("validates bilingual RawSkillItem and RawStarterPack and resolves by locale", () => {
    const rawSkill: RawSkillItem = {
      id: "demo-skill",
      slug: "demo-skill",
      name: "Demo Skill",
      tagline: { en: "English tagline", vi: "Mô tả tiếng Việt" },
      summary: { en: "English summary", vi: "Tóm tắt tiếng Việt" },
      category: "frontend",
      roles: ["Frontend Developer"],
      source: {
        repo: "example/skills",
        skillPath: "skills/demo-skill/SKILL.md",
        githubUrl: "https://github.com/example/skills/blob/main/skills/demo-skill/SKILL.md",
        installId: "example/skills@demo-skill",
        author: "Example",
        verifiedAt: "2026-12-27",
        verifiedBy: "Skill Studio Curator",
      },
      triggers: {
        en: ["t1", "t2", "t3"],
        vi: ["v1", "v2", "v3"],
      },
      workflowSteps: [
        { title: { en: "Read", vi: "Đọc" }, description: { en: "Read ctx", vi: "Đọc ngữ cảnh" }, kind: "read" },
        { title: { en: "Analyze", vi: "Phân tích" }, description: { en: "Check", vi: "Kiểm tra" }, kind: "analyze" },
        { title: { en: "Output", vi: "Xuất" }, description: { en: "Return", vi: "Trả kết quả" }, kind: "output" },
      ],
      beforeAfter: {
        prompt: { en: "Do X", vi: "Làm X" },
        before: "old()",
        after: { en: "new('en')", vi: "new('vi')" },
        keyDifference: { en: "Faster", vi: "Nhanh hơn" },
      },
      audit: {
        riskLevel: "safe",
        riskLabel: "Read-only Knowledge",
        permissions: { en: ["Read files"], vi: ["Đọc file"] },
        requiresCli: [],
        notes: { en: "Safe.", vi: "An toàn." },
      },
      metrics: { metadataTokens: 60, fullTokens: 1200 },
      conflictsWith: [],
      supportedAgents: ["antigravity", "claude-code"],
    };

    expect(RawSkillItemSchema.safeParse(rawSkill).success).toBe(true);
    const resolvedEn = resolveSkill(rawSkill, "en");
    const resolvedVi = resolveSkill(rawSkill, "vi");
    expect(SkillItemSchema.safeParse(resolvedEn).success).toBe(true);
    expect(resolvedEn.tagline).toBe("English tagline");
    expect(resolvedEn.beforeAfter.before).toBe("old()");
    expect(resolvedEn.beforeAfter.after).toBe("new('en')");
    expect(resolvedVi.tagline).toBe("Mô tả tiếng Việt");
    expect(resolvedVi.beforeAfter.after).toBe("new('vi')");

    const rawPack: RawStarterPack = {
      id: "demo-pack",
      slug: "demo-pack",
      role: "Frontend",
      title: { en: "Demo Pack", vi: "Gói Demo" },
      description: { en: "English desc", vi: "Mô tả tiếng Việt" },
      accentColor: "blue",
      skillIds: ["demo-skill"],
      recommendedScope: "project",
    };
    expect(RawStarterPackSchema.safeParse(rawPack).success).toBe(true);
    expect(resolveStarterPack(rawPack, "en").title).toBe("Demo Pack");
    expect(resolveStarterPack(rawPack, "vi").title).toBe("Gói Demo");
  });
});

describe("evaluateContextHealth", () => {
  it("returns optimal for empty stack", () => {
    const result = evaluateContextHealth([]);
    expect(result.totalMetadataTokens).toBe(0);
    expect(result.totalFullTokens).toBe(0);
    expect(result.level).toBe("optimal");
    expect(result.maxRecommendedTokens).toBe(700);
    expect(result.percentage).toBe(0);
  });

  it("returns optimal at boundary 350", () => {
    const skills = [
      makeSkill({ id: "skill-a", metrics: { metadataTokens: 200, fullTokens: 1200 } }),
      makeSkill({ id: "skill-b", metrics: { metadataTokens: 150, fullTokens: 1000 } }),
    ];
    const result = evaluateContextHealth(skills);
    expect(result.totalMetadataTokens).toBe(350);
    expect(result.totalFullTokens).toBe(2200);
    expect(result.level).toBe("optimal");
    expect(result.percentage).toBe(50);
  });

  it("returns moderate between 351 and 650 inclusive", () => {
    const atLow = evaluateContextHealth([
      makeSkill({ id: "skill-low", metrics: { metadataTokens: 351, fullTokens: 1200 } }),
    ]);
    expect(atLow.level).toBe("moderate");

    const atHigh = evaluateContextHealth([
      makeSkill({ id: "skill-high", metrics: { metadataTokens: 650, fullTokens: 2400 } }),
    ]);
    expect(atHigh.level).toBe("moderate");
    expect(atHigh.percentage).toBe(93);
  });

  it("returns heavy above 650 and caps percentage at 100", () => {
    const heavy = evaluateContextHealth([
      makeSkill({ id: "skill-1", metrics: { metadataTokens: 400, fullTokens: 2000 } }),
      makeSkill({ id: "skill-2", metrics: { metadataTokens: 450, fullTokens: 2200 } }),
    ]);
    expect(heavy.totalMetadataTokens).toBe(850);
    expect(heavy.level).toBe("heavy");
    expect(heavy.percentage).toBe(100);
  });
});

describe("detectStackConflicts", () => {
  it("deduplicates symmetric conflicts", () => {
    const findSkills = makeSkill({
      id: "find-skills",
      name: "Find Skills",
      category: "workflow",
      conflictsWith: ["finding-google-skills"],
    });
    const findGoogle = makeSkill({
      id: "finding-google-skills",
      name: "Finding Google Skills",
      category: "workflow",
      conflictsWith: ["find-skills"],
    });

    const conflictsEn = detectStackConflicts([findSkills, findGoogle], "en");
    const conflictsVi = detectStackConflicts([findSkills, findGoogle], "vi");
    expect(conflictsEn).toHaveLength(1);
    expect(conflictsEn[0].skillA).toBe("find-skills");
    expect(conflictsEn[0].skillB).toBe("finding-google-skills");
    expect(conflictsEn[0].reason).toContain("Find Skills");
    expect(conflictsEn[0].reason).toContain("Finding Google Skills");
    expect(conflictsEn[0].reason).toContain("overlap");
    expect(conflictsVi[0].reason).toContain("chồng chéo");
  });

  it("ignores missing partner skills and self-conflicts", () => {
    const self = makeSkill({
      id: "find-skills",
      conflictsWith: ["find-skills", "finding-google-skills"],
    });
    expect(detectStackConflicts([self])).toEqual([]);
  });

  it("returns empty array when no conflicts exist", () => {
    const a = makeSkill({ id: "alpha" });
    const b = makeSkill({ id: "beta" });
    expect(detectStackConflicts([a, b])).toEqual([]);
  });
});

describe("generateInstallCommand", () => {
  it("returns empty command for empty stack", () => {
    const res = generateInstallCommand([], "antigravity", "project");
    expect(res.command).toBe("");
    expect(res.notes.length).toBeGreaterThan(0);
  });

  it("builds project-scope command for a single skill", () => {
    const reactSkill = makeSkill({
      id: "vercel-react-best-practices",
      source: {
        repo: "vercel-labs/agent-skills",
        skillPath: "skills/react-best-practices/SKILL.md",
        githubUrl:
          "https://github.com/vercel-labs/agent-skills/blob/main/skills/react-best-practices/SKILL.md",
        installId: "vercel-labs/agent-skills@vercel-react-best-practices",
        author: "Vercel",
        verifiedAt: "2026-12-27",
        verifiedBy: "Skill Studio Curator",
      },
    });

    const res = generateInstallCommand([reactSkill], "claude-code", "project");
    expect(res.command).toBe(
      "npx skills add vercel-labs/agent-skills@vercel-react-best-practices --agent claude-code"
    );
    expect(res.notes).toContain("project");
  });

  it("adds -g for global scope and deduplicates repeated installIds", () => {
    const a = makeSkill({
      id: "cloud-run-basics",
      source: {
        repo: "google/skills",
        skillPath: "skills/cloud-run-basics/SKILL.md",
        githubUrl:
          "https://github.com/google/skills/blob/main/skills/cloud-run-basics/SKILL.md",
        installId: "google/skills@cloud-run-basics",
        author: "Google",
        verifiedAt: "2026-12-27",
        verifiedBy: "Skill Studio Curator",
      },
    });
    const b = makeSkill({
      id: "gcloud",
      source: {
        repo: "google/skills",
        skillPath: "skills/gcloud/SKILL.md",
        githubUrl:
          "https://github.com/google/skills/blob/main/skills/gcloud/SKILL.md",
        installId: "google/skills@gcloud",
        author: "Google",
        verifiedAt: "2026-12-27",
        verifiedBy: "Skill Studio Curator",
      },
    });

    const resEn = generateInstallCommand([a, a, b], "gemini-cli", "global", "en");
    const resVi = generateInstallCommand([a, a, b], "gemini-cli", "global", "vi");
    expect(resEn.command).toBe(
      "npx skills add google/skills@cloud-run-basics -g --agent gemini-cli && npx skills add google/skills@gcloud -g --agent gemini-cli"
    );
    expect(resEn.notes).toContain("Global scope");
    expect(resEn.notes).toContain("2 chained commands");
    expect(resVi.notes).toContain("global");
    expect(resVi.notes).toContain("2 lệnh");
  });

  it("warns when a selected skill does not list the target agent", () => {
    const limited = makeSkill({
      id: "cursor-only",
      name: "Cursor Only",
      supportedAgents: ["cursor"],
    });
    const res = generateInstallCommand([limited], "codex", "project");
    expect(res.notes).toContain("Cursor Only");
    expect(res.notes).toContain("Codex");
  });
});

describe("constants", () => {
  it("returns localized health labels for en (default) and vi", () => {
    const emptyEn = evaluateContextHealth([]);
    const emptyVi = evaluateContextHealth([], "vi");
    expect(emptyEn.label).toBe("No skills selected");
    expect(emptyVi.label).toBe("Chưa chọn skill");

    const heavy = [
      makeSkill({ id: "skill-1", metrics: { metadataTokens: 400, fullTokens: 2000 } }),
      makeSkill({ id: "skill-2", metrics: { metadataTokens: 450, fullTokens: 2200 } }),
    ];
    expect(evaluateContextHealth(heavy, "en").label).toBe("Heavy context");
    expect(evaluateContextHealth(heavy, "vi").label).toBe("Nặng context");
  });

  it("exposes all 5 supported agents and 6 category labels", () => {
    expect(AGENT_OPTIONS.map((o) => o.id)).toEqual([
      "antigravity",
      "claude-code",
      "cursor",
      "codex",
      "gemini-cli",
    ]);
    expect(getAgentOptions("vi")[0].hint).toContain("Antigravity");
    expect(getAgentOptions("en")[0].hint).toContain("Installs automatically");
    expect(Object.keys(CATEGORY_LABELS)).toEqual([
      "frontend",
      "backend",
      "cloud",
      "ai-data",
      "security",
      "workflow",
    ]);
    expect(Object.keys(getCategoryLabels("vi"))).toEqual(
      Object.keys(getCategoryLabels("en"))
    );
  });
});
