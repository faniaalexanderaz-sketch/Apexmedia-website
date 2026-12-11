import { TitoloOro } from "@/components/ui/TitoloOro";
import { OG_IMMAGINE } from "@/lib/site";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIE, getCategoria, getProdottiCategoria } from "@/lib/catalog";
import { toCard } from "@/lib/catalog/card";
import type { CategoriaId } from "@/lib/catalog/types";
import { Boutique } from "@/components/boutique/Boutique";
import { Breadcrumb } from "@/components/Breadcrumb";
import { TrustBar } from "@/components/layout/TrustBar";
import { Perle } from "@/components/home/Perle";
import { Link } from "@/components/motion/TransitionLink";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIE.map((c) => ({ categoria: c.id }));
}

const SEO: Record<CategoriaId, { titolo: string; guida?: { href: string; testo: string } }> = {
  caviale: { titolo: "Caviale Beluga, Oscietra, Kaluga e Siberian: prezzi al kg", guida: { href: "/guide/differenza-beluga-oscietra", testo: "Beluga o Oscietra? La differenza, spiegata" } },
  iberico: { titolo: "Jamón 100% Ibérico de Bellota, Etichetta Nera", guida: { href: "/guide/come-tagliare-il-jamon", testo: "Come tagliare il jamón, passo per passo" } },
  "eccellenze-italiane": { titolo: "Culatello di Zibello, Parmigiano 72 mesi, Aceto Tradizionale" },
  tartufo: { titolo: "Tartufo nero pregiato e tartufo bianco d'Alba freschi" },
  "dal-mare": { titolo: "Salmone selvaggio, granchio reale, Wagyu A5, miele di Manuka" },
  cofanetti: { titolo: "Cofanetti regalo gourmet di lusso" },
};

export async function generateMetadata({ params }: PageProps<"/boutique/[categoria]">): Promise<Metadata> {
  const { categoria } = await params;
  const c = getCategoria(categoria);
  if (!c) return {};
  return {
    title: SEO[c.id].titolo,
    description: c.descrizione,
    alternates: { canonical: `/boutique/${c.id}` },
    openGraph: { title: `${c.nome} · Aurum Noir`, description: c.descrizione, images: OG_IMMAGINE },
  };
}

export default async function Pagina({ params }: PageProps<"/boutique/[categoria]">) {
  const { categoria } = await params;
  const c = getCategoria(categoria);
  if (!c) notFound();
  const prodotti = (await getProdottiCategoria(c.id)).map((p) => toCard(p));
  const guida = SEO[c.id].guida;
  return (
    <>
      <section data-atmo={c.atmosfera} className="relative overflow-hidden pb-16 sotto-testata">
        {c.effetto === "perle" ? <Perle className="opacity-70" /> : null}
        <div className="wrap relative">
          <Breadcrumb voci={[{ nome: "Home", href: "/" }, { nome: "Boutique", href: "/boutique" }, { nome: c.nome, href: `/boutique/${c.id}` }]} />
          <div className="mt-10 grid items-end gap-8 lg:grid-cols-2">
            <div>
              <p className="etichetta text-aurum">{c.claim}</p>
              <h1 className="titolo mt-4 text-[clamp(3.2rem,8vw,7.5rem)]"><TitoloOro testo={c.nome} /></h1>
            </div>
            <div className="max-w-lg lg:justify-self-end">
              <p className="text-[17px] text-avorio/85">{c.descrizione}</p>
              {guida ? (
                <Link href={guida.href} className="link-oro mt-4 inline-block text-[14px]">
                  {guida.testo} →
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>
      <div className="wrap">
        <div className="mb-12 border-y border-filetto py-6">
          <TrustBar compatta />
        </div>
        <Boutique prodotti={prodotti} categoriaFissa={c.id} />
      </div>
    </>
  );
}
