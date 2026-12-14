import type { Metadata } from "next";
import Link from "next/link";
import { Griglia } from "@/components/negozio/Card";
import { Piede } from "@/components/sezioni/Piede";
import { Testata } from "@/components/Testata";
import { CATEGORIE, OFFERTE, PRODOTTI, type Categoria, type Prodotto } from "@/lib/negozio";

export const metadata: Metadata = {
  title: "Negozio · Farmacia San Rocco",
  description: "Integratori, prodotti per raffreddore e gola, viso, capelli, bambini e sanitari. Ritiro in farmacia in 2 ore o consegna a casa.",
};

const ORDINI = [
  { id: "consigliati", nome: "Consigliati" },
  { id: "prezzo", nome: "Prezzo più basso" },
  { id: "sconto", nome: "Sconto più alto" },
] as const;
type Ordine = (typeof ORDINI)[number]["id"];

const normale = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

function filtra(cat: string | undefined, q: string): Prodotto[] {
  let elenco = cat === "offerte" ? OFFERTE : cat ? PRODOTTI.filter((p) => p.cat === cat) : PRODOTTI;
  if (q) {
    const parole = normale(q).split(/\s+/).filter(Boolean);
    elenco = elenco.filter((p) => {
      const testo = normale(`${p.nome} ${p.formato} ${p.descrizione} ${p.etichetta.join(" ")} ${p.cat}`);
      return parole.every((w) => testo.includes(w));
    });
  }
  return elenco;
}

function ordina(elenco: Prodotto[], o: Ordine) {
  const copia = [...elenco];
  if (o === "prezzo") return copia.sort((a, b) => a.prezzo - b.prezzo);
  if (o === "sconto") return copia.sort((a, b) => (b.pieno ? 1 - b.prezzo / b.pieno : 0) - (a.pieno ? 1 - a.prezzo / a.pieno : 0));
  return copia.sort((a, b) => a.ordine - b.ordine);
}

const indirizzo = (cat: string | undefined, q: string, o: Ordine) => {
  const p = new URLSearchParams();
  if (cat) p.set("cat", cat);
  if (q) p.set("q", q);
  if (o !== "consigliati") p.set("ordina", o);
  const s = p.toString();
  return `/negozio${s ? `?${s}` : ""}`;
};

export default async function Negozio({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const testo = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const q = testo(sp.q).trim().slice(0, 60);
  const catGrezza = testo(sp.cat);
  const reparto: Categoria | undefined = CATEGORIE.find((c) => c.id === catGrezza);
  const cat = reparto ? reparto.id : catGrezza === "offerte" ? "offerte" : undefined;
  const o: Ordine = ORDINI.some((x) => x.id === testo(sp.ordina)) ? (testo(sp.ordina) as Ordine) : "consigliati";
  const elenco = ordina(filtra(cat, q), o);

  const titolo = q ? `Risultati per “${q}”` : cat === "offerte" ? "Offerte della settimana" : reparto ? reparto.nome : "Tutto il negozio";

  return (
    <>
      <Testata cerca={q} />
      <main id="contenuto" className="negozio">
        <nav aria-label="Sei qui" className="briciole">
          <Link href="/">Home</Link>
          <span aria-hidden>/</span>
          {cat || q ? <Link href="/negozio">Negozio</Link> : <span aria-current="page">Negozio</span>}
          {(cat || q) && (
            <>
              <span aria-hidden>/</span>
              <span aria-current="page">{titolo}</span>
            </>
          )}
        </nav>
        <div
          className="negozio-testa"
          style={reparto ? ({ "--fondo": reparto.fondo } as React.CSSProperties) : cat === "offerte" ? ({ "--fondo": "#F4D58D" } as React.CSSProperties) : undefined}
        >
          <h1 className="titolo-scaffale">{titolo}</h1>
          <p>
            {elenco.length === 1 ? "1 prodotto" : `${elenco.length} prodotti`}
            {reparto && !q ? ` · ${reparto.breve}` : ""}
          </p>
        </div>

        <div className="filtri">
          <ul className="filtri-reparti" aria-label="Reparti">
            <li>
              <Link href={indirizzo(undefined, q, o)} aria-current={!cat ? "page" : undefined}>
                Tutto
              </Link>
            </li>
            <li>
              <Link href={indirizzo("offerte", q, o)} aria-current={cat === "offerte" ? "page" : undefined}>
                Offerte
              </Link>
            </li>
            {CATEGORIE.map((c) => (
              <li key={c.id}>
                <Link href={indirizzo(c.id, q, o)} aria-current={cat === c.id ? "page" : undefined}>
                  {c.nome}
                </Link>
              </li>
            ))}
          </ul>
          <div className="filtri-ordine">
            <span id="ordina">Ordina:</span>
            <ul aria-labelledby="ordina">
              {ORDINI.map((x) => (
                <li key={x.id}>
                  <Link href={indirizzo(cat, q, x.id)} aria-current={o === x.id ? "true" : undefined}>
                    {x.nome}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {elenco.length ? (
          <Griglia prodotti={elenco} h="h2" />
        ) : (
          <div className="nessuno">
            <p className="titolo-scaffale">Non lo troviamo online.</p>
            <p>
              Prova con un’altra parola, oppure chiamaci: in farmacia abbiamo molto più di quello che vedi qui, e se manca
              lo ordiniamo per domattina.
            </p>
            <Link href="/negozio" className="btn btn-inchiostro">
              Vedi tutto il negozio
            </Link>
          </div>
        )}
      </main>
      <Piede />
    </>
  );
}
