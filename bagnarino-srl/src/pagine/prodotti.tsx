import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MOSTRA_BOZZE } from "@/config/site";
import { contenuti } from "@/lib/contenuti";
import { JsonLd } from "@/components/JsonLd";
import { MarchioOlivetti } from "@/components/brand/MarchioOlivetti";
import { Button } from "@/components/ui/Button";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { Catalogo } from "@/features/prodotti/Catalogo";
import { LINK_CONSULENZA } from "@/features/prodotti/data";
import { categorieVisibili, prodottiDa } from "@/features/prodotti/daContenuti";
import { elencoProdotti } from "@/features/prodotti/datiStrutturati";
import { Promemoria } from "@/features/promemoria/Promemoria";

/* Pagina del piano Plus: con il piano Base (deciso nell'app, o PIANO in site.ts) risponde "pagina non trovata" */

export async function metadatiProdotti(anteprima?: string): Promise<Metadata> {
  const c = await contenuti(anteprima);
  if (!c.isPlus) return { robots: { index: false, follow: false } };
  return {
    title: { absolute: c.t("prodotti.google.titolo") },
    description: c.t("prodotti.google.descrizione"),
    alternates: { canonical: "/prodotti" },
  };
}

export async function PaginaProdotti({ anteprima }: { anteprima?: string }) {
  const c = await contenuti(anteprima);
  if (!c.isPlus) notFound();
  const prodotti = prodottiDa(c, MOSTRA_BOZZE);
  const categorie = categorieVisibili(c, prodotti).map(({ id, filtro }) => ({ id, filtro }));
  const testiCard = {
    tutti: c.t("prodotti.catalogo.tutti"),
    scheda: c.t("prodotti.catalogo.scheda"),
    pulsante: c.t("prodotti.catalogo.pulsante"),
    suRichiesta: c.t("prodotti.catalogo.su-richiesta"),
  };

  return (
    <>
      {/* 1 — Apertura */}
      <section id="apertura" className="pt-8 pb-12 md:pt-12 md:pb-16" aria-labelledby="titolo-pagina">
        <div className="contenitore">
          <p className="sopratitolo entra-subito">{c.t("prodotti.apertura.sopra")}</p>
          <h1 id="titolo-pagina" className="titolo-pagina entra-subito mt-6 max-w-[15em] !text-[clamp(2.3rem,1.35rem+4.1vw,5.25rem)] md:mt-8">
            {c.t("prodotti.apertura.titolo")}
          </h1>
          <div className="griglia entra-subito ritardo mt-8 items-end gap-y-8 md:mt-10">
            <p className="testo-grande col-span-12 lg:col-span-7">{c.t("prodotti.apertura.testo")}</p>
            <div className="col-span-12 flex flex-col gap-x-7 gap-y-4 sm:flex-row sm:items-center lg:col-span-5 lg:justify-end">
              <Button href={LINK_CONSULENZA} freccia className="max-sm:w-full">
                {c.t("prodotti.apertura.pulsante")}
              </Button>
              <PhoneLink origine="prodotti" icona className="link !inline-flex px-1 py-2 text-[17px] font-medium" />
            </div>
          </div>
        </div>
      </section>

      {/* 2 e 3 — Filtri e griglia */}
      <section id="catalogo" aria-label="Catalogo" className="pb-20 md:pb-28">
        <Catalogo prodotti={prodotti} categorie={categorie} bozze={MOSTRA_BOZZE} testi={testiCard} />
      </section>

      {/* 4 — Non sai quale scegliere? */}
      <section id="consulenza" className="border-t border-[var(--linea)] bg-sabbia" aria-labelledby="titolo-consulenza">
        <div className="contenitore griglia items-center gap-y-8 py-16 md:py-24">
          <div className="col-span-12 lg:col-span-8">
            <p className="sopratitolo mb-5">{c.t("prodotti.consulenza.sopra")}</p>
            <h2 id="titolo-consulenza" className="titolo-sezione" data-rivela="">
              {c.t("prodotti.consulenza.titolo")}
            </h2>
            <p className="testo-grande misura mt-6">{c.t("prodotti.consulenza.testo")}</p>
            <p className="mt-7 flex flex-wrap items-center gap-4 text-[15px] text-[color:var(--testo-2)]">
              <MarchioOlivetti altezza={22} />
              <span>{c.t("tutte.olivetti.dicitura")}</span>
            </p>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:justify-self-end">
            <Button href={LINK_CONSULENZA} freccia className="max-sm:w-full">
              {c.t("prodotti.consulenza.pulsante")}
            </Button>
          </div>
        </div>
      </section>

      {/* 5 — Promemoria della verificazione periodica */}
      <Promemoria pagina="/prodotti" c={c} />

      <JsonLd dati={elencoProdotti(c, prodotti.filter((p) => !p.segnaposto))} />
    </>
  );
}
