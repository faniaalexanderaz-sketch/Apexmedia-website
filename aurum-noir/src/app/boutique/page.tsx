import type { Metadata } from "next";
import { getCatalogo } from "@/lib/catalog";
import { toCard } from "@/lib/catalog/card";
import { Boutique } from "@/components/boutique/Boutique";
import { Breadcrumb } from "@/components/Breadcrumb";
import { TrustBar } from "@/components/layout/TrustBar";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Boutique: caviale, ibérico de bellota, tartufo ed eccellenze italiane",
  description:
    "Tutto il catalogo Aurum Noir con prezzo al pezzo e al kg: caviale d'allevamento con codice CITES, jamón 100% ibérico de bellota, Culatello, Parmigiano 72 mesi, tartufo, Wagyu A5. Consegna refrigerata 24/48 h.",
  alternates: { canonical: "/boutique" },
};

export default async function Pagina() {
  const prodotti = (await getCatalogo()).map((p) => toCard(p));
  return (
    <div className="sotto-testata">
      <div className="wrap">
        <Breadcrumb voci={[{ nome: "Home", href: "/" }, { nome: "Boutique", href: "/boutique" }]} />
        <header className="mt-8 mb-12 grid items-end gap-8 lg:grid-cols-2">
          <h1 className="titolo text-[clamp(3rem,7vw,6.5rem)]">
            La <em>Boutique</em>
          </h1>
          <p className="max-w-lg text-[17px] text-avorio/80 lg:justify-self-end">
            Prezzo al pezzo e al chilo, disponibilità reale, conservazione indicata su ogni prodotto. Filtra per occasione, origine o formato.
          </p>
        </header>
        <div className="mb-12 border-y border-filetto py-6">
          <TrustBar compatta />
        </div>
        <Boutique prodotti={prodotti} />
      </div>
    </div>
  );
}
