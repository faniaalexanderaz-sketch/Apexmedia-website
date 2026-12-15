import { NOMI_FASE } from "@data/servizi";
import type { FaseComposta } from "@/lib/agenda";
import { hhmm } from "@/lib/tempo";

/** La giornata dell'appuntamento: una barra in proporzione e, sotto, le fasi con gli orari. */
export function Timeline({ fasi, inizio }: { fasi: FaseComposta[]; inizio?: number }) {
  const tot = fasi.reduce((t, f) => t + f.min, 0);
  const base = inizio ?? 0;
  const righe = fasi.map((f, i) => ({ ...f, da: base + fasi.slice(0, i).reduce((t, x) => t + x.min, 0) }));
  return (
    <div className="timeline">
      <div className="timeline-barra" aria-hidden="true">
        {righe.map((f, i) => (
          <span key={i} className={`timeline-pezzo timeline--${f.tipo}`} style={{ width: `${(f.min / tot) * 100}%` }} />
        ))}
      </div>
      <ol className="timeline-fasi" aria-label="Le fasi dell'appuntamento">
        {righe.map((f, i) => (
          <li key={i}>
            <span className={`timeline-punto timeline--${f.tipo}`} aria-hidden="true" />
            {inizio !== undefined && <span className="timeline-ora">{hhmm(f.da)}</span>}
            <span className="timeline-nome">{NOMI_FASE[f.tipo]}</span>
            <span className="timeline-min">
              {f.min} min{f.tipo === "posa" ? " · lo stylist segue un'altra persona" : ""}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
