import { AppShell } from "@/components/shell/AppShell";
import { redirect } from "next/navigation";
import { isDemo, missingProductionDb } from "@/db";
import { getRefData } from "@/lib/server/queries";
import { requirePageUser } from "@/lib/server/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (missingProductionDb()) redirect("/login");
  const user = await requirePageUser();
  const ref = await getRefData();
  return (
    <AppShell user={user} refData={ref} demo={isDemo()}>
      {children}
    </AppShell>
  );
}
