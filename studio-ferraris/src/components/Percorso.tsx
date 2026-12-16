"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { DOMANDE, type Ambito, type Soggetto, type Urgenza } from "@data/percorso";
import { AVVOCATI, avvocato as trovaAvvocato, type IdAvvocato } from "@data/avvocati";
import { STUDIO, CONSULENZA } from "@data/studio";
import { indica, type Risposte } from "@/lib/percorso";
import { giorniDisponibili, giornoCorto, giornoLungo, orariLiberi, primoLibero, type Prenotata } from "@/lib/agenda";
import { leggi, salva, annulla, nuovoCodice, type Prenotazione } from "@/lib/prenotazioni";
import { valida, type Campi, type Errori } from "@/lib/validazione";
import { creaIcs, scaricaIcs } from "@/lib/ics";
import { Freccia } from "./Freccia";
import { Foto } from "./Foto";

gsap.registerPlugin(Flip);

type Passo = "ambito" | "urgenza" | "soggetto" | "esito" | "prenota" | "conferma";
const ORDINE: Passo[] = ["ambito", "urgenza", "soggetto"];

const etichetta = {
  ambito: (v: Ambito) => DOMANDE.ambito.opzioni.find((o) => o.v === v)!.t,
  urgenza: (v: Urgenza) => DOMANDE.urgenza.opzioni.find((o) => o.v === v)!.t,
  soggetto: (v: Soggetto) => DOMANDE.soggetto.opzioni.find((o) => o.v === v)!.t,
};

const nomeAvv = (id: IdAvvocato) => {
  const a = trovaAvvocato(id);
  return `${a.genere === "f" ? "l'avvocata" : "l'avvocato"} ${a.nome}`;
};

export function Percorso({ avvocatoIniziale }: { avvocatoIniziale?: IdAvvocato }) {
  const [passo, setPasso] = useState<Passo>(avvocatoIniziale ? "prenota" : "ambito");
  const [risposte, setRisposte] = useState<Partial<Risposte>>({});
  const [oggi, setOggi] = useState<Date | null>(null);
  const [prenotate, setPrenotate] = useState<Prenotazione[]>([]);
  const [avv, setAvv] = useState<IdAvvocato>(avvocatoIniziale ?? "ferraris");
  const [modalita, setModalita] = useState<"studio" | "video">("studio");
  const [data, setData] = useState<string>("");
  const [ora, setOra] = useState<string>("");
  const [campi, setCampi] = useState<Campi & { note: string }>({ nome: "", cognome: "", email: "", telefono: "", note: "", privacy: false });
  const [errori, setErrori] = useState<Errori>({});
  const [erroreSlot, setErroreSlot] = useState("");
  const [fatta, setFatta] = useState<Prenotazione | null>(null);

  const radice = useRef<HTMLDivElement>(null);
  const flip = useRef<Flip.FlipState | null>(null);
  const primoRender = useRef(true);

  useEffect(() => {
    setOggi(new Date());
    setPrenotate(leggi());
  }, []);

  const occupate: Prenotata[] = useMemo(() => prenotate.map((p) => ({ avvocato: p.avvocato, data: p.data, ora: p.ora })), [prenotate]);
  const completo = risposte.ambito && risposte.urgenza && risposte.soggetto;
  const esito = completo ? indica(risposte as Risposte) : null;

  // Al cambio di passo: la scelta vola nel fascicolo (Flip), il nuovo passo entra, il fuoco va sul titolo.
  useLayoutEffect(() => {
    if (primoRender.current) {
      primoRender.current = false;
      return;
    }
    const anima = document.documentElement.classList.contains("anima");
    const el = radice.current;
    if (!el) return;
    if (flip.current && anima) {
      Flip.from(flip.current, { duration: 0.6, ease: "power3.inOut", absolute: true, targets: el.querySelectorAll("[data-flip-id]") });
    }
    flip.current = null;
    const corpo = el.querySelector<HTMLElement>("[data-passo]");
    if (corpo && anima) gsap.fromTo(corpo, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out", delay: 0.1 });
    el.querySelector<HTMLElement>("[data-titolo-passo]")?.focus({ preventScroll: true });
    const top = el.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.6) {
      el.scrollIntoView({ behavior: anima ? "smooth" : "auto", block: "start" });
    }
  }, [passo]);

  function rispondi<K extends keyof Risposte>(chiave: K, valore: Risposte[K], bottone?: HTMLElement) {
    const lab = bottone?.querySelector<HTMLElement>("[data-etichetta]");
    if (lab) {
      lab.setAttribute("data-flip-id", chiave);
      flip.current = Flip.getState(lab);
    }
    const nuove = { ...risposte, [chiave]: valore };
    setRisposte(nuove);
    const prossimo = ORDINE.find((p) => !nuove[p as keyof Risposte]);
    if (prossimo) setPasso(prossimo);
    else {
      const ind = indica(nuove as Risposte);
      setAvv(ind.avvocato);
      setData("");
      setOra("");
      setPasso("esito");
    }
  }

  function vaiA(p: Passo) {
    flip.current = null;
    setPasso(p);
  }

  const av = trovaAvvocato(avv);
  const giorni = oggi ? giorniDisponibili(av, oggi, 8) : [];
  const orari = data ? orariLiberi(av, data, occupate) : [];
  const primo = oggi && esito ? primoLibero(trovaAvvocato(esito.avvocato), oggi, occupate) : null;

  function cambiaAvvocato(id: IdAvvocato) {
    setAvv(id);
    setData("");
    setOra("");
  }

  function conferma(e: React.FormEvent) {
    e.preventDefault();
    const err = valida(campi);
    setErrori(err);
    const manca = !data ? "Scegli il giorno della consulenza." : !ora ? "Scegli l'orario della consulenza." : "";
    setErroreSlot(manca);
    if (Object.keys(err).length || manca) {
      requestAnimationFrame(() => {
        const primo = radice.current?.querySelector<HTMLElement>(manca ? "#scelta-giorno" : "[aria-invalid='true'], #consenso-privacy[aria-invalid='true']");
        primo?.focus();
      });
      return;
    }
    const p: Prenotazione = {
      codice: nuovoCodice(data),
      avvocato: avv,
      modalita,
      data,
      ora,
      nome: campi.nome.trim(),
      cognome: campi.cognome.trim(),
      email: campi.email.trim(),
      telefono: campi.telefono.trim(),
      note: campi.note.trim(),
      risposte: completo ? (risposte as Risposte) : undefined,
      creata: new Date().toISOString(),
    };
    salva(p);
    setPrenotate(leggi());
    setFatta(p);
    vaiA("conferma");
  }

  function scaricaCalendario(p: Prenotazione) {
    const a = trovaAvvocato(p.avvocato);
    const documenti = p.risposte ? indica(p.risposte).documenti : [];
    const testo = [
      `Prima consulenza (${CONSULENZA.minuti} minuti, ${CONSULENZA.prezzo} €) con ${a.titolo} ${a.nome}.`,
      p.modalita === "video" ? "In videochiamata: il collegamento arriva per email il giorno prima." : `In studio: ${STUDIO.via}, ${STUDIO.citta}. ${STUDIO.piano}.`,
      documenti.length ? `Porta con te: ${documenti.join("; ")}.` : "",
      `Codice: ${p.codice}.`,
      "Demo di Apex Media: studio non reale.",
    ]
      .filter(Boolean)
      .join("\n");
    scaricaIcs(
      `prima-consulenza-${p.codice}.ics`,
      creaIcs({
        uid: p.codice,
        data: p.data,
        ora: p.ora,
        minuti: CONSULENZA.minuti,
        titolo: `Prima consulenza · ${a.titolo} ${a.nome}`,
        luogo: p.modalita === "video" ? "Videochiamata" : `${STUDIO.ragione}, ${STUDIO.via}, ${STUDIO.cap} ${STUDIO.citta}`,
        descrizione: testo,
      }),
    );
  }

  function ricomincia() {
    setRisposte({});
    setData("");
    setOra("");
    setFatta(null);
    setCampi((c) => ({ ...c, note: "", privacy: false }));
    vaiA("ambito");
  }

  const numeroDomanda = ORDINE.indexOf(passo as Passo) + 1;

  return (
    <div className="percorso" ref={radice}>
      {/* Il fascicolo: le risposte date finora, modificabili */}
      {passo !== "conferma" && !avvocatoIniziale && (
        <div className="fascicolo" aria-live="polite">
          <span className="fascicolo__etichetta etichetta">Il tuo fascicolo</span>
          <ol className="fascicolo__voci">
            {ORDINE.map((k, i) => {
              const v = risposte[k as keyof Risposte];
              return (
                <li className="fascicolo__voce" key={k}>
                  <span className="num">{i + 1}</span>
                  {v ? (
                    <>
                      <span data-flip-id={k}>{etichetta[k as keyof typeof etichetta](v as never)}</span>
                      <button type="button" onClick={() => vaiA(k)} aria-label={`Cambia la risposta ${i + 1}`}>
                        cambia
                      </button>
                    </>
                  ) : (
                    <span className="fascicolo__vuoto">{["Materia", "Urgenza", "Chi sei"][i]}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {(passo === "ambito" || passo === "urgenza" || passo === "soggetto") && (
        <div className="passo" data-passo key={passo}>
          <p className="passo__legenda">
            Domanda <span className="num">{numeroDomanda}</span> di <span className="num">3</span>
          </p>
          <div className="passo__corpo">
            <h3 className="passo__domanda" tabIndex={-1} data-titolo-passo>
              {DOMANDE[passo].titolo}
            </h3>
            <p className="passo__aiuto">{DOMANDE[passo].aiuto}</p>
            <ul className={`scelte ${passo === "urgenza" ? "scelte--tre" : ""}`}>
              {DOMANDE[passo].opzioni.map((o) => {
                const scelto = risposte[passo] === o.v;
                return (
                  <li key={o.v}>
                    <button
                      type="button"
                      className="scelta"
                      aria-pressed={scelto}
                      onClick={(e) => rispondi(passo, o.v as never, e.currentTarget)}
                    >
                      <span className="scelta__t">
                        <span className="scelta__cerchio" aria-hidden="true" style={scelto ? { background: "var(--ceralacca)", borderColor: "var(--ceralacca)" } : undefined} />
                        <span data-etichetta>{o.t}</span>
                      </span>
                      {"s" in o && <span className="scelta__s">{o.s as string}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="passo__piede">
              {passo !== "ambito" && (
                <button type="button" className="azione azione--inchiostro" onClick={() => vaiA(ORDINE[numeroDomanda - 2])}>
                  Indietro
                </button>
              )}
              {passo === "ambito" && (
                <button type="button" className="azione azione--inchiostro" onClick={() => vaiA("prenota")}>
                  Sai già con chi parlare? Scegli l&apos;avvocato <Freccia />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {passo === "esito" && esito && (
        <div className="esito" data-passo>
          <div className="passo__legenda">Esito</div>
          <div className="esito__corpo">
            <p className="esito__formula">In base alle tue risposte</p>
            <h3 className="passo__domanda" tabIndex={-1} data-titolo-passo>
              Ti consigliamo {nomeAvv(esito.avvocato)}.
            </h3>
            <div className="esito__avvocato">
              <Foto nome={trovaAvvocato(esito.avvocato).foto} alt={trovaAvvocato(esito.avvocato).alt} sizes="112px" tendina={false} />
              <div>
                <p className="esito__perche">{esito.perche}</p>
                <p className="esito__perche grigio">Riceve {trovaAvvocato(esito.avvocato).ricevimento.toLowerCase()}, in studio o in videochiamata.</p>
              </div>
            </div>

            <h4>Porta con te</h4>
            <ol className="elenco">
              {esito.documenti.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ol>

            <h4>Quanto costa</h4>
            <div className="costo">
              <span className="num">{CONSULENZA.prezzo} €</span>
              <p>
                Per {CONSULENZA.minuti} minuti, IVA compresa.
                <br />
                Scalati dal compenso se ci affidi l&apos;incarico.
              </p>
            </div>

            {esito.avvisi.map((a) => (
              <p className="avviso" key={a}>
                {a}
              </p>
            ))}

            <div className="passo__piede">
              {esito.urgente && primo ? (
                <>
                  <button
                    type="button"
                    className="riquadro riquadro--pieno"
                    onClick={() => {
                      setAvv(esito.avvocato);
                      setData(primo.data);
                      setOra(primo.ora);
                      vaiA("prenota");
                    }}
                  >
                    Prenota il primo orario: {giornoLungo(primo.data)}, {primo.ora} <Freccia />
                  </button>
                  <button type="button" className="azione azione--inchiostro" onClick={() => vaiA("prenota")}>
                    Scegli un altro giorno
                  </button>
                </>
              ) : (
                <button type="button" className="riquadro riquadro--pieno" onClick={() => vaiA("prenota")}>
                  Scegli giorno e ora <Freccia />
                </button>
              )}
            </div>
          </div>
          <p className="nota esito__nota" data-nota>
            Le indicazioni sono orientative. In consulenza l&apos;avvocato legge i documenti e valuta il tuo caso: è lì che si decide cosa fare.
          </p>
        </div>
      )}

      {passo === "prenota" && (
        <form className="prenota" data-passo onSubmit={conferma} noValidate>
          <div className="passo__legenda">Prenotazione</div>
          <div className="prenota__corpo">
            <h3 className="passo__domanda" tabIndex={-1} data-titolo-passo>
              Scegli giorno e ora
            </h3>
            <p className="passo__aiuto">
              {CONSULENZA.minuti} minuti, {CONSULENZA.prezzo} €. Ogni avvocato ha la sua agenda: gli orari barrati sono già presi.
            </p>

            <fieldset className="blocco">
              <legend>
                <span className="num">a)</span> Avvocato
              </legend>
              <div className="tasti tasti--avvocati">
                {AVVOCATI.map((a) => (
                  <label className="tasto" key={a.id}>
                    <input type="radio" name="avvocato" value={a.id} checked={avv === a.id} onChange={() => cambiaAvvocato(a.id)} />
                    <span>
                      {a.titolo} {a.nome}
                    </span>
                    <small>{a.materie}</small>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="blocco">
              <legend>
                <span className="num">b)</span> Dove
              </legend>
              <div className="tasti">
                <label className="tasto" style={{ flex: "1 1 200px" }}>
                  <input type="radio" name="modalita" value="studio" checked={modalita === "studio"} onChange={() => setModalita("studio")} />
                  <span>In studio</span>
                  <small>{STUDIO.via}, {STUDIO.citta}</small>
                </label>
                <label className="tasto" style={{ flex: "1 1 200px" }}>
                  <input type="radio" name="modalita" value="video" checked={modalita === "video"} onChange={() => setModalita("video")} />
                  <span>In videochiamata</span>
                  <small>Il collegamento arriva per email</small>
                </label>
              </div>
            </fieldset>

            <fieldset className="blocco" aria-describedby={erroreSlot ? "errore-slot" : undefined}>
              <legend id="scelta-giorno" tabIndex={-1}>
                <span className="num">c)</span> Giorno
              </legend>
              {!oggi ? (
                <p className="grigio">Carico l&apos;agenda…</p>
              ) : (
                <div className="tasti tasti--giorni">
                  {giorni.map((g) => {
                    const c = giornoCorto(g);
                    const pieno = orariLiberi(av, g, occupate).every((o) => !o.libero);
                    return (
                      <label className="tasto" key={g}>
                        <input
                          type="radio"
                          name="giorno"
                          value={g}
                          checked={data === g}
                          disabled={pieno}
                          onChange={() => {
                            setData(g);
                            setOra("");
                            setErroreSlot("");
                          }}
                          aria-label={`${giornoLungo(g)}${pieno ? ", nessun orario libero" : ""}`}
                        />
                        <small aria-hidden="true">{c.sett}</small>
                        <span className="num" aria-hidden="true">
                          {c.num}
                        </span>
                        <small aria-hidden="true">{c.mese}</small>
                      </label>
                    );
                  })}
                </div>
              )}
            </fieldset>

            <fieldset className="blocco">
              <legend>
                <span className="num">d)</span> Ora
              </legend>
              {!data ? (
                <p className="grigio corsivo">Prima scegli un giorno.</p>
              ) : (
                <div className="tasti tasti--ore">
                  {orari.map((o) => (
                    <label className="tasto" key={o.ora}>
                      <input
                        type="radio"
                        name="ora"
                        value={o.ora}
                        checked={ora === o.ora}
                        disabled={!o.libero}
                        onChange={() => {
                          setOra(o.ora);
                          setErroreSlot("");
                        }}
                        aria-label={`${o.ora}${o.libero ? "" : ", già preso"}`}
                      />
                      <span className="num" aria-hidden="true">
                        {o.ora}
                      </span>
                    </label>
                  ))}
                </div>
              )}
              {erroreSlot && (
                <p className="errore" id="errore-slot" role="alert" style={{ marginTop: 10 }}>
                  {erroreSlot}
                </p>
              )}
            </fieldset>

            <fieldset className="blocco">
              <legend>
                <span className="num">e)</span> I tuoi dati
              </legend>
              <div className="campi">
                {(
                  [
                    ["nome", "Nome", "given-name", "text"],
                    ["cognome", "Cognome", "family-name", "text"],
                    ["email", "Email", "email", "email"],
                    ["telefono", "Telefono", "tel", "tel"],
                  ] as const
                ).map(([k, l, ac, t]) => (
                  <div className="campo" key={k}>
                    <label htmlFor={`campo-${k}`}>{l}</label>
                    <input
                      id={`campo-${k}`}
                      type={t}
                      autoComplete={ac}
                      inputMode={t === "tel" ? "tel" : t === "email" ? "email" : undefined}
                      value={campi[k]}
                      aria-invalid={errori[k] ? "true" : undefined}
                      aria-describedby={errori[k] ? `errore-${k}` : undefined}
                      onChange={(e) => {
                        setCampi({ ...campi, [k]: e.target.value });
                        if (errori[k]) setErrori({ ...errori, [k]: undefined });
                      }}
                    />
                    {errori[k] && (
                      <p className="errore" id={`errore-${k}`}>
                        {errori[k]}
                      </p>
                    )}
                  </div>
                ))}
                <div className="campo campo--largo">
                  <label htmlFor="campo-note">
                    In due righe, di cosa si tratta? <span className="grigio">Facoltativo</span>
                  </label>
                  <textarea id="campo-note" rows={3} value={campi.note} onChange={(e) => setCampi({ ...campi, note: e.target.value })} />
                </div>
                <div className="campo campo--largo">
                  <label className="consenso" htmlFor="consenso-privacy">
                    <input
                      id="consenso-privacy"
                      type="checkbox"
                      checked={campi.privacy}
                      aria-invalid={errori.privacy ? "true" : undefined}
                      aria-describedby={errori.privacy ? "errore-privacy" : undefined}
                      onChange={(e) => {
                        setCampi({ ...campi, privacy: e.target.checked });
                        if (errori.privacy) setErrori({ ...errori, privacy: undefined });
                      }}
                    />
                    <span>
                      Ho letto l&apos;
                      <a href="/informativa" target="_blank" rel="noopener">
                        informativa sulla privacy
                      </a>{" "}
                      e acconsento al trattamento dei miei dati per fissare la consulenza.
                    </span>
                  </label>
                  {errori.privacy && (
                    <p className="errore" id="errore-privacy">
                      {errori.privacy}
                    </p>
                  )}
                </div>
              </div>
            </fieldset>

            <div className="passo__piede">
              <button type="submit" className="riquadro riquadro--pieno">
                Conferma la prenotazione <Freccia />
              </button>
              {completo && !avvocatoIniziale && (
                <button type="button" className="azione azione--inchiostro" onClick={() => vaiA("esito")}>
                  Torna al consiglio
                </button>
              )}
            </div>
            <p className="demo-nota">Demo: nessun dato inviato. La prenotazione resta solo in questo browser.</p>
          </div>

          <aside className="prenota__riepilogo riepilogo" aria-label="Riepilogo">
            <p className="etichetta" style={{ margin: "12px 0 4px" }}>
              Riepilogo
            </p>
            <dl>
              <div>
                <dt>Avvocato</dt>
                <dd>
                  {av.titolo} {av.nome}
                </dd>
              </div>
              <div>
                <dt>Dove</dt>
                <dd>{modalita === "studio" ? `In studio, ${STUDIO.via}` : "In videochiamata"}</dd>
              </div>
              <div>
                <dt>Quando</dt>
                <dd>{data ? `${giornoLungo(data)}${ora ? `, ore ${ora}` : ""}` : "—"}</dd>
              </div>
              <div>
                <dt>Durata</dt>
                <dd>{CONSULENZA.minuti} minuti</dd>
              </div>
              <div>
                <dt>Costo</dt>
                <dd>{CONSULENZA.prezzo} €, scalati se affidi l&apos;incarico</dd>
              </div>
            </dl>
          </aside>
        </form>
      )}

      {passo === "conferma" && fatta && (
        <div className="esito" data-passo>
          <div className="passo__legenda">Confermata</div>
          <div className="conferma">
            <p className="esito__formula">Prenotazione registrata</p>
            <h3 className="passo__domanda" tabIndex={-1} data-titolo-passo>
              Ci vediamo {giornoLungo(fatta.data)}, alle {fatta.ora}.
            </h3>
            <p className="conferma__codice">{fatta.codice}</p>
            <div className="riepilogo">
              <dl>
                <div>
                  <dt>Con</dt>
                  <dd>
                    {trovaAvvocato(fatta.avvocato).titolo} {trovaAvvocato(fatta.avvocato).nome}
                  </dd>
                </div>
                <div>
                  <dt>Dove</dt>
                  <dd>{fatta.modalita === "studio" ? `${STUDIO.via}, ${STUDIO.citta}. ${STUDIO.piano}.` : "In videochiamata: il collegamento arriva per email il giorno prima."}</dd>
                </div>
                <div>
                  <dt>Intestata a</dt>
                  <dd>
                    {fatta.nome} {fatta.cognome}
                  </dd>
                </div>
                <div>
                  <dt>Costo</dt>
                  <dd>{CONSULENZA.prezzo} € per {CONSULENZA.minuti} minuti</dd>
                </div>
              </dl>
            </div>
            {fatta.risposte && (
              <>
                <h4>Porta con te</h4>
                <ol className="elenco">
                  {indica(fatta.risposte).documenti.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ol>
              </>
            )}
            <div className="passo__piede">
              <button type="button" className="riquadro riquadro--pieno" onClick={() => scaricaCalendario(fatta)}>
                Aggiungi al calendario (.ics) <Freccia />
              </button>
              <button
                type="button"
                className="azione azione--inchiostro"
                onClick={() => {
                  annulla(fatta.codice);
                  setPrenotate(leggi());
                  ricomincia();
                }}
              >
                Annulla la prenotazione
              </button>
            </div>
            <p className="demo-nota">Demo: nessun dato inviato. Nessuna email partirà davvero.</p>
          </div>
          <p className="nota conferma__nota" data-nota>
            Se non puoi venire, avvisa almeno un giorno prima: l&apos;orario torna libero per altri. Il preventivo scritto, se deciderai di procedere, è gratuito.
          </p>
        </div>
      )}
    </div>
  );
}
