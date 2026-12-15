"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { voceMenu } from "@/data/menu";
import { SOGLIA_GRATIS } from "@/data/zone";
import { calcolaTotali, nomeRiga, prezzoUnitario, type Riga } from "@/lib/carrello";
import { descriviRicetta } from "@/lib/pizza";
import { euro } from "@/lib/soldi";
import { useIdratato, useTondo } from "@/lib/store";
import { zonaPerId } from "@/lib/zone";
import { IcoChiudi, IcoMatita, IcoMeno, IcoPiu } from "./Icone";
import { Pizza } from "./pizza/Pizza";

const NOTE_RAPIDE = ["Tagliata a spicchi", "Ben cotta", "Poco sale"];

function useSchermoLargo() {
  const [largo, setLargo] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const f = () => setLargo(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  return largo;
}

function RigaCarrello({ r }: { r: Riga }) {
  const cambiaQta = useTondo((s) => s.cambiaQta);
  const nota = useTondo((s) => s.nota);
  const apri = useTondo((s) => s.apriCassetto);
  const [noteAperte, setNoteAperte] = useState(!!r.note);
  const ricetta = r.tipo === "pizza" ? r.pizza.ricetta : voceMenu(r.voceId)?.ricetta;
  const descr = r.tipo === "pizza" ? descriviRicetta(r.pizza.ricetta) : voceMenu(r.voceId)?.descrizione;
  const nome = nomeRiga(r);

  return (
    <li className="border-b-2 border-dashed border-[var(--color-cartone-scuro)] py-4 last:border-0">
      <div className="flex gap-3">
        <div className="h-16 w-16 flex-none">
          {ricetta ? (
            <Pizza ricetta={ricetta} animata={false} className="h-full w-full" titolo="" />
          ) : (
            <div className="grid h-full w-full place-items-center rounded-full bg-[var(--color-pesca)] font-[family-name:var(--font-titolo)] text-xl font-black" aria-hidden="true">
              {nome.slice(0, 1)}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="titolo-s">{nome}</p>
            <p className="font-semibold whitespace-nowrap">{euro(prezzoUnitario(r) * r.qta)}</p>
          </div>
          {descr && <p className="mt-0.5 line-clamp-2 text-[0.88rem] text-[var(--color-nero-2)]">{descr}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-full bg-white ring-2 ring-[var(--color-nero)]" role="group" aria-label={`Quantità di ${nome}`}>
              <button type="button" className="btn-icona" onClick={() => cambiaQta(r.id, -1)} aria-label={r.qta === 1 ? `Togli ${nome}` : `Una ${nome} in meno`}>
                <IcoMeno size={18} />
              </button>
              <span className="w-6 text-center font-bold" aria-live="polite">
                {r.qta}
              </span>
              <button type="button" className="btn-icona" onClick={() => cambiaQta(r.id, 1)} aria-label={`Una ${nome} in più`} disabled={r.qta >= 20}>
                <IcoPiu size={18} />
              </button>
            </div>
            {r.tipo === "pizza" && (
              <Link
                href={`/componi?riga=${r.id}`}
                onClick={() => apri(false)}
                className="inline-flex min-h-12 items-center gap-1.5 rounded-full px-3 font-semibold hover:bg-black/5"
              >
                <IcoMatita size={18} /> Modifica
              </Link>
            )}
            {!noteAperte && (
              <button type="button" onClick={() => setNoteAperte(true)} className="inline-flex min-h-12 items-center rounded-full px-3 font-semibold underline decoration-2 underline-offset-4">
                Aggiungi una nota
              </button>
            )}
          </div>
          {noteAperte && (
            <div className="mt-2">
              <label className="sr-only" htmlFor={`nota-${r.id}`}>
                Nota per {nome}
              </label>
              <input
                id={`nota-${r.id}`}
                className="campo min-h-12 py-2 text-[0.95rem]"
                value={r.note}
                maxLength={120}
                placeholder="Es. ben cotta, tagliata a spicchi"
                onChange={(e) => nota(r.id, e.target.value)}
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {NOTE_RAPIDE.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className="min-h-11 rounded-full bg-white px-3 text-[0.88rem] font-semibold ring-2 ring-black/15 hover:ring-[var(--color-nero)]"
                    onClick={() => nota(r.id, r.note ? `${r.note}, ${n.toLowerCase()}` : n)}
                  >
                    + {n}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

export function Cassetto() {
  const aperto = useTondo((s) => s.cassetto);
  const apri = useTondo((s) => s.apriCassetto);
  const righe = useTondo((s) => s.righe);
  const modalita = useTondo((s) => s.modalita);
  const zonaId = useTondo((s) => s.zona);
  const codice = useTondo((s) => s.codice);
  const pronto = useIdratato((s) => s.pronto);
  const largo = useSchermoLargo();
  const ridotto = useReducedMotion();
  const pannello = useRef<HTMLDivElement>(null);
  const daRidare = useRef<HTMLElement | null>(null);

  const zona = zonaId ? zonaPerId(zonaId) : zonaPerId("z1");
  const t = calcolaTotali({ righe, modalita, zona: modalita === "consegna" ? zona : null, pizzaGratis: !!codice });
  const netto = t.subtotale - t.sconto;
  const quota = Math.min(1, netto / SOGLIA_GRATIS);

  // fuoco dentro il pannello, Esc per chiudere, fuoco restituito alla chiusura
  useEffect(() => {
    if (!aperto) return;
    daRidare.current = document.activeElement as HTMLElement;
    const t = window.setTimeout(() => pannello.current?.querySelector<HTMLElement>("[data-primo]")?.focus(), 60);
    const tasti = (e: KeyboardEvent) => {
      if (e.key === "Escape") apri(false);
      if (e.key === "Tab" && pannello.current) {
        const f = Array.from(pannello.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, [tabindex]:not([tabindex='-1'])"));
        if (!f.length) return;
        const primo = f[0];
        const ultimo = f[f.length - 1];
        if (e.shiftKey && document.activeElement === primo) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primo.focus();
        }
      }
    };
    document.addEventListener("keydown", tasti);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", tasti);
      document.documentElement.style.overflow = "";
      daRidare.current?.focus?.();
    };
  }, [aperto, apri]);

  const entrata = largo ? { x: "100%" } : { y: "100%" };

  return (
    <AnimatePresence>
      {aperto && (
        <div className="fixed inset-0 z-[70]">
          <motion.div
            className="absolute inset-0 bg-[rgb(26_26_26/0.55)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => apri(false)}
          />
          <motion.div
            ref={pannello}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cassetto-titolo"
            className="absolute inset-x-0 bottom-0 flex max-h-[92dvh] flex-col rounded-t-[28px] border-t-[3px] border-[var(--color-nero)] bg-[var(--color-cartone)] md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[460px] md:rounded-t-none md:rounded-l-[28px] md:border-t-0 md:border-l-[3px]"
            initial={ridotto ? { opacity: 0 } : entrata}
            animate={ridotto ? { opacity: 1 } : { x: 0, y: 0 }}
            exit={ridotto ? { opacity: 0 } : entrata}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-black/20 md:hidden" aria-hidden="true" />
            <div className="flex items-center justify-between px-5 pt-3 pb-2 md:px-6 md:pt-6">
              <h2 id="cassetto-titolo" className="titolo titolo-m">
                Il tuo ordine
              </h2>
              <button type="button" data-primo className="btn-icona bg-white ring-2 ring-[var(--color-nero)]" onClick={() => apri(false)} aria-label="Chiudi il carrello">
                <IcoChiudi size={20} />
              </button>
            </div>

            {!pronto || righe.length === 0 ? (
              <div className="px-5 pb-8 md:px-6">
                <p className="mt-2 text-lg font-semibold">Il cartone è vuoto.</p>
                <p className="mt-1 text-[var(--color-nero-2)]">Componi la tua pizza o prendine una dal menu: qui trovi tutto prima di pagare.</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href="/componi" className="btn btn-blu" onClick={() => apri(false)}>
                    Componi la tua
                  </Link>
                  <Link href="/#menu" className="btn btn-crema" onClick={() => apri(false)}>
                    Apri il menu
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {modalita === "consegna" && (
                  <div className="mx-5 mb-1 rounded-2xl bg-white p-3.5 ring-2 ring-[var(--color-nero)] md:mx-6">
                    <p className="text-[0.92rem] font-semibold">
                      {t.mancanoPerGratis > 0 ? (
                        <>Mancano {euro(t.mancanoPerGratis)} alla consegna gratis</>
                      ) : (
                        <>Consegna gratis: ci pensiamo noi.</>
                      )}
                    </p>
                    <div
                      className="mt-2 h-3 overflow-hidden rounded-full bg-[var(--color-cartone)] ring-2 ring-[var(--color-nero)]"
                      role="progressbar"
                      aria-label="Verso la consegna gratis"
                      aria-valuemin={0}
                      aria-valuemax={30}
                      aria-valuenow={Math.round((netto / 100) * 100) / 100}
                    >
                      <div
                        className="h-full origin-left rounded-full bg-[var(--color-pomodoro)] transition-transform duration-500 ease-[var(--ease-morbido)]"
                        style={{ transform: `scaleX(${quota})` }}
                      />
                    </div>
                  </div>
                )}
                <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 md:px-6">
                  {righe.map((r) => (
                    <RigaCarrello key={r.id} r={r} />
                  ))}
                </ul>
                <div className="border-t-[3px] border-[var(--color-nero)] bg-[var(--color-crema)] px-5 pt-4 md:px-6" style={{ paddingBottom: "calc(16px + var(--sicuro-basso))" }}>
                  <dl className="space-y-1 text-[0.95rem]">
                    <div className="flex justify-between">
                      <dt>Prodotti</dt>
                      <dd>{euro(t.subtotale)}</dd>
                    </div>
                    {t.sconto > 0 && (
                      <div className="flex justify-between font-semibold text-[var(--color-pomodoro-testo)]">
                        <dt>Pizza gratis della tessera</dt>
                        <dd>{euro(-t.sconto)}</dd>
                      </div>
                    )}
                    {modalita === "consegna" && (
                      <div className="flex justify-between">
                        <dt>Consegna{zonaId ? "" : " (da 2,50 €)"}</dt>
                        <dd>{t.consegna ? euro(t.consegna) : "Gratis"}</dd>
                      </div>
                    )}
                  </dl>
                  <Link href="/cassa" onClick={() => apri(false)} className="btn btn-blu mt-3 w-full justify-between text-[1.05rem]">
                    <span>Vai alla cassa</span>
                    <span>{euro(t.totale)}</span>
                  </Link>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
