import type { CSSProperties } from "react";
import type { Vino } from "@data/vini";

// La bottiglia è una foto ritagliata con l'etichetta bianca vuota: il nome del vino è testo vero,
// scritto in HTML sopra l'etichetta (riquadro misurato da scripts/misura-ritagli.py).
// L'altezza la decide chi la usa (classe o stile sul contenitore); la larghezza segue il file.

export function Bottiglia({
  vino,
  className = "",
  etichetta = true,
  subito = false,
  decorativa = false,
}: {
  vino: Vino;
  className?: string;
  /** false: solo la foto, senza il testo sull'etichetta */
  etichetta?: boolean;
  /** true per la prima schermata: caricata subito e con priorità */
  subito?: boolean;
  decorativa?: boolean;
}) {
  const r = vino.ritaglio;
  const e = r.etichetta;
  return (
    <span className={`bottiglia ${className}`} style={{ aspectRatio: `${r.w} / ${r.h}` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={r.src}
        width={r.w}
        height={r.h}
        alt={decorativa ? "" : `Bottiglia di ${vino.breve} ${vino.annata}`}
        loading={subito ? "eager" : "lazy"}
        fetchPriority={subito ? "high" : undefined}
        decoding="async"
        draggable={false}
      />
      {etichetta && (
        <span
          className="bottiglia-etichetta"
          aria-hidden
          style={{ left: `${e.x}%`, top: `${e.y}%`, width: `${e.w}%`, height: `${e.h}%`, "--tinta-etichetta": vino.tinta === "#E7E0CC" ? "#161311" : vino.tinta } as CSSProperties}
        >
          <span className="et-casa">Cascina Valbrina</span>
          <span className="et-nome">
            {vino.righe.map((riga) => (
              <span key={riga}>{riga}</span>
            ))}
          </span>
          <span className="et-anno">{vino.annata}</span>
        </span>
      )}
    </span>
  );
}
