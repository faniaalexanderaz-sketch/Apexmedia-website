"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { MOTIVI, motivo as trovaMotivo } from "@data/motivi";
import { nomeCompleto, persona, qualifica } from "@data/equipe";
import { STUDIO } from "@data/studio";
import { giorniAgenda, nuovoCodice, professionisti, prossimoLibero, slotDelGiorno, type Prenotazione, type Slot } from "@/lib/agenda";
import { aggiungiGiorni, dataLunga, giornoDi, hhmm, quandoBreve } from "@/lib/tempo";
import { scaricaIcs } from "@/lib/ics";
import { getLenis } from "@/lib/gsap";
import { useStato } from "../Stato";
import { Attenzione, Bimbo, Calendario, Cartella, Chiudi, Freccia, Fulmine, Gruppo, Indietro, Kit, Pillola, Scarica, Sorriso, Spunta, Telefono, Tessera, Foglio } from "../Icone";

// Prenotazione in 5 passi, pensata per il pollice. Tutto finto: resta nel browser.

const ICONE: Record<string, React.ComponentType<{ size?: number }>> = {
  prima: Cartella,
  igiene: Sorriso,
  urgenza: Fulmine,
  controllo: Spunta,
  ortodonzia: Foglio,
  bambino: Bimbo,
};

const PASSI = ["Motivo", "Con chi", "Quando", "I tuoi dati", "Riepilogo"];
const NOTE_RAPIDE = ["Ho paura del dentista", "Porto le radiografie", "Ho un fondo sanitario", "Prendo anticoagulanti"];
const GIORNI_CORTI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];

type Dati = { nome: string; telefono: string; email: string; primaVolta: boolean | null; note: string };

export default function Cassetto() {
  const { cassetto, chiudiCassetto, ora, prenotazioni, aggiungiPrenotazione } = useStato();
  const pr = cassetto.preset;
  const completo = !!(pr.motivo && pr.persona && pr.data && pr.inizio !== undefined);

  const [passo, setPasso] = useState(completo ? 3 : pr.motivo && pr.motivo !== "urgenza" ? 1 : 0);
  const [mot, setMot] = useState<string | null>(pr.motivo ?? null);
  const [chi, setChi] = useState<string>(pr.persona ?? "primo");
  const [giorno, setGiorno] = useState<string | null>(pr.data ?? null);
  const [slot, setSlot] = useState<Slot | null>(completo ? { inizio: pr.inizio!, persona: pr.persona! } : null);
  const [dati, setDati] = useState<Dati>({ nome: "", telefono: "", email: "", primaVolta: null, note: pr.nota ?? "" });
  const [errori, setErrori] = useState<Partial<Record<keyof Dati, string>>>({});
  const [fatta, setFatta] = useState<Prenotazione | null>(null);
  const [daUrgenza, setDaUrgenza] = useState(false);

  const scatola = useRef<HTMLDivElement>(null);
  const titolo = useRef<HTMLHeadingElement>(null);
  const prima = useRef<HTMLElement | null>(null);

  // Apertura: blocca lo scroll della pagina, ricorda il fuoco, Esc chiude, Tab resta dentro.
  useEffect(() => {
    prima.current = document.activeElement as HTMLElement;
    document.documentElement.classList.add("bloccato");
    getLenis()?.stop();
    const tasti = (e: KeyboardEvent) => {
      if (e.key === "Escape") chiudiCassetto();
      if (e.key !== "Tab" || !scatola.current) return;
      const f = scatola.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, textarea, [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const [a, z] = [f[0], f[f.length - 1]];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    };
    document.addEventListener("keydown", tasti);
    return () => {
      document.removeEventListener("keydown", tasti);
      document.documentElement.classList.remove("bloccato");
      getLenis()?.start();
      prima.current?.focus?.();
    };
  }, [chiudiCassetto]);

  useEffect(() => {
    titolo.current?.focus();
    scatola.current?.querySelector(".cassetto-corpo")?.scrollTo({ top: 0 });
  }, [passo, fatta]);

  const m = mot ? trovaMotivo(mot) : null;
  const persone = useMemo(() => (mot ? professionisti(mot) : []), [mot]);
  const giorni = useMemo(() => (ora ? giorniAgenda(ora) : []), [ora]);

  const slotPer = (data: string) => (ora && mot ? slotDelGiorno(mot, chi, data, prenotazioni, ora) : []);
  const giornoScelto = giorno ?? giorni.find((d) => slotPer(d).length) ?? null;
  const slots = giornoScelto ? slotPer(giornoScelto) : [];

  // Urgenza: i primi posti del primo giorno utile, con chiunque.
  const urgenti = useMemo(() => {
    if (mot !== "urgenza" || !ora) return null;
    const p = prossimoLibero("urgenza", "primo", prenotazioni, ora);
    if (!p) return null;
    return { data: p.data, slot: slotDelGiorno("urgenza", "primo", p.data, prenotazioni, ora).slice(0, 4) };
  }, [mot, ora, prenotazioni]);

  const scegliMotivo = (id: string) => {
    setMot(id);
    setChi("primo");
    setGiorno(null);
    setSlot(null);
    if (id !== "urgenza") setPasso(1);
  };

  const scegliUrgente = (data: string, s: Slot) => {
    setChi(s.persona);
    setGiorno(data);
    setSlot(s);
    setDaUrgenza(true);
    setPasso(3);
  };

  const valida = () => {
    const e: typeof errori = {};
    if (dati.nome.trim().length < 3) e.nome = "Scrivi nome e cognome.";
    if (dati.telefono.replace(/\D/g, "").length < 9) e.telefono = "Serve un numero di telefono di almeno 9 cifre: ti chiamiamo solo se dobbiamo spostare.";
    if (dati.email && !/^\S+@\S+\.\S+$/.test(dati.email)) e.email = "Controlla l'indirizzo email, oppure lascialo vuoto.";
    if (dati.primaVolta === null) e.primaVolta = "Dicci se è la prima volta: per una prima visita teniamo più tempo.";
    setErrori(e);
    if (Object.keys(e).length) {
      const k = Object.keys(e)[0];
      document.getElementById(`campo-${k}`)?.focus();
      return false;
    }
    return true;
  };

  const conferma = () => {
    if (!m || !slot || !giornoScelto) return;
    const p: Prenotazione = {
      codice: nuovoCodice(),
      motivo: m.id,
      persona: slot.persona,
      data: giornoScelto,
      inizio: slot.inizio,
      durata: m.durata,
      nome: dati.nome.trim(),
      telefono: dati.telefono.trim(),
      email: dati.email.trim(),
      primaVolta: !!dati.primaVolta,
      note: dati.note.trim(),
      creata: new Date().toISOString(),
    };
    aggiungiPrenotazione(p);
    setFatta(p);
  };

  const indietro = () => {
    if (passo === 3 && daUrgenza) {
      setDaUrgenza(false);
      setPasso(0);
    } else setPasso((p) => Math.max(0, p - 1));
  };
  const quandoTesto = (data: string, min: number) => (ora ? quandoBreve(data, min, ora.data) : hhmm(min));
  const chiP = slot ? persona(slot.persona) : null;

  return (
    <>
      <div className="velo" onClick={chiudiCassetto} aria-hidden />
      <div className="cassetto" ref={scatola} role="dialog" aria-modal="true" aria-labelledby="cassetto-titolo">
        <div className="cassetto-testa">
          {!fatta && passo > 0 && (
            <button className="icona-btn" onClick={indietro} aria-label="Torna al passo precedente">
              <Indietro size={22} />
            </button>
          )}
          <h2 id="cassetto-titolo">{fatta ? "Prenotazione fatta" : `Prenota · ${PASSI[passo]}`}</h2>
          <button className="icona-btn" onClick={chiudiCassetto} aria-label="Chiudi la prenotazione">
            <Chiudi size={22} />
          </button>
        </div>
        <div className="cassetto-passi" aria-hidden>
          {PASSI.map((p, i) => (
            <span key={p} data-fatto={fatta || i <= passo ? "" : undefined} />
          ))}
        </div>
        <p className="sr" aria-live="polite">
          {fatta ? "Prenotazione confermata" : `Passo ${passo + 1} di ${PASSI.length}: ${PASSI[passo]}`}
        </p>

        <div className="cassetto-corpo">
          {fatta ? (
            <Conferma p={fatta} quando={quandoTesto(fatta.data, fatta.inizio)} titolo={titolo} />
          ) : passo === 0 ? (
            <>
              <h3 ref={titolo} tabIndex={-1}>
                Perché vuoi venire?
              </h3>
              <p className="morbido">Ci serve per darti il tempo giusto e la persona giusta.</p>
              {urgenti && (
                <div className="urgenza" role="region" aria-label="Urgenza">
                  <p style={{ display: "flex", gap: "0.5rem", alignItems: "center", fontWeight: 600 }}>
                    <Attenzione size={20} /> Hai dolore adesso? Chiamaci, è più veloce.
                  </p>
                  <a className="tel num" href={`tel:${STUDIO.urgenzeLink}`}>
                    <Telefono size={24} /> {STUDIO.urgenze}
                  </a>
                  <p style={{ fontSize: "0.9375rem" }}>Oppure prendi uno dei primi posti per le urgenze ({ora ? quandoTesto(urgenti.data, urgenti.slot[0]?.inizio ?? 0).split(" alle")[0] : ""}):</p>
                  <div className="slot-oggi">
                    {urgenti.slot.map((s) => (
                      <button key={s.inizio} className="num" onClick={() => scegliUrgente(urgenti.data, s)}>
                        {hhmm(s.inizio)}
                      </button>
                    ))}
                  </div>
                  <button className="link" style={{ color: "var(--color-porcellana)" }} onClick={() => setPasso(1)}>
                    Scegli un altro giorno <Freccia size={18} />
                  </button>
                </div>
              )}
              <div className="voci">
                {MOTIVI.map((x) => {
                  const I = ICONE[x.id] ?? Kit;
                  return (
                    <button key={x.id} className="voce-scelta" aria-pressed={mot === x.id} onClick={() => scegliMotivo(x.id)}>
                      <span className="icona">
                        <I size={24} />
                      </span>
                      <span>
                        <b>{x.nome}</b>
                        <small>{x.nota}</small>
                      </span>
                      <small className="num" style={{ textAlign: "right", maxWidth: "7.5rem" }}>
                        {x.prezzo}
                      </small>
                    </button>
                  );
                })}
              </div>
            </>
          ) : passo === 1 ? (
            <>
              <h3 ref={titolo} tabIndex={-1}>
                Con chi?
              </h3>
              <p className="morbido">{m?.nome}: {m?.durata} minuti.</p>
              <div className="voci">
                {[{ id: "primo" }, ...persone].map((x) => {
                  const p = x.id === "primo" ? null : persona(x.id)!;
                  const prox = ora && mot ? prossimoLibero(mot, x.id, prenotazioni, ora) : null;
                  return (
                    <button
                      key={x.id}
                      className="voce-scelta"
                      aria-pressed={chi === x.id}
                      onClick={() => {
                        setChi(x.id);
                        setGiorno(prox?.data ?? null);
                        setSlot(null);
                        setPasso(2);
                      }}
                    >
                      {p ? (
                        <Image src={p.foto} alt="" width={96} height={96} />
                      ) : (
                        <span className="icona">
                          <Gruppo size={24} />
                        </span>
                      )}
                      <span>
                        <b>{p ? nomeCompleto(p) : "Il primo disponibile"}</b>
                        <small>{p ? `${qualifica(p)} · ${p.ambito}` : "Ti proponiamo il primo posto libero fra tutti"}</small>
                      </span>
                      <small className="num" style={{ textAlign: "right" }}>
                        {prox ? quandoTesto(prox.data, prox.inizio) : "pieno"}
                      </small>
                    </button>
                  );
                })}
              </div>
            </>
          ) : passo === 2 ? (
            <>
              <h3 ref={titolo} tabIndex={-1}>
                Quando ti va bene?
              </h3>
              <p className="morbido">I prossimi 21 giorni. {chi === "primo" ? "Sotto ogni orario vedi con chi." : `Agenda di ${nomeCompleto(persona(chi)!)}.`}</p>
              <div className="giorni" role="group" aria-label="Giorno">
                {giorni.map((d) => {
                  const n = slotPer(d).length;
                  const [, , gg] = d.split("-");
                  return (
                    <button key={d} className="giorno num" aria-pressed={giornoScelto === d} disabled={!n} onClick={() => setGiorno(d)} aria-label={`${dataLunga(d)}, ${n ? `${n} orari liberi` : "nessun orario libero"}`}>
                      <span>{ora && d === ora.data ? "oggi" : ora && d === aggiungiGiorni(ora.data, 1) ? "domani" : GIORNI_CORTI[giornoDi(d)]}</span>
                      <b>{Number(gg)}</b>
                      <span className="liberi">{n ? `${n} liberi` : "—"}</span>
                    </button>
                  );
                })}
              </div>
              {giornoScelto && (
                <>
                  <p style={{ fontWeight: 600, marginTop: "0.5rem" }}>{dataLunga(giornoScelto)}</p>
                  {[
                    { t: "Mattina", f: (s: Slot) => s.inizio < 780 },
                    { t: "Pomeriggio", f: (s: Slot) => s.inizio >= 780 },
                  ].map((fascia) => {
                    const lista = slots.filter(fascia.f);
                    if (!lista.length) return null;
                    return (
                      <div key={fascia.t}>
                        <p className="fascia">{fascia.t}</p>
                        <div className="orari-griglia" role="group" aria-label={fascia.t}>
                          {lista.map((s) => {
                            const p = persona(s.persona)!;
                            return (
                              <button
                                key={s.inizio}
                                className="num"
                                aria-pressed={slot?.inizio === s.inizio && giorno === giornoScelto}
                                onClick={() => {
                                  setGiorno(giornoScelto);
                                  setSlot(s);
                                  setPasso(3);
                                }}
                                aria-label={`${hhmm(s.inizio)} con ${nomeCompleto(p)}`}
                              >
                                {hhmm(s.inizio)}
                                {chi === "primo" && <small>{p.nome.split(" ")[1]}</small>}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </>
          ) : passo === 3 ? (
            <>
              <h3 ref={titolo} tabIndex={-1}>
                I tuoi dati
              </h3>
              {slot && giornoScelto && chiP && (
                <p className="morbido">
                  {m?.nome}, <b className="num">{quandoTesto(giornoScelto, slot.inizio)}</b> con {nomeCompleto(chiP)}.{" "}
                  <button className="link" style={{ minHeight: 0, display: "inline" }} onClick={() => setPasso(2)}>
                    Cambia
                  </button>
                </p>
              )}
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (valida()) setPasso(4);
                }}
                id="form-dati"
              >
                <Campo id="nome" etichetta="Nome e cognome" errore={errori.nome}>
                  <input id="campo-nome" autoComplete="name" value={dati.nome} onChange={(e) => setDati({ ...dati, nome: e.target.value })} aria-invalid={!!errori.nome} aria-describedby={errori.nome ? "err-nome" : undefined} />
                </Campo>
                <Campo id="telefono" etichetta="Telefono" errore={errori.telefono}>
                  <input id="campo-telefono" type="tel" inputMode="tel" autoComplete="tel" value={dati.telefono} onChange={(e) => setDati({ ...dati, telefono: e.target.value })} aria-invalid={!!errori.telefono} aria-describedby={errori.telefono ? "err-telefono" : undefined} />
                </Campo>
                <Campo id="email" etichetta="Email (facoltativa, per la conferma)" errore={errori.email}>
                  <input id="campo-email" type="email" inputMode="email" autoComplete="email" value={dati.email} onChange={(e) => setDati({ ...dati, email: e.target.value })} aria-invalid={!!errori.email} aria-describedby={errori.email ? "err-email" : undefined} />
                </Campo>
                <fieldset className="campo" aria-describedby={errori.primaVolta ? "err-primaVolta" : undefined}>
                  <legend style={{ fontWeight: 600, fontSize: "0.9375rem", marginBottom: "0.35rem" }}>È la tua prima volta da noi?</legend>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                    {[
                      { v: true, t: "Sì, è la prima volta" },
                      { v: false, t: "No, sono già paziente" },
                    ].map((o, i) => (
                      <button key={o.t} type="button" id={i === 0 ? "campo-primaVolta" : undefined} className="voce-scelta" style={{ gridTemplateColumns: "1fr", minHeight: "3.25rem" }} aria-pressed={dati.primaVolta === o.v} onClick={() => setDati({ ...dati, primaVolta: o.v })}>
                        {o.t}
                      </button>
                    ))}
                  </div>
                  {errori.primaVolta && (
                    <span className="errore" id="err-primaVolta">
                      {errori.primaVolta}
                    </span>
                  )}
                </fieldset>
                <Campo id="note" etichetta="Note per noi (facoltative)">
                  <textarea id="campo-note" value={dati.note} onChange={(e) => setDati({ ...dati, note: e.target.value })} placeholder="Es. ho paura, porto le radiografie, ho dolore da tre giorni" />
                </Campo>
                <div className="chips" style={{ marginTop: "0.6rem" }}>
                  {NOTE_RAPIDE.map((n) => (
                    <button key={n} type="button" onClick={() => setDati((d) => ({ ...d, note: d.note.includes(n) ? d.note : (d.note ? d.note.trim() + ". " : "") + n }))}>
                      + {n}
                    </button>
                  ))}
                </div>
              </form>
            </>
          ) : (
            <>
              <h3 ref={titolo} tabIndex={-1}>
                Controlla e conferma
              </h3>
              {slot && giornoScelto && chiP && m && (
                <dl className="riepilogo">
                  <div>
                    <dt>Motivo</dt>
                    <dd>
                      {m.nome} · {m.durata} min
                    </dd>
                  </div>
                  <div>
                    <dt>Quando</dt>
                    <dd className="num">
                      {dataLunga(giornoScelto)}, ore {hhmm(slot.inizio)}
                    </dd>
                  </div>
                  <div>
                    <dt>Con</dt>
                    <dd>{nomeCompleto(chiP)}</dd>
                  </div>
                  <div>
                    <dt>Costo</dt>
                    <dd>{m.prezzo}</dd>
                  </div>
                  <div>
                    <dt>A nome di</dt>
                    <dd>
                      {dati.nome} · <span className="num">{dati.telefono}</span>
                    </dd>
                  </div>
                  {dati.note && (
                    <div>
                      <dt>Note</dt>
                      <dd>{dati.note}</dd>
                    </div>
                  )}
                </dl>
              )}
              <p style={{ fontWeight: 600, marginTop: "1.5rem" }}>Cosa portare</p>
              <ul className="portare">
                <li>
                  <Tessera size={22} /> Tessera sanitaria e documento
                </li>
                <li>
                  <Foglio size={22} /> Radiografie recenti, se le hai (anche su chiavetta o via email)
                </li>
                <li>
                  <Pillola size={22} /> L&apos;elenco dei farmaci che prendi
                </li>
              </ul>
              <p className="piccolo" style={{ marginTop: "0.5rem" }}>
                Puoi spostare o disdire gratis fino a 24 ore prima, chiamando il {STUDIO.telefono}.
              </p>
            </>
          )}
        </div>

        <div className="cassetto-piede">
          {fatta ? (
            <button className="btn btn--bosco" onClick={chiudiCassetto}>
              Chiudi
            </button>
          ) : passo === 3 ? (
            <button className="btn btn--grande" type="submit" form="form-dati">
              Continua <Freccia size={20} />
            </button>
          ) : passo === 4 ? (
            <button className="btn btn--grande" onClick={conferma}>
              <Calendario size={20} /> Conferma la prenotazione
            </button>
          ) : (
            <p className="piccolo" style={{ flex: 1 }}>
              Preferisci parlare con qualcuno?{" "}
              <a className="link" href={`tel:${STUDIO.telefonoLink}`} style={{ minHeight: 0 }}>
                {STUDIO.telefono}
              </a>
            </p>
          )}
        </div>
      </div>
    </>
  );
}

function Campo({ id, etichetta, errore, children }: { id: string; etichetta: string; errore?: string; children: React.ReactNode }) {
  return (
    <div className="campo">
      <label htmlFor={`campo-${id}`}>{etichetta}</label>
      {children}
      {errore && (
        <span className="errore" id={`err-${id}`}>
          {errore}
        </span>
      )}
    </div>
  );
}

function Conferma({ p, quando, titolo }: { p: Prenotazione; quando: string; titolo: React.RefObject<HTMLHeadingElement | null> }) {
  const chi = persona(p.persona);
  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <h3 ref={titolo} tabIndex={-1}>
        Ti aspettiamo {quando}.
      </h3>
      <p className="morbido">
        {trovaMotivo(p.motivo).nome} con {chi ? nomeCompleto(chi) : "lo studio"}, {STUDIO.via}, {STUDIO.piano}.
      </p>
      <p className="occhiello" style={{ marginTop: "0.75rem" }}>
        Codice prenotazione
      </p>
      <p className="conferma-codice num">{p.codice}</p>
      <button className="btn btn--contorno" onClick={() => scaricaIcs(p)}>
        <Scarica size={20} /> Aggiungi al calendario (.ics)
      </button>
      <p className="nota-demo">
        <b>Demo:</b> nessuna prenotazione è stata inviata. L&apos;orario risulta occupato solo in questo browser, e il &ldquo;prossimo posto libero&rdquo; del sito si è già aggiornato.
      </p>
    </div>
  );
}
