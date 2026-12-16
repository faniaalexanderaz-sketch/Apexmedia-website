"use client";

import { useId, useState } from "react";
import { conOneri, euroEsatti } from "@/lib/costi";

/** "Scomponi una parcella": dal compenso al totale, riga per riga. */
export function Scomponi() {
  const [valore, setValore] = useState("1000");
  const id = useId();
  const n = Math.max(0, Math.min(1_000_000, Number(valore.replace(/\./g, "").replace(",", ".")) || 0));
  const s = conOneri(n);
  return (
    <div className="scomponi">
      <div className="scomponi__campo campo">
        <label htmlFor={id}>Compenso dell&apos;avvocato, in euro</label>
        <input id={id} inputMode="decimal" value={valore} onChange={(e) => setValore(e.target.value)} aria-describedby={`${id}-aiuto`} />
        <p id={`${id}-aiuto`} className="grigio" style={{ fontFamily: "var(--sans)", fontSize: "0.875rem", margin: "6px 0 0" }}>
          Prova con la cifra di un preventivo.
        </p>
      </div>
      <dl className="scomponi__righe" aria-live="polite">
        <div>
          <dt>Compenso</dt>
          <dd>{euroEsatti(s.compenso)}</dd>
        </div>
        <div>
          <dt>Spese generali 15%</dt>
          <dd>{euroEsatti(s.speseGenerali)}</dd>
        </div>
        <div>
          <dt>Cassa forense 4%</dt>
          <dd>{euroEsatti(s.cassa)}</dd>
        </div>
        <div>
          <dt>IVA 22%</dt>
          <dd>{euroEsatti(s.iva)}</dd>
        </div>
        <div className="totale">
          <dt>Totale</dt>
          <dd>{euroEsatti(s.totale)}</dd>
        </div>
      </dl>
    </div>
  );
}
