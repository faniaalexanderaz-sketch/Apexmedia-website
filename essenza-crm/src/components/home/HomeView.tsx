"use client";
import { BookOpen, Cake, CalendarClock, CalendarPlus, Check, ChevronRight, MessageCircle, PackageOpen, Smile, Ticket, TimerReset, UserPlus, UserRoundX, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { AppointmentItem } from "@/components/appointments/AppointmentsView";
import { AnimatedNumber, Delta, Empty, SectionTitle, StatusBadge } from "@/components/common/Bits";
import { useLang } from "@/components/i18n/LangProvider";
import { Bi, T } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";
import { SearchBox } from "@/components/shell/SearchPalette";
import { Button } from "@/components/ui/Button";
import { fmtDate, fmtMoney, fmtTime } from "@/lib/format";
import type { AppointmentRow, homeData } from "@/lib/server/queries";

type Data = Awaited<ReturnType<typeof homeData>>;

const TODO_ICONS: Record<string, LucideIcon> = {
  promemoria: CalendarClock,
  compleanno: Cake,
  rischio: UserRoundX,
  richiamo: TimerReset,
  pacchetto_finito: PackageOpen,
  pacchetto_scadenza: PackageOpen,
  buono_scadenza: Ticket,
  grazie: Smile,
};

/** Home: cerca, i tre tasti principali, gli appuntamenti di oggi e i messaggi da mandare. */
export function HomeView({ data, today, todo }: { data: Data; today: AppointmentRow[]; todo: { key: string; n: number }[] }) {
  const { openNewClient, openVisit, openAppointment, canSeeMoney, ref } = useApp();
  const { mode, tb } = useLang();
  const waiting = todo.filter((t) => t.n > 0);
  const total = waiting.reduce((s, t) => s + t.n, 0);
  const booked = today.filter((a) => a.status === "prenotato").length;

  const kpis = [
    { k: "home.kpi.visits", v: data.kpi.visits, fmt: (n: number) => String(n) },
    { k: "home.kpi.newClients", v: data.kpi.newClients, fmt: (n: number) => String(n) },
    ...(canSeeMoney ? [{ k: "home.kpi.revenue", v: data.kpi.revenue, fmt: (n: number) => fmtMoney(n, mode, { decimals: false }) }] : []),
    { k: "home.kpi.returning", v: data.kpi.returning, fmt: (n: number) => `${n}%`, pt: true },
  ];

  return (
    <div className="space-y-8">
      {/* Ricerca grande e i tre tasti che servono di più */}
      <div>
        <h1 className="sr-only">{tb("nav.home")}</h1>
        <SearchBox inline />
        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          <Button variant="primary" size="lg" onClick={() => openAppointment()} icon={<CalendarClock size={20} strokeWidth={1.5} />} className="justify-start">
            <T k="appointments.new" className="items-start" />
          </Button>
          <Button variant="secondary" size="lg" onClick={() => openVisit()} icon={<CalendarPlus size={20} strokeWidth={1.5} />} className="justify-start">
            <T k="visits.register" className="items-start" />
            <kbd className="num ml-auto hidden text-[12px] font-normal text-it md:inline">⌘R</kbd>
          </Button>
          <Button variant="secondary" size="lg" onClick={() => openNewClient()} icon={<UserPlus size={20} strokeWidth={1.5} />} className="justify-start">
            <T k="clients.new" className="items-start" />
            <kbd className="num ml-auto hidden text-[12px] font-normal text-it md:inline">⌘N</kbd>
          </Button>
        </div>
        <Link href="/guida" className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1.5 pr-4 text-[13.5px] text-ink-2 transition-colors hover:border-line-strong hover:text-ink">
          <span className="inline-flex size-7 items-center justify-center rounded-full bg-brass-soft text-brass-ink" aria-hidden="true"><BookOpen size={15} strokeWidth={1.6} /></span>
          <T k="home.guideHint" variant="inline" />
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr]">
        {/* Appuntamenti di oggi */}
        <section aria-labelledby="today-title" className="min-w-0">
          <SectionTitle id="today-title" k="home.today.title" count={booked}>
            <Link href="/appuntamenti" className="inline-flex min-h-9 items-center rounded-full px-3 text-[13px] font-medium text-pine-ink hover:bg-pine-soft">
              <T k="home.today.all" variant="compact" />
            </Link>
          </SectionTitle>
          {today.length ? (
            <ul className="space-y-2">
              {today.map((a) => (
                <AppointmentItem key={a.id} a={a} isToday isPast={false} />
              ))}
            </ul>
          ) : (
            <Empty k="home.today.empty">
              <Button variant="secondary" onClick={() => openAppointment()} icon={<CalendarClock size={18} strokeWidth={1.5} />}><T k="appointments.new" variant="inline" /></Button>
            </Empty>
          )}
        </section>

        {/* Messaggi da mandare oggi */}
        <section aria-labelledby="todo-title" className="min-w-0">
          <SectionTitle id="todo-title" k="home.todo.title" count={total}>
            <Link href="/messaggi" className="inline-flex min-h-9 items-center rounded-full px-3 text-[13px] font-medium text-pine-ink hover:bg-pine-soft">
              <T k="home.todo.all" variant="compact" />
            </Link>
          </SectionTitle>
          {waiting.length ? (
            <ul className="space-y-2">
              {waiting.map((t) => {
                const Icon = TODO_ICONS[t.key] ?? MessageCircle;
                return (
                  <li key={t.key}>
                    <Link href={`/messaggi?lista=${t.key}`} className="flex min-h-16 items-center gap-3 rounded-full border border-line-strong bg-surface py-2 pl-2 pr-4 transition-colors hover:border-ink-2">
                      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-ok-soft text-ok" aria-hidden="true">
                        <Icon size={20} strokeWidth={1.6} />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col items-start">
                        <T k={`messages.list.${t.key}.home`} v={{ n: t.n }} className="text-[15px] font-medium" />
                      </span>
                      <span className="num inline-flex min-w-8 items-center justify-center rounded-full bg-ok px-2.5 py-1 text-[14px] font-semibold text-[var(--on-ok)]">{t.n}</span>
                      <ChevronRight size={18} strokeWidth={1.5} className="shrink-0 text-it" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="flex items-center gap-2 rounded-2xl bg-ok-soft px-4 py-4 text-[15px] font-medium text-ok">
              <Check size={18} strokeWidth={1.8} aria-hidden="true" />
              <T k="home.todo.empty" variant="inline" />
            </p>
          )}
        </section>
      </div>

      {/* Numeri del mese */}
      <section aria-labelledby="kpi-title">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 id="kpi-title" className="eyebrow"><T k="home.kpi.title" variant="inline" /></h2>
          <span className="text-[12px] text-it"><T k="home.kpi.vsPrev" variant="compact" /></span>
        </div>
        <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line ${kpis.length === 4 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
          {kpis.map((x, i) => (
            <div key={x.k} className={`bg-surface px-4 py-4 ${kpis.length % 2 === 1 && i === kpis.length - 1 ? "col-span-2 md:col-span-1" : ""}`}>
              <dt className="text-[13px] text-ink-2"><T k={x.k} /></dt>
              <dd className="mt-2 flex flex-wrap items-baseline gap-x-2">
                <span className="text-[28px] font-semibold leading-none tracking-tight">
                  <AnimatedNumber value={x.v[0]} format={x.fmt} />
                </span>
                <Delta now={x.v[0]} prev={x.v[1]} unit={"pt" in x && x.pt ? "pt" : "%"} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Ultime visite */}
      <section aria-labelledby="latest">
        <SectionTitle id="latest" k="home.latest.title">
          <Link href="/visite" className="text-[13px] text-ink-2 underline-offset-2 hover:text-ink hover:underline"><T k="common.seeAll" variant="compact" /></Link>
        </SectionTitle>
        {data.latest.length ? (
          <ul className="divide-y divide-line">
            {data.latest.map((v) => {
              const t = ref.treatments.find((x) => x.id === v.treatmentId);
              return (
                <li key={v.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 py-2.5 md:grid-cols-[150px_1.2fr_1.5fr_auto]">
                  <span className="num text-[13px] text-ink-2">{fmtDate(v.dateTime, mode)} <span className="text-it">{fmtTime(v.dateTime)}</span></span>
                  <Link href={`/clienti/${v.clientId}`} className="min-w-0 truncate font-medium hover:underline">{v.firstName} {v.lastName}</Link>
                  <span className="hidden min-w-0 truncate text-[14px] text-ink-2 md:block">{t ? <Bi zh={t.nameZh} it={t.nameIt} variant="inline" /> : "—"}</span>
                  <span className="flex items-center justify-end gap-2">
                    <StatusBadge status={v.status} />
                    {canSeeMoney && v.status === "completata" ? <span className="num text-[14px]">{fmtMoney(v.pricePaidCents, mode)}</span> : null}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty k="home.latest.empty">
            <Button variant="primary" onClick={() => openVisit()}><T k="visits.register" /></Button>
          </Empty>
        )}
      </section>
    </div>
  );
}
