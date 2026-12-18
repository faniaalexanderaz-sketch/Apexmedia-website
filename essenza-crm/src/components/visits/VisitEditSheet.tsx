"use client";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { useConfirm } from "@/components/ui/Confirm";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { deleteVisit, updateVisit } from "@/lib/actions/visits";
import { PAYMENT_METHODS, VISIT_STATUSES, type PaymentMethod, type VisitStatus } from "@/lib/enums";
import { fmtMoney, parseMoney, toLocalInput } from "@/lib/format";

export type EditableVisit = {
  id: string;
  clientName: string;
  dateTime: string;
  treatmentId: string | null;
  staffId: string | null;
  priceListCents: number;
  pricePaidCents: number;
  paymentMethod: string;
  status: string;
  notes: string | null;
};

/** Correzione di una visita già registrata. Eliminare è riservato a titolare e admin. */
export function VisitEditSheet({ visit, onClose }: { visit: EditableVisit | null; onClose: () => void }) {
  const { ref, user, canSeeMoney } = useApp();
  const { mode, tb } = useLang();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [f, setF] = useState({ treatmentId: "", staffId: "", dateTime: "", status: "completata" as VisitStatus, price: "", paymentMethod: "contanti" as PaymentMethod, notes: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!visit) return;
    setErrors({});
    setF({
      treatmentId: visit.treatmentId ?? "",
      staffId: visit.staffId ?? "",
      dateTime: toLocalInput(new Date(visit.dateTime)),
      status: visit.status as VisitStatus,
      price: (visit.pricePaidCents / 100).toFixed(2).replace(".", ","),
      paymentMethod: visit.paymentMethod as PaymentMethod,
      notes: visit.notes ?? "",
    });
  }, [visit]);

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  const save = () =>
    start(async () => {
      if (!visit) return;
      const cents = f.status === "completata" ? parseMoney(f.price) : 0;
      if (cents === null) return setErrors({ pricePaidCents: "errors.amount" });
      const r = await updateVisit(visit.id, { treatmentId: f.treatmentId, staffId: f.staffId, dateTime: f.dateTime, status: f.status, pricePaidCents: cents, paymentMethod: f.paymentMethod, notes: f.notes });
      if (!r.ok) {
        if ("fields" in r && r.fields) setErrors(r.fields);
        else toast(r.error, { tone: "bad" });
        return;
      }
      toast("common.saved");
      onClose();
      router.refresh();
    });

  const remove = async () => {
    if (!visit) return;
    if (!(await confirm({ title: "visits.deleteConfirm", body: "visits.deleteConfirmBody", confirm: "common.delete", danger: true }))) return;
    start(async () => {
      const r = await deleteVisit(visit.id);
      if (!r.ok) return toast(r.error, { tone: "bad" });
      toast("visits.deleted");
      onClose();
      router.refresh();
    });
  };

  return (
    <Sheet
      open={!!visit}
      onClose={onClose}
      title="visits.edit"
      footer={
        <div className="flex items-center gap-2">
          {user.role !== "operatrice" ? (
            <Button variant="quiet" onClick={remove} icon={<Trash2 size={16} strokeWidth={1.5} />} className="hover:!text-bad">
              <T k="common.delete" variant="compact" />
            </Button>
          ) : null}
          <div className="ml-auto flex gap-2">
            <Button variant="ghost" onClick={onClose}><T k="common.cancel" /></Button>
            <Button variant="primary" onClick={save} disabled={pending}><T k={pending ? "common.saving" : "common.save"} /></Button>
          </div>
        </div>
      }
    >
      {visit ? (
        <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); save(); }}>
          <p className="text-[17px] font-medium">{visit.clientName}</p>
          <Select label="fields.treatment" value={f.treatmentId} onChange={(e) => set("treatmentId", e.target.value)} error={errors.treatmentId}>
            {ref.treatments.filter((t) => t.active || t.id === f.treatmentId).map((t) => (
              <option key={t.id} value={t.id}>{mode === "it" ? t.nameIt : mode === "zh" ? t.nameZh : `${t.nameZh} · ${t.nameIt}`}</option>
            ))}
          </Select>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="fields.dateTime" type="datetime-local" value={f.dateTime} onChange={(e) => set("dateTime", e.target.value)} error={errors.dateTime} />
            <Select label="fields.staff" value={f.staffId} onChange={(e) => set("staffId", e.target.value)}>
              <option value="">—</option>
              {ref.staff.filter((s) => s.active || s.id === f.staffId).map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          </div>
          <Field label="fields.outcome">
            <div role="radiogroup" className="grid grid-cols-3 gap-2">
              {VISIT_STATUSES.map((s) => (
                <Chip key={s} active={f.status === s} onClick={() => set("status", s)}>
                  <T k={`enum.status.${s}`} />
                </Chip>
              ))}
            </div>
          </Field>
          {f.status === "completata" ? (
            <>
              <Input
                label="fields.pricePaid"
                value={f.price}
                onChange={(e) => set("price", e.target.value)}
                inputMode="decimal"
                className="num"
                error={errors.pricePaidCents}
              />
              {canSeeMoney && visit.priceListCents ? (
                <p className="-mt-3 text-[13px] text-it">
                  <T k="visits.listPrice" variant="compact" />: <span className="num">{fmtMoney(visit.priceListCents, mode)}</span>
                </p>
              ) : null}
              <Field label="fields.payment">
                <div role="radiogroup" className="flex flex-wrap gap-2">
                  {PAYMENT_METHODS.map((p) => (
                    <Chip key={p} active={f.paymentMethod === p} onClick={() => set("paymentMethod", p)}>
                      <T k={`enum.payment.${p}`} />
                    </Chip>
                  ))}
                </div>
              </Field>
            </>
          ) : null}
          <Textarea label="fields.notes" value={f.notes} onChange={(e) => set("notes", e.target.value)} rows={2} placeholder={tb("visits.notesPlaceholder")} />
          <p className="text-[12.5px] text-it"><T k="visits.editLogged" variant="inline" /></p>
        </form>
      ) : null}
    </Sheet>
  );
}
