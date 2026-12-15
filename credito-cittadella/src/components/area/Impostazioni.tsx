"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowCounterClockwise } from "@phosphor-icons/react";
import { euroC } from "@/lib/area/movimenti";
import { useArea } from "@/lib/area/store";
import { oraRoma } from "@/lib/tempo";
import { scriviPref, usePref } from "@/lib/preferenze";
import { Dialogo } from "./Dialogo";
import { Interruttore } from "./Interruttore";

const SOGLIE_SALDO = [20_000, 50_000, 100_000, 200_000];
const SOGLIE_USCITA = [50_000, 100_000, 250_000, 500_000];

function Scelta({ nome, valori, valore, cambia, etichetta }: { nome: string; valori: number[]; valore: number; cambia: (v: number) => void; etichetta: string }) {
  return (
    <fieldset className="py-4">
      <legend className="font-semibold text-notte">{etichetta}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {valori.map((v) => (
          <label key={v} className="scelta scelta-piccola">
            <input type="radio" name={nome} checked={valore === v} onChange={() => cambia(v)} className="sr-only" />
            <span className="cifre">{euroC(v).replace(",00", "")}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Impostazioni() {
  const router = useRouter();
  const imp = useArea((s) => s.impostazioni);
  const set = useArea((s) => s.setImpostazioni);
  const reset = useArea((s) => s.reset);
  const pref = usePref();
  const [chiedi, setChiedi] = useState(false);
  const [fatto, setFatto] = useState(false);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="titolo-2">Impostazioni</h1>
      <p className="mt-1 text-muto">Le scelte restano su questo dispositivo. Nella demo nessun avviso viene inviato davvero.</p>

      <section className="foglio mt-8 divide-y divide-pietra px-5 md:px-7" aria-labelledby="t-avvisi">
        <h2 id="t-avvisi" className="titolo-3 py-5">Avvisi</h2>
        <Scelta nome="saldo" etichetta="Avvisami se il saldo scende sotto" valori={SOGLIE_SALDO} valore={imp.sogliaSaldo} cambia={(v) => set({ sogliaSaldo: v })} />
        <Scelta nome="uscita" etichetta="Avvisami per ogni uscita sopra" valori={SOGLIE_USCITA} valore={imp.sogliaUscita} cambia={(v) => set({ sogliaUscita: v })} />
        <Interruttore on={imp.avvisiEmail} cambia={() => set({ avvisiEmail: !imp.avvisiEmail })} titolo="Ricevi gli avvisi anche per email" testo="Oltre che nell'app e in questa pagina." />
      </section>

      <section className="foglio mt-6 divide-y divide-pietra px-5 md:px-7" aria-labelledby="t-vista">
        <h2 id="t-vista" className="titolo-3 py-5">Lingua e lettura</h2>
        <fieldset className="py-4">
          <legend className="font-semibold text-notte">Lingua</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {(["it", "en"] as const).map((l) => (
              <label key={l} className="scelta scelta-piccola">
                <input type="radio" name="lingua" checked={imp.lingua === l} onChange={() => set({ lingua: l })} className="sr-only" />
                <span>{l === "it" ? "Italiano" : "English"}</span>
              </label>
            ))}
          </div>
          {imp.lingua === "en" && <p className="aiuto mt-2">Nella demo i testi restano in italiano: la scelta viene solo ricordata.</p>}
        </fieldset>
        <Interruttore on={pref.ridotto} cambia={() => scriviPref({ ridotto: !pref.ridotto })} titolo="Riduci animazioni" testo="Niente movimenti: saldi, schermate e carte cambiano subito." />
        <Interruttore on={pref.contrasto} cambia={() => scriviPref({ contrasto: !pref.contrasto })} titolo="Alto contrasto" testo="Colori più netti per leggere meglio." />
      </section>

      <section className="foglio mt-6 p-5 md:p-7" aria-labelledby="t-reset">
        <h2 id="t-reset" className="titolo-3">Ricomincia la demo</h2>
        <p className="mt-2 max-w-xl">Cancella bonifici fatti, carte bloccate, categorie cambiate e notifiche lette, per entrambi i clienti demo. Si riparte da capo.</p>
        <button type="button" className="btn btn-secondario mt-4" onClick={() => setChiedi(true)}>
          <ArrowCounterClockwise size={20} weight="light" aria-hidden /> Reset demo
        </button>
        {fatto && (
          <p className="mt-3 font-semibold text-salvia-testo" role="status">
            Fatto: la demo è tornata come all&apos;inizio.
          </p>
        )}
      </section>

      <Dialogo aperto={chiedi} chiudi={() => setChiedi(false)} titolo="Riportare la demo all'inizio?">
        <p>Tutto quello che hai provato in questa area clienti viene cancellato da questo browser.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-primario"
            onClick={() => {
              reset(oraRoma().iso);
              setChiedi(false);
              setFatto(true);
              router.refresh();
            }}
          >
            Sì, ricomincia
          </button>
          <button type="button" className="btn btn-secondario" onClick={() => setChiedi(false)}>
            No, lascia così
          </button>
        </div>
      </Dialogo>
    </div>
  );
}
