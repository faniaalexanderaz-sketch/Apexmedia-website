"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { caricaGsap, movimentoRidotto } from "@/lib/gsap";
import { CATEGORIE, MENU, MESI, NOTE_MENU, euro, type Categoria, type Voce } from "@/lib/dati";
import { Basilico, Foglia, Pennellata, Peperoncino, Pomodoro } from "./Disegni";
import { useBanco } from "./Stato";
import { Titolo } from "./Titolo";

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

export function Menu() {
  const [cat, setCat] = useState<Categoria>("classiche");
  const schede = useRef<(HTMLButtonElement | null)[]>([]);
  const lista = useRef<HTMLUListElement>(null);
  const voci = MENU.filter((v) => v.categoria === cat);
  const info = CATEGORIE.find((c) => c.id === cat)!;

  function scegli(c: Categoria) {
    if (c === cat) return;
    setCat(c);
    if (!movimentoRidotto()) {
      caricaGsap().then(({ gsap }) => {
        if (!lista.current) return;
        gsap.fromTo(
          lista.current.children,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.38, ease: "power2.out", stagger: 0.035, clearProps: "transform,opacity" },
        );
      });
    }
  }

  function tasti(e: React.KeyboardEvent, i: number) {
    let j = -1;
    if (e.key === "ArrowRight") j = (i + 1) % CATEGORIE.length;
    if (e.key === "ArrowLeft") j = (i - 1 + CATEGORIE.length) % CATEGORIE.length;
    if (e.key === "Home") j = 0;
    if (e.key === "End") j = CATEGORIE.length - 1;
    if (j >= 0) {
      e.preventDefault();
      scegli(CATEGORIE[j].id);
      schede.current[j]?.focus();
    }
  }

  return (
    <section id="menu" className="menu" aria-labelledby="titolo-menu">
      <div className="menu-carta">
        <header className="menu-testa">
          <Titolo id="titolo-menu" righe={["Il menu"]} className="menu-titolo" />
          <p className="menu-sotto">
            Prezzi in euro, servizio compreso. Pizze da 33 cm circa, cornicione alto di serie: se lo vuoi basso,
            chiedilo.
          </p>
        </header>

        <div className="menu-schede" role="tablist" aria-label="Categorie del menu">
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
              className="menu-scheda"
              onClick={() => scegli(c.id)}
              onKeyDown={(e) => tasti(e, i)}
            >
              {c.nome}
              <Pennellata className="menu-pennellata" />
            </button>
          ))}
        </div>

        <div className="menu-corpo">
          <div id="pannello-menu" role="tabpanel" aria-labelledby={`scheda-${cat}`} className="menu-pannello">
            <p className="menu-nota-cat">{info.nota}</p>
            <ul className="menu-lista" ref={lista}>
              {voci.map((v) => (
                <VoceMenu key={v.id} v={v} />
              ))}
            </ul>
            <p className="menu-legenda">
              <span>
                <Peperoncino className="badge-icona" /> piccante
              </span>
              <span>
                <Foglia className="badge-icona" /> vegetariana
              </span>
            </p>
          </div>

          <aside className="menu-note" aria-label="Da sapere prima di ordinare">
            <p className="menu-note-titolo">Da sapere</p>
            <ul>
              {NOTE_MENU.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <span className="deco menu-pomodoro" data-cade="0.3">
              <Pomodoro className="deco-pieno" />
            </span>
          </aside>
        </div>
      </div>
      <span className="deco menu-foglia" data-cade="0.1">
        <Basilico className="deco-pieno" />
      </span>
    </section>
  );
}

function VoceMenu({ v }: { v: Voce }) {
  const { aggiungi, carrello } = useBanco();
  const quanti = carrello[v.id] ?? 0;
  const mese = useMese();
  const c = disponibile(v, mese);
  const asporto = v.asporto !== false;
  const conta = useRef<HTMLSpanElement>(null);

  function aggiungiConEffetto(e: React.MouseEvent<HTMLButtonElement>) {
    aggiungi(v.id);
    if (movimentoRidotto()) return;
    const bottone = e.currentTarget;
    caricaGsap().then(({ gsap }) => {
      gsap.fromTo(bottone, { scale: 0.88 }, { scale: 1, duration: 0.5, ease: "elastic.out(1.2, 0.4)" });
      if (conta.current) gsap.fromTo(conta.current, { y: -10, rotate: -12 }, { y: 0, rotate: 0, duration: 0.5, ease: "back.out(3)" });
    });
  }

  return (
    <li className={`voce${c ? "" : " voce-assente"}`}>
      <div className="voce-riga">
        <h3 className="voce-nome">
          {v.nome}
          {v.piccante && <Peperoncino className="badge-icona" titolo="piccante" />}
          {v.vegetariana && <Foglia className="badge-icona" titolo="vegetariana" />}
        </h3>
        <span className="voce-puntini" aria-hidden="true" />
        <span className="voce-prezzo">{euro(v.prezzo)}</span>
      </div>
      <p className="voce-ingredienti">{v.ingredienti}</p>
      {v.nota && <p className="voce-nota">{v.nota}</p>}
      <div className="voce-azioni">
        {!c ? (
          <span className="voce-stato">Torna a {MESI[(v.mesi![0] ?? 1) - 1]}</span>
        ) : asporto ? (
          <>
            <button type="button" className="btn-aggiungi" onClick={aggiungiConEffetto} aria-label={`Aggiungi ${v.nome}${v.categoria === "bevande" ? ` (${v.ingredienti})` : ""} all'asporto`}>
              <span aria-hidden="true">+</span> Asporto
            </button>
            {quanti > 0 && (
              <span className="voce-quanti" ref={conta} aria-live="polite">
                {quanti} nel sacchetto
              </span>
            )}
          </>
        ) : (
          <span className="voce-stato">Solo al tavolo</span>
        )}
      </div>
    </li>
  );
}
