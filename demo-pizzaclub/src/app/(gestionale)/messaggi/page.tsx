import type { Metadata } from "next";
import { Messaggi } from "@/components/Messaggi";
export const metadata: Metadata = { title: "Messaggi" };
export default async function P({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const p = await searchParams;
  return <Messaggi key={JSON.stringify(p)} gruppo={p.gruppo} modello={p.modello} giorno={p.giorno} />;
}
