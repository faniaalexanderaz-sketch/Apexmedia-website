"use client";

import { ORARI, type Giorno } from "@/lib/dati";
import { adesso, giornoSettimana, MESI, ORARI_TURNO, prossimiTurni } from "@/lib/orari";
import { useOra } from "../useOra";

const RIGHE: { giorni: Giorno[]; etichetta: string }[] = [
  { giorni: [1, 2, 3, 4, 5], etichetta: "Lunedì – venerdì" },
  { giorni: [6], etichetta: "Sabato" },
  { giorni: [0], etichetta: "Domenica" },
];

export function Orari() {
  const ora = useOra();
  const oggi = ora ? giornoSettimana(adesso(ora).data) : null;
  const turni = ora ? prossimiTurni(3, ora) : [];

  return (
    <div className="orari">
      <h3 className="mini-titolo">Orari</h3>
      <table className="tabella-orari">
        <caption className="sr-only">Orari di apertura settimanali</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Giorni</th>
            <th scope="col">Mattina</th>
            <th scope="col">Pomeriggio</th>
          </tr>
        </thead>
        <tbody>
          {RIGHE.map((r) => {
            const f = ORARI[r.giorni[0]];
            const eOggi = oggi !== null && r.giorni.includes(oggi);
            return (
              <tr key={r.etichetta} className={eOggi ? "oggi" : undefined} aria-current={eOggi ? "date" : undefined}>
                <th scope="row">
                  {r.etichetta}
                  {eOggi && <span className="oggi-tag">oggi</span>}
                </th>
                {f.length ? (
                  <>
                    <td>
                      {f[0].da} – {f[0].a}
                    </td>
                    <td>
                      {f[1].da} – {f[1].a}
                    </td>
                  </>
                ) : (
                  <td colSpan={2}>Chiusa, tranne i turni</td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="orari-nota">Pausa pranzo sempre dalle 12:30. Il 24 e il 31 dicembre chiudiamo alle 12:30.</p>

      <h3 className="mini-titolo">Prossimi turni festivi</h3>
      <ul className="turni" aria-live="polite">
        {turni.length
          ? turni.map((t) => (
              <li key={`${t.m}-${t.d}`}>
                <span className="turno-data">
                  Domenica {t.d} {MESI[t.m - 1]}
                </span>
                <span>
                  {ORARI_TURNO[0].da} – {ORARI_TURNO[0].a}, {ORARI_TURNO[1].da} – {ORARI_TURNO[1].a}
                </span>
              </li>
            ))
          : [0, 1, 2].map((i) => <li key={i} className="turno-vuoto" aria-hidden />)}
      </ul>
      <p className="orari-nota">
        Una domenica ogni quattro, a rotazione con le farmacie del centro. Di notte: la farmacia di turno è indicata sul
        cartello in vetrina.
      </p>
    </div>
  );
}
