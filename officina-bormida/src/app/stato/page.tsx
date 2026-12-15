import type { Metadata } from "next";
import Header from "@/components/Header";
import Foglio from "@/components/Foglio";
import StatoRiparazione from "@/components/moduli/StatoRiparazione";

export const metadata: Metadata = {
  title: "Segui la tua auto",
  description: "Inserisci numero di pratica e targa: vedi a che punto è la riparazione e approvi le voci in più.",
  robots: { index: false, follow: false },
};

export default function PaginaStato() {
  return (
    <>
      <Header />
      <Foglio
        codice="MOD. OB-09"
        titolo="Segui la tua auto"
        sotto="A che punto è, chi ci sta lavorando e cosa devi decidere tu. Si aggiorna mentre lavoriamo."
      >
        <StatoRiparazione />
      </Foglio>
    </>
  );
}
