import type { Metadata } from "next";
import { Logo, type VarianteLogo } from "@/components/brand/Logo";

/* Pagina interna per scegliere il logo: fuori dalla sitemap e non indicizzata */
export const metadata: Metadata = {
  title: "Logo (pagina interna)",
  robots: { index: false, follow: false },
};

const PROPOSTE: { v: VarianteLogo; nome: string; nota: string }[] = [
  {
    v: "v1",
    nome: "Variante 1 · Riga",
    nota: "Simbolo, BAGNARINO e s.r.l. sulla stessa linea di base. È quella in uso sul sito: la più compatta in testata e la più leggibile in piccolo.",
  },
  {
    v: "v2",
    nome: "Variante 2 · Filetto",
    nota: "Solo logotipo. Il filetto ocra (la fascia centrale della B) diventa la riga sotto il nome, con ALESSANDRIA e s.r.l. agli estremi. La più istituzionale: carta intestata, fatture.",
  },
  {
    v: "v3",
    nome: "Variante 3 · Insegna",
    nota: "Simbolo alto due righe, nome sopra e ragione sociale con la città sotto. Pensata per insegna, vetrofania e adesivi.",
  },
];

const FILE = [
  ["bagnarino-srl-orizzontale.svg", "Orizzontale, su fondo chiaro"],
  ["bagnarino-srl-orizzontale-negativo.svg", "Orizzontale, su fondo scuro"],
  ["bagnarino-srl-bianco.svg", "Monocromatica bianca"],
  ["bagnarino-srl-monogramma.svg", "Monogramma (favicon, icona Apple)"],
  ["bagnarino-srl-monogramma-bianco.svg", "Monogramma bianco"],
  ["bagnarino-srl-icona.svg", "Icona quadrata"],
  ["bagnarino-srl-orizzontale.png", "Orizzontale in PNG (2400 px)"],
];

export default function PaginaLogo() {
  return (
    <div className="contenitore pt-10 pb-24 md:pt-16">
      <p className="sopratitolo">Pagina interna · non indicizzata</p>
      <h1 className="titolo-pagina mt-6 !text-[clamp(2.2rem,1.4rem+3.6vw,4rem)]">Logo Bagnarino s.r.l.</h1>
      <p className="misura mt-6 text-[color:var(--testo-2)]">
        Tre proposte derivate dall’identità Bagnarino: stesso blu inchiostro, stessa riga ocra, stessa «B» a tre fasce ma con gli spigoli
        vivi. Il nome è in Archivo largo, «s.r.l.» in IBM Plex Mono. Ognuna è mostrata su fondo chiaro, su fondo scuro e a 32 px di altezza.
      </p>

      <div className="mt-14 space-y-16">
        {PROPOSTE.map((p) => (
          <section key={p.v} aria-label={p.nome}>
            <h2 className="titolo-voce">{p.nome}</h2>
            <p className="misura mt-2 text-[16px] text-[color:var(--testo-2)]">{p.nota}</p>
            <div className="mt-6 grid gap-[var(--colonna-gap)] md:grid-cols-2">
              <div className="grid min-h-[220px] place-items-center bg-avorio p-8 md:p-12">
                <Logo variante={p.v} className="h-auto w-full max-w-[460px]" />
              </div>
              <div className="grid min-h-[220px] place-items-center bg-notte p-8 md:p-12">
                <Logo variante={p.v} tono="scuro" className="h-auto w-full max-w-[460px]" />
              </div>
            </div>
            <div className="mt-[var(--colonna-gap)] flex flex-wrap items-center gap-x-12 gap-y-6 border border-[var(--linea)] px-6 py-5">
              <span className="mono text-[12.5px] uppercase tracking-[0.1em] text-[color:var(--testo-2)]">32 px</span>
              <Logo variante={p.v} className="h-8 w-auto max-w-full" decorativo />
              <span className="max-w-full bg-notte p-3">
                <Logo variante={p.v} tono="bianco" className="h-8 w-auto max-w-full" decorativo />
              </span>
            </div>
          </section>
        ))}

        <section aria-label="Monogramma">
          <h2 className="titolo-voce">Monogramma</h2>
          <p className="misura mt-2 text-[16px] text-[color:var(--testo-2)]">
            La «B» da sola, per favicon, icona Apple, timbro e adesivo da 3 cm.
          </p>
          <div className="mt-6 flex flex-wrap items-end gap-8">
            <span className="grid h-40 w-40 place-items-center bg-avorio">
              <Logo variante="mono" className="h-24 w-auto" titolo="Monogramma Bagnarino" />
            </span>
            <span className="grid h-40 w-40 place-items-center bg-notte">
              <Logo variante="mono" tono="scuro" className="h-24 w-auto" decorativo />
            </span>
            <span className="grid h-40 w-40 place-items-center bg-ocra">
              <Logo variante="mono" tono="bianco" className="h-24 w-auto" decorativo />
            </span>
            <Logo variante="mono" className="h-8 w-auto" decorativo />
            <Logo variante="mono" className="h-4 w-auto" decorativo />
          </div>
        </section>

        <section aria-label="File">
          <h2 className="titolo-voce">File pronti</h2>
          <ul className="mt-4 max-w-[40em] border-t border-[var(--linea)]">
            {FILE.map(([f, d]) => (
              <li key={f} className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-[var(--linea)] py-3">
                <a href={`/brand/bagnarino-srl/${f}`} className="link tocco mono text-[14.5px] break-all" download>
                  {f}
                </a>
                <span className="text-[15px] text-[color:var(--testo-2)]">{d}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
