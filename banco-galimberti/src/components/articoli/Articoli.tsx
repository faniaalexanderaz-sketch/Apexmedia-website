"use client";

import { MagnifyingGlass, Plus, Scales, WarningCircle } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { useDati } from "@/lib/store";
import { nuovoId, salvaArticolo } from "@/lib/repo";
import { REPARTI } from "@/data/catalogo";
import { cifre, kg } from "@/lib/fiscal/importi";
import type { Aliquota, Articolo, IdReparto, Unita } from "@/lib/tipi";
import { Bottone } from "@/components/ui/Bottone";
import { Campo, Scelta } from "@/components/ui/Campo";
import { Modale } from "@/components/ui/Modale";
import { Pastiglia, TitoloPagina, Vuoto } from "@/components/ui/Varie";
import { InputEuro } from "@/components/fatture/Input";

const nettoDi = (a: Pick<Articolo, "prezzo" | "aliquota">) => Math.round((a.prezzo * 100) / (100 + a.aliquota));
const margineDi = (a: Articolo) => {
  const n = nettoDi(a);
  return n > 0 ? (n - a.costo) / n : 0;
};
export const inEsaurimento = (a: Articolo) => a.attivo && a.scorta <= a.scortaMinima;
const scortaLeggibile = (a: Articolo, q = a.scorta) => (a.unita === "peso" ? kg(q).replace(/,?0+ kg$/, " kg").replace(/,$/, "") : `${q} pz`);
const perc = (x: number) => `${new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0 }).format(x * 100)}%`;

export function PaginaArticoli() {
  const dati = useDati()!;
  const [reparto, setReparto] = useState<IdReparto | "tutti">("tutti");
  const [q, setQ] = useState("");
  const [soloBassi, setSoloBassi] = useState(false);
  const [aperto, setAperto] = useState<Articolo | null>(null);

  const bassi = dati.articoli.filter(inEsaurimento);
  const elenco = useMemo(() => {
    const s = q.trim().toLowerCase();
    return dati.articoli
      .filter((a) => (reparto === "tutti" || a.reparto === reparto) && (!soloBassi || inEsaurimento(a)) && (!s || a.nome.toLowerCase().includes(s) || a.codice.toLowerCase().includes(s) || a.ean.includes(s)))
      .sort((a, b) => REPARTI.findIndex((r) => r.id === a.reparto) - REPARTI.findIndex((r) => r.id === b.reparto) || a.codice.localeCompare(b.codice));
  }, [dati.articoli, reparto, q, soloBassi]);

  const nuovo = (): Articolo => {
    const rep = reparto === "tutti" ? "dispensa" : reparto;
    const sigla = REPARTI.find((r) => r.id === rep)!.sigla;
    const n = dati.articoli.filter((a) => a.reparto === rep).length + 1;
    return { id: "", codice: `${sigla}-${String(n).padStart(3, "0")}`, ean: "", nome: "", reparto: rep, unita: "pezzo", prezzo: 0, costo: 0, aliquota: 10, scorta: 0, scortaMinima: 0, attivo: true };
  };

  return (
    <>
      <TitoloPagina
        titolo="Articoli"
        sotto={`${dati.articoli.length} articoli in sei reparti. Prezzi al pubblico IVA inclusa.`}
        azioni={<Bottone variante="primario" taglia="l" icona={<Plus size={20} />} onClick={() => setAperto(nuovo())}>Nuovo articolo</Bottone>}
      />

      {bassi.length > 0 && (
        <button onClick={() => setSoloBassi((v) => !v)} className="mb-5 flex w-full items-center gap-3 rounded-l bg-giallo-velo px-4 py-3 text-left text-[14.5px] text-[#4F3E0B] ring-1 ring-[#E9D46B]">
          <WarningCircle size={22} weight="fill" className="shrink-0 text-[#8A6D12]" />
          <span className="flex-1">
            <strong className="font-semibold">{bassi.length} {bassi.length === 1 ? "articolo è" : "articoli sono"} sotto la scorta minima</strong>: {bassi.slice(0, 3).map((a) => a.nome).join(", ")}{bassi.length > 3 ? "…" : "."}
          </span>
          <span className="shrink-0 font-medium underline">{soloBassi ? "Mostra tutti" : "Mostra solo questi"}</span>
        </button>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label="Reparto" className="flex flex-wrap gap-1.5">
          {[{ id: "tutti" as const, nome: "Tutti" }, ...REPARTI].map((r) => (
            <button key={r.id} role="tab" aria-selected={reparto === r.id} onClick={() => setReparto(r.id)} className={`h-10 rounded-full px-3.5 text-[13.5px] font-medium ${reparto === r.id ? "bg-inchiostro text-bianco" : "bg-carta-3 text-nero hover:bg-riga"}`}>
              {r.nome}
            </button>
          ))}
        </div>
        <label className="relative ml-auto min-w-[220px] flex-1 md:max-w-[320px]">
          <span className="sr-only">Cerca articolo</span>
          <MagnifyingGlass size={19} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-grafite" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome, codice o EAN" className="h-11 w-full rounded-m bg-bianco pl-10 pr-3 ring-1 ring-inset ring-riga-forte outline-none focus:ring-2 focus:ring-inchiostro" />
        </label>
      </div>

      <div className="mt-4">
        {!elenco.length ? (
          <Vuoto titolo={soloBassi ? "Nessun articolo sotto scorta in questo reparto." : "Nessun articolo trovato."} testo={soloBassi ? "Gli scaffali sono a posto." : "Prova con il codice interno o con le cifre del codice a barre."} />
        ) : (
          <>
            <table className="registro hidden w-full text-[14px] md:table">
              <thead>
                <tr className="border-b-[1.5px] border-inchiostro text-left text-[12px] uppercase tracking-[0.06em] text-grafite">
                  <th className="h-11 font-medium">Codice</th>
                  <th className="font-medium">Articolo</th>
                  <th className="text-right font-medium">Prezzo €</th>
                  <th className="pl-4 font-medium">IVA</th>
                  <th className="text-right font-medium">Margine</th>
                  <th className="pl-6 font-medium">Scorta</th>
                </tr>
              </thead>
              <tbody>
                {elenco.map((a) => {
                  const rep = REPARTI.find((r) => r.id === a.reparto)!;
                  const basso = inEsaurimento(a);
                  return (
                    <tr key={a.id} className={`h-11 cursor-pointer hover:bg-giallo-velo/50 ${a.attivo ? "" : "text-matita"}`} onClick={() => setAperto(a)}>
                      <td className="num text-[13px] text-grafite">
                        <span className="mr-2 inline-block h-3 w-1 rounded-full align-middle" style={{ background: rep.inchiostro }} aria-hidden />
                        {a.codice}
                      </td>
                      <td>
                        <button className="text-left font-medium hover:underline" onClick={(e) => { e.stopPropagation(); setAperto(a); }}>{a.nome}</button>
                        {a.unita === "peso" && <Scales size={15} className="ml-1.5 inline text-grafite" aria-label="a peso" />}
                        {!a.attivo && <span className="ml-2 text-[12px]">fuori listino</span>}
                      </td>
                      <td className="num text-right">{cifre(a.prezzo)}<span className="text-[12px] text-grafite">{a.unita === "peso" ? "/kg" : "/pz"}</span></td>
                      <td className="num pl-4 text-grafite">{a.aliquota}%</td>
                      <td className="num text-right text-grafite">{perc(margineDi(a))}</td>
                      <td className="pl-6">
                        <span className="num">{scortaLeggibile(a)}</span>
                        {basso && <span className="ml-2"><Pastiglia tono="giallo">in esaurimento</Pastiglia></span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <ul className="grid gap-2 md:hidden">
              {elenco.map((a) => (
                <li key={a.id}>
                  <button onClick={() => setAperto(a)} className="block w-full rounded-l bg-bianco p-4 text-left ring-1 ring-riga active:bg-carta-2">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold">{a.nome}</span>
                      <span className="num shrink-0 font-semibold">{cifre(a.prezzo)}<span className="text-[12px] font-normal text-grafite">{a.unita === "peso" ? "/kg" : "/pz"}</span></span>
                    </span>
                    <span className="num mt-1 flex flex-wrap items-center gap-2 text-[12.5px] text-grafite">
                      {a.codice} · IVA {a.aliquota}% · scorta {scortaLeggibile(a)}
                      {inEsaurimento(a) && <Pastiglia tono="giallo">in esaurimento</Pastiglia>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {aperto && <SchedaArticolo key={aperto.id || "nuovo"} iniziale={aperto} chiudi={() => setAperto(null)} />}
    </>
  );
}

function SchedaArticolo({ iniziale, chiudi }: { iniziale: Articolo; chiudi: () => void }) {
  const [a, setA] = useState<Articolo>(iniziale);
  const [tentato, setTentato] = useState(false);
  const peso = a.unita === "peso";
  const set = <K extends keyof Articolo>(k: K, v: Articolo[K]) => setA((x) => ({ ...x, [k]: v }));
  const netto = nettoDi(a);
  const errori = {
    nome: !a.nome.trim() ? "Scrivi il nome come lo vuoi sullo scontrino." : null,
    prezzo: a.prezzo <= 0 ? "Il prezzo deve essere maggiore di zero." : null,
    ean: a.ean && !/^\d{8}$|^\d{13}$/.test(a.ean) ? "Il codice a barre ha 8 o 13 cifre." : null,
  };
  const valido = Object.values(errori).every((x) => !x);
  // Scorta: a peso si scrive in kg, si salva in grammi.
  const [scortaT, setScortaT] = useState(peso ? String(iniziale.scorta / 1000).replace(".", ",") : String(iniziale.scorta));
  const [minT, setMinT] = useState(peso ? String(iniziale.scortaMinima / 1000).replace(".", ",") : String(iniziale.scortaMinima));
  const leggi = (t: string, p: boolean) => Math.max(0, Math.round((Number(t.replace(",", ".")) || 0) * (p ? 1000 : 1)));

  const salva = () => {
    setTentato(true);
    if (!valido) return;
    salvaArticolo({ ...a, id: a.id || nuovoId("a"), nome: a.nome.trim(), scorta: leggi(scortaT, peso), scortaMinima: leggi(minT, peso) });
    chiudi();
  };

  return (
    <Modale
      aperta
      chiudi={chiudi}
      titolo={iniziale.id ? iniziale.nome : "Nuovo articolo"}
      larghezza={600}
      piede={
        <>
          <Bottone variante="quieto" taglia="l" onClick={chiudi}>Annulla</Bottone>
          <Bottone variante="primario" taglia="l" onClick={salva}>{iniziale.id ? "Salva modifiche" : "Aggiungi al listino"}</Bottone>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-6">
        <Campo className="sm:col-span-4" etichetta="Nome" value={a.nome} onChange={(e) => set("nome", e.target.value)} errore={tentato ? errori.nome : null} />
        <Campo className="sm:col-span-2" etichetta="Codice interno" mono value={a.codice} onChange={(e) => set("codice", e.target.value.toUpperCase())} />
        <Scelta className="sm:col-span-3" etichetta="Reparto" value={a.reparto} onChange={(e) => set("reparto", e.target.value as IdReparto)}>
          {REPARTI.map((r) => <option key={r.id} value={r.id}>{r.nome}</option>)}
        </Scelta>
        <Scelta className="sm:col-span-3" etichetta="Si vende" value={a.unita} onChange={(e) => set("unita", e.target.value as Unita)} aiuto={peso ? "Al banco si pesa: prezzo al kg, sullo scaffale anche all'etto." : undefined}>
          <option value="pezzo">Al pezzo</option>
          <option value="peso">A peso</option>
        </Scelta>
        <div className="sm:col-span-2">
          <p className="mb-1.5 text-[13px] font-medium">Prezzo al pubblico {peso ? "€/kg" : "€"}</p>
          <InputEuro etichetta="Prezzo al pubblico IVA inclusa" valore={a.prezzo} cambia={(v) => set("prezzo", v)} />
          {tentato && errori.prezzo ? <p className="mt-1.5 text-[13px] text-rosso-testo" role="alert">{errori.prezzo}</p> : <p className="mt-1.5 text-[12.5px] text-grafite">IVA inclusa{peso && a.prezzo ? <>, <span className="num">{cifre(Math.round(a.prezzo / 10))}</span> €/etto</> : ""}</p>}
        </div>
        <Scelta className="sm:col-span-2" etichetta="Aliquota IVA" value={String(a.aliquota)} onChange={(e) => set("aliquota", Number(e.target.value) as Aliquota)} aiuto={a.aliquota === 4 ? "Pane, latte, formaggi, olio, pasta." : a.aliquota === 10 ? "Salumi, piatti pronti, dolci, conserve." : a.aliquota === 22 ? "Vini, caffè, cesti, oggettistica." : undefined}>
          <option value="4">4%</option>
          <option value="10">10%</option>
          <option value="22">22%</option>
        </Scelta>
        <div className="sm:col-span-2">
          <p className="mb-1.5 text-[13px] font-medium">Costo d&apos;acquisto {peso ? "€/kg" : "€"}</p>
          <InputEuro etichetta="Costo d'acquisto IVA esclusa" valore={a.costo} cambia={(v) => set("costo", v)} />
          <p className={`mt-1.5 text-[12.5px] ${a.costo > netto ? "text-rosso-testo" : "text-grafite"}`}>
            {a.costo > netto ? "Costa più di quanto incassi: controlla." : <>Margine <span className="num">{perc(margineDi(a))}</span> sul netto <span className="num">{cifre(netto)}</span></>}
          </p>
        </div>
        <Campo className="sm:col-span-2" etichetta={`Scorta ${peso ? "(kg)" : "(pezzi)"}`} mono inputMode="decimal" value={scortaT} onChange={(e) => setScortaT(e.target.value.replace(/[^\d,]/g, ""))} />
        <Campo className="sm:col-span-2" etichetta={`Scorta minima ${peso ? "(kg)" : "(pezzi)"}`} mono inputMode="decimal" value={minT} onChange={(e) => setMinT(e.target.value.replace(/[^\d,]/g, ""))} aiuto="Sotto questa soglia l'articolo diventa «in esaurimento»." />
        <Campo className="sm:col-span-2" etichetta="Codice a barre" mono inputMode="numeric" maxLength={13} value={a.ean} onChange={(e) => set("ean", e.target.value.replace(/\D/g, ""))} errore={tentato ? errori.ean : null} />
        <label className="flex items-center gap-3 text-[14.5px] sm:col-span-6">
          <input type="checkbox" checked={a.attivo} onChange={(e) => set("attivo", e.target.checked)} className="h-5 w-5 accent-[var(--color-inchiostro)]" />
          In listino: compare in cassa
        </label>
      </div>
    </Modale>
  );
}
