"use client";
import { X } from "lucide-react";
import { useState } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { controlClass } from "./Field";

/** Tag: si scrive e si preme Invio (o virgola). */
export function TagInput({ value, onChange, id }: { value: string[]; onChange: (v: string[]) => void; id?: string }) {
  const [draft, setDraft] = useState("");
  const { tb } = useLang();
  const add = (s: string) => {
    const t = s.trim().toLowerCase().replace(/,/g, "");
    if (t && !value.includes(t)) onChange([...value, t].slice(0, 12));
    setDraft("");
  };
  return (
    <div className={`${controlClass} flex flex-wrap items-center gap-1.5 !py-1.5`}>
      {value.map((t) => (
        <span key={t} className="inline-flex items-center gap-1 rounded-full bg-sunk px-3 py-1 text-[13px]">
          {t}
          <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} className="-mr-1 inline-flex size-6 items-center justify-center rounded-full text-ink-2 hover:text-ink" aria-label={`${tb("common.remove")}: ${t}`}>
            <X size={13} strokeWidth={1.5} />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(e) => (e.target.value.endsWith(",") ? add(e.target.value) : setDraft(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add(draft);
          } else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={() => draft && add(draft)}
        placeholder={value.length ? "" : tb("clients.tagsPlaceholder")}
        className="min-h-8 min-w-[8ch] flex-1 bg-transparent outline-none placeholder:text-it/80"
        enterKeyHint="done"
      />
    </div>
  );
}
