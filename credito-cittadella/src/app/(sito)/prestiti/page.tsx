import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Prestiti } from "@/components/prodotti/Prestiti";
import { TestataProdotto } from "@/components/prodotti/TestataProdotto";
import { Illustrativo } from "@/components/prodotti/Illustrativo";

export const metadata: Metadata = {
  title: "Prestiti: calcola la rata",
  description: "Calcola la rata di un prestito, o quanto puoi chiedere partendo dalla rata che puoi pagare. Auto, casa più efficiente, studio, spese personali. Sito dimostrativo.",
};

export default function PaginaPrestiti() {
  return (
    <>
      <TestataProdotto
        percorso={[{ href: "/prestiti", nome: "Prestiti" }]}
        tinta="sole"
        occhiello="Finanziamenti"
        titolo={
          <>
            Quanto pago al mese?
            <br />
            <em className="text-ottone-testo">O quanto posso chiedere?</em>
          </>
        }
        sotto="Scegli il motivo, poi parti dalla cifra che ti serve o dalla rata che puoi permetterti. TAN, TAEG e totale da restituire, tutto subito, senza lasciare nessun dato."
      />
      <div className="contenitore mt-10">
        <Illustrativo />
      </div>
      <Suspense>
        <Prestiti />
      </Suspense>
      <section className="contenitore griglia gap-y-8 pb-8" aria-labelledby="t-prestito-serve">
        <div className="col-span-12 md:col-span-5">
          <h2 id="t-prestito-serve" className="titolo-2">
            Cosa portare
          </h2>
          <p className="mt-4 text-muto">Se hai deciso, bastano mezz&apos;ora e questi documenti. La risposta arriva in due giorni lavorativi.</p>
        </div>
        <ul className="col-span-12 space-y-3 md:col-span-6 md:col-start-7">
          {["Documento d'identità e codice fiscale", "Le ultime due buste paga, o il cedolino della pensione", "Per le partite IVA: l'ultima dichiarazione dei redditi", "Per auto, lavori o studio: il preventivo o l'iscrizione"].map((d) => (
            <li key={d} className="flex gap-3 border-b border-pietra pb-3 text-[1.0625rem] text-notte">
              <span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rotate-45 bg-ottone" />
              {d}
            </li>
          ))}
          <li className="pt-3">
            <Link href="/mutuo" className="link">
              Ti serve per comprare casa? Calcola il mutuo
            </Link>
          </li>
        </ul>
      </section>
    </>
  );
}
