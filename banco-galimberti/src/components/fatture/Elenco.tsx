"use client";

import { Plus } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Bottone } from "@/components/ui/Bottone";
import { Pastiglia, TitoloPagina, Vuoto } from "@/components/ui/Varie";
import { cifre, euro } from "@/lib/fiscal/importi";
import { dataBreve, oggi, piuGiorni } from "@/lib/date";
import { contoFattura, numeroLeggibile, STATI_SDI, statoIncasso, totaliFatture } from "@/lib/documenti/fattura";
import { getCliente, nuovaBozza } from "@/lib/repo";
import { useDati } from "@/lib/store";
import type { Fattura } from "@/lib/tipi";

const FILTRI = [
  { id: "tutte", nome: "Tutte" },
  { id: "aperte", nome: "Da incassare" },
  { id: "scadute", nome: "Scadute" },
  { id: "pagate", nome: "Pagate" },
  { id: "problemi", nome: "Scarti e mancate consegne" },
  { id: "bozze", nome: "Bozze" },
] as const;
type Filtro = (typeof FILTRI)[number]["id"];

const PERIODI = [
  { id: "mese", nome: "Questo mese" },
  { id: "scorso", nome: "Mese scorso" },
  { id: "tre", nome: "Ultimi 3 mesi" },
  { id: "anno", nome: "Quest'anno" },
  { id: "tutto", nome: "Sempre" },
] as const;
type Periodo = (typeof PERIODI)[number]["id"];

function nelPeriodo(f: Fattura, p: Periodo) {
  const o = oggi();
  if (p === "tutto") return true;
  if (p === "mese") return f.data.slice(0, 7) === o.slice(0, 7);
  if (p === "scorso") {
    const d = new Date(Number(o.slice(0, 4)), Number(o.slice(5, 7)) - 2, 15);
    return f.data.slice(0, 7) === `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  }
  if (p === "tre") return f.data >= piuGiorni(o, -92);
  return f.data.slice(0, 4) === o.slice(0, 4);
}

const VUOTI: Record<Filtro, string> = {
  tutte: "Nessuna fattura in questo periodo.",
  aperte: "Nessuna fattura da incassare. Raro, goditelo.",
  scadute: "Nessuna fattura scaduta. I clienti pagano puntuali.",
  pagate: "Ancora nessuna fattura pagata in questo periodo.",
  problemi: "Nessuno scarto e nessuna mancata consegna. Lo SdI è contento.",
  bozze: "Nessuna bozza in sospeso.",
};

export function ElencoFatture() {
  const dati = useDati()!;
  const router = useRouter();
  const [filtro, setFiltro] = useState<Filtro>("tutte");
  const [periodo, setPeriodo] = useState<Periodo>("tre");

  const nelP = useMemo(() => dati.fatture.filter((f) => f.stato === "bozza" || nelPeriodo(f, periodo)), [dati.fatture, periodo]);
  const elenco = useMemo(() => {
    const l = nelP.filter((f) => {
      const inc = statoIncasso(f);
      if (filtro === "aperte") return inc === "da incassare" || inc === "scaduta";
      if (filtro === "scadute") return inc === "scaduta";
      if (filtro === "pagate") return inc === "pagata";
      if (filtro === "problemi") return f.stato === "scartata" || f.stato === "mancata";
      if (filtro === "bozze") return f.stato === "bozza";
      return true;
    });
    return l.sort((a, b) => (a.numero === null ? -1 : b.numero === null ? 1 : b.data.localeCompare(a.data) || (b.numero ?? 0) - (a.numero ?? 0)));
  }, [nelP, filtro]);

  // Totali delle fatture del periodo, al netto delle note di credito: emesso = incassato + da incassare.
  const t = totaliFatture(nelP, dati.fatture);
  const { emesso, incassato, daIncassare, scaduto } = t;

  const nuova = () => router.push(`/fatture/${nuovaBozza()}`);
  const conta = (id: Filtro) =>
    id === "problemi" ? nelP.filter((f) => f.stato === "scartata" || f.stato === "mancata").length : id === "bozze" ? nelP.filter((f) => f.stato === "bozza").length : null;

  return (
    <>
      <TitoloPagina titolo="Fatture" sotto="Elettroniche verso i clienti business. Invio allo SdI simulato." azioni={<Bottone variante="primario" taglia="l" icona={<Plus size={20} />} onClick={nuova}>Nuova fattura</Bottone>} />

      <dl className="grid grid-cols-2 overflow-hidden rounded-l bg-bianco ring-1 ring-riga md:grid-cols-4">
        {[
          { n: "Emesso", v: emesso, nota: `${PERIODI.find((p) => p.id === periodo)!.nome.toLowerCase()}, note di credito tolte` },
          { n: "Incassato", v: incassato, nota: "nello stesso periodo", col: "text-verde" },
          { n: "Da incassare", v: daIncassare, nota: `${t.aperte} ${t.aperte === 1 ? "fattura aperta" : "fatture aperte"}`, col: "text-inchiostro", ev: true },
          { n: "Di cui scaduto", v: scaduto, nota: scaduto ? `${t.scadute} da sollecitare` : "niente in ritardo", col: scaduto ? "text-rosso-testo" : "text-grafite" },
        ].map((k, i) => (
          <div key={k.n} className={`px-4 py-4 ${i ? "border-l border-riga" : ""} ${i === 2 ? "max-md:border-l-0 max-md:border-t" : ""} ${i === 3 ? "max-md:border-t" : ""}`}>
            <dt className="occhiello">{k.n}</dt>
            <dd className={`num mt-1 text-[22px] font-semibold md:text-[26px] ${k.col ?? "text-nero"}`}>
              <span className={k.ev ? "evidenzia" : ""}>{euro(k.v)}</span>
            </dd>
            <dd className="text-[12.5px] text-grafite">{k.nota}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="Stato" className="flex flex-wrap gap-1.5">
          {FILTRI.map((x) => (
            <button key={x.id} role="tab" aria-selected={filtro === x.id} onClick={() => setFiltro(x.id)} className={`h-10 rounded-full px-3.5 text-[13.5px] font-medium ${filtro === x.id ? "bg-inchiostro text-bianco" : "bg-carta-3 text-nero hover:bg-riga"}`}>
              {x.nome}
              {conta(x.id) ? <span className="num ml-1.5 opacity-75">{conta(x.id)}</span> : null}
            </button>
          ))}
        </div>
        <label className="ml-auto flex items-center gap-2 text-[13.5px] text-grafite">
          Periodo
          <select value={periodo} onChange={(e) => setPeriodo(e.target.value as Periodo)} className="h-10 rounded-m bg-bianco px-2.5 text-nero ring-1 ring-inset ring-riga-forte">
            {PERIODI.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-4">
        {elenco.length ? (
          <>
            {/* Tabella (tablet e desktop) */}
            <table className="registro hidden w-full text-[14px] md:table">
              <thead>
                <tr className="border-b-[1.5px] border-inchiostro text-left text-[12px] uppercase tracking-[0.06em] text-grafite">
                  <th className="h-11 font-medium">Numero</th>
                  <th className="font-medium">Data</th>
                  <th className="font-medium">Cliente</th>
                  <th className="font-medium">SdI</th>
                  <th className="font-medium">Incasso</th>
                  <th className="text-right font-medium">Totale €</th>
                </tr>
              </thead>
              <tbody>
                {elenco.map((f) => {
                  const inc = statoIncasso(f);
                  return (
                    <tr key={f.id} className="h-11 cursor-pointer hover:bg-giallo-velo/50" onClick={() => router.push(`/fatture/${f.id}`)}>
                      <td>
                        <Link href={`/fatture/${f.id}`} className="num font-medium text-inchiostro hover:underline" onClick={(e) => e.stopPropagation()}>
                          {numeroLeggibile(f)}
                        </Link>
                        {f.tipo === "TD04" && <span className="ml-2 text-[12px] text-bordeaux">nota di credito</span>}
                      </td>
                      <td className="num text-grafite">{dataBreve(f.data)}</td>
                      <td className="max-w-[280px] truncate">{getCliente(dati, f.clienteId)?.ragioneSociale ?? <span className="text-grafite">Cliente da scegliere</span>}</td>
                      <td><Pastiglia tono={STATI_SDI[f.stato].tono}>{STATI_SDI[f.stato].nome}</Pastiglia></td>
                      <td className="text-[13px]">
                        {inc === "pagata" && <span className="text-verde">Pagata {dataBreve(f.incasso!.data)}</span>}
                        {inc === "da incassare" && <span>entro il <span className="num">{dataBreve(f.scadenza)}</span></span>}
                        {inc === "scaduta" && <span className="font-medium text-rosso-testo">scaduta il <span className="num">{dataBreve(f.scadenza)}</span></span>}
                        {inc === "non dovuta" && <span className="text-grafite">—</span>}
                      </td>
                      <td className={`num text-right font-medium ${f.tipo === "TD04" ? "text-bordeaux" : ""}`}>{f.tipo === "TD04" ? "−" : ""}{cifre(contoFattura(f).totale)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {/* Lista (telefono) */}
            <ul className="grid gap-2 md:hidden">
              {elenco.map((f) => {
                const inc = statoIncasso(f);
                return (
                  <li key={f.id}>
                    <Link href={`/fatture/${f.id}`} className="block rounded-l bg-bianco p-4 ring-1 ring-riga active:bg-carta-2">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="num font-semibold text-inchiostro">{numeroLeggibile(f)}</span>
                        <span className="num text-[17px] font-semibold">{f.tipo === "TD04" ? "−" : ""}{euro(contoFattura(f).totale)}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-[14.5px]">{getCliente(dati, f.clienteId)?.ragioneSociale ?? "Cliente da scegliere"}</span>
                      <span className="mt-2 flex flex-wrap items-center gap-2 text-[12.5px] text-grafite">
                        <Pastiglia tono={STATI_SDI[f.stato].tono}>{STATI_SDI[f.stato].nome}</Pastiglia>
                        {inc === "scaduta" && <Pastiglia tono="rosso">Scaduta</Pastiglia>}
                        {inc === "pagata" && <Pastiglia tono="verde">Pagata</Pastiglia>}
                        <span className="num">{dataBreve(f.data)}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <Vuoto titolo={VUOTI[filtro]} testo={filtro === "bozze" || filtro === "tutte" ? "Una fattura nuova parte da qui, oppure da uno scontrino in cassa." : undefined} azione={filtro === "bozze" || filtro === "tutte" ? <Bottone variante="primario" onClick={nuova} icona={<Plus size={18} />}>Nuova fattura</Bottone> : undefined} />
        )}
      </div>
    </>
  );
}
