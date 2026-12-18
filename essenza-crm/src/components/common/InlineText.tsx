"use client";
import { Pencil } from "lucide-react";
import { useState, useTransition } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { Button } from "@/components/ui/Button";
import { controlClass } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";

/** Testo modificabile al volo: si tocca, si scrive, si salva. L'interfaccia si aggiorna subito. */
export function InlineText({ label, value, onSave, placeholder, emptyKey }: { label: string; value: string | null; onSave: (v: string) => Promise<{ ok: boolean; error?: string }>; placeholder?: string; emptyKey: string }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value ?? "");
  const [shown, setShown] = useState(value ?? "");
  const [, start] = useTransition();
  const toast = useToast();
  const { tb } = useLang();

  const save = () => {
    const prev = shown;
    setShown(draft);
    setEditing(false);
    start(async () => {
      const r = await onSave(draft);
      if (!r.ok) {
        setShown(prev);
        toast(r.error ?? "errors.generic", { tone: "bad" });
      } else toast("common.saved");
    });
  };

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <h3 className="text-[13px] font-medium text-ink-2"><T k={label} variant="inline" /></h3>
        {!editing ? (
          <button type="button" onClick={() => { setDraft(shown); setEditing(true); }} className="inline-flex min-h-9 items-center gap-1 rounded-full px-2.5 text-[12.5px] text-ink-2 hover:bg-sunk hover:text-ink" aria-label={`${tb("common.edit")}: ${tb(label)}`}>
            <Pencil size={14} strokeWidth={1.5} aria-hidden="true" />
            <T k="common.edit" variant="compact" />
          </button>
        ) : null}
      </div>
      {editing ? (
        <div className="space-y-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className={`${controlClass} min-h-24 leading-relaxed`}
            placeholder={placeholder}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save();
              if (e.key === "Escape") setEditing(false);
            }}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setEditing(false)}><T k="common.cancel" variant="compact" /></Button>
            <Button variant="primary" size="sm" onClick={save}><T k="common.save" variant="compact" /></Button>
          </div>
        </div>
      ) : shown ? (
        <p className="whitespace-pre-wrap leading-relaxed">{shown}</p>
      ) : (
        <button type="button" onClick={() => { setDraft(""); setEditing(true); }} className="min-h-10 text-left text-[14px] text-it hover:text-ink-2">
          <T k={emptyKey} variant="inline" />
        </button>
      )}
    </div>
  );
}
