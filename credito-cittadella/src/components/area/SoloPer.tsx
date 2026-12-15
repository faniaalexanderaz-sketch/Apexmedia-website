"use client";

import Link from "next/link";
import type { IdProfilo } from "@data/area";
import { useConto } from "@/lib/area/store";

/** Mostra la pagina solo al profilo giusto (mutuo: privato, impresa: azienda). */
export function SoloPer({ profilo, children }: { profilo: IdProfilo; children: React.ReactNode }) {
  const conto = useConto();
  if (!conto) return null;
  if (conto.profilo.id !== profilo)
    return (
      <div className="mx-auto max-w-xl">
        <h1 className="titolo-2">Pagina non disponibile</h1>
        <p className="mt-3">Questa sezione è del cliente demo {profilo === "privato" ? "privato" : "impresa"}. Esci e rientra con l&apos;altro profilo per vederla.</p>
        <Link href="/area-clienti/home" className="btn btn-primario mt-6">Torna alla home</Link>
      </div>
    );
  return <>{children}</>;
}
