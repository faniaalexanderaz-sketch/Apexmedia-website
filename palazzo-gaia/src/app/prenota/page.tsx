import type { Metadata } from "next";
import { Testata } from "@/components/Testata";
import { Congedo } from "@/components/Congedo";
import { Ricevimento } from "@/components/ricevimento/Ricevimento";

export const metadata: Metadata = {
  title: "Prenota una camera",
  description:
    "Prenotazione diretta a Palazzo Gaia, Alessandria: prezzi notte per notte, tariffa Flessibile con cancellazione gratuita fino a 48 ore prima o Non rimborsabile al 12% in meno.",
  alternates: { canonical: "/prenota" },
};

export default function Prenota() {
  return (
    <>
      <Testata fondo posizione={0} attivo={0} etichetta="Ricevimento, piano terra" />
      <main className="pagina">
        <header className="pagina-testa">
          <p className="occhiello">Ricevimento · Piano terra</p>
          <h1 className="pagina-titolo display">Prenota una camera</h1>
          <p className="pagina-sotto">
            Prezzo diretto, senza commissioni. Colazione sempre inclusa, cancellazione gratuita fino a 48 ore prima con la
            tariffa Flessibile.
          </p>
        </header>
        <Ricevimento />
        <Congedo />
      </main>
    </>
  );
}
