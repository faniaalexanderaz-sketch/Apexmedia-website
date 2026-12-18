import { AppShell } from "@/components/shell/AppShell";
import { isDemo } from "@/db";
import { getRefData } from "@/lib/server/queries";
import { requirePageUser } from "@/lib/server/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  const ref = await getRefData();
  return (
    <AppShell user={user} refData={ref} demo={isDemo()}>
      {children}
    </AppShell>
  );
}
