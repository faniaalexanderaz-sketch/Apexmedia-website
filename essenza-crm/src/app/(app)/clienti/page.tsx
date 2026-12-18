import type { Metadata } from "next";
import { ClientsView } from "@/components/clients/ClientsView";
import { allTags, listClients } from "@/lib/server/queries";
import { requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "客户 · Clienti" };

export default async function ClientsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePageUser();
  const sp = await searchParams;
  const archived = sp.archiviati === "1";
  const [rows, tags] = await Promise.all([listClients({ archived, limit: 5000 }), allTags()]);
  return <ClientsView rows={rows} tags={tags} archived={archived} />;
}
