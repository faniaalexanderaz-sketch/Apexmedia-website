import { HomeView } from "@/components/home/HomeView";
import { getRefData, getTemplates, homeData } from "@/lib/server/queries";
import { requirePageUser } from "@/lib/server/session";

export default async function HomePage() {
  await requirePageUser();
  const ref = await getRefData();
  const [data, templates] = await Promise.all([homeData(ref.recontactDays), getTemplates()]);
  return <HomeView data={data} templates={templates.map(({ id: _i, updatedAt: _u, ...t }) => t)} recontactDays={ref.recontactDays} />;
}
