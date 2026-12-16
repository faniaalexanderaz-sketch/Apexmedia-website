"use client";
import { useMemo, useRef, useState } from "react";
import { POSTI, FILE, PER_FILA, CORRIDOIO_DOPO, type Posto } from "@/lib/posti";

type Stato = "libero" | "occupato" | "scelto" | "carrozzina";

export default function Pianta({
  occupati,
  scelti,
  carrozzina,
  tocca,
  guarda,
}: {
  occupati: Set<string>;
  scelti: Set<string>;
  carrozzina: boolean;
  tocca: (p: Posto) => void;
  guarda: (p: Posto | null) => void;
}) {
  const [fuoco, setFuoco] = useState("F8");
  const griglia = useRef<HTMLDivElement>(null);
  const perId = useMemo(() => new Map(POSTI.map((p) => [p.id, p])), []);

  const stato = (p: Posto): Stato => {
    if (scelti.has(p.id)) return "scelto";
    if (p.carrozzina) return carrozzina ? "libero" : "carrozzina";
    if (occupati.has(p.id)) return "occupato";
    return "libero";
  };

  const muovi = (e: React.KeyboardEvent, p: Posto) => {
    const d: Record<string, [number, number]> = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
    const v = d[e.key];
    if (!v) return;
    e.preventDefault();
    const r = Math.min(FILE.length - 1, Math.max(0, p.r + v[0]));
    const n = Math.min(PER_FILA, Math.max(1, p.n + v[1]));
    const id = `${FILE[r]}${n}`;
    setFuoco(id);
    griglia.current?.querySelector<HTMLButtonElement>(`[data-posto="${id}"]`)?.focus();
    guarda(perId.get(id) ?? null);
  };

  return (
    <div className="pianta" onMouseLeave={() => guarda(null)}>
      <div className="pianta-schermo" aria-hidden>
        <span>Schermo</span>
      </div>
      <div className="pianta-griglia" ref={griglia} role="grid" aria-label="Pianta della sala: frecce per muoversi, invio per scegliere">
        {FILE.map((f, r) => (
          <div className="pianta-fila" role="row" key={f}>
            <span className="pianta-lettera" aria-hidden>
              {f}
            </span>
            {POSTI.filter((p) => p.r === r).map((p) => {
              const s = stato(p);
              const prendibile = s === "libero" || s === "scelto";
              return (
                <span role="gridcell" key={p.id} className={p.n === CORRIDOIO_DOPO ? "prima-corridoio" : undefined}>
                  <button
                    type="button"
                    data-posto={p.id}
                    className={`posto ${s}${p.carrozzina ? " per-carrozzina" : ""}`}
                    tabIndex={p.id === fuoco ? 0 : -1}
                    aria-pressed={s === "scelto"}
                    aria-disabled={!prendibile}
                    aria-label={`Fila ${p.fila}, posto ${p.n}${p.carrozzina ? ", spazio carrozzina" : ""}: ${s === "occupato" ? "occupato" : s === "scelto" ? "scelto" : s === "carrozzina" ? "riservato carrozzina" : "libero"}`}
                    onClick={() => prendibile && tocca(p)}
                    onMouseEnter={() => guarda(p)}
                    onFocus={() => {
                      setFuoco(p.id);
                      guarda(p);
                    }}
                    onKeyDown={(e) => muovi(e, p)}
                  >
                    <span className="posto-n" aria-hidden>
                      {p.n}
                    </span>
                  </button>
                </span>
              );
            })}
            <span className="pianta-lettera" aria-hidden>
              {f}
            </span>
          </div>
        ))}
      </div>
      <ul className="legenda" aria-hidden>
        <li>
          <i className="posto libero" /> Libero
        </li>
        <li>
          <i className="posto occupato" /> Occupato
        </li>
        <li>
          <i className="posto scelto" /> Il tuo
        </li>
        <li>
          <i className="posto carrozzina per-carrozzina" /> Carrozzina
        </li>
      </ul>
    </div>
  );
}
