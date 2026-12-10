import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import { BottoneWhatsApp } from "@/components/WhatsApp";
import { pacchetto } from "@/lib/offerta";

export const metadata: Metadata = {
  title: "Prenotazione ricevuta",
  robots: { index: false, follow: false },
};

export default async function Grazie({ searchParams }: PageProps<"/grazie">) {
  const q = await searchParams;
  const nome = (typeof q.n === "string" ? q.n : "").slice(0, 40).replace(/[^\p{L}\s'-]/gu, "");
  const p = pacchetto(typeof q.p === "string" ? q.p : "");
  const messaggio = `Ciao Alex, sono ${nome || "io"}. Ho appena prenotato ${p ? `il pacchetto ${p.nome}` : "il mio sito"} su Nolo Studio. Quando facciamo la chiamata di 15 minuti?`;

  return (
    <main id="contenuto" className="relative flex min-h-dvh flex-col overflow-hidden">
      <div className="bagliore left-1/2 top-[10%] h-[460px] w-[640px] max-w-[150vw] -translate-x-1/2 opacity-70" />
      <header className="wrap relative flex h-[var(--barra)] items-center">
        <Link href="/" aria-label="Nolo Studio, torna alla home">
          <Logo className="w-[110px]" id="argento-grazie" />
        </Link>
      </header>
      <div className="wrap relative flex flex-1 flex-col justify-center py-16">
        <p className="etichetta sinistra">Prenotazione ricevuta</p>
        <h1 className="titolo mt-5 text-[clamp(52px,14vw,140px)]">
          Grazie{nome ? `, ${nome}` : ""}.
          <span className="rosso mt-2 block">Ci sentiamo</span>
          <span className="corsivo block">presto.</span>
        </h1>
        <p className="mt-8 max-w-[44ch] text-[19px] leading-relaxed text-cenere">
          Ti scrivo su WhatsApp per fissare la chiamata di 15 minuti. Se vuoi fare prima, scrivimi tu adesso: il messaggio è
          già pronto.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <BottoneWhatsApp origine="grazie" messaggio={messaggio} principale />
          <Link href="/" className="btn btn-scuro">
            Torna al sito
          </Link>
        </div>
      </div>
    </main>
  );
}
