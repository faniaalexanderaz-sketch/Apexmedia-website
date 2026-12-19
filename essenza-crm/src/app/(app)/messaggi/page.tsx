import type { Metadata } from "next";
import { MessagesView } from "@/components/messages/MessagesView";
import { getRefData, messagesData } from "@/lib/server/queries";
import { requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "WhatsApp 消息 · Messaggi WhatsApp" };

export default async function MessagesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePageUser();
  const sp = await searchParams;
  const ref = await getRefData();
  const lists = await messagesData(ref.recontactDays);
  return <MessagesView lists={lists} initial={sp.lista ?? null} recontactDays={ref.recontactDays} />;
}
