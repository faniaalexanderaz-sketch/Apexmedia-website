"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { GIORNI, GIORNI_BREVI, LOCALE, MESI } from "@/lib/dati";
import { SLOT_CENA, codice as faiCodice, fileCalendario, primoLibero, prossimiGiorni, statoSlot } from "@/lib/prenotazione";
import { giornoDi } from "@/lib/tempo";
import { useBanco } from "../Stato";
import { Timbro } from "../Timbro";
import { Campo, controllaNome, controllaTelefono, scarica } from "./Campi";

type Dove = "dentro" | "dehors";

const RICHIESTE = [
  { id: "seggiolone", nome: "Seggiolone", dettaglio: "Ne abbiamo tre, lo teniamo da parte." },
  { id: "celiaci", nome: "Qualcuno è celiaco", dettaglio: "Base senza glutine cotta in teglia a parte, +3 €." },
  { id: "compleanno", nome: "È un compleanno", dettaglio: "La candelina sul babà la mettiamo noi." },
];

const TITOLI = ["Quanti siete?", "Quando venite?", "Dove vi mettiamo?", "A che nome?"];

export function dataLunga(data: string) {
  const [, m, g] = data.split("-").map(Number);
  return `${GIORNI[giornoDi(data)]} ${g} ${MESI[m - 1]}`;
}

export function Prenotazione({ chiudi }: { chiudi: () => void }) {
  // Dalla sezione "Prenota" della pagina si arriva con il numero di persone già scelto: si parte dal giorno.
  const { personeIniziali } = useBanco();
  const [passo, setPasso] = useState(personeIniziali ? 1 : 0);
  const [persone, setPersone] = useState<number | null>(personeIniziali);
  const [tante, setTante] = useState(false);
  const [data, setData] = useState<string | null>(null);
  const [ora, setOra] = useState<string | null>(null);
  const [dove, setDove] = useState<Dove>("dentro");
  const [richieste, setRichieste] = useState<string[]>([]);
  const [nome, setNome] = useState("");
  const [tel, setTel] = useState("");
  const [toccati, setToccati] = useState({ nome: false, tel: false });
  const [avviso, setAvviso] = useState("");
  const [fatto, setFatto] = useState<string | null>(null);
  const titolo = useRef<HTMLHeadingElement>(null);
  const primoGiro = useRef(true);

  const giorni = useMemo(() => prossimiGiorni(14), []);
  const errNome = controllaNome(nome);
  const errTel = controllaTelefono(tel);

  // A ogni passo il fuoco va sul titolo: chi usa lo screen reader sente dove si trova.
  useEffect(() => {
    if (primoGiro.current) {
      primoGiro.current = false;
      return;
    }
    titolo.current?.focus();
  }, [passo, fatto]);

  function avanti() {
    if (passo === 0 && !persone) return setAvviso("Scegli quante persone siete per andare avanti.");
    if (passo === 1 && (!data || !ora)) return setAvviso(!data ? "Scegli il giorno." : "Scegli l'orario: quelli barrati sono già pieni.");
    setAvviso("");
    if (passo < 3) return setPasso(passo + 1);
    setToccati({ nome: true, tel: true });
    if (errNome || errTel) return;
    setFatto(faiCodice(`${data}${ora}${nome}${tel}${persone}`));
  }

  function indietro() {
    setAvviso("");
    setPasso((p) => Math.max(0, p - 1));
  }

  function ricomincia() {
    setPasso(0);
    setPersone(null);
    setData(null);
    setOra(null);
    setRichieste([]);
    setNome("");
    setTel("");
    setToccati({ nome: false, tel: false });
    setFatto(null);
  }

  if (fatto && persone && data && ora) {
    return (
      <Conferma
        titoloRef={titolo}
        codice={fatto}
        persone={persone}
        data={data}
        ora={ora}
        dove={dove}
        nome={nome.trim()}
        richieste={richieste}
        chiudi={chiudi}
        ricomincia={ricomincia}
      />
    );
  }

  const slotDelGiorno = data ? SLOT_CENA.map((o) => ({ ora: o, stato: statoSlot(data, o, persone ?? 2) })) : [];
  const visibili = slotDelGiorno.filter((s) => s.stato !== "passato");
  const tuttoPieno = data && visibili.length > 0 && visibili.every((s) => s.stato === "pieno");
  const alternativa = tuttoPieno && data ? primoLibero(giorni, data, persone ?? 2) : null;

  return (
    <div className="flusso">
      <div className="flusso-testa">
        <p className="flusso-passo">Passo {passo + 1} di 4</p>
        <div className="flusso-barra" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={i <= passo ? "piena" : ""} />
          ))}
        </div>
        <h2 className="flusso-titolo" ref={titolo} tabIndex={-1}>
          {TITOLI[passo]}
        </h2>
      </div>

      <div className="flusso-corpo">
        {passo === 0 && (
          <>
            <div className="persone" role="group" aria-label="Numero di persone">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={persone === n}
                  aria-label={`${n} ${n === 1 ? "persona" : "persone"}`}
                  className="persona"
                  onClick={() => {
                    setPersone(n);
                    setTante(false);
                    setAvviso("");
                  }}
                >
                  {n}
                </button>
              ))}
              <button type="button" className={`persona persona-tante${tante ? " scelta" : ""}`} aria-expanded={tante} onClick={() => { setTante(true); setPersone(null); }}>
                Più di 10
              </button>
            </div>
            {tante && (
              <div className="riquadro riquadro-giallo">
                <p>
                  <strong>Per le tavolate oltre 10 persone chiamaci.</strong> Uniamo i tavoli in fondo alla sala e, se
                  volete, prepariamo un menu fisso con fritti e pizze a giro.
                </p>
                <a className="btn btn-carbone" href={LOCALE.telefonoHref}>
                  Chiama il {LOCALE.telefono}
                </a>
              </div>
            )}
            {persone && persone >= 7 && <p className="flusso-nota">Da 7 in su vi mettiamo al tavolone vicino al forno: i posti sono pochi, alcuni orari si riempiono prima.</p>}
          </>
        )}

        {passo === 1 && (
          <>
            <fieldset className="gruppo">
              <legend>Giorno</legend>
              <div className="giorni">
                {giorni.map((g) => {
                  const [, m, d] = g.data.split("-").map(Number);
                  return (
                    <button
                      key={g.data}
                      type="button"
                      className={`giorno${data === g.data ? " scelto" : ""}`}
                      aria-pressed={data === g.data}
                      disabled={g.chiuso}
                      aria-label={`${dataLunga(g.data)}${g.chiuso ? ", chiuso" : ""}`}
                      onClick={() => {
                        setData(g.data);
                        setOra(null);
                        setAvviso("");
                      }}
                    >
                      <span className="giorno-nome">{GIORNI_BREVI[g.giorno]}</span>
                      <span className="giorno-num">{d}</span>
                      <span className="giorno-mese">{g.chiuso ? "chiuso" : MESI[m - 1].slice(0, 3)}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {data && (
              <fieldset className="gruppo">
                <legend>Orario, {dataLunga(data)}</legend>
                {visibili.length === 0 ? (
                  <p className="flusso-nota">Per stasera è troppo tardi per prenotare. Scegli un altro giorno o passa a vedere: se c&apos;è posto, ti sediamo.</p>
                ) : (
                  <div className="orari">
                    {visibili.map((s) => (
                      <button
                        key={s.ora}
                        type="button"
                        className={`slot${ora === s.ora ? " scelto" : ""}`}
                        aria-pressed={ora === s.ora}
                        disabled={s.stato === "pieno"}
                        aria-label={`${s.ora}${s.stato === "pieno" ? ", pieno" : ""}`}
                        onClick={() => {
                          setOra(s.ora);
                          setAvviso("");
                        }}
                      >
                        {s.ora}
                        {s.stato === "pieno" && <span className="slot-pieno">pieno</span>}
                      </button>
                    ))}
                  </div>
                )}
                {tuttoPieno && (
                  <div className="flusso-nota">
                    <p>
                      {GIORNI[giornoDi(data)].replace(/^./, (c) => c.toUpperCase())} è tutto pieno. Oppure chiamaci verso le 18:
                      qualche disdetta arriva sempre.
                    </p>
                    {alternativa && (
                      <button
                        type="button"
                        className="btn btn-carbone alternativa"
                        onClick={() => {
                          setData(alternativa.data);
                          setOra(alternativa.ora);
                          setAvviso("");
                        }}
                      >
                        Prendi {dataLunga(alternativa.data)} alle {alternativa.ora}
                      </button>
                    )}
                  </div>
                )}
              </fieldset>
            )}
          </>
        )}

        {passo === 2 && (
          <>
            <fieldset className="gruppo">
              <legend>Il tavolo</legend>
              <div className="dove">
                {([
                  ["dentro", "Dentro", "In sala, vicino al forno. D'inverno è il posto più caldo di Alessandria."],
                  ["dehors", "Dehors", "Sul marciapiede, coperto e riscaldato con i funghi da ottobre ad aprile."],
                ] as const).map(([id, nomeDove, testo]) => (
                  <label key={id} className={`scelta-grande${dove === id ? " scelta" : ""}`}>
                    <input type="radio" name="dove" value={id} checked={dove === id} onChange={() => setDove(id)} />
                    <span className="scelta-nome">{nomeDove}</span>
                    <span className="scelta-testo">{testo}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="gruppo">
              <legend>Ci serve sapere che… (facoltativo)</legend>
              <div className="richieste">
                {RICHIESTE.map((r) => (
                  <label key={r.id} className={`spunta${richieste.includes(r.id) ? " scelta" : ""}`}>
                    <input
                      type="checkbox"
                      checked={richieste.includes(r.id)}
                      onChange={(e) => setRichieste((x) => (e.target.checked ? [...x, r.id] : x.filter((y) => y !== r.id)))}
                    />
                    <span className="spunta-casella" aria-hidden="true" />
                    <span>
                      <span className="spunta-nome">{r.nome}</span>
                      <span className="spunta-dettaglio">{r.dettaglio}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </>
        )}

        {passo === 3 && (
          <>
            <Campo
              etichetta="Nome e cognome"
              aiuto="Lo diciamo noi al tavolo quando arrivate."
              valore={nome}
              onChange={setNome}
              onBlur={() => setToccati((t) => ({ ...t, nome: true }))}
              errore={toccati.nome ? errNome : ""}
              autoComplete="name"
            />
            <Campo
              etichetta="Telefono"
              aiuto="Ti chiamiamo solo se c'è un imprevisto. Niente pubblicità."
              valore={tel}
              onChange={setTel}
              onBlur={() => setToccati((t) => ({ ...t, tel: true }))}
              errore={toccati.tel ? errTel : ""}
              tipo="tel"
              inputMode="tel"
              autoComplete="tel"
            />
            <div className="riepilogo">
              <p>
                <strong>
                  {persone} {persone === 1 ? "persona" : "persone"}
                </strong>{" "}
                · {data && dataLunga(data)} alle {ora} · {dove === "dentro" ? "in sala" : "nel dehors"}
              </p>
              <button type="button" className="link-piccolo" onClick={() => setPasso(0)}>
                Cambia
              </button>
            </div>
          </>
        )}

        {avviso && (
          <p className="flusso-avviso" role="alert">
            {avviso}
          </p>
        )}
      </div>

      <div className="flusso-piede">
        {passo > 0 ? (
          <button type="button" className="btn btn-vuoto" onClick={indietro}>
            Indietro
          </button>
        ) : (
          <span />
        )}
        <button type="button" className="btn btn-rosso btn-grande" onClick={avanti} disabled={passo === 0 && tante}>
          {passo === 0 && "Avanti: il giorno"}
          {passo === 1 && "Avanti: il tavolo"}
          {passo === 2 && "Avanti: il nome"}
          {passo === 3 && "Prenota il tavolo"}
        </button>
      </div>
    </div>
  );
}

function Conferma({ titoloRef, ...p }: {
  titoloRef: React.RefObject<HTMLHeadingElement | null>;
  codice: string;
  persone: number;
  data: string;
  ora: string;
  dove: Dove;
  nome: string;
  richieste: string[];
  chiudi: () => void;
  ricomincia: () => void;
}) {
  const timbro = useRef<HTMLDivElement>(null);
  const foglio = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tl = gsap.timeline();
    tl.from(foglio.current, { y: 40, opacity: 0, duration: 0.45, ease: "power3.out" })
      .fromTo(
        timbro.current,
        { scale: 2.6, rotate: -38, opacity: 0 },
        { scale: 1, rotate: -12, opacity: 1, duration: 0.32, ease: "power4.in" },
        "+=0.05",
      )
      .to(foglio.current, { x: -3, y: 2, duration: 0.05, yoyo: true, repeat: 3, ease: "none" })
      .fromTo(timbro.current, { filter: "blur(1px)" }, { filter: "blur(0px)", duration: 0.2 }, "<");
    return () => {
      tl.kill();
    };
  }, []);

  const nomiRichieste = RICHIESTE.filter((r) => p.richieste.includes(r.id)).map((r) => r.nome.toLowerCase());

  return (
    <div className="flusso conferma">
      <div className="biglietto" ref={foglio}>
        <h2 className="flusso-titolo" ref={titoloRef} tabIndex={-1}>
          Tavolo prenotato, {p.nome.split(" ")[0]}.
        </h2>
        <dl className="biglietto-righe">
          <div>
            <dt>Quando</dt>
            <dd>
              {dataLunga(p.data)}, ore {p.ora}
            </dd>
          </div>
          <div>
            <dt>Quanti</dt>
            <dd>
              {p.persone} {p.persone === 1 ? "persona" : "persone"}, {p.dove === "dentro" ? "in sala" : "nel dehors"}
            </dd>
          </div>
          {nomiRichieste.length > 0 && (
            <div>
              <dt>Note</dt>
              <dd>{nomiRichieste.join(", ")}</dd>
            </div>
          )}
          <div>
            <dt>Codice</dt>
            <dd className="biglietto-codice">FZ-{p.codice}</dd>
          </div>
        </dl>
        <p className="biglietto-testo">Teniamo il tavolo 15 minuti. Se fate tardi, una telefonata e ve lo teniamo ancora.</p>
        <div className="biglietto-timbro" ref={timbro} aria-hidden="true">
          <Timbro centro={p.codice} sotto="PRENOTATO" colore="var(--rosso)" gira={false} />
        </div>
      </div>

      <div className="conferma-azioni">
        <button
          type="button"
          className="btn btn-rosso btn-grande"
          onClick={() =>
            scarica(
              `forno-zingarelli-${p.codice}.ics`,
              fileCalendario({ data: p.data, ora: p.ora, persone: p.persone, codice: `FZ-${p.codice}`, dove: p.dove === "dentro" ? "in sala" : "nel dehors" }),
              "text/calendar;charset=utf-8",
            )
          }
        >
          Aggiungi al calendario
        </button>
        <button type="button" className="btn btn-vuoto" onClick={p.chiudi}>
          Chiudi
        </button>
      </div>
      <button type="button" className="link-piccolo" onClick={p.ricomincia}>
        Prenota un altro tavolo
      </button>
      <p className="nota-demo">Demo: nessuna prenotazione è stata inviata.</p>
    </div>
  );
}
