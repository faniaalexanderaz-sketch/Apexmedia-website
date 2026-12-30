"use client";

import Image from "next/image";
import Link from "next/link";
import { LayoutGrid, Map as IconaMappa, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Divisore } from "@/components/ui/Divisore";
import { Planimetria } from "@/components/ui/Planimetria";
import { Segmenti } from "@/components/ui/Segmenti";
import { mq, numero, prezzoImmobile } from "@/lib/formato";
import { giorniSulMercato, matchForProperty } from "@/lib/repo";
import { useDati } from "@/lib/store";
import { ZONE, type Immobile } from "@/lib/tipi";
import { apriImmobile } from "@/lib/ui";
import { STATO_IMMOBILE } from "./etichette";
import { Mappa } from "./Mappa";

type Ordine = "recenti" | "prezzo" | "fermi";
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function Card({ i, compatibili, attivo, onAttivo, compatta }: { i: Immobile; compatibili: number; attivo?: boolean; onAttivo?: (id: string | null) => void; compatta?: boolean }) {
  const gm = giorniSulMercato(i);
  const s = STATO_IMMOBILE[i.stato];
  return (
    <li>
      <button
        onClick={() => apriImmobile(i.id)}
        onMouseEnter={() => onAttivo?.(i.id)}
        onMouseLeave={() => onAttivo?.(null)}
        onFocus={() => onAttivo?.(i.id)}
        className={`group flex w-full overflow-hidden rounded-[var(--radius-m)] border bg-bianco text-left transition-[border-color,box-shadow] hover:border-linea-forte hover:shadow-[var(--ombra-m)] ${attivo ? "border-cobalto shadow-[var(--ombra-m)]" : "border-linea"} ${compatta ? "flex-row" : "flex-col"}`}
      >
        <span className={`relative block shrink-0 overflow-hidden bg-bianco ${compatta ? "w-36" : "aspect-[4/3] w-full border-b border-linea"}`}>
          {i.foto[0] ? (
            <Image src={i.foto[0]} alt="" fill sizes={compatta ? "144px" : "(max-width: 640px) 100vw, 360px"} className="object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
          ) : (
            <span className="grid h-full place-items-center p-4"><Planimetria seme={i.id} locali={i.locali} mq={i.mq} bagni={i.bagni} etichette={!compatta} className="max-h-full w-full" /></span>
          )}
          {!compatta && i.stato !== "disponibile" && <span className={`chip absolute left-2.5 top-2.5 ${s.chip}`}>{s.nome}</span>}
          {!compatta && i.contratto === "affitto" && <span className="chip chip-scuro absolute right-2.5 top-2.5">Affitto</span>}
        </span>
        <span className="flex min-w-0 flex-1 flex-col p-3.5">
          <span className="num text-[1.15rem] font-semibold leading-tight">{prezzoImmobile(i.prezzo, i.contratto)}</span>
          <span className="indirizzo mt-1 truncate text-[1.05rem]">{i.indirizzo}</span>
          <span className="quartiere text-carbone-2">{i.zona}</span>
          <span className="num mt-2 text-sm text-carbone-2">{mq(i.mq)} · {i.locali} {i.locali === 1 ? "locale" : "locali"} · classe {i.classe}</span>
          <span className="mt-2.5 flex items-center justify-between gap-2 border-t border-linea pt-2.5 text-[0.875rem]">
            <span className={`num ${gm > 90 ? "font-semibold text-no-testo" : "text-carbone-3"}`}>{gm === 0 ? "Nuovo oggi" : `${gm} giorni`}</span>
            <span className={`num font-semibold ${compatibili ? "text-cobalto" : "text-carbone-3"}`}>{compatibili === 1 ? "1 acquirente" : `${compatibili} acquirenti`}</span>
          </span>
        </span>
      </button>
    </li>
  );
}

export function Immobili() {
  const d = useDati()!;
  const [vista, setVista] = useState<"griglia" | "mappa">("griglia");
  const [q, setQ] = useState("");
  const [contratto, setContratto] = useState<"tutti" | "vendita" | "affitto">("tutti");
  const [zona, setZona] = useState<string>("tutte");
  const [ordine, setOrdine] = useState<Ordine>("recenti");
  const [venduti, setVenduti] = useState(false);
  const [attivo, setAttivo] = useState<string | null>(null);

  const compat = useMemo(() => Object.fromEntries(d.immobili.map((i) => [i.id, matchForProperty(d, i.id).length])), [d]);
  const lista = useMemo(() => {
    const p = norm(q.trim()).split(/\s+/).filter(Boolean);
    return d.immobili
      .filter((i) => (venduti ? true : i.stato === "disponibile" || i.stato === "inTrattativa"))
      .filter((i) => contratto === "tutti" || i.contratto === contratto)
      .filter((i) => zona === "tutte" || i.zona === zona)
      .filter((i) => !p.length || p.every((x) => norm(`${i.indirizzo} ${i.rif} ${i.zona} ${i.tipologia} ${i.locali} locali`).includes(x)))
      .sort((a, b) => (ordine === "prezzo" ? a.prezzo - b.prezzo : ordine === "fermi" ? giorniSulMercato(b) - giorniSulMercato(a) : a.pubblicatoIl < b.pubblicatoIl ? 1 : -1));
  }, [d.immobili, q, contratto, zona, ordine, venduti]);

  const vuoto = (
    <div className="grid place-items-center rounded-[var(--radius-m)] border border-dashed border-linea-forte p-10 text-center">
      <Planimetria seme="vuoto-immobili" locali={2} mq={60} etichette={false} animata className="w-28 opacity-70" />
      <p className="mt-3 font-semibold">Nessun immobile con questi filtri.</p>
      <p className="mt-1 text-sm text-carbone-2">Allarga la zona o includi venduti e ritirati.</p>
    </div>
  );

  return (
    <div className={`flex flex-col ${vista === "mappa" ? "h-[calc(100dvh-61px-63px-env(safe-area-inset-bottom))] md:h-dvh" : ""}`}>
      <div className="px-4 pb-3 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="titolo-pagina">Immobili</h1>
            <p className="num mt-1 text-carbone-2">{numero(lista.length)} in elenco · {numero(d.immobili.filter((i) => i.contratto === "vendita" && i.stato === "disponibile").length)} in vendita, {numero(d.immobili.filter((i) => i.contratto === "affitto" && i.stato === "disponibile").length)} in affitto</p>
          </div>
          <div className="flex gap-2">
            <Segmenti etichetta="Vista" valore={vista} onCambia={setVista} opzioni={[{ valore: "griglia", label: <><LayoutGrid size={15} /> Griglia</> }, { valore: "mappa", label: <><IconaMappa size={15} /> Mappa</> }]} />
            <Link href="/immobili/nuovo" className="btn btn-azione" aria-label="Nuovo immobile"><Plus size={16} /> Nuovo<span className="hidden sm:inline">&nbsp;immobile</span> <span className="kbd hidden sm:inline-flex">I</span></Link>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-carbone-3" aria-hidden />
            <input className="campo pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Via, riferimento TC-…" aria-label="Cerca negli immobili" />
          </label>
          <Segmenti etichetta="Contratto" valore={contratto} onCambia={setContratto} opzioni={[{ valore: "tutti", label: "Tutti" }, { valore: "vendita", label: "Vendita" }, { valore: "affitto", label: "Affitto" }]} />
          <select className="campo w-auto" aria-label="Quartiere" value={zona} onChange={(e) => setZona(e.target.value)}>
            <option value="tutte">Tutti i quartieri</option>{ZONE.map((z) => <option key={z}>{z}</option>)}
          </select>
          <select className="campo w-auto" aria-label="Ordina per" value={ordine} onChange={(e) => setOrdine(e.target.value as Ordine)}>
            <option value="recenti">Più recenti</option><option value="prezzo">Prezzo crescente</option><option value="fermi">Fermi da più tempo</option>
          </select>
          <label className="flex min-h-10 items-center gap-2 px-1 text-sm text-carbone-2"><input type="checkbox" className="h-4 w-4 accent-[var(--color-cobalto)]" checked={venduti} onChange={(e) => setVenduti(e.target.checked)} /> Venduti e ritirati</label>
        </div>
      </div>

      {vista === "griglia" ? (
        <div className="px-4 pb-8 sm:px-6 lg:px-8">
          {lista.length ? <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{lista.map((i) => <Card key={i.id} i={i} compatibili={compat[i.id]} />)}</ul> : vuoto}
        </div>
      ) : (
        <div className="mx-4 mb-4 min-h-0 flex-1 overflow-hidden rounded-[var(--radius-m)] border border-linea bg-bianco sm:mx-6 lg:mx-8">
          <div className="hidden h-full md:block">
            <Divisore
              etichetta="Ridimensiona mappa ed elenco"
              sinistra={<div className="h-full p-2"><Mappa immobili={lista} attivo={attivo} onAttivo={setAttivo} onApri={apriImmobile} zona={zona === "tutte" ? undefined : zona} /></div>}
              destra={<div className="scroll-sottile h-full overflow-y-auto border-l border-linea bg-nebbia/40 p-3">{lista.length ? <ul className="space-y-2.5">{lista.map((i) => <Card key={i.id} i={i} compatibili={compat[i.id]} compatta attivo={attivo === i.id} onAttivo={setAttivo} />)}</ul> : vuoto}</div>}
            />
          </div>
          <div className="h-full overflow-auto md:hidden">
            <div className="min-w-[680px]"><Mappa immobili={lista} attivo={attivo} onAttivo={setAttivo} onApri={apriImmobile} zona={zona === "tutte" ? undefined : zona} /></div>
          </div>
        </div>
      )}
    </div>
  );
}
