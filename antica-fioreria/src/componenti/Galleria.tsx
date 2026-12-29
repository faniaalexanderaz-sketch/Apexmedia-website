"use client";

/* Immagine della scheda prodotto: il ritaglio sul campo perla, fino a tre viste, e lo zoom a tutto schermo. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Immagine } from "@/lib/catalogo";
import { Figura } from "./Figura";

export function Galleria({ img, alt, nome, viste }: { img: Immagine; alt: string; nome: string; viste: string[] }) {
  const [vista, setVista] = useState(0);
  const [zoom, setZoom] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const grande = img.larghezze[img.larghezze.length - 1];
  const zoomUtile = grande >= 900; // sotto questa misura ingrandire mostrerebbe solo la sfocatura
  const altre = viste.map((base) => ({ base }));

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (zoom && !d.open) d.showModal();
    if (!zoom && d.open) d.close();
  }, [zoom]);

  const principale = vista === 0;
  const sorgente = principale ? `${img.base}-${grande}.webp` : `${altre[vista - 1].base}-960.webp`;

  return (
    <div className="galleria">
      <div className={"galleria__campo" + (img.tipo === "foto" || !principale ? " galleria__campo--foto" : "")}>
        {principale
          ? <Figura img={img} alt={alt} sizes="(min-width: 64rem) 42vw, 92vw" urgente misura="grande" stile={{ "--rapporto": (img.l / img.a).toFixed(3) } as CSSProperties} />
          : <img src={`${altre[vista - 1].base}-960.webp`} alt={`${nome}, vista ${vista + 1}`} loading="lazy" decoding="async" />}
        {(zoomUtile || !principale) && (
          <button type="button" className="galleria__zoom" onClick={() => setZoom(true)}>Ingrandisci</button>
        )}
      </div>
      {altre.length > 0 && (
        <ul className="galleria__viste" aria-label="Altre viste">
          {[null, ...altre].map((v, i) => (
            <li key={i}>
              <button type="button" aria-pressed={vista === i} aria-label={`Vista ${i + 1} di ${altre.length + 1}`} onClick={() => setVista(i)}>
                <img src={v ? `${v.base}-480.webp` : `${img.base}-${img.larghezze[0]}.webp`} alt="" loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <dialog ref={ref} className="zoom" aria-label={`${nome}, immagine ingrandita`} onClose={() => setZoom(false)} onClick={() => setZoom(false)}>
        <button type="button" className="pulsante pulsante--linea zoom__chiudi" onClick={() => setZoom(false)}>Chiudi</button>
        {zoom && <img src={sorgente} alt={alt} />}
      </dialog>
    </div>
  );
}
