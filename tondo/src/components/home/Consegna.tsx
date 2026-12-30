"use client";

import { useId, useState } from "react";
import { CARTONE_CHIUSO } from "@/data/foto";
import { SOGLIA_GRATIS, TEMPO_ASPORTO, ZONE } from "@/data/zone";
import { euro } from "@/lib/soldi";
import { useTondo } from "@/lib/store";
import { suggerimenti, trovaZona, zonaPerId, type EsitoZona } from "@/lib/zone";
import { Scorre } from "./Scorre";

/** Consegna: scrivi CAP o quartiere, la risposta esce sull'etichetta del cartone. */
export function Consegna() {
  const id = useId();
  const impostaZona = useTondo((s) => s.impostaZona);
  const impostaModalita = useTondo((s) => s.impostaModalita);
  const [testo, setTesto] = useState("");
  const [esito, setEsito] = useState<EsitoZona>({ stato: "vuoto" });
  const sugg = suggerimenti(testo).filter((q) => q.toLowerCase() !== testo.toLowerCase());

  function verifica(valore: string) {
    const e = trovaZona(valore);
    setEsito(e);
    if (e.stato === "ok") {
      impostaZona(e.zona.id, e.quartiere);
      impostaModalita("consegna");
    }
  }

  return (
    <section id="consegna" className="taglia-x relative bg-[var(--color-carta)] pt-14 md:pt-24" aria-labelledby="consegna-titolo">
      <div className="contenitore grid gap-x-16 lg:grid-cols-[1fr_0.9fr]">
        <div className="pb-4 lg:pb-24">
          <h2 id="consegna-titolo" className="titolo titolo-l">
            Te la portiamo a casa
          </h2>
          <p className="mt-4 max-w-[46ch] text-[1.05rem] leading-snug">
            Scrivi il CAP o il quartiere: ti diciamo costo e tempi. Sopra i {euro(SOGLIA_GRATIS)} la consegna è gratis in tutte le zone.
          </p>

          <form
            className="mt-6 max-w-[520px]"
            onSubmit={(e) => {
              e.preventDefault();
              verifica(testo);
            }}
          >
            <label htmlFor={`${id}-zona`} className="mb-2 block font-bold">
              CAP o quartiere di Alessandria
            </label>
            <div className="flex gap-2">
              <input
                id={`${id}-zona`}
                className="campo"
                value={testo}
                placeholder="Es. 15121 o Borgo Rovereto"
                onChange={(e) => {
                  setTesto(e.target.value);
                  if (esito.stato !== "vuoto") setEsito({ stato: "vuoto" });
                }}
                autoComplete="postal-code"
                inputMode="text"
              />
              <button type="submit" className="btn btn-nero flex-none">
                Verifica
              </button>
            </div>
            {sugg.length > 0 && (
              <ul className="mt-1 flex flex-wrap gap-x-4" aria-label="Quartieri suggeriti">
                {sugg.map((q) => (
                  <li key={q}>
                    <button
                      type="button"
                      className="link inline-flex min-h-11 items-center"
                      onClick={() => {
                        setTesto(q);
                        verifica(q);
                      }}
                    >
                      {q}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </form>

          <div aria-live="polite" className="max-w-[520px]">
            {esito.stato === "serve-quartiere" && (
              <div className="mt-4 border-l-[3px] border-[var(--color-nero)] pl-4">
                <p className="font-bold">15121 è tutta la città. In che quartiere sei?</p>
                <ul className="flex flex-wrap gap-x-4">
                  {[...zonaPerId("z1").quartieri, ...zonaPerId("z2").quartieri].map((q) => (
                    <li key={q}>
                      <button
                        type="button"
                        className="link inline-flex min-h-11 items-center"
                        onClick={() => {
                          setTesto(q);
                          verifica(q);
                        }}
                      >
                        {q}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {esito.stato === "fuori" && (
              <div className="mt-4 border-l-[3px] border-[var(--color-pomodoro)] pl-4">
                <p className="font-bold">{esito.testo}</p>
                <p className="mt-1 text-[0.94rem] text-[var(--color-nero-2)]">
                  Con l&apos;asporto la trovi pronta in {TEMPO_ASPORTO[0]}–{TEMPO_ASPORTO[1]} minuti, in via dei Martiri 31.
                </p>
              </div>
            )}
          </div>

          <table className="mt-8 w-full max-w-[620px] text-left text-[0.95rem]">
            <caption className="sr-only">Le tre zone di consegna</caption>
            <thead>
              <tr className="border-b-[3px] border-[var(--color-nero)] text-[0.8rem] tracking-[0.05em] uppercase">
                <th scope="col" className="py-2 pr-3 font-bold">
                  Zona
                </th>
                <th scope="col" className="py-2 pr-3 font-bold">
                  Costo
                </th>
                <th scope="col" className="py-2 font-bold">
                  Tempo
                </th>
              </tr>
            </thead>
            <tbody>
              {ZONE.map((z) => {
                const attiva = esito.stato === "ok" && esito.zona.id === z.id;
                return (
                  <tr key={z.id} className={`border-b border-black/15 align-top ${attiva ? "bg-[var(--color-giallo)]" : ""}`}>
                    <th scope="row" className="py-2.5 pr-3 pl-1 font-normal">
                      <strong className="block">{z.nome}</strong>
                      <span className="text-[0.86rem] text-[var(--color-nero-2)]">
                        {z.quartieri.join(", ")}
                        {z.minimo ? `. Ordine minimo ${euro(z.minimo)}` : ""}
                      </span>
                    </th>
                    <td className="prezzo py-3 pr-3 leading-normal">{euro(z.costo)}</td>
                    <td className="py-3 pr-1 font-bold whitespace-nowrap">
                      {z.tempo[0]}–{z.tempo[1]} min
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Il cartone chiuso, tagliato dal bordo: l'etichetta è la risposta */}
        <div className="relative z-[2] -mr-[30vw] -mb-16 ml-auto w-[104vw] max-w-[560px] lg:-mr-40 lg:-mb-28 lg:ml-0 lg:w-[calc(100%+6rem)] lg:max-w-none lg:self-end">
          <Scorre gira={2} className="relative rotate-[7deg]">
            <img
              src={CARTONE_CHIUSO.src}
              width={CARTONE_CHIUSO.w}
              height={CARTONE_CHIUSO.h}
              alt="Cartone della pizza chiuso, visto dall'alto"
              loading="lazy"
              decoding="async"
              className="ritaglio h-auto w-full"
            />
            <div className="absolute top-[24%] left-[13%] w-[52%] bg-white p-[4.5%] text-[var(--color-nero)] lg:w-[46%]">
              {esito.stato === "ok" ? (
                <>
                  <p className="text-[0.74rem] font-bold tracking-[0.06em] uppercase">Consegna a</p>
                  <p className="mt-1 font-[family-name:var(--font-titolo)] text-[clamp(1.7rem,3.2vw,2.9rem)] leading-[0.9] font-extrabold uppercase italic">
                    {esito.quartiere === "Frazioni" ? "Frazioni di Alessandria" : esito.quartiere}
                  </p>
                  <p className="mt-2 border-t-2 border-[var(--color-nero)] pt-2 leading-snug">
                    <span className="prezzo">{euro(esito.zona.costo)}</span> · {esito.zona.tempo[0]}–{esito.zona.tempo[1]} minuti
                  </p>
                  <p className="mt-1 text-[0.84rem] leading-snug text-[var(--color-nero-2)]">
                    Gratis sopra i {euro(SOGLIA_GRATIS)}.{esito.zona.minimo ? ` Ordine minimo ${euro(esito.zona.minimo)}.` : ""} Segnato per la cassa.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[0.74rem] font-bold tracking-[0.06em] uppercase">Consegna</p>
                  <p className="mt-1 font-[family-name:var(--font-titolo)] text-[clamp(1.7rem,3.2vw,2.9rem)] leading-[0.9] font-extrabold uppercase italic">
                    Da {euro(ZONE[0].costo)}
                  </p>
                  <p className="mt-2 border-t-2 border-[var(--color-nero)] pt-2 leading-snug">
                    {ZONE[0].tempo[0]}–{ZONE[ZONE.length - 1].tempo[1]} minuti, secondo la zona
                  </p>
                </>
              )}
            </div>
          </Scorre>
        </div>
      </div>
    </section>
  );
}
