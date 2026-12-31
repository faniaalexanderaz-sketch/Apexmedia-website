import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Prenota } from "@/components/Prenota";
import { CodiceSpento, PiePubblico } from "@/components/Pubblica";
import { IN_APERTURA } from "@/data/locali";
import { cercaCodice, codiceAttivo } from "@/lib/repo/pubblico";
import { adesso } from "@/lib/tempo";
export const metadata: Metadata = { title: "Prenota un tavolo" };
export const dynamic = "force-dynamic";
export default async function P({ params }: { params: Promise<{ codice: string }> }) {
  const c = await cercaCodice((await params).codice);
  if (!c) return <CodiceSpento />;
  if (c.tipo !== "prenotazione") redirect(`/i/${c.codice}`);
  const attesa = IN_APERTURA[0] ? await codiceAttivo("attesa", IN_APERTURA[0].id, "lista") : null;
  return <div className="pubblica"><Prenota codice={c.codice} locale={c.locale_id || null} attesa={attesa} ora={adesso().toISOString()} /><PiePubblico /></div>;
}
