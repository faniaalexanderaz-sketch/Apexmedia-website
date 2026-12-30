"use client";

import { useStato } from "./Stato";

const RIGHE = [
  { g: "Lunedì", d: [1], o: "8:30 – 19:30" },
  { g: "Martedì", d: [2], o: "8:30 – 19:30" },
  { g: "Mercoledì", d: [3], o: "8:30 – 19:30" },
  { g: "Giovedì", d: [4], o: "8:30 – 19:30" },
  { g: "Venerdì", d: [5], o: "8:30 – 19:30" },
  { g: "Sabato", d: [6], o: "9:00 – 13:00" },
  { g: "Domenica", d: [0], o: "chiuso" },
];

export function OrariTabella() {
  const { ora } = useStato();
  return (
    <table className="orari">
      <caption className="sr">Orari di apertura</caption>
      <tbody>
        {RIGHE.map((r) => {
          const oggi = ora && r.d.includes(ora.giorno);
          return (
            <tr key={r.g} data-oggi={oggi ? "" : undefined}>
              <th scope="row">
                {r.g}
                {oggi && <span className="oggi"> oggi</span>}
              </th>
              <td>{r.o}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
