"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { LABORATORI, trovaCapo, euro, type LabId } from "@data/collezione";
import type { Stanga as Dati } from "@data/inverno";
import { Gancio } from "./Gancio";
import { Freccia } from "@/components/Freccia";

/**
 * La firma del sito: una stanga d'ottone che attraversa la pagina, con i capi appesi alle grucce.
 * La stanga resta ferma, i capi ci scorrono sotto (scorrimento nativo, in orizzontale).
 * Ogni capo è un link alla sua scheda: la zona da toccare è la sua colonna nella foto.
 */
export function Stanga({ s, specchio = false }: { s: Dati; specchio?: boolean }) {
  const scorri = useRef<HTMLDivElement>(null);
  const [stato, setStato] = useState({ scorre: false, inizio: true, fine: false });

  useEffect(() => {
    const el = scorri.current;
    if (!el) return;
    let attesa = 0;
    const misura = () => {
      cancelAnimationFrame(attesa);
      attesa = requestAnimationFrame(() => {
        const max = el.scrollWidth - el.clientWidth;
        setStato({ scorre: max > 110, inizio: el.scrollLeft < 8, fine: el.scrollLeft > max - 8 });
      });
    };
    misura();
    el.addEventListener("scroll", misura, { passive: true });
    const ro = new ResizeObserver(misura);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(attesa);
      el.removeEventListener("scroll", misura);
      ro.disconnect();
    };
  }, []);

  const vai = (verso: 1 | -1) => {
    const el = scorri.current;
    if (!el) return;
    const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: verso * el.clientWidth * 0.72, behavior: fermo ? "auto" : "smooth" });
  };

  const stile = { "--n": s.capi.length } as React.CSSProperties;
  const lab = s.lab.map((k) => LABORATORI[k as LabId]);

  return (
    <section id={s.id} data-n={s.capi.length} className={`stanga st-${s.fondo}${specchio ? " stanga-specchio" : ""}`} style={stile} aria-labelledby={`st-${s.id}`}>
      <header className="st-testa">
        <h3 id={`st-${s.id}`} className="st-titolo">
          {s.titolo}
        </h3>
        <p className="st-lab">{lab.map((l) => `${l.nome}, ${l.citta}`).join(" · ")}</p>
        {stato.scorre && (
          <div className="st-frecce">
            <button type="button" onClick={() => vai(-1)} disabled={stato.inizio} aria-label={`${s.titolo}: capi precedenti`}>
              <Freccia verso="sinistra" />
            </button>
            <button type="button" onClick={() => vai(1)} disabled={stato.fine} aria-label={`${s.titolo}: capi successivi`}>
              <Freccia />
            </button>
          </div>
        )}
      </header>
      <div className="st-palco">
        <div className="st-asta" aria-hidden="true" />
        <div className="st-scorri" ref={scorri}>
          <div className="st-binario" data-passa>
            <Image className="st-foto" src={s.img.src} width={s.img.w} height={s.img.h} alt={s.alt} sizes="(max-width: 699px) 260vw, (max-width: 1099px) 170vw, 100vw" quality={70} />
            <div className="st-ganci" aria-hidden="true">
              {s.capi.map((a) => (
                <Gancio key={a.slug} sinistra={`${a.gancio * 100}%`} />
              ))}
            </div>
            <ul className="st-capi">
              {s.capi.map((a) => {
                const c = trovaCapo(a.slug)!;
                return (
                  <li key={a.slug} style={{ left: `${a.da * 100}%`, width: `${(a.a - a.da) * 100}%` }}>
                    <Link href={`/capi/${c.slug}`} className="st-capo">
                      <span className="st-nome">{c.nome}</span>
                      <span className="st-colore">{c.colore}</span>
                      <span className="st-prezzo">{euro(c.prezzo)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
