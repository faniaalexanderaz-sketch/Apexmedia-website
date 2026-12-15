import type { Metadata } from "next";
import { Suspense } from "react";
import { Risparmio } from "@/components/prodotti/Risparmio";
import { TestataProdotto } from "@/components/prodotti/TestataProdotto";
import { Illustrativo } from "@/components/prodotti/Illustrativo";

export const metadata: Metadata = {
  title: "Deposito Torrione: quanto rendono i tuoi risparmi",
  description: "Calcola quanto guadagni con il deposito, già al netto della ritenuta del 26% e dell'imposta di bollo. Libero o vincolato da 6 a 36 mesi. Sito dimostrativo.",
};

export default function PaginaRisparmio() {
  return (
    <>
      <TestataProdotto
        percorso={[{ href: "/risparmio", nome: "Risparmio" }]}
        tinta="cielo"
        occhiello="Deposito Torrione"
        titolo={
          <>
            Fino al <em className="text-ottone-testo">3,10%</em> lordo,
            <br />e ti diciamo il netto.
          </>
        }
        sotto="Scegli quanto e per quanto tempo. Il calcolo toglie già le tasse e il bollo: quello che vedi è quello che ti ritrovi."
      />
      <div className="contenitore mt-10">
        <Illustrativo />
      </div>
      <Suspense>
        <Risparmio />
      </Suspense>
    </>
  );
}
