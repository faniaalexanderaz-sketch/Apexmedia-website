"use client";

// Conversione principale: modulo corto in tre passi. Il contatto finisce nel CRM del gestionale
// (colonna "Nuovi", fonte "Sito web") nello stesso istante, anche se il gestionale è aperto in un'altra scheda.

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { CORSI, ELENCO_CORSI, OBIETTIVI } from "@/data/catalogo";
import { createLead } from "@/lib/repo";
import type { IdCorso } from "@/lib/tipi";
import { avviaStore } from "@/lib/store";
import { Icona } from "@/components/ui/Icona";
import { LineeCinetiche } from "@/components/ui/LineeCinetiche";
import { Righe } from "./Righe";
import { useSceltaProva } from "./scelta";

const GIORNI = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];
const PASSI = ["Obiettivo", "Corso e giorno", "Contatto"];

export function ProvaGratuita() {
  const scelta = useSceltaProva();
  const [passo, setPasso] = useState(0);
  const [obiettivo, setObiettivo] = useState("");
  const [corso, setCorso] = useState<IdCorso | "">("");
  const [giorno, setGiorno] = useState("");
  const [nome, setNome] = useState("");
  const [telefono, setTelefono] = useState("");
  const [consenso, setConsenso] = useState(false);
  const [errori, setErrori] = useState<Record<string, string>>({});
  const [inviato, setInviato] = useState<string | null>(null);
  const titoloPasso = useRef<HTMLHeadingElement>(null);
  const id = useId();

  useEffect(() => {
    if (scelta.corso) setCorso(scelta.corso);
    if (scelta.giorno) setGiorno(scelta.giorno);
  }, [scelta.corso, scelta.giorno]);

  const vai = (n: number) => {
    setErrori({});
    setPasso(n);
    requestAnimationFrame(() => titoloPasso.current?.focus());
  };

  const avanti = () => {
    if (passo === 0 && !obiettivo) return setErrori({ obiettivo: "Scegli un obiettivo: ci serve per proporti il corso giusto." });
    if (passo === 1 && !corso) return setErrori({ corso: "Scegli un corso. Se non sai quale, scegli Functional: va bene per iniziare." });
    vai(passo + 1);
  };

  const invia = (e: React.FormEvent) => {
    e.preventDefault();
    if (passo < 2) return avanti();
    const err: Record<string, string> = {};
    if (nome.trim().length < 2) err.nome = "Scrivi il tuo nome, anche solo il nome di battesimo.";
    const cifre = telefono.replace(/[^\d]/g, "");
    if (cifre.length < 9 || cifre.length > 13) err.telefono = "Il numero sembra incompleto. Scrivilo con il prefisso, es. 347 123 4567.";
    if (!consenso) err.consenso = "Serve il tuo consenso per poterti richiamare.";
    setErrori(err);
    if (Object.keys(err).length) return;
    avviaStore();
    createLead({ nome, telefono, obiettivo, corso: corso || undefined, giorno: giorno || undefined });
    setInviato(nome.trim().split(" ")[0]);
  };

  return (
    <section id="prova" className="relative overflow-hidden bg-cipria" aria-labelledby="prova-titolo">
      <LineeCinetiche scorre variante="sezione" className="absolute -right-[8%] top-10 hidden w-[44%] lg:block" />
      <div className="relative mx-auto grid max-w-[1440px] gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-28">
        <div className="lg:col-span-5">
          <p className="occhiello">Prova gratuita</p>
          <Righe id="prova-titolo" className="titolo titolo-sezione mt-4" righe={["Prima", "lezione", "gratis."]} />
          <ol className="mt-10 grid gap-5">
            {[
              ["Compili il modulo", "Tre domande, meno di un minuto."],
              ["Ti chiamiamo entro oggi", "Fissiamo giorno e corso, e ti diciamo cosa portare."],
              ["Vieni alla prova", "Il trainer ti segue per tutta la lezione. Dopo, decidi con calma."],
            ].map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2.5rem_1fr] gap-3">
                <span className="num grid h-10 w-10 place-items-center rounded-full bg-grafite text-[0.95rem] font-semibold text-gesso">{i + 1}</span>
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="text-[0.95rem] text-grafite-2">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <div className="rounded-[var(--radius-l)] bg-carta p-5 shadow-[var(--ombra-l)] sm:p-8">
            {inviato ? (
              <div className="py-4" role="status">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-cobalto text-gesso">
                  <Icona nome="ok" size={28} />
                </span>
                <h3 className="titolo-m mt-6 text-[2rem]" tabIndex={-1}>
                  Grazie, {inviato}.
                </h3>
                <p className="mt-3 text-[1.15rem]">Ti chiamiamo entro oggi per fissare la prova.</p>
                <p className="mt-2 text-grafite-2">
                  Ti chiamerà il numero {"0131 555 042"}. Se non rispondi, ti scriviamo su WhatsApp.
                </p>
                <div className="mt-8 rounded-[var(--radius-m)] border border-dashed border-cobalto bg-cobalto-velo p-4">
                  <p className="occhiello text-cobalto">Questa è una demo</p>
                  <p className="mt-1 text-[0.95rem]">Il tuo contatto è appena arrivato nel CRM del titolare, colonna &ldquo;Nuovi&rdquo;. Vuoi vederlo?</p>
                  <Link href="/gestionale/crm" className="btn btn-primario btn-s mt-3">
                    Apri il gestionale <Icona nome="freccia" size={16} />
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={invia} noValidate aria-describedby={`${id}-passo`}>
                <div className="flex items-center gap-2" aria-hidden="true">
                  {PASSI.map((p, i) => (
                    <span key={p} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= passo ? "bg-cobalto" : "bg-linea"}`} />
                  ))}
                </div>
                <p id={`${id}-passo`} className="mt-3 text-[0.85rem] font-semibold text-grafite-2">
                  Passo <span className="num">{passo + 1}</span> di <span className="num">3</span> · {PASSI[passo]}
                </p>

                {passo === 0 && (
                  <fieldset className="mt-5">
                    <legend>
                      <h3 ref={titoloPasso} tabIndex={-1} className="titolo-m text-[1.6rem] outline-none">
                        Cosa vuoi ottenere?
                      </h3>
                    </legend>
                    <div className="mt-5 grid gap-2" role="radiogroup" aria-invalid={!!errori.obiettivo} aria-describedby={errori.obiettivo ? `${id}-e-ob` : undefined}>
                      {OBIETTIVI.map((o) => (
                        <label key={o} className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-[var(--radius-m)] border-[1.5px] px-4 transition-colors ${obiettivo === o ? "border-cobalto bg-cobalto-velo" : "border-linea-forte hover:border-grafite"}`}>
                          <input type="radio" name="obiettivo" value={o} checked={obiettivo === o} onChange={() => setObiettivo(o)} className="h-5 w-5 accent-[var(--color-cobalto)]" />
                          <span className="font-medium">{o}</span>
                        </label>
                      ))}
                    </div>
                    {errori.obiettivo && <p id={`${id}-e-ob`} className="errore">{errori.obiettivo}</p>}
                  </fieldset>
                )}

                {passo === 1 && (
                  <div className="mt-5">
                    <h3 ref={titoloPasso} tabIndex={-1} className="titolo-m text-[1.6rem] outline-none">
                      Quale corso e quando?
                    </h3>
                    <fieldset className="mt-5">
                      <legend className="etichetta">Corso</legend>
                      <div className="flex flex-wrap gap-2">
                        {ELENCO_CORSI.map((c) => (
                          <label key={c} className="chip has-[:checked]:border-grafite has-[:checked]:bg-grafite has-[:checked]:text-gesso has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-arancio">
                            <input type="radio" name="corso" className="sr-only" checked={corso === c} onChange={() => setCorso(c)} />
                            {CORSI[c].nome} <span className="num text-[0.8rem] opacity-70">{CORSI[c].durata} min</span>
                          </label>
                        ))}
                      </div>
                      {errori.corso && <p className="errore">{errori.corso}</p>}
                    </fieldset>
                    <fieldset className="mt-6">
                      <legend className="etichetta">
                        Giorno preferito <span className="font-normal text-grafite-3">(facoltativo)</span>
                      </legend>
                      <div className="flex flex-wrap gap-2">
                        {GIORNI.map((g) => (
                          <label key={g} className="chip has-[:checked]:border-grafite has-[:checked]:bg-grafite has-[:checked]:text-gesso has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-arancio">
                            <input type="radio" name="giorno" className="sr-only" checked={giorno === g} onChange={() => setGiorno(g)} />
                            {g}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                )}

                {passo === 2 && (
                  <div className="mt-5">
                    <h3 ref={titoloPasso} tabIndex={-1} className="titolo-m text-[1.6rem] outline-none">
                      A chi telefoniamo?
                    </h3>
                    <div className="mt-5 grid gap-4">
                      <div>
                        <label className="etichetta" htmlFor={`${id}-nome`}>
                          Nome
                        </label>
                        <input id={`${id}-nome`} className="campo" autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} aria-invalid={!!errori.nome} aria-describedby={errori.nome ? `${id}-e-nome` : undefined} />
                        {errori.nome && <p id={`${id}-e-nome`} className="errore">{errori.nome}</p>}
                      </div>
                      <div>
                        <label className="etichetta" htmlFor={`${id}-tel`}>
                          Telefono
                        </label>
                        <input id={`${id}-tel`} className="campo num" type="tel" inputMode="tel" autoComplete="tel" placeholder="347 123 4567" value={telefono} onChange={(e) => setTelefono(e.target.value)} aria-invalid={!!errori.telefono} aria-describedby={errori.telefono ? `${id}-e-tel` : undefined} />
                        {errori.telefono && <p id={`${id}-e-tel`} className="errore">{errori.telefono}</p>}
                      </div>
                      <label className="flex cursor-pointer items-start gap-3 text-[0.9rem] text-grafite-2">
                        <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-cobalto)]" checked={consenso} onChange={(e) => setConsenso(e.target.checked)} aria-invalid={!!errori.consenso} />
                        <span>Acconsento a essere ricontattato da Kinetica per fissare la prova. Niente newsletter, niente pubblicità.</span>
                      </label>
                      {errori.consenso && <p className="errore -mt-2">{errori.consenso}</p>}
                    </div>
                  </div>
                )}

                <div className="mt-8 flex items-center justify-between gap-3">
                  {passo > 0 ? (
                    <button type="button" className="btn btn-quieto" onClick={() => vai(passo - 1)}>
                      <Icona nome="indietro" size={18} /> Indietro
                    </button>
                  ) : (
                    <span className="text-[0.85rem] text-grafite-3">Gratis, senza impegno</span>
                  )}
                  <button type="submit" className="btn btn-azione h-[52px] px-6">
                    {passo < 2 ? "Avanti" : "Richiedi la prova gratuita"} <Icona nome="freccia" size={18} />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
