"use client";

import { adesso } from "@/lib/tempo";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BellRinging, DeviceMobile, Info, X } from "@phosphor-icons/react";
import { SERVIZI_CODA, servizioCoda, type IdServizioCoda } from "@data/servizi";
import { etichetta, prendiNumero, statoTicket, tabellone } from "@/lib/coda";
import { useOra } from "@/lib/ora";
import { statoFiliale } from "@/lib/stato";
import { useBanca, useCaricato, type Ticket as TTicket } from "@/lib/store";
import { Tabellone } from "../Tabellone";
import { TestataFlusso } from "../TestataFlusso";
import { StellaTicket } from "./StellaTicket";

const BASE_SIM = 75 * 60_000;

/** Millisecondi "dall'apertura" per un ticket: reali o simulati. */
function msDi(t: Pick<TTicket, "simulato" | "origine" | "base">, adesso: number, msReali: number) {
  return t.simulato ? t.base + (adesso - t.origine) : msReali;
}

export function Ticket() {
  const q = useSearchParams();
  const o = useOra(1_000);
  const caricato = useCaricato();
  const ticket = useBanca((s) => s.ticket);
  const setTicket = useBanca((s) => s.setTicket);
  const riduci = useReducedMotion();
  const [sim, setSim] = useState<{ origine: number } | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const titolo = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (q.get("simula") === "1") setSim({ origine: Date.now() });
  }, [q]);

  const stato = o ? statoFiliale(o.ora) : null;
  const aperto = !!stato?.sportelloAperto;
  const modoSim = !aperto && !!sim;
  const seme = o ? (modoSim ? `sim-${o.ora.iso}` : o.ora.iso) : "";
  const msOra = o && stato ? (modoSim ? BASE_SIM + (o.adesso - sim!.origine) : stato.msDaApertura) : 0;

  // stato del ticket in corso
  const st = ticket && o && stato ? statoTicket(ticket.servizio, ticket.numero, ticket.seme, msDi(ticket, o.adesso, stato.msDaApertura)) : null;
  const ticketVivo = !!ticket && !!o && (ticket.simulato || ticket.seme === o.ora.iso) && (ticket.simulato || aperto);

  // avviso quando mancano 2 persone: nella pagina + vibrazione
  useEffect(() => {
    if (!ticket || !st || ticket.avvisato) return;
    if (st.fase === "quasi" || st.fase === "chiamato") {
      setAvviso(st.fase === "chiamato" ? `Tocca a te: vai allo sportello ${st.sportello}.` : `Mancano ${st.davanti === 1 ? "una persona" : `${st.davanti} persone`}: avvicinati allo sportello ${st.sportello}.`);
      try {
        navigator.vibrate?.([220, 120, 220]);
      } catch {}
      setTicket({ ...ticket, avvisato: true });
    }
  }, [st, ticket, setTicket]);

  const prendi = (s: IdServizioCoda) => {
    if (!o) return;
    const t: TTicket = {
      servizio: s,
      numero: prendiNumero(s, seme, msOra),
      seme,
      simulato: modoSim,
      origine: modoSim ? sim!.origine : 0,
      base: modoSim ? BASE_SIM : 0,
      creato: adesso(),
      avvisato: false,
    };
    setTicket(t);
    setAvviso(null);
    requestAnimationFrame(() => titolo.current?.focus());
  };

  const annulla = () => {
    setTicket(null);
    setAvviso(null);
  };

  if (!o || !stato || !caricato) {
    return (
      <>
        <TestataFlusso id="sportello" sotto="Il numero arriva sul telefono: puoi aspettare dove vuoi." />
        <p className="contenitore py-16 text-muto">Controllo la coda…</p>
      </>
    );
  }

  /* ============ SPORTELLO CHIUSO ============ */
  if (!aperto && !sim && !ticketVivo) {
    return (
      <>
        <TestataFlusso id="sportello" sotto="Il numero arriva sul telefono: puoi aspettare dove vuoi." />
        <section className="contenitore griglia gap-y-10 py-14 md:py-20" aria-labelledby="titolo-chiuso">
          <div className="col-span-12 lg:col-span-7">
            <p className="flex items-center gap-3 font-semibold text-notte">
              <span className="punto-vivo" data-aperto="false" aria-hidden /> {stato.breve}
            </p>
            <h2 id="titolo-chiuso" className="titolo-2 mt-4">
              Adesso non puoi prendere il numero
            </h2>
            <p className="introduzione mt-4">
              Il ticket si prende quando lo sportello è aperto: dal lunedì al venerdì, 8:30–13:30 e 14:45–16:00. {stato.dettaglio}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href="/prenota" className="btn btn-primario">
                Prenota un appuntamento invece
              </Link>
              <button type="button" className="link text-[1.0625rem]" onClick={() => setSim({ origine: Date.now() })}>
                Guarda come funziona (simulazione)
              </button>
            </div>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <div className="foglio p-6 text-[1rem]">
              <p className="occhiello">Per fare da solo</p>
              <p className="mt-3">
                Il bancomat sotto il portico funziona 24 ore su 24: prelievi e versamenti.{" "}
                <Link href="/servizi" className="link">
                  Stato dei bancomat
                </Link>
              </p>
            </div>
          </div>
        </section>
      </>
    );
  }

  const tab = SERVIZI_CODA.map((s) => ({ s, t: tabellone(s.id, seme, msOra) }));
  const anim = riduci ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 }, transition: { duration: 0.3 } };

  return (
    <>
      <TestataFlusso id="sportello" sotto="Il numero arriva sul telefono: puoi aspettare dove vuoi. Ti avvisiamo quando mancano due persone." />

      {(modoSim || ticket?.simulato) && (
        <p className="contenitore mt-6 flex items-start gap-3 text-[1rem]" role="note">
          <Info size={22} weight="light" className="mt-0.5 shrink-0 text-ottone-testo" aria-hidden />
          <span>
            <strong>Simulazione:</strong> lo sportello adesso è chiuso, quindi ti mostriamo una coda di prova. Qui la coda avanza ogni 20–40 secondi.
          </span>
        </p>
      )}

      {/* avviso a 2 persone */}
      <div aria-live="assertive" className="contenitore">
        <AnimatePresence>
          {avviso && (
            <motion.div {...anim} role="alert" className="su-notte mt-6 flex items-start gap-4 rounded-[6px] border-l-4 border-ottone bg-notte p-5 text-avorio">
              <BellRinging size={28} weight="light" className="shrink-0 text-ottone-chiaro" aria-hidden />
              <p className="flex-1 text-[1.125rem] font-semibold">{avviso}</p>
              <button type="button" onClick={() => setAvviso(null)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-notte-2" aria-label="Chiudi l'avviso">
                <X size={20} weight="light" aria-hidden />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <section className="contenitore griglia gap-y-12 py-10 md:py-14">
        <div className="col-span-12 lg:col-span-7">
          <AnimatePresence mode="wait" initial={false}>
            {ticket && st && ticketVivo ? (
              <motion.div key="ticket" {...anim}>
                <h2 ref={titolo} tabIndex={-1} className="titolo-2 outline-none">
                  {st.fase === "chiamato" ? "Tocca a te" : st.fase === "passato" ? "Il tuo numero è passato" : "Il tuo numero"}
                </h2>
                <div className="mt-8 grid items-center gap-8 sm:grid-cols-[minmax(0,20rem)_1fr]">
                  <StellaTicket
                    codice={etichetta(ticket.servizio, ticket.numero)}
                    servizio={servizioCoda(ticket.servizio).nome}
                    chiamato={st.fase === "chiamato"}
                  />
                  <div aria-live="polite">
                    {st.fase === "chiamato" ? (
                      <p className="text-[1.25rem]">
                        Vai allo <strong className="cifre text-notte">sportello {st.sportello}</strong>. Ti aspettiamo.
                      </p>
                    ) : st.fase === "passato" ? (
                      <>
                        <p className="text-[1.125rem]">Lo sportello ha chiamato altri numeri dopo il tuo. Se sei in filiale, chiedi all&apos;ingresso: ti facciamo passare.</p>
                        <button type="button" className="btn btn-primario mt-6" onClick={() => prendi(ticket.servizio)}>
                          Prendi un nuovo numero
                        </button>
                      </>
                    ) : (
                      <dl className="space-y-5">
                        <div>
                          <dt className="text-muto">Davanti a te</dt>
                          <dd className="cifre font-serif text-[2.4rem] leading-tight text-notte">
                            {st.davanti} {st.davanti === 1 ? "persona" : "persone"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muto">Tempo stimato</dt>
                          <dd className="cifre font-serif text-[2.4rem] leading-tight text-notte">circa {st.minuti} min</dd>
                        </div>
                        <div>
                          <dt className="text-muto">Sportello</dt>
                          <dd className="cifre text-[1.25rem] font-semibold text-notte">{st.sportello}</dd>
                        </div>
                      </dl>
                    )}
                  </div>
                </div>
                <div className="mt-10 flex flex-wrap gap-4 border-t border-pietra pt-6">
                  <button type="button" className="btn btn-secondario" onClick={annulla}>
                    Rinuncia al numero
                  </button>
                </div>
                <p className="mt-6 flex items-start gap-3 text-[1rem] text-muto">
                  <DeviceMobile size={22} weight="light" className="mt-0.5 shrink-0" aria-hidden />
                  Tieni aperta questa pagina sul telefono, oppure aggiungila alla schermata Home (Condividi → Aggiungi a Home): il numero resta salvato.
                </p>
              </motion.div>
            ) : (
              <motion.div key="scegli" {...anim}>
                <h2 ref={titolo} tabIndex={-1} className="titolo-2 outline-none">
                  Per quale servizio?
                </h2>
                <p className="mt-3 text-muto">Accanto a ogni servizio vedi quante persone aspettano adesso e quanto ci vorrà.</p>
                <ul className="mt-8 divide-y divide-pietra border-y border-pietra">
                  {tab.map(({ s, t }) => (
                    <li key={s.id} className="grid gap-4 py-6 sm:grid-cols-[1fr_auto] sm:items-center">
                      <div>
                        <p className="titolo-3">
                          <span className="cifre mr-2 text-ottone-testo">{s.lettera}</span>
                          {s.nome}
                        </p>
                        <p className="mt-1 text-[1rem] text-muto">{s.riga}</p>
                        <p className="cifre mt-2 font-semibold text-notte">
                          {t.inAttesa} {t.inAttesa === 1 ? "persona" : "persone"} in attesa · circa {t.minuti} min
                        </p>
                      </div>
                      <button type="button" className="btn btn-primario" onClick={() => prendi(s.id)}>
                        Prendi il numero<span className="sr-only"> per {s.nome}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* tabellone "Ora serviamo" */}
        <aside className="col-span-12 lg:col-span-4 lg:col-start-9" aria-labelledby="titolo-tabellone">
          <div className="su-notte rounded-[6px] bg-notte p-6 text-avorio">
            <p className="flex items-center justify-between">
              <span id="titolo-tabellone" className="occhiello">
                Ora serviamo
              </span>
              <span className="flex items-center gap-2 text-[0.85rem] text-avorio/80">
                <span className="punto-vivo" data-aperto="true" aria-hidden /> in diretta
              </span>
            </p>
            <ul className="mt-5 space-y-4">
              {tab.map(({ s, t }) => (
                <li key={s.id} className="flex items-center justify-between gap-4 border-t border-avorio/15 pt-4">
                  <span className="text-[1rem]">{s.nome}</span>
                  <span className="flex items-center gap-3">
                    <Tabellone valore={etichetta(s.id, t.ultimo)} etichetta={`${s.nome}, ora serviamo`} className="text-[1.5rem] [&_.palette]:bg-notte-2" componi={false} />
                    <span className="cifre w-8 text-right text-[0.85rem] text-ottone-chiaro" aria-label={`sportello ${t.sportello}`}>
                      S{t.sportello}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </>
  );
}
