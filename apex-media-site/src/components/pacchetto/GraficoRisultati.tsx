"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Punto } from "@content/risultati";

export type Serie = { id: string; nome: string; unita: string; punti: Punto[] };

const numero = (n: number, unita: string) => `${n.toLocaleString("it-IT", { useGrouping: "always" })}${unita ? `\u00a0${unita}` : ""}`;

/** Il primo numero "tondo" sopra il massimo: così l'asse parte da zero e finisce su una cifra leggibile. */
function tetto(max: number) {
  if (max <= 0) return 1;
  const passo = 10 ** Math.floor(Math.log10(max));
  for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * passo >= max) return m * passo;
  return 10 * passo;
}

/**
 * Grafico a tutta larghezza che si disegna mentre si scorre: le barre crescono una dopo l'altra,
 * poi la linea si scopre da sinistra a destra. Asse da zero. Si muovono solo transform e opacity.
 * Con più serie (dati di esempio) compaiono i tasti che cambiano il grafico; `finale` mostra l'ultimo valore, gigante.
 * Con il movimento ridotto è già tutto disegnato.
 */
export function GraficoRisultati({ serie, finale = false, etichetta }: { serie: Serie[]; finale?: boolean; etichetta?: string }) {
  const [scelta, setScelta] = useState(0);
  const area = useRef<HTMLDivElement>(null);
  const stato = useRef({ scorri: 0, cambio: 1 });
  const s = serie[scelta];
  const max = tetto(Math.max(...s.punti.map((p) => p.valore)));
  const n = s.punti.length;

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const barre = Array.from(el.querySelectorAll<HTMLElement>("[data-barra]"));
    const maschera = el.querySelector<HTMLElement>("[data-maschera]");
    const dentro = el.querySelector<HTMLElement>("[data-dentro]");
    const fine = el.querySelector<HTMLElement>("[data-fine]");
    const fermo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const disegna = () => {
      const p = fermo ? 1 : stato.current.scorri * stato.current.cambio;
      // prime due parti dello scorrimento: le barre, una dopo l'altra; l'ultima parte: la linea
      barre.forEach((b, i) => {
        const k = Math.min(1, Math.max(0, (p / 0.7) * (barre.length + 1.5) - i) / 2.5);
        b.style.transform = `scaleY(${(Number(b.dataset.barra) * k).toFixed(4)})`;
      });
      const l = Math.min(1, Math.max(0, (p - 0.45) / 0.55));
      if (maschera && dentro) {
        maschera.style.transform = `translate3d(${(l - 1) * 100}%,0,0)`;
        dentro.style.transform = `translate3d(${(1 - l) * 100}%,0,0)`;
      }
      if (fine) fine.style.opacity = l >= 0.98 ? "1" : "0";
    };

    if (fermo) {
      disegna();
      return;
    }
    let attesa = 0;
    const misura = () => {
      attesa = 0;
      const r = el.getBoundingClientRect();
      const h = window.innerHeight;
      // 0 quando il grafico entra dal basso, 1 quando il suo centro è poco sopra la metà dello schermo
      stato.current.scorri = Math.min(1, Math.max(0, (h * 0.96 - r.top) / (h * 0.5 + r.height * 0.5)));
      disegna();
    };
    const chiedi = () => {
      if (!attesa) attesa = requestAnimationFrame(misura);
    };
    // Al cambio di serie il grafico si ridisegna in mezzo secondo
    let giro = 0;
    const inizio = performance.now();
    const cambia = (t: number) => {
      const k = Math.min(1, (t - inizio) / 550);
      stato.current.cambio = 1 - (1 - k) ** 3;
      disegna();
      if (k < 1) giro = requestAnimationFrame(cambia);
    };
    stato.current.cambio = 0;
    misura();
    giro = requestAnimationFrame(cambia);
    window.addEventListener("scroll", chiedi, { passive: true });
    window.addEventListener("resize", chiedi);
    return () => {
      cancelAnimationFrame(giro);
      cancelAnimationFrame(attesa);
      window.removeEventListener("scroll", chiedi);
      window.removeEventListener("resize", chiedi);
    };
  }, [scelta]);

  const punti = s.punti.map((p, i) => `${(((i + 0.5) / n) * 100).toFixed(2)},${(100 - (p.valore / max) * 100).toFixed(2)}`).join(" ");
  const ultimo = s.punti[n - 1];

  return (
    <div className="p27-gr">
      {serie.length > 1 && (
        <div className="p27-gr-tasti" role="group" aria-label="Cosa vuoi vedere">
          {serie.map((x, i) => (
            <button key={x.id} type="button" aria-pressed={i === scelta} onClick={() => setScelta(i)} data-track="grafico_esempio" data-track-serie={x.id}>
              {x.nome}
            </button>
          ))}
        </div>
      )}

      <figure className="p27-gr-figura">
        <div className="p27-gr-campo">
          <ol className="p27-gr-asse" aria-hidden="true">
            <li>{numero(max, s.unita)}</li>
            <li>{numero(max / 2, s.unita)}</li>
            <li>0</li>
          </ol>
          <div ref={area} className="p27-gr-area" role="img" aria-label={`${s.nome}: ${s.punti.map((p) => `${p.mese} ${numero(p.valore, s.unita)}`).join(", ")}.${etichetta ? ` ${etichetta}.` : ""}`}>
            <div className="p27-gr-barre">
              {s.punti.map((p, i) => (
                <i key={`${s.id}-${i}`} data-barra={(p.valore / max).toFixed(4)} style={{ transform: `scaleY(${(p.valore / max).toFixed(4)})` } as CSSProperties} />
              ))}
            </div>
            <div className="p27-gr-maschera" data-maschera>
              <svg data-dentro viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <polyline points={punti} vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
            <b className="p27-gr-fine" data-fine style={{ left: `${((n - 0.5) / n) * 100}%`, bottom: `${(ultimo.valore / max) * 100}%` }} aria-hidden="true" />
            {etichetta && <span className="p27-gr-esempio">{etichetta}</span>}
          </div>
        </div>
        <ol className="p27-gr-mesi" aria-hidden="true">
          {s.punti.map((p, i) => (
            <li key={i}>{p.mese}</li>
          ))}
        </ol>
        {finale && (
          <figcaption className="p27-gr-finale">
            <strong>{numero(ultimo.valore, s.unita)}</strong>
            <span>
              {s.nome}, {ultimo.mese}
            </span>
          </figcaption>
        )}
      </figure>
    </div>
  );
}
