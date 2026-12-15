"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarCheck, CheckCircle, DownloadSimple, FilePdf, Info, WarningCircle } from "@phosphor-icons/react";
import { CONSULENTI, consulente, type IdMotivo } from "@data/consulenti";
import { BANCA } from "@data/filiale";
import { MODALITA, MOTIVI, motivo, type IdModalita } from "@data/motivi";
import { prossimiLavorativi } from "@/lib/festivi";
import { creaIcs, scarica } from "@/lib/ics";
import { useOra } from "@/lib/ora";
import { pdfChecklist } from "@/lib/pdf";
import { codicePrenotazione, consulentiPer, slotDelGiorno, type Slot } from "@/lib/slot";
import { useBanca, type Prenotazione } from "@/lib/store";
import { dataBreve, dataLunga, hhmm, nomeGiorno, adesso } from "@/lib/tempo";
import { Ritratto } from "../Ritratto";
import { TestataFlusso } from "../TestataFlusso";
import { Passi } from "./Passi";

const PASSI = ["Motivo", "Modalità", "Consulente", "Giorno e ora", "I tuoi dati", "Riepilogo"];

type Dati = { nome: string; telefono: string; email: string; cliente: "" | "si" | "no"; nota: string };
type Errori = Partial<Record<keyof Dati, string>>;

export function valida(d: Dati): Errori {
  const e: Errori = {};
  if (d.nome.trim().split(/\s+/).length < 2) e.nome = "Scrivi nome e cognome, per esempio Maria Rossi.";
  const cifre = d.telefono.replace(/[\s.\-/]/g, "").replace(/^\+39/, "");
  if (!/^\+?\d{8,13}$/.test(cifre)) e.telefono = "Scrivi un numero di telefono con almeno 8 cifre, per esempio 333 123 4567.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email = "Controlla l'email: deve avere una @ e un punto, per esempio maria@esempio.it.";
  if (!d.cliente) e.cliente = "Dicci se sei già cliente: ci aiuta a preparare l'incontro.";
  return e;
}

const quandoTesto = (p: Pick<Prenotazione, "giorno" | "inizio" | "durata">) =>
  `${dataLunga(p.giorno)}, dalle ${hhmm(p.inizio)} alle ${hhmm(p.inizio + p.durata)}`;

export function Prenota() {
  const q = useSearchParams();
  const precompila = useBanca((s) => s.precompila);
  const setPrecompila = useBanca((s) => s.setPrecompila);
  const aggiungi = useBanca((s) => s.aggiungiPrenotazione);
  const ora = useOra(60_000);
  const riduci = useReducedMotion();

  const [passo, setPasso] = useState(0);
  const [mot, setMot] = useState<IdMotivo | null>(null);
  const [mod, setMod] = useState<IdModalita | null>(null);
  const [cons, setCons] = useState<string>("primo");
  const [giorno, setGiorno] = useState<string | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [dati, setDati] = useState<Dati>({ nome: "", telefono: "", email: "", cliente: "", nota: "" });
  const [toccati, setToccati] = useState<Partial<Record<keyof Dati, boolean>>>({});
  const [inviato, setInviato] = useState(false);
  const [spunte, setSpunte] = useState<number[]>([]);
  const [fatta, setFatta] = useState<Prenotazione | null>(null);
  const [avviso, setAvviso] = useState("");
  const titoloPasso = useRef<HTMLHeadingElement>(null);
  const primoRender = useRef(true);

  // precompilazione: dal calcolatore del mutuo, dall'area clienti o da ?motivo=
  useEffect(() => {
    const m = q.get("motivo") as IdMotivo | null;
    if (precompila) {
      setMot(precompila.motivo);
      setDati((d) => ({ ...d, nota: precompila.nota, ...(precompila.dati ? { ...precompila.dati, cliente: "si" as const } : {}) }));
      if (precompila.consulente) setCons(precompila.consulente);
      setPasso(1);
    } else if (m && motivo(m)) {
      setMot(m);
      const c = q.get("consulente");
      if (c && consulente(c)) setCons(c);
      setPasso(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // a ogni passo il focus va al titolo: chi usa lo screen reader sente dove si trova
  useEffect(() => {
    if (primoRender.current) {
      primoRender.current = false;
      return;
    }
    titoloPasso.current?.focus({ preventScroll: true });
    titoloPasso.current?.closest("section")?.scrollIntoView({ block: "start", behavior: riduci ? "auto" : "smooth" });
  }, [passo, fatta, riduci]);

  const giorni = useMemo(() => (ora ? prossimiLavorativi(ora.ora.iso, 15) : []), [ora]);
  const slotPer = (g: string) => (mot ? slotDelGiorno(mot, cons, g, ora && g === ora.ora.iso ? ora.ora.minuti : undefined) : []);
  const slotGiorno = giorno ? slotPer(giorno) : [];
  const m = mot ? motivo(mot)! : null;
  const consigliati = mot ? consulentiPer(mot) : CONSULENTI;
  const errori = valida(dati);
  const mostraErrore = (k: keyof Dati) => (toccati[k] || inviato) && errori[k];

  const avanti = () => {
    setAvviso("");
    if (passo === 0 && !mot) return setAvviso("Scegli il motivo dell'appuntamento per continuare.");
    if (passo === 1 && !mod) return setAvviso("Scegli come preferisci parlare con noi.");
    if (passo === 3 && !slot) return setAvviso("Scegli un giorno e un orario libero.");
    if (passo === 4) {
      setInviato(true);
      if (Object.keys(errori).length) {
        setAvviso(`Ci sono ${Object.keys(errori).length === 1 ? "un campo da correggere" : `${Object.keys(errori).length} campi da correggere`}.`);
        const primo = (["nome", "telefono", "email", "cliente"] as const).find((k) => errori[k]);
        document.getElementById(`campo-${primo}`)?.focus();
        return;
      }
    }
    setPasso((p) => p + 1);
  };

  const conferma = () => {
    if (!mot || !mod || !slot || !giorno) return;
    const codice = codicePrenotazione(`${dati.email}|${giorno}|${slot.inizio}|${adesso()}`);
    const p: Prenotazione = {
      codice,
      motivo: mot,
      modalita: mod,
      consulente: slot.consulente,
      giorno,
      inizio: slot.inizio,
      durata: m!.durata,
      nome: dati.nome.trim(),
      telefono: dati.telefono.trim(),
      email: dati.email.trim(),
      cliente: dati.cliente === "si",
      nota: dati.nota.trim(),
      creata: adesso(),
      spuntati: spunte,
      stato: "attiva",
    };
    aggiungi(p);
    setPrecompila(null);
    setFatta(p);
  };

  const scaricaIcs = (p: Prenotazione) => {
    const c = consulente(p.consulente)!;
    const modo = MODALITA.find((x) => x.id === p.modalita)!;
    scarica(
      `appuntamento-${p.codice}.ics`,
      creaIcs({
        uid: p.codice,
        giorno: p.giorno,
        inizio: p.inizio,
        durata: p.durata,
        titolo: `${motivo(p.motivo)!.titolo} con ${c.nome} (demo)`,
        descrizione: `Credito Cittadella (banca inventata, demo Apex Media). Codice ${p.codice}. Modalità: ${modo.titolo}. Porta: ${motivo(p.motivo)!.documenti.join("; ")}.`,
        luogo: p.modalita === "filiale" ? `${BANCA.indirizzo}, ${BANCA.cap} ${BANCA.citta}` : modo.titolo,
      }),
      "text/calendar;charset=utf-8",
    );
  };

  const scaricaPdf = async (p: Prenotazione) => {
    const bytes = await pdfChecklist({
      codice: p.codice,
      motivo: motivo(p.motivo)!.titolo,
      quando: quandoTesto(p),
      modalita: MODALITA.find((x) => x.id === p.modalita)!.titolo,
      consulente: `${consulente(p.consulente)!.nome}, ${consulente(p.consulente)!.ruolo}`,
      documenti: motivo(p.motivo)!.documenti,
      spuntati: p.spuntati,
    });
    scarica(`documenti-${p.codice}.pdf`, bytes as BlobPart, "application/pdf");
  };

  const anim = riduci
    ? {}
    : { initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -16 }, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const } };

  /* ======================= CONFERMA ======================= */
  if (fatta) {
    const c = consulente(fatta.consulente)!;
    return (
      <>
        <TestataFlusso id="consulente" sotto="Prenotazione registrata in questo browser." />
        <section className="contenitore griglia gap-y-10 py-14 md:py-20" aria-labelledby="titolo-passo">
          <div className="col-span-12 lg:col-span-7">
            <p className="flex items-center gap-2 font-semibold text-salvia-testo">
              <CheckCircle size={26} weight="light" aria-hidden /> Appuntamento fissato
            </p>
            <h2 id="titolo-passo" ref={titoloPasso} tabIndex={-1} className="titolo-2 mt-3 outline-none">
              Ci vediamo {nomeGiorno(fatta.giorno)} alle {hhmm(fatta.inizio)}
            </h2>
            <p className="introduzione mt-4">
              {quandoTesto(fatta)}, con {c.nome}. {fatta.modalita === "filiale" ? `In filiale, ${BANCA.indirizzo}.` : fatta.modalita === "video" ? "In videochiamata: il link arriva per email il giorno prima." : "Ti chiamiamo noi al numero che ci hai lasciato."}
            </p>
            <div className="foglio mt-8 flex flex-wrap items-center justify-between gap-6 p-6">
              <div>
                <p className="text-[0.95rem] text-muto">Codice della prenotazione</p>
                <p className="cifre mt-1 font-serif text-[2rem] tracking-[0.06em] text-notte">{fatta.codice}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="btn btn-primario" onClick={() => scaricaIcs(fatta)}>
                  <CalendarCheck size={22} weight="light" aria-hidden /> Aggiungi al calendario
                </button>
                <button type="button" className="btn btn-secondario" onClick={() => scaricaPdf(fatta)}>
                  <FilePdf size={22} weight="light" aria-hidden /> Documenti da portare (PDF)
                </button>
              </div>
            </div>
            <p className="mt-6 flex items-start gap-3 rounded-[6px] border border-mattone/40 bg-carta p-4 text-[1rem]">
              <Info size={22} weight="light" className="mt-0.5 shrink-0 text-mattone" aria-hidden />
              <span>
                <strong>Demo: nessuna prenotazione è stata inviata.</strong> I dati restano solo in questo browser. In un sito vero qui partirebbero
                email e SMS di conferma.
              </span>
            </p>
            <p className="mt-6">
              Devi cambiare qualcosa?{" "}
              <Link href={`/prenota/gestisci?codice=${fatta.codice}`} className="link">
                Modifica o cancella la prenotazione
              </Link>
            </p>
          </div>
          <aside className="col-span-12 lg:col-span-4 lg:col-start-9" aria-label="Documenti da portare">
            <div className="foglio p-6">
              <p className="occhiello">Da portare</p>
              <ul className="mt-4 space-y-3">
                {motivo(fatta.motivo)!.documenti.map((d, i) => (
                  <li key={d} className="flex gap-3">
                    <span aria-hidden className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-[3px] border ${fatta.spuntati.includes(i) ? "border-notte bg-notte text-avorio" : "border-muto"}`}>
                      {fatta.spuntati.includes(i) && "✓"}
                    </span>
                    <span>
                      {d}
                      {fatta.spuntati.includes(i) && <span className="sr-only"> (già pronto)</span>}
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

  return (
    <>
      <TestataFlusso id="consulente" sotto="Sei passi, circa due minuti. Alla fine ti diciamo quali documenti portare.">
        <Passi passi={PASSI} corrente={passo} vai={(i) => setPasso(i)} />
      </TestataFlusso>

      <section className="contenitore griglia gap-y-10 py-12 md:py-16" aria-labelledby="titolo-passo">
        <div className="col-span-12 lg:col-span-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={passo} {...anim}>
              {/* ============ 1. MOTIVO ============ */}
              {passo === 0 && (
                <fieldset>
                  <legend className="contents">
                    <h2 id="titolo-passo" ref={titoloPasso} tabIndex={-1} className="titolo-2 outline-none">
                      Di cosa vuoi parlare?
                    </h2>
                  </legend>
                  <p className="mt-3 text-muto">Scegli l&apos;argomento: ti proponiamo il consulente giusto e ti diciamo cosa portare.</p>
                  <div className="mt-8 grid gap-3 md:grid-cols-2">
                    {MOTIVI.map((x) => (
                      <label key={x.id} className="scelta">
                        <input
                          type="radio"
                          name="motivo"
                          value={x.id}
                          checked={mot === x.id}
                          onChange={() => {
                            setMot(x.id);
                            setSlot(null);
                            setAvviso("");
                          }}
                          className="sr-only"
                        />
                        <span className="block font-semibold text-notte">{x.titolo}</span>
                        <span className="mt-1 block text-[1rem] text-muto">{x.riga}</span>
                        <span className="cifre mt-2 block text-[0.875rem] text-ottone-testo">Circa {x.durata} minuti</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {/* ============ 2. MODALITÀ ============ */}
              {passo === 1 && (
                <fieldset>
                  <legend className="contents">
                    <h2 id="titolo-passo" ref={titoloPasso} tabIndex={-1} className="titolo-2 outline-none">
                      Come preferisci parlarci?
                    </h2>
                  </legend>
                  {precompila && (
                    <p className="mt-4 flex gap-3 rounded-[6px] bg-carta p-4 text-[1rem]">
                      <Info size={22} weight="light" className="mt-0.5 shrink-0 text-ottone-testo" aria-hidden />
                      <span>
                        Abbiamo già scelto il motivo <strong>{m?.titolo}</strong> e aggiunto una nota: «{precompila.nota}». Puoi cambiarli tornando indietro.
                      </span>
                    </p>
                  )}
                  <div className="mt-8 grid gap-3">
                    {MODALITA.map((x) => (
                      <label key={x.id} className="scelta">
                        <input type="radio" name="modalita" value={x.id} checked={mod === x.id} onChange={() => (setMod(x.id), setAvviso(""))} className="sr-only" />
                        <span className="block font-semibold text-notte">{x.titolo}</span>
                        <span className="mt-1 block text-[1rem] text-muto">{x.riga}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {/* ============ 3. CONSULENTE ============ */}
              {passo === 2 && (
                <fieldset>
                  <legend className="contents">
                    <h2 id="titolo-passo" ref={titoloPasso} tabIndex={-1} className="titolo-2 outline-none">
                      Con chi vuoi parlare?
                    </h2>
                  </legend>
                  <p className="mt-3 text-muto">Per «{m?.titolo}» ti consigliamo queste persone. Se non hai preferenze, scegli il primo disponibile: trovi più orari.</p>
                  <div className="mt-8 grid gap-3 md:grid-cols-2">
                    <label className="scelta md:col-span-2">
                      <input type="radio" name="consulente" value="primo" checked={cons === "primo"} onChange={() => (setCons("primo"), setSlot(null))} className="sr-only" />
                      <span className="block font-semibold text-notte">Il primo disponibile</span>
                      <span className="mt-1 block text-[1rem] text-muto">Ti mostriamo tutti gli orari liberi dei consulenti adatti.</span>
                    </label>
                    {consigliati.map((c) => (
                      <label key={c.id} className="scelta">
                        <input type="radio" name="consulente" value={c.id} checked={cons === c.id} onChange={() => (setCons(c.id), setSlot(null))} className="sr-only" />
                        <span className="flex items-center gap-4">
                          <Ritratto c={c} className="h-16 w-16 shrink-0" />
                          <span>
                            <span className="block font-semibold text-notte">{c.nome}</span>
                            <span className="block text-[0.95rem] text-ottone-testo">{c.ruolo}</span>
                            <span className="mt-1 block text-[0.95rem] text-muto">{c.breve}</span>
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {/* ============ 4. GIORNO E ORA ============ */}
              {passo === 3 && (
                <div>
                  <h2 id="titolo-passo" ref={titoloPasso} tabIndex={-1} className="titolo-2 outline-none">
                    Quando ti va bene?
                  </h2>
                  <p className="mt-3 text-muto">
                    L&apos;incontro dura circa <strong className="cifre text-grafite">{m?.durata} minuti</strong>. Ti mostriamo i prossimi 15 giorni lavorativi: weekend e festivi
                    sono esclusi.
                  </p>
                  <fieldset className="mt-8">
                    <legend className="font-semibold text-notte">1. Scegli il giorno</legend>
                    <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-3 [scrollbar-width:thin]">
                      {giorni.map((g) => {
                        const n = slotPer(g).length;
                        const sel = g === giorno;
                        return (
                          <label
                            key={g}
                            className={`relative flex w-[5.6rem] shrink-0 cursor-pointer flex-col items-center rounded-[6px] border px-2 py-3 text-center transition-colors has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ottone-testo ${
                              n === 0 ? "cursor-not-allowed border-pietra opacity-50" : sel ? "border-notte bg-notte text-avorio" : "border-pietra-2 bg-carta hover:border-ottone"
                            }`}
                          >
                            <input
                              type="radio"
                              name="giorno"
                              value={g}
                              disabled={n === 0}
                              checked={sel}
                              onChange={() => {
                                setGiorno(g);
                                setSlot(null);
                              }}
                              className="sr-only"
                            />
                            <span className="text-[0.85rem] capitalize">{nomeGiorno(g).slice(0, 3)}</span>
                            <span className="cifre font-serif text-[1.35rem] leading-tight">{dataBreve(g)}</span>
                            <span className={`cifre text-[0.8rem] ${sel ? "text-ottone-chiaro" : "text-muto"}`}>{n === 0 ? "pieno" : `${n} orari`}</span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                  {giorno && (
                    <fieldset className="mt-8">
                      <legend className="font-semibold text-notte">2. Scegli l&apos;ora di {dataLunga(giorno)}</legend>
                      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                        {slotGiorno.map((s) => {
                          const sel = slot?.inizio === s.inizio;
                          return (
                            <label
                              key={s.inizio}
                              className={`cursor-pointer rounded-[4px] border px-2 py-2.5 text-center transition-colors has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ottone-testo ${
                                sel ? "border-notte bg-notte text-avorio" : "border-pietra-2 bg-carta hover:border-ottone"
                              }`}
                            >
                              <input type="radio" name="ora" value={s.inizio} checked={sel} onChange={() => (setSlot(s), setAvviso(""))} className="sr-only" />
                              <span className="cifre block text-[1.1rem] font-semibold">{hhmm(s.inizio)}</span>
                              {cons === "primo" && <span className={`block truncate text-[0.78rem] ${sel ? "text-ottone-chiaro" : "text-muto"}`}>{consulente(s.consulente)!.nome.split(" ")[0]}</span>}
                            </label>
                          );
                        })}
                      </div>
                      {slot && (
                        <p className="mt-4 text-[1rem]" aria-live="polite">
                          Hai scelto <strong>{quandoTesto({ giorno, inizio: slot.inizio, durata: m!.durata })}</strong>, con {consulente(slot.consulente)!.nome}.
                        </p>
                      )}
                    </fieldset>
                  )}
                </div>
              )}

              {/* ============ 5. DATI ============ */}
              {passo === 4 && (
                <div>
                  <h2 id="titolo-passo" ref={titoloPasso} tabIndex={-1} className="titolo-2 outline-none">
                    Come ti contattiamo?
                  </h2>
                  <p className="mt-3 flex items-start gap-2 text-muto">
                    <Info size={20} weight="light" className="mt-1 shrink-0" aria-hidden />
                    Questi dati restano nel tuo browser e non vengono inviati a nessuno: è una demo.
                  </p>
                  <div className="mt-8 grid gap-6 md:grid-cols-2">
                    {(
                      [
                        ["nome", "Nome e cognome", "text", "name", "Maria Rossi"],
                        ["telefono", "Telefono", "tel", "tel", "333 123 4567"],
                        ["email", "Email", "email", "email", "maria@esempio.it"],
                      ] as const
                    ).map(([k, etichetta, tipo, auto, es]) => (
                      <div key={k} className={k === "nome" ? "md:col-span-2" : ""}>
                        <label htmlFor={`campo-${k}`} className="etichetta">
                          {etichetta}
                        </label>
                        <input
                          id={`campo-${k}`}
                          type={tipo}
                          autoComplete={auto}
                          inputMode={k === "telefono" ? "tel" : undefined}
                          value={dati[k]}
                          onChange={(e) => setDati({ ...dati, [k]: e.target.value })}
                          onBlur={() => setToccati({ ...toccati, [k]: true })}
                          aria-invalid={mostraErrore(k) ? true : undefined}
                          aria-describedby={`aiuto-${k}${mostraErrore(k) ? ` errore-${k}` : ""}`}
                          className="campo"
                        />
                        <p id={`aiuto-${k}`} className="aiuto mt-1">
                          Per esempio: {es}
                        </p>
                        {mostraErrore(k) && (
                          <p id={`errore-${k}`} className="errore">
                            <WarningCircle size={20} weight="light" className="shrink-0" aria-hidden /> {errori[k]}
                          </p>
                        )}
                      </div>
                    ))}
                    <fieldset className="md:col-span-1" aria-describedby={mostraErrore("cliente") ? "errore-cliente" : undefined}>
                      <legend className="etichetta">Sei già cliente di Credito Cittadella?</legend>
                      <div className="mt-1 flex gap-3">
                        {(["si", "no"] as const).map((v, i) => (
                          <label key={v} className="scelta !py-3">
                            <input
                              id={i === 0 ? "campo-cliente" : undefined}
                              type="radio"
                              name="cliente"
                              value={v}
                              checked={dati.cliente === v}
                              onChange={() => setDati({ ...dati, cliente: v })}
                              className="sr-only"
                            />
                            <span className="font-semibold">{v === "si" ? "Sì" : "No"}</span>
                          </label>
                        ))}
                      </div>
                      {mostraErrore("cliente") && (
                        <p id="errore-cliente" className="errore">
                          <WarningCircle size={20} weight="light" className="shrink-0" aria-hidden /> {errori.cliente}
                        </p>
                      )}
                    </fieldset>
                    <div className="md:col-span-2">
                      <label htmlFor="campo-nota" className="etichetta">
                        Vuoi dirci qualcosa prima? <span className="font-normal text-muto">(facoltativo)</span>
                      </label>
                      <textarea id="campo-nota" rows={3} value={dati.nota} onChange={(e) => setDati({ ...dati, nota: e.target.value })} className="campo" />
                    </div>
                  </div>
                </div>
              )}

              {/* ============ 6. RIEPILOGO ============ */}
              {passo === 5 && slot && giorno && m && (
                <div>
                  <h2 id="titolo-passo" ref={titoloPasso} tabIndex={-1} className="titolo-2 outline-none">
                    Controlla e conferma
                  </h2>
                  <dl className="foglio mt-8 divide-y divide-pietra">
                    {(
                      [
                        ["Motivo", m.titolo, 0],
                        ["Modalità", MODALITA.find((x) => x.id === mod)!.titolo, 1],
                        ["Consulente", `${consulente(slot.consulente)!.nome}, ${consulente(slot.consulente)!.ruolo}`, 2],
                        ["Quando", quandoTesto({ giorno, inizio: slot.inizio, durata: m.durata }), 3],
                        ["Contatti", `${dati.nome} · ${dati.telefono} · ${dati.email}`, 4],
                      ] as const
                    ).map(([k, v, p]) => (
                      <div key={k} className="grid gap-1 p-5 sm:grid-cols-[9rem_1fr_auto] sm:items-baseline sm:gap-4">
                        <dt className="text-muto">{k}</dt>
                        <dd className="font-semibold text-notte">{v}</dd>
                        <dd>
                          <button type="button" className="link text-[0.95rem]" onClick={() => setPasso(p)}>
                            Cambia<span className="sr-only"> {k.toLowerCase()}</span>
                          </button>
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <fieldset className="mt-10">
                    <legend>
                      <span className="titolo-3 block">Documenti da portare</span>
                      <span className="mt-1 block text-muto">Spunta quello che hai già pronto: lo ritrovi nel PDF dopo la conferma.</span>
                    </legend>
                    <ul className="mt-5 space-y-2">
                      {m.documenti.map((d, i) => (
                        <li key={d}>
                          <label className="flex cursor-pointer items-start gap-3 rounded-[4px] p-2 hover:bg-carta">
                            <input
                              type="checkbox"
                              checked={spunte.includes(i)}
                              onChange={(e) => setSpunte(e.target.checked ? [...spunte, i] : spunte.filter((x) => x !== i))}
                              className="mt-1 h-5 w-5 shrink-0 accent-[var(--c-notte)]"
                            />
                            <span>{d}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </fieldset>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {avviso && (
            <p role="alert" className="errore mt-6 text-[1rem]">
              <WarningCircle size={22} weight="light" className="shrink-0" aria-hidden /> {avviso}
            </p>
          )}

          <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-pietra pt-8">
            {passo < 5 ? (
              <button type="button" className="btn btn-primario" onClick={avanti}>
                Continua
              </button>
            ) : (
              <button type="button" className="btn btn-primario" onClick={conferma}>
                Conferma la prenotazione
              </button>
            )}
            {passo > 0 && (
              <button type="button" className="btn btn-secondario" onClick={() => setPasso((p) => p - 1)}>
                Indietro
              </button>
            )}
            <p className="text-[0.95rem] text-muto">Puoi tornare a qualsiasi passo senza perdere quello che hai scritto.</p>
          </div>
        </div>

        <aside className="col-span-12 lg:col-span-3 lg:col-start-10" aria-label="La tua scelta finora">
          <div className="foglio sticky top-[calc(var(--h-banner)+var(--h-header)+1.5rem)] p-6">
            <p className="occhiello">La tua scelta</p>
            <dl className="mt-4 space-y-3 text-[1rem]">
              <div>
                <dt className="text-muto">Motivo</dt>
                <dd className="font-semibold text-notte">{m?.titolo ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-muto">Modalità</dt>
                <dd className="font-semibold text-notte">{MODALITA.find((x) => x.id === mod)?.titolo ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-muto">Consulente</dt>
                <dd className="font-semibold text-notte">{slot ? consulente(slot.consulente)!.nome : cons === "primo" ? "Il primo disponibile" : consulente(cons)?.nome}</dd>
              </div>
              <div>
                <dt className="text-muto">Quando</dt>
                <dd className="cifre font-semibold text-notte">{slot && giorno ? `${dataBreve(giorno)}, ${hhmm(slot.inizio)}` : "—"}</dd>
              </div>
            </dl>
            <p className="mt-6 flex items-start gap-2 border-t border-pietra pt-4 text-[0.9rem] text-muto">
              <DownloadSimple size={18} weight="light" className="mt-0.5 shrink-0" aria-hidden />
              Alla fine: file per il calendario e lista dei documenti in PDF.
            </p>
          </div>
        </aside>
      </section>
    </>
  );
}
