"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DEPOSITO, VINCOLI, type IdVincolo } from "@data/prodotti";
import { euro, euroCent, perc } from "@/lib/mutuo";
import { interessiDeposito } from "@/lib/prestito";
import { Contatore } from "../Contatore";
import { Termine } from "../Termine";
import { CampoCursore } from "./Cursore";
import { Prenotami } from "./Prenotami";

const BONUS_SENIOR = 0.25;

/** Deposito Torrione: quanto rendono i tuoi soldi, già al netto di tasse e bollo. */
export function Risparmio() {
  const q = useSearchParams();
  const [capitale, setCapitale] = useState(20_000);
  const [vincolo, setVincolo] = useState<IdVincolo>("12");
  const [senior, setSenior] = useState(false);

  useEffect(() => {
    if (q.get("senior") === "1") setSenior(true);
  }, [q]);

  const c = Math.min(DEPOSITO.max, Math.max(DEPOSITO.min, capitale));
  const tasso = (id: IdVincolo) => {
    const v = VINCOLI.find((x) => x.id === id)!;
    return v.tasso + (senior && v.id !== "libero" && v.id !== "6" ? BONUS_SENIOR : 0);
  };
  const v = VINCOLI.find((x) => x.id === vincolo)!;
  const d = interessiDeposito(c, tasso(vincolo), v.mesi);
  const tutti = VINCOLI.map((x) => ({ ...x, t: tasso(x.id), r: interessiDeposito(c, tasso(x.id), x.mesi) }));
  const massimo = Math.max(...tutti.map((x) => x.r.netto));
  const fE = useMemo(() => (n: number) => euroCent(n), []);

  return (
    <section className="contenitore griglia gap-y-12 py-12 md:py-16" aria-labelledby="titolo-deposito">
      <h2 id="titolo-deposito" className="sr-only">
        Calcolatore del deposito
      </h2>
      <form className="col-span-12 space-y-10 lg:col-span-6" onSubmit={(e) => e.preventDefault()} aria-label="Dati del deposito">
        <CampoCursore
          etichetta="Quanto vuoi mettere da parte"
          aiuto={`da ${euro(DEPOSITO.min)} a ${euro(DEPOSITO.max)}`}
          valore={capitale}
          min={DEPOSITO.min}
          max={100_000}
          passo={1000}
          arrotonda={100}
          testoValore={euro}
          onChange={setCapitale}
        />
        <fieldset>
          <legend className="etichetta">
            Per quanto tempo? <Termine t="Vincolo" />
          </legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {VINCOLI.map((x) => (
              <label key={x.id} className="scelta">
                <input type="radio" name="vincolo" checked={vincolo === x.id} onChange={() => setVincolo(x.id)} className="sr-only" />
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-notte">{x.nome}</span>
                  <span className="cifre text-[0.95rem] text-ottone-testo">{perc(tasso(x.id))} lordo</span>
                </span>
                <span className="mt-1 block text-[0.95rem] text-muto">{x.riga}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex cursor-pointer items-start gap-3 text-[1rem]">
          <input type="checkbox" checked={senior} onChange={(e) => setSenior(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--c-notte)]" />
          <span>
            <strong className="text-notte">Ho 65 anni o più</strong>
            <span className="block text-muto">Sui vincoli da 12 mesi in su il tasso sale di 0,25 punti.</span>
          </span>
        </label>
      </form>

      <div className="col-span-12 lg:col-span-5 lg:col-start-8">
        <div className="su-notte sticky top-[calc(var(--h-banner)+var(--h-header)+1.5rem)] rounded-[6px] bg-notte p-7 text-avorio md:p-9">
          <p className="occhiello">Guadagni, già al netto</p>
          <p className="mt-2 font-serif text-[clamp(2.8rem,5vw,4rem)] leading-none" aria-live="polite" aria-atomic="true">
            <Contatore valore={d.netto} formato={fE} />
          </p>
          <p className="mt-2 text-[1rem] text-avorio/80">
            in {v.mesi} mesi, su {euro(c)}
          </p>
          <dl className="mt-7 space-y-3 border-t border-avorio/20 pt-6 text-[1rem]">
            <div className="flex justify-between gap-4">
              <dt className="text-avorio/80">Interessi lordi ({perc(tasso(vincolo))})</dt>
              <dd className="cifre font-semibold">{euroCent(d.lordo)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-avorio/80">
                − <Termine t="Ritenuta" /> del {DEPOSITO.ritenuta}%
              </dt>
              <dd className="cifre font-semibold">{euroCent(d.ritenuta)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-avorio/80">
                − <Termine t="Imposta di bollo" />
              </dt>
              <dd className="cifre font-semibold">{euroCent(d.bollo)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-avorio/20 pt-3">
              <dt>Alla scadenza ti ritrovi</dt>
              <dd className="cifre font-serif text-[1.35rem]">{euroCent(d.finale)}</dd>
            </div>
          </dl>
          <Prenotami
            motivo="risparmio"
            nota={`Dal calcolatore del deposito: ${euro(c)}, vincolo ${v.nome.toLowerCase()} al ${perc(tasso(vincolo))} lordo, netto stimato ${euroCent(d.netto)}.`}
            className="btn btn-ottone mt-8 w-full"
          >
            Apri il deposito in filiale
          </Prenotami>
        </div>
      </div>

      <div className="col-span-12 lg:col-span-7">
        <h3 className="titolo-3">Gli stessi {euro(c)}, con ogni vincolo</h3>
        <p className="mt-2 text-muto">Guadagno netto alla scadenza. Tocca una riga per sceglierla.</p>
        <ul className="mt-6 space-y-2">
          {tutti.map((x) => (
            <li key={x.id}>
              <button
                type="button"
                onClick={() => setVincolo(x.id)}
                aria-pressed={vincolo === x.id}
                className="grid w-full grid-cols-[6.5rem_minmax(0,1fr)_auto] items-center gap-4 rounded-[4px] px-3 py-3 text-left transition-colors hover:bg-carta aria-pressed:bg-carta aria-pressed:ring-1 aria-pressed:ring-ottone"
              >
                <span className="font-semibold text-notte">{x.nome}</span>
                <span className="relative h-3 rounded-full bg-pietra" aria-hidden>
                  <span className="absolute inset-y-0 left-0 rounded-full bg-notte transition-[width] duration-500" style={{ width: `${Math.max(2, (x.r.netto / massimo) * 100)}%` }} />
                </span>
                <span className="cifre text-right font-semibold text-notte">{euro(x.r.netto)}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[0.95rem] text-muto">Il vincolo libero è calcolato su 12 mesi. Il deposito è coperto dal fondo di garanzia dei depositi fino a 100.000 € a persona: qui è solo un esempio, la banca è inventata.</p>
      </div>
    </section>
  );
}
