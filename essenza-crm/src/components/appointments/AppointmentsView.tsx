"use client";
import { CalendarPlus, Check, Clock, MoreHorizontal, Pencil, UserCheck, UserX, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CallButton, WaButton } from "@/components/common/Contact";
import { useLang } from "@/components/i18n/LangProvider";
import { Bi, T } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";
import { Button } from "@/components/ui/Button";
import { useConfirm } from "@/components/ui/Confirm";
import { useToast } from "@/components/ui/Toast";
import { markMessageSent, setAppointmentStatus } from "@/lib/actions/appointments";
import { addDaysIso } from "@/lib/calendar";
import { fmtDayLabel, fmtTime } from "@/lib/format";
import type { AppointmentRow } from "@/lib/server/queries";
import { itDate, itTime } from "@/lib/whatsapp";

const TZ = "Europe/Rome";
const dayOf = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(iso));

/** Pagina Appuntamenti: oggi, domani e i giorni dopo. Ogni riga ha i tasti grandi per quello che serve. */
export function AppointmentsView({ rows, today, past }: { rows: AppointmentRow[]; today: string; past: boolean }) {
  const { openAppointment } = useApp();
  const { mode } = useLang();
  const tomorrow = addDaysIso(today, 1);

  // raggruppa per giorno
  const groups: { day: string; items: AppointmentRow[] }[] = [];
  for (const r of past ? [...rows].reverse() : rows) {
    const d = dayOf(r.startsAt);
    const g = groups.find((x) => x.day === d);
    if (g) g.items.push(r);
    else groups.push({ day: d, items: [r] });
  }
  if (!past && !groups.some((g) => g.day === today)) groups.unshift({ day: today, items: [] });
  if (!past && !groups.some((g) => g.day === tomorrow)) groups.splice(1, 0, { day: tomorrow, items: [] });
  groups.sort((a, b) => (past ? b.day.localeCompare(a.day) : a.day.localeCompare(b.day)));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[24px] font-semibold tracking-tight"><T k={past ? "appointments.pastTitle" : "appointments.title"} /></h1>
        <Button variant="primary" size="lg" onClick={() => openAppointment()} icon={<CalendarPlus size={20} strokeWidth={1.6} />}>
          <T k="appointments.new" className="items-start" />
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/appuntamenti" className={`inline-flex min-h-10 items-center rounded-full border px-4 text-[14px] ${!past ? "on-pine border-pine bg-pine text-on-pine" : "border-line-strong bg-surface text-ink"}`}>
          <T k="appointments.viewNext" variant="inline" />
        </Link>
        <Link href="/appuntamenti?vista=passati" className={`inline-flex min-h-10 items-center rounded-full border px-4 text-[14px] ${past ? "on-pine border-pine bg-pine text-on-pine" : "border-line-strong bg-surface text-ink"}`}>
          <T k="appointments.viewPast" variant="inline" />
        </Link>
      </div>

      {groups.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line-strong px-5 py-10 text-center text-ink-2"><T k="appointments.emptyPast" /></p>
      ) : (
        groups.map((g) => (
          <section key={g.day} aria-labelledby={`d-${g.day}`}>
            <h2 id={`d-${g.day}`} className="mb-2 flex items-baseline gap-2">
              {g.day === today ? (
                <span className="text-[18px] font-semibold"><T k="appointments.today" variant="inline" /></span>
              ) : g.day === tomorrow ? (
                <span className="text-[18px] font-semibold"><T k="appointments.tomorrow" variant="inline" /></span>
              ) : null}
              <span className={`num ${g.day === today || g.day === tomorrow ? "text-[14px] text-ink-2" : "text-[17px] font-semibold"}`}>{fmtDayLabel(`${g.day}T12:00:00`, mode)}</span>
              {g.items.length ? <span className="num text-[13px] text-it">· {g.items.length}</span> : null}
            </h2>
            {g.items.length ? (
              <ul className="space-y-2">
                {g.items.map((a) => (
                  <AppointmentItem key={a.id} a={a} isToday={g.day === today} isPast={g.day < today} />
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl border border-dashed border-line-strong px-4 py-4 text-[14px] text-ink-2">
                <T k="appointments.emptyDay" variant="inline" />
              </p>
            )}
          </section>
        ))
      )}
    </div>
  );
}

export function AppointmentItem({ a, isToday, isPast, compact }: { a: AppointmentRow; isToday: boolean; isPast: boolean; compact?: boolean }) {
  const { ref, openVisit, openAppointment } = useApp();
  const { tb } = useLang();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [menu, setMenu] = useState(false);
  const [sent, setSent] = useState(!!a.reminderSentAt);
  const t = ref.treatments.find((x) => x.id === a.treatmentId);
  const s = ref.staff.find((x) => x.id === a.staffId);
  const promemoria = ref.templates.find((x) => x.key === "promemoria") ?? null;
  const booked = a.status === "prenotato";
  const name = `${a.firstName} ${a.lastName}`.trim();

  const setStatus = (status: "annullato" | "non_venuto" | "prenotato") =>
    start(async () => {
      if (status === "annullato") {
        const ok = await confirm({ title: "appointments.cancelConfirm", bodyValues: { name }, body: "appointments.cancelConfirmBody", confirm: "appointments.cancel", danger: true });
        if (!ok) return;
      }
      const r = await setAppointmentStatus(a.id, status);
      if (!r.ok) return toast(r.error, { tone: "bad" });
      toast(status === "annullato" ? "appointments.cancelled" : status === "non_venuto" ? "appointments.markedNoShow" : "appointments.updated");
      setMenu(false);
      router.refresh();
    });

  return (
    <li className={`rounded-2xl border bg-surface p-3.5 ${booked ? "border-line" : "border-line opacity-75"}`}>
      <div className="flex items-start gap-3">
        <div className="num flex w-[4.2rem] shrink-0 flex-col items-center rounded-xl bg-pine-soft py-2 text-pine-ink">
          <span className="text-[19px] font-semibold leading-none">{fmtTime(a.startsAt)}</span>
          <span className="mt-1 text-[11.5px]">{a.durationMin}′</span>
        </div>
        <div className="min-w-0 flex-1">
          <Link href={`/clienti/${a.clientId}`} className="block truncate text-[17px] font-semibold hover:underline">{name}</Link>
          <p className="truncate text-[14px] text-ink-2">
            {t ? <Bi zh={t.nameZh} it={t.nameIt} variant="inline" /> : <T k="appointments.noTreatment" variant="compact" />}
            {s ? <> · {s.name}</> : null}
          </p>
          {a.notes ? <p className="mt-0.5 line-clamp-2 text-[13px] text-it">{a.notes}</p> : null}
          {!booked ? (
            <span className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-medium ${a.status === "arrivato" ? "bg-ok-soft text-ok" : a.status === "non_venuto" ? "bg-warn-soft text-warn" : "bg-bad-soft text-bad"}`}>
              {a.status === "arrivato" ? <Check size={12} strokeWidth={2} aria-hidden="true" /> : <X size={12} strokeWidth={2} aria-hidden="true" />}
              <T k={`appointments.status.${a.status}`} variant="compact" />
            </span>
          ) : null}
        </div>
        <CallButton phone={a.phoneE164} />
        <div className="relative">
          <button type="button" onClick={() => setMenu((m) => !m)} aria-label={tb("common.more")} aria-expanded={menu} className="inline-flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-sunk">
            <MoreHorizontal size={19} strokeWidth={1.6} />
          </button>
          {menu ? (
            <>
              <button type="button" className="fixed inset-0 z-10 cursor-default" aria-hidden="true" tabIndex={-1} onClick={() => setMenu(false)} />
              <div className="absolute right-0 top-12 z-20 w-60 overflow-hidden rounded-2xl border border-line bg-surface py-1 shadow-lg">
                <MenuItem icon={<Pencil size={17} strokeWidth={1.6} />} k="appointments.edit" onClick={() => { setMenu(false); openAppointment({ appointment: { id: a.id, clientId: a.clientId, clientName: name, startsAt: a.startsAt, durationMin: a.durationMin, treatmentId: a.treatmentId, staffId: a.staffId, notes: a.notes } }); }} />
                {booked ? <MenuItem icon={<UserX size={17} strokeWidth={1.6} />} k="appointments.noShow" onClick={() => setStatus("non_venuto")} disabled={pending} /> : null}
                {booked ? <MenuItem icon={<X size={17} strokeWidth={1.6} />} k="appointments.cancel" onClick={() => setStatus("annullato")} disabled={pending} danger /> : null}
                {!booked && a.status !== "arrivato" ? <MenuItem icon={<Clock size={17} strokeWidth={1.6} />} k="appointments.restore" onClick={() => setStatus("prenotato")} disabled={pending} /> : null}
              </div>
            </>
          ) : null}
        </div>
      </div>

      {booked && !compact ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {isToday || isPast ? (
            <Button
              variant="primary"
              size="lg"
              className="min-w-[11rem] flex-1 sm:flex-none"
              icon={<UserCheck size={19} strokeWidth={1.6} />}
              onClick={() => openVisit({ clientId: a.clientId, appointment: { id: a.id, treatmentId: a.treatmentId, staffId: a.staffId } })}
            >
              <T k="appointments.arrived" className="items-start" />
            </Button>
          ) : null}
          {!isPast && !isToday && a.phoneE164 && promemoria ? (
            <span className="flex flex-col items-start">
              <WaButton
                phone={a.phoneE164}
                template={promemoria}
                variant="big"
                sent={sent}
                vars={{ nome: a.firstName, data: itDate(a.startsAt), ora: itTime(a.startsAt), centro: ref.centerName, trattamento: t?.nameIt }}
                onSent={() => {
                  setSent(true);
                  void markMessageSent(a.clientId, "promemoria", a.id);
                }}
              />
            </span>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

function MenuItem({ icon, k, onClick, disabled, danger }: { icon: React.ReactNode; k: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`flex min-h-12 w-full items-center gap-3 px-4 text-left text-[14.5px] hover:bg-sunk disabled:opacity-50 ${danger ? "text-bad" : "text-ink"}`}>
      <span aria-hidden="true">{icon}</span>
      <span className="flex min-w-0 flex-col items-start"><T k={k} variant="inline" /></span>
    </button>
  );
}
