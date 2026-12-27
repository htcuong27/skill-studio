"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import { useLocale } from "./LocaleContext";

export function InstallCommandBox({
  command,
  notes,
  onCopied,
}: {
  command: string;
  notes?: string;
  onCopied?: () => void;
}) {
  const { messages } = useLocale();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      // Fallback for older / non-secure contexts
      const textarea = document.createElement("textarea");
      textarea.value = command;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
      } catch {
        // ignore
      }
      document.body.removeChild(textarea);
    }

    setCopied(true);
    onCopied?.();
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2.5">
      <div className="studio-pre overflow-hidden rounded-xl">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2">
          <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
            <Terminal className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>{messages.stack.terminalCommand}</span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/50 ${
              copied
                ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30"
                : "bg-white/10 text-slate-200 hover:bg-white/20"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" aria-hidden="true" />
                {messages.stack.copied}
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" />
                {messages.stack.copy}
              </>
            )}
          </button>
        </div>

        <pre className="overflow-x-auto px-3.5 py-3 text-[12px] leading-relaxed text-slate-100">
          <code>
            <span className="select-none text-emerald-400">$ </span>
            {command}
          </code>
        </pre>
      </div>

      {notes && (
        <p className="text-xs leading-relaxed text-ink-subtle">{notes}</p>
      )}
    </div>
  );
}
