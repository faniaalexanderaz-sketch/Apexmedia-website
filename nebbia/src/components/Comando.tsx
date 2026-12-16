"use client";
// L'uscita semplice, sempre visibile: negozio (scaffale) e carrello. Anche da tastiera: N e C.
import { useNegozio } from "@/lib/negozio";
import { useMontato } from "@/lib/movimento";

export function Comando() {
  const pezzi = useNegozio((s) => s.righe.reduce((n, r) => n + r.qta, 0));
  const apri = useNegozio((s) => s.apri);
  const apriScaffale = useNegozio((s) => s.apriScaffale);
  const coperto = useNegozio((s) => s.scaffale || s.aperto);
  const montato = useMontato();
  const n = montato ? pezzi : 0;
  return (
    <div className="comando" role="group" aria-label="Acquisto rapido" hidden={montato && coperto}>
      <button type="button" onClick={() => apriScaffale(true)} data-cursore="apri">
        Negozio e contatti <kbd>N</kbd>
      </button>
      <button type="button" className="comando__carrello" onClick={() => apri(true)} data-carrello data-cursore="apri" aria-label={`Carrello, ${n} ${n === 1 ? "articolo" : "articoli"}`}>
        Carrello <span className="comando__numero">{n}</span> <kbd>C</kbd>
      </button>
    </div>
  );
}
