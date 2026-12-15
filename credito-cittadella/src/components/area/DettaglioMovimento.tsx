"use client";

import { CATEGORIE, type Categoria } from "@data/area";
import type { Movimento } from "@/lib/area/movimenti";
import { useArea } from "@/lib/area/store";
import { dataLunga } from "@/lib/tempo";
import { Dialogo } from "./Dialogo";
import { IconaCategoria } from "./IconaCategoria";
import { Importo } from "./Importo";

/** Cassetto con il dettaglio: data contabile e valuta, descrizione completa, categoria modificabile. */
export function DettaglioMovimento({ m, chiudi, categorie }: { m: Movimento | null; chiudi: () => void; categorie: Categoria[] }) {
  const cambia = useArea((s) => s.cambiaCategoria);
  return (
    <Dialogo aperto={!!m} chiudi={chiudi} titolo="Dettaglio del movimento" lato>
      {m && (
        <div className="pt-6">
          <p className="occhiello">Dettaglio del movimento</p>
          <h2 className="titolo-2 mt-3 text-[1.7rem]">{m.descrizione}</h2>
          <p className={`mt-4 font-serif text-[2.4rem] ${m.importo > 0 ? "text-salvia-testo" : "text-notte"}`}>
            <Importo c={m.importo} segno />
          </p>
          <dl className="mt-6 divide-y divide-pietra border-y border-pietra text-[1rem]">
            <div className="grid grid-cols-[9rem_1fr] gap-3 py-3">
              <dt className="text-muto">Data contabile</dt>
              <dd className="cifre font-semibold">{dataLunga(m.data)}</dd>
            </div>
            <div className="grid grid-cols-[9rem_1fr] gap-3 py-3">
              <dt className="text-muto">Data valuta</dt>
              <dd className="cifre font-semibold">{dataLunga(m.valuta)}</dd>
            </div>
            <div className="grid grid-cols-[9rem_1fr] gap-3 py-3">
              <dt className="text-muto">Descrizione</dt>
              <dd>{m.dettaglio}</dd>
            </div>
            {m.strumento && (
              <div className="grid grid-cols-[9rem_1fr] gap-3 py-3">
                <dt className="text-muto">Strumento</dt>
                <dd>{m.strumento}</dd>
              </div>
            )}
            {m.commissione ? (
              <div className="grid grid-cols-[9rem_1fr] gap-3 py-3">
                <dt className="text-muto">Commissione</dt>
                <dd>
                  <Importo c={-m.commissione} />
                </dd>
              </div>
            ) : null}
            <div className="grid grid-cols-[9rem_1fr] gap-3 py-3">
              <dt className="text-muto">Riferimento</dt>
              <dd className="cifre break-all text-muto">{m.id.toUpperCase().slice(0, 22)}</dd>
            </div>
          </dl>
          <label htmlFor="cat-mov" className="etichetta mt-6">
            Categoria
          </label>
          <div className="flex items-center gap-3">
            <IconaCategoria c={m.categoria} className="h-7 w-7 text-ottone-testo" />
            <select
              id="cat-mov"
              className="campo"
              value={m.categoria}
              onChange={(e) => {
                cambia(m.id, e.target.value as Categoria);
              }}
            >
              {categorie.map((c) => (
                <option key={c} value={c}>
                  {CATEGORIE[c].nome}
                </option>
              ))}
            </select>
          </div>
          <p className="mt-2 aiuto">La categoria cambiata resta salvata e aggiorna il grafico delle uscite.</p>
        </div>
      )}
    </Dialogo>
  );
}
