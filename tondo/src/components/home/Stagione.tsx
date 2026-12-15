"use client";

import Link from "next/link";
import { useRef } from "react";
import { STAGIONE } from "@/data/menu";
import { euro } from "@/lib/soldi";
import { useTondo } from "@/lib/store";
import { IcoFreccia, IcoIndietro, IcoMatita, IcoPeperoncino, IcoPiu } from "../Icone";
import { Pizza } from "../pizza/Pizza";

/** Fondo e testo delle schede: alternati, mai tre uguali di fila. */
const TEMI = [
  { fondo: "var(--color-crema)", testo: "var(--color-nero)", secondario: "var(--color-nero-2)", scuro: false },
  { fondo: "var(--color-oltremare)", testo: "var(--color-crema)", secondario: "#DCE0FA", scuro: true },
  { fondo: "var(--color-pesca)", testo: "var(--color-nero)", secondario: "var(--color-nero-2)", scuro: false },
];

export function Stagione() {
  const aggiungi = useTondo((s) => s.aggiungiVoce);
  const binario = useRef<HTMLUListElement>(null);
  const scorri = (dir: number) => {
    const el = binario.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 680), behavior: "smooth" });
  };

  return (
    <section data-tinta="pistacchio" id="stagione" className="sezione smerlo bg-[var(--color-pistacchio)]" style={{ ["--smerlo" as string]: "var(--color-pistacchio)" }} aria-labelledby="stagione-titolo">
      <div className="contenitore flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="occhiello">Di stagione · dicembre</p>
          <h2 id="stagione-titolo" className="titolo titolo-l mt-2 max-w-[14ch]">
            Sei pizze che a marzo non ci saranno più.
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn-icona bg-[var(--color-crema)] ring-2 ring-[var(--color-nero)]" onClick={() => scorri(-1)} aria-label="Pizze precedenti">
            <IcoIndietro size={20} />
          </button>
          <button type="button" className="btn-icona bg-[var(--color-nero)] text-[var(--color-crema)]" onClick={() => scorri(1)} aria-label="Pizze successive">
            <IcoFreccia size={20} />
          </button>
        </div>
      </div>

      <ul
        ref={binario}
        className="senza-barra mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[max(1.25rem,calc((100vw-1240px)/2))] pt-16 pb-4 md:px-[max(2rem,calc((100vw-1240px)/2))]"
        aria-label="Pizze di stagione"
      >
        {STAGIONE.map((p, i) => {
          const t = TEMI[i % TEMI.length];
          return (
            <li key={p.id} className="w-[min(82vw,330px)] flex-none snap-start">
              <article
                className={`relative flex h-full flex-col rounded-[30px] px-6 pb-6 ${t.scuro ? "su-scuro" : ""}`}
                style={{ background: t.fondo, color: t.testo, boxShadow: "0 8px 0 rgb(26 26 26 / 0.18)" }}
              >
                <div className="-mt-16 mb-2 flex justify-center">
                  <Pizza ricetta={p.ricetta!} animata={false} className="w-[230px]" titolo={`Pizza ${p.nome}`} />
                </div>
                {p.nota && (
                  <p className="occhiello" style={{ color: t.secondario }}>
                    {p.nota}
                  </p>
                )}
                <h3 className="titolo mt-1.5 flex items-center gap-2 text-[1.7rem]">
                  {p.nome}
                  {p.piccante && (
                    <span className="inline-flex" title="Piccante">
                      <IcoPeperoncino size={20} />
                      <span className="sr-only">piccante</span>
                    </span>
                  )}
                </h3>
                <p className="mt-2 flex-1 text-[0.98rem] leading-snug" style={{ color: t.secondario }}>
                  {p.descrizione}
                </p>
                <div className="mt-5 flex items-center gap-2">
                  <p className="titolo mr-auto text-[1.5rem]">{euro(p.prezzo)}</p>
                  <Link
                    href={`/componi?pizza=${p.id}`}
                    className="btn-icona ring-2 ring-current hover:bg-black/10"
                    aria-label={`Modifica la ${p.nome}`}
                    title="Modifica"
                  >
                    <IcoMatita size={20} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => aggiungi(p.id)}
                    className={`btn btn-piccolo ${t.scuro ? "bg-[var(--color-crema)] text-[var(--color-nero)]" : "btn-nero"}`}
                    aria-label={`Aggiungi la ${p.nome} al carrello, ${euro(p.prezzo)}`}
                  >
                    <IcoPiu size={18} /> Aggiungi
                  </button>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
