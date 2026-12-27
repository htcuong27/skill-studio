import type { Locale } from "./i18n";
import type { WorkflowStepKind } from "./schema";

export interface Messages {
  meta: {
    defaultTitle: string;
    titleTemplate: string;
    description: string;
    skillNotFoundTitle: string;
  };
  header: {
    curatedBadge: string;
    navAriaLabel: string;
    explore: string;
    starterPacks: string;
    stack: string;
    openStackAria: (count: number) => string;
    conflictTitle: string;
    languageSwitcherAria: string;
  };
  theme: {
    switchToLight: string;
    switchToDark: string;
  };
  footer: {
    description: string;
    starterPacks: string;
    exploreCatalog: string;
    manuallyVerified: string;
  };
  home: {
    heroBadge: string;
    heroTitlePart1: string;
    heroTitleHighlight1: string;
    heroTitlePart2: string;
    heroTitleHighlight2: string;
    heroTitleSuffix: string;
    heroDescriptionPrefix: string;
    heroDescriptionAfterCode: string;
    heroDescriptionAfterWorkflow: string;
    heroDescriptionAfterBeforeAfter: string;
    heroDescriptionAfterAudit: string;
    heroDescriptionSuffix: string;
    ctaStarterPack: string;
    ctaExplore: (count: number) => string;
    stats: {
      verifiedSkills: string;
      starterPacks: string;
      safeReadOnly: string;
      avgMetaTokens: string;
    };
    packsSection: {
      eyebrow: string;
      title: string;
      description: string;
    };
    catalogSection: {
      eyebrow: string;
      title: string;
      description: string;
    };
  };
  packs: {
    tokenTooltip: string;
    skillsCount: (count: number) => string;
    recommended: string;
    loaded: string;
    loadIntoStack: string;
  };
  catalog: {
    searchPlaceholder: string;
    searchAriaLabel: string;
    clearSearchAriaLabel: string;
    riskFilterAriaLabel: string;
    riskAll: string;
    riskSafe: string;
    riskCaution: string;
    riskElevated: string;
    sortAriaLabel: string;
    sortDefault: string;
    sortLightest: string;
    sortDetailed: string;
    sortAZ: string;
    categoryGroupAriaLabel: string;
    categoryAll: string;
    showingCount: (filtered: number, total: number) => string;
    reset: string;
    emptyTitle: string;
    emptyDescription: (total: number) => string;
    resetFilters: string;
  };
  skillCard: {
    overlapsWith: string;
    tokenTooltip: (meta: number, full: number) => string;
    details: string;
    selected: string;
    addToStack: string;
  };
  riskBadge: {
    safeLabel: string;
    safeShort: string;
    cautionLabel: string;
    cautionShort: string;
    elevatedLabel: string;
    elevatedShort: string;
  };
  skillDetail: {
    home: string;
    catalog: string;
    backToCatalog: string;
    tokMetadata: string;
    supportedAgents: string;
    inStack: string;
    addToStack: string;
    openStackBuilder: string;
    triggersEyebrow: string;
    triggersTitle: string;
    triggersSubtitle: string;
    workflowEyebrow: string;
    workflowTitle: string;
    workflowSubtitle: string;
    beforeAfterEyebrow: string;
    beforeAfterTitle: string;
    beforeAfterSubtitle: string;
    auditEyebrow: string;
    auditTitle: string;
    includedInPacks: string;
    relatedSkills: string;
  };
  workflowSteps: Record<WorkflowStepKind, string>;
  beforeAfter: {
    realPrompt: string;
    tablistAria: string;
    mobileBefore: string;
    mobileAfter: string;
    desktopBefore: string;
    desktopAfter: string;
    baselineBadge: string;
    withSkillBadge: string;
    keyDifference: string;
  };
  auditCard: {
    verifiedBadge: string;
    auditProfileTitle: string;
    verifiedAt: string;
    verifiedBy: string;
    permissionsTitle: string;
    requiresCliTitle: string;
    noCliRequired: string;
    conflictTitle: string;
    conflictAvoidWith: string;
    tokenCostTitle: string;
    progressiveDisclosureNote: string;
    metadataTokens: string;
    alwaysLoaded: string;
    metadataRefNote: (max: number) => string;
    fullTokens: string;
    onTrigger: string;
    fullRefNote: (max: number) => string;
    repository: string;
    author: string;
    installId: string;
    viewSourceOnGithub: string;
  };
  stack: {
    drawerTitle: string;
    drawerSubtitle: (count: number) => string;
    closeDrawerAria: string;
    emptyTitle: string;
    emptyDescription: string;
    exploreSkills: string;
    floatingSelected: (count: number) => string;
    floatingConflicts: (count: number) => string;
    floatingConflictTitle: string;
    openStackBuilder: string;
    contextHealth: string;
    alwaysLoadedMetadata: string;
    recommendedMax: (max: number) => string;
    totalFullContent: string;
    conflictBannerTitle: (count: number) => string;
    conflictBannerDesc: string;
    removeSkill: (name: string) => string;
    selectedSkillsTitle: (count: number) => string;
    clearAll: string;
    removeSkillAria: (name: string) => string;
    targetAgent: string;
    installScope: string;
    scopeProject: string;
    scopeGlobal: string;
    agentNotePrefix: string;
    terminalCommand: string;
    copy: string;
    copied: string;
    toasts: {
      addedWithConflict: (name: string) => string;
      added: (name: string) => string;
      removed: (name: string) => string;
      loadedPack: (title: string, count: number) => string;
      cleared: string;
      copiedCommand: string;
    };
  };
  notFound: {
    eyebrow: string;
    title: string;
    description: string;
    backHome: string;
  };
}

export const MESSAGES: Record<Locale, Messages> = {
  en: {
    meta: {
      defaultTitle: "Skill Studio — Curated & Visual Agent Skills Catalog",
      titleTemplate: "%s | Skill Studio",
      description:
        "Discover, audit, and combine Agent Skills with visual Workflow diagrams, Before / After comparisons, Context Health Meter, and one-line install commands for Antigravity, Claude Code, Cursor, Codex, and Gemini CLI.",
      skillNotFoundTitle: "Skill not found",
    },
    header: {
      curatedBadge: "curated",
      navAriaLabel: "Primary navigation",
      explore: "Explore",
      starterPacks: "Starter Packs",
      stack: "Stack",
      openStackAria: (count) =>
        `Open Stack Builder (${count} ${count === 1 ? "skill" : "skills"} selected)`,
      conflictTitle: "There are conflicting skills in your Stack",
      languageSwitcherAria: "Select language",
    },
    theme: {
      switchToLight: "Switch to light mode",
      switchToDark: "Switch to dark mode",
    },
    footer: {
      description:
        "A curated, visual catalog of Agent Skills for developers. Static Git-managed data validated with Zod, installed straight from each author's upstream repository.",
      starterPacks: "Starter Packs",
      exploreCatalog: "Explore Catalog",
      manuallyVerified: "Manually audited",
    },
    home: {
      heroBadge: "Audited & visual Agent Skills",
      heroTitlePart1: "Understand an Agent Skill in ",
      heroTitleHighlight1: "10 seconds",
      heroTitlePart2: ", install it in ",
      heroTitleHighlight2: "1 command",
      heroTitleSuffix: ".",
      heroDescriptionPrefix: "Instead of reading hundreds of dry lines in ",
      heroDescriptionAfterCode: ", inspect visual ",
      heroDescriptionAfterWorkflow: " diagrams, ",
      heroDescriptionAfterBeforeAfter: " comparisons, ",
      heroDescriptionAfterAudit: " profiles, and measure ",
      heroDescriptionSuffix: " before loading into your AI coding agent.",
      ctaStarterPack: "Choose a Starter Pack",
      ctaExplore: (count) => `Explore ${count} skills`,
      stats: {
        verifiedSkills: "Audited skills",
        starterPacks: "Starter Packs",
        safeReadOnly: "Read-only (Safe)",
        avgMetaTokens: "Avg metadata tokens",
      },
      packsSection: {
        eyebrow: "Starter Packs",
        title: "Start fast by role",
        description:
          "Pre-paired skill bundles tuned to keep Context Health optimal. Load a complete stack into Stack Builder with a single click.",
      },
      catalogSection: {
        eyebrow: "Curated Catalog",
        title: "All audited Agent Skills",
        description:
          "Search by technology, filter by category or risk level, and open any skill to inspect its full X-Ray breakdown.",
      },
    },
    packs: {
      tokenTooltip: "Estimated always-loaded metadata tokens",
      skillsCount: (count) => `${count} ${count === 1 ? "skill" : "skills"}`,
      recommended: "Suggested",
      loaded: "Loaded",
      loadIntoStack: "Load pack into Stack",
    },
    catalog: {
      searchPlaceholder:
        "Search by skill name, repo, technology, or trigger scenario...",
      searchAriaLabel: "Search Agent Skills",
      clearSearchAriaLabel: "Clear search query",
      riskFilterAriaLabel: "Filter by risk level",
      riskAll: "All risk levels",
      riskSafe: "Safe - Read-only",
      riskCaution: "Caution",
      riskElevated: "Elevated",
      sortAriaLabel: "Sort catalog",
      sortDefault: "Sort: Default",
      sortLightest: "Lightest tokens",
      sortDetailed: "Most detailed",
      sortAZ: "Name A–Z",
      categoryGroupAriaLabel: "Filter by category",
      categoryAll: "All",
      showingCount: (filtered, total) => `Showing ${filtered} / ${total} skills`,
      reset: "Reset",
      emptyTitle: "No matching skills found",
      emptyDescription: (total) =>
        `Try a different search keyword, pick another category, or reset filters to view all ${total} audited skills.`,
      resetFilters: "Reset filters",
    },
    skillCard: {
      overlapsWith: "Overlaps with",
      tokenTooltip: (meta, full) =>
        `Metadata: ~${meta} tokens (always loaded) · Full: ~${full} tokens (loaded on trigger)`,
      details: "Details",
      selected: "Selected",
      addToStack: "Add to Stack",
    },
    riskBadge: {
      safeLabel: "Safe - Read-only",
      safeShort: "Safe",
      cautionLabel: "Caution",
      cautionShort: "Caution",
      elevatedLabel: "Elevated",
      elevatedShort: "Elevated",
    },
    skillDetail: {
      home: "Home",
      catalog: "Catalog",
      backToCatalog: "Back to Catalog",
      tokMetadata: "tok metadata",
      supportedAgents: "Supported agents:",
      inStack: "Added to Stack",
      addToStack: "Add to Stack",
      openStackBuilder: "Open Stack Builder",
      triggersEyebrow: "Triggers",
      triggersTitle: "When does this skill activate automatically?",
      triggersSubtitle:
        "Just ask naturally using prompts like the examples below — your agent will detect the intent and load the skill on demand.",
      workflowEyebrow: "Workflow",
      workflowTitle: "How it works under the hood",
      workflowSubtitle:
        "The steps your agent follows from reading context to returning the final output.",
      beforeAfterEyebrow: "Before / After",
      beforeAfterTitle: "Visual comparison: Before & After installing",
      beforeAfterSubtitle:
        "The exact same prompt, with a clear leap in architecture quality, safety, and precision.",
      auditEyebrow: "Audit & Context Cost",
      auditTitle: "Security audit & token footprint",
      includedInPacks: "Included in Starter Packs",
      relatedSkills: "Related skills",
    },
    workflowSteps: {
      read: "Read context",
      analyze: "Analyze",
      command: "Run command",
      output: "Output",
    },
    beforeAfter: {
      realPrompt: "Real prompt",
      tablistAria: "Before and after comparison",
      mobileBefore: "Before (No skill)",
      mobileAfter: "After (With skill)",
      desktopBefore: "Before — Without skill",
      desktopAfter: "After — With skill",
      baselineBadge: "Baseline",
      withSkillBadge: "With Skill",
      keyDifference: "Key difference",
    },
    auditCard: {
      verifiedBadge: "Verified",
      auditProfileTitle: "Audit Profile & Permissions",
      verifiedAt: "Audited:",
      verifiedBy: "By:",
      permissionsTitle: "Permissions",
      requiresCliTitle: "Required CLI",
      noCliRequired: "No external CLI tools required.",
      conflictTitle: "Scope overlap (Conflict)",
      conflictAvoidWith: "Avoid installing alongside:",
      tokenCostTitle: "Context Token Cost",
      progressiveDisclosureNote:
        "Progressive Disclosure: only Metadata stays loaded; the full instructions load only when a prompt matches.",
      metadataTokens: "Metadata tokens",
      alwaysLoaded: "(always loaded)",
      metadataRefNote: (max) =>
        `Tiny footprint inside system context (reference scale: ${max} tok).`,
      fullTokens: "Full tokens",
      onTrigger: "(on trigger)",
      fullRefNote: (max) =>
        `Loaded into the conversation only when the agent activates this skill (reference: ${max.toLocaleString("en-US")} tok).`,
      repository: "Repository",
      author: "Author",
      installId: "Install ID",
      viewSourceOnGithub: "View original SKILL.md on GitHub",
    },
    stack: {
      drawerTitle: "Stack Builder",
      drawerSubtitle: (count) =>
        `${count} ${count === 1 ? "skill" : "skills"} selected · 1-line install command`,
      closeDrawerAria: "Close Stack Builder",
      emptyTitle: "Your stack is empty",
      emptyDescription:
        'Pick a Starter Pack or click "Add to Stack" on any skill to check Context Health and generate your install command.',
      exploreSkills: "Explore skills",
      floatingSelected: (count) =>
        `${count} ${count === 1 ? "skill" : "skills"} selected`,
      floatingConflicts: (count) =>
        `${count} ${count === 1 ? "conflict" : "conflicts"}`,
      floatingConflictTitle: "Conflicting skills detected",
      openStackBuilder: "Open Stack Builder",
      contextHealth: "Context Health",
      alwaysLoadedMetadata: "Always-loaded metadata:",
      recommendedMax: (max) => `Recommended ≤ ${max} tok`,
      totalFullContent: "Total full content (loaded on trigger only)",
      conflictBannerTitle: (count) =>
        `Detected ${count} skill ${count === 1 ? "conflict" : "conflicts"}`,
      conflictBannerDesc:
        "Keep only one skill per overlapping pair to avoid misfires and wasted context.",
      removeSkill: (name) => `Remove ${name}`,
      selectedSkillsTitle: (count) => `Selected skills (${count})`,
      clearAll: "Clear all",
      removeSkillAria: (name) => `Remove ${name} from Stack`,
      targetAgent: "Target agent",
      installScope: "Install scope",
      scopeProject: "Project (current folder)",
      scopeGlobal: "Global (machine-wide, -g)",
      agentNotePrefix: "Agent note:",
      terminalCommand: "Terminal Command",
      copy: "Copy",
      copied: "Copied!",
      toasts: {
        addedWithConflict: (name) => `Added ${name} — Conflict detected`,
        added: (name) => `Added ${name} to Stack`,
        removed: (name) => `Removed ${name} from Stack`,
        loadedPack: (title, count) =>
          `Loaded "${title}" (${count} ${count === 1 ? "skill" : "skills"})`,
        cleared: "Cleared all skills from Stack",
        copiedCommand: "Install command copied!",
      },
    },
    notFound: {
      eyebrow: "404 · Not Found",
      title: "Page not found",
      description:
        "The skill or URL you are looking for may have been renamed or is no longer part of the audited catalog.",
      backHome: "Back to home",
    },
  },
  vi: {
    meta: {
      defaultTitle: "Skill Studio — Kho Agent Skills tuyển chọn & trực quan hóa",
      titleTemplate: "%s | Skill Studio",
      description:
        "Khám phá, kiểm duyệt và kết hợp Agent Skills với sơ đồ Workflow, so sánh Before / After, Context Health Meter và lệnh cài đặt 1 dòng cho Antigravity, Claude Code, Cursor, Codex, Gemini CLI.",
      skillNotFoundTitle: "Không tìm thấy skill",
    },
    header: {
      curatedBadge: "curated",
      navAriaLabel: "Điều hướng chính",
      explore: "Khám phá",
      starterPacks: "Starter Packs",
      stack: "Stack",
      openStackAria: (count) => `Mở Stack Builder (${count} skills đang chọn)`,
      conflictTitle: "Có xung đột skill trong Stack",
      languageSwitcherAria: "Chọn ngôn ngữ",
    },
    theme: {
      switchToLight: "Chuyển sang giao diện sáng",
      switchToDark: "Chuyển sang giao diện tối",
    },
    footer: {
      description:
        "Kho Agent Skills đã kiểm duyệt & trực quan hóa dành cho lập trình viên. Dữ liệu tĩnh quản lý bằng Git & Zod, cài đặt trực tiếp từ repository gốc của tác giả.",
      starterPacks: "Starter Packs",
      exploreCatalog: "Khám phá Catalog",
      manuallyVerified: "Kiểm duyệt thủ công",
    },
    home: {
      heroBadge: "Agent Skills đã kiểm duyệt & trực quan hóa",
      heroTitlePart1: "Hiểu một Agent Skill trong ",
      heroTitleHighlight1: "10 giây",
      heroTitlePart2: ", cài chuẩn trong ",
      heroTitleHighlight2: "1 dòng lệnh",
      heroTitleSuffix: ".",
      heroDescriptionPrefix: "Thay vì đọc hàng trăm dòng ",
      heroDescriptionAfterCode: " khô khan, xem ngay sơ đồ ",
      heroDescriptionAfterWorkflow: ", so sánh ",
      heroDescriptionAfterBeforeAfter: ", hồ sơ ",
      heroDescriptionAfterAudit: " và đo ",
      heroDescriptionSuffix: " trước khi nạp vào AI coding agent của bạn.",
      ctaStarterPack: "Chọn Starter Pack",
      ctaExplore: (count) => `Khám phá ${count} skills`,
      stats: {
        verifiedSkills: "Skills đã kiểm duyệt",
        starterPacks: "Starter Packs",
        safeReadOnly: "Skill chỉ đọc (An toàn)",
        avgMetaTokens: "Token metadata TB",
      },
      packsSection: {
        eyebrow: "Starter Packs",
        title: "Bắt đầu nhanh theo vai trò",
        description:
          "Các bộ skill đã được phối sẵn để giữ Context Health ở mức tối ưu. Một cú nhấp để nạp trọn bộ vào Stack Builder.",
      },
      catalogSection: {
        eyebrow: "Curated Catalog",
        title: "Toàn bộ Agent Skills đã kiểm duyệt",
        description:
          "Tìm kiếm theo công nghệ, lọc theo danh mục hoặc mức rủi ro, rồi nhấn vào từng skill để xem X-Ray chi tiết.",
      },
    },
    packs: {
      tokenTooltip: "Ước tính tổng Metadata tokens nạp thường trực",
      skillsCount: (count) => `${count} skills`,
      recommended: "Gợi ý",
      loaded: "Đã nạp",
      loadIntoStack: "Nạp bộ này vào Stack",
    },
    catalog: {
      searchPlaceholder:
        "Tìm theo tên skill, repo, công nghệ hoặc tình huống kích hoạt...",
      searchAriaLabel: "Tìm kiếm Agent Skills",
      clearSearchAriaLabel: "Xóa từ khóa tìm kiếm",
      riskFilterAriaLabel: "Lọc theo mức rủi ro",
      riskAll: "Mọi mức rủi ro",
      riskSafe: "An toàn - Chỉ đọc",
      riskCaution: "Lưu ý",
      riskElevated: "Quyền cao",
      sortAriaLabel: "Sắp xếp danh sách",
      sortDefault: "Sắp xếp: Mặc định",
      sortLightest: "Nhẹ token nhất",
      sortDetailed: "Nhiều chi tiết nhất",
      sortAZ: "Tên A–Z",
      categoryGroupAriaLabel: "Lọc theo danh mục",
      categoryAll: "Tất cả",
      showingCount: (filtered, total) => `Hiển thị ${filtered} / ${total} skills`,
      reset: "Đặt lại",
      emptyTitle: "Không tìm thấy skill phù hợp",
      emptyDescription: (total) =>
        `Thử đổi từ khóa tìm kiếm, chọn danh mục khác hoặc đặt lại bộ lọc để xem toàn bộ ${total} skills đã kiểm duyệt.`,
      resetFilters: "Đặt lại bộ lọc",
    },
    skillCard: {
      overlapsWith: "Trùng phạm vi với",
      tokenTooltip: (meta, full) =>
        `Metadata: ~${meta} tokens (luôn nạp) · Full: ~${full} tokens (nạp khi kích hoạt)`,
      details: "Chi tiết",
      selected: "Đã chọn",
      addToStack: "Thêm vào Stack",
    },
    riskBadge: {
      safeLabel: "An toàn - Chỉ đọc",
      safeShort: "An toàn",
      cautionLabel: "Lưu ý",
      cautionShort: "Lưu ý",
      elevatedLabel: "Quyền cao",
      elevatedShort: "Quyền cao",
    },
    skillDetail: {
      home: "Trang chủ",
      catalog: "Catalog",
      backToCatalog: "Quay lại Catalog",
      tokMetadata: "tok metadata",
      supportedAgents: "Hỗ trợ Agent:",
      inStack: "Đã có trong Stack",
      addToStack: "Thêm vào Stack",
      openStackBuilder: "Mở Stack Builder",
      triggersEyebrow: "Triggers",
      triggersTitle: "Khi nào skill này tự động kích hoạt?",
      triggersSubtitle:
        "Bạn chỉ cần gõ tự nhiên các yêu cầu tương tự bên dưới — Agent sẽ tự nhận diện và nạp skill đúng lúc.",
      workflowEyebrow: "Workflow",
      workflowTitle: "Quy trình hoạt động bên trong",
      workflowSubtitle:
        "Các bước Agent thực thi từ lúc đọc ngữ cảnh đến khi trả kết quả.",
      beforeAfterEyebrow: "Before / After",
      beforeAfterTitle: "So sánh trực quan: Trước & Sau khi cài skill",
      beforeAfterSubtitle:
        "Cùng một câu prompt nhưng khác biệt rõ rệt về chất lượng kiến trúc, độ an toàn và độ chính xác.",
      auditEyebrow: "Audit & Context Cost",
      auditTitle: "Kiểm duyệt bảo mật & dung lượng token",
      includedInPacks: "Có mặt trong Starter Pack",
      relatedSkills: "Skills liên quan",
    },
    workflowSteps: {
      read: "Đọc dữ liệu",
      analyze: "Phân tích",
      command: "Chạy lệnh",
      output: "Xuất kết quả",
    },
    beforeAfter: {
      realPrompt: "Prompt thực tế",
      tablistAria: "So sánh trước và sau",
      mobileBefore: "Trước (Không có)",
      mobileAfter: "Sau (Đã cài skill)",
      desktopBefore: "Trước — Không có skill",
      desktopAfter: "Sau — Đã cài skill",
      baselineBadge: "Baseline",
      withSkillBadge: "With Skill",
      keyDifference: "Điểm khác biệt chính",
    },
    auditCard: {
      verifiedBadge: "Đã kiểm duyệt (Verified)",
      auditProfileTitle: "Hồ sơ Audit & Quyền truy cập",
      verifiedAt: "Ngày duyệt:",
      verifiedBy: "Bởi:",
      permissionsTitle: "Quyền sử dụng",
      requiresCliTitle: "CLI yêu cầu",
      noCliRequired: "Không yêu cầu cài thêm CLI ngoài.",
      conflictTitle: "Lưu ý trùng phạm vi (Conflict)",
      conflictAvoidWith: "Không nên cài chung với:",
      tokenCostTitle: "Chi phí Context Token",
      progressiveDisclosureNote:
        "Cơ chế Progressive Disclosure: chỉ Metadata nạp thường trực, phần chi tiết chỉ tải khi prompt khớp.",
      metadataTokens: "Metadata tokens",
      alwaysLoaded: "(luôn nạp)",
      metadataRefNote: (max) =>
        `Chiếm rất nhỏ trong context hệ thống (thước đo tham chiếu: ${max} tok).`,
      fullTokens: "Full tokens",
      onTrigger: "(khi kích hoạt)",
      fullRefNote: (max) =>
        `Chỉ nạp vào hội thoại khi Agent thật sự dùng skill này (tham chiếu: ${max.toLocaleString("vi-VN")} tok).`,
      repository: "Repository",
      author: "Tác giả",
      installId: "Install ID",
      viewSourceOnGithub: "Xem SKILL.md gốc trên GitHub",
    },
    stack: {
      drawerTitle: "Stack Builder",
      drawerSubtitle: (count) =>
        `${count} skills đang chọn · sinh lệnh cài 1 dòng`,
      closeDrawerAria: "Đóng Stack Builder",
      emptyTitle: "Stack của bạn đang trống",
      emptyDescription:
        'Chọn một Starter Pack có sẵn hoặc nhấn "Thêm vào Stack" trên từng skill để xem Context Health và tạo lệnh cài đặt.',
      exploreSkills: "Khám phá skills",
      floatingSelected: (count) => `${count} skills đã chọn`,
      floatingConflicts: (count) => `${count} xung đột`,
      floatingConflictTitle: "Có xung đột skill",
      openStackBuilder: "Mở Stack Builder",
      contextHealth: "Context Health",
      alwaysLoadedMetadata: "Metadata luôn nạp:",
      recommendedMax: (max) => `Khuyến nghị ≤ ${max} tok`,
      totalFullContent: "Tổng nội dung đầy đủ (chỉ nạp khi kích hoạt)",
      conflictBannerTitle: (count) => `Phát hiện ${count} xung đột skill`,
      conflictBannerDesc:
        "Nên giữ lại 1 skill trong mỗi cặp trùng phạm vi để tránh Agent kích hoạt nhầm hoặc tốn context.",
      removeSkill: (name) => `Gỡ ${name}`,
      selectedSkillsTitle: (count) => `Skills đã chọn (${count})`,
      clearAll: "Xóa tất cả",
      removeSkillAria: (name) => `Gỡ ${name} khỏi Stack`,
      targetAgent: "Agent đích",
      installScope: "Phạm vi cài (Scope)",
      scopeProject: "Project (thư mục hiện tại)",
      scopeGlobal: "Global (toàn máy, -g)",
      agentNotePrefix: "Ghi chú Agent:",
      terminalCommand: "Terminal Command",
      copy: "Sao chép",
      copied: "Đã sao chép!",
      toasts: {
        addedWithConflict: (name) => `Đã thêm ${name} — Lưu ý có xung đột`,
        added: (name) => `Đã thêm ${name} vào Stack`,
        removed: (name) => `Đã gỡ ${name} khỏi Stack`,
        loadedPack: (title, count) => `Đã nạp "${title}" (${count} skills)`,
        cleared: "Đã xóa toàn bộ Stack",
        copiedCommand: "Đã sao chép lệnh cài đặt!",
      },
    },
    notFound: {
      eyebrow: "404 · Not Found",
      title: "Không tìm thấy trang này",
      description:
        "Skill hoặc đường dẫn bạn đang tìm có thể đã đổi tên hoặc không còn tồn tại trong kho dữ liệu đã kiểm duyệt.",
      backHome: "Quay về trang chủ",
    },
  },
};

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale];
}
