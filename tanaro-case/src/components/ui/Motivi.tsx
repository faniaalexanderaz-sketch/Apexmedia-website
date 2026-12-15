import { Check, Minus, X } from "lucide-react";
import type { Motivo } from "@/lib/match";

const ICONA = { ok: Check, quasi: Minus, no: X } as const;
const NOME = { ok: "rispettato", quasi: "quasi", no: "mancante" } as const;

/** Chip del "perché": verde rispettato, ambra quasi, rosso mancante. Icona + testo, mai solo colore. */
export function Motivi({ motivi, max, compatto }: { motivi: Motivo[]; max?: number; compatto?: boolean }) {
  const lista = max ? motivi.slice(0, max) : motivi;
  const altri = max ? motivi.length - lista.length : 0;
  return (
    <ul className={`flex flex-wrap ${compatto ? "gap-1" : "gap-1.5"}`} aria-label="Criteri del match">
      {lista.map((m) => {
        const I = ICONA[m.esito];
        return (
          <li key={m.criterio} className={`chip chip-${m.esito}`}>
            <I size={12} strokeWidth={2.6} aria-hidden />
            <span className="num">{m.etichetta}</span>
            <span className="sr-only">({NOME[m.esito]})</span>
          </li>
        );
      })}
      {altri > 0 && <li className="chip chip-neutro">+{altri}</li>}
    </ul>
  );
}
