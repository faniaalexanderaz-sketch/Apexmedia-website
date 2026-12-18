"use client";
import { ArrowDown, ArrowUp, Pencil, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SectionTitle } from "@/components/common/Bits";
import { useLang } from "@/components/i18n/LangProvider";
import { Bi, T } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";
import { Button, IconButton } from "@/components/ui/Button";
import { Input, Select, Switch } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { moveTreatment, saveTreatment } from "@/lib/actions/settings";
import { CATEGORIES, type Category } from "@/lib/enums";
import { fmtMoney, parseMoney } from "@/lib/format";

type Tr = ReturnType<typeof useApp>["ref"]["treatments"][number];

/** Listino: nomi in cinese e italiano, durata, prezzo. I trattamenti tolti restano nello storico. */
export function TreatmentsSection() {
  const { ref } = useApp();
  const { mode, tb } = useLang();
  const router = useRouter();
  const toast = useToast();
  const [, start] = useTransition();
  const [edit, setEdit] = useState<Tr | "new" | null>(null);

  const move = (id: string, dir: -1 | 1) =>
    start(async () => {
      const r = await moveTreatment(id, dir);
      if (!r.ok) toast(r.error, { tone: "bad" });
      router.refresh();
    });

  return (
    <section aria-labelledby="s-tr">
      <SectionTitle k="settings.treatments" count={ref.treatments.length} id="s-tr">
        <Button size="sm" variant="primary" icon={<Plus size={15} strokeWidth={1.5} />} onClick={() => setEdit("new")}>
          <T k="settings.treatmentNew" variant="compact" />
        </Button>
      </SectionTitle>
      <p className="mb-4 text-[14px] text-ink-2"><T k="settings.treatmentsHint" /></p>
      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {ref.treatments.map((t, i) => (
          <li key={t.id} className={`flex items-center gap-2 py-1.5 pl-4 pr-1 ${t.active ? "" : "opacity-55"}`}>
            <div className="min-w-0 flex-1 py-1">
              <Bi zh={t.nameZh} it={t.nameIt} variant="inline" className="text-[15px]" />
              <p className="num text-[13px] text-ink-2">
                {fmtMoney(t.priceCents, mode)} · {t.durationMin}′ · <T k={`enum.category.${t.category}`} variant="compact" />
                {!t.active ? <> · <T k="settings.inactive" variant="compact" /></> : null}
              </p>
            </div>
            <IconButton label={tb("settings.moveUp")} disabled={i === 0} onClick={() => move(t.id, -1)}><ArrowUp size={16} strokeWidth={1.5} /></IconButton>
            <IconButton label={tb("settings.moveDown")} disabled={i === ref.treatments.length - 1} onClick={() => move(t.id, 1)}><ArrowDown size={16} strokeWidth={1.5} /></IconButton>
            <IconButton label={tb("common.edit")} onClick={() => setEdit(t)}><Pencil size={16} strokeWidth={1.5} /></IconButton>
          </li>
        ))}
      </ul>
      {edit ? <TreatmentSheet t={edit === "new" ? null : edit} onClose={() => setEdit(null)} /> : null}
    </section>
  );
}

function TreatmentSheet({ t, onClose }: { t: Tr | null; onClose: () => void }) {
  const [f, setF] = useState({
    nameZh: t?.nameZh ?? "",
    nameIt: t?.nameIt ?? "",
    category: (t?.category ?? "massaggio") as Category,
    durationMin: String(t?.durationMin ?? 60),
    price: t ? (t.priceCents / 100).toFixed(2).replace(".", ",") : "",
    active: t?.active ?? true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const { tb } = useLang();
  const toast = useToast();
  const router = useRouter();

  const save = () =>
    start(async () => {
      const cents = parseMoney(f.price);
      if (cents === null) return setErrors({ priceCents: "errors.amount" });
      const r = await saveTreatment(t?.id ?? null, { nameZh: f.nameZh, nameIt: f.nameIt, category: f.category, durationMin: Number(f.durationMin), priceCents: cents, active: f.active, sortOrder: t?.sortOrder });
      if (!r.ok) {
        if ("fields" in r && r.fields) setErrors(r.fields);
        else toast(r.error, { tone: "bad" });
        return;
      }
      toast("common.saved");
      onClose();
      router.refresh();
    });

  return (
    <Sheet
      open
      onClose={onClose}
      title={t ? "settings.treatmentEdit" : "settings.treatmentNew"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}><T k="common.cancel" /></Button>
          <Button variant="primary" onClick={save} disabled={pending}><T k={pending ? "common.saving" : "common.save"} /></Button>
        </div>
      }
    >
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <Input label="settings.nameZh" value={f.nameZh} onChange={(e) => setF({ ...f, nameZh: e.target.value })} error={errors.nameZh} lang="zh-CN" data-autofocus />
        <Input label="settings.nameIt" value={f.nameIt} onChange={(e) => setF({ ...f, nameIt: e.target.value })} error={errors.nameIt} lang="it" />
        <Select label="settings.category" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as Category })}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{tb(`enum.category.${c}`)}</option>
          ))}
        </Select>
        <div className="grid grid-cols-2 gap-3">
          <Input label="settings.duration" type="number" inputMode="numeric" min={5} max={480} step={5} value={f.durationMin} onChange={(e) => setF({ ...f, durationMin: e.target.value })} error={errors.durationMin} className="num" />
          <Input label="settings.price" inputMode="decimal" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} error={errors.priceCents} className="num" />
        </div>
        <Switch checked={f.active} onChange={(v) => setF({ ...f, active: v })} label={<T k="settings.activeInList" variant="stack" />} />
      </form>
    </Sheet>
  );
}
