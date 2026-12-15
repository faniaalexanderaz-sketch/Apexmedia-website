"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, Plus } from "@phosphor-icons/react";
import { parcellaDa, PARCELLE } from "@data/parcelle";
import { vinoDa } from "@data/vini";
import { Bottiglia } from "../Bottiglia";
import { euro } from "@/lib/soldi";
import { aggiungiBottiglia } from "@/lib/vola";

export function SchedaParcella({ id, onPrecedente, onSuccessiva }: { id: string; onPrecedente: () => void; onSuccessiva: () => void }) {
  const p = parcellaDa(id)!;
  const v = vinoDa(p.vino)!;
  const numero = PARCELLE.findIndex((x) => x.id === id) + 1;
  const anni = new Date().getFullYear() - p.impianto;
  const bottiglia = useRef<HTMLDivElement>(null);

  return (
    <div key={id} className="scheda-entra p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <p className="occhiello text-rosso">
          Parcella <span className="num">{numero}</span> di 8
        </p>
        <div className="flex gap-1">
          <button type="button" className="btn-icona" onClick={onPrecedente} aria-label="Parcella precedente">
            <ArrowLeft size={18} weight="light" aria-hidden />
          </button>
          <button type="button" className="btn-icona" onClick={onSuccessiva} aria-label="Parcella successiva">
            <ArrowRight size={18} weight="light" aria-hidden />
          </button>
        </div>
      </div>
      <h3 className="titolo t-l mt-4">{p.nome}</h3>
      {p.detto && <p className="matita mt-1">in cascina la chiamano {p.detto}</p>}

      <dl className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-[var(--linea)] pt-5 text-[0.9375rem]">
        {[
          ["Vitigno", p.vitigno],
          ["Esposizione", p.esposizione],
          ["Altitudine", `${p.quota[0]}–${p.quota[1]} m`],
          ["Età delle viti", `${anni} anni (dal ${p.impianto})`],
          ["Superficie", `${p.ettari.toLocaleString("it-IT")} ha`],
          ["Allevamento", p.allevamento],
        ].map(([k, val]) => (
          <div key={k}>
            <dt className="text-[0.75rem] tracking-[0.08em] text-inchiostro-2 uppercase">{k}</dt>
            <dd className="num mt-0.5">{val}</dd>
          </div>
        ))}
        <div className="col-span-2">
          <dt className="text-[0.75rem] tracking-[0.08em] text-inchiostro-2 uppercase">Terreno</dt>
          <dd className="mt-0.5">{p.terreno}</dd>
        </div>
      </dl>
      <p className="matita mt-5 border-l border-[var(--linea-forte)] pl-4">{p.nota}</p>

      <div className="mt-7 flex gap-5 border-t border-[var(--linea)] pt-6">
        <div ref={bottiglia} className="ruota w-16 flex-none">
          <Bottiglia vino={v} id={`scheda-${id}`} className="h-44 w-auto" />
        </div>
        <div className="min-w-0">
          <p className="occhiello text-inchiostro-2">Il vino che ne nasce</p>
          <p className="titolo t-m mt-2">
            {v.breve} <span className="annata">{v.annata}</span>
          </p>
          <p className="mt-1 text-[0.9375rem] text-inchiostro-2">{v.riga}</p>
          <p className="num mt-3 text-[1.125rem] font-medium">{euro(v.prezzo)}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button type="button" className="btn btn-rosso btn-piccolo" onClick={() => aggiungiBottiglia(v.slug, bottiglia.current?.querySelector("svg"))}>
              <Plus size={16} weight="light" aria-hidden /> Aggiungi al carrello
            </button>
            <Link href={`/vini/${v.slug}`} className="link inline-flex min-h-11 items-center text-[0.9375rem]">
              Scheda del vino
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
