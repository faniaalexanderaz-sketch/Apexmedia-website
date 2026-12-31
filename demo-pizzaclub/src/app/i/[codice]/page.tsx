import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Iscrizione } from "@/components/Iscrizione";
import { CodiceSpento, PiePubblico } from "@/components/Pubblica";
import { nomeLocale } from "@/data/locali";
import { cercaCodice } from "@/lib/repo/pubblico";
export const metadata: Metadata = { title: "Iscriviti" };
export const dynamic = "force-dynamic";
export default async function P({ params }: { params: Promise<{ codice: string }> }) {
  const c = await cercaCodice((await params).codice);
  if (!c) return <CodiceSpento />;
  if (c.tipo === "prenotazione") redirect(`/p/${c.codice}`);
  return <div className="pubblica"><Iscrizione codice={c.codice} locale={nomeLocale(c.locale_id)} attesa={c.tipo === "attesa"} /><PiePubblico /></div>;
}
