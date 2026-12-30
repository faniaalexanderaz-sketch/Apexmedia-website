"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SERVIZI, servizio as trovaServizio } from "@data/servizi";
import { BARBIERI, barbiere as trovaBarbiere } from "@data/barbieri";
import { GIORNI_BREVI, MESI } from "@data/orari";
import { LOCALE } from "@data/locale";
import { codice, fileCalendario, prossimiGiorni, prossimoPosto, slot, type IdBarbiere, type Prenotazione, type Scelta } from "@/lib/agenda";
import { movimentoRidotto } from "@/lib/gsap";
import { dataLunga, hhmm, quando } from "@/lib/tempo";
import { useStato } from "./Stato";
import { Oggetto } from "./Oggetto";

const PASSI = ["Servizio", "Barbiere", "Giorno e ora", "I tuoi dati"];

type Errori = { nome?: string; telefono?: string };

export function Prenota() {
  const { ora, mie, aggiungi, preset } = useStato();
  const [passo, setPasso] = useState(1);
  const [servizioId, setServizioId] = useState<string | null>(null);
  const [scelta, setScelta] = useState<Scelta | null>(null);
  const [data, setData] = useState<string | null>(null);
  const [inizio, setInizio] = useState<number | null>(null);
  const [chi, setChi] = useState<IdBarbiere | null>(null);
  const [nome, setNome] = useState("");
  const [telefono, setTelefono] = useState("");
  const [note, setNote] = useState("");
  const [errori, setErrori] = useState<Errori>({});
  const [fatta, setFatta] = useState<Prenotazione | null>(null);
  const titolo = useRef<HTMLHeadingElement>(null);
  const toccato = useRef(false);

  const servizio = servizioId ? trovaServizio(servizioId) : undefined;
  const durata = servizio?.durata ?? 40;

  // Preselezione dal listino o dai barbieri.
  const ultimo = useRef(0);
  useEffect(() => {
    if (preset.n === 0 || preset.n === ultimo.current) return;
    ultimo.current = preset.n;
    /* eslint-disable react-hooks/set-state-in-effect -- il modulo si riallinea a ogni "Prenota" premuto altrove */
    setFatta(null);
    setData(null);
    setInizio(null);
    setChi(null);
    if (preset.servizio) setServizioId(preset.servizio);
    if (preset.barbiere) setScelta(preset.barbiere);
    toccato.current = true;
    setPasso(preset.servizio ? (preset.barbiere ? 3 : 2) : 1);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [preset]);

  // Il fuoco va sul titolo del passo, la pagina si sposta solo se serve.
  useEffect(() => {
    if (!toccato.current) return;
    const t = titolo.current;
    if (!t) return;
    t.focus({ preventScroll: true });
    // Dopo un elenco lungo o il modulo il titolo nuovo può restare sopra lo schermo.
    if (t.getBoundingClientRect().top < 0) t.scrollIntoView({ behavior: movimentoRidotto() ? "auto" : "smooth", block: "start" });
  }, [passo, fatta]);

  const giorni = useMemo(() => (ora ? prossimiGiorni(ora) : []), [ora]);
  const postiPerGiorno = useMemo(() => {
    const m = new Map<string, number>();
    if (!ora || !scelta) return m;
    for (const g of giorni) m.set(g.data, g.chiuso ? 0 : slot(scelta, g.data, durata, mie, ora).length);
    return m;
  }, [giorni, scelta, durata, mie, ora]);

  // Primo giorno utile appena si arriva al passo 3.
  const dataEff = data ?? giorni.find((g) => (postiPerGiorno.get(g.data) ?? 0) > 0)?.data ?? null;
  const orari = useMemo(() => (ora && scelta && dataEff ? slot(scelta, dataEff, durata, mie, ora) : []), [ora, scelta, dataEff, durata, mie]);

  const vai = (n: number) => {
    toccato.current = true;
    setPasso(n);
  };

  const scegliServizio = (id: string) => {
    setServizioId(id);
    setInizio(null);
    // Chi arriva da "Prenota con Matteo" ha già scelto il barbiere.
    vai(scelta ? 3 : 2);
  };
  const scegliBarbiere = (s: Scelta) => {
    setScelta(s);
    setInizio(null);
    setData(null);
    vai(3);
  };
  const scegliOra = (m: number, barbieri: IdBarbiere[]) => {
    setData(dataEff);
    setInizio(m);
    setChi(barbieri[0]);
    vai(4);
  };

  const conferma = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Errori = {};
    if (nome.trim().length < 2) err.nome = "Scrivi il tuo nome: lo usiamo per salutarti e per il promemoria.";
    const cifre = telefono.replace(/\D/g, "");
    if (!cifre) err.telefono = "Scrivi un numero: ti mandiamo lì la conferma.";
    else if (cifre.length < 9) err.telefono = "Il numero sembra incompleto: servono almeno 9 cifre.";
    setErrori(err);
    if (err.nome || err.telefono) {
      document.getElementById(err.nome ? "campo-nome" : "campo-telefono")?.focus();
      return;
    }
    if (!servizio || !dataEff || inizio === null || !chi) return;
    const p: Prenotazione = {
      codice: codice(`${dataEff}|${inizio}|${chi}|${nome}|${cifre}|${mie.length}`),
      barbiere: chi,
      data: dataEff,
      inizio,
      durata: servizio.durata,
      servizio: servizio.id,
      prezzo: servizio.prezzo,
      nome: nome.trim(),
    };
    aggiungi(p);
    setFatta(p);
    toccato.current = true;
  };

  const ricomincia = () => {
    setFatta(null);
    setServizioId(null);
    setScelta(null);
    setData(null);
    setInizio(null);
    setChi(null);
    setNote("");
    vai(1);
  };

  const scaricaIcs = () => {
    if (!fatta) return;
    const s = trovaServizio(fatta.servizio);
    const b = trovaBarbiere(fatta.barbiere);
    const blob = new Blob([fileCalendario(fatta, s?.nome ?? "Appuntamento", b?.nome ?? "")], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `netto-${fatta.codice.toLowerCase()}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const nomeScelta = scelta === "primo" ? "Il primo libero" : scelta ? trovaBarbiere(scelta)?.nome : null;

  // Il riepilogo cresce con le scelte fatte.
  const voci = [
    servizio && ["Servizio", servizio.nome],
    servizio && nomeScelta && ["Con", chi && inizio !== null ? trovaBarbiere(chi)?.nome : nomeScelta],
    dataEff && inizio !== null && ["Quando", `${dataLunga(dataEff)}, ${hhmm(inizio)}`],
    servizio && ["Totale", `${servizio.prezzo} €, ${servizio.durata} minuti`],
  ].filter((v): v is [string, string] => !!v);

  const riga = servizio && (
    <p className="scelto">
      {[servizio.nome, `${servizio.prezzo} €`, passo > 2 && nomeScelta, passo > 3 && dataEff && inizio !== null && `${quando(dataEff, ora!.data)} alle ${hhmm(inizio)}`]
        .filter(Boolean)
        .join(" · ")}
    </p>
  );

  return (
    <section id="prenota" className="sezione prenota" aria-labelledby="prenota-titolo">
      <Oggetto nome="pettine" gira={7} sizes="(max-width: 899px) 88vw, 46vw" />
      <div className="dentro">
        <header className="prenota-testa">
          <h2 id="prenota-titolo" className="titolo">
            Prenota
          </h2>
          <p className="sotto">Vedi solo gli orari liberi, calcolati sulla durata del servizio. Non si paga niente adesso.</p>
        </header>

        <div className="modulo">
          <aside className="modulo-lato">
            <ol className="modulo-passi">
              {PASSI.map((p, i) => {
                const n = i + 1;
                const stato = fatta || n < passo ? "fatto" : n === passo ? "ora" : "dopo";
                return (
                  <li key={p} className={`modulo-passo ${stato}`} aria-current={!fatta && n === passo ? "step" : undefined}>
                    {stato === "fatto" && !fatta ? (
                      <button type="button" onClick={() => vai(n)}>
                        <span className="modulo-passo-num">{n}</span>
                        <span>{p}</span>
                        <span className="modulo-cambia">cambia</span>
                      </button>
                    ) : (
                      <span className="modulo-passo-voce">
                        <span className="modulo-passo-num">{n}</span>
                        <span>{p}</span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
            <dl className="riepilogo">
              {voci.map(([nome, valore]) => (
                <div key={nome}>
                  <dt>{nome}</dt>
                  <dd>{valore}</dd>
                </div>
              ))}
            </dl>
          </aside>

          <div className="modulo-corpo" aria-live="polite">
            {fatta ? (
              <div className="pannello" key="fatta">
                <h3 ref={titolo} tabIndex={-1} className="pannello-titolo">
                  Prenotato, {fatta.nome}
                </h3>
                <p className="fatto-quando">
                  {dataLunga(fatta.data)}, alle {hhmm(fatta.inizio)}, con {trovaBarbiere(fatta.barbiere)?.nome}. {trovaServizio(fatta.servizio)?.nome},{" "}
                  {fatta.durata} minuti, {fatta.prezzo} €.
                </p>
                <p className="fatto-codice">
                  <span className="piccolo">Codice</span>
                  <b>{fatta.codice}</b>
                </p>
                <div className="fatto-azioni">
                  <button type="button" className="bottone" onClick={scaricaIcs}>
                    Aggiungi al calendario
                  </button>
                  <button type="button" className="link-azione" onClick={ricomincia}>
                    Prenota un altro appuntamento <span aria-hidden="true">→</span>
                  </button>
                </div>
                <p className="nota-demo">Demo: nessuna prenotazione è stata inviata. L&apos;orario ora risulta occupato in questa pagina.</p>
              </div>
            ) : passo === 1 ? (
              <div className="pannello" key="p1">
                <h3 ref={titolo} tabIndex={-1} className="pannello-titolo">
                  Cosa facciamo?
                </h3>
                <ul className="servizi" role="list">
                  {SERVIZI.map((s) => (
                    <li key={s.id}>
                      <button type="button" className={servizioId === s.id ? "servizio servizio-su" : "servizio"} aria-pressed={servizioId === s.id} onClick={() => scegliServizio(s.id)}>
                        {s.nome} <b>{s.prezzo} €</b>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : passo === 2 ? (
              <div className="pannello" key="p2">
                <h3 ref={titolo} tabIndex={-1} className="pannello-titolo">
                  Con chi?
                </h3>
                {riga}
                <ul className="scelte" role="list">
                  {(["primo", ...BARBIERI.map((b) => b.id)] as Scelta[]).map((s) => {
                    const p = ora ? prossimoPosto(s, durata, mie, ora) : null;
                    const b = s === "primo" ? null : trovaBarbiere(s);
                    return (
                      <li key={s}>
                        <button type="button" className={scelta === s ? "scelta scelta-su" : "scelta"} aria-pressed={scelta === s} onClick={() => scegliBarbiere(s)}>
                          <span className="scelta-nome">{b ? b.nome : "Il primo libero"}</span>
                          <span className="scelta-meta">{b ? `${b.mano.toLowerCase()} · dal ${b.dal}` : "Luca o Matteo"}</span>
                          <span className="scelta-prezzo scelta-ora">{p ? `${p.quando} ${hhmm(p.inizio)}` : "da scegliere"}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : passo === 3 ? (
              <div className="pannello" key="p3">
                <h3 ref={titolo} tabIndex={-1} className="pannello-titolo">
                  Quando?
                </h3>
                {riga}
                <div className="giorni" role="group" aria-label="Giorno">
                  {giorni.map((g) => {
                    const n = postiPerGiorno.get(g.data) ?? 0;
                    const [, m, d] = g.data.split("-").map(Number);
                    const su = g.data === dataEff;
                    return (
                      <button
                        key={g.data}
                        type="button"
                        className={su ? "giorno giorno-su" : "giorno"}
                        disabled={n === 0}
                        aria-pressed={su}
                        aria-label={`${dataLunga(g.data)}: ${g.chiuso ? "chiuso" : n === 0 ? "pieno" : `${n} orari liberi`}`}
                        onClick={() => {
                          setData(g.data);
                          setInizio(null);
                        }}
                      >
                        <span className="giorno-nome">{ora && g.data === ora.data ? "oggi" : GIORNI_BREVI[g.giorno]}</span>
                        <span className="giorno-num">{d}</span>
                        <span className="giorno-mese">{MESI[m - 1].slice(0, 3)}</span>
                        <span className="giorno-posti">{g.chiuso ? "chiuso" : n === 0 ? "pieno" : `${n} liberi`}</span>
                      </button>
                    );
                  })}
                </div>
                {dataEff && (
                  <div className="fasce">
                    {[
                      { nome: "Mattina", da: 0, a: 13 * 60 },
                      { nome: "Pomeriggio", da: 13 * 60, a: 24 * 60 },
                    ].map((f) => {
                      const qui = orari.filter((o) => o.inizio >= f.da && o.inizio < f.a);
                      if (!qui.length) return null;
                      return (
                        <div key={f.nome} className="fascia">
                          <p className="piccolo">
                            {f.nome} · {quando(dataEff, ora!.data)}
                          </p>
                          <div className="orari">
                            {qui.map((o) => (
                              <button
                                key={o.inizio}
                                type="button"
                                className={inizio === o.inizio && data === dataEff ? "orario orario-su" : "orario"}
                                onClick={() => scegliOra(o.inizio, o.barbieri)}
                                aria-label={`${hhmm(o.inizio)}${scelta === "primo" ? ` con ${o.barbieri.map((b) => trovaBarbiere(b)?.nome).join(" o ")}` : ""}`}
                              >
                                {hhmm(o.inizio)}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <form className="pannello" key="p4" onSubmit={conferma} noValidate>
                <h3 ref={titolo} tabIndex={-1} className="pannello-titolo">
                  Come ti chiami?
                </h3>
                {riga}
                <div className="campi">
                  <Campo id="campo-nome" etichetta="Nome" valore={nome} cambia={setNome} errore={errori.nome} completamento="given-name" />
                  <Campo id="campo-telefono" etichetta="Telefono" valore={telefono} cambia={setTelefono} errore={errori.telefono} completamento="tel" tipo="tel" />
                  <Campo id="campo-note" etichetta="Note per il barbiere (facoltative)" valore={note} cambia={setNote} area />
                </div>
                <div className="pannello-piede">
                  <button type="submit" className="bottone">
                    Conferma la prenotazione
                  </button>
                  <p className="piccolo">Paghi in bottega, dopo il servizio.</p>
                </div>
              </form>
            )}
            {!fatta && passo > 1 && (
              <button type="button" className="indietro" onClick={() => vai(passo - 1)}>
                <span aria-hidden="true">←</span> Indietro
              </button>
            )}
          </div>
        </div>
        <p className="prenota-tel">
          Preferisci chiamare? <a href={`tel:${LOCALE.telefonoLink}`}>{LOCALE.telefono}</a>
        </p>
      </div>
    </section>
  );
}

function Campo(p: {
  id: string;
  etichetta: string;
  valore: string;
  cambia: (v: string) => void;
  errore?: string;
  completamento?: string;
  tipo?: string;
  area?: boolean;
}) {
  const err = p.errore ? `${p.id}-errore` : undefined;
  return (
    <div className={p.errore ? "campo campo-errore" : "campo"}>
      <label htmlFor={p.id}>{p.etichetta}</label>
      {p.area ? (
        <textarea id={p.id} value={p.valore} rows={2} maxLength={200} onChange={(e) => p.cambia(e.target.value)} />
      ) : (
        <input
          id={p.id}
          type={p.tipo ?? "text"}
          value={p.valore}
          autoComplete={p.completamento}
          inputMode={p.tipo === "tel" ? "tel" : undefined}
          aria-invalid={!!p.errore}
          aria-describedby={err}
          onChange={(e) => p.cambia(e.target.value)}
        />
      )}
      {p.errore && (
        <p id={err} className="campo-messaggio">
          {p.errore}
        </p>
      )}
    </div>
  );
}
