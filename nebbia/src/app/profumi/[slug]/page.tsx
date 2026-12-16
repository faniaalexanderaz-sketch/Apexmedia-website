import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FORMATI, PROFUMI, trovaProfumo } from "@data/profumi";
import { Emerge } from "@/components/Emerge";
import { Flacone } from "@/components/Flacone";
import { Intensita } from "@/components/Pianura";
import { SchedaAcquisto } from "@/components/SchedaAcquisto";
import { Abbinamenti } from "@/components/Abbinamenti";
import { Vai } from "@/components/Vai";
import { Colophon } from "@/components/Colophon";

export function generateStaticParams() {
  return PROFUMI.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/profumi/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = trovaProfumo(slug);
  if (!p) return {};
  return {
    title: `${p.nome}, eau de parfum`,
    description: `${p.frase} Note: ${p.note.testa.join(", ")}; ${p.note.cuore.join(", ")}; ${p.note.fondo.join(", ")}. 50 ml 95 €, 100 ml 140 €, campioncino 6 €.`,
  };
}

export default async function Scheda(props: PageProps<"/profumi/[slug]">) {
  const { slug } = await props.params;
  const p = trovaProfumo(slug);
  if (!p) notFound();
  const i = PROFUMI.indexOf(p);
  const prossimo = PROFUMI[(i + 1) % PROFUMI.length];
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.nome} · Nebbia`,
    description: `${p.frase} Prodotto dimostrativo: attività non reale.`,
    brand: { "@type": "Brand", name: "Nebbia" },
    offers: FORMATI.map((f) => ({ "@type": "Offer", name: f.nome, price: (f.prezzo / 100).toFixed(2), priceCurrency: "EUR", availability: "https://schema.org/InStock" })),
  };

  return (
    <main className="libretto">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <header className="scheda__testa">
        <p className="occhiello">
          Capitolo {p.numero} · eau de parfum
        </p>
        <Emerge as="h1" className="capitolo__titolo" subito>
          {p.nome}
        </Emerge>
        <p className="capitolo__luogo">
          {p.luogo}, {p.ora}
        </p>
      </header>
      <Flacone p={p} idFlacone="flacone-scheda" priorita />
      <p className="capitolo__frase" style={{ textAlign: "center" }}>
        {p.frase}
      </p>

      <SchedaAcquisto slug={p.slug} nome={p.nome} />

      <section style={{ marginTop: "4rem" }} aria-labelledby="note-titolo">
        <h2 className="occhiello" id="note-titolo">
          Note olfattive
        </h2>
        <dl className="piramide">
          <div>
            <dt>Testa</dt>
            <dd>{p.note.testa.join(", ")}</dd>
          </div>
          <div>
            <dt>Cuore</dt>
            <dd>{p.note.cuore.join(", ")}</dd>
          </div>
          <div>
            <dt>Fondo</dt>
            <dd>{p.note.fondo.join(", ")}</dd>
          </div>
          <div>
            <dt>Intensità</dt>
            <dd>
              <Intensita valore={p.intensita} />
            </dd>
          </div>
          <div>
            <dt>Durata</dt>
            <dd>{p.durata} sulla pelle</dd>
          </div>
        </dl>
        <div className="capitolo__racconto" style={{ marginTop: "2rem" }}>
          {p.racconto.map((t) => (
            <p key={t.slice(0, 20)}>{t}</p>
          ))}
          <p>Eau de parfum, 18% di essenze, alcol di grano. Flacone di vetro spesso, tappo fatto a mano: ogni pezzo è un po&apos; diverso.</p>
        </div>
      </section>

      <section style={{ marginTop: "4rem" }} aria-labelledby="abbina-titolo">
        <h2 className="occhiello" id="abbina-titolo">
          Si abbina a
        </h2>
        <Abbinamenti slugs={p.abbinaA} />
      </section>

      <Vai href={`/profumi/${prossimo.slug}`} className="prossimo" data-cursore="prossimo">
        <small>Capitolo successivo · {prossimo.numero}</small>
        <span>{prossimo.nome}</span>
      </Vai>
      <Colophon />
    </main>
  );
}
