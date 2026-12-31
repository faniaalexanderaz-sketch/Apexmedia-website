"use client";

import Image from "next/image";
import { Motivi } from "@/components/ui/Motivi";
import { Planimetria } from "@/components/ui/Planimetria";
import { Punteggio } from "@/components/ui/Punteggio";
import { AvatarContatto } from "@/components/ui/Avatar";
import { euro, mq, prezzoImmobile } from "@/lib/formato";
import { nomeCompleto, type MatchContatto, type MatchImmobile } from "@/lib/repo";
import { apriContatto, apriImmobile } from "@/lib/ui";

export function MiniaturaImmobile({ i, className }: { i: MatchImmobile["immobile"]; className?: string }) {
  return (
    <span className={`relative block overflow-hidden rounded-[var(--radius-s)] bg-bianco ring-1 ring-linea ${className ?? ""}`}>
      {i.foto[0] ? (
        <Image src={i.foto[0]} alt="" fill sizes="120px" className="object-cover" />
      ) : (
        <Planimetria seme={i.id} locali={i.locali} mq={i.mq} bagni={i.bagni} etichette={false} className="h-full w-full p-1.5" />
      )}
    </span>
  );
}

/** Acquirenti compatibili con un immobile (scheda immobile). */
export function MatchAcquirenti({ lista, vuoto, esiti }: { lista: MatchContatto[]; vuoto: string; esiti?: (id: string) => string | undefined }) {
  if (!lista.length) return <p className="rounded-[var(--radius-m)] border border-dashed border-linea-forte px-4 py-5 text-sm text-carbone-2">{vuoto}</p>;
  return (
    <ul className="divide-y divide-linea rounded-[var(--radius-m)] border border-linea bg-white">
      {lista.map(({ contatto: c, match }) => (
        <li key={c.id}>
          <button onClick={() => apriContatto(c.id)} className="flex w-full items-start gap-3 px-3 py-3 text-left transition-colors hover:bg-nebbia/50">
            <Punteggio valore={match.punteggio} size={42} />
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline gap-2">
                <span className="font-semibold">{nomeCompleto(c)}</span>
                <span className="num text-sm text-carbone-3">fino a {c.criteri!.contratto === "affitto" ? `${euro(c.criteri!.budgetMax)}/mese` : euro(c.criteri!.budgetMax)}</span>
                {esiti?.(c.id) && <span className="chip chip-neutro ml-auto">{esiti(c.id)}</span>}
              </span>
              <span className="mt-1.5 block"><Motivi motivi={match.motivi} compatto /></span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Immobili adatti a un acquirente (scheda contatto). */
export function MatchImmobili({ lista, vuoto }: { lista: MatchImmobile[]; vuoto: string }) {
  if (!lista.length) return <p className="rounded-[var(--radius-m)] border border-dashed border-linea-forte px-4 py-5 text-sm text-carbone-2">{vuoto}</p>;
  return (
    <ul className="divide-y divide-linea rounded-[var(--radius-m)] border border-linea bg-white">
      {lista.map(({ immobile: i, match }) => (
        <li key={i.id}>
          <button onClick={() => apriImmobile(i.id)} className="flex w-full items-start gap-3 px-3 py-3 text-left transition-colors hover:bg-nebbia/50">
            <MiniaturaImmobile i={i} className="h-14 w-20 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-baseline gap-x-2">
                <span className="indirizzo text-[1.02rem]">{i.indirizzo}</span>
                <span className="quartiere text-carbone-2">{i.zona}</span>
              </span>
              <span className="num block text-sm text-carbone-2">{prezzoImmobile(i.prezzo, i.contratto)} · {mq(i.mq)} · {i.locali} locali{i.stato === "inTrattativa" ? " · in trattativa" : ""}</span>
              <span className="mt-1.5 block"><Motivi motivi={match.motivi} compatto max={5} /></span>
            </span>
            <Punteggio valore={match.punteggio} size={42} />
          </button>
        </li>
      ))}
    </ul>
  );
}

export function AvatarRiga({ nome, cognome }: { nome: string; cognome: string }) {
  return <AvatarContatto nome={nome} cognome={cognome} size={28} />;
}
