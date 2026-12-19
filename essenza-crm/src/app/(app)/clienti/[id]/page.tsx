import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClientCard } from "@/components/clients/ClientCard";
import { blobEnabled } from "@/lib/server/blob";
import { getClientCard, getClientLog, getTemplates, nextAppointmentsForClient } from "@/lib/server/queries";
import { requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "客户资料 · Scheda cliente" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePageUser();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [card, templates, log, appointments] = await Promise.all([getClientCard(id), getTemplates(), user.role === "admin" ? getClientLog(id) : Promise.resolve(null), nextAppointmentsForClient(id)]);
  if (!card) notFound();
  return (
    <ClientCard
      data={card}
      templates={templates.map(({ id: _i, updatedAt: _u, ...t }) => t)}
      log={log?.map((l) => ({ ...l, createdAt: l.createdAt.toISOString() })) ?? null}
      uploads={blobEnabled()}
      appointments={appointments}
    />
  );
}
