"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo } from "react";
import { Info, WarningCircle } from "@phosphor-icons/react";
import { COSTI, GLOSSARIO, LIMITI, PRIMO_PASSO, TASSI } from "@data/mutuo";
import { euro, euroCent, perc, pianoAnnuale, riepilogo } from "@/lib/mutuo";
import { useBanca, type BozzaMutuo } from "@/lib/store";
import { Contatore } from "../Contatore";
import { Termine } from "../Termine";
import { TestataFlusso } from "../TestataFlusso";
import { GraficoAmmortamento } from "./Grafico";

function CampoImporto({ etichetta, aiuto, valore, min, max, passo, onChange }: { etichetta: string; aiuto: string; valore: number; min: number; max: number; passo: number; onChange: (v: number) => void }) {
  const id = useId();
  const pieno = `${((valore - min) / (max - min)) * 100}%`;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={`${id}-n`} className="etichetta mb-0">
          {etichetta}
        </label>
        <span className="aiuto" id={`${id}-a`}>
          {aiuto}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-4">
        <div className="relative w-44 shrink-0">
          <input
            id={`${id}-n`}
            type="text"
            inputMode="numeric"
            className="campo cifre pr-9 text-right font-semibold"
            value={valore.toLocaleString("it-IT", { useGrouping: "always" })}
            aria-describedby={`${id}-a`}
            onChange={(e) => {
              const n = Number(e.target.value.replace(/\D/g, ""));
              if (!Number.isNaN(n)) onChange(n);
            }}
            onBlur={() => onChange(Math.min(max, Math.max(min, Math.round(valore / 1000) * 1000)))}
          />
          <span aria-hidden className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-muto">
            €
          </span>
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={passo}
          value={Math.min(max, Math.max(min, valore))}
          onChange={(e) => onChange(+e.target.value)}
          aria-label={`${etichetta}, cursore`}
          aria-valuetext={euro(valore)}
          className="cursore min-w-0 flex-1"
          style={{ ["--pieno" as string]: pieno }}
        />
      </div>
    </div>
  );
}

export function Calcolatore() {
  const router = useRouter();
  const q = useSearchParams();
  const bozza = useBanca((s) => s.mutuo);
  const setMutuo = useBanca((s) => s.setMutuo);
  const setPrecompila = useBanca((s) => s.setPrecompila);

  // dall'area clienti: ?importo=…&anni=… per simulare un'estinzione anticipata
  useEffect(() => {
    const i = Number(q.get("importo"));
    const a = Number(q.get("anni"));
    if (i > 0 && a > 0) {
      const parz: Partial<BozzaMutuo> = { importo: Math.max(LIMITI.importoMin, Math.round(i / 1000) * 1000), anni: Math.min(LIMITI.anniMax, Math.max(LIMITI.anniMin, a)) };
      if (q.get("valore")) parz.valore = Number(q.get("valore"));
      setMutuo(parz);
    }
    if (q.get("giovane") === "1") setMutuo({ giovane: true });
  }, [q, setMutuo]);

  const { importo, anni, tipo, valore } = bozza;
  const giovane = !!bozza.giovane;
  const tan = Math.round((TASSI[tipo].tan - (giovane ? PRIMO_PASSO.sconto : 0)) * 100) / 100;
  const ok = importo >= LIMITI.importoMin && importo <= LIMITI.importoMax;
  const r = useMemo(() => riepilogo(importo, tan, anni, valore, giovane), [importo, tan, anni, valore, giovane]);
  const annuale = useMemo(() => pianoAnnuale(importo, tan, anni), [importo, tan, anni]);
  const ltvAlto = r.ltv > LIMITI.ltvMax;
  const formatoRata = useMemo(() => (v: number) => euroCent(v), []);
  const formatoEuro = useMemo(() => (v: number) => euro(v), []);

  const parliamone = () => {
    setPrecompila({
      motivo: "mutuo",
      nota: `Dal calcolatore: ${euro(importo)} in ${anni} anni, tasso ${tipo} ${perc(tan)}${giovane ? " (Mutuo Primo Passo, under 36)" : ""}, rata indicativa ${euroCent(r.rata)}, casa da ${euro(valore)}.`,
    });
    router.push("/prenota");
  };

  return (
    <>
      <TestataFlusso id="mutuo" sotto="Muovi i cursori: rata, interessi e grafico si aggiornano subito." />

      <section className="contenitore griglia gap-y-12 py-12 md:py-16" aria-labelledby="titolo-calc">
        <h2 id="titolo-calc" className="sr-only">
          Calcolatore della rata
        </h2>
        <p className="col-span-12 flex items-start gap-3 rounded-[6px] border border-pietra-2 bg-carta p-4 text-[1rem]">
          <Info size={22} weight="light" className="mt-0.5 shrink-0 text-ottone-testo" aria-hidden />
          <span>
            <strong>Esempio a scopo illustrativo, non costituisce offerta.</strong> Tassi e spese sono inventati: Credito Cittadella è una banca dimostrativa.
          </span>
        </p>

        {/* ====== dati ====== */}
        <form className="col-span-12 space-y-9 lg:col-span-6" onSubmit={(e) => e.preventDefault()} aria-label="Dati del mutuo">
          <CampoImporto
            etichetta="Quanto vuoi chiedere"
            aiuto={`da ${euro(LIMITI.importoMin)} a ${euro(LIMITI.importoMax)}`}
            valore={importo}
            min={LIMITI.importoMin}
            max={LIMITI.importoMax}
            passo={5000}
            onChange={(v) => setMutuo({ importo: v })}
          />
          {!ok && (
            <p className="errore" role="alert">
              <WarningCircle size={20} weight="light" aria-hidden /> Scegli un importo tra {euro(LIMITI.importoMin)} e {euro(LIMITI.importoMax)}.
            </p>
          )}

          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="durata" className="etichetta mb-0">
                In quanti anni
              </label>
              <span className="cifre font-serif text-[1.5rem] text-notte" aria-hidden>
                {anni} anni
              </span>
            </div>
            <input
              id="durata"
              type="range"
              min={LIMITI.anniMin}
              max={LIMITI.anniMax}
              step={1}
              value={anni}
              onChange={(e) => setMutuo({ anni: +e.target.value })}
              aria-valuetext={`${anni} anni`}
              className="cursore mt-1 w-full"
              style={{ ["--pieno" as string]: `${((anni - LIMITI.anniMin) / (LIMITI.anniMax - LIMITI.anniMin)) * 100}%` }}
            />
            <div className="cifre flex justify-between text-[0.9rem] text-muto" aria-hidden>
              <span>10</span>
              <span>20</span>
              <span>30</span>
            </div>
          </div>

          <fieldset>
            <legend className="etichetta">Tipo di tasso</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {(["fisso", "variabile"] as const).map((t) => (
                <label key={t} className="scelta">
                  <input type="radio" name="tipo" checked={tipo === t} onChange={() => setMutuo({ tipo: t })} className="sr-only" />
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-notte capitalize">{t}</span>
                    <span className="cifre text-[0.95rem] text-ottone-testo">TAN {perc(TASSI[t].tan - (giovane ? PRIMO_PASSO.sconto : 0))}</span>
                  </span>
                  <span className="mt-1 block text-[0.95rem] text-muto">{TASSI[t].nota}</span>
                </label>
              ))}
            </div>
            <label className="mt-5 flex cursor-pointer items-start gap-3 text-[1rem]">
              <input type="checkbox" checked={giovane} onChange={(e) => setMutuo({ giovane: e.target.checked })} className="mt-1 h-5 w-5 shrink-0 accent-[var(--c-notte)]" />
              <span>
                <strong className="text-notte">Ho meno di 36 anni ed è la mia prima casa</strong>
                <span className="block text-muto">
                  Mutuo Primo Passo: tasso più basso di {perc(PRIMO_PASSO.sconto)} e istruttoria gratis.{" "}
                  <Link href="/agevolazioni" className="link">
                    Tutte le agevolazioni
                  </Link>
                </span>
              </span>
            </label>
          </fieldset>

          <CampoImporto
            etichetta="Valore della casa"
            aiuto="il prezzo d'acquisto o la stima"
            valore={valore}
            min={50_000}
            max={1_200_000}
            passo={5000}
            onChange={(v) => setMutuo({ valore: v })}
          />
        </form>

        {/* ====== risultato ====== */}
        <div className="col-span-12 lg:col-span-5 lg:col-start-8">
          <div className="su-notte sticky top-[calc(var(--h-banner)+var(--h-header)+1.5rem)] rounded-[6px] bg-notte p-7 text-avorio md:p-9">
            <p className="occhiello">Rata mensile indicativa</p>
            <p className="mt-2 font-serif text-[clamp(2.8rem,5vw,4rem)] leading-none" aria-live="polite" aria-atomic="true">
              <Contatore valore={ok ? r.rata : 0} formato={formatoRata} />
            </p>
            <p className="mt-2 text-[1rem] text-avorio/80">
              per {anni * 12} mesi, tasso {tipo}
            </p>
            <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-avorio/20 pt-6 text-[1rem]">
              <div>
                <dt className="text-avorio/80">
                  <Termine t="TAN" />
                </dt>
                <dd className="cifre mt-1 text-[1.25rem] font-semibold">{perc(tan)}</dd>
              </div>
              <div>
                <dt className="text-avorio/80">
                  <Termine t="TAEG" /> indicativo
                </dt>
                <dd className="cifre mt-1 text-[1.25rem] font-semibold">{perc(r.taeg)}</dd>
              </div>
              <div>
                <dt className="text-avorio/80">Totale interessi</dt>
                <dd className="mt-1 text-[1.25rem] font-semibold">
                  <Contatore valore={r.totaleInteressi} formato={formatoEuro} />
                </dd>
              </div>
              <div>
                <dt className="text-avorio/80">Restituisci in tutto</dt>
                <dd className="mt-1 text-[1.25rem] font-semibold">
                  <Contatore valore={r.totaleRestituito} formato={formatoEuro} />
                </dd>
              </div>
            </dl>

            <div className="mt-7 border-t border-avorio/20 pt-6">
              <p className="flex items-baseline justify-between text-[1rem]">
                <span className="text-avorio/80">
                  <Termine t="LTV" />: quanto della casa chiedi
                </span>
                <span className={`cifre text-[1.25rem] font-semibold ${ltvAlto ? "text-[#F2B4A4]" : ""}`}>{perc(r.ltv, 0)}</span>
              </p>
              <div className="relative mt-3 h-2 rounded-full bg-avorio/15" aria-hidden>
                <div className="absolute inset-y-0 left-0 rounded-full bg-ottone transition-[width] duration-500" style={{ width: `${Math.min(100, r.ltv)}%` }} />
                <div className="absolute -top-1 -bottom-1 w-px bg-avorio" style={{ left: `${LIMITI.ltvMax}%` }} />
              </div>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-avorio/85">
                {ltvAlto
                  ? `Chiedi più dell'${LIMITI.ltvMax}% del valore della casa: di solito servono garanzie in più. Prova ad abbassare l'importo.`
                  : `Su una casa da ${euro(valore)} chiedi ${euro(importo)}: ${perc(r.ltv, 0)} del valore. Sotto l'${LIMITI.ltvMax}% le condizioni sono di solito migliori.`}
              </p>
            </div>

            <button type="button" onClick={parliamone} className="btn btn-ottone mt-8 w-full">
              Parliamone con un consulente
            </button>
            <p className="mt-3 text-center text-[0.9rem] text-avorio/75">Portiamo questo calcolo nella prenotazione.</p>
          </div>
        </div>
      </section>

      <section className="contenitore griglia gap-y-12 pb-8" aria-label="Grafico e glossario">
        <div className="col-span-12 lg:col-span-7">
          <GraficoAmmortamento anni={annuale} />
        </div>
        <aside className="col-span-12 lg:col-span-4 lg:col-start-9" aria-labelledby="titolo-gloss">
          <h2 id="titolo-gloss" className="titolo-3">
            Le parole del mutuo, in breve
          </h2>
          <dl className="mt-5 divide-y divide-pietra border-y border-pietra">
            {GLOSSARIO.map((g) => (
              <div key={g.termine} className="py-4">
                <dt className="font-serif text-[1.2rem] text-notte">{g.termine}</dt>
                <dd className="mt-1 text-[1rem] text-muto">{g.spiegazione}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-[0.95rem] text-muto">
            Spese considerate nel TAEG di esempio: istruttoria {r.istruttoria ? euro(r.istruttoria) : "gratis (Primo Passo)"}, perizia {euro(COSTI.perizia)}, incasso rata {euroCent(COSTI.incassoRata)} al mese.
          </p>
          <p className="mt-4">
            <Link href="/prenota?motivo=mutuo" className="link">
              Preferisci parlarne di persona?
            </Link>
          </p>
        </aside>
      </section>
    </>
  );
}
