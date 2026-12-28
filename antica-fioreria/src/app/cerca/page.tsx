import type { Metadata } from "next";
import Link from "next/link";
import { PRODOTTI } from "@/lib/catalogo";
import { Scheda } from "@/componenti/Scheda";

export const metadata: Metadata = { title: "Cerca", robots: { index: false, follow: true } };

const piano = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " ");

export default async function Pagina({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const grezzo = (await searchParams).q;
  const q = (Array.isArray(grezzo) ? grezzo[0] : grezzo ?? "").trim().slice(0, 60);
  const parole = piano(q).split(/\s+/).filter((p) => p.length > 1);
  const trovati = parole.length === 0 ? [] : PRODOTTI
    .map((p) => {
      const nome = piano(p.nome), resto = piano(`${p.breve} ${p.lunga} ${p.categorie.join(" ")}`);
      const punti = parole.reduce((s, w) => s + (nome.includes(w) ? 3 : resto.includes(w) ? 1 : -100), 0);
      return { p, punti };
    })
    .filter((x) => x.punti > 0).sort((a, b) => b.punti - a.punti).map((x) => x.p);

  return (
    <div className="contenitore catalogo">
      <header className="catalogo__testa">
        <h1 className="titolo-2">Cerca una composizione</h1>
        <form className="cerca" action="/cerca" method="get" role="search">
          <label className="solo-lettori" htmlFor="cerca-q">Cosa cerchi</label>
          <input id="cerca-q" name="q" type="search" defaultValue={q} placeholder="Per esempio: rose, girasoli, lavanda" autoComplete="off" />
          <button className="pulsante pulsante--linea" type="submit">Cerca</button>
        </form>
      </header>
      {q !== "" && (
        <p className="dato catalogo__conta" role="status">
          {trovati.length === 0 ? `Nessuna composizione per «${q}»` : trovati.length === 1 ? `1 composizione per «${q}»` : `${trovati.length} composizioni per «${q}»`}
        </p>
      )}
      {trovati.length > 0 && <div className="scaffale">{trovati.map((p, i) => <Scheda key={p.id} p={p} urgente={i < 4} livello={2} />)}</div>}
      {q !== "" && trovati.length === 0 && (
        <div className="vuoto">
          <p className="testo">Prova con il nome di un fiore o di un colore. Oppure dicci cosa cerchi: la prepariamo su misura.</p>
          <div className="esito__azioni">
            <Link className="pulsante pulsante--linea" href="/composizioni">Vedi tutte le composizioni</Link>
            <Link className="collegamento" href="/su-misura">Chiedi una composizione su misura</Link>
          </div>
        </div>
      )}
    </div>
  );
}
