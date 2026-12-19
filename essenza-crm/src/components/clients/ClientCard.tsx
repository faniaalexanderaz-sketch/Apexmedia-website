"use client";
import { Archive, ArchiveRestore, ArrowLeft, CalendarClock, CalendarPlus, Gift, Minus, Pencil, Plus, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AppointmentItem } from "@/components/appointments/AppointmentsView";
import { Attachments } from "@/components/clients/Attachments";
import { ClientFormSheet } from "@/components/clients/ClientFormSheet";
import { SectionTitle, StatusBadge } from "@/components/common/Bits";
import { CallButton, TemplatePreview, WaButton } from "@/components/common/Contact";
import type { TemplateLite } from "@/components/common/templates";
import { TreatmentName, useStaffName } from "@/components/common/TreatmentName";
import { InlineText } from "@/components/common/InlineText";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { LoyaltyCard } from "@/components/loyalty/LoyaltyCard";
import { useApp } from "@/components/shell/AppContext";
import { Button, IconButton } from "@/components/ui/Button";
import { useConfirm } from "@/components/ui/Confirm";
import { useToast } from "@/components/ui/Toast";
import { VisitEditSheet, type EditableVisit } from "@/components/visits/VisitEditSheet";
import { PackageSheet } from "@/components/vouchers/PackageSheet";
import { VoucherSheet } from "@/components/vouchers/VoucherSheet";
import { archiveClient, deleteClientForever, patchClientText } from "@/lib/actions/clients";
import { addStamp, redeemReward, removeStamp } from "@/lib/actions/loyalty";
import { adjustPackage, deletePackage } from "@/lib/actions/vouchers";
import { LOYALTY_SIZE } from "@/lib/enums";
import { daysBetween, fmtDate, fmtDateTime, fmtDayLabel, fmtDayMonth, fmtMoney, todayISO } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import type { AppointmentRow, getClientCard } from "@/lib/server/queries";
import { displayVoucherCode } from "@/lib/voucher-code";
import { itDate } from "@/lib/whatsapp";

type Data = NonNullable<Awaited<ReturnType<typeof getClientCard>>>;
type LogRow = { id: string; action: string; entity: string; diff: unknown; createdAt: string; userName: string | null };

const PAGE = 20;

export function ClientCard({ data, templates, log, uploads, appointments }: { data: Data; templates: TemplateLite[]; log: LogRow[] | null; uploads: boolean; appointments: AppointmentRow[] }) {
  const { client: c, summary } = data;
  const { mode, tb } = useLang();
  const { user, canSeeMoney, openVisit, openAppointment, ref } = useApp();
  const staffName = useStaffName();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();
  const [, start] = useTransition();
  const [editOpen, setEditOpen] = useState(false);
  const [visitEdit, setVisitEdit] = useState<EditableVisit | null>(null);
  const [pkgOpen, setPkgOpen] = useState(false);
  const [voucherOpen, setVoucherOpen] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [card, setCard] = useState(data.card);
  const manager = user.role !== "operatrice";
  const name = `${c.firstName} ${c.lastName}`.trim();
  const tpl = (k: string) => templates.find((t) => t.key === k) ?? null;
  const vars = { nome: c.firstName, centro: ref.centerName };
  const today = todayISO();

  const stamp = (fn: () => ReturnType<typeof addStamp>, okKey?: string) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return toast(r.error, { tone: "bad" });
      setCard(r.card);
      if (okKey) toast(okKey, { v: { n: r.card.stamps } });
      router.refresh();
    });

  const onArchive = async () => {
    const archived = !c.archivedAt;
    if (archived && !(await confirm({ title: "client.archiveConfirm", body: "client.archiveConfirmBody", bodyValues: { name }, confirm: "client.archive" }))) return;
    start(async () => {
      const r = await archiveClient(c.id, archived);
      if (!r.ok) return toast(r.error, { tone: "bad" });
      toast(archived ? "client.archived" : "client.restored");
      router.refresh();
    });
  };

  const onDelete = async () => {
    if (!(await confirm({ title: "client.deleteConfirm", body: "client.deleteConfirmBody", bodyValues: { name }, confirm: "client.deleteForever", danger: true, typeToConfirm: "ELIMINA" }))) return;
    start(async () => {
      const r = await deleteClientForever(c.id);
      if (!r.ok) return toast(r.error, { tone: "bad" });
      toast("client.deleted");
      router.push("/clienti");
    });
  };

  const facts: { k: string; v: React.ReactNode }[] = [
    { k: "client.summary.visits", v: <span className="num">{summary.visits}</span> },
    ...(canSeeMoney
      ? [
          { k: "client.summary.total", v: <span className="num">{fmtMoney(summary.totalCents, mode)}</span> },
          { k: "client.summary.avg", v: <span className="num">{fmtMoney(summary.avgCents, mode)}</span> },
        ]
      : []),
    {
      k: "client.summary.last",
      v: summary.lastVisit ? (
        <span>
          <span className="num">{fmtDate(summary.lastVisit, mode)}</span>
          <span className="ml-1.5 text-[13px] text-it"><T k="client.daysAgo" v={{ n: daysBetween(new Date(summary.lastVisit), new Date()) }} variant="compact" /></span>
        </span>
      ) : (
        "—"
      ),
    },
    { k: "client.summary.favTreatment", v: summary.favTreatmentId ? <TreatmentName id={summary.favTreatmentId} variant="stack" /> : "—" },
    { k: "client.summary.favStaff", v: staffName(summary.favStaffId) ?? "—" },
  ];

  return (
    <div className="space-y-8">
      {/* Intestazione */}
      <header className="space-y-4">
        <Link href="/clienti" className="inline-flex min-h-9 items-center gap-1.5 text-[14px] text-ink-2 hover:text-ink">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
          <T k="nav.clients" variant="compact" />
        </Link>
        {c.archivedAt ? (
          <p className="rounded-md border border-line bg-sunk px-3 py-2 text-[14px] text-ink-2">
            <T k="client.isArchived" v={{ date: fmtDate(c.archivedAt, mode) }} variant="inline" />
          </p>
        ) : null}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[28px] font-semibold leading-tight tracking-tight">{name}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-ink-2">
              {c.phoneE164 ? <a href={`tel:${c.phoneE164}`} className="num hover:text-ink">{formatPhone(c.phoneE164)}</a> : <T k="client.noPhone" variant="compact" />}
              {c.email ? <a href={`mailto:${c.email}`} className="hover:text-ink">{c.email}</a> : null}
              {c.birthDate ? (
                <span>
                  <T k="client.birthday" variant="compact" /> <span className="num">{fmtDayMonth(c.birthDate, mode)}</span>
                </span>
              ) : null}
            </p>
            {c.tags.length ? (
              <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={tb("fields.tags")}>
                {c.tags.map((t) => (
                  <li key={t} className="rounded-full border border-line px-2.5 py-0.5 text-[12.5px] text-ink-2">{t}</li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <CallButton phone={c.phoneE164} />
            <WaButton phone={c.phoneE164} variant="icon" />
            <IconButton label={tb("common.edit")} onClick={() => setEditOpen(true)}>
              <Pencil size={18} strokeWidth={1.5} />
            </IconButton>
            <IconButton label={tb(c.archivedAt ? "client.restore" : "client.archive")} onClick={onArchive}>
              {c.archivedAt ? <ArchiveRestore size={18} strokeWidth={1.5} /> : <Archive size={18} strokeWidth={1.5} />}
            </IconButton>
            {user.role === "admin" ? (
              <IconButton label={tb("client.deleteForever")} onClick={onDelete} className="hover:!text-bad">
                <Trash2 size={18} strokeWidth={1.5} />
              </IconButton>
            ) : null}
            <Button variant="secondary" onClick={() => openAppointment({ clientId: c.id })} icon={<CalendarClock size={18} strokeWidth={1.5} />} className="ml-1">
              <T k="appointments.book" />
            </Button>
            <Button variant="primary" onClick={() => openVisit({ clientId: c.id })} icon={<CalendarPlus size={18} strokeWidth={1.5} />}>
              <T k="visits.register" />
            </Button>
          </div>
        </div>

        {/* Riepilogo */}
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
          {facts.map((f) => (
            <div key={f.k} className="bg-surface px-3.5 py-3">
              <dt className="text-[12.5px] text-ink-2"><T k={f.k} variant="compact" /></dt>
              <dd className="mt-1 text-[16px] font-medium leading-snug">{f.v}</dd>
            </div>
          ))}
        </dl>
        {summary.noShows > 0 ? (
          <p className="text-[13px] text-bad"><T k="client.noShowCount" v={{ n: summary.noShows }} variant="inline" /></p>
        ) : null}
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-8">
          {/* Prossimi appuntamenti */}
          {appointments.length ? (
            <section aria-labelledby="appt-title">
              <SectionTitle k="appointments.next" count={appointments.length} id="appt-title" />
              <div className="space-y-3">
                {appointments.map((a) => {
                  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date(a.startsAt));
                  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date());
                  return (
                    <div key={a.id}>
                      <p className="num mb-1 text-[13px] font-medium text-ink-2">{fmtDayLabel(a.startsAt, mode)}</p>
                      <ul>
                        <AppointmentItem a={a} isToday={day === today} isPast={day < today} />
                      </ul>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}

          {/* Carta fedeltà */}
          <section aria-labelledby="loyalty-title">
            <SectionTitle k="loyalty.title" id="loyalty-title">
              <span className="num text-[13px] text-it">
                <T k="loyalty.progress" v={{ n: card?.stamps ?? 0, total: LOYALTY_SIZE }} variant="compact" />
                {data.completedCards ? <> · <T k="loyalty.completedCards" v={{ n: data.completedCards }} variant="compact" /></> : null}
              </span>
            </SectionTitle>
            <LoyaltyCard stamps={card?.stamps ?? 0} reward7Redeemed={!!card?.reward7RedeemedAt} onStamp={() => stamp(() => addStamp(c.id), "loyalty.stamped")} />
            <p className="mt-2 text-[13px] text-ink-2"><T k="loyalty.tapHint" variant="inline" /></p>
            <div className="mt-3 flex flex-wrap gap-2">
              {card && card.stamps >= 7 && !card.reward7RedeemedAt ? (
                <Button size="sm" variant="secondary" icon={<Gift size={15} strokeWidth={1.5} />} onClick={() => stamp(() => redeemReward(card.id, 7), "loyalty.rewardGiven")}>
                  <T k="loyalty.redeem7" variant="inline" />
                </Button>
              ) : null}
              {card && card.stamps >= LOYALTY_SIZE ? (
                <Button size="sm" variant="primary" icon={<Gift size={15} strokeWidth={1.5} />} onClick={() => stamp(() => redeemReward(card.id, 12), "loyalty.rewardGiven")}>
                  <T k="loyalty.redeem12" variant="inline" />
                </Button>
              ) : null}
              {card && card.stamps > 0 ? (
                <Button size="sm" variant="quiet" icon={<Undo2 size={15} strokeWidth={1.5} />} onClick={() => stamp(() => removeStamp(c.id))}>
                  <T k="loyalty.removeStamp" variant="inline" />
                </Button>
              ) : null}
            </div>
            {card?.reward7RedeemedAt ? (
              <p className="mt-2 text-[13px] text-it"><T k="loyalty.reward7Done" v={{ date: fmtDate(card.reward7RedeemedAt, mode) }} variant="inline" /></p>
            ) : null}
          </section>

          {/* Storico visite */}
          <section aria-labelledby="history-title">
            <SectionTitle k="client.history" count={data.visits.length} id="history-title" />
            {data.visits.length === 0 ? (
              <div className="py-4 text-[14px] text-ink-2">
                <T k="client.noVisits" />
                <Button className="mt-3" variant="secondary" size="sm" onClick={() => openVisit({ clientId: c.id })}><T k="visits.register" variant="inline" /></Button>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {data.visits.slice(0, shown).map((v) => (
                  <li key={v.id}>
                    <button
                      type="button"
                      onClick={() => setVisitEdit({ ...v, clientName: name, dateTime: new Date(v.dateTime).toISOString() })}
                      className={`grid w-full grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 px-1 py-3 text-left hover:bg-sunk/50 ${v.status === "no_show" ? "bg-bad-soft/40" : v.status === "annullata" ? "opacity-70" : ""}`}
                      aria-label={`${tb("visits.edit")}: ${fmtDateTime(v.dateTime, mode)}`}
                    >
                      <span className="min-w-0">
                        <span className="block text-[15px]"><TreatmentName id={v.treatmentId} /></span>
                        <span className="num block text-[13px] text-ink-2">
                          {fmtDateTime(v.dateTime, mode)}
                          {staffName(v.staffId) ? ` · ${staffName(v.staffId)}` : ""}
                        </span>
                        {v.notes ? <span className="mt-0.5 block text-[13px] text-it">{v.notes}</span> : null}
                      </span>
                      <span className="flex flex-col items-end gap-1">
                        {v.status === "completata" && canSeeMoney ? <span className="num text-[15px]">{fmtMoney(v.pricePaidCents, mode)}</span> : null}
                        {v.status === "completata" ? (
                          <span className="text-[12px] text-it"><T k={`enum.payment.${v.paymentMethod}`} variant="compact" /></span>
                        ) : (
                          <StatusBadge status={v.status} />
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {data.visits.length > shown ? (
              <Button variant="quiet" size="sm" className="mt-2" onClick={() => setShown((n) => n + 50)}>
                <T k="common.showMore" v={{ n: Math.min(50, data.visits.length - shown) }} variant="inline" />
              </Button>
            ) : null}
          </section>

          {/* Pacchetti */}
          <section aria-labelledby="pkg-title">
            <SectionTitle k="packages.section" count={data.packages.length} id="pkg-title">
              <Button size="sm" variant="secondary" icon={<Plus size={15} strokeWidth={1.5} />} onClick={() => setPkgOpen(true)}>
                <T k="packages.new" variant="compact" />
              </Button>
            </SectionTitle>
            {data.packages.length === 0 ? (
              <p className="py-2 text-[14px] text-ink-2"><T k="packages.none" variant="inline" /></p>
            ) : (
              <ul className="divide-y divide-line">
                {data.packages.map((p) => {
                  const left = p.sessionsTotal - p.sessionsUsed;
                  const expired = !!p.expiresAt && p.expiresAt < today;
                  return (
                    <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] font-medium">{p.name}</p>
                        <p className="num text-[13px] text-ink-2">
                          <T k="packages.usage" v={{ used: p.sessionsUsed, total: p.sessionsTotal }} variant="compact" />
                          {canSeeMoney ? ` · ${fmtMoney(p.pricePaidCents, mode)}` : ""}
                          {p.expiresAt ? <> · <span className={expired ? "text-bad" : ""}><T k="packages.expires" v={{ date: fmtDate(p.expiresAt, mode) }} variant="compact" /></span></> : null}
                        </p>
                        <div className="mt-2 h-1.5 max-w-[240px] overflow-hidden rounded-full bg-sunk" aria-hidden="true">
                          <div className="h-full rounded-full bg-pine" style={{ width: `${(p.sessionsUsed / p.sessionsTotal) * 100}%` }} />
                        </div>
                      </div>
                      <span className={`text-[13px] ${left === 0 ? "text-it" : "text-ok"}`}>
                        <T k={left === 0 ? "packages.finished" : "packages.left"} v={{ n: left }} variant="compact" />
                      </span>
                      <div className="flex items-center">
                        <IconButton label={tb("packages.giveBack")} disabled={p.sessionsUsed === 0} onClick={() => start(async () => { const r = await adjustPackage(p.id, -1); if (!r.ok) toast(r.error, { tone: "bad" }); router.refresh(); })}>
                          <Minus size={16} strokeWidth={1.5} />
                        </IconButton>
                        <IconButton label={tb("packages.useOne")} disabled={left === 0} onClick={() => start(async () => { const r = await adjustPackage(p.id, 1); if (!r.ok) toast(r.error, { tone: "bad" }); router.refresh(); })}>
                          <Plus size={16} strokeWidth={1.5} />
                        </IconButton>
                        {manager ? (
                          <IconButton
                            label={tb("common.delete")}
                            className="hover:!text-bad"
                            onClick={async () => {
                              if (!(await confirm({ title: "packages.deleteConfirm", body: "common.cannotUndo", confirm: "common.delete", danger: true }))) return;
                              start(async () => { const r = await deletePackage(p.id); if (!r.ok) toast(r.error, { tone: "bad" }); router.refresh(); });
                            }}
                          >
                            <Trash2 size={16} strokeWidth={1.5} />
                          </IconButton>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Buoni regalo */}
          <section aria-labelledby="vouchers-title">
            <SectionTitle k="client.vouchers" count={data.vouchersBought.length + data.vouchersReceived.length} id="vouchers-title">
              <Button size="sm" variant="secondary" icon={<Plus size={15} strokeWidth={1.5} />} onClick={() => setVoucherOpen(true)}>
                <T k="vouchers.new" variant="compact" />
              </Button>
            </SectionTitle>
            {data.vouchersBought.length + data.vouchersReceived.length === 0 ? (
              <p className="py-2 text-[14px] text-ink-2"><T k="client.noVouchers" variant="inline" /></p>
            ) : (
              <ul className="divide-y divide-line">
                {[...data.vouchersBought.map((v) => ({ ...v, dir: "bought" as const })), ...data.vouchersReceived.map((v) => ({ ...v, dir: "received" as const }))].map((v) => {
                  const state = v.redeemedAt ? "used" : v.expiresAt && v.expiresAt < today ? "expired" : "valid";
                  return (
                    <li key={`${v.dir}-${v.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
                      <span className="num text-[15px] font-medium tracking-[0.08em]">{displayVoucherCode(v.code)}</span>
                      <span className="text-[14px]">{v.valueCents != null ? fmtMoney(v.valueCents, mode) : v.description}</span>
                      <span className="text-[13px] text-ink-2">
                        <T k={v.dir === "bought" ? "client.voucherBought" : "client.voucherReceived"} variant="compact" />
                        {v.dir === "bought" && v.beneficiaryName ? ` → ${v.beneficiaryName}` : ""}
                      </span>
                      <span className={`ml-auto text-[12.5px] ${state === "valid" ? "text-ok" : state === "expired" ? "text-bad" : "text-it"}`}>
                        <T k={`vouchers.state.${state}`} variant="compact" />
                        {state === "valid" && v.expiresAt ? <span className="num"> · {fmtDate(v.expiresAt, mode)}</span> : null}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <aside className="min-w-0 space-y-8">
          {/* Messaggi WhatsApp */}
          {c.phoneE164 ? (
            <section aria-labelledby="msg-title">
              <SectionTitle k="client.messages" id="msg-title" />
              {!c.marketingConsent ? (
                <div className="space-y-2">
                  <p className="text-[13px] text-ink-2"><T k="client.noMarketing" variant="inline" /></p>
                  <WaButton phone={c.phoneE164} />
                </div>
              ) : null}
              <ul className="space-y-3">
                {(["richiamo", "compleanno", "promozione"] as const).filter((k) => c.marketingConsent || !tpl(k)?.isPromo).map((k) => {
                  const t = tpl(k);
                  if (!t) return null;
                  const v = k === "richiamo" && summary.lastVisit ? { ...vars, data: itDate(summary.lastVisit) } : vars;
                  return (
                    <li key={k}>
                      <WaButton phone={c.phoneE164} template={t} vars={v} marketingConsent={c.marketingConsent} />
                      {!t.isPromo || c.marketingConsent ? <TemplatePreview template={t} vars={v} /> : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {/* Preferenze e note */}
          <section className="space-y-5">
            <InlineText label="fields.preferences" value={c.preferences} emptyKey="client.emptyPreferences" placeholder={tb("clients.preferencesPlaceholder")} onSave={(v) => patchClientText(c.id, "preferences", v)} />
            <InlineText label="fields.notes" value={c.notes} emptyKey="client.emptyNotes" onSave={(v) => patchClientText(c.id, "notes", v)} />
          </section>

          {/* Salute: solo con consenso */}
          <section aria-labelledby="health-title" className="rounded-lg border border-line bg-surface p-4">
            {c.healthConsent ? (
              <InlineText label="fields.healthNotes" value={c.healthNotes} emptyKey="client.emptyHealth" placeholder={tb("fields.healthPlaceholder")} onSave={(v) => patchClientText(c.id, "healthNotes", v)} />
            ) : (
              <div>
                <h3 id="health-title" className="text-[13px] font-medium text-ink-2"><T k="fields.healthNotes" variant="inline" /></h3>
                <p className="mt-1.5 text-[14px] text-ink-2"><T k="client.healthLocked" /></p>
                <Button size="sm" variant="secondary" className="mt-3" onClick={() => setEditOpen(true)}><T k="client.editConsents" variant="inline" /></Button>
              </div>
            )}
          </section>

          {/* Consensi */}
          <section aria-labelledby="consent-title">
            <SectionTitle k="client.consents" id="consent-title" />
            <dl className="space-y-2 text-[14px]">
              {(
                [
                  ["fields.privacyConsent", !!c.privacyConsentAt, c.privacyConsentAt],
                  ["fields.marketingConsent", c.marketingConsent, c.marketingConsentAt],
                  ["fields.healthConsent", c.healthConsent, c.healthConsentAt],
                ] as const
              ).map(([k, on, at]) => (
                <div key={k} className="flex items-baseline justify-between gap-3">
                  <dt className="text-ink-2"><T k={k} variant="compact" /></dt>
                  <dd className={on ? "text-ok" : "text-it"}>
                    {on ? (
                      <>
                        <T k="client.consentYes" variant="compact" />
                        {at ? <span className="num text-ink-2"> · {fmtDate(at, mode)}</span> : null}
                      </>
                    ) : (
                      <T k="client.consentNo" variant="compact" />
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[13px] text-it">
              <T k="client.since" v={{ date: fmtDate(c.createdAt, mode) }} variant="inline" />
              {c.source ? <> · <T k={`enum.source.${c.source}`} variant="compact" /></> : null}
            </p>
          </section>

          <Attachments clientId={c.id} files={data.files.map((f) => ({ id: f.id, name: f.name, contentType: f.contentType, size: f.size, createdAt: new Date(f.createdAt).toISOString() }))} enabled={uploads} />

          {/* Registro modifiche: solo admin */}
          {log ? (
            <section aria-labelledby="log-title">
              <SectionTitle k="client.log" count={log.length} id="log-title" />
              {log.length === 0 ? (
                <p className="text-[14px] text-ink-2"><T k="client.logEmpty" variant="inline" /></p>
              ) : (
                <ol className="space-y-2.5 text-[13px]">
                  {log.map((l) => (
                    <li key={l.id} className="border-l-2 border-line pl-3">
                      <p>
                        <span className="num text-ink-2">{fmtDateTime(l.createdAt, mode)}</span> · {l.userName ?? "—"}
                      </p>
                      <p className="text-ink">
                        <T k={`log.entity.${l.entity}`} variant="compact" /> · <T k={`log.action.${l.action}`} variant="compact" />
                      </p>
                      {l.diff && typeof l.diff === "object" ? (
                        <p className="text-it">{Object.keys(l.diff as Record<string, unknown>).filter((k) => k !== "clientId").join(", ")}</p>
                      ) : null}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          ) : null}
        </aside>
      </div>

      {editOpen ? <ClientFormSheet open={editOpen} onClose={() => setEditOpen(false)} onSaved={() => { setEditOpen(false); router.refresh(); }} client={c} /> : null}
      <VisitEditSheet visit={visitEdit} onClose={() => setVisitEdit(null)} />
      {pkgOpen ? <PackageSheet open={pkgOpen} onClose={() => setPkgOpen(false)} clientId={c.id} /> : null}
      {voucherOpen ? <VoucherSheet open={voucherOpen} onClose={() => setVoucherOpen(false)} buyer={{ id: c.id, name }} /> : null}
    </div>
  );
}
