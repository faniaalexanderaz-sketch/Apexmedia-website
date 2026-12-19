"use client";
import { Check, Plus, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { Bi, T } from "@/components/i18n/T";
import { LoyaltyCard } from "@/components/loyalty/LoyaltyCard";
import { useApp } from "@/components/shell/AppContext";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea, controlClass } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { useDebounced } from "@/components/ui/useDebounced";
import { searchAction } from "@/lib/actions/clients";
import { addStamp } from "@/lib/actions/loyalty";
import { clientBrief, clientPackagesAction, registerVisit } from "@/lib/actions/visits";
import { checkVoucher } from "@/lib/actions/vouchers";
import { PAYMENT_METHODS, VISIT_STATUSES, type PaymentMethod, type VisitStatus } from "@/lib/enums";
import { fmtDate, fmtMoney, parseMoney, toLocalInput } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { Chip } from "@/components/ui/Chip";

type Picked = { id: string; name: string; phone: string | null };

export function VisitSheet({
  open,
  onClose,
  initialClientId,
  initialStatus,
  appointment,
}: {
  open: boolean;
  onClose: () => void;
  initialClientId?: string;
  initialStatus?: "completata" | "no_show";
  /** la cliente arriva da un appuntamento: trattamento e operatrice già scelti */
  appointment?: { id: string; treatmentId: string | null; staffId: string | null };
}) {
  const { ref, openNewClient } = useApp();
  const { tb, mode } = useLang();
  const toast = useToast();
  const router = useRouter();
  const [pending, start] = useTransition();

  const [client, setClient] = useState<Picked | null>(null);
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 150);
  const [results, setResults] = useState<Awaited<ReturnType<typeof searchAction>>["clients"]>([]);

  const active = useMemo(() => ref.treatments.filter((t) => t.active), [ref.treatments]);
  const [treatmentId, setTreatmentId] = useState<string>("");
  const [price, setPrice] = useState("");
  const [listCents, setListCents] = useState(0);
  const [staffId, setStaffId] = useState<string>(ref.staff.filter((s) => s.active).length === 1 ? ref.staff.find((s) => s.active)!.id : "");
  const [dateTime, setDateTime] = useState(() => toLocalInput(new Date()));
  const [pay, setPay] = useState<PaymentMethod>("carta");
  const [status, setStatus] = useState<VisitStatus>(initialStatus ?? "completata");
  const [notes, setNotes] = useState("");
  const [code, setCode] = useState("");
  const [voucher, setVoucher] = useState<Awaited<ReturnType<typeof checkVoucher>>>(null);
  const [pkgs, setPkgs] = useState<Awaited<ReturnType<typeof clientPackagesAction>>>([]);
  const [packageId, setPackageId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<{ stamps: number; clientId: string } | null>(null);

  const pickTreatment = (id: string) => {
    const t = ref.treatments.find((x) => x.id === id);
    setTreatmentId(id);
    if (t) {
      setListCents(t.priceCents);
      setPrice((t.priceCents / 100).toFixed(2).replace(".", mode === "it" ? "," : "."));
    }
    setErrors((e) => ({ ...e, treatmentId: "" }));
  };

  const chooseClient = async (id: string, name?: string, phone?: string | null) => {
    setClient({ id, name: name ?? "…", phone: phone ?? null });
    setErrors((e) => ({ ...e, clientId: "" }));
    const [b, p] = await Promise.all([clientBrief(id), clientPackagesAction(id)]);
    if (b) {
      setClient({ id, name: `${b.firstName} ${b.lastName}`.trim(), phone: b.phoneE164 });
      if (b.preferredStaffId && ref.staff.some((s) => s.id === b.preferredStaffId && s.active)) setStaffId(b.preferredStaffId);
      if (appointment?.staffId && ref.staff.some((s) => s.id === appointment.staffId)) setStaffId(appointment.staffId);
      if (appointment?.treatmentId && ref.treatments.some((t) => t.id === appointment.treatmentId)) pickTreatment(appointment.treatmentId);
      else if (b.lastTreatmentId && ref.treatments.some((t) => t.id === b.lastTreatmentId && t.active) && !treatmentId) pickTreatment(b.lastTreatmentId);
    }
    setPkgs(p);
    if (p.length === 1) setPackageId(p[0].id);
  };

  useEffect(() => {
    if (open && initialClientId) void chooseClient(initialClientId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialClientId]);

  useEffect(() => {
    if (client || !dq.trim()) {
      setResults([]);
      return;
    }
    let alive = true;
    searchAction(dq).then((r) => alive && setResults(r.clients));
    return () => {
      alive = false;
    };
  }, [dq, client]);

  useEffect(() => {
    if (pay !== "buono" || code.replace(/\W/g, "").length !== 8) {
      setVoucher(null);
      return;
    }
    let alive = true;
    checkVoucher(code).then((r) => alive && setVoucher(r));
    return () => {
      alive = false;
    };
  }, [code, pay]);

  // pagamento con buono o pacchetto: incasso a 0 (già pagato prima)
  useEffect(() => {
    if (pay === "buono" || pay === "pacchetto") setPrice("0");
    else if (treatmentId && (price === "0" || price === "")) pickTreatment(treatmentId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pay]);

  const save = () =>
    start(async () => {
      const errs: Record<string, string> = {};
      if (!client) errs.clientId = "visits.chooseClient";
      if (!treatmentId) errs.treatmentId = "visits.chooseTreatment";
      const cents = status === "completata" ? parseMoney(price) : 0;
      if (cents === null) errs.price = "errors.amount";
      if (Object.keys(errs).length) {
        setErrors(errs);
        return;
      }
      const res = await registerVisit({
        clientId: client!.id,
        treatmentId,
        staffId,
        dateTime,
        priceListCents: listCents,
        pricePaidCents: cents ?? 0,
        paymentMethod: pay,
        status,
        notes,
        voucherCode: pay === "buono" ? code : undefined,
        packageId: pay === "pacchetto" ? packageId : undefined,
        appointmentId: appointment?.id,
      });
      if (!res.ok) {
        setErrors("fields" in res && res.fields ? res.fields : {});
        if (!("fields" in res) || !res.fields) toast(res.error, { tone: "bad" });
        return;
      }
      router.refresh();
      if (res.canStamp) setDone({ stamps: res.stamps ?? 0, clientId: client!.id });
      else {
        toast(status === "no_show" ? "visits.noShowSaved" : "visits.saved");
        onClose();
      }
    });

  const stamp = () =>
    start(async () => {
      if (!done) return;
      const r = await addStamp(done.clientId);
      if (r.ok) {
        setDone({ ...done, stamps: r.card.stamps });
        toast("loyalty.stamped", { v: { n: r.card.stamps } });
        router.refresh();
        window.setTimeout(onClose, 650);
      } else toast(r.error, { tone: "bad" });
    });

  if (done) {
    return (
      <Sheet open={open} onClose={onClose} title="visits.register">
        <div className="space-y-5 py-2">
          <p className="flex items-center gap-2 text-[17px] font-medium text-ok">
            <Check size={20} strokeWidth={1.8} aria-hidden="true" />
            <T k="visits.saved" variant="inline" />
          </p>
          <div>
            <p className="mb-3 text-[15px]"><T k="loyalty.addStampQuestion" v={{ name: client?.name ?? "" }} /></p>
            <LoyaltyCard stamps={done.stamps} compact />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" size="lg" onClick={stamp} disabled={pending} data-autofocus className="flex-1">
              <T k="loyalty.addStamp" />
            </Button>
            <Button variant="secondary" size="lg" onClick={onClose} className="flex-1">
              <T k="loyalty.skipStamp" />
            </Button>
          </div>
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="visits.register"
      width={560}
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={onClose}><T k="common.cancel" /></Button>
          <Button variant="primary" onClick={save} disabled={pending} className="min-w-36">
            <T k={pending ? "common.saving" : status === "no_show" ? "visits.saveNoShow" : "visits.save"} />
          </Button>
        </div>
      }
    >
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        {/* 1. Cliente */}
        <section>
          <h3 className="eyebrow mb-2"><T k="visits.step.client" variant="inline" /></h3>
          {client ? (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate font-medium">{client.name}</p>
                {client.phone ? <p className="num text-[13px] text-ink-2">{formatPhone(client.phone)}</p> : null}
              </div>
              <button type="button" onClick={() => { setClient(null); setPkgs([]); setQ(""); }} className="inline-flex min-h-10 items-center gap-1 rounded-full px-3 text-[13px] text-ink-2 hover:bg-sunk hover:text-ink">
                <X size={15} strokeWidth={1.5} aria-hidden="true" />
                <T k="common.change" variant="compact" />
              </button>
            </div>
          ) : (
            <div>
              <div className="relative">
                <Search size={17} strokeWidth={1.5} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-2" aria-hidden="true" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={tb("visits.searchClient")}
                  aria-label={tb("visits.searchClient")}
                  aria-invalid={errors.clientId ? true : undefined}
                  className={`${controlClass} pl-9`}
                  data-autofocus
                  autoComplete="off"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (results[0]) void chooseClient(results[0].id, `${results[0].firstName} ${results[0].lastName}`, results[0].phoneE164);
                    }
                  }}
                />
              </div>
              {errors.clientId ? <p className="mt-1.5 text-[12px] text-bad"><T k={errors.clientId} variant="inline" /></p> : null}
              {results.length ? (
                <ul className="mt-2 divide-y divide-line rounded-md border border-line bg-surface">
                  {results.map((c) => (
                    <li key={c.id}>
                      <button type="button" onClick={() => chooseClient(c.id, `${c.firstName} ${c.lastName}`, c.phoneE164)} className="flex min-h-12 w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-sunk">
                        <span className="truncate font-medium">{c.firstName} {c.lastName}</span>
                        <span className="num shrink-0 text-[13px] text-ink-2">{formatPhone(c.phoneE164)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              {q.trim() ? (
                <button
                  type="button"
                  onClick={() =>
                    openNewClient({
                      ...(/^[\d\s+]+$/.test(q.trim()) ? { phone: q.trim() } : { name: q.trim() }),
                      onCreated: (id, name) => void chooseClient(id, name),
                    })
                  }
                  className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-[14px] font-medium text-pine-ink hover:bg-pine-soft"
                >
                  <Plus size={17} strokeWidth={1.5} aria-hidden="true" />
                  <T k="visits.createClient" variant="inline" />
                </button>
              ) : null}
            </div>
          )}
        </section>

        {/* 2. Trattamento e prezzo */}
        <section>
          <h3 className="eyebrow mb-2"><T k="visits.step.treatment" variant="inline" /></h3>
          <div role="radiogroup" aria-label={tb("fields.treatment")} className="grid grid-cols-2 gap-2">
            {active.map((t) => (
              <Chip key={t.id} active={treatmentId === t.id} onClick={() => pickTreatment(t.id)}>
                <Bi zh={t.nameZh} it={t.nameIt} className="text-[14px] leading-snug" />
                <span className="num mt-0.5 block text-[12px] opacity-80">{fmtMoney(t.priceCents, mode, { decimals: false })} · {t.durationMin}′</span>
              </Chip>
            ))}
          </div>
          {errors.treatmentId ? <p className="mt-1.5 text-[12px] text-bad"><T k={errors.treatmentId} variant="inline" /></p> : null}
        </section>

        {/* 3. Esito, operatrice, data, pagamento */}
        <section>
          <h3 className="eyebrow mb-2"><T k="fields.status" variant="inline" /></h3>
          <div role="radiogroup" className="grid grid-cols-3 gap-2">
            {VISIT_STATUSES.map((s) => (
              <Chip key={s} active={status === s} onClick={() => setStatus(s)} className="text-center">
                <T k={`enum.status.${s}`} className="items-center" />
              </Chip>
            ))}
          </div>
        </section>

        {ref.staff.some((s) => s.active) ? (
          <section>
            <h3 className="eyebrow mb-2"><T k="fields.staff" variant="inline" /></h3>
            <div role="radiogroup" className="flex flex-wrap gap-2">
              {ref.staff.filter((s) => s.active).map((s) => (
                <Chip key={s.id} active={staffId === s.id} onClick={() => setStaffId(staffId === s.id ? "" : s.id)}>
                  <span className="inline-flex items-center gap-2">
                    <span className="size-2.5 rounded-full" style={{ background: s.color }} aria-hidden="true" />
                    {s.name}
                  </span>
                </Chip>
              ))}
            </div>
          </section>
        ) : null}

        <Input label="fields.dateTime" type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)} error={errors.dateTime} />

        {status === "completata" ? (
          <>
            <section>
              <h3 className="eyebrow mb-2"><T k="fields.payment" variant="inline" /></h3>
              <div role="radiogroup" className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {PAYMENT_METHODS.map((p) => (
                  <Chip key={p} active={pay === p} onClick={() => setPay(p)} className="text-center">
                    <T k={`enum.payment.${p}`} className="items-center text-[13px]" />
                  </Chip>
                ))}
              </div>
            </section>

            {pay === "buono" ? (
              <div>
                <Input label="vouchers.code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} error={errors.voucherCode} className="num tracking-[0.2em]" autoCapitalize="characters" autoComplete="off" maxLength={9} placeholder="ABCD EFGH" />
                {voucher ? (
                  <p className={`mt-1.5 text-[13px] ${voucher.status === "ok" ? "text-ok" : "text-bad"}`} role="status">
                    {voucher.status === "ok" ? (
                      <>
                        <T k="vouchers.valid" variant="inline" />
                        {" · "}
                        <span className="num">{voucher.valueCents ? fmtMoney(voucher.valueCents, mode) : voucher.description}</span>
                        {voucher.expiresAt ? <span className="num text-ink-2"> · {fmtDate(voucher.expiresAt, mode)}</span> : null}
                      </>
                    ) : (
                      <T k={`vouchers.check.${voucher.status}`} variant="inline" />
                    )}
                  </p>
                ) : null}
              </div>
            ) : null}

            {pay === "pacchetto" ? (
              <Field label="packages.title" error={errors.packageId}>
                {pkgs.length ? (
                  <div role="radiogroup" className="flex flex-col gap-2">
                    {pkgs.map((p) => (
                      <Chip key={p.id} active={packageId === p.id} onClick={() => setPackageId(p.id)}>
                        {p.name} · <T k="packages.left" v={{ n: p.left }} variant="inline" />
                      </Chip>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13px] text-ink-2"><T k={client ? "packages.noneActive" : "visits.chooseClient"} variant="inline" /></p>
                )}
              </Field>
            ) : null}

            <Input
              label="fields.pricePaid"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              inputMode="decimal"
              error={errors.price ?? errors.pricePaidCents}
              className="num"
            />
            {treatmentId && listCents && parseMoney(price) !== listCents && pay !== "buono" && pay !== "pacchetto" ? (
              <p className="-mt-3 text-[12px] text-it"><T k="visits.listPrice" variant="inline" /> <span className="num">{fmtMoney(listCents, mode)}</span></p>
            ) : null}
          </>
        ) : null}

        <Textarea label="fields.notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
        <button type="submit" className="hidden" />
      </form>
    </Sheet>
  );
}
