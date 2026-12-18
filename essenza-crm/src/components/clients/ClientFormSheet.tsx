"use client";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Switch, Textarea } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { TagInput } from "@/components/ui/TagInput";
import { useToast } from "@/components/ui/Toast";
import { useDebounced } from "@/components/ui/useDebounced";
import type { Client } from "@/db/schema";
import { createClient, phoneLookup, updateClient, type ClientInput } from "@/lib/actions/clients";
import { SOURCES } from "@/lib/enums";

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved: (id: string, name: string) => void;
  client?: Client | null;
  initialPhone?: string;
  initialName?: string;
};

function initial(c?: Client | null, phone?: string, name?: string): Required<Omit<ClientInput, "tags">> & { tags: string[] } {
  const [first, ...rest] = (name ?? "").split(" ");
  return {
    firstName: c?.firstName ?? first ?? "",
    lastName: c?.lastName ?? rest.join(" "),
    phone: c?.phoneRaw ?? c?.phoneE164 ?? phone ?? "",
    email: c?.email ?? "",
    birthDate: c?.birthDate ?? "",
    source: (c?.source as ClientInput["source"]) ?? "",
    preferredStaffId: c?.preferredStaffId ?? "",
    preferences: c?.preferences ?? "",
    notes: c?.notes ?? "",
    tags: c?.tags ?? [],
    privacyConsent: c ? !!c.privacyConsentAt : true,
    marketingConsent: c?.marketingConsent ?? false,
    healthConsent: c?.healthConsent ?? false,
    healthNotes: c?.healthNotes ?? "",
  };
}

/** Nuovo cliente / modifica cliente. Prima i campi essenziali, il resto si apre con "更多信息". */
export function ClientFormSheet({ open, onClose, onSaved, client, initialPhone, initialName }: Props) {
  const editing = !!client;
  const [f, setF] = useState(() => initial(client, initialPhone, initialName));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [more, setMore] = useState(editing);
  const [dup, setDup] = useState<{ id: string; name: string } | null>(null);
  const [pending, start] = useTransition();
  const { ref } = useApp();
  const toast = useToast();
  const router = useRouter();
  const { tb } = useLang();
  const phone = useDebounced(f.phone, 250);

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => {
    setF((x) => ({ ...x, [k]: v }));
    if (errors[k as string]) setErrors((e) => ({ ...e, [k as string]: "" }));
  };

  // controllo doppioni mentre si scrive il numero
  useEffect(() => {
    let alive = true;
    if (!phone || phone.replace(/\D/g, "").length < 8) {
      setDup(null);
      return;
    }
    phoneLookup(phone).then((r) => alive && setDup(r && r.id !== client?.id ? r : null));
    return () => {
      alive = false;
    };
  }, [phone, client?.id]);

  const save = () =>
    start(async () => {
      const res = editing ? await updateClient(client!.id, f) : await createClient(f);
      if (!res.ok) {
        setErrors("fields" in res && res.fields ? res.fields : {});
        if (res.error === "clients.duplicatePhone" && res.extra) setDup({ id: res.extra.id, name: res.extra.name });
        else toast(res.error, { tone: "bad" });
        if ("fields" in res && res.fields && Object.keys(res.fields).some((k) => !["firstName", "lastName", "phone", "privacyConsent", "marketingConsent"].includes(k))) setMore(true);
        return;
      }
      toast(editing ? "common.saved" : "clients.created", { v: { name: `${f.firstName} ${f.lastName}`.trim() } });
      router.refresh();
      onSaved(editing ? client!.id : (res as unknown as { id: string }).id, `${f.firstName} ${f.lastName}`.trim());
    });

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editing ? "clients.edit" : "clients.new"}
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={onClose}><T k="common.cancel" /></Button>
          <Button variant="primary" onClick={save} disabled={pending || !f.firstName.trim()} className="min-w-32">
            <T k={pending ? "common.saving" : "common.save"} />
          </Button>
        </div>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <Input label="fields.firstName" value={f.firstName} onChange={(e) => set("firstName", e.target.value)} error={errors.firstName} autoComplete="off" autoCapitalize="words" data-autofocus required />
          <Input label="fields.lastName" value={f.lastName} onChange={(e) => set("lastName", e.target.value)} error={errors.lastName} autoComplete="off" autoCapitalize="words" />
        </div>
        <Input label="fields.phone" type="tel" inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} error={errors.phone} hint="clients.phoneHint" autoComplete="off" />
        {dup ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-warn/40 bg-warn-soft px-3 py-2.5 text-[14px] text-warn" role="alert">
            <T k="clients.phoneExists" v={{ name: dup.name }} variant="inline" />
            <Link href={`/clienti/${dup.id}`} onClick={onClose} className="font-medium underline underline-offset-2">
              <T k="clients.openExisting" variant="compact" />
            </Link>
          </div>
        ) : null}
        <div className="divide-y divide-line rounded-md border border-line bg-surface px-3">
          <Switch checked={f.privacyConsent} onChange={(v) => set("privacyConsent", v)} label={<T k="consents.privacy" />} />
          <Switch checked={f.marketingConsent} onChange={(v) => set("marketingConsent", v)} label={<T k="consents.marketing" />} />
        </div>

        <button type="button" onClick={() => setMore((m) => !m)} aria-expanded={more} className="flex min-h-11 w-full items-center justify-between rounded-md text-[14px] font-medium text-ink-2 hover:text-ink">
          <T k="clients.moreInfo" variant="inline" />
          <ChevronDown size={18} strokeWidth={1.5} className={`transition-transform duration-200 ${more ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>

        {more ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input label="fields.email" type="email" inputMode="email" value={f.email} onChange={(e) => set("email", e.target.value)} error={errors.email} autoComplete="off" autoCapitalize="none" />
              <Input label="fields.birthDate" type="date" value={f.birthDate} onChange={(e) => set("birthDate", e.target.value)} error={errors.birthDate} max={new Date().toISOString().slice(0, 10)} />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Select label="fields.source" value={f.source} onChange={(e) => set("source", e.target.value as NonNullable<ClientInput["source"]>)} error={errors.source}>
                <option value="">—</option>
                {SOURCES.map((s) => (
                  <option key={s} value={s}>{tb(`enum.source.${s}`)}</option>
                ))}
              </Select>
              <Select label="fields.preferredStaff" value={f.preferredStaffId} onChange={(e) => set("preferredStaffId", e.target.value)}>
                <option value="">—</option>
                {ref.staff.filter((s) => s.active || s.id === f.preferredStaffId).map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </Select>
            </div>
            <Field label="fields.tags">
              <TagInput value={f.tags} onChange={(v) => set("tags", v)} />
            </Field>
            <Textarea label="fields.preferences" value={f.preferences} onChange={(e) => set("preferences", e.target.value)} placeholder={tb("clients.preferencesPlaceholder")} error={errors.preferences} rows={2} />
            <Textarea label="fields.notes" value={f.notes} onChange={(e) => set("notes", e.target.value)} error={errors.notes} rows={2} />
            <div className="rounded-md border border-line bg-surface px-3">
              <Switch checked={f.healthConsent} onChange={(v) => set("healthConsent", v)} label={<T k="consents.health" />} />
              {f.healthConsent ? (
                <div className="pb-3">
                  <Textarea label="fields.healthNotes" value={f.healthNotes} onChange={(e) => set("healthNotes", e.target.value)} hint="clients.healthHint" rows={2} />
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
        <button type="submit" className="hidden" />
      </form>
    </Sheet>
  );
}
