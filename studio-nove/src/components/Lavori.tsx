"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FILTRI, LAVORI, type Filtro } from "@data/lavori";
import { Folio, Titolo } from "./Tipo";

export function Lavori() {
  const [filtro, setFiltro] = useState<Filtro | "Tutti">("Tutti");
  const [aperto, setAperto] = useState<number | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const ultimo = useRef<HTMLButtonElement | null>(null);
  const visibili = LAVORI.map((l, i) => ({ ...l, i })).filter((l) => filtro === "Tutti" || l.filtro === filtro);

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (aperto !== null && !d.open) d.showModal();
    if (aperto === null && d.open) d.close();
  }, [aperto]);

  const vai = (dir: number) => {
    if (aperto === null) return;
    const pos = visibili.findIndex((v) => v.i === aperto);
    setAperto(visibili[(pos + dir + visibili.length) % visibili.length].i);
  };

  const l = aperto !== null ? LAVORI[aperto] : null;

  return (
    <section className="pagina lavori" id="lavori" aria-labelledby="titolo-lavori">
      <Folio rubrica="Lavori" pagina={14} />
      <header className="lavori-apertura">
        <Titolo id="titolo-lavori" className="titolo--xl" parti={["Dal ", { em: "nostro" }, " specchio"]} />
        <div className="filtri" role="group" aria-label="Filtra i lavori">
          {(["Tutti", ...FILTRI] as const).map((f) => (
            <button key={f} aria-pressed={filtro === f} onClick={() => setFiltro(f)}>
              {f}
              <span className="filtri-n">{f === "Tutti" ? LAVORI.length : LAVORI.filter((x) => x.filtro === f).length}</span>
            </button>
          ))}
        </div>
      </header>
      <p className="sr-only" aria-live="polite">
        {visibili.length} lavori mostrati
      </p>
      <ul className={`lavori-griglia lavori-griglia--${visibili.length > 4 ? "piena" : "corta"}`}>
        {visibili.map((v) => (
          <li key={v.foto} className={`lavoro lavoro--${v.forma}`}>
            <button
              className="lavoro-bottone"
              onClick={(e) => {
                ultimo.current = e.currentTarget;
                setAperto(v.i);
              }}
              aria-label={`Apri: ${v.tecnica}, ${v.stylist}`}
            >
              <span className="lavoro-img">
                <Image src={v.foto} alt={v.alt} fill sizes="(max-width: 760px) 50vw, 33vw" quality={60} />
              </span>
              <span className="lavoro-dida">
                <span>{v.tecnica}</span>
                <span className="lavoro-meta">
                  {v.stylist} · {v.tempo}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogo}
        className="lightbox"
        aria-label={l ? l.tecnica : "Lavoro"}
        onClose={() => {
          setAperto(null);
          ultimo.current?.focus();
        }}
        onClick={(e) => e.target === e.currentTarget && setAperto(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") vai(1);
          if (e.key === "ArrowLeft") vai(-1);
        }}
      >
        {l && (
          <figure className="lightbox-figura">
            <div className="lightbox-img">
              <Image src={l.foto} alt={l.alt} fill sizes="90vw" quality={70} />
            </div>
            <figcaption>
              <span className="etichetta">{l.filtro}</span>
              <span className="lightbox-dida">
                {l.tecnica} <span aria-hidden="true">·</span> {l.stylist} <span aria-hidden="true">·</span> {l.tempo}
              </span>
            </figcaption>
          </figure>
        )}
        <div className="lightbox-comandi">
          <button onClick={() => vai(-1)} aria-label="Lavoro precedente">
            ←
          </button>
          <button onClick={() => vai(1)} aria-label="Lavoro successivo">
            →
          </button>
          <button onClick={() => setAperto(null)} className="lightbox-chiudi">
            Chiudi
          </button>
        </div>
      </dialog>
    </section>
  );
}
