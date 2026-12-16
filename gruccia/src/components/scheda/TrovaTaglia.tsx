"use client";
import { useId, useState } from "react";
import type { Capo } from "@data/collezione";
import { consigliaTaglia, type Vestire } from "@/lib/taglia";

const MODI: [Vestire, string][] = [
  ["aderente", "Aderente"],
  ["giusta", "Giusta"],
  ["morbida", "Morbida"],
];

/** "Trova la tua taglia": altezza, peso e come lo volete portare. Risponde con una taglia e il perché in una riga. */
export function TrovaTaglia({ capo, scegli }: { capo: Capo; scegli: (t: string) => void }) {
  const [aperto, setAperto] = useState(false);
  const [altezza, setAltezza] = useState("");
  const [peso, setPeso] = useState("");
  const [vestire, setVestire] = useState<Vestire>("giusta");
  const [chi, setChi] = useState<"uomo" | "donna">("donna");
  const id = useId();
  const a = Number(altezza);
  const p = Number(peso);
  const valido = a >= 140 && a <= 210 && p >= 40 && p <= 160;
  const consiglio = valido ? consigliaTaglia(capo, a, p, vestire, chi) : null;

  return (
    <div className="trova">
      <button type="button" className="azione" aria-expanded={aperto} aria-controls={id} onClick={() => setAperto((v) => !v)}>
        Trova la tua taglia
      </button>
      <div id={id} className="trova-corpo" hidden={!aperto}>
        <div className="trova-campi">
          <label className="campo">
            <span>Altezza, cm</span>
            <input inputMode="numeric" value={altezza} onChange={(e) => setAltezza(e.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="178" />
          </label>
          <label className="campo">
            <span>Peso, kg</span>
            <input inputMode="numeric" value={peso} onChange={(e) => setPeso(e.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="74" />
          </label>
        </div>
        {capo.genere === "maglia" && (
          <div className="parole" role="radiogroup" aria-label="Per chi">
            {(["donna", "uomo"] as const).map((g) => (
              <button key={g} type="button" role="radio" aria-checked={chi === g} className={`azione${chi === g ? " sottolineata" : ""}`} onClick={() => setChi(g)}>
                {g === "donna" ? "Per lei" : "Per lui"}
              </button>
            ))}
          </div>
        )}
        <div className="parole" role="radiogroup" aria-label="Come lo portate">
          {MODI.map(([m, n]) => (
            <button key={m} type="button" role="radio" aria-checked={vestire === m} className={`azione${vestire === m ? " sottolineata" : ""}`} onClick={() => setVestire(m)}>
              {n}
            </button>
          ))}
        </div>
        <div className="trova-esito" aria-live="polite">
          {consiglio ? (
            <>
              <p>
                <span className="t-s">Vi consigliamo la {consiglio.taglia}.</span>{" "}
                <button type="button" className="azione sottolineata" onClick={() => scegli(consiglio.taglia)}>
                  Scegli la {consiglio.taglia}
                </button>
              </p>
              <p className="piccolo secondario">{consiglio.perche}</p>
            </>
          ) : (
            <p className="piccolo secondario">{altezza || peso ? "Altezza tra 140 e 210 cm, peso tra 40 e 160 kg." : "Due numeri e una parola: la taglia arriva qui."}</p>
          )}
        </div>
      </div>
    </div>
  );
}
