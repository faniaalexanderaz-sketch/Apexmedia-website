"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { COSTI_PRESTITO, FINALITA, type IdFinalita } from "@data/prodotti";
import { euro, euroCent, perc } from "@/lib/mutuo";
import { importoDaRata, riepilogoPrestito } from "@/lib/prestito";
import { useBanca } from "@/lib/store";
import { useRouter } from "next/navigation";
import { Contatore } from "../Contatore";
import { Termine } from "../Termine";
import { CampoCursore } from "./Cursore";

type Modo = "importo" | "rata";

const mesiTesto = (m: number) => (m % 12 === 0 ? `${m / 12} ${m === 12 ? "anno" : "anni"}` : `${m} mesi`);

/** Calcolatore del prestito: parti dall'importo o dalla rata che puoi permetterti. */
export function Prestiti() {
  const q = useSearchParams();
  const router = useRouter();
  const setPrecompila = useBanca((s) => s.setPrecompila);

  const [fin, setFin] = useState<IdFinalita>("liquidita");
  const [modo, setModo] = useState<Modo>("importo");
  const [importo, setImporto] = useState(10_000);
  const [rataVoluta, setRataVoluta] = useState(200);
  const [mesi, setMesi] = useState(60);
  const [cliente, setCliente] = useState(true);

  useEffect(() => {
    const f = q.get("finalita") as IdFinalita | null;
    const x = FINALITA.find((v) => v.id === f);
    if (x) {
      setFin(x.id);
      setImporto((i) => Math.min(x.max, Math.max(x.min, i)));
      setMesi((m) => Math.min(x.mesiMax, Math.max(x.mesiMin, m)));
    }
  }, [q]);

  const f = FINALITA.find((x) => x.id === fin)!;
  const m = Math.min(f.mesiMax, Math.max(f.mesiMin, mesi));
  const chiesto = modo === "importo" ? Math.min(f.max, Math.max(f.min, importo)) : Math.min(f.max, Math.max(0, Math.floor(importoDaRata(rataVoluta, f.tan, m) / 100) * 100));
  const fuoriMin = modo === "rata" && chiesto < f.min;
  const tetto = modo === "rata" && importoDaRata(rataVoluta, f.tan, m) > f.max;
  const r = useMemo(() => riepilogoPrestito(chiesto, m, f, cliente), [chiesto, m, f, cliente]);
  const fE = useMemo(() => (v: number) => euro(v), []);
  const fC = useMemo(() => (v: number) => euroCent(v), []);

  const scegli = (id: IdFinalita) => {
    const x = FINALITA.find((v) => v.id === id)!;
    setFin(id);
    setImporto((i) => Math.min(x.max, Math.max(x.min, i)));
    setMesi((mm) => Math.min(x.mesiMax, Math.max(x.mesiMin, mm)));
  };

  const parliamone = () => {
    setPrecompila({
      motivo: "prestito",
      nota: `Dal calcolatore prestiti: ${f.nome.toLowerCase()}, ${euro(chiesto)} in ${m} rate da ${euroCent(r.rata)}, TAN ${perc(f.tan)}, TAEG ${perc(r.taeg)}.`,
    });
    router.push("/prenota");
  };

  return (
    <section className="contenitore griglia gap-y-12 py-12 md:py-16" aria-labelledby="titolo-calc-prestito">
      <h2 id="titolo-calc-prestito" className="sr-only">
        Calcolatore del prestito
      </h2>

      <form className="col-span-12 space-y-10 lg:col-span-6" onSubmit={(e) => e.preventDefault()} aria-label="Dati del prestito">
        <fieldset>
          <legend className="etichetta">1. A cosa ti servono i soldi?</legend>
          <p className="aiuto mb-3">Il tasso cambia in base al motivo: alcuni sono agevolati.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {FINALITA.map((x) => (
              <label key={x.id} className="scelta">
                <input type="radio" name="finalita" checked={fin === x.id} onChange={() => scegli(x.id)} className="sr-only" />
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-notte">{x.nome}</span>
                  <span className="cifre text-[0.95rem] whitespace-nowrap text-ottone-testo">TAN {perc(x.tan)}</span>
                </span>
                <span className="mt-1 block text-[0.95rem] text-muto">{x.riga}</span>
              </label>
            ))}
          </div>
          {f.nota && <p className="mt-3 text-[0.95rem] font-semibold text-salvia-testo">{f.nota}</p>}
        </fieldset>

        <fieldset>
          <legend className="etichetta">2. Da dove parti?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="scelta">
              <input type="radio" name="modo" checked={modo === "importo"} onChange={() => setModo("importo")} className="sr-only" />
              <span className="font-semibold text-notte">So quanto mi serve</span>
              <span className="mt-1 block text-[0.95rem] text-muto">Ti diciamo la rata.</span>
            </label>
            <label className="scelta">
              <input type="radio" name="modo" checked={modo === "rata"} onChange={() => setModo("rata")} className="sr-only" />
              <span className="font-semibold text-notte">So quanto posso pagare al mese</span>
              <span className="mt-1 block text-[0.95rem] text-muto">Ti diciamo quanto puoi chiedere.</span>
            </label>
          </div>
        </fieldset>

        {modo === "importo" ? (
          <CampoCursore
            etichetta="3. Quanto ti serve"
            aiuto={`da ${euro(f.min)} a ${euro(f.max)}`}
            valore={importo}
            min={f.min}
            max={f.max}
            passo={f.max - f.min > 10_000 ? 500 : 100}
            arrotonda={100}
            testoValore={euro}
            onChange={setImporto}
          />
        ) : (
          <CampoCursore
            etichetta="3. Quanto puoi pagare al mese"
            aiuto="la rata che ti senti tranquillo di pagare"
            valore={rataVoluta}
            min={30}
            max={1500}
            passo={10}
            arrotonda={10}
            testoValore={(v) => `${v} euro al mese`}
            onChange={setRataVoluta}
          />
        )}

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="mesi" className="etichetta mb-0">
              4. In quanto tempo
            </label>
            <span className="cifre font-serif text-[1.5rem] text-notte" aria-hidden>
              {m} rate · {mesiTesto(m)}
            </span>
          </div>
          <input
            id="mesi"
            type="range"
            min={f.mesiMin}
            max={f.mesiMax}
            step={f.mesiMax - f.mesiMin >= 24 ? 6 : 1}
            value={m}
            disabled={f.mesiMin === f.mesiMax}
            onChange={(e) => setMesi(+e.target.value)}
            aria-valuetext={`${m} rate mensili`}
            className="cursore mt-1 w-full"
            style={{ ["--pieno" as string]: f.mesiMax > f.mesiMin ? `${((m - f.mesiMin) / (f.mesiMax - f.mesiMin)) * 100}%` : "100%" }}
          />
          {f.mesiMin === f.mesiMax && <p className="aiuto mt-1">Questa agevolazione ha sempre 12 rate.</p>}
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-[1rem]">
          <input type="checkbox" checked={cliente} onChange={(e) => setCliente(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--c-notte)]" />
          <span>
            <strong className="text-notte">Ho già un conto Credito Cittadella</strong>
            <span className="block text-muto">Così l&apos;incasso della rata è gratis (altrimenti {euroCent(COSTI_PRESTITO.incassoRata)} al mese).</span>
          </span>
        </label>
      </form>

      <div className="col-span-12 lg:col-span-5 lg:col-start-8">
        <div className="su-notte sticky top-[calc(var(--h-banner)+var(--h-header)+1.5rem)] rounded-[6px] bg-notte p-7 text-avorio md:p-9">
          {modo === "importo" ? (
            <>
              <p className="occhiello">Rata mensile indicativa</p>
              <p className="mt-2 font-serif text-[clamp(2.8rem,5vw,4rem)] leading-none" aria-live="polite" aria-atomic="true">
                <Contatore valore={r.rata} formato={fC} />
              </p>
              <p className="mt-2 text-[1rem] text-avorio/80">
                per {m} mesi, per avere {euro(chiesto)}
              </p>
            </>
          ) : (
            <>
              <p className="occhiello">Puoi chiedere circa</p>
              <p className="mt-2 font-serif text-[clamp(2.8rem,5vw,4rem)] leading-none" aria-live="polite" aria-atomic="true">
                <Contatore valore={chiesto} formato={fE} />
              </p>
              <p className="mt-2 text-[1rem] text-avorio/80">
                con {m} rate da {euroCent(r.rata)}
              </p>
              {fuoriMin && <p className="mt-3 rounded-[4px] bg-avorio/10 p-3 text-[0.95rem]">Per questo motivo si parte da {euro(f.min)}: alza la rata o allunga i tempi.</p>}
              {tetto && <p className="mt-3 rounded-[4px] bg-avorio/10 p-3 text-[0.95rem]">Hai raggiunto il massimo per questo motivo ({euro(f.max)}): la rata scende.</p>}
            </>
          )}

          <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-avorio/20 pt-6 text-[1rem]">
            <div>
              <dt className="text-avorio/80">
                <Termine t="TAN" /> fisso
              </dt>
              <dd className="cifre mt-1 text-[1.25rem] font-semibold">{perc(f.tan)}</dd>
            </div>
            <div>
              <dt className="text-avorio/80">
                <Termine t="TAEG" />
              </dt>
              <dd className="cifre mt-1 text-[1.25rem] font-semibold">{perc(r.taeg)}</dd>
            </div>
            <div>
              <dt className="text-avorio/80">Interessi</dt>
              <dd className="cifre mt-1 text-[1.25rem] font-semibold">{euro(r.interessi)}</dd>
            </div>
            <div>
              <dt className="text-avorio/80">Spese</dt>
              <dd className="cifre mt-1 text-[1.25rem] font-semibold">{euro(r.spese)}</dd>
            </div>
          </dl>
          <p className="mt-6 flex items-baseline justify-between gap-3 border-t border-avorio/20 pt-5">
            <span className="text-avorio/80">Restituisci in tutto</span>
            <span className="cifre font-serif text-[1.6rem]">{euro(r.totaleDovuto)}</span>
          </p>

          <button type="button" onClick={parliamone} className="btn btn-ottone mt-8 w-full" disabled={fuoriMin}>
            Parliamone con un consulente
          </button>
          <p className="mt-3 text-center text-[0.9rem] text-avorio/75">Portiamo questo calcolo nella prenotazione. Nessun dato viene inviato.</p>
        </div>
      </div>

      <div className="col-span-12 lg:col-span-7">
        <h3 className="titolo-3">Esempio rappresentativo</h3>
        <p className="mt-3 max-w-3xl text-[1.0625rem] leading-relaxed text-muto">
          {f.nome}: importo {euro(chiesto)}, {m} rate mensili da {euroCent(r.rata)}, TAN fisso {perc(f.tan)}, TAEG {perc(r.taeg)}. Spese di istruttoria {euro(f.istruttoria)}, imposta di bollo {euro(COSTI_PRESTITO.bollo)}, incasso rata{" "}
          {euroCent(r.incasso)} al mese. Importo totale dovuto {euroCent(r.totaleDovuto)}. Esempio a scopo illustrativo, non costituisce offerta: la banca è inventata.
        </p>
      </div>
    </section>
  );
}
