"use client";
import { Pencil, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SectionTitle } from "@/components/common/Bits";
import { T } from "@/components/i18n/T";
import { useLang } from "@/components/i18n/LangProvider";
import { useApp } from "@/components/shell/AppContext";
import { Button, IconButton } from "@/components/ui/Button";
import { Field, Input, Switch } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { saveStaff } from "@/lib/actions/settings";

type St = ReturnType<typeof useApp>["ref"]["staff"][number];
// colori sobri della palette, per distinguere le operatrici nell'agenda
const COLORS = ["#1F3D2E", "#A8874F", "#5B6F8A", "#8A4F4F", "#4F7A6B", "#6E5B8A", "#7A6A4F", "#3F5F5F"];

export function StaffSection() {
  const { ref } = useApp();
  const { tb } = useLang();
  const [edit, setEdit] = useState<St | "new" | null>(null);
  return (
    <section aria-labelledby="s-st">
      <SectionTitle k="settings.staff" count={ref.staff.length} id="s-st">
        <Button size="sm" variant="primary" icon={<Plus size={15} strokeWidth={1.5} />} onClick={() => setEdit("new")}>
          <T k="settings.staffNew" variant="compact" />
        </Button>
      </SectionTitle>
      <p className="mb-4 text-[14px] text-ink-2"><T k="settings.staffHint" /></p>
      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {ref.staff.map((s) => (
          <li key={s.id} className={`flex items-center gap-3 py-1.5 pl-4 pr-1 ${s.active ? "" : "opacity-55"}`}>
            <span className="size-3.5 rounded-full" style={{ background: s.color }} aria-hidden="true" />
            <span className="flex-1 text-[15px]">{s.name}</span>
            {!s.active ? <span className="text-[13px] text-it"><T k="settings.inactive" variant="compact" /></span> : null}
            <IconButton label={tb("common.edit")} onClick={() => setEdit(s)}><Pencil size={16} strokeWidth={1.5} /></IconButton>
          </li>
        ))}
      </ul>
      {edit ? <StaffSheet s={edit === "new" ? null : edit} onClose={() => setEdit(null)} /> : null}
    </section>
  );
}

function StaffSheet({ s, onClose }: { s: St | null; onClose: () => void }) {
  const [f, setF] = useState({ name: s?.name ?? "", color: s?.color ?? COLORS[0], active: s?.active ?? true });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const save = () =>
    start(async () => {
      const r = await saveStaff(s?.id ?? null, f);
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
      title={s ? "settings.staffEdit" : "settings.staffNew"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}><T k="common.cancel" /></Button>
          <Button variant="primary" onClick={save} disabled={pending}><T k={pending ? "common.saving" : "common.save"} /></Button>
        </div>
      }
    >
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <Input label="settings.staffName" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={errors.name} data-autofocus />
        <Field label="settings.color">
          <div role="radiogroup" className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={f.color === c} aria-label={c} onClick={() => setF({ ...f, color: c })} className={`size-11 rounded-full border-2 ${f.color === c ? "border-ink" : "border-transparent"}`}>
                <span className="m-auto block size-7 rounded-full" style={{ background: c }} />
              </button>
            ))}
          </div>
        </Field>
        <Switch checked={f.active} onChange={(v) => setF({ ...f, active: v })} label={<T k="settings.staffActive" variant="stack" />} />
      </form>
    </Sheet>
  );
}
