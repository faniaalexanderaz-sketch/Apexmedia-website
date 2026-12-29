"use client";
import { CalendarPlus, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { StatusBadge } from "@/components/common/Bits";
import { TreatmentName, useStaffName } from "@/components/common/TreatmentName";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";
import { Button, IconButton } from "@/components/ui/Button";
import { controlClass } from "@/components/ui/Field";
import { VisitEditSheet, type EditableVisit } from "@/components/visits/VisitEditSheet";
import { addDaysIso, addMonthsIso, daysInMonth, weekdayIndex } from "@/lib/calendar";
import { fmtDate, fmtDayLabel, fmtMoney, fmtMonthYear, fmtTime } from "@/lib/format";
import type { VisitRow } from "@/lib/server/queries";

export type VisitsViewMode = "giorno" | "settimana" | "mese";

const romeDay = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date(iso));

export function VisitsView({ rows, view, date, from, to, today, staffId }: { rows: VisitRow[]; view: VisitsViewMode; date: string; from: string; to: string; today: string; staffId: string }) {
  const { mode, tb } = useLang();
  const { ref, canSeeMoney, openVisit } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const [edit, setEdit] = useState<EditableVisit | null>(null);

  const go = (patch: Partial<{ vista: string; data: string; op: string }>) => {
    const p = new URLSearchParams();
    const next = { vista: view, data: date, op: staffId, ...patch };
    if (next.vista !== "giorno") p.set("vista", next.vista);
    if (next.data !== today) p.set("data", next.data);
    if (next.op) p.set("op", next.op);
    const q = p.toString();
    router.push(q ? `${pathname}?${q}` : pathname);
  };
  const step = (dir: -1 | 1) => go({ data: view === "giorno" ? addDaysIso(date, dir) : view === "settimana" ? addDaysIso(date, dir * 7) : addMonthsIso(date, dir) });

  const byDay = useMemo(() => {
    const m = new Map<string, VisitRow[]>();
    for (const r of rows) {
      const k = romeDay(r.dateTime);
      m.set(k, [...(m.get(k) ?? []), r]);
    }
    return m;
  }, [rows]);

  const done = rows.filter((r) => r.status === "completata");
  const revenue = done.reduce((s, r) => s + r.pricePaidCents, 0);
  const noShows = rows.filter((r) => r.status === "no_show").length;

  const title =
    view === "giorno" ? fmtDayLabel(date, mode) + (mode === "it" ? ` ${date.slice(0, 4)}` : "") : view === "settimana" ? `${fmtDate(from, mode)} – ${fmtDate(addDaysIso(to, -1), mode)}` : fmtMonthYear(date, mode);

  const open = (r: VisitRow) => setEdit({ ...r, clientName: `${r.firstName} ${r.lastName}`.trim() });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight"><T k="nav.visits" /></h1>
        </div>
        <Button variant="primary" onClick={() => openVisit()} icon={<CalendarPlus size={18} strokeWidth={1.5} />}>
          <T k="visits.register" />
        </Button>
      </header>

      {/* Barra: vista, date, operatrice */}
      <div className="flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label={tb("calendar.view")} className="inline-flex rounded-full border border-line bg-sunk/60 p-1">
          {(["giorno", "settimana", "mese"] as const).map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              onClick={() => go({ vista: v })}
              className={`min-h-10 rounded-full px-3.5 text-[14px] ${view === v ? "bg-surface font-medium shadow-[0_0_0_1px_var(--line)]" : "text-ink-2 hover:text-ink"}`}
            >
              <T k={`calendar.${v}`} variant="compact" />
            </button>
          ))}
        </div>
        <div className="flex items-center">
          <IconButton label={tb("calendar.prev")} onClick={() => step(-1)}><ChevronLeft size={20} strokeWidth={1.5} /></IconButton>
          <IconButton label={tb("calendar.next")} onClick={() => step(1)}><ChevronRight size={20} strokeWidth={1.5} /></IconButton>
          <Button variant="quiet" size="sm" onClick={() => go({ data: today })} disabled={date === today}><T k="calendar.today" variant="compact" /></Button>
        </div>
        <h2 className="num min-w-0 basis-full text-[17px] font-medium sm:flex-1 sm:basis-auto" aria-live="polite">{title}</h2>
        <label className="flex items-center gap-2 text-[14px]">
          <span className="sr-only">{tb("fields.staff")}</span>
          <select className={`${controlClass} min-h-10 !w-auto py-1.5`} value={staffId} onChange={(e) => go({ op: e.target.value })}>
            <option value="">{tb("calendar.allStaff")}</option>
            {ref.staff.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
      </div>

      {/* Riepilogo del periodo */}
      <dl className="flex flex-wrap gap-x-8 gap-y-2 border-y border-line py-3 text-[14px]">
        <div className="flex items-baseline gap-2"><dt className="text-ink-2"><T k="calendar.visitsDone" variant="compact" /></dt><dd className="num text-[18px] font-semibold">{done.length}</dd></div>
        {canSeeMoney ? <div className="flex items-baseline gap-2"><dt className="text-ink-2"><T k="home.kpi.revenue" variant="compact" /></dt><dd className="num text-[18px] font-semibold">{fmtMoney(revenue, mode)}</dd></div> : null}
        <div className="flex items-baseline gap-2"><dt className="text-ink-2"><T k="enum.status.no_show" variant="compact" /></dt><dd className={`num text-[18px] font-semibold ${noShows ? "text-bad" : ""}`}>{noShows}</dd></div>
      </dl>

      {view === "giorno" ? (
        <DayList rows={rows} onOpen={open} />
      ) : view === "settimana" ? (
        <div className="grid gap-4 lg:grid-cols-7 lg:gap-2">
          {Array.from({ length: 7 }, (_, i) => addDaysIso(from, i)).map((d) => {
            const list = byDay.get(d) ?? [];
            return (
              <section key={d} className={`min-w-0 rounded-lg border ${d === today ? "border-pine" : "border-line"} bg-surface`}>
                <button type="button" onClick={() => go({ vista: "giorno", data: d })} className="flex w-full items-baseline justify-between gap-2 border-b border-line px-3 py-2 text-left hover:bg-sunk/50">
                  <span className={`num text-[14px] font-medium ${d === today ? "text-pine-ink" : ""}`}>{fmtDayLabel(d, mode)}</span>
                  <span className="num text-[12px] text-it">{list.length || ""}</span>
                </button>
                {list.length === 0 ? (
                  <p className="px-3 py-3 text-[13px] text-it lg:py-6"><T k="calendar.free" variant="compact" /></p>
                ) : (
                  <ul className="divide-y divide-line">
                    {list.map((r) => (
                      <li key={r.id}>
                        <button type="button" onClick={() => open(r)} className={`block w-full px-3 py-2 text-left hover:bg-sunk/50 ${r.status === "no_show" ? "bg-bad-soft/40" : r.status === "annullata" ? "opacity-60" : ""}`}>
                          <span className="num block text-[12px] text-ink-2">{fmtTime(r.dateTime)}</span>
                          <span className="block truncate text-[14px] font-medium">{r.firstName} {r.lastName}</span>
                          <span className="block truncate text-[12.5px] text-ink-2"><TreatmentName id={r.treatmentId} variant="compact" /></span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <MonthGrid month={from} today={today} byDay={byDay} canSeeMoney={canSeeMoney} onDay={(d) => go({ vista: "giorno", data: d })} />
      )}

      <VisitEditSheet visit={edit} onClose={() => setEdit(null)} />
    </div>
  );
}

function DayList({ rows, onOpen }: { rows: VisitRow[]; onOpen: (r: VisitRow) => void }) {
  const { mode } = useLang();
  const { canSeeMoney, openVisit } = useApp();
  const staffName = useStaffName();
  if (!rows.length)
    return (
      <div className="py-8 text-[15px] text-ink-2">
        <T k="calendar.emptyDay" />
        <Button className="mt-4" variant="secondary" onClick={() => openVisit()}><T k="visits.register" variant="inline" /></Button>
      </div>
    );
  return (
    <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
      {rows.map((r) => (
        <li key={r.id} className={r.status === "no_show" ? "bg-bad-soft/40" : r.status === "annullata" ? "opacity-60" : ""}>
          <div className="grid grid-cols-[3.5rem_1fr_auto] items-start gap-3 px-3 py-3 sm:grid-cols-[4rem_1fr_auto] sm:px-4">
            <span className="num pt-0.5 text-[15px] text-ink-2">{fmtTime(r.dateTime)}</span>
            <div className="min-w-0">
              <Link href={`/clienti/${r.clientId}`} className="text-[16px] font-medium hover:underline">{r.firstName} {r.lastName}</Link>
              <p className="text-[13.5px] text-ink-2">
                <TreatmentName id={r.treatmentId} />
                {staffName(r.staffId) ? ` · ${staffName(r.staffId)}` : ""}
              </p>
              {r.notes ? <p className="mt-0.5 text-[13px] text-it">{r.notes}</p> : null}
            </div>
            <div className="flex flex-col items-end gap-1">
              {r.status === "completata" ? (
                <>
                  {canSeeMoney ? <span className="num text-[15px]">{fmtMoney(r.pricePaidCents, mode)}</span> : null}
                  <span className="text-[12px] text-it"><T k={`enum.payment.${r.paymentMethod}`} variant="compact" /></span>
                </>
              ) : (
                <StatusBadge status={r.status} />
              )}
              <button type="button" onClick={() => onOpen(r)} className="min-h-9 rounded-full px-3 text-[13px] text-ink-2 hover:bg-sunk hover:text-ink">
                <T k="common.edit" variant="compact" />
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function MonthGrid({ month, today, byDay, canSeeMoney, onDay }: { month: string; today: string; byDay: Map<string, VisitRow[]>; canSeeMoney: boolean; onDay: (d: string) => void }) {
  const { mode, zh, it } = useLang();
  const lead = weekdayIndex(month);
  const n = daysInMonth(month);
  const cells: (string | null)[] = [...Array.from({ length: lead }, () => null), ...Array.from({ length: n }, (_, i) => addDaysIso(month, i))];
  while (cells.length % 7) cells.push(null);
  const max = Math.max(1, ...[...byDay.values()].map((l) => l.filter((r) => r.status === "completata").length));
  return (
    <div>
      <div className="grid grid-cols-7 gap-1 pb-1 text-center text-[12px] text-ink-2">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} title={it(`calendar.wd.${i}`)}>{mode === "it" ? it(`calendar.wd.${i}`) : zh(`calendar.wd.${i}`)}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <div key={`e${i}`} aria-hidden="true" />;
          const list = (byDay.get(d) ?? []).filter((r) => r.status === "completata");
          const sum = list.reduce((s, r) => s + r.pricePaidCents, 0);
          return (
            <button
              key={d}
              type="button"
              onClick={() => onDay(d)}
              className={`flex min-h-16 flex-col items-start justify-between rounded-md border p-1.5 text-left transition-colors hover:border-ink-2 sm:min-h-20 sm:p-2 ${d === today ? "border-pine" : "border-line"} ${d > today ? "bg-transparent" : "bg-surface"}`}
              aria-label={`${fmtDate(d, mode)}: ${list.length}`}
            >
              <span className={`num text-[13px] ${d === today ? "font-semibold text-pine-ink" : "text-ink-2"}`}>{Number(d.slice(8))}</span>
              {list.length ? (
                <span className="w-full">
                  <span className="mb-1 block h-1 rounded-full bg-pine" style={{ width: `${Math.max(12, (list.length / max) * 100)}%`, opacity: 0.35 + 0.65 * (list.length / max) }} aria-hidden="true" />
                  <span className="num block text-[13px] font-medium leading-tight">{list.length}</span>
                  {canSeeMoney ? <span className="num hidden text-[11.5px] leading-tight text-ink-2 sm:block">{fmtMoney(sum, mode, { decimals: false })}</span> : null}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
