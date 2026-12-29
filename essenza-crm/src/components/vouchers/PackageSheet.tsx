"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { createPackage } from "@/lib/actions/vouchers";
import { parseMoney, todayISO } from "@/lib/format";

/** Nuovo pacchetto prepagato (es. 5 riflessologie). Le sedute si scalano dal modulo visita. */
export function PackageSheet({ open, onClose, clientId }: { open: boolean; onClose: () => void; clientId: string }) {
  const { ref } = useApp();
  const { mode, tb } = useLang();
  const toast = useToast();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [f, setF] = useState({ treatmentId: "", name: "", sessions: "5", price: "", purchasedAt: todayISO(), expiresAt: "" });
  const set = <K extends keyof typeof f>(k: K, v: string) => setF((p) => ({ ...p, [k]: v }));

  const pickTreatment = (id: string) => {
    const t = ref.treatments.find((x) => x.id === id);
    setF((p) => ({
      ...p,
      treatmentId: id,
      // nome proposto: "5 × Riflessologia plantare" (si può cambiare)
      name: t ? `${p.sessions || 5} × ${t.nameIt}` : p.name,
      price: t && !p.price ? String(((t.priceCents * (Number(p.sessions) || 5)) / 100).toFixed(0)) : p.price,
    }));
  };

  const save = () =>
    start(async () => {
      const cents = parseMoney(f.price || "0");
      if (cents === null) return setErrors({ pricePaidCents: "errors.amount" });
      const r = await createPackage({ clientId, treatmentId: f.treatmentId, name: f.name, sessionsTotal: Number(f.sessions), pricePaidCents: cents, purchasedAt: f.purchasedAt, expiresAt: f.expiresAt });
      if (!r.ok) {
        if ("fields" in r && r.fields) setErrors(r.fields);
        else toast(r.error, { tone: "bad" });
        return;
      }
      toast("packages.created");
      onClose();
      router.refresh();
    });

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="packages.new"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}><T k="common.cancel" /></Button>
          <Button variant="primary" onClick={save} disabled={pending}><T k={pending ? "common.saving" : "common.save"} /></Button>
        </div>
      }
    >
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <Select label="fields.treatment" value={f.treatmentId} onChange={(e) => pickTreatment(e.target.value)} hint="packages.treatmentHint">
          <option value="">{tb("packages.anyTreatment")}</option>
          {ref.treatments.filter((t) => t.active).map((t) => (
            <option key={t.id} value={t.id}>{mode === "it" ? t.nameIt : mode === "zh" ? t.nameZh : `${t.nameZh} · ${t.nameIt}`}</option>
          ))}
        </Select>
        <Input label="packages.name" value={f.name} onChange={(e) => set("name", e.target.value)} error={errors.name} placeholder={tb("packages.namePlaceholder")} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="packages.sessions" type="number" min={1} max={100} inputMode="numeric" value={f.sessions} onChange={(e) => set("sessions", e.target.value)} error={errors.sessionsTotal} className="num" />
          <Input label="packages.price" inputMode="decimal" value={f.price} onChange={(e) => set("price", e.target.value)} error={errors.pricePaidCents} className="num" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="packages.purchasedAt" type="date" value={f.purchasedAt} onChange={(e) => set("purchasedAt", e.target.value)} error={errors.purchasedAt} />
          <Input label="packages.expiresAt" type="date" value={f.expiresAt} onChange={(e) => set("expiresAt", e.target.value)} hint="common.optional" />
        </div>
      </form>
    </Sheet>
  );
}
