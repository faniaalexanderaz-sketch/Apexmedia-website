"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SectionTitle } from "@/components/common/Bits";
import { TemplatePreview } from "@/components/common/Contact";
import { useLang } from "@/components/i18n/LangProvider";
import { Bi, T } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";
import { Button } from "@/components/ui/Button";
import { Input, Switch, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { saveRecontactDays, saveTemplate } from "@/lib/actions/settings";

export type TemplateRow = { id: string; key: string; bodyIt: string; bodyZh: string; labelZh: string; labelIt: string; isPromo: boolean; updatedAt: string };

const EXAMPLE = { nome: "Giulia", trattamento: "Massaggio Spa", data: "18/12/2026", ora: "15:30", centro: "Essenza d'Oriente", codice: "K7MP Q2XA", pacchetto: "10 massaggi", sedute: "2" };

export function TemplatesSection({ templates }: { templates: TemplateRow[] }) {
  const { ref } = useApp();
  const [days, setDays] = useState(String(ref.recontactDays));
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  return (
    <div className="space-y-10">
      <section aria-labelledby="s-rc">
        <SectionTitle k="settings.recontact" id="s-rc" />
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const r = await saveRecontactDays(Number(days));
              if (!r.ok) return setErr("fields" in r && r.fields ? r.fields.days : r.error);
              setErr(null);
              toast("common.saved");
              router.refresh();
            });
          }}
        >
          <Input label="settings.recontactDays" type="number" inputMode="numeric" min={7} max={365} value={days} onChange={(e) => setDays(e.target.value)} error={err} wrapClass="w-40" className="num" />
          <Button type="submit" variant="secondary" disabled={pending} className={err ? "mb-6" : ""}><T k="common.save" variant="inline" /></Button>
        </form>
        <p className="mt-2 text-[13px] text-ink-2"><T k="settings.recontactHint" /></p>
      </section>

      <section aria-labelledby="s-tpl">
        <SectionTitle k="settings.templates" id="s-tpl" />
        <p className="mb-2 text-[14px] text-ink-2"><T k="settings.templatesHint" /></p>
        <p className="mb-5 font-mono text-[13px] text-ink-2">{"{nome} {trattamento} {data} {ora} {centro} {codice} {pacchetto} {sedute}"}</p>
        <div className="space-y-6">
          {templates.map((t) => (
            <TemplateForm key={t.id} t={t} />
          ))}
        </div>
      </section>
    </div>
  );
}

function TemplateForm({ t }: { t: TemplateRow }) {
  const [f, setF] = useState({ bodyIt: t.bodyIt, bodyZh: t.bodyZh, isPromo: t.isPromo });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const { tb } = useLang();
  const toast = useToast();
  const router = useRouter();
  const dirty = f.bodyIt !== t.bodyIt || f.bodyZh !== t.bodyZh || f.isPromo !== t.isPromo;
  return (
    <form
      className="space-y-3 rounded-lg border border-line bg-surface p-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveTemplate(t.id, f);
          if (!r.ok) {
            if ("fields" in r && r.fields) setErrors(r.fields);
            else toast(r.error, { tone: "bad" });
            return;
          }
          setErrors({});
          toast("common.saved");
          router.refresh();
        });
      }}
    >
      <h3 className="text-[16px] font-medium"><Bi zh={t.labelZh} it={t.labelIt} variant="inline" /></h3>
      <Textarea label="settings.templateIt" value={f.bodyIt} onChange={(e) => setF({ ...f, bodyIt: e.target.value })} rows={3} lang="it" error={errors.bodyIt} />
      <Textarea label="settings.templateZh" value={f.bodyZh} onChange={(e) => setF({ ...f, bodyZh: e.target.value })} rows={3} lang="zh-CN" hint="settings.templateZhHint" error={errors.bodyZh} />
      <Switch checked={f.isPromo} onChange={(v) => setF({ ...f, isPromo: v })} label={<T k="settings.templatePromo" variant="stack" />} />
      <TemplatePreview template={{ key: t.key, bodyIt: f.bodyIt, bodyZh: f.bodyZh, labelZh: t.labelZh, labelIt: t.labelIt, isPromo: f.isPromo }} vars={EXAMPLE} />
      <div className="flex justify-end">
        <Button type="submit" variant={dirty ? "primary" : "secondary"} disabled={pending || !dirty} aria-label={`${tb("common.save")}: ${t.labelIt}`}>
          <T k={pending ? "common.saving" : "common.save"} variant="inline" />
        </Button>
      </div>
    </form>
  );
}
