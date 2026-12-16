"use client";
import { useMemo } from "react";
import { FASCE } from "@data/revisione";
import { giorniAperti } from "@/lib/ics";

const GG = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

/** Giorni di apertura (mar–sab) e fasce orarie; il sabato solo mattina. Alcune fasce sono già prese (demo). */
export function Calendario({ giorno, fascia, onGiorno, onFascia }: { giorno: string; fascia: string; onGiorno: (g: string) => void; onFascia: (f: string) => void }) {
  const giorni = useMemo(() => giorniAperti(12), []);
  const scelto = giorni.find((d) => d.toISOString() === giorno);
  const fasce = scelto ? FASCE.filter((f) => !(scelto.getDay() === 6 && parseInt(f) >= 15)) : [];
  const occupata = (f: string) => !!scelto && (scelto.getDate() * 7 + parseInt(f)) % 4 === 0;
  return (
    <div className="calendario">
      <div className="giorni" role="group" aria-label="Giorno">
        {giorni.map((d) => (
          <button key={d.toISOString()} type="button" aria-pressed={giorno === d.toISOString()} onClick={() => onGiorno(d.toISOString())}>
            <span className="mono">{GG[d.getDay()]}</span>
            <span className="cifre" style={{ fontSize: 20 }}>{d.getDate()}</span>
            <span className="mono">{MESI[d.getMonth()]}</span>
          </button>
        ))}
      </div>
      {scelto && (
        <div className="fasce" role="group" aria-label="Ora" style={{ marginTop: 14 }}>
          {fasce.map((f) => (
            <button key={f} type="button" className="cifre" aria-pressed={fascia === f} disabled={occupata(f)} onClick={() => onFascia(f)}>
              {f}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function dataOra(giorno: string, fascia: string) {
  const d = new Date(giorno);
  const [h, m] = fascia.split(":").map(Number);
  d.setHours(h, m, 0, 0);
  return d;
}
export const dataLunga = (d: Date) => d.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" });
