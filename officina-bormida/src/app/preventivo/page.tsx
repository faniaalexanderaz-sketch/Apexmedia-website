import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "@/components/Header";
import Foglio from "@/components/Foglio";
import Configuratore from "@/components/moduli/Configuratore";

export const metadata: Metadata = {
  title: "Preventivo in 1 minuto",
  description: "Targa, lavori, prezzo indicativo da–a e tempo stimato. Scarica il preventivo in PDF o prenota il lavoro.",
  alternates: { canonical: "/preventivo" },
};

export default function PaginaPreventivo() {
  return (
    <>
      <Header cta={false} />
      <Foglio
        titolo="Preventivo in 1 minuto"
        sotto="Tre passaggi: la targa, i lavori, il foglio con il prezzo da–a. Niente registrazione, niente email."
      >
        <Suspense fallback={<p className="text-[16px]">Carico il modulo…</p>}>
          <Configuratore />
        </Suspense>
      </Foglio>
    </>
  );
}
