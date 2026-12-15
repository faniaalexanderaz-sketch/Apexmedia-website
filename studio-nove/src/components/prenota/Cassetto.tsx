"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { GRUPPI_LISTINO, servizio, usaColore } from "@data/servizi";
import { STYLIST, stylist as trovaStylist } from "@data/stylist";
import { AVVISI } from "@data/salone";
import { GIORNI_BREVI, MESI, ORE_TEST } from "@data/orari";
import { assoluto, codice, componi, prossimiGiorni, prossimoPosto, slot, type IdStylist, type Prenotazione, type Scelta } from "@/lib/agenda";
import { aggiungiGiorni, dataLunga, hhmm, quando, type Ora } from "@/lib/tempo";
import { getLenis } from "@/lib/gsap";
import { durataTesto, euro, useStato } from "../Stato";
import { SceltaLunghezza } from "../Listino";
import { Timeline } from "./Timeline";
import { Conferma } from "./Conferma";

const PASSI = ["Servizi", "Stylist", "Giorno e ora", "Prima volta?", "I tuoi dati"];
const TEST = componi(["test"], "corti").fasi;

type Quando = { data: string; inizio: number; stylist: IdStylist } | null;

function Giorni({ ora, scelto, onScegli, fino, conPosti }: { ora: Ora; scelto: string; onScegli: (d: string) => void; fino?: string; conPosti: (d: string) => number }) {
  const giorni = prossimiGiorni(ora, 21).filter((g) => !fino || g.data <= fino);
  return (
    <div className="giorni" role="radiogroup" aria-label="Giorno">
      {giorni.map((g) => {
        const n = g.chiuso ? 0 : conPosti(g.data);
        const [, m, d] = g.data.split("-").map(Number);
        return (
          <button
            key={g.data}
            role="radio"
            aria-checked={scelto === g.data}
            disabled={g.chiuso || n === 0}
            className="giorno"
            onClick={() => onScegli(g.data)}
            aria-label={`${dataLunga(g.data)}${g.chiuso ? ", chiuso" : n === 0 ? ", pieno" : `, ${n} orari liberi`}`}
          >
            <span className="giorno-sett">{g.data === ora.data ? "oggi" : GIORNI_BREVI[g.giorno]}</span>
            <span className="giorno-n">{d}</span>
            <span className="giorno-mese">{g.chiuso ? "chiuso" : n === 0 ? "pieno" : MESI[m - 1].slice(0, 3)}</span>
          </button>
        );
      })}
    </div>
  );
}

function Orari({ posti, scelto, onScegli, mostraStylist }: { posti: { inizio: number; stylist: IdStylist[] }[]; scelto: number | null; onScegli: (m: number, s: IdStylist) => void; mostraStylist: boolean }) {
  const fasce = [
    { nome: "Mattina", da: 0, a: 13 * 60 },
    { nome: "Pomeriggio", da: 13 * 60, a: 18 * 60 },
    { nome: "Sera", da: 18 * 60, a: 24 * 60 },
  ];
  if (!posti.length) return <p className="vuoto">Nessun orario libero in questo giorno per questi servizi. Prova un altro giorno o un altro stylist.</p>;
  return (
    <div className="orari-liberi">
      {fasce.map((f) => {
        const qui = posti.filter((p) => p.inizio >= f.da && p.inizio < f.a);
        if (!qui.length) return null;
        return (
          <div key={f.nome} className="fascia">
            <p className="etichetta">{f.nome}</p>
            <div className="fascia-orari" role="radiogroup" aria-label={f.nome}>
              {qui.map((p) => (
                <button key={p.inizio} role="radio" aria-checked={scelto === p.inizio} className="orario" onClick={() => onScegli(p.inizio, p.stylist[0])}>
                  {hhmm(p.inizio)}
                  {mostraStylist && <span className="orario-chi">{trovaStylist(p.stylist[0])?.nome.split(" ")[0]}</span>}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Cassetto() {
  const st = useStato();
  const { cassetto, chiudiCassetto, lunghezza, prenotazioni, ora } = st;
  const dialogo = useRef<HTMLDialogElement>(null);
  const corpo = useRef<HTMLDivElement>(null);
  const [passo, setPasso] = useState(0);
  const [servizi, setServizi] = useState<string[]>([]);
  const [scelta, setScelta] = useState<Scelta>("primo");
  const [giorno, setGiorno] = useState("");
  const [quando_, setQuando] = useState<Quando>(null);
  const [nuovo, setNuovo] = useState<boolean | null>(null);
  const [modoTest, setModoTest] = useState<"ora" | "passo">("ora");
  const [giornoTest, setGiornoTest] = useState("");
  const [test, setTest] = useState<Quando>(null);
  const [dati, setDati] = useState({ nome: "", telefono: "", note: "" });
  const [errori, setErrori] = useState<{ nome?: string; telefono?: string }>({});
  const [toccati, setToccati] = useState<{ nome?: boolean; telefono?: boolean }>({});
  const [fatta, setFatta] = useState<Prenotazione | null>(null);
  const [versione, setVersione] = useState(-1);

  // Ogni apertura riparte dal preset (servizio o stylist scelto da dove hai cliccato).
  if (cassetto.versione !== versione) {
    setVersione(cassetto.versione);
    setPasso(0);
    setServizi(cassetto.preset.servizi ?? []);
    setScelta(cassetto.preset.stylist ?? "primo");
    setGiorno("");
    setQuando(null);
    setNuovo(null);
    setTest(null);
    setGiornoTest("");
    setModoTest("ora");
    setFatta(null);
    setErrori({});
    setToccati({});
  }

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (cassetto.aperto && !d.open) {
      d.showModal();
      document.documentElement.classList.add("bloccato");
      getLenis()?.stop();
    }
    if (!cassetto.aperto && d.open) d.close();
  }, [cassetto.aperto, cassetto.versione]);

  useEffect(() => {
    corpo.current?.scrollTo({ top: 0 });
    corpo.current?.querySelector<HTMLElement>("h2")?.focus();
  }, [passo, fatta]);

  const comp = useMemo(() => componi(servizi.length ? servizi : [], lunghezza), [servizi, lunghezza]);
  const colore = usaColore(servizi);
  const giorniOk = ora ? prossimiGiorni(ora, 21) : [];
  const postiGiorno = (d: string) => (ora ? slot(scelta, d, comp.fasi, prenotazioni, ora).length : 0);
  const giornoAttivo = giorno || giorniOk.find((g) => !g.chiuso && postiGiorno(g.data) > 0)?.data || "";
  const posti = ora && giornoAttivo && comp.fasi.length ? slot(scelta, giornoAttivo, comp.fasi, prenotazioni, ora) : [];

  // test di sensibilità: deve finire almeno 48 ore prima dell'inizio del colore
  const limiteTest = quando_ ? assoluto(quando_.data, quando_.inizio) - ORE_TEST * 60 - 10 : 0;
  const ultimoGiornoTest = quando_ ? aggiungiGiorni(quando_.data, -2) : "";
  const postiTest = (d: string) => (ora ? slot("primo", d, TEST, prenotazioni, ora).filter((p) => assoluto(d, p.inizio) <= limiteTest) : []);
  const giornoTestAttivo = giornoTest || (ora ? prossimiGiorni(ora, 21).find((g) => !g.chiuso && g.data <= ultimoGiornoTest && postiTest(g.data).length)?.data ?? "" : "");
  const testPossibile = !!giornoTestAttivo;
  const passaEntro = quando_ ? `${dataLunga(ultimoGiornoTest)} alle ${hhmm(Math.min(quando_.inizio, 19 * 60 - 10))}` : "";
  const primoGiornoColore = ora ? aggiungiGiorni(ora.data, 3) : "";

  const chiudi = () => {
    document.documentElement.classList.remove("bloccato");
    getLenis()?.start();
    chiudiCassetto();
  };

  const valida = (d = dati) => {
    const e: typeof errori = {};
    if (d.nome.trim().length < 2) e.nome = "Scrivi il tuo nome: ci serve per chiamarti quando tocca a te.";
    const tel = d.telefono.replace(/[\s.-]/g, "");
    if (!tel) e.telefono = "Scrivi il numero di cellulare: ti mandiamo il promemoria il giorno prima.";
    else if (!/^(\+39|0039)?3\d{8,9}$/.test(tel)) e.telefono = "Il numero non sembra un cellulare italiano. Controlla le cifre: es. 333 123 4567.";
    return e;
  };

  const puoAvanti = [
    servizi.length > 0,
    true,
    !!quando_,
    nuovo !== null && (!nuovo || !colore || (testPossibile && (modoTest === "passo" || !!test))),
    true,
  ][passo];

  const conferma = () => {
    const e = valida();
    setErrori(e);
    setToccati({ nome: true, telefono: true });
    if (Object.keys(e).length || !quando_ || !ora) {
      const primo = corpo.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      primo?.focus();
      return;
    }
    const p: Prenotazione = {
      codice: codice(`${quando_.data}|${quando_.inizio}|${dati.nome}|${Date.now()}`),
      stylist: quando_.stylist,
      data: quando_.data,
      inizio: quando_.inizio,
      fasi: comp.fasi,
      servizi: comp.servizi,
      lunghezza,
      prezzo: comp.prezzo,
      nome: dati.nome.trim(),
      telefono: dati.telefono.trim(),
      note: dati.note.trim() || undefined,
      creata: Date.now(),
      test: nuovo && colore && modoTest === "ora" && test ? test : undefined,
    };
    st.aggiungiPrenotazione(p);
    setFatta(p);
  };

  const toggle = (id: string) => setServizi((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const riepilogoServizi = comp.servizi.map((id) => servizio(id).nome).join(" + ");

  return (
    <dialog
      ref={dialogo}
      className="cassetto"
      aria-labelledby="cassetto-titolo"
      onClose={chiudi}
      onCancel={(e) => {
        e.preventDefault();
        chiudi();
      }}
      onClick={(e) => e.target === e.currentTarget && chiudi()}
    >
      <div className="cassetto-foglio">
        <div className="cassetto-testa">
          <p className="etichetta" id="cassetto-titolo">
            {fatta ? "Prenotazione confermata" : `Prenota · passo ${passo + 1} di ${PASSI.length}`}
          </p>
          <button className="cassetto-chiudi" onClick={chiudi}>
            Chiudi
          </button>
          {!fatta && (
            <ol className="cassetto-passi" aria-hidden="true">
              {PASSI.map((p, i) => (
                <li key={p} className={i < passo ? "fatto" : i === passo ? "ora" : ""} />
              ))}
            </ol>
          )}
        </div>

        <div className="cassetto-corpo" ref={corpo}>
          {fatta ? (
            <Conferma p={fatta} onNuova={() => st.apriCassetto()} onChiudi={chiudi} />
          ) : !ora ? (
            <p role="status">Apro l&apos;agenda…</p>
          ) : (
            <>
              {passo === 0 && (
                <div className="passo">
                  <h2 tabIndex={-1} className="passo-titolo">
                    Cosa facciamo?
                  </h2>
                  <p className="passo-sotto">Puoi sceglierne più di uno: li mettiamo in fila come si fanno in salone.</p>
                  <SceltaLunghezza id="lung-cassetto" compatta />
                  {GRUPPI_LISTINO.map((g) => (
                    <fieldset key={g.titolo} className="scelte">
                      <legend className="etichetta">{g.titolo}</legend>
                      {g.ids.map((id) => {
                        const s = servizio(id);
                        const c = componi([id], lunghezza);
                        return (
                          <label key={id} className={`scelta${servizi.includes(id) ? " scelta--si" : ""}`}>
                            <input type="checkbox" checked={servizi.includes(id)} onChange={() => toggle(id)} />
                            <span className="scelta-nome">{s.nome}</span>
                            <span className="scelta-meta">
                              {durataTesto(c.totale)}
                              {c.totale !== c.attivo && ` · ${c.totale - c.attivo} di posa`}
                            </span>
                            <span className="scelta-prezzo">{s.prezzo[lunghezza] === 0 ? "gratis" : `${s.daPreventivo ? "da " : ""}${euro(s.prezzo[lunghezza])}`}</span>
                          </label>
                        );
                      })}
                    </fieldset>
                  ))}
                  {colore && !servizi.includes("piega") && !servizi.includes("taglio-donna") && (
                    <p className="suggerimento">
                      Dopo il colore i capelli escono bagnati.{" "}
                      <button className="link" onClick={() => toggle("piega")}>
                        Aggiungi la piega
                      </button>
                    </p>
                  )}
                </div>
              )}

              {passo === 1 && (
                <div className="passo">
                  <h2 tabIndex={-1} className="passo-titolo">
                    Con chi?
                  </h2>
                  <div className="stylist-scelte" role="radiogroup" aria-label="Stylist">
                    {(["primo", ...STYLIST.map((s) => s.id)] as Scelta[]).map((id) => {
                      const s = id === "primo" ? null : trovaStylist(id);
                      const p = prossimoPosto(id, comp.fasi, prenotazioni, ora);
                      return (
                        <button
                          key={id}
                          role="radio"
                          aria-checked={scelta === id}
                          className="stylist-scelta"
                          onClick={() => {
                            setScelta(id);
                            setQuando(null);
                            setGiorno("");
                          }}
                        >
                          <span className="stylist-nome">{s ? s.nome : "Primo disponibile"}</span>
                          <span className="stylist-ruolo">{s ? s.specialita : "Ti mettiamo con chi è libero prima"}</span>
                          <span className="stylist-posto">{p ? `Primo posto: ${p.testo}` : "Pieno per tre settimane"}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {passo === 2 && (
                <div className="passo">
                  <h2 tabIndex={-1} className="passo-titolo">
                    Quando?
                  </h2>
                  <p className="passo-sotto">
                    Ti servono {durataTesto(comp.totale)}
                    {comp.totale !== comp.attivo && `, di cui ${comp.totale - comp.attivo} minuti di posa`}. Ti mostriamo solo gli orari in cui ci stai tutta.
                  </p>
                  <Giorni
                    ora={ora}
                    scelto={giornoAttivo}
                    conPosti={postiGiorno}
                    onScegli={(d) => {
                      setGiorno(d);
                      setQuando(null);
                    }}
                  />
                  <p className="giorno-scelto">{giornoAttivo && dataLunga(giornoAttivo)}</p>
                  <Orari
                    posti={posti}
                    scelto={quando_ && quando_.data === giornoAttivo ? quando_.inizio : null}
                    mostraStylist={scelta === "primo"}
                    onScegli={(m, s) => setQuando({ data: giornoAttivo, inizio: m, stylist: s })}
                  />
                </div>
              )}

              {passo === 3 && quando_ && (
                <div className="passo">
                  <h2 tabIndex={-1} className="passo-titolo">
                    È la prima volta da noi?
                  </h2>
                  <div className="nuovo-scelte" role="radiogroup" aria-label="Cliente">
                    <button role="radio" aria-checked={nuovo === true} className="nuovo-scelta" onClick={() => setNuovo(true)}>
                      Sì, è la prima volta
                    </button>
                    <button role="radio" aria-checked={nuovo === false} className="nuovo-scelta" onClick={() => setNuovo(false)}>
                      No, sono già cliente
                    </button>
                  </div>
                  {nuovo && colore && (
                    <div className="avviso-test" role="note">
                      <p className="avviso-test-titolo">Prima del colore, il test di sensibilità.</p>
                      <p>{AVVISI.test}</p>
                      {!testPossibile ? (
                        <div className="errore-blocco" role="alert">
                          <p>
                            Il tuo colore è {quando(quando_.data, ora.data)} alle {hhmm(quando_.inizio)}: non restano 48 ore per il test. Scegli un giorno dal {dataLunga(primoGiornoColore)} in poi.
                          </p>
                          <button className="bottone bottone--linea" onClick={() => setPasso(2)}>
                            Cambia giorno
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="test-modi" role="radiogroup" aria-label="Test di sensibilità">
                            <button role="radio" aria-checked={modoTest === "ora"} className="nuovo-scelta" onClick={() => setModoTest("ora")}>
                              Prenoto anche il test (10 min)
                            </button>
                            <button role="radio" aria-checked={modoTest === "passo"} className="nuovo-scelta" onClick={() => setModoTest("passo")}>
                              Passo io, senza appuntamento
                            </button>
                          </div>
                          {modoTest === "passo" ? (
                            <p className="passo-sotto">Passa quando vuoi negli orari di apertura, entro {passaEntro}. Bastano dieci minuti.</p>
                          ) : (
                            <>
                              <Giorni
                                ora={ora}
                                scelto={giornoTestAttivo}
                                fino={ultimoGiornoTest}
                                conPosti={(d) => postiTest(d).length}
                                onScegli={(d) => {
                                  setGiornoTest(d);
                                  setTest(null);
                                }}
                              />
                              <Orari
                                posti={postiTest(giornoTestAttivo)}
                                scelto={test && test.data === giornoTestAttivo ? test.inizio : null}
                                mostraStylist
                                onScegli={(m, s) => setTest({ data: giornoTestAttivo, inizio: m, stylist: s })}
                              />
                            </>
                          )}
                        </>
                      )}
                    </div>
                  )}
                  {nuovo && !colore && <p className="passo-sotto">Benvenuta, benvenuto. Arriva cinque minuti prima: due parole allo specchio e si comincia.</p>}
                  {nuovo === false && <p className="passo-sotto">Bentornata, bentornato. Se hai cambiato shampoo o fatto trattamenti altrove, scrivilo nelle note.</p>}
                </div>
              )}

              {passo === 4 && quando_ && (
                <div className="passo">
                  <h2 tabIndex={-1} className="passo-titolo">
                    Ultimi dettagli
                  </h2>
                  <form
                    className="modulo"
                    noValidate
                    onSubmit={(e) => {
                      e.preventDefault();
                      conferma();
                    }}
                  >
                    <div className="campo">
                      <label htmlFor="p-nome">Nome e cognome</label>
                      <input
                        id="p-nome"
                        autoComplete="name"
                        value={dati.nome}
                        aria-invalid={!!(toccati.nome && errori.nome)}
                        aria-describedby={toccati.nome && errori.nome ? "p-nome-e" : undefined}
                        onChange={(e) => {
                          const d = { ...dati, nome: e.target.value };
                          setDati(d);
                          if (toccati.nome) setErrori(valida(d));
                        }}
                        onBlur={() => {
                          setToccati((t) => ({ ...t, nome: true }));
                          setErrori(valida());
                        }}
                      />
                      {toccati.nome && errori.nome && (
                        <p className="campo-errore" id="p-nome-e">
                          {errori.nome}
                        </p>
                      )}
                    </div>
                    <div className="campo">
                      <label htmlFor="p-tel">Cellulare</label>
                      <input
                        id="p-tel"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="333 123 4567"
                        value={dati.telefono}
                        aria-invalid={!!(toccati.telefono && errori.telefono)}
                        aria-describedby={toccati.telefono && errori.telefono ? "p-tel-e" : "p-tel-a"}
                        onChange={(e) => {
                          const d = { ...dati, telefono: e.target.value };
                          setDati(d);
                          if (toccati.telefono) setErrori(valida(d));
                        }}
                        onBlur={() => {
                          setToccati((t) => ({ ...t, telefono: true }));
                          setErrori(valida());
                        }}
                      />
                      {toccati.telefono && errori.telefono ? (
                        <p className="campo-errore" id="p-tel-e">
                          {errori.telefono}
                        </p>
                      ) : (
                        <p className="campo-aiuto" id="p-tel-a">
                          Solo per il promemoria del giorno prima.
                        </p>
                      )}
                    </div>
                    <div className="campo">
                      <label htmlFor="p-note">
                        Note <span className="facoltativo">(facoltativo)</span>
                      </label>
                      <textarea id="p-note" rows={3} value={dati.note} onChange={(e) => setDati({ ...dati, note: e.target.value })} placeholder="Es. ho fatto la cheratina a ottobre" />
                    </div>

                    <div className="riepilogo">
                      <p className="etichetta">Riepilogo</p>
                      <p className="riepilogo-cosa">{riepilogoServizi}</p>
                      <p className="riepilogo-quando">
                        {dataLunga(quando_.data)}, {hhmm(quando_.inizio)}–{hhmm(quando_.inizio + comp.totale)} con {trovaStylist(quando_.stylist)?.nome.split(" ")[0]}
                      </p>
                      <Timeline fasi={comp.fasi} inizio={quando_.inizio} />
                      {nuovo && colore && (
                        <p className="riepilogo-test">
                          Test di sensibilità:{" "}
                          {modoTest === "ora" && test ? `${dataLunga(test.data)} alle ${hhmm(test.inizio)}` : `passi tu entro ${passaEntro}`}
                        </p>
                      )}
                      <p className="riepilogo-prezzo">
                        {comp.daPreventivo ? "da " : ""}
                        {euro(comp.prezzo)}
                        <span> · capelli {lunghezza}</span>
                      </p>
                      {comp.daPreventivo && <p className="riepilogo-nota">{AVVISI.preventivo}</p>}
                      <p className="riepilogo-nota">{AVVISI.cancellazione}</p>
                    </div>
                    <button type="submit" className="bottone bottone--rame bottone--pieno">
                      Conferma la prenotazione
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>

        {!fatta && ora && (
          <div className="cassetto-piede">
            <div className="totale" aria-live="polite">
              <span className="totale-tempo">{comp.fasi.length ? durataTesto(comp.totale) : "—"}</span>
              <span className="totale-prezzo">{comp.fasi.length ? `${comp.daPreventivo ? "da " : ""}${euro(comp.prezzo)}` : "Scegli un servizio"}</span>
            </div>
            <div className="cassetto-azioni">
              {passo > 0 && (
                <button className="bottone bottone--linea" onClick={() => setPasso((p) => p - 1)}>
                  Indietro
                </button>
              )}
              {passo < 4 && (
                <button className="bottone bottone--rame" disabled={!puoAvanti} onClick={() => setPasso((p) => p + 1)}>
                  {passo === 3 ? "Ultimo passo" : "Avanti"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
