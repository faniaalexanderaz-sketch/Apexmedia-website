"use client";

import { Barcode, MagnifyingGlass, Scales, X } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { REPARTI } from "@/data/catalogo";
import { prezzoEtichetta } from "./PesoModale";
import type { Articolo, IdReparto } from "@/lib/tipi";

export function Catalogo({ articoli, scegli, onCodice, ricerca, setRicerca }: { articoli: Articolo[]; scegli: (a: Articolo) => void; onCodice: (ean: string) => void; ricerca: string; setRicerca: (s: string) => void }) {
  const [reparto, setReparto] = useState<IdReparto>("salumeria");
  const q = ricerca.trim().toLowerCase();
  const elenco = useMemo(() => {
    const attivi = articoli.filter((a) => a.attivo);
    if (q) return attivi.filter((a) => a.nome.toLowerCase().includes(q) || a.codice.toLowerCase().includes(q) || a.ean.startsWith(q));
    return attivi.filter((a) => a.reparto === reparto);
  }, [articoli, q, reparto]);
  const rep = (id: IdReparto) => REPARTI.find((r) => r.id === id)!;
  const esempio = articoli.find((a) => a.nome.startsWith("Barbera"))?.ean;

  return (
    <section aria-label="Articoli" className="flex h-full min-h-0 flex-col">
      <div className="px-4 pt-4">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (/^\d{8,13}$/.test(q)) onCodice(q);
            else if (elenco.length === 1) {
              scegli(elenco[0]);
              setRicerca("");
            }
          }}
          className="relative"
        >
          <MagnifyingGlass size={20} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-grafite" />
          <input
            id="ricerca-articoli"
            value={ricerca}
            onChange={(e) => setRicerca(e.target.value)}
            placeholder="Cerca articolo o codice a barre"
            aria-label="Cerca un articolo o digita il codice a barre e premi Invio"
            className="h-14 w-full rounded-l bg-bianco pl-11 pr-28 text-[16px] ring-1 ring-inset ring-riga-forte outline-none placeholder:text-grafite/80 focus:ring-2 focus:ring-inchiostro"
          />
          {ricerca ? (
            <button type="button" onClick={() => setRicerca("")} className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-m text-grafite hover:bg-carta-3" aria-label="Svuota la ricerca">
              <X size={18} />
            </button>
          ) : (
            esempio && (
              <button type="button" onClick={() => onCodice(esempio)} className="absolute right-2 top-1/2 flex h-10 -translate-y-1/2 items-center gap-1.5 rounded-m px-2.5 text-[12.5px] text-inchiostro hover:bg-inchiostro-velo" title="Simula la lettura di un codice a barre">
                <Barcode size={20} /> Prova
              </button>
            )
          )}
        </form>
      </div>

      {!q && (
        <div role="tablist" aria-label="Reparti" className="grid grid-cols-3 gap-2 px-4 pt-3 largo:grid-cols-6">
          {REPARTI.map((r) => {
            const on = r.id === reparto;
            return (
              <button
                key={r.id}
                role="tab"
                aria-selected={on}
                onClick={() => setReparto(r.id)}
                className={`relative flex h-14 items-center justify-center rounded-l text-[15px] font-semibold transition-[box-shadow,transform] ${on ? "shadow-[inset_0_0_0_2.5px_var(--color-inchiostro)]" : "hover:shadow-[inset_0_0_0_1.5px_var(--color-riga-forte)]"}`}
                style={{ background: r.colore, color: r.inchiostro }}
              >
                {r.nome}
              </button>
            );
          })}
        </div>
      )}
      {q && (
        <p className="px-4 pt-3 text-[13.5px] text-grafite" aria-live="polite">
          {elenco.length ? `${elenco.length} articoli per "${ricerca}"` : `Nessun articolo per "${ricerca}". Prova con una parola sola, es. "crudo".`}
        </p>
      )}

      <ul className="scrollbar-sottile mt-3 grid min-h-0 flex-1 auto-rows-min grid-cols-2 gap-2 overflow-y-auto px-4 pb-4 sm:grid-cols-3 ampio:grid-cols-4">
        {elenco.map((a) => {
          const r = rep(a.reparto);
          const p = prezzoEtichetta(a);
          const basso = a.scorta <= a.scortaMinima;
          return (
            <li key={a.id}>
              <button
                onClick={() => scegli(a)}
                className="group flex h-full min-h-[96px] w-full flex-col justify-between rounded-l bg-bianco p-3 text-left ring-1 ring-inset ring-riga transition-[box-shadow,transform] hover:ring-riga-forte active:translate-y-px active:ring-2 active:ring-inchiostro"
                style={{ borderLeft: `6px solid ${r.colore}` }}
              >
                <span className="flex items-start justify-between gap-1.5">
                  <span className="line-clamp-3 text-[14px] font-medium leading-[1.25] banco:text-[14.5px] banco:leading-snug text-nero">{a.nome}</span>
                  {a.unita === "peso" && <Scales size={17} className="mt-0.5 shrink-0 text-grafite" aria-label="a peso" />}
                </span>
                <span className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="whitespace-nowrap">
                    <span className="num text-[17px] font-semibold text-inchiostro">{p.valore}</span>
                    <span className="ml-1 text-[12px] text-grafite">{p.unita}</span>
                  </span>
                  {basso && <span className="whitespace-nowrap rounded-full bg-giallo-velo px-1.5 text-[11px] font-medium text-[#6B5410]">in esaurimento</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
