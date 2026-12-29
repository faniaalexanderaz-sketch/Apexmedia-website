import type { Metadata } from "next";
import { AppointmentsView } from "@/components/appointments/AppointmentsView";
import { addDaysIso } from "@/lib/calendar";
import { todayISO } from "@/lib/format";
import { addDays, dayStart } from "@/lib/server/dates";
import { appointmentsBetween } from "@/lib/server/queries";
import { requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "预约 · Appuntamenti" };

export default async function AppointmentsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePageUser();
  const sp = await searchParams;
  const past = sp.vista === "passati";
  const today = todayISO();
  const start = dayStart(today);
  const rows = past ? await appointmentsBetween(dayStart(addDaysIso(today, -30)), start, { withCancelled: true }) : await appointmentsBetween(start, addDays(start, 92));
  return <AppointmentsView rows={rows} today={today} past={past} />;
}
