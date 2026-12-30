"use client";

import { useOra } from "@/lib/modo";

/** Tabella degli orari con la riga di oggi evidenziata. */
export function OrariOggi({ righe }: { righe: { giorni: string; ore: string; nota: string }[] }) {
  const o = useOra();
  const g = o?.giorno;
  const oggi = g === undefined ? -1 : g === 0 ? 2 : g >= 5 ? 1 : 0;
  return (
    <table className="orari">
      <caption className="sr-only">Orari di apertura</caption>
      <tbody>
        {righe.map((r, i) => (
          <tr key={r.giorni} className={i === oggi ? "oggi" : ""}>
            <th scope="row">
              {r.giorni}
              {i === oggi && <span className="orari-oggi">oggi</span>}
            </th>
            <td>
              <span className="orari-ore">{r.ore}</span>
              <span className="orari-nota">{r.nota}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
