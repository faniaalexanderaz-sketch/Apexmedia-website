"use client";
import { useLang } from "@/components/i18n/LangProvider";
import type { LangMode } from "@/lib/enums";

const OPTIONS: { m: LangMode; label: string; title: string }[] = [
  { m: "dual", label: "中 + IT", title: "中文 + Italiano" },
  { m: "zh", label: "中文", title: "只用中文 · Solo cinese" },
  { m: "it", label: "IT", title: "Solo italiano" },
];

/** Interruttore rapido della lingua (barra laterale, menu profilo, login). */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { mode, setMode } = useLang();
  return (
    <div role="radiogroup" aria-label="语言 · Lingua" className={`inline-flex rounded-md border border-line bg-sunk/60 p-0.5 ${className}`}>
      {OPTIONS.map((o) => (
        <button
          key={o.m}
          type="button"
          role="radio"
          aria-checked={mode === o.m}
          title={o.title}
          onClick={() => setMode(o.m)}
          className={`num min-h-8 flex-1 whitespace-nowrap rounded-[5px] px-2.5 text-[12.5px] font-medium transition-colors duration-150 ${mode === o.m ? "bg-surface text-ink shadow-[0_0_0_1px_var(--line)]" : "text-ink-2 hover:text-ink"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
