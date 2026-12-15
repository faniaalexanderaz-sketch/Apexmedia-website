"use client";

import { useState } from "react";
import { Globe, LockSimple, Phone, ShoppingCartSimple, WarningCircle } from "@phosphor-icons/react";
import { BANCA } from "@data/filiale";
import { euroC } from "@/lib/area/movimenti";
import { useArea, useConto } from "@/lib/area/store";
import { CartaSvg } from "./CartaSvg";
import { Dialogo } from "./Dialogo";
import { Importo } from "./Importo";
import { Interruttore } from "./Interruttore";

export function Carte() {
  const conto = useConto()!;
  const aggiorna = useArea((s) => s.aggiornaCarta);
  const { profilo, carte } = conto;
  const [sel, setSel] = useState(profilo.carte[0].id);
  const [persa, setPersa] = useState<"chiusa" | "chiedi" | "fatto">("chiusa");
  const carta = profilo.carte.find((c) => c.id === sel)!;
  const st = carte[sel];
  const ferma = st.bloccata || st.persa;

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="titolo-2">Carte</h1>

      <div role="group" aria-label="Scegli la carta" className="mt-6 flex flex-wrap gap-2">
        {profilo.carte.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={sel === c.id}
            onClick={() => {
              setSel(c.id);
              setPersa("chiusa");
            }}
            className={`rounded-full border px-4 py-2 text-[0.95rem] font-semibold ${sel === c.id ? "border-notte bg-notte text-avorio" : "border-pietra-2 text-notte hover:bg-pietra"}`}
          >
            {c.nome} · {c.ultime}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>
          <CartaSvg c={carta} spenta={ferma} className="w-full max-w-[26rem] drop-shadow-[0_24px_30px_rgb(18_38_63/0.25)]" />
          <p className="mt-5 flex items-center gap-2 font-semibold" aria-live="polite">
            <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${st.persa ? "bg-mattone" : st.bloccata ? "bg-ottone" : "bg-salvia"}`} />
            {st.persa ? "Bloccata per sempre: arriverà una carta nuova" : st.bloccata ? "Bloccata temporaneamente" : "Attiva"}
          </p>
          {carta.tipo === "credito" && carta.plafond && (
            <div className="mt-5">
              <p className="text-[0.95rem] text-muto">
                Speso questo mese <Importo c={carta.speso!} className="font-semibold text-notte" /> su <Importo c={carta.plafond} />
              </p>
              <div className="mt-2 h-2 rounded-full bg-pietra" aria-hidden>
                <div className="h-full rounded-full bg-notte" style={{ width: `${(carta.speso! / carta.plafond) * 100}%` }} />
              </div>
              <p className="mt-2 text-[0.9rem] text-muto">Addebito sul conto il 15 del mese prossimo.</p>
            </div>
          )}
        </div>

        <div>
          <div className="foglio divide-y divide-pietra px-5">
            <Interruttore
              on={st.bloccata}
              disabilitato={st.persa}
              cambia={() => aggiorna(sel, { bloccata: !st.bloccata })}
              titolo={
                <>
                  <LockSimple size={20} weight="light" aria-hidden /> Blocco temporaneo
                </>
              }
              testo={st.bloccata ? "Nessun pagamento o prelievo passa. Sbloccala quando la ritrovi." : "Hai messo la carta in un posto strano? Bloccala qui, la sblocchi quando vuoi."}
            />
            <Interruttore
              on={st.online}
              disabilitato={ferma}
              cambia={() => aggiorna(sel, { online: !st.online })}
              titolo={
                <>
                  <ShoppingCartSimple size={20} weight="light" aria-hidden /> Pagamenti online
                </>
              }
              testo="Acquisti su siti e app."
            />
            <Interruttore
              on={st.estero}
              disabilitato={ferma}
              cambia={() => aggiorna(sel, { estero: !st.estero })}
              titolo={
                <>
                  <Globe size={20} weight="light" aria-hidden /> Pagamenti all&apos;estero
                </>
              }
              testo="Fuori dall'Italia, in negozio e al bancomat."
            />
          </div>

          <div className="foglio mt-6 space-y-6 p-5">
            <h2 className="titolo-3 text-[1.25rem]">Limiti</h2>
            {(
              [
                ["limiteSpesa", "Spesa al mese", carta.massimoSpesa],
                ["limitePrelievo", "Prelievi al mese", carta.massimoPrelievo],
              ] as const
            ).map(([k, nome, massimo]) => (
              <div key={k}>
                <div className="flex items-baseline justify-between">
                  <label htmlFor={`lim-${k}`} className="font-semibold text-notte">
                    {nome}
                  </label>
                  <Importo c={st[k]} className="font-serif text-[1.35rem] text-notte" />
                </div>
                <input
                  id={`lim-${k}`}
                  type="range"
                  min={10_000}
                  max={massimo}
                  step={5_000}
                  value={st[k]}
                  disabled={ferma}
                  onChange={(e) => aggiorna(sel, { [k]: +e.target.value })}
                  aria-valuetext={euroC(st[k])}
                  className="cursore mt-1 w-full disabled:opacity-50"
                  style={{ ["--pieno" as string]: `${((st[k] - 10_000) / (massimo - 10_000)) * 100}%` }}
                />
                <div className="cifre flex justify-between text-[0.85rem] text-muto" aria-hidden>
                  <span>100 €</span>
                  <span>{euroC(massimo).replace(",00", "")}</span>
                </div>
              </div>
            ))}
            <p className="text-[0.9rem] text-muto">Le modifiche valgono subito (nella demo restano in questo browser).</p>
          </div>

          {!st.persa && (
            <button type="button" className="btn mt-6 w-full border-mattone text-mattone hover:bg-mattone hover:text-avorio sm:w-auto" onClick={() => setPersa("chiedi")}>
              <WarningCircle size={20} weight="light" aria-hidden /> Ho perso la carta o me l&apos;hanno rubata
            </button>
          )}
        </div>
      </div>

      <Dialogo aperto={persa !== "chiusa"} chiudi={() => setPersa("chiusa")} titolo="Blocco definitivo della carta">
        {persa === "chiedi" ? (
          <>
            <p className="occhiello text-mattone">Blocco definitivo</p>
            <h2 className="titolo-2 mt-2 text-[1.8rem]">Blocchiamo per sempre la carta **** {carta.ultime}?</h2>
            <p className="mt-3">Non potrai più usarla, nemmeno se la ritrovi. Ti mandiamo a casa una carta nuova con un numero diverso in 5–7 giorni lavorativi.</p>
            <p className="mt-3 text-muto">Se pensi solo di averla persa in casa, usa il blocco temporaneo.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                className="btn bg-mattone text-avorio hover:opacity-90"
                onClick={() => {
                  aggiorna(sel, { persa: true, bloccata: true });
                  setPersa("fatto");
                }}
              >
                Sì, blocca per sempre
              </button>
              <button type="button" className="btn btn-secondario" onClick={() => setPersa("chiusa")} autoFocus>
                No, torna indietro
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="occhiello text-salvia-testo">Fatto</p>
            <h2 className="titolo-2 mt-2 text-[1.8rem]">La carta **** {carta.ultime} è bloccata</h2>
            <p className="mt-3">Se qualcuno l&apos;ha usata, chiama il blocco carte per la denuncia e il rimborso delle spese non tue.</p>
            <p className="mt-5 flex items-center gap-3 rounded-[6px] border-2 border-mattone p-4">
              <Phone size={28} weight="light" className="text-mattone" aria-hidden />
              <span>
                <span className="cifre block font-serif text-[1.8rem] leading-none text-notte">{BANCA.bloccoCarte}</span>
                <span className="text-[0.9rem] font-semibold text-mattone">Numero dimostrativo: non chiamarlo</span>
              </span>
            </p>
            <button type="button" className="btn btn-primario mt-6" onClick={() => setPersa("chiusa")} autoFocus>
              Ho capito
            </button>
          </>
        )}
      </Dialogo>
    </div>
  );
}
