"use client";

import { useMemo, useState } from "react";
import { CONFRONTO_CONTO, UNDER35 } from "@data/prodotti";
import { euro } from "@/lib/mutuo";
import { risparmioUnder35 } from "@/lib/prestito";
import { adesso } from "@/lib/tempo";
import { Contatore } from "../Contatore";

function Contapassi({ etichetta, valore, min, max, onChange, unita }: { etichetta: string; valore: number; min: number; max: number; onChange: (v: number) => void; unita: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-pietra py-4">
      <span className="font-semibold text-notte">{etichetta}</span>
      <span className="flex items-center gap-2">
        <button type="button" className="btn btn-secondario btn-piccolo w-11 px-0" onClick={() => onChange(Math.max(min, valore - 1))} aria-label={`${etichetta}: uno in meno`} disabled={valore <= min}>
          −
        </button>
        <output className="cifre w-24 text-center font-serif text-[1.35rem] text-notte" aria-live="polite">
          {valore} <span className="font-sans text-[0.9rem] text-muto">{unita}</span>
        </output>
        <button type="button" className="btn btn-secondario btn-piccolo w-11 px-0" onClick={() => onChange(Math.min(max, valore + 1))} aria-label={`${etichetta}: uno in più`} disabled={valore >= max}>
          +
        </button>
      </span>
    </div>
  );
}

/** "Quanto risparmi in un anno": confronto con un conto tradizionale di esempio. */
export function RisparmioUnder35() {
  const [bonifici, setBonifici] = useState(3);
  const [prelievi, setPrelievi] = useState(2);
  const r = risparmioUnder35(bonifici, prelievi, CONFRONTO_CONTO);
  const fE = useMemo(() => (v: number) => euro(v), []);
  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-12">
      <div>
        <p className="text-muto">Quante volte, in un mese normale…</p>
        <div className="mt-2">
          <Contapassi etichetta="Mandi un bonifico istantaneo" valore={bonifici} min={0} max={30} onChange={setBonifici} unita="al mese" />
          <Contapassi etichetta="Prelevi da un bancomat di un'altra banca" valore={prelievi} min={0} max={30} onChange={setPrelievi} unita="al mese" />
        </div>
        <p className="mt-4 text-[0.95rem] text-muto">
          Confronto con un conto tradizionale di esempio: canone {euro(CONFRONTO_CONTO.canoneMese)} al mese, bonifico istantaneo {euro(CONFRONTO_CONTO.bonificoIstantaneo)}, prelievo da altre banche {euro(CONFRONTO_CONTO.prelievoAltreBanche)}, carta {euro(CONFRONTO_CONTO.cartaAnno)} l&apos;anno. Cifre inventate.
        </p>
      </div>
      <div className="su-notte rounded-[6px] bg-notte p-7 text-avorio md:p-9">
        <p className="occhiello">In un anno risparmi circa</p>
        <p className="mt-2 font-serif text-[clamp(3rem,6vw,4.5rem)] leading-none" aria-live="polite" aria-atomic="true">
          <Contatore valore={r.totale} formato={fE} />
        </p>
        <ul className="mt-6 space-y-2 border-t border-avorio/20 pt-5 text-[1rem]">
          {r.voci.map((v) => (
            <li key={v.cosa} className="flex justify-between gap-4">
              <span className="text-avorio/80">{v.cosa}</span>
              <span className="cifre font-semibold">{euro(v.euro)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** "Fino a quando è gratis?": basta l'anno di nascita, resta nel browser. */
export function FinoAQuando() {
  const oggi = adesso();
  const annoOggi = new Date(oggi).getFullYear();
  const [anno, setAnno] = useState<number | "">("");
  const eta = anno === "" ? null : annoOggi - anno;
  const anni = Array.from({ length: 40 }, (_, i) => annoOggi - 16 - i);
  return (
    <div className="foglio p-6 md:p-8">
      <label htmlFor="anno-nascita" className="etichetta">
        In che anno sei nato o nata?
      </label>
      <select id="anno-nascita" className="campo mt-1 max-w-xs" value={anno} onChange={(e) => setAnno(e.target.value ? +e.target.value : "")}>
        <option value="">Scegli l&apos;anno</option>
        {anni.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </select>
      <p className="mt-4 min-h-[3.5rem] text-[1.125rem] text-notte" aria-live="polite">
        {eta === null
          ? "Ti diciamo per quanti anni il conto resta a 0 €. L'anno non esce dal tuo browser."
          : eta < 18
            ? "Il Conto Under 35 si apre dai 18 anni. Fino ad allora c'è la Carta Rivellino, gratis se un genitore ha un nostro conto."
            : eta <= UNDER35.etaMax
              ? `Il canone resta a 0 € fino al ${anno === "" ? "" : anno + UNDER35.etaMax + 1}: circa ${UNDER35.etaMax + 1 - eta} ${UNDER35.etaMax + 1 - eta === 1 ? "anno" : "anni"} senza pagare niente.`
              : "Hai superato i 35 anni: per te c'è il Conto Cittadella, a 0 € se ci fai arrivare lo stipendio."}
      </p>
    </div>
  );
}
