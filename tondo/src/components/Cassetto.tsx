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
import { fotoPizza } from "@/data/foto";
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
  const foto = r.tipo === "menu" ? fotoPizza(r.voceId) : undefined;

  return (
    <li className="border-b border-black/20 py-4 last:border-0">
      <div className="flex gap-3">
        <div className="h-16 w-16 flex-none">
          {foto ? (
            <img src={foto.piccola} width={120} height={120} alt="" className="h-full w-full scale-110" />
          ) : ricetta ? (
            <Pizza ricetta={ricetta} animata={false} className="h-full w-full" titolo="" />
          ) : (
            <div className="grid h-full w-full place-items-center rounded-[4px] bg-[var(--color-giallo)] font-[family-name:var(--font-titolo)] text-2xl font-extrabold italic" aria-hidden="true">
              {nome.slice(0, 1)}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="titolo-s">{nome}</p>
            <p className="prezzo whitespace-nowrap">{euro(prezzoUnitario(r) * r.qta)}</p>
          </div>
          {descr && <p className="mt-0.5 line-clamp-2 text-[0.88rem] text-[var(--color-nero-2)]">{descr}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-[4px] bg-white shadow-[inset_0_0_0_2px_var(--color-nero)]" role="group" aria-label={`Quantità di ${nome}`}>
              <button type="button" className="btn-icona" onClick={() => cambiaQta(r.id, -1)} aria-label={r.qta === 1 ? `Togli ${nome}` : `Una ${nome} in meno`}>
                <IcoMeno size={18} />
              </button>
              <span className="prezzo w-6 text-center" aria-live="polite">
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
                className="inline-flex min-h-12 items-center gap-1.5 px-2 font-bold underline decoration-2 underline-offset-4"
              >
                <IcoMatita size={18} /> Modifica
              </Link>
            )}
            {!noteAperte && (
              <button type="button" onClick={() => setNoteAperte(true)} className="inline-flex min-h-12 items-center px-2 font-bold underline decoration-2 underline-offset-4">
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
                    className="scelta min-h-12 px-3 text-[0.88rem] font-bold"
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
            className="absolute inset-0 bg-[rgb(20_20_20/0.6)]"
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
            className="absolute inset-x-0 bottom-0 flex max-h-[92dvh] flex-col bg-[var(--color-cartone-chiaro)] md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[460px] md:rounded-t-none"
            initial={ridotto ? { opacity: 0 } : entrata}
            animate={ridotto ? { opacity: 1 } : { x: 0, y: 0 }}
            exit={ridotto ? { opacity: 0 } : entrata}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
                        <div className="flex items-center justify-between border-b-2 border-[var(--color-nero)] px-5 pt-4 pb-3 md:px-6 md:pt-6">
              <h2 id="cassetto-titolo" className="titolo titolo-m">
                Nel cartone
              </h2>
              <button type="button" data-primo className="btn-icona" onClick={() => apri(false)} aria-label="Chiudi il cartone">
                <IcoChiudi size={20} />
              </button>
            </div>

            {!pronto || righe.length === 0 ? (
              <div className="px-5 pb-8 md:px-6">
                <p className="mt-4 text-lg font-bold">Il cartone è vuoto.</p>
                <p className="mt-1 text-[var(--color-nero-2)]">Componi la tua pizza o prendine una dal menu: qui trovi tutto prima di pagare.</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href="/componi" className="btn btn-nero" onClick={() => apri(false)}>
                    Componi la tua
                  </Link>
                  <Link href="/#menu" className="btn btn-chiaro" onClick={() => apri(false)}>
                    Apri il menu
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {modalita === "consegna" && (
                  <div className="mx-5 mt-3 mb-1 rounded-[4px] bg-white p-3.5 md:mx-6">
                    <p className="text-[0.92rem] font-semibold">
                      {t.mancanoPerGratis > 0 ? (
                        <>Mancano {euro(t.mancanoPerGratis)} alla consegna gratis</>
                      ) : (
                        <>Consegna gratis: ci pensiamo noi.</>
                      )}
                    </p>
                    <div
                      className="mt-2 h-2.5 overflow-hidden bg-[var(--color-cartone-chiaro)]"
                      role="progressbar"
                      aria-label="Verso la consegna gratis"
                      aria-valuemin={0}
                      aria-valuemax={30}
                      aria-valuenow={Math.round((netto / 100) * 100) / 100}
                    >
                      <div
                        className="h-full origin-left bg-[var(--color-nero)] transition-transform duration-500 ease-[var(--ease-morbido)]"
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
                <div className="bg-[var(--color-nero)] px-5 pt-4 text-[var(--color-carta)] su-scuro md:px-6" style={{ paddingBottom: "calc(16px + var(--sicuro-basso))" }}>
                  <dl className="space-y-1 text-[0.95rem]">
                    <div className="flex justify-between">
                      <dt>Prodotti</dt>
                      <dd>{euro(t.subtotale)}</dd>
                    </div>
                    {t.sconto > 0 && (
                      <div className="flex justify-between font-bold text-[var(--color-giallo)]">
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
                  <Link href="/cassa" onClick={() => apri(false)} className="btn btn-giallo mt-3 min-h-[58px] w-full justify-between text-[1.55rem]">
                    <span>Vai alla cassa</span>
                    <span className="prezzo text-[1.2rem]">{euro(t.totale)}</span>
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
