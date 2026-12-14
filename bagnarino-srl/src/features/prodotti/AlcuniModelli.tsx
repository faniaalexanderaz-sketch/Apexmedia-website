import Link from "next/link";
import { MOSTRA_BOZZE } from "@/config/site";
import { Freccia } from "@/components/ui/Icone";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductCard } from "./ProductCard";
import { prodottiInEvidenza } from "./data";

/** Home (solo piano Plus): tre modelli in evidenza e il link al catalogo */
export function AlcuniModelli() {
  const modelli = prodottiInEvidenza();
  if (!modelli.length) return null;
  return (
    <section className="sezione border-t border-[var(--linea)]" aria-labelledby="titolo-modelli">
      <div className="contenitore">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <SectionHeading id="titolo-modelli" sopra="Prodotti Olivetti" titolo="Alcuni modelli" />
          <Link href="/prodotti" className="link tocco inline-flex items-center gap-3 text-[17px] font-medium">
            Vedi tutti i prodotti
            <Freccia className="h-4 w-4" />
          </Link>
        </div>
        <div className="prodotti-griglia mt-10 md:mt-14">
          {modelli.map((p) => (
            <ProductCard key={p.slug} prodotto={p} bozze={MOSTRA_BOZZE} />
          ))}
        </div>
      </div>
    </section>
  );
}
