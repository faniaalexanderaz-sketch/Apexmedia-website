import Link from "next/link";
import { MOSTRA_BOZZE } from "@/config/site";
import type { Contenuti } from "@/lib/contenuti";
import { Freccia } from "@/components/ui/Icone";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductCard } from "./ProductCard";
import { prodottiDa, prodottiInEvidenza } from "./daContenuti";

/** Home (solo piano Plus): tre modelli in evidenza e il link al catalogo */
export function AlcuniModelli({ c }: { c: Contenuti }) {
  const modelli = prodottiInEvidenza(prodottiDa(c, false));
  if (!modelli.length) return null;
  const testi = { scheda: c.t("prodotti.catalogo.scheda"), pulsante: c.t("prodotti.catalogo.pulsante"), suRichiesta: c.t("prodotti.catalogo.su-richiesta") };
  return (
    <section id="modelli" className="sezione border-t border-[var(--linea)]" aria-labelledby="titolo-modelli">
      <div className="contenitore">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <SectionHeading id="titolo-modelli" sopra={c.t("home.modelli.sopra")} titolo={c.t("home.modelli.titolo")} />
          <Link href="/prodotti" className="link tocco inline-flex items-center gap-3 text-[17px] font-medium">
            {c.t("home.modelli.link")}
            <Freccia className="h-4 w-4" />
          </Link>
        </div>
        <div className="prodotti-griglia mt-10 md:mt-14">
          {modelli.map((p) => (
            <ProductCard key={p.slug} prodotto={p} bozze={MOSTRA_BOZZE} testi={testi} />
          ))}
        </div>
      </div>
    </section>
  );
}
