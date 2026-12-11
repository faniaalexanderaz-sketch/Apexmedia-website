import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import { BottoneWhatsApp } from "@/components/WhatsApp";
import Coriandoli from "@/components/effetti/Coriandoli";
import { GRAZIE, pacchetto } from "@/lib/offerta";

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
      <Coriandoli />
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
          Se vuoi fare prima, scrivimi tu adesso: il messaggio è già pronto.
        </p>
        <div className="mt-8">
          <BottoneWhatsApp origine="grazie" messaggio={messaggio} testo={GRAZIE.whatsapp} principale className="w-full !min-h-[68px] !text-[19px] sm:w-auto sm:!px-10" />
        </div>

        <ol className="mt-14 grid gap-4 md:grid-cols-3">
          {GRAZIE.prossimi.map((p, i) => (
            <li key={p.t} className="riquadro p-6">
              <span className="titolo largo rosso text-[56px] leading-none">{i + 1}</span>
              <span className="mt-3 block text-[19px] font-bold">{p.t}</span>
              <span className="mt-1 block text-cenere">{p.d}</span>
            </li>
          ))}
        </ol>
        <Link href="/" className="btn btn-scuro mt-10 self-start">
          Torna al sito
        </Link>
      </div>
    </main>
  );
}
