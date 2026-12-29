"use client";

import { useEffect } from "react";

/**
 * Le immagini sotto la prima schermata sono "lazy": il browser le chiede solo quando ci arrivi,
 * e sul telefono si vedono comparire in ritardo. Qui, a pagina caricata e ferma, le facciamo
 * arrivare in anticipo, poche alla volta e nell'ordine della pagina: scorrendo sono già pronte.
 * Restano fuori le pagine intere dei siti (pesanti, data-full-img) e chi ha chiesto di risparmiare dati.
 */
export function ScaldaImmagini({
  massimo = 40,
  escludi,
}: {
  massimo?: number;
  /** Selettore CSS di immagini da lasciare stare (es. quelle che hanno già un loro caricamento) */
  escludi?: string;
}) {
  useEffect(() => {
    const rete = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (rete?.saveData || /2g/.test(rete?.effectiveType ?? "")) return;

    let fermo = false;
    let timer: number | undefined;

    const avanti = () => {
      if (fermo) return;
      const coda = [
        ...document.querySelectorAll<HTMLImageElement>(
          'main img[loading="lazy"]:not([data-full-img])',
        ),
      ]
        .filter((img) => !img.complete && !(escludi && img.matches(escludi)))
        .slice(0, massimo);
      let i = 0;
      const gruppo = () => {
        if (fermo || i >= coda.length) return;
        const pezzi = coda.slice(i, i + 3);
        i += 3;
        let mancano = pezzi.length;
        let passato = false;
        const fatto = () => {
          mancano -= 1;
          if (mancano <= 0 && !passato) {
            passato = true;
            window.clearTimeout(timer);
            timer = window.setTimeout(gruppo, 60);
          }
        };
        for (const img of pezzi) {
          img.addEventListener("load", fatto, { once: true });
          img.addEventListener("error", fatto, { once: true });
          // Da "lazy" a "eager": il browser la chiede subito, anche se è lontana
          img.loading = "eager";
        }
        // Se una resta appesa non blocchiamo le altre
        timer = window.setTimeout(() => {
          if (!passato) {
            passato = true;
            gruppo();
          }
        }, 4000);
      };
      gruppo();
    };

    const parti = () => {
      timer = window.setTimeout(avanti, 1200);
    };
    if (document.readyState === "complete") parti();
    else window.addEventListener("load", parti, { once: true });

    return () => {
      fermo = true;
      window.clearTimeout(timer);
      window.removeEventListener("load", parti);
    };
  }, [massimo, escludi]);

  return null;
}
