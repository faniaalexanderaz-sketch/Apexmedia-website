import type { Metadata } from "next";
import Header from "@/components/Header";
import Foglio from "@/components/Foglio";
import Prenotazione from "@/components/moduli/Prenotazione";

export const metadata: Metadata = {
  title: "Prenota il lavoro",
  description: "Scegli il giorno e l'ora in cui porti l'auto, con o senza auto sostitutiva. Ricevi il numero di pratica e il promemoria per il calendario.",
  alternates: { canonical: "/prenota" },
};

export default function PaginaPrenota() {
  return (
    <>
      <Header />
      <Foglio
        codice="MOD. OB-08"
        titolo="Prenota il lavoro"
        sotto="Scegli quando porti l'auto. Ricevi subito il numero di pratica: con quello segui la riparazione dal telefono."
      >
        <Prenotazione />
      </Foglio>
    </>
  );
}
