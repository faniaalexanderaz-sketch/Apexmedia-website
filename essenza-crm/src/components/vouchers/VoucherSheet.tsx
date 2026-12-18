"use client";
import { Check, Copy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { createVoucher } from "@/lib/actions/vouchers";
import { parseMoney, todayISO } from "@/lib/format";
import { displayVoucherCode } from "@/lib/voucher-code";
import { ClientPicker, type PickedClient } from "@/components/clients/ClientPicker";

function plusYear(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

/** Nuovo buono regalo: il codice si genera da solo. */
export function VoucherSheet({ open, onClose, buyer }: { open: boolean; onClose: () => void; buyer?: PickedClient | null }) {
  const today = todayISO();
  const [kind, setKind] = useState<"value" | "desc">("value");
  const [value, setValue] = useState("");
  const [description, setDescription] = useState("");
  const [buyerC, setBuyerC] = useState<PickedClient | null>(buyer ?? null);
  const [benefName, setBenefName] = useState("");
  const [benefC, setBenefC] = useState<PickedClient | null>(null);
  const [issuedAt, setIssuedAt] = useState(today);
  const [expiresAt, setExpiresAt] = useState(plusYear(today));
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const { tb } = useLang();

  const save = () =>
    start(async () => {
      const cents = kind === "value" ? parseMoney(value) : null;
      if (kind === "value" && !cents) {
        setErrors({ valueCents: "errors.amount" });
        return;
      }
      const r = await createVoucher({
        valueCents: cents,
        description: kind === "desc" ? description : undefined,
        buyerClientId: buyerC?.id ?? "",
        beneficiaryName: benefC ? benefC.name : benefName,
        beneficiaryClientId: benefC?.id ?? "",
        issuedAt,
        expiresAt,
        notes,
      });
      if (!r.ok) {
        setErrors("fields" in r && r.fields ? r.fields : {});
        if (!("fields" in r)) toast(r.error, { tone: "bad" });
        return;
      }
      setCreated(r.code);
      router.refresh();
    });

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="vouchers.new"
      footer={
        created ? (
          <div className="flex justify-end"><Button variant="primary" onClick={onClose}><T k="common.done" /></Button></div>
        ) : (
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onClose}><T k="common.cancel" /></Button>
            <Button variant="primary" onClick={save} disabled={pending}><T k={pending ? "common.saving" : "vouchers.create"} /></Button>
          </div>
        )
      }
    >
      {created ? (
        <div className="space-y-4 py-4">
          <p className="flex items-center gap-2 text-ok"><Check size={18} strokeWidth={1.8} aria-hidden="true" /><T k="vouchers.created" variant="inline" /></p>
          <div className="rounded-lg border border-brass bg-brass-soft px-5 py-6 text-center">
            <p className="text-[13px] text-brass-ink"><T k="vouchers.code" variant="inline" /></p>
            <p className="num mt-2 text-[34px] font-semibold tracking-[0.18em]">{displayVoucherCode(created)}</p>
          </div>
          <Button
            variant="secondary"
            icon={<Copy size={16} strokeWidth={1.5} />}
            onClick={() => {
              void navigator.clipboard?.writeText(created);
              toast("common.copied");
            }}
          >
            <T k="common.copy" />
          </Button>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
          <div role="radiogroup" className="inline-flex rounded-md border border-line bg-sunk/60 p-0.5">
            {(["value", "desc"] as const).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className={`min-h-10 rounded-[5px] px-3 text-[14px] ${kind === k ? "bg-surface shadow-[0_0_0_1px_var(--line)]" : "text-ink-2"}`}>
                <T k={k === "value" ? "vouchers.byValue" : "vouchers.byDescription"} variant="inline" />
              </button>
            ))}
          </div>
          {kind === "value" ? (
            <Input label="vouchers.value" value={value} onChange={(e) => setValue(e.target.value)} inputMode="decimal" placeholder="60" error={errors.valueCents} className="num" data-autofocus />
          ) : (
            <Input label="vouchers.description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder={tb("vouchers.descriptionPlaceholder")} error={errors.valueCents ?? errors.description} data-autofocus />
          )}
          <ClientPicker label="vouchers.buyer" value={buyerC} onChange={setBuyerC} />
          <ClientPicker label="vouchers.beneficiaryClient" value={benefC} onChange={setBenefC} optional />
          {!benefC ? <Input label="vouchers.beneficiaryName" value={benefName} onChange={(e) => setBenefName(e.target.value)} hint="vouchers.beneficiaryHint" /> : null}
          <div className="grid grid-cols-2 gap-3">
            <Input label="vouchers.issuedAt" type="date" value={issuedAt} onChange={(e) => setIssuedAt(e.target.value)} error={errors.issuedAt} />
            <Input label="vouchers.expiresAt" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} error={errors.expiresAt} />
          </div>
          <Textarea label="fields.notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
        </form>
      )}
    </Sheet>
  );
}
