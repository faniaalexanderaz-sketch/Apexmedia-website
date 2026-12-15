"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BARBIERI, barbiere } from "@data/barbieri";
import { LOCALE } from "@data/locale";
import { GIORNI_BREVI } from "@data/orari";
import { SERVIZI, servizio } from "@data/servizi";
import { codice, fileCalendario, prossimiGiorni, prossimoPosto, slot, type Prenotazione, type Scelta } from "@/lib/agenda";
import { getLenis } from "@/lib/gsap";
import { dataLunga, hhmm, quando } from "@/lib/tempo";
import { Freccia } from "../Grafica";
import { useStato } from "../Stato";
import { Conferma } from "./Conferma";

const PASSI = ["Servizio", "Barbiere", "Giorno e ora", "I tuoi dati", "Riepilogo"];

type Errori = { nome?: string; telefono?: string };

function controlla(nome: string, telefono: string): Errori {
  const e: Errori = {};
  if (nome.trim().length < 2) e.nome = "Scrivi il tuo nome: ci serve per chiamarti quando tocca a te.";
  const cifre = telefono.replace(/[\s\-./()]/g, "").replace(/^\+/, "");
  if (!cifre) e.telefono = "Scrivi un numero di telefono: ti mandiamo lì la conferma.";
  else if (!/^\d+$/.test(cifre)) e.telefono = "Nel numero ci vanno solo cifre (e il + davanti, se vuoi).";
  else if (cifre.length < 9 || cifre.length > 13) e.telefono = "Il numero sembra incompleto: controlla che abbia almeno 9 cifre.";
  return e;
}

export default function Cassetto() {
  const { aperto, chiudi, preimpostato, ora, mie, aggiungi } = useStato();
  const [passo, setPasso] = useState(1);
  const [servizi, setServizi] = useState<string[]>([]);
  const [scelta, setScelta] = useState<Scelta | null>(null);
  const [data, setData] = useState<string | null>(null);
  const [inizio, setInizio] = useState<number | null>(null);
  const [nome, setNome] = useState("");
  const [telefono, setTelefono] = useState("");
  const [note, setNote] = useState("");
  const [toccati, setToccati] = useState<{ nome?: boolean; telefono?: boolean }>({});
  const [avviso, setAvviso] = useState("");
  const [confermata, setConfermata] = useState<Prenotazione | null>(null);

  const pannello = useRef<HTMLDivElement>(null);
  const titoloPasso = useRef<HTMLHeadingElement>(null);
  const prima = useRef<HTMLElement | null>(null);

  const durata = servizi.reduce((t, id) => t + (servizio(id)?.durata ?? 0), 0);
  const totale = servizi.reduce((t, id) => t + (servizio(id)?.prezzo ?? 0), 0);
  const errori = controlla(nome, telefono);

  // Apertura: applico quello che arriva dal listino o dalle carte e salto i passi già fatti.
  useEffect(() => {
    if (!aperto) return;
    /* eslint-disable react-hooks/set-state-in-effect -- il flusso si riallinea a ogni apertura */
    const nuovo = !!confermata;
    let s = nuovo ? [] : servizi;
    let b = nuovo ? null : scelta;
    if (preimpostato.servizio) {
      const x = servizio(preimpostato.servizio)!;
      s = [...s.filter((id) => !servizio(id)!.gruppi.some((g) => x.gruppi.includes(g))), x.id];
    }
    if (preimpostato.barbiere) b = preimpostato.barbiere;
    if (nuovo) {
      setConfermata(null);
      setData(null);
      setInizio(null);
      setNote("");
    }
    setServizi(s);
    setScelta(b);
    const conPreset = !!(preimpostato.servizio || preimpostato.barbiere);
    setPasso(conPreset ? (!s.length ? 1 : !b ? 2 : 3) : nuovo || passo > 5 ? 1 : passo);
    setAvviso("");
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aperto, preimpostato]);

  // Pagina dietro inerte, Lenis fermo, fuoco dentro il cassetto e ritorno al bottone di partenza.
  useEffect(() => {
    const pagina = document.getElementById("contenuto");
    if (aperto) {
      prima.current = document.activeElement as HTMLElement;
      pagina?.setAttribute("inert", "");
      document.documentElement.classList.add("bloccato");
      getLenis()?.stop();
      requestAnimationFrame(() => titoloPasso.current?.focus());
    } else {
      pagina?.removeAttribute("inert");
      document.documentElement.classList.remove("bloccato");
      getLenis()?.start();
      prima.current?.focus?.();
    }
  }, [aperto]);

  useEffect(() => {
    if (!aperto) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && chiudi();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [aperto, chiudi]);

  // A ogni passo il fuoco va sul titolo: chi usa il lettore di schermo sa dov'è.
  const vaiA = useCallback((n: number) => {
    setPasso(n);
    setAvviso("");
    requestAnimationFrame(() => {
      titoloPasso.current?.focus();
      pannello.current?.querySelector(".cassetto-corpo")?.scrollTo({ top: 0 });
    });
  }, []);

  const giorni = useMemo(() => (ora ? prossimiGiorni(ora) : []), [ora]);
  const sceltaEff: Scelta = scelta ?? "primo";
  const slotPerGiorno = useMemo(() => {
    const m = new Map<string, ReturnType<typeof slot>>();
    if (!ora || !durata) return m;
    for (const g of giorni) m.set(g.data, g.chiuso ? [] : slot(sceltaEff, g.data, durata, mie, ora));
    return m;
  }, [giorni, sceltaEff, durata, mie, ora]);

  // Se cambiano servizi o barbiere, il giorno resta, l'orario solo se è ancora libero.
  const dataEff = data && slotPerGiorno.get(data)?.length ? data : (giorni.find((g) => slotPerGiorno.get(g.data)?.length)?.data ?? null);
  const slotGiorno = dataEff ? (slotPerGiorno.get(dataEff) ?? []) : [];
  const inizioEff = inizio !== null && dataEff === data && slotGiorno.some((s) => s.inizio === inizio) ? inizio : null;
  const barbiereFinale = inizioEff !== null ? (slotGiorno.find((s) => s.inizio === inizioEff)?.barbieri[0] ?? null) : null;

  const scegliServizio = (id: string) => {
    const s = servizio(id)!;
    if (servizi.includes(id)) return setServizi(servizi.filter((x) => x !== id));
    const tolti = servizi.filter((x) => servizio(x)!.gruppi.some((g) => s.gruppi.includes(g)));
    setServizi([...servizi.filter((x) => !tolti.includes(x)), id]);
    setAvviso(tolti.length ? `Ho tolto ${tolti.map((t) => servizio(t)!.nome).join(" e ")}: si sovrappone a ${s.nome}.` : "");
  };

  const avanti = () => {
    if (passo === 1 && !servizi.length) return setAvviso("Scegli almeno un servizio per andare avanti.");
    if (passo === 2 && !scelta) return setAvviso("Scegli un barbiere, oppure «Il primo libero».");
    if (passo === 3 && (inizioEff === null || !dataEff)) return setAvviso("Scegli un orario tra quelli liberi.");
    if (passo === 4 && (errori.nome || errori.telefono)) {
      setToccati({ nome: true, telefono: true });
      requestAnimationFrame(() => pannello.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      return;
    }
    if (passo === 5) return conferma();
    vaiA(passo + 1);
  };

  const conferma = () => {
    if (!dataEff || inizioEff === null || !barbiereFinale) return vaiA(3);
    const p: Prenotazione = {
      codice: codice(`${dataEff}|${inizioEff}|${barbiereFinale}|${nome}|${telefono}|${mie.length}`),
      barbiere: barbiereFinale,
      data: dataEff,
      inizio: inizioEff,
      durata,
      servizi,
      totale,
      nome: nome.trim(),
    };
    aggiungi(p);
    setConfermata(p);
    setPasso(6);
    requestAnimationFrame(() => titoloPasso.current?.focus());
  };

  const scaricaIcs = () => {
    if (!confermata) return;
    const cosa = confermata.servizi.map((id) => servizio(id)!.nome).join(" + ");
    const blob = new Blob([fileCalendario(confermata, cosa, barbiere(confermata.barbiere)!.nome)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trentasei-${confermata.codice}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const nomeServizi = servizi.map((id) => servizio(id)!.nome).join(" + ");
  const etichetta = passo <= 5 ? PASSI[passo - 1] : "Prenotato";

  return (
    <div className={`cassetto${aperto ? " aperto" : ""}`} aria-hidden={!aperto} inert={!aperto}>
      <div className="cassetto-velo" onClick={chiudi} />
      <div ref={pannello} className="cassetto-pannello" role="dialog" aria-modal="true" aria-labelledby="cassetto-titolo" data-lenis-prevent="">
        <div className="cassetto-testa">
          <div>
            <p className="cassetto-passo-n">{passo <= 5 ? `Passo ${passo} di 5` : "Fatto"}</p>
            <h2 id="cassetto-titolo" className="cassetto-titolo" tabIndex={-1} ref={titoloPasso}>
              {etichetta}
            </h2>
          </div>
          <button type="button" className="cassetto-chiudi" onClick={chiudi} aria-label="Chiudi la prenotazione">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {passo <= 5 && (
          <div className="avanzamento" role="progressbar" aria-label="Avanzamento della prenotazione" aria-valuemin={1} aria-valuemax={5} aria-valuenow={passo}>
            {PASSI.map((p, i) => (
              <span key={p} className={i < passo ? "pieno" : undefined} />
            ))}
          </div>
        )}

        <div className="cassetto-corpo">
          {passo === 1 && (
            <fieldset className="scelte">
              <legend className="sr-only">Scegli uno o più servizi</legend>
              <p className="cassetto-aiuto">Uno per i capelli e uno per la barba, se vuoi. Il totale si aggiorna qui sotto.</p>
              {SERVIZI.map((s) => (
                <label key={s.id} className={`scelta-servizio${servizi.includes(s.id) ? " scelto" : ""}`}>
                  <input type="checkbox" checked={servizi.includes(s.id)} onChange={() => scegliServizio(s.id)} />
                  <span className="spunta" aria-hidden="true" />
                  <span className="scelta-nome">
                    {s.nome}
                    <small>{s.dettaglio}</small>
                  </span>
                  <span className="scelta-cifre tab">
                    <strong>{s.prezzo} €</strong>
                    <small>{s.durata} min</small>
                  </span>
                </label>
              ))}
              {servizi.includes("taglio") && servizi.includes("barba") && (
                <div className="suggerimento">
                  <p>Taglio e barba insieme costano 30 €, non 35, e durano 50 minuti.</p>
                  <button type="button" className="btn btn-piccolo btn-verde" onClick={() => setServizi(["taglio-barba"])}>
                    Unisci in «Taglio + barba»
                  </button>
                </div>
              )}
            </fieldset>
          )}

          {passo === 2 && (
            <fieldset className="scelte">
              <legend className="sr-only">Scegli il barbiere</legend>
              {[...BARBIERI.map((b) => ({ id: b.id as Scelta, nome: b.nome, sotto: b.specialita, foto: b.foto })), { id: "primo" as Scelta, nome: "Il primo libero", sotto: "Ti diamo il primo dei due che ha posto: più orari tra cui scegliere.", foto: null }].map((b) => {
                const p = ora && durata ? prossimoPosto(b.id, durata, mie, ora) : null;
                return (
                  <label key={b.id} className={`scelta-barbiere${scelta === b.id ? " scelto" : ""}`}>
                    <input
                      type="radio"
                      name="barbiere"
                      checked={scelta === b.id}
                      onChange={() => {
                        setScelta(b.id);
                        setAvviso("");
                      }}
                    />
                    <span className="scelta-volto">
                      {b.foto ? (
                        <Image src={b.foto} alt="" width={64} height={64} quality={60} />
                      ) : (
                        <span className="volti-doppi" aria-hidden="true">
                          <Image src="/img/davide.webp" alt="" width={44} height={44} quality={60} />
                          <Image src="/img/samir.webp" alt="" width={44} height={44} quality={60} />
                        </span>
                      )}
                    </span>
                    <span className="scelta-nome">
                      {b.nome}
                      <small>{b.sotto}</small>
                      <small className="scelta-posto">{p ? `Primo posto: ${p.testo}` : "Nessun posto nei prossimi 14 giorni"}</small>
                    </span>
                  </label>
                );
              })}
            </fieldset>
          )}

          {passo === 3 && ora && (
            <div className="calendario">
              <p className="cassetto-aiuto">
                Orari per {durata} minuti{scelta === "primo" ? ", con chi dei due è libero" : ` con ${barbiere(scelta ?? "")?.nome ?? ""}`}.
              </p>
              <div className="giorni" role="radiogroup" aria-label="Giorno">
                {giorni.map((g) => {
                  const n = slotPerGiorno.get(g.data)?.length ?? 0;
                  const sel = g.data === dataEff;
                  const [, , gg] = g.data.split("-");
                  return (
                    <button
                      key={g.data}
                      type="button"
                      role="radio"
                      aria-checked={sel}
                      className={`giorno${sel ? " scelto" : ""}`}
                      disabled={g.chiuso || n === 0}
                      aria-label={`${dataLunga(g.data)}: ${g.chiuso ? "chiuso" : n === 0 ? "pieno" : `${n} orari liberi`}`}
                      onClick={() => {
                        setData(g.data);
                        setInizio(null);
                      }}
                    >
                      <span className="giorno-nome">{g.data === ora.data ? "oggi" : GIORNI_BREVI[g.giorno]}</span>
                      <span className="giorno-num tab">{Number(gg)}</span>
                      <span className="giorno-posti">{g.chiuso ? "chiuso" : n === 0 ? "pieno" : `${n} posti`}</span>
                    </button>
                  );
                })}
              </div>
              {dataEff ? (
                <>
                  <h3 className="calendario-data">{dataLunga(dataEff)}</h3>
                  {[
                    { nome: "Mattina", da: 0, a: 13 * 60 },
                    { nome: "Pomeriggio", da: 13 * 60, a: 18 * 60 },
                    { nome: "Sera", da: 18 * 60, a: 24 * 60 },
                  ].map((f) => {
                    const qui = slotGiorno.filter((s) => s.inizio >= f.da && s.inizio < f.a);
                    if (!qui.length) return null;
                    return (
                      <div key={f.nome} className="fascia" role="radiogroup" aria-label={`${f.nome}, ${dataLunga(dataEff)}`}>
                        <p className="fascia-nome">{f.nome}</p>
                        <div className="orari-griglia">
                          {qui.map((s) => (
                            <button
                              key={s.inizio}
                              type="button"
                              role="radio"
                              aria-checked={inizioEff === s.inizio && data === dataEff}
                              className={`orario tab${inizioEff === s.inizio ? " scelto" : ""}`}
                              onClick={() => {
                                setData(dataEff);
                                setInizio(s.inizio);
                                setAvviso("");
                              }}
                            >
                              {hhmm(s.inizio)}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </>
              ) : (
                <p className="vuoto">Nessun orario libero per {durata} minuti nei prossimi 14 giorni. Prova con meno servizi o con «Il primo libero», oppure chiamaci al {LOCALE.telefono}.</p>
              )}
              <p className="cassetto-nota">Le caselle mancanti sono già prese. Domenica e lunedì siamo chiusi.</p>
            </div>
          )}

          {passo === 4 && (
            <div className="dati">
              <Campo
                id="p-nome"
                etichetta="Nome"
                valore={nome}
                cambia={setNome}
                errore={toccati.nome ? errori.nome : undefined}
                esci={() => setToccati((t) => ({ ...t, nome: true }))}
                autoComplete="given-name"
              />
              <Campo
                id="p-telefono"
                etichetta="Telefono"
                valore={telefono}
                cambia={setTelefono}
                errore={toccati.telefono ? errori.telefono : undefined}
                esci={() => setToccati((t) => ({ ...t, telefono: true }))}
                tipo="tel"
                autoComplete="tel"
                aiuto="Ti scriviamo il giorno prima per ricordartelo."
              />
              <div className="campo">
                <label htmlFor="p-note">
                  Note <small>(facoltative)</small>
                </label>
                <textarea id="p-note" rows={3} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Es. taglio come la foto che porto" />
              </div>
            </div>
          )}

          {passo === 5 && dataEff && inizioEff !== null && (
            <div className="riepilogo">
              <dl>
                <Riga nome="Servizi" valore={nomeServizi} cambia={() => vaiA(1)} />
                <Riga
                  nome="Barbiere"
                  valore={scelta === "primo" ? `${barbiere(barbiereFinale ?? "")?.nome} (il primo libero)` : (barbiere(scelta ?? "")?.nome ?? "")}
                  cambia={() => vaiA(2)}
                />
                <Riga nome="Quando" valore={`${dataLunga(dataEff)}, ${hhmm(inizioEff)}–${hhmm(inizioEff + durata)}`} cambia={() => vaiA(3)} />
                <Riga nome="Durata" valore={`${durata} minuti`} />
                <Riga nome="A nome di" valore={`${nome.trim()} · ${telefono.trim()}`} cambia={() => vaiA(4)} />
                {note.trim() && <Riga nome="Note" valore={note.trim()} cambia={() => vaiA(4)} />}
              </dl>
              <p className="riepilogo-totale">
                <span>Totale, da pagare in bottega</span>
                <strong className="tab">{totale} €</strong>
              </p>
              <p className="cassetto-nota">Se arrivi con più di 10 minuti di ritardo, accorciamo il servizio.</p>
            </div>
          )}

          {passo === 6 && confermata && (
            <Conferma
              p={confermata}
              chi={barbiere(confermata.barbiere)!.nome}
              quando={`${quando(confermata.data, ora?.data ?? confermata.data)}`}
              dataLunga={dataLunga(confermata.data)}
              scaricaIcs={scaricaIcs}
              chiudi={chiudi}
            />
          )}
        </div>

        {passo <= 5 && (
          <div className="cassetto-piede">
            <p className="totale-live tab" aria-live="polite">
              {servizi.length ? (
                <>
                  <span>{durata} min</span>
                  <strong>{totale} €</strong>
                </>
              ) : (
                <span>Nessun servizio scelto</span>
              )}
            </p>
            {avviso && (
              <p className="avviso" role="alert">
                {avviso}
              </p>
            )}
            <div className="cassetto-bottoni">
              {passo > 1 && (
                <button type="button" className="btn btn-vuoto" onClick={() => vaiA(passo - 1)}>
                  Indietro
                </button>
              )}
              <button type="button" className="btn btn-mattone btn-pieno" onClick={avanti}>
                {passo === 4 ? "Vedi il riepilogo" : passo === 5 ? "Conferma prenotazione" : "Avanti"} <Freccia />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Riga({ nome, valore, cambia }: { nome: string; valore: string; cambia?: () => void }) {
  return (
    <div className="riga-riepilogo">
      <dt>{nome}</dt>
      <dd>
        <span>{valore}</span>
        {cambia && (
          <button type="button" className="link-cambia" onClick={cambia}>
            Cambia<span className="sr-only"> {nome.toLowerCase()}</span>
          </button>
        )}
      </dd>
    </div>
  );
}

function Campo(p: {
  id: string;
  etichetta: string;
  valore: string;
  cambia: (v: string) => void;
  errore?: string;
  esci: () => void;
  tipo?: string;
  autoComplete?: string;
  aiuto?: string;
}) {
  return (
    <div className={`campo${p.errore ? " sbagliato" : ""}`}>
      <label htmlFor={p.id}>{p.etichetta}</label>
      <input
        id={p.id}
        type={p.tipo ?? "text"}
        inputMode={p.tipo === "tel" ? "tel" : undefined}
        value={p.valore}
        onChange={(e) => p.cambia(e.target.value)}
        onBlur={p.esci}
        autoComplete={p.autoComplete}
        aria-invalid={!!p.errore}
        aria-describedby={[p.errore ? `${p.id}-errore` : "", p.aiuto ? `${p.id}-aiuto` : ""].filter(Boolean).join(" ") || undefined}
      />
      {p.aiuto && !p.errore && (
        <small id={`${p.id}-aiuto`} className="campo-aiuto">
          {p.aiuto}
        </small>
      )}
      {p.errore && (
        <small id={`${p.id}-errore`} className="campo-errore">
          {p.errore}
        </small>
      )}
    </div>
  );
}
