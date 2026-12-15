"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { SOGLIA_GRATIS, TEMPO_ASPORTO, ZONE, type Zona } from "@/data/zone";
import { euro } from "@/lib/soldi";
import { useTondo } from "@/lib/store";
import { suggerimenti, trovaZona, zonaPerId, type EsitoZona } from "@/lib/zone";
import { IcoPin } from "../Icone";

/** Mappa stilizzata di Alessandria: Tanaro, Bormida, la Cittadella e tre anelli di consegna. */
export function MappaZone({ attiva, onScegli }: { attiva: Zona["id"] | null; onScegli?: (z: Zona["id"]) => void }) {
  const op = (id: Zona["id"]) => (attiva && attiva !== id ? 0.35 : 1);
  return (
    <svg viewBox="0 0 600 520" className="h-auto w-full" role="img" aria-label="Mappa delle zone di consegna di Alessandria: centro, primo giro e frazioni vicine">
      <rect width="600" height="520" rx="34" fill="#FFF6E9" />
      {/* zona 3 */}
      <path
        d="M300 34 C420 30 548 110 560 250 C572 380 470 490 320 494 C170 498 52 410 44 270 C36 130 170 38 300 34Z"
        fill="#A8C66C"
        opacity={op("z3")}
        style={{ transition: "opacity .3s" }}
        onClick={() => onScegli?.("z3")}
      />
      {/* zona 2 */}
      <path
        d="M300 118 C384 112 462 170 466 262 C470 352 398 414 306 416 C214 418 140 356 138 268 C136 178 214 122 300 118Z"
        fill="#F7B7A3"
        opacity={op("z2")}
        style={{ transition: "opacity .3s" }}
        onClick={() => onScegli?.("z2")}
      />
      {/* zona 1 */}
      <path
        d="M304 196 C352 194 392 228 390 270 C388 318 350 342 302 340 C256 338 222 308 224 266 C226 226 260 198 304 196Z"
        fill="#E5482F"
        opacity={op("z1")}
        style={{ transition: "opacity .3s" }}
        onClick={() => onScegli?.("z1")}
      />
      {/* Tanaro */}
      <path d="M-10 420 C90 380 140 330 170 250 C196 180 220 120 300 70 C360 32 430 20 610 10" fill="none" stroke="#2B3FBF" strokeWidth="18" strokeLinecap="round" />
      {/* Bormida */}
      <path d="M470 520 C480 440 500 380 520 320 C540 250 560 200 610 150" fill="none" stroke="#2B3FBF" strokeWidth="10" strokeLinecap="round" />
      {/* Cittadella: la stella a sei punte oltre il fiume */}
      <g transform="translate(150 190) rotate(10)">
        <polygon points="0,-30 9,-12 29,-14 17,3 27,21 7,19 0,36 -8,19 -27,21 -17,3 -29,-14 -9,-12" fill="#FFF6E9" stroke="#1A1A1A" strokeWidth="3" strokeLinejoin="round" />
      </g>
      <text x="120" y="248" fontFamily="var(--f-onest)" fontSize="15" fontWeight="700" fill="#1A1A1A">
        Cittadella
      </text>
      {/* etichette */}
      {[
        { x: 262, y: 236, t: "Centro", c: "#1A1A1A" },
        { x: 300, y: 395, t: "Cristo", c: "#1A1A1A" },
        { x: 400, y: 200, t: "Orti", c: "#1A1A1A" },
        { x: 196, y: 330, t: "Pista", c: "#1A1A1A" },
        { x: 470, y: 290, t: "Spinetta", c: "#1A1A1A" },
        { x: 360, y: 470, t: "Cabanette", c: "#1A1A1A" },
        { x: 268, y: 108, t: "Valmadonna", c: "#1A1A1A" },
        { x: 90, y: 380, t: "San Michele", c: "#1A1A1A" },
      ].map((l) => (
        <text key={l.t} x={l.x} y={l.y} fontFamily="var(--f-onest)" fontSize="15" fontWeight="700" fill={l.c} stroke="#FFF6E9" strokeWidth="4" paintOrder="stroke" strokeLinejoin="round">
          {l.t}
        </text>
      ))}
      <text x="540" y="40" textAnchor="end" fontFamily="var(--f-onest)" fontSize="13" fontWeight="600" fill="#2B3FBF">
        Tanaro
      </text>
      {/* Tondo */}
      <g transform="translate(318 280)">
        <circle r="24" fill="#1A1A1A" />
        <circle r="15" fill="#E9B872" />
        <circle r="10" fill="#E5482F" />
        <circle cx="-3" cy="-2" r="2.6" fill="#FFF6E9" />
        <circle cx="4" cy="3" r="2.2" fill="#FFF6E9" />
      </g>
      <text x="348" y="296" fontFamily="var(--f-unbounded)" fontSize="15" fontWeight="800" fill="#1A1A1A" stroke="#FFF6E9" strokeWidth="4" paintOrder="stroke" strokeLinejoin="round">
        Tondo
      </text>
    </svg>
  );
}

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

  const attiva = esito.stato === "ok" ? esito.zona.id : null;

  return (
    <section data-tinta="pesca" id="consegna" className="sezione bg-[var(--color-pesca)]" aria-labelledby="consegna-titolo">
      <div className="contenitore grid items-start gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <div>
          <p className="occhiello">Consegna e asporto</p>
          <h2 id="consegna-titolo" className="titolo titolo-l mt-2">
            Arriviamo fin lì?
          </h2>
          <p className="mt-4 max-w-[46ch] text-[var(--color-nero-2)]">
            Scrivi il CAP o il quartiere. Ti diciamo subito quanto costa e quanto ci mettiamo. Sopra i {euro(SOGLIA_GRATIS)} la consegna è gratis, ovunque.
          </p>

          <form
            className="mt-6"
            onSubmit={(e) => {
              e.preventDefault();
              verifica(testo);
            }}
          >
            <label htmlFor={`${id}-zona`} className="mb-2 block font-semibold">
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
              <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Quartieri suggeriti">
                {sugg.map((q) => (
                  <li key={q}>
                    <button
                      type="button"
                      className="min-h-12 rounded-full bg-[var(--color-crema)] px-3.5 text-[0.92rem] font-semibold ring-2 ring-black/15 hover:ring-[var(--color-nero)]"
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

          <div aria-live="polite" className="mt-5">
            {esito.stato === "ok" && (
              <div className="rounded-[24px] border-[3px] border-[var(--color-nero)] bg-[var(--color-crema)] p-5 shadow-[0_6px_0_rgb(26_26_26/0.2)]">
                <p className="titolo titolo-s">
                  {esito.quartiere === "Frazioni" ? "Frazioni di Alessandria" : esito.quartiere}: ci arriviamo.
                </p>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl bg-[var(--color-pesca-chiaro)] p-2">
                    <dt className="text-[0.8rem] font-semibold">Zona</dt>
                    <dd className="titolo text-[0.98rem]">{esito.zona.nome}</dd>
                  </div>
                  <div className="rounded-2xl bg-[var(--color-pesca-chiaro)] p-2">
                    <dt className="text-[0.8rem] font-semibold">Consegna</dt>
                    <dd className="titolo text-[0.98rem]">{euro(esito.zona.costo)}</dd>
                  </div>
                  <div className="rounded-2xl bg-[var(--color-pesca-chiaro)] p-2">
                    <dt className="text-[0.8rem] font-semibold">Tempo</dt>
                    <dd className="titolo text-[0.98rem]">
                      {esito.zona.tempo[0]}–{esito.zona.tempo[1]}′
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 text-[0.92rem] text-[var(--color-nero-2)]">
                  Gratis sopra i {euro(SOGLIA_GRATIS)}.{esito.zona.minimo ? ` Ordine minimo ${euro(esito.zona.minimo)}.` : ""} L&apos;abbiamo già segnato per la cassa.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href="/componi" className="btn btn-blu btn-piccolo">
                    Componi la tua
                  </Link>
                  <Link href="/#menu" className="btn btn-crema btn-piccolo">
                    Scegli dal menu
                  </Link>
                </div>
              </div>
            )}
            {esito.stato === "serve-quartiere" && (
              <div className="rounded-[24px] bg-[var(--color-crema)] p-5 ring-2 ring-[var(--color-nero)]">
                <p className="font-semibold">15121 è tutta la città. In che quartiere sei?</p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {[...zonaPerId("z1").quartieri, ...zonaPerId("z2").quartieri].map((q) => (
                    <li key={q}>
                      <button
                        type="button"
                        className="min-h-12 rounded-full bg-white px-3.5 text-[0.92rem] font-semibold ring-2 ring-black/15 hover:ring-[var(--color-nero)]"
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
              <div className="rounded-[24px] bg-[var(--color-crema)] p-5 ring-2 ring-[var(--color-nero)]">
                <p className="font-semibold">{esito.testo}</p>
                <p className="mt-1 text-[0.92rem] text-[var(--color-nero-2)]">
                  Con l&apos;asporto la trovi pronta in {TEMPO_ASPORTO[0]}–{TEMPO_ASPORTO[1]} minuti, in via dei Martiri 31.
                </p>
              </div>
            )}
          </div>

          <ul className="mt-6 grid gap-2 sm:grid-cols-3" aria-label="Le zone">
            {ZONE.map((z) => (
              <li key={z.id} className="flex items-center gap-2.5 rounded-2xl bg-[var(--color-crema)]/70 p-3">
                <span className="h-5 w-5 flex-none rounded-full ring-2 ring-[var(--color-nero)]" style={{ background: z.colore }} aria-hidden="true" />
                <span className="text-[0.9rem] leading-tight">
                  <strong className="block">{z.nome}</strong>
                  {euro(z.costo)} · {z.tempo[0]}–{z.tempo[1]} min
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div id="dove" className="relative scroll-mt-28">
          <div className="overflow-hidden rounded-[34px] border-[3px] border-[var(--color-nero)] shadow-[0_10px_0_rgb(26_26_26/0.2)]">
            <MappaZone attiva={attiva} />
          </div>
          <p className="etichetta absolute -bottom-5 left-6 bg-[var(--color-nero)] text-[var(--color-crema)]" style={{ rotate: "-3deg" }}>
            <IcoPin size={18} /> Via dei Martiri 31, Alessandria
          </p>
        </div>
      </div>
    </section>
  );
}
