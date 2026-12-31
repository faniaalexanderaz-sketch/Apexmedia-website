"use client";

import { ArrowCounterClockwise } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDati } from "@/lib/store";
import { resetDemo } from "@/lib/repo";
import { euro } from "@/lib/fiscal/importi";
import { dataBreve, ora } from "@/lib/date";
import { Bottone } from "@/components/ui/Bottone";
import { Modale } from "@/components/ui/Modale";
import { Pastiglia, TitoloPagina, Vuoto } from "@/components/ui/Varie";

export function PaginaImpostazioni() {
  const dati = useDati()!;
  const router = useRouter();
  const [reset, setReset] = useState(false);
  const [filtro, setFiltro] = useState<"tutto" | "annulli">("tutto");
  const n = dati.negozio;
  const log = dati.log.filter((v) => filtro === "tutto" || /annull/i.test(v.azione));

  const dato = (k: string, v: string, mono = false) => (
    <div className="flex gap-3 border-b border-riga py-2 text-[15px] last:border-0">
      <dt className="w-[140px] shrink-0 text-grafite">{k}</dt>
      <dd className={`min-w-0 [overflow-wrap:anywhere] ${mono ? "num" : ""}`}>{v}</dd>
    </div>
  );

  return (
    <>
      <TitoloPagina titolo="Impostazioni" sotto="Dati della bottega, registro delle azioni e azzeramento della demo." />

      <div className="grid gap-8 [&>*]:min-w-0 pag:grid-cols-[minmax(0,1fr)_380px]">
        <section aria-labelledby="registro">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="registro" className="text-[20px] font-bold tracking-[-0.015em] text-inchiostro">Registro delle azioni</h2>
              <p className="text-[14.5px] text-grafite">Chi ha fatto cosa, e quando. Gli annulli dicono anche chi li ha approvati.</p>
            </div>
            <div role="tablist" aria-label="Filtro registro" className="flex gap-1.5">
              {(["tutto", "annulli"] as const).map((f) => (
                <button key={f} role="tab" aria-selected={filtro === f} onClick={() => setFiltro(f)} className={`h-10 rounded-m px-3.5 text-[14.5px] font-medium ${filtro === f ? "bg-inchiostro text-bianco" : "bg-carta-3 hover:bg-riga"}`}>
                  {f === "tutto" ? "Tutto" : "Solo annulli"}
                </button>
              ))}
            </div>
          </div>
          {!log.length ? (
            <Vuoto titolo={filtro === "annulli" ? "Nessuno scontrino annullato." : "Ancora nessuna azione registrata."} testo="Le azioni compaiono qui appena qualcuno annulla uno scontrino, emette una fattura o chiude la giornata." />
          ) : (
            <ol className="divide-y divide-riga border-y border-riga">
              {log.map((v) => (
                <li key={v.id} className="grid grid-cols-[92px_minmax(0,1fr)] gap-x-4 py-2.5 sm:grid-cols-[92px_96px_minmax(0,1fr)]">
                  <span className="num text-[14px] text-grafite">{dataBreve(v.quando.slice(0, 10)).slice(0, 5)} {ora(v.quando)}</span>
                  <span className="max-sm:hidden"><Pastiglia tono={v.chi === "titolare" ? "inchiostro" : "giallo"}>{v.chi}</Pastiglia></span>
                  <span className="min-w-0 text-[15px]">
                    <span className="font-medium">{v.azione}</span>
                    <span className="block text-[14px] text-grafite">{v.dettaglio}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-6">
          <section aria-labelledby="negozio" className="rounded-l bg-bianco p-5 ring-1 ring-riga">
            <h2 id="negozio" className="mb-2 text-[19px] font-bold tracking-[-0.015em] text-inchiostro">La bottega</h2>
            <dl>
              {dato("Ragione sociale", n.ragioneSociale)}
              {dato("Partita IVA", n.piva, true)}
              {dato("Sede", `${n.indirizzo}, ${n.cap} ${n.comune} (${n.provincia})`)}
              {dato("PEC", n.pec)}
              {dato("IBAN", n.iban, true)}
              {dato("Regime fiscale", "RF01 ordinario")}
              {dato("Fondo cassa", euro(n.fondoCassa), true)}
            </dl>
            <p className="mt-3 text-[14px] text-grafite">Attività inventata: partita IVA, IBAN e indirizzi email non sono reali.</p>
          </section>

          <section aria-labelledby="aliquote" className="rounded-l bg-bianco p-5 ring-1 ring-riga">
            <h2 id="aliquote" className="mb-2 text-[19px] font-bold tracking-[-0.015em] text-inchiostro">Aliquote IVA in uso</h2>
            <dl className="text-[15px]">
              {[
                ["4%", "Pane, formaggi, latte, olio, pasta"],
                ["10%", "Salumi, piatti pronti, dolci, conserve"],
                ["22%", "Vini, caffè, cesti regalo, catering"],
                ["N1 / N2.2 / N4", "Spese anticipate, operazioni esenti o non soggette"],
              ].map(([a, d]) => (
                <div key={a} className="flex gap-3 border-b border-riga py-2 last:border-0"><dt className="num w-[110px] shrink-0 font-medium">{a}</dt><dd className="text-grafite">{d}</dd></div>
              ))}
            </dl>
            <p className="mt-3 text-[14px] text-grafite">L&apos;aliquota si cambia sul singolo articolo, da Articoli. Il commercialista conferma quella giusta.</p>
          </section>

          <section aria-labelledby="azzera" className="rounded-l bg-carta-2 p-5 ring-1 ring-riga">
            <h2 id="azzera" className="text-[19px] font-bold tracking-[-0.015em] text-inchiostro">Azzera la demo</h2>
            <p className="mt-1 text-[14.5px] text-grafite">Torna ai dati di partenza: tre mesi di vendite, 25 clienti e 40 fatture. Quello che hai fatto finora sparisce.</p>
            <Bottone className="mt-3" variante="pericolo" taglia="l" icona={<ArrowCounterClockwise size={19} />} onClick={() => setReset(true)}>Azzera la demo</Bottone>
          </section>
        </div>
      </div>

      <Modale
        aperta={reset}
        chiudi={() => setReset(false)}
        titolo="Azzerare la demo?"
        piede={<><Bottone variante="quieto" taglia="l" onClick={() => setReset(false)}>Annulla</Bottone><Bottone variante="pericolo" taglia="l" onClick={() => { resetDemo(); setReset(false); router.push("/cassa"); }}>Sì, azzera</Bottone></>}
      >
        <p className="text-[16px]">Scontrini, fatture, clienti e articoli tornano come all&apos;inizio. Resti dentro come titolare.</p>
      </Modale>
    </>
  );
}
