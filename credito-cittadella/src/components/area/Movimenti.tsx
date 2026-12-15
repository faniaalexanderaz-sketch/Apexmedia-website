"use client";

import { useMemo, useState } from "react";
import { DownloadSimple, FilePdf, MagnifyingGlass, X } from "@phosphor-icons/react";
import { CATEGORIE, type Categoria } from "@data/area";
import { recente } from "@/lib/area/movimenti";
import { useConto } from "@/lib/area/store";
import { scarica } from "@/lib/ics";
import { pdfEstratto } from "@/lib/pdf";
import { aggiungiGiorni, dataLunga } from "@/lib/tempo";
import { DettaglioMovimento } from "./DettaglioMovimento";
import { Importo } from "./Importo";
import { RigaMovimento } from "./RigaMovimento";

type Periodo = "30" | "mese" | "precedente" | "90";
const PERIODI: { v: Periodo; nome: string }[] = [
  { v: "30", nome: "Ultimi 30 giorni" },
  { v: "mese", nome: "Questo mese" },
  { v: "precedente", nome: "Mese scorso" },
  { v: "90", nome: "Ultimi 3 mesi" },
];

export function Movimenti() {
  const conto = useConto()!;
  const { movimenti, programmati, profilo, oggi, contabile } = conto;
  const [q, setQ] = useState("");
  const [periodo, setPeriodo] = useState<Periodo>("90");
  const [tipo, setTipo] = useState<"tutti" | "entrate" | "uscite">("tutti");
  const [cat, setCat] = useState<Categoria | "">("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [aperto, setAperto] = useState<string | null>(null);
  const [scaricando, setScaricando] = useState(false);

  const intervallo = useMemo(() => {
    const mese = oggi.slice(0, 7);
    const [a, m] = mese.split("-").map(Number);
    const prec = `${m === 1 ? a - 1 : a}-${String(m === 1 ? 12 : m - 1).padStart(2, "0")}`;
    if (periodo === "30") return [aggiungiGiorni(oggi, -30), oggi];
    if (periodo === "mese") return [`${mese}-01`, oggi];
    if (periodo === "precedente") return [`${prec}-01`, aggiungiGiorni(`${mese}-01`, -1)];
    return [aggiungiGiorni(oggi, -91), oggi];
  }, [periodo, oggi]);

  const categorieUsate = useMemo(() => [...new Set(movimenti.map((m) => m.categoria))].sort((a, b) => CATEGORIE[a].nome.localeCompare(CATEGORIE[b].nome)), [movimenti]);

  const filtrati = useMemo(() => {
    const t = q.trim().toLowerCase();
    const lo = min ? Number(min.replace(",", ".")) * 100 : 0;
    const hi = max ? Number(max.replace(",", ".")) * 100 : Infinity;
    return movimenti.filter((m) => {
      if (m.data < intervallo[0] || m.data > intervallo[1]) return false;
      if (tipo === "entrate" && m.importo < 0) return false;
      if (tipo === "uscite" && m.importo > 0) return false;
      if (cat && m.categoria !== cat) return false;
      const abs = Math.abs(m.importo);
      if (abs < lo || abs > hi) return false;
      if (t && !`${m.descrizione} ${m.dettaglio} ${CATEGORIE[m.categoria].nome}`.toLowerCase().includes(t)) return false;
      return true;
    });
  }, [movimenti, q, tipo, cat, min, max, intervallo]);

  const entrate = filtrati.filter((m) => m.importo > 0).reduce((s, m) => s + m.importo, 0);
  const uscite = filtrati.filter((m) => m.importo < 0).reduce((s, m) => s + m.importo, 0);
  const perGiorno = useMemo(() => {
    const g = new Map<string, typeof filtrati>();
    for (const m of filtrati) g.set(m.data, [...(g.get(m.data) ?? []), m]);
    return [...g.entries()];
  }, [filtrati]);
  const attivi = (q ? 1 : 0) + (tipo !== "tutti" ? 1 : 0) + (cat ? 1 : 0) + (min || max ? 1 : 0);
  const azzera = () => {
    setQ("");
    setTipo("tutti");
    setCat("");
    setMin("");
    setMax("");
  };

  const estratto = async () => {
    setScaricando(true);
    const nelPeriodo = movimenti.filter((m) => m.data >= intervallo[0] && m.data <= intervallo[1]);
    const dopo = movimenti.filter((m) => m.data > intervallo[1]).reduce((s, m) => s + m.importo, 0);
    const finale = contabile - dopo;
    const iniziale = finale - nelPeriodo.reduce((s, m) => s + m.importo, 0);
    const bytes = await pdfEstratto({
      intestatario: profilo.nome,
      conto: profilo.conti[0].nome,
      iban: profilo.conti[0].iban,
      dal: intervallo[0],
      al: intervallo[1],
      saldoIniziale: iniziale,
      saldoFinale: finale,
      righe: nelPeriodo,
    });
    scarica(`estratto-conto-demo-${intervallo[0]}-${intervallo[1]}.pdf`, bytes as BlobPart, "application/pdf");
    setScaricando(false);
  };

  const csv = () => {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const righe = [
      ["Data contabile", "Data valuta", "Descrizione", "Dettaglio", "Categoria", "Importo EUR"].join(";"),
      ...filtrati.map((m) => [m.data, m.valuta, esc(m.descrizione), esc(m.dettaglio), esc(CATEGORIE[m.categoria].nome), (m.importo / 100).toFixed(2).replace(".", ",")].join(";")),
      "",
      esc("DEMO - Credito Cittadella è una banca inventata. Movimenti di fantasia."),
    ];
    scarica(`movimenti-demo-${intervallo[0]}-${intervallo[1]}.csv`, `﻿${righe.join("\r\n")}`, "text/csv;charset=utf-8");
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="titolo-2">Movimenti</h1>
          <p className="mt-1 text-muto">
            {profilo.conti[0].nome} · {profilo.conti[0].iban}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-secondario btn-piccolo" onClick={estratto} disabled={scaricando}>
            <FilePdf size={20} weight="light" aria-hidden /> {scaricando ? "Preparo il PDF…" : "Scarica estratto conto"}
          </button>
          <button type="button" className="btn btn-secondario btn-piccolo" onClick={csv}>
            <DownloadSimple size={20} weight="light" aria-hidden /> Esporta CSV
          </button>
        </div>
      </div>

      {/* filtri */}
      <form role="search" aria-label="Cerca e filtra i movimenti" onSubmit={(e) => e.preventDefault()} className="foglio mt-6 grid gap-4 p-4 md:grid-cols-12 md:p-5">
        <div className="md:col-span-12">
          <label htmlFor="cerca" className="sr-only">
            Cerca nei movimenti
          </label>
          <div className="relative">
            <MagnifyingGlass size={22} weight="light" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muto" aria-hidden />
            <input id="cerca" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cerca: stipendio, bolletta, Galimberti…" className="campo pl-11" autoComplete="off" />
          </div>
        </div>
        <div className="md:col-span-3">
          <label htmlFor="periodo" className="etichetta text-[0.9rem]">
            Periodo
          </label>
          <select id="periodo" className="campo" value={periodo} onChange={(e) => setPeriodo(e.target.value as Periodo)}>
            {PERIODI.map((p) => (
              <option key={p.v} value={p.v}>
                {p.nome}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="md:col-span-4">
          <legend className="etichetta text-[0.9rem]">Tipo</legend>
          <div className="grid grid-cols-3 overflow-hidden rounded-[4px] border border-pietra-2">
            {(["tutti", "entrate", "uscite"] as const).map((t) => (
              <label key={t} className={`cursor-pointer py-3 text-center text-[0.95rem] font-semibold capitalize has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-ottone-testo ${tipo === t ? "bg-notte text-avorio" : "bg-carta text-notte"}`}>
                <input type="radio" name="tipo" value={t} checked={tipo === t} onChange={() => setTipo(t)} className="sr-only" />
                {t}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="md:col-span-5">
          <label htmlFor="categoria" className="etichetta text-[0.9rem]">
            Categoria
          </label>
          <select id="categoria" className="campo" value={cat} onChange={(e) => setCat(e.target.value as Categoria | "")}>
            <option value="">Tutte le categorie</option>
            {categorieUsate.map((c) => (
              <option key={c} value={c}>
                {CATEGORIE[c].nome}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="flex flex-wrap items-end gap-3 md:col-span-12">
          <legend className="etichetta text-[0.9rem]">Importo (in euro)</legend>
          <label className="flex items-center gap-2">
            <span className="text-[0.95rem] text-muto">da</span>
            <input inputMode="decimal" value={min} onChange={(e) => setMin(e.target.value.replace(/[^\d,]/g, ""))} className="campo w-28" aria-label="Importo minimo in euro" />
          </label>
          <label className="flex items-center gap-2">
            <span className="text-[0.95rem] text-muto">a</span>
            <input inputMode="decimal" value={max} onChange={(e) => setMax(e.target.value.replace(/[^\d,]/g, ""))} className="campo w-28" aria-label="Importo massimo in euro" />
          </label>
          {attivi > 0 && (
            <button type="button" onClick={azzera} className="link ml-auto inline-flex items-center gap-1 text-[0.95rem]">
              <X size={16} weight="light" aria-hidden /> Togli i filtri ({attivi})
            </button>
          )}
        </fieldset>
      </form>

      <p className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-[0.95rem]" aria-live="polite">
        <span>
          <strong className="cifre">{filtrati.length}</strong> movimenti
        </span>
        <span>
          Entrate <Importo c={entrate} className="font-semibold text-salvia-testo" />
        </span>
        <span>
          Uscite <Importo c={uscite} className="font-semibold text-grafite" />
        </span>
      </p>

      {programmati.length > 0 && (
        <section className="mt-6" aria-labelledby="t-programmati">
          <h2 id="t-programmati" className="occhiello">
            Operazioni programmate
          </h2>
          <ul className="mt-2 divide-y divide-pietra border-y border-pietra">
            {programmati.map((m) => (
              <li key={m.id}>
                <RigaMovimento m={m} apri={(x) => setAperto(x.id)} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {perGiorno.length === 0 ? (
        <div className="mt-10 rounded-[6px] border border-dashed border-pietra-2 p-10 text-center">
          <p className="titolo-3">Nessun movimento con questi filtri</p>
          <p className="mt-2 text-muto">Prova a cambiare il periodo o a togliere qualche filtro.</p>
          <button type="button" onClick={azzera} className="btn btn-secondario mt-5">
            Togli i filtri
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {perGiorno.map(([g, lista]) => (
            <section key={g} aria-label={dataLunga(g)}>
              <h2 className="sticky top-[calc(var(--h-banner)+6.4rem)] z-[1] bg-avorio py-1.5 text-[0.9rem] font-semibold text-ottone-testo capitalize">{dataLunga(g)}</h2>
              <ul className="divide-y divide-pietra border-b border-pietra">
                {lista.map((m) => (
                  <li key={m.id} className={recente(m) ? "movimento-nuovo" : ""}>
                    <RigaMovimento m={m} apri={(x) => setAperto(x.id)} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      <p className="mt-8 text-[0.9rem] text-muto">Movimenti di fantasia: nessun dato reale, nessun collegamento a una banca.</p>

      <DettaglioMovimento m={[...programmati, ...movimenti].find((m) => m.id === aperto) ?? null} chiudi={() => setAperto(null)} categorie={Object.keys(CATEGORIE) as Categoria[]} />
    </div>
  );
}
