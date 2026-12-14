import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MOSTRA_BOZZE, SITO, isPlus } from "@/config/site";
import { JsonLd } from "@/components/JsonLd";
import { MarchioOlivetti } from "@/components/brand/MarchioOlivetti";
import { Button } from "@/components/ui/Button";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { Catalogo } from "@/features/prodotti/Catalogo";
import { LINK_CONSULENZA, categorieVisibili, prodottiVisibili } from "@/features/prodotti/data";
import { elencoProdotti } from "@/features/prodotti/datiStrutturati";
import { Promemoria } from "@/features/promemoria/Promemoria";

/* Pagina del piano Plus: con PIANO = "base" in site.ts risponde "pagina non trovata" */

export const metadata: Metadata = isPlus
  ? {
      title: { absolute: "Multifunzione, stampanti e registratori di cassa Olivetti ad Alessandria | Bagnarino S.r.l." },
      description:
        "Multifunzione in bianco e nero e a colori, stampanti e registratori di cassa Olivetti ad Alessandria. Ti aiutiamo a scegliere il modello, lo installiamo e ti seguiamo con l’assistenza.",
      alternates: { canonical: "/prodotti" },
    }
  : { robots: { index: false, follow: false } };

export default function Prodotti() {
  if (!isPlus) notFound();
  const prodotti = prodottiVisibili(MOSTRA_BOZZE);
  const categorie = categorieVisibili(MOSTRA_BOZZE).map(({ id, filtro }) => ({ id, filtro }));

  return (
    <>
      {/* 1 — Apertura */}
      <section className="pt-8 pb-12 md:pt-12 md:pb-16" aria-labelledby="titolo-pagina">
        <div className="contenitore">
          <p className="sopratitolo entra-subito">Prodotti Olivetti · {SITO.citta}</p>
          <h1 id="titolo-pagina" className="titolo-pagina entra-subito mt-6 max-w-[15em] !text-[clamp(2.3rem,1.35rem+4.1vw,5.25rem)] md:mt-8">
            Le macchine giuste per il tuo ufficio e il tuo negozio.
          </h1>
          <div className="griglia entra-subito ritardo mt-8 items-end gap-y-8 md:mt-10">
            <p className="testo-grande col-span-12 lg:col-span-7">
              Multifunzione, stampanti e registratori di cassa Olivetti. Ti aiutiamo a scegliere il modello adatto, lo installiamo e ce ne
              occupiamo noi anche dopo.
            </p>
            <div className="col-span-12 flex flex-col gap-x-7 gap-y-4 sm:flex-row sm:items-center lg:col-span-5 lg:justify-end">
              <Button href={LINK_CONSULENZA} freccia className="max-sm:w-full">
                Chiedi una consulenza
              </Button>
              <PhoneLink origine="prodotti" icona className="link !inline-flex px-1 py-2 text-[17px] font-medium" />
            </div>
          </div>
        </div>
      </section>

      {/* 2 e 3 — Filtri e griglia */}
      <section aria-label="Catalogo" className="pb-20 md:pb-28">
        <Catalogo prodotti={prodotti} categorie={categorie} bozze={MOSTRA_BOZZE} />
      </section>

      {/* 4 — Non sai quale scegliere? */}
      <section className="border-t border-[var(--linea)] bg-sabbia" aria-labelledby="titolo-consulenza">
        <div className="contenitore griglia items-center gap-y-8 py-16 md:py-24">
          <div className="col-span-12 lg:col-span-8">
            <p className="sopratitolo mb-5">Consulenza</p>
            <h2 id="titolo-consulenza" className="titolo-sezione" data-rivela="">
              Non sai quale scegliere?
            </h2>
            <p className="testo-grande misura mt-6">
              Dicci cosa stampi, quanto stampi e in che formato: ti consigliamo noi il modello giusto, senza farti pagare quello che non ti
              serve.
            </p>
            <p className="mt-7 flex flex-wrap items-center gap-4 text-[15px] text-[color:var(--testo-2)]">
              <MarchioOlivetti altezza={22} />
              <span>{SITO.rapportoOlivetti}</span>
            </p>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:justify-self-end">
            <Button href={LINK_CONSULENZA} freccia className="max-sm:w-full">
              Chiedi una consulenza
            </Button>
          </div>
        </div>
      </section>

      {/* 5 — Promemoria della verificazione periodica */}
      <Promemoria pagina="/prodotti" />

      <JsonLd dati={elencoProdotti(prodotti.filter((p) => !p.segnaposto))} />
    </>
  );
}
