"use client";

import { CATEGORIE } from "@data/area";
import type { Movimento } from "@/lib/area/movimenti";
import { dataBreve } from "@/lib/tempo";
import { IconaCategoria } from "./IconaCategoria";
import { Importo } from "./Importo";

/** Una riga di movimento: tocco o Invio aprono il dettaglio. */
export function RigaMovimento({ m, apri }: { m: Movimento; apri?: (m: Movimento) => void }) {
  const entrata = m.importo > 0;
  const contenuto = (
    <>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-pietra-2 bg-carta text-notte">
        <IconaCategoria c={m.categoria} className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate font-semibold text-notte">{m.descrizione}</span>
        <span className="block truncate text-[0.9rem] text-muto">
          {CATEGORIE[m.categoria].nome} · <span className="cifre">{dataBreve(m.data)}</span>
          {m.stato === "programmato" && " · programmato"}
        </span>
      </span>
      <Importo c={m.importo} segno className={`shrink-0 text-right font-semibold ${entrata ? "text-salvia-testo" : "text-grafite"}`} />
    </>
  );
  return apri ? (
    <button type="button" onClick={() => apri(m)} className="flex w-full items-center gap-4 rounded-[4px] px-2 py-3 hover:bg-carta" aria-label={`${m.descrizione}, ${dataBreve(m.data)}: apri il dettaglio`}>
      {contenuto}
    </button>
  ) : (
    <div className="flex items-center gap-4 px-2 py-3">{contenuto}</div>
  );
}
