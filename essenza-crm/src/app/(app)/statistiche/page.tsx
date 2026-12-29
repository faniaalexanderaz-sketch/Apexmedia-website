import type { Metadata } from "next";
import { StatsView, type Period } from "@/components/stats/StatsView";
import { TreatwellHistory } from "@/components/stats/TreatwellHistory";
import { addDaysIso, addMonthsIso, isIsoDay, monthStartIso } from "@/lib/calendar";
import { dayStart, isoDay } from "@/lib/server/dates";
import { statsData, treatwellHistory } from "@/lib/server/queries";
import { MANAGERS, requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "统计 · Statistiche" };

const PERIODS: Period[] = ["mese", "mese-scorso", "3mesi", "anno", "12mesi", "custom"];

export default async function StatsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  // le operatrici non vedono gli incassi
  await requirePageUser(MANAGERS);
  const sp = await searchParams;
  const today = isoDay(new Date());
  const tomorrow = addDaysIso(today, 1);
  let period: Period = PERIODS.includes(sp.periodo as Period) ? (sp.periodo as Period) : "mese";
  let from: string;
  let to: string;
  if (period === "custom" && isIsoDay(sp.da) && isIsoDay(sp.a) && sp.da <= sp.a) {
    from = sp.da;
    to = addDaysIso(sp.a, 1);
  } else {
    if (period === "custom") period = "mese";
    const m0 = monthStartIso(today);
    [from, to] =
      period === "mese-scorso" ? [addMonthsIso(m0, -1), m0] : period === "3mesi" ? [addMonthsIso(m0, -2), tomorrow] : period === "anno" ? [`${today.slice(0, 4)}-01-01`, tomorrow] : period === "12mesi" ? [addMonthsIso(m0, -11), tomorrow] : [m0, tomorrow];
  }
  const [data, treatwell] = await Promise.all([statsData(dayStart(from), dayStart(to)), treatwellHistory()]);
  return (
    <div className="space-y-10">
      <StatsView data={data} period={period} from={from} to={addDaysIso(to, -1)} today={today} />
      <TreatwellHistory rows={treatwell} />
    </div>
  );
}
