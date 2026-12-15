"use client";

import { useMemo, useState } from "react";
import { DownloadSimple } from "@phosphor-icons/react";
import { CATEGORIE } from "@data/area";
import { euroC } from "@/lib/area/movimenti";
import { useArea, useConto } from "@/lib/area/store";
import { scarica } from "@/lib/ics";
import { aggiungiGiorni, dataBreve, dataLunga, dowISO } from "@/lib/tempo";
import { Importo } from "./Importo";

/** Profilo impresa: incassi POS, fido, scadenze ed export CSV. */
export function Impresa() {
  const conto = useConto()!;
  const nascondi = useArea((s) => s.nascondi);
  const { profilo, movimenti, oggi } = conto;
  const [attivo, setAttivo] = useState<number | null>(null);
  const fido = profilo.fido!;

  // incassi POS degli ultimi 30 giorni, per giorno di incasso (il giorno prima dell'accredito)
  const giorni = useMemo(() => {
    const out: { g: string; v: number }[] = [];
    for (let i = 30; i >= 1; i--) {
      const g = aggiungiGiorni(oggi, -i);
      const v = movimenti.filter((m) => m.categoria === "incassi" && m.valuta === aggiungiGiorni(g, 1) && m.dettaglio.includes(`${g.slice(8)}/${g.slice(5, 7)}`)).reduce((s, m) => s + m.importo, 0);
      out.push({ g, v });
    }
    return out;
  }, [movimenti, oggi]);
  const totale = giorni.reduce((s, x) => s + x.v, 0);
  const max = Math.max(1, ...giorni.map((x) => x.v));
  const medio = totale / giorni.filter((x) => x.v > 0).length;

  // prossime scadenze (mini agenda)
  const scadenze = useMemo(() => {
    const out: { data: string; cosa: string; importo: number; tipo: string }[] = [];
    for (let i = 0; i < 45; i++) {
      const g = aggiungiGiorni(oggi, i);
      const d = +g.slice(8);
      if (d === 16) out.push({ data: g, cosa: "F24: IVA, ritenute e contributi", importo: -342_000, tipo: "tasse" });
      if (d === 27) out.push({ data: g, cosa: "Stipendi dei 3 dipendenti", importo: -422_100, tipo: "personale" });
      if (d === 2) out.push({ data: g, cosa: "Affitto del locale", importo: -280_000, tipo: "affitto" });
    }
    return out.slice(0, 5);
  }, [oggi]);

  const csv = () => {
    const righe = [
      "Data contabile;Data valuta;Descrizione;Categoria;Importo EUR",
      ...movimenti.map((m) => [m.data, m.valuta, `"${m.descrizione}"`, `"${CATEGORIE[m.categoria].nome}"`, (m.importo / 100).toFixed(2).replace(".", ",")].join(";")),
      "",
      '"DEMO - Credito Cittadella è una banca inventata. Movimenti di fantasia."',
    ];
    scarica(`trattoria-del-borgo-movimenti-demo.csv`, `﻿${righe.join("\r\n")}`, "text/csv;charset=utf-8");
  };

  const L = 720, H = 240, sx = 8, sotto = 26;
  const passo = (L - sx * 2) / giorni.length;
  const sel = attivo !== null ? giorni[attivo] : null;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="titolo-2">La tua impresa</h1>
          <p className="mt-1 text-muto">{profilo.nome}</p>
        </div>
        <button type="button" className="btn btn-secondario btn-piccolo" onClick={csv}>
          <DownloadSimple size={20} weight="light" aria-hidden /> Esporta i movimenti in CSV
        </button>
      </div>

      <section className="foglio mt-8 p-5 md:p-7" aria-labelledby="t-pos">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="t-pos" className="titolo-3">
            Incassi POS, ultimi 30 giorni
          </h2>
          <p className="text-[0.95rem] text-muto">
            Totale <Importo c={totale} className="font-semibold text-notte" /> · media per giorno aperto <Importo c={Math.round(medio)} className="font-semibold text-notte" />
          </p>
        </div>
        <svg viewBox={`0 0 ${L} ${H}`} className="mt-5 w-full" role="img" aria-label={`Grafico a barre degli incassi POS giorno per giorno. Totale ${nascondi ? "nascosto" : euroC(totale)}. I lunedì la trattoria è chiusa.`}>
          <line x1={0} x2={L} y1={H - sotto} y2={H - sotto} stroke="var(--c-pietra-2)" />
          {giorni.map((x, i) => {
            const h = (x.v / max) * (H - sotto - 10);
            const fineSett = [5, 6, 0].includes(dowISO(x.g));
            return (
              <g key={x.g} onMouseEnter={() => setAttivo(i)} onMouseLeave={() => setAttivo(null)} style={{ opacity: attivo === null || attivo === i ? 1 : 0.45 }}>
                <rect x={sx + i * passo} y={0} width={passo} height={H - sotto} fill="transparent" />
                <rect x={sx + i * passo + passo * 0.18} y={H - sotto - h} width={passo * 0.64} height={Math.max(h, x.v ? 1 : 0)} rx="2" fill={fineSett ? "var(--c-ottone)" : "var(--c-notte)"} />
                {(i % 5 === 0 || i === giorni.length - 1) && (
                  <text x={sx + i * passo + passo / 2} y={H - 8} textAnchor="middle" style={{ font: "400 11px var(--f-sans)", fill: "var(--c-muto)" }}>
                    {dataBreve(x.g)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <p className="mt-3 min-h-[1.6rem] text-[0.95rem]" aria-live="polite">
          {sel ? (
            <>
              <strong className="capitalize">{dataLunga(sel.g)}</strong>: {sel.v ? <Importo c={sel.v} className="font-semibold" /> : "chiuso"}
            </>
          ) : (
            <span className="flex flex-wrap gap-5 text-muto">
              <span className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-[2px] bg-notte" /> da martedì a giovedì</span>
              <span className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-[2px] bg-ottone" /> venerdì, sabato e domenica</span>
              <span>Lunedì chiuso</span>
            </span>
          )}
        </p>
        <details className="mt-3">
          <summary className="cursor-pointer font-semibold text-notte">Vedi gli incassi in tabella</summary>
          <ul className="cifre mt-3 grid gap-x-6 gap-y-1 text-[0.95rem] sm:grid-cols-2">
            {giorni.map((x) => (
              <li key={x.g} className="flex justify-between border-b border-pietra py-1">
                <span>{dataBreve(x.g)}</span>
                {x.v ? <Importo c={x.v} /> : <span className="text-muto">chiuso</span>}
              </li>
            ))}
          </ul>
        </details>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="foglio p-5 md:p-7" aria-labelledby="t-fido">
          <h2 id="t-fido" className="titolo-3">
            Fido di cassa
          </h2>
          <p className="mt-3 font-serif text-[2rem] text-notte">
            <Importo c={fido.utilizzato} /> <span className="font-sans text-[1rem] text-muto">usati su <Importo c={fido.accordato} /></span>
          </p>
          <div className="mt-4 h-3 rounded-full bg-pietra" role="meter" aria-valuemin={0} aria-valuemax={fido.accordato / 100} aria-valuenow={fido.utilizzato / 100} aria-label="Utilizzo del fido">
            <div className="h-full rounded-full bg-notte" style={{ width: `${(fido.utilizzato / fido.accordato) * 100}%` }} />
          </div>
          <p className="mt-3 text-[0.95rem] text-muto">
            Tasso {fido.tasso.toLocaleString("it-IT")}% sulle somme usate (condizione dimostrativa). Rinnovo annuale a marzo.
          </p>
        </section>

        <section className="foglio p-5 md:p-7" aria-labelledby="t-scad">
          <h2 id="t-scad" className="titolo-3">
            Prossime scadenze
          </h2>
          <ol className="mt-4 divide-y divide-pietra">
            {scadenze.map((s) => (
              <li key={s.data + s.cosa} className="flex items-center gap-4 py-3">
                <span className="grid w-14 shrink-0 place-items-center rounded-[4px] border border-pietra-2 py-1.5 text-center leading-tight">
                  <span className="cifre font-serif text-[1.3rem] text-notte">{+s.data.slice(8)}</span>
                  <span className="text-[0.75rem] uppercase text-muto">{dataBreve(s.data).split(" ")[1]}</span>
                </span>
                <span className="flex-1 text-[0.95rem]">{s.cosa}</span>
                <Importo c={s.importo} className="font-semibold text-notte" />
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
