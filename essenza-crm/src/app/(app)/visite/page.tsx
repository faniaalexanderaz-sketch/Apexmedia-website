import type { Metadata } from "next";
import { VisitsView, type VisitsViewMode } from "@/components/visits/VisitsView";
import { addDaysIso, addMonthsIso, isIsoDay, monthStartIso, weekStartIso } from "@/lib/calendar";
import { dayStart, isoDay } from "@/lib/server/dates";
import { visitsBetween } from "@/lib/server/queries";
import { requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "来访 · Visite" };

export default async function VisitsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePageUser();
  const sp = await searchParams;
  const view: VisitsViewMode = sp.vista === "settimana" || sp.vista === "mese" ? sp.vista : "giorno";
  const today = isoDay(new Date());
  const date = isIsoDay(sp.data) ? sp.data : today;
  const staffId = sp.op && /^[0-9a-f-]{36}$/i.test(sp.op) ? sp.op : undefined;
  const from = view === "giorno" ? date : view === "settimana" ? weekStartIso(date) : monthStartIso(date);
  const to = view === "giorno" ? addDaysIso(from, 1) : view === "settimana" ? addDaysIso(from, 7) : addMonthsIso(from, 1);
  const rows = await visitsBetween(dayStart(from), dayStart(to), staffId, 5000);
  return <VisitsView rows={rows} view={view} date={date} from={from} to={to} today={today} staffId={staffId ?? ""} />;
}
