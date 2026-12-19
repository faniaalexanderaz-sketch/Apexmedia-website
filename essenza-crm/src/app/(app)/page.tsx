import { HomeView } from "@/components/home/HomeView";
import { todayISO } from "@/lib/format";
import { addDays, dayStart } from "@/lib/server/dates";
import { appointmentsBetween, getRefData, homeData, messagesData } from "@/lib/server/queries";
import { requirePageUser } from "@/lib/server/session";

export default async function HomePage() {
  await requirePageUser();
  const ref = await getRefData();
  const start = dayStart(todayISO());
  const [data, today, lists] = await Promise.all([homeData(), appointmentsBetween(start, addDays(start, 1)), messagesData(ref.recontactDays)]);
  const todo = lists.map((l) => ({ key: l.key, n: l.rows.filter((r) => !r.sent).length }));
  return <HomeView data={data} today={today} todo={todo} />;
}
