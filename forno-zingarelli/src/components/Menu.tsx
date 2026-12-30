"use client";

import Image from "next/image";
import { useRef, useState, useSyncExternalStore } from "react";
import { CATEGORIE, MENU, MESI, NOTE_MENU, euro, type Categoria, type Voce } from "@/lib/dati";
import { useBanco } from "./Stato";

// Il mese si legge nel browser (la pagina è statica): sul server ogni piatto risulta disponibile.
const nessunaIscrizione = () => () => {};
const meseRoma = () => Number(new Intl.DateTimeFormat("en", { timeZone: "Europe/Rome", month: "numeric" }).format(new Date()));
function useMese() {
  return useSyncExternalStore(nessunaIscrizione, meseRoma, () => 0);
}
function disponibile(v: Voce, mese: number) {
  if (!v.mesi || !mese) return true;
  return v.mesi.includes(mese);
}

const voce = (id: string) => MENU.find((v) => v.id === id)!;

// Le tre pizze in grande: la margherita è quella dell'apertura, che scende dentro questo blocco.
const DI_PUNTA: { v: Voce; foto?: { src: string; alt: string; w: number; h: number } }[] = [
  { v: voce("margherita") },
  {
    v: voce("diavola"),
    foto: { src: "/img/ritagli/diavola.webp", alt: "Diavola vista dall'alto: salame piccante arricciato dal calore, fiordilatte e pomodoro", w: 1298, h: 1279 },
  },
  {
    v: voce("zingarelli"),
    foto: { src: "/img/ritagli/zingarelli.webp", alt: "La Zingarelli vista dall'alto: provola, salsiccia, friarielli e granella di nocciola", w: 1298, h: 1279 },
  },
];

/** Blocco rosso: titolo del menu e tre pizze grandi, a zig-zag, che escono dai bordi. */
export function DiPunta() {
  return (
    <section id="menu" className="punta" aria-labelledby="titolo-menu">
      <header className="punta-testa">
        <h2 id="titolo-menu" className="punta-titolo">
          Il menu.
        </h2>
        <p className="punta-sotto">Pizze da 33 cm circa, cornicione alto di serie: se lo vuoi basso, chiedilo. Prezzi in euro, servizio compreso.</p>
      </header>

      <ol className="punta-lista">
        {DI_PUNTA.map(({ v, foto }) => (
          <li key={v.id} className={`punta-voce punta-${v.id}`}>
            {foto && (
              <div className="punta-foto">
                <Image src={foto.src} alt={foto.alt} width={foto.w} height={foto.h} loading="lazy" quality={75} sizes="(max-width: 760px) 96vw, 52vw" data-gira="-24" />
              </div>
            )}
            <div className="punta-testo">
              <h3 className="punta-nome">{v.nome}</h3>
              <p className="punta-ingredienti">{v.ingredienti}</p>
              {v.nota && <p className="punta-nota">{v.nota}</p>}
              <p className="punta-prezzo">{euro(v.prezzo)}</p>
              <Aggiungi v={v} esteso />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Il menu completo: un elenco a righe con il prezzo allineato, diviso in cinque schede. */
export function Listino() {
  const [cat, setCat] = useState<Categoria>("classiche");
  const schede = useRef<(HTMLButtonElement | null)[]>([]);
  const voci = MENU.filter((v) => v.categoria === cat);
  const info = CATEGORIE.find((c) => c.id === cat)!;

  function tasti(e: React.KeyboardEvent, i: number) {
    let j = -1;
    if (e.key === "ArrowRight") j = (i + 1) % CATEGORIE.length;
    if (e.key === "ArrowLeft") j = (i - 1 + CATEGORIE.length) % CATEGORIE.length;
    if (e.key === "Home") j = 0;
    if (e.key === "End") j = CATEGORIE.length - 1;
    if (j >= 0) {
      e.preventDefault();
      setCat(CATEGORIE[j].id);
      schede.current[j]?.focus();
    }
  }

  return (
    <section id="listino" className="listino" aria-label="Tutto il menu">
      <div className="listino-schede" role="tablist" aria-label="Categorie del menu">
        {CATEGORIE.map((c, i) => (
          <button
            key={c.id}
            ref={(el) => {
              schede.current[i] = el;
            }}
            role="tab"
            type="button"
            id={`scheda-${c.id}`}
            aria-selected={cat === c.id}
            aria-controls="pannello-menu"
            tabIndex={cat === c.id ? 0 : -1}
            className="listino-scheda"
            onClick={() => setCat(c.id)}
            onKeyDown={(e) => tasti(e, i)}
          >
            {c.nome}
          </button>
        ))}
      </div>

      <div className="listino-corpo">
        <div id="pannello-menu" role="tabpanel" aria-labelledby={`scheda-${cat}`} className="listino-pannello">
          <p className="listino-nota-cat">
            {info.nota} Il tasto <strong>+</strong> mette il piatto nell&apos;ordine da asporto.
          </p>
          <ul className="listino-righe">
            {voci.map((v) => (
              <Riga key={v.id} v={v} />
            ))}
          </ul>
        </div>

        <aside className="listino-note" aria-label="Da sapere prima di ordinare">
          <h3 className="listino-note-titolo">Da sapere</h3>
          <ul>
            {NOTE_MENU.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}

function Riga({ v }: { v: Voce }) {
  const mese = useMese();
  const c = disponibile(v, mese);
  return (
    <li className={`riga${c ? "" : " riga-assente"}`}>
      <div className="riga-testo">
        <h3 className="riga-nome">
          {v.nome}
          {v.piccante && <span className="riga-segno segno-piccante">piccante</span>}
          {v.vegetariana && <span className="riga-segno segno-veg">vegetariana</span>}
        </h3>
        <p className="riga-ingredienti">{v.ingredienti}</p>
        {v.nota && <p className="riga-nota">{v.nota}</p>}
      </div>
      <p className="riga-prezzo">{euro(v.prezzo)}</p>
      <div className="riga-azione">
        {!c ? <span className="riga-stato">Torna a {MESI[(v.mesi![0] ?? 1) - 1]}</span> : v.asporto === false ? <span className="riga-stato">Solo al tavolo</span> : <Aggiungi v={v} />}
      </div>
    </li>
  );
}

/** Tasto che mette un piatto nell'ordine da asporto; accanto, quanti ce ne sono già. */
function Aggiungi({ v, esteso = false }: { v: Voce; esteso?: boolean }) {
  const { aggiungi, carrello } = useBanco();
  const quanti = carrello[v.id] ?? 0;
  const etichetta = `Aggiungi ${v.nome}${v.categoria === "bevande" ? ` (${v.ingredienti})` : ""} all'asporto`;
  return (
    <span className={`aggiungi${esteso ? " aggiungi-esteso" : ""}`}>
      {quanti > 0 && (
        <span className="aggiungi-quanti" aria-live="polite">
          {quanti}
          <span className="solo-lettori"> nell&apos;ordine</span>
          {esteso && <span aria-hidden="true"> nell&apos;ordine</span>}
        </span>
      )}
      <button type="button" className="aggiungi-tasto" onClick={() => aggiungi(v.id)} aria-label={etichetta}>
        <span aria-hidden="true">+</span>
        {esteso && <span aria-hidden="true">Aggiungi all&apos;asporto</span>}
      </button>
    </span>
  );
}
