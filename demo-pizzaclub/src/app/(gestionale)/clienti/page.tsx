import type { Metadata } from "next";
import { Clienti } from "@/components/Clienti";
import { eGruppo } from "@/lib/gruppi";
export const metadata: Metadata = { title: "Clienti" };
export default async function P({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const p = await searchParams;
  return <Clienti key={`${p.gruppo}${p.cliente}`} gruppo={eGruppo(p.gruppo) ? p.gruppo : "tutti"} aperto={p.cliente ?? null} />;
}
