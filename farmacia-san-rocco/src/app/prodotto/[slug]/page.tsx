import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Aggiungi } from "@/components/negozio/Aggiungi";
import { Etichette, Griglia, Prezzo } from "@/components/negozio/Card";
import { Confezione } from "@/components/negozio/Confezione";
import { Piede } from "@/components/sezioni/Piede";
import { Testata } from "@/components/Testata";
import { FARMACIA } from "@/lib/dati";
import { categoria, coloreDi, euro, perCategoria, PRODOTTI, prodotto, RITIRO, SPEDIZIONE } from "@/lib/negozio";

export function generateStaticParams() {
  return PRODOTTI.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = prodotto((await params).slug);
  if (!p) return {};
  return {
    title: `${p.nome}, ${p.formato} · Farmacia San Rocco`,
    description: `${p.descrizione} ${euro(p.prezzo)}. Ritiro in farmacia in 2 ore o consegna a casa.`,
  };
}

export default async function SchedaProdotto({ params }: { params: Promise<{ slug: string }> }) {
  const p = prodotto((await params).slug);
  if (!p) notFound();
  const c = categoria(p.cat);
  const simili = perCategoria(p.cat)
    .filter((x) => x.slug !== p.slug)
    .slice(0, 4);

  return (
    <>
      <Testata />
      <main id="contenuto" className="scheda">
        <nav aria-label="Sei qui" className="briciole">
          <Link href="/">Home</Link>
          <span aria-hidden>/</span>
          <Link href={`/negozio?cat=${c.id}`}>{c.nome}</Link>
          <span aria-hidden>/</span>
          <span aria-current="page">{p.nome}</span>
        </nav>

        <div className="scheda-corpo">
          <div className="scheda-foto" style={{ background: c.fondo }}>
            <Confezione forma={p.forma} colore={coloreDi(p)} etichetta={p.etichetta} />
            <Etichette p={p} />
          </div>

          <div className="scheda-testo">
            <p className="card-cat">{c.nome} · Linea San Rocco</p>
            <h1 className="scheda-titolo">{p.nome}</h1>
            <p className="scheda-formato">{p.formato}</p>
            <Prezzo p={p} grande />
            {p.pieno && <p className="scheda-risparmio">Risparmi {euro(p.pieno - p.prezzo)}</p>}
            <div className="scheda-compra">
              <Aggiungi slug={p.slug} nome={p.nome} grande />
            </div>
            <ul className="scheda-consegna">
              <li>
                <strong>Ritiro in farmacia, gratis.</strong> {RITIRO.testo}, in {FARMACIA.via}.
              </li>
              <li>
                <strong>Consegna a casa in {SPEDIZIONE.giorni}.</strong> Gratis da {euro(SPEDIZIONE.gratisDa)}, altrimenti{" "}
                {euro(SPEDIZIONE.costo)}.
              </li>
              <li>
                <strong>Paghi quando lo ricevi,</strong> con carta o in contanti.
              </li>
            </ul>

            <div className="scheda-info">
              <h2>Cos’è</h2>
              <p>{p.descrizione}</p>
              <h2>Come si usa</h2>
              <p>{p.uso}</p>
              <p className="scheda-avviso">
                Leggi le avvertenze sulla confezione. Se prendi altri farmaci, sei in gravidanza o hai dubbi, chiedi prima
                al farmacista: {FARMACIA.telefono}.
              </p>
            </div>
          </div>
        </div>

        {simili.length > 0 && (
          <section className="scaffale" aria-labelledby="titolo-simili">
            <div className="scaffale-testa">
              <h2 id="titolo-simili" className="titolo-scaffale">
                Dallo stesso reparto
              </h2>
              <Link href={`/negozio?cat=${c.id}`} className="link-freccia">
                Tutto {c.nome.toLowerCase()}
              </Link>
            </div>
            <Griglia prodotti={simili} />
          </section>
        )}
      </main>
      <Piede />
    </>
  );
}
