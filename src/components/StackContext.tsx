"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import type { AgentId, InstallScope, SkillItem } from "@/lib/schema";
import {
  detectStackConflicts,
  evaluateContextHealth,
  generateInstallCommand,
  type ContextHealthSummary,
  type StackConflict,
} from "@/lib/stack";

const STORAGE_KEY = "skill-studio-stack";

interface StoredStack {
  skillIds: string[];
  agent: AgentId;
  scope: InstallScope;
}

interface ToastState {
  id: number;
  message: string;
  tone: "info" | "success" | "warning";
}

interface StackContextValue {
  allSkills: SkillItem[];
  selectedIds: string[];
  selectedSkills: SkillItem[];
  agent: AgentId;
  scope: InstallScope;
  isDrawerOpen: boolean;
  hydrated: boolean;
  health: ContextHealthSummary;
  conflicts: StackConflict[];
  installCommand: { command: string; notes: string };
  toast: ToastState | null;
  hasSkill: (skillId: string) => boolean;
  toggleSkill: (skillId: string) => void;
  addSkill: (skillId: string) => void;
  removeSkill: (skillId: string) => void;
  loadPack: (
    skillIds: string[],
    packTitle: string,
    recommendedScope?: InstallScope
  ) => void;
  clearStack: () => void;
  setAgent: (agent: AgentId) => void;
  setScope: (scope: InstallScope) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  showToast: (message: string, tone?: ToastState["tone"]) => void;
}

const VALID_AGENTS: AgentId[] = [
  "antigravity",
  "claude-code",
  "cursor",
  "codex",
  "gemini-cli",
];
const VALID_SCOPES: InstallScope[] = ["project", "global"];

const StackContext = createContext<StackContextValue | null>(null);

export function StackProvider({
  skills,
  locale = DEFAULT_LOCALE,
  children,
}: {
  skills: SkillItem[];
  locale?: Locale;
  children: ReactNode;
}) {
  const messages = useMemo(() => getMessages(locale), [locale]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [agent, setAgentState] = useState<AgentId>("antigravity");
  const [scope, setScopeState] = useState<InstallScope>("project");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const validSkillIdSet = useMemo(
    () => new Set(skills.map((s) => s.id)),
    [skills]
  );

  const skillById = useMemo(
    () => new Map(skills.map((s) => [s.id, s])),
    [skills]
  );

  // Hydrate safely from localStorage on client mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredStack>;
        if (Array.isArray(parsed.skillIds)) {
          const filtered = Array.from(
            new Set(
              parsed.skillIds.filter(
                (id): id is string =>
                  typeof id === "string" && validSkillIdSet.has(id)
              )
            )
          );
          setSelectedIds(filtered);
        }
        if (parsed.agent && VALID_AGENTS.includes(parsed.agent)) {
          setAgentState(parsed.agent);
        }
        if (parsed.scope && VALID_SCOPES.includes(parsed.scope)) {
          setScopeState(parsed.scope);
        }
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, [validSkillIdSet]);

  // Persist changes after initial hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: StoredStack = { skillIds: selectedIds, agent, scope };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [selectedIds, agent, scope, hydrated]);

  // Clean up toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastState["tone"] = "success") => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast({ id: Date.now(), message, tone });
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
      }, 2600);
    },
    []
  );

  const hasSkill = useCallback(
    (skillId: string) => selectedIds.includes(skillId),
    [selectedIds]
  );

  const addSkill = useCallback(
    (skillId: string) => {
      if (!validSkillIdSet.has(skillId)) return;
      setSelectedIds((prev) => {
        if (prev.includes(skillId)) return prev;
        const skill = skillById.get(skillId);
        if (skill) {
          const nextSkills = [...prev, skillId]
            .map((id) => skillById.get(id))
            .filter((s): s is SkillItem => Boolean(s));
          const conflicts = detectStackConflicts(nextSkills, locale);
          if (conflicts.length > 0 && conflicts.some((c) => c.skillA === skillId || c.skillB === skillId)) {
            showToast(messages.stack.toasts.addedWithConflict(skill.name), "warning");
          } else {
            showToast(messages.stack.toasts.added(skill.name), "success");
          }
        }
        return [...prev, skillId];
      });
    },
    [locale, messages, skillById, showToast, validSkillIdSet]
  );

  const removeSkill = useCallback(
    (skillId: string) => {
      setSelectedIds((prev) => {
        if (!prev.includes(skillId)) return prev;
        const skill = skillById.get(skillId);
        if (skill) showToast(messages.stack.toasts.removed(skill.name), "info");
        return prev.filter((id) => id !== skillId);
      });
    },
    [messages, skillById, showToast]
  );

  const toggleSkill = useCallback(
    (skillId: string) => {
      if (selectedIds.includes(skillId)) {
        removeSkill(skillId);
      } else {
        addSkill(skillId);
      }
    },
    [selectedIds, addSkill, removeSkill]
  );

  const loadPack = useCallback(
    (
      skillIds: string[],
      packTitle: string,
      recommendedScope?: InstallScope
    ) => {
      const valid = Array.from(
        new Set(skillIds.filter((id) => validSkillIdSet.has(id)))
      );
      setSelectedIds(valid);
      if (recommendedScope && VALID_SCOPES.includes(recommendedScope)) {
        setScopeState(recommendedScope);
      }
      showToast(messages.stack.toasts.loadedPack(packTitle, valid.length), "success");
    },
    [messages, showToast, validSkillIdSet]
  );

  const clearStack = useCallback(() => {
    setSelectedIds([]);
    showToast(messages.stack.toasts.cleared, "info");
  }, [messages, showToast]);

  const setAgent = useCallback((next: AgentId) => {
    setAgentState(next);
  }, []);

  const setScope = useCallback((next: InstallScope) => {
    setScopeState(next);
  }, []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const selectedSkills = useMemo(
    () =>
      selectedIds
        .map((id) => skillById.get(id))
        .filter((s): s is SkillItem => Boolean(s)),
    [selectedIds, skillById]
  );

  const health = useMemo(
    () => evaluateContextHealth(selectedSkills, locale),
    [selectedSkills, locale]
  );

  const conflicts = useMemo(
    () => detectStackConflicts(selectedSkills, locale),
    [selectedSkills, locale]
  );

  const installCommand = useMemo(
    () => generateInstallCommand(selectedSkills, agent, scope, locale),
    [selectedSkills, agent, scope, locale]
  );

  const value = useMemo<StackContextValue>(
    () => ({
      allSkills: skills,
      selectedIds,
      selectedSkills,
      agent,
      scope,
      isDrawerOpen,
      hydrated,
      health,
      conflicts,
      installCommand,
      toast,
      hasSkill,
      toggleSkill,
      addSkill,
      removeSkill,
      loadPack,
      clearStack,
      setAgent,
      setScope,
      openDrawer,
      closeDrawer,
      showToast,
    }),
    [
      skills,
      selectedIds,
      selectedSkills,
      agent,
      scope,
      isDrawerOpen,
      hydrated,
      health,
      conflicts,
      installCommand,
      toast,
      hasSkill,
      toggleSkill,
      addSkill,
      removeSkill,
      loadPack,
      clearStack,
      setAgent,
      setScope,
      openDrawer,
      closeDrawer,
      showToast,
    ]
  );

  return (
    <StackContext.Provider value={value}>{children}</StackContext.Provider>
  );
}

export function useStack() {
  const ctx = useContext(StackContext);
  if (!ctx) {
    throw new Error("useStack must be used within a StackProvider");
  }
  return ctx;
}
