"use client";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { Field, controlClass } from "@/components/ui/Field";
import { useDebounced } from "@/components/ui/useDebounced";
import { searchAction } from "@/lib/actions/clients";
import { formatPhone } from "@/lib/phone";

export type PickedClient = { id: string; name: string };

/** Scelta di un cliente esistente (ricerca per nome o telefono). */
export function ClientPicker({ label, value, onChange, optional }: { label: string; value: PickedClient | null; onChange: (c: PickedClient | null) => void; optional?: boolean }) {
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 150);
  const [res, setRes] = useState<Awaited<ReturnType<typeof searchAction>>["clients"]>([]);
  const { tb } = useLang();
  useEffect(() => {
    if (!dq.trim() || value) {
      setRes([]);
      return;
    }
    let alive = true;
    searchAction(dq).then((r) => alive && setRes(r.clients.slice(0, 5)));
    return () => {
      alive = false;
    };
  }, [dq, value]);
  return (
    <Field label={label} hint={optional ? "common.optional" : undefined}>
      {value ? (
        <div className="flex items-center justify-between gap-2 rounded-full border border-line bg-surface px-4 py-2">
          <span className="truncate font-medium">{value.name}</span>
          <button type="button" onClick={() => onChange(null)} className="inline-flex size-9 items-center justify-center rounded-full text-ink-2 hover:bg-sunk" aria-label={tb("common.remove")}>
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>
      ) : (
        <div>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tb("visits.searchClient")} className={controlClass} autoComplete="off" aria-label={tb(label || "fields.client")} />
          {res.length ? (
            <ul className="mt-1 divide-y divide-line rounded-md border border-line bg-surface">
              {res.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => { onChange({ id: c.id, name: `${c.firstName} ${c.lastName}`.trim() }); setQ(""); }} className="flex min-h-11 w-full items-center justify-between gap-2 px-3 text-left hover:bg-sunk">
                    <span className="truncate">{c.firstName} {c.lastName}</span>
                    <span className="num text-[12px] text-ink-2">{formatPhone(c.phoneE164)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : dq && !res.length ? (
            <p className="mt-1 text-[12px] text-it"><T k="search.noResults" variant="inline" /></p>
          ) : null}
        </div>
      )}
    </Field>
  );
}
