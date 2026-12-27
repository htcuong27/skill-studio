import { DEFAULT_LOCALE, type Locale } from "./i18n";
import type {
  AgentId,
  InstallScope,
  SkillCategory,
  SkillItem,
} from "./schema";

export type ContextHealthLevel = "optimal" | "moderate" | "heavy";

export type StackConflict = {
  skillA: string;
  skillB: string;
  reason: string;
};

export type ContextHealthSummary = {
  totalMetadataTokens: number;
  totalFullTokens: number;
  level: ContextHealthLevel;
  maxRecommendedTokens: number;
  percentage: number;
  label: string;
  advice: string;
};

export type AgentOption = {
  id: AgentId;
  label: string;
  hint: string;
};

export const MAX_RECOMMENDED_TOKENS = 700;

const AGENT_OPTIONS_BY_LOCALE: Record<Locale, AgentOption[]> = {
  en: [
    {
      id: "antigravity",
      label: "Antigravity",
      hint: "Installs automatically into Antigravity's Agent Skills directory (.agents / ~/.gemini).",
    },
    {
      id: "claude-code",
      label: "Claude Code",
      hint: "Saves to .claude/skills (project) or ~/.claude/skills (global).",
    },
    {
      id: "cursor",
      label: "Cursor",
      hint: "Integrates Agent Skills into your Cursor workspace or machine-wide.",
    },
    {
      id: "codex",
      label: "Codex",
      hint: "Targets OpenAI Codex CLI and IDE agent.",
    },
    {
      id: "gemini-cli",
      label: "Gemini CLI",
      hint: "Directly compatible with Gemini CLI Agent Skills.",
    },
  ],
  vi: [
    {
      id: "antigravity",
      label: "Antigravity",
      hint: "Tự động cài vào thư mục Agent Skills của Antigravity (.agents / ~/.gemini).",
    },
    {
      id: "claude-code",
      label: "Claude Code",
      hint: "Lưu vào .claude/skills (project) hoặc ~/.claude/skills (global).",
    },
    {
      id: "cursor",
      label: "Cursor",
      hint: "Tích hợp Agent Skills cho workspace Cursor hoặc toàn máy.",
    },
    {
      id: "codex",
      label: "Codex",
      hint: "Dành cho OpenAI Codex CLI và IDE agent.",
    },
    {
      id: "gemini-cli",
      label: "Gemini CLI",
      hint: "Tương thích trực tiếp với Gemini CLI Agent Skills.",
    },
  ],
};

const CATEGORY_LABELS_BY_LOCALE: Record<
  Locale,
  Record<SkillCategory, string>
> = {
  en: {
    frontend: "Frontend & UI",
    backend: "Backend & Database",
    cloud: "Cloud & Infra",
    "ai-data": "AI & Data",
    security: "Security & Auth",
    workflow: "Dev Workflow",
  },
  vi: {
    frontend: "Frontend & UI",
    backend: "Backend & Database",
    cloud: "Cloud & Infra",
    "ai-data": "AI & Data",
    security: "Security & Auth",
    workflow: "Dev Workflow",
  },
};

export function getAgentOptions(
  locale: Locale = DEFAULT_LOCALE
): AgentOption[] {
  return AGENT_OPTIONS_BY_LOCALE[locale];
}

export function getCategoryLabels(
  locale: Locale = DEFAULT_LOCALE
): Record<SkillCategory, string> {
  return CATEGORY_LABELS_BY_LOCALE[locale];
}

export const AGENT_OPTIONS: AgentOption[] = getAgentOptions(DEFAULT_LOCALE);

export const CATEGORY_LABELS: Record<SkillCategory, string> =
  getCategoryLabels(DEFAULT_LOCALE);

const AGENT_LABELS: Record<AgentId, string> = {
  antigravity: "Antigravity",
  "claude-code": "Claude Code",
  cursor: "Cursor",
  codex: "Codex",
  "gemini-cli": "Gemini CLI",
};

export function evaluateContextHealth(
  skills: SkillItem[],
  locale: Locale = DEFAULT_LOCALE
): ContextHealthSummary {
  const totalMetadataTokens = skills.reduce(
    (sum, skill) => sum + skill.metrics.metadataTokens,
    0
  );
  const totalFullTokens = skills.reduce(
    (sum, skill) => sum + skill.metrics.fullTokens,
    0
  );
  const maxRecommendedTokens = MAX_RECOMMENDED_TOKENS;
  const percentage = Math.min(
    100,
    Math.round((totalMetadataTokens / maxRecommendedTokens) * 100)
  );

  if (totalMetadataTokens <= 350) {
    if (locale === "vi") {
      return {
        totalMetadataTokens,
        totalFullTokens,
        level: "optimal",
        maxRecommendedTokens,
        percentage,
        label:
          skills.length === 0 ? "Chưa chọn skill" : "Tối ưu (Nhẹ context)",
        advice:
          skills.length === 0
            ? "Chọn một Starter Pack hoặc thêm skill lẻ để bắt đầu xây dựng Stack."
            : "Lượng metadata token nạp sẵn rất gọn. Agent giữ được độ tập trung cao và ít nhiễu.",
      };
    }
    return {
      totalMetadataTokens,
      totalFullTokens,
      level: "optimal",
      maxRecommendedTokens,
      percentage,
      label:
        skills.length === 0 ? "No skills selected" : "Optimal (Light context)",
      advice:
        skills.length === 0
          ? "Pick a Starter Pack or add individual skills to start building your Stack."
          : "Always-loaded metadata footprint is lean. Your agent stays focused with minimal noise.",
    };
  }

  if (totalMetadataTokens <= 650) {
    if (locale === "vi") {
      return {
        totalMetadataTokens,
        totalFullTokens,
        level: "moderate",
        maxRecommendedTokens,
        percentage,
        label: "Trung bình (Cần lưu ý)",
        advice:
          "Số lượng skill khá dày. Hãy kiểm tra lại xem dự án hiện tại có thực sự cần toàn bộ danh sách này không.",
      };
    }
    return {
      totalMetadataTokens,
      totalFullTokens,
      level: "moderate",
      maxRecommendedTokens,
      percentage,
      label: "Moderate (Watch budget)",
      advice:
        "Your skill list is getting dense. Double-check whether this project actually needs every selected skill.",
    };
  }

  if (locale === "vi") {
    return {
      totalMetadataTokens,
      totalFullTokens,
      level: "heavy",
      maxRecommendedTokens,
      percentage,
      label: "Nặng context",
      advice:
        "Tổng metadata token vượt ngưỡng khuyến nghị. Nên gỡ bớt skill ít dùng hoặc tách sang phạm vi project riêng.",
    };
  }
  return {
    totalMetadataTokens,
    totalFullTokens,
    level: "heavy",
    maxRecommendedTokens,
    percentage,
    label: "Heavy context",
    advice:
      "Total metadata tokens exceed the recommended threshold. Consider removing rarely used skills or splitting them by project scope.",
  };
}

export function detectStackConflicts(
  skills: SkillItem[],
  locale: Locale = DEFAULT_LOCALE
): StackConflict[] {
  const byId = new Map(skills.map((skill) => [skill.id, skill]));
  const seenPairs = new Set<string>();
  const conflicts: StackConflict[] = [];

  for (const skill of skills) {
    for (const conflictId of skill.conflictsWith) {
      if (conflictId === skill.id) {
        continue;
      }

      const other = byId.get(conflictId);
      if (!other) {
        continue;
      }

      const [firstId, secondId] = [skill.id, other.id].sort((a, b) =>
        a.localeCompare(b)
      );
      const pairKey = `${firstId}::${secondId}`;
      if (seenPairs.has(pairKey)) {
        continue;
      }

      seenPairs.add(pairKey);
      const first = byId.get(firstId) ?? skill;
      const second = byId.get(secondId) ?? other;

      const isWorkflowPair =
        first.category === "workflow" && second.category === "workflow";

      const reason =
        locale === "vi"
          ? isWorkflowPair
            ? `${first.name} và ${second.name} có chức năng chồng chéo trong nhóm Workflow (tìm/khám phá skill). Chỉ nên giữ 1 skill để tránh Agent kích hoạt nhầm.`
            : `${first.name} và ${second.name} được đánh dấu xung đột chức năng. Nên giữ lại 1 skill phù hợp nhất để tránh nhiễu context.`
          : isWorkflowPair
            ? `${first.name} and ${second.name} overlap in the Workflow category (skill discovery). Keep only one to prevent misfires.`
            : `${first.name} and ${second.name} are marked as functionally conflicting. Keep the best fit to avoid context noise.`;

      conflicts.push({
        skillA: first.id,
        skillB: second.id,
        reason,
      });
    }
  }

  return conflicts;
}

export function generateInstallCommand(
  skills: SkillItem[],
  agent: AgentId,
  scope: InstallScope,
  locale: Locale = DEFAULT_LOCALE
): { command: string; notes: string } {
  if (skills.length === 0) {
    return {
      command: "",
      notes:
        locale === "vi"
          ? "Chọn ít nhất 1 skill trong danh sách để tạo lệnh cài đặt."
          : "Select at least 1 skill to generate an install command.",
    };
  }

  const uniqueSkills: SkillItem[] = [];
  const seenInstallIds = new Set<string>();
  for (const skill of skills) {
    if (!seenInstallIds.has(skill.source.installId)) {
      seenInstallIds.add(skill.source.installId);
      uniqueSkills.push(skill);
    }
  }

  const scopeFlag = scope === "global" ? " -g" : "";
  const agentFlag = ` --agent ${agent}`;

  const command = uniqueSkills
    .map(
      (skill) =>
        `npx skills add ${skill.source.installId}${scopeFlag}${agentFlag}`
    )
    .join(" && ");

  const unsupported = uniqueSkills
    .filter((skill) => !skill.supportedAgents.includes(agent))
    .map((skill) => skill.name);

  const agentOptions = getAgentOptions(locale);
  const agentHint = agentOptions.find((opt) => opt.id === agent)?.hint;

  if (locale === "vi") {
    const scopeNote =
      scope === "global"
        ? `Phạm vi global (-g): áp dụng cho mọi dự án dùng ${AGENT_LABELS[agent]} trên máy.`
        : `Phạm vi project: chỉ cài cho thư mục dự án hiện tại của ${AGENT_LABELS[agent]}.`;

    const parts = [scopeNote];
    if (agentHint) {
      parts.push(agentHint);
    }
    if (uniqueSkills.length > 1) {
      parts.push(
        `Gồm ${uniqueSkills.length} lệnh nối bằng && để cài lần lượt từng skill đã chọn.`
      );
    }
    if (unsupported.length > 0) {
      parts.push(
        `Lưu ý tương thích: ${unsupported.join(", ")} chưa đánh dấu hỗ trợ chính thức cho ${AGENT_LABELS[agent]}.`
      );
    }
    return { command, notes: parts.join(" ") };
  }

  const scopeNote =
    scope === "global"
      ? `Global scope (-g): applies to all ${AGENT_LABELS[agent]} projects on this machine.`
      : `Project scope: installs only into the current ${AGENT_LABELS[agent]} project directory.`;

  const parts = [scopeNote];
  if (agentHint) {
    parts.push(agentHint);
  }
  if (uniqueSkills.length > 1) {
    parts.push(
      `Includes ${uniqueSkills.length} chained commands (&&) to install each selected skill in sequence.`
    );
  }
  if (unsupported.length > 0) {
    parts.push(
      `Compatibility note: ${unsupported.join(", ")} does not list official support for ${AGENT_LABELS[agent]}.`
    );
  }

  return {
    command,
    notes: parts.join(" "),
  };
}
