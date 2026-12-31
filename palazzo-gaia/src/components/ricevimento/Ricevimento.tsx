"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { CAMERE, cameraDaId, type Camera } from "@data/camere";
import { PALAZZO } from "@data/palazzo";
import { EXTRA, TARIFFE, TASSA, type IdExtra, type IdTariffa } from "@data/tariffe";
import { aggiungi, dataBreve, dataLunga, differenza, oggi as oggiRoma, type ISO } from "@/lib/date";
import { euro, minimoNotti, preventivo, servonoCulle, persone, type Ospiti } from "@/lib/prezzi";
import { cameraLibera, type Occupazione } from "@/lib/disponibilita";
import { nuovoCodice, usePalazzo, type Prenotazione } from "@/lib/store";
import { scaricaIcs } from "@/lib/ics";
import { Chiave } from "../Chiave";
import { Foto } from "../Foto";
import { Calendario } from "./Calendario";

const PASSI = ["Date e ospiti", "Camera e tariffa", "Extra", "I tuoi dati", "Conferma"] as const;
const NOTTI_MAX = 14;

type Ospite = Prenotazione["ospite"];
const OSPITE_VUOTO: Ospite = { nome: "", cognome: "", email: "", telefono: "", orario: "15:00 – 18:00", note: "" };
const ORARI = ["15:00 – 18:00", "18:00 – 21:00", "21:00 – 23:00", "Dopo le 23:00"];

const plurale = (n: number, uno: string, tanti: string) => `${n} ${n === 1 ? uno : tanti}`;

const descriviOspiti = (o: Ospiti) => {
  const parti = [plurale(o.adulti, "adulto", "adulti")];
  if (o.bambini.length) parti.push(plurale(o.bambini.length, "bambino", "bambini"));
  return parti.join(", ");
};

/** Perché una camera non va bene per queste date e questi ospiti. */
const motivo = (c: Camera, o: Ospiti, arrivo: ISO, partenza: ISO, occ: Occupazione[]) => {
  if (persone(o) > c.capienza) return `Ospita al massimo ${plurale(c.capienza, "persona", "persone")}`;
  if (servonoCulle(o) && !c.culla) return "Non c'è spazio per la culla";
  if (servonoCulle(o) > 1) return "Ci sta una culla sola";
  if (!cameraLibera(c, arrivo, partenza, occ)) return "Già occupata in almeno una di queste notti";
  return null;
};

export function Ricevimento() {
  const prenotazioni = usePalazzo((s) => s.prenotazioni);
  const aggiungiPrenotazione = usePalazzo((s) => s.aggiungi);
  const annulla = usePalazzo((s) => s.annulla);

  const [pronto, setPronto] = useState(false);
  const [oggi, setOggi] = useState<ISO>("2026-12-16");
  const [mese, setMese] = useState<ISO>("2026-12-01");
  const [passo, setPasso] = useState(0);
  const [arrivo, setArrivo] = useState<ISO | null>(null);
  const [partenza, setPartenza] = useState<ISO | null>(null);
  const [ospiti, setOspiti] = useState<Ospiti>({ adulti: 2, bambini: [] });
  const [cameraId, setCameraId] = useState<string | null>(null);
  const [preferita, setPreferita] = useState<string | null>(null);
  const [tariffa, setTariffa] = useState<IdTariffa>("flessibile");
  const [extra, setExtra] = useState<Partial<Record<IdExtra, boolean>>>({});
  const [ospite, setOspite] = useState<Ospite>(OSPITE_VUOTO);
  const [privacy, setPrivacy] = useState(false);
  const [errori, setErrori] = useState<Record<string, string>>({});
  /** L'avviso di un campo sparisce appena lo si corregge. */
  const togliErrore = (campo: string) => setErrori((e) => (e[campo] ? { ...e, [campo]: "" } : e));
  const [conferma, setConferma] = useState<Prenotazione | null>(null);
  const [invio, setInvio] = useState(false);

  const scena = useRef<HTMLDivElement>(null);
  const titolo = useRef<HTMLHeadingElement>(null);
  const primoGiro = useRef(true);

  // la data di oggi è quella di Alessandria, e la si legge nel browser
  useEffect(() => {
    const t = oggiRoma();
     
    setOggi(t);
    setMese(t.slice(0, 8) + "01");
    const q = new URLSearchParams(location.search).get("camera");
    if (q && cameraDaId(q)) {
      setPreferita(q);
      const c = cameraDaId(q)!;
      if (c.capienza < 2) setOspiti({ adulti: c.capienza, bambini: [] });
    }
    setPronto(true);
  }, []);

  const limite = aggiungi(oggi, 365);
  const occupate: Occupazione[] = useMemo(
    () => prenotazioni.map((p) => ({ cameraId: p.cameraId, arrivo: p.arrivo, partenza: p.partenza })),
    [prenotazioni],
  );

  const n = arrivo && partenza ? differenza(arrivo, partenza) : 0;
  const minimo = arrivo && partenza ? minimoNotti(arrivo, partenza) : 1;
  const dateOk = n >= minimo && n <= NOTTI_MAX;

  const camera = cameraId ? cameraDaId(cameraId)! : null;
  const conto = camera && arrivo && partenza ? preventivo(camera, arrivo, partenza, ospiti, tariffa, extra) : null;

  const candidate = useMemo(() => {
    if (!arrivo || !partenza || !dateOk) return { libere: [] as Camera[], escluse: [] as { c: Camera; perche: string }[] };
    const libere: Camera[] = [];
    const escluse: { c: Camera; perche: string }[] = [];
    for (const c of CAMERE) {
      const m = motivo(c, ospiti, arrivo, partenza, occupate);
      if (m) escluse.push({ c, perche: m });
      else libere.push(c);
    }
    // la camera scelta dalla visita va in cima
    libere.sort((a, b) => (a.id === preferita ? -1 : b.id === preferita ? 1 : 0));
    return { libere, escluse };
  }, [arrivo, partenza, dateOk, ospiti, occupate, preferita]);

  // se la camera scelta non va più bene (date o ospiti cambiati) si toglie
  useEffect(() => {
    if (cameraId && !candidate.libere.some((c) => c.id === cameraId)) {
       
      setCameraId(null);
    }
  }, [candidate, cameraId]);

  // cambio di passo: il contenuto entra da sotto una maschera, il fuoco va al titolo
  useLayoutEffect(() => {
    if (!pronto) return;
    if (primoGiro.current) {
      primoGiro.current = false;
      return;
    }
    titolo.current?.focus({ preventScroll: true });
    const top = (scena.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 90;
    if (window.scrollY > top) window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
    if (!document.documentElement.classList.contains("anima") || !scena.current) return;
    gsap.fromTo(
      scena.current,
      { clipPath: "inset(0 0 100% 0)", y: 24 },
      { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.75, ease: "expo.out", clearProps: "clipPath,transform" },
    );
  }, [passo, conferma, pronto]);

  const scegliData = (d: ISO) => {
    if (!arrivo || partenza || d <= arrivo) {
      // nuovo arrivo: la notte deve essere libera almeno in una camera
      setArrivo(d);
      setPartenza(null);
      return;
    }
    if (differenza(arrivo, d) > NOTTI_MAX) {
      setArrivo(d);
      setPartenza(null);
      return;
    }
    setPartenza(d);
  };

  const cambiaAdulti = (delta: number) =>
    setOspiti((o) => ({ ...o, adulti: Math.min(4, Math.max(1, o.adulti + delta)) }));
  const cambiaBambini = (delta: number) =>
    setOspiti((o) => ({
      ...o,
      bambini: delta > 0 ? [...o.bambini, 6].slice(0, 3) : o.bambini.slice(0, -1),
    }));
  const etaBambino = (i: number, eta: number) =>
    setOspiti((o) => ({ ...o, bambini: o.bambini.map((e, j) => (j === i ? eta : e)) }));

  const valida = () => {
    const e: Record<string, string> = {};
    if (!ospite.nome.trim()) e.nome = "Scrivi il nome di chi arriva.";
    if (!ospite.cognome.trim()) e.cognome = "Serve il cognome per il registro.";
    if (!/^\S+@\S+\.\S+$/.test(ospite.email)) e.email = "Controlla l'email: ti mandiamo lì la conferma.";
    if (ospite.telefono.replace(/\D/g, "").length < 8) e.telefono = "Un numero per chiamarti se fai tardi.";
    if (!privacy) e.privacy = "Serve il consenso per tenere i dati della prenotazione.";
    setErrori(e);
    if (Object.keys(e).length) {
      const primo = document.getElementById(`campo-${Object.keys(e)[0]}`);
      primo?.focus();
      return false;
    }
    return true;
  };

  const puoAvanzare = [dateOk, !!camera, true, true, true][passo];

  const avanti = () => {
    if (passo === 3 && !valida()) return;
    if (!puoAvanzare) return;
    setPasso((p) => Math.min(p + 1, PASSI.length - 1));
  };
  const indietro = () => {
    setPasso((p) => Math.max(0, p - 1));
  };

  const prenota = () => {
    if (!camera || !arrivo || !partenza || !conto || invio) return;
    // ultimo controllo: qualcun altro (un'altra scheda) potrebbe averla presa
    if (!cameraLibera(camera, arrivo, partenza, occupate)) {
      setPasso(1);
      setCameraId(null);
      return;
    }
    setInvio(true);
    window.setTimeout(() => {
      const p: Prenotazione = {
        codice: nuovoCodice(arrivo),
        cameraId: camera.id,
        arrivo,
        partenza,
        adulti: ospiti.adulti,
        bambini: ospiti.bambini,
        tariffa,
        extra,
        ospite,
        totale: conto.totale,
        tassa: conto.tassa.importo,
        creata: new Date().toISOString(),
      };
      aggiungiPrenotazione(p);
      setConferma(p);
      setInvio(false);
    }, 900);
  };

  const ricomincia = () => {
    setConferma(null);
    setPasso(0);
    setArrivo(null);
    setPartenza(null);
    setCameraId(null);
    setPreferita(null);
    setExtra({});
    setTariffa("flessibile");
  };

  if (!pronto) {
    return (
      <div className="ricevimento" aria-busy="true">
        <p className="passo-sotto">Il portiere sta aprendo il registro…</p>
      </div>
    );
  }

  /* ───────── conferma ───────── */
  if (conferma) {
    const c = cameraDaId(conferma.cameraId)!;
    return (
      <div className="ricevimento ricevimento--conferma">
        <div ref={scena}>
          <div className="conferma">
            <div>
              <p className="occhiello">Prenotazione registrata</p>
              <h2 className="passo-titolo display" ref={titolo} tabIndex={-1}>
                La camera {c.id} è tua, {conferma.ospite.nome}.
              </h2>
              <p className="conferma-codice cifre" aria-label={`Codice ${conferma.codice.split("").join(" ")}`}>
                {conferma.codice}
              </p>
              <p>
                <span className="corsivo">{c.nome}</span>, {c.piano === "M" ? "in mansarda" : `${c.piano}° piano`}. Dal{" "}
                {dataLunga(conferma.arrivo)} al {dataLunga(conferma.partenza)}, {descriviOspiti(conferma)}.
              </p>
              <p className="passo-sotto">
                Check-in {PALAZZO.checkIn}, check-out {PALAZZO.checkOut}. La tassa di soggiorno ({euro(conferma.tassa, true)}) si
                paga in hotel.
              </p>
              <div className="piano-azioni">
                <button type="button" className="tasto" onClick={() => scaricaIcs(conferma, c)}>
                  Aggiungi al calendario <span className="freccia" aria-hidden>↓</span>
                </button>
                <button type="button" className="tasto tasto--chiaro" onClick={ricomincia}>
                  Prenota un&apos;altra camera
                </button>
              </div>
              <p className="demo-nota">
                Demo: nessun dato inviato, nessun pagamento. La prenotazione resta solo in questo browser, ma la camera ora
                risulta occupata in quelle notti: prova a cercarla di nuovo.
              </p>
            </div>
            <div className="chiave-appesa" aria-hidden>
              <Chiave numero={c.id} />
            </div>
          </div>
          <MiePrenotazioni prenotazioni={prenotazioni} annulla={annulla} />
        </div>
      </div>
    );
  }

  const Riepilogo = (
    <aside className="riepilogo" aria-label="Il tuo soggiorno">
      <h2 className="display">Il tuo soggiorno</h2>
      <dl>
        <div>
          <dt>Arrivo</dt>
          <dd>{arrivo ? dataBreve(arrivo) : "—"}</dd>
        </div>
        <div>
          <dt>Partenza</dt>
          <dd>{partenza ? dataBreve(partenza) : "—"}</dd>
        </div>
        <div>
          <dt>Ospiti</dt>
          <dd>{descriviOspiti(ospiti)}</dd>
        </div>
        {camera && (
          <div>
            <dt>Camera</dt>
            <dd>
              {camera.id} · <span className="corsivo">{camera.nome}</span>
            </dd>
          </div>
        )}
        {conto && (
          <>
            <div>
              <dt>{plurale(n, "notte", "notti")}, colazione inclusa</dt>
              <dd className="cifre">{euro(conto.soggiorno)}</dd>
            </div>
            {conto.sconto > 0 && (
              <div>
                <dt>Non rimborsabile, −12%</dt>
                <dd className="cifre">−{euro(conto.sconto)}</dd>
              </div>
            )}
            {conto.extra.map((e) => (
              <div key={e.id}>
                <dt>{e.nome}</dt>
                <dd className="cifre">{euro(e.importo)}</dd>
              </div>
            ))}
          </>
        )}
      </dl>
      <div className="riepilogo-totale">
        <span>Totale</span>
        <strong className="cifre">{conto ? euro(conto.totale) : "—"}</strong>
      </div>
      {conto && (
        <p className="riepilogo-nota">
          Più tassa di soggiorno del Comune: {euro(conto.tassa.importo, true)} ({euro(TASSA.perNotte, true)} a persona a
          notte dai {TASSA.etaMinima} anni, max {TASSA.notteMassime} notti), da pagare in hotel.
        </p>
      )}
      {conto && (
        <p className="riepilogo-nota">
          {tariffa === "flessibile"
            ? `Cancelli gratis fino al ${dataBreve(aggiungi(arrivo!, -2))}. Paghi in hotel.`
            : "Si paga subito. Non rimborsabile."}
        </p>
      )}
      <p className="demo-nota">Demo: nessun dato inviato, nessun pagamento.</p>
    </aside>
  );

  return (
    <div className="ricevimento">
      <div>
        <ol className="passi" id="prenota" aria-label="Passaggi della prenotazione">
          {PASSI.map((p, i) => (
            <li key={p} aria-current={i === passo ? "step" : undefined}>
              <span>{i + 1}</span>
              {p}
            </li>
          ))}
        </ol>

        <div ref={scena}>
          {passo === 0 && (
            <section aria-labelledby="t-passo">
              <h2 id="t-passo" className="passo-titolo display" ref={titolo} tabIndex={-1}>
                Quando arrivi?
              </h2>
              <p className="passo-sotto">
                Tocca il giorno di arrivo, poi quello di partenza. Sotto ogni giorno c&apos;è il prezzo più basso di quella notte per
                due persone, colazione compresa.
              </p>
              <Calendario
                mese={mese}
                setMese={setMese}
                arrivo={arrivo}
                partenza={partenza}
                scegli={scegliData}
                ospiti={ospiti}
                occupate={occupate}
                oggi={oggi}
                limite={limite}
              />
              <p className="avviso" role="status" aria-live="polite">
                {!arrivo && "Scegli il giorno di arrivo."}
                {arrivo && !partenza && `Arrivo ${dataLunga(arrivo)}. Ora scegli la partenza (al massimo ${NOTTI_MAX} notti).`}
                {arrivo && partenza && n < minimo &&
                  `In un weekend di fiera si prenotano almeno ${minimo} notti: aggiungi una notte o cambia data.`}
                {arrivo && partenza && dateOk &&
                  `${plurale(n, "notte", "notti")}, dal ${dataBreve(arrivo)} al ${dataBreve(partenza)}. ${
                    candidate.libere.length
                      ? `${plurale(candidate.libere.length, "camera libera", "camere libere")} per ${descriviOspiti(ospiti)}.`
                      : "Nessuna camera libera per questi ospiti: prova altre date."
                  }`}
              </p>

              <div className="ospiti" role="group" aria-label="Ospiti">
                <div className="contatore">
                  <div>
                    Adulti
                    <small>dai 12 anni</small>
                  </div>
                  <div className="contatore-tasti">
                    <button type="button" aria-label="Un adulto in meno" disabled={ospiti.adulti <= 1} onClick={() => cambiaAdulti(-1)}>
                      −
                    </button>
                    <output aria-live="polite">{ospiti.adulti}</output>
                    <button type="button" aria-label="Un adulto in più" disabled={ospiti.adulti >= 4} onClick={() => cambiaAdulti(1)}>
                      +
                    </button>
                  </div>
                </div>
                <div className="contatore">
                  <div>
                    Bambini
                    <small>fino a 11 anni</small>
                  </div>
                  <div className="contatore-tasti">
                    <button
                      type="button"
                      aria-label="Un bambino in meno"
                      disabled={ospiti.bambini.length === 0}
                      onClick={() => cambiaBambini(-1)}
                    >
                      −
                    </button>
                    <output aria-live="polite">{ospiti.bambini.length}</output>
                    <button
                      type="button"
                      aria-label="Un bambino in più"
                      disabled={ospiti.bambini.length >= 3}
                      onClick={() => cambiaBambini(1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              {ospiti.bambini.length > 0 && (
                <div className="eta">
                  {ospiti.bambini.map((e, i) => (
                    <label key={i}>
                      Età del bambino {i + 1}
                      <select value={e} onChange={(ev) => etaBambino(i, Number(ev.target.value))}>
                        {Array.from({ length: 12 }, (_, k) => (
                          <option key={k} value={k}>
                            {k === 0 ? "meno di 1 anno" : plurale(k, "anno", "anni")}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                  <p className="riepilogo-nota largo">
                    Fino a 2 anni culla gratis. Da 3 a 11 anni letto aggiunto a 25 € a notte, gratis se dorme in un posto già
                    pagato.
                  </p>
                </div>
              )}
              {preferita && (
                <p className="riepilogo-nota">
                  Hai scelto la camera {preferita} · <span className="corsivo">{cameraDaId(preferita)!.nome}</span>: te la mettiamo
                  per prima, se è libera.
                </p>
              )}
            </section>
          )}

          {passo === 1 && arrivo && partenza && (
            <section aria-labelledby="t-passo">
              <h2 id="t-passo" className="passo-titolo display" ref={titolo} tabIndex={-1}>
                {plurale(candidate.libere.length, "camera libera", "camere libere")}
              </h2>
              <p className="passo-sotto">
                Dal {dataLunga(arrivo)} al {dataLunga(partenza)}, {descriviOspiti(ospiti)}. Il prezzo è per tutto il soggiorno.
                Scegli la camera e la tariffa.
              </p>
              {preferita && !candidate.libere.some((c) => c.id === preferita) && (
                <p className="avviso">
                  La camera {preferita} non è disponibile in queste date. Qui sotto quelle libere, oppure torna indietro e cambia
                  date.
                </p>
              )}
              <div className="libere">
                {candidate.libere.map((c) => (
                  <CameraLibera
                    key={c.id}
                    camera={c}
                    arrivo={arrivo}
                    partenza={partenza}
                    ospiti={ospiti}
                    scelta={cameraId === c.id ? tariffa : null}
                    scegli={(t) => {
                      setCameraId(c.id);
                      setTariffa(t);
                    }}
                  />
                ))}
              </div>
              {candidate.escluse.length > 0 && (
                <details className="occupate">
                  <summary>Perché non vedo le altre {plurale(candidate.escluse.length, "camera", "camere")}</summary>
                  <ul>
                    {candidate.escluse.map(({ c, perche }) => (
                      <li key={c.id}>
                        {c.id} · <span className="corsivo">{c.nome}</span>: {perche.toLowerCase()}.
                      </li>
                    ))}
                  </ul>
                </details>
              )}
              <div className="spiega-tariffe">
                {TARIFFE.map((t) => (
                  <div key={t.id}>
                    <p className="occhiello">{t.nome}</p>
                    <ul>
                      {t.dettagli.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {passo === 2 && camera && arrivo && partenza && (
            <section aria-labelledby="t-passo">
              <h2 id="t-passo" className="passo-titolo display" ref={titolo} tabIndex={-1}>
                Qualcosa in più?
              </h2>
              <p className="passo-sotto">Niente è obbligatorio. Si può aggiungere anche dopo, chiamando il ricevimento.</p>
              <div className="extra">
                {EXTRA.map((e) => {
                  const importo =
                    e.per === "persona-notte"
                      ? e.prezzo * (ospiti.adulti + ospiti.bambini.length) * n
                      : e.per === "notte"
                        ? e.prezzo * n
                        : e.prezzo;
                  const unita = e.per === "persona-notte" ? "a persona a notte" : e.per === "notte" ? "a notte" : "una volta";
                  return (
                    <label key={e.id}>
                      <input
                        type="checkbox"
                        checked={!!extra[e.id]}
                        onChange={(ev) => {
                          setExtra((x) => ({ ...x, [e.id]: ev.target.checked }));
                        }}
                      />
                      <span>
                        <b>{e.nome}</b>
                        <small>
                          {e.dettaglio} {euro(e.prezzo)} {unita}.
                        </small>
                      </span>
                      <span className="cifre">+{euro(importo)}</span>
                    </label>
                  );
                })}
              </div>
            </section>
          )}

          {passo === 3 && (
            <section aria-labelledby="t-passo">
              <h2 id="t-passo" className="passo-titolo display" ref={titolo} tabIndex={-1}>
                A che nome?
              </h2>
              <p className="passo-sotto">Ci servono per il registro dell&apos;albergo e per scriverti la conferma. Niente altro.</p>
              <form
                className="modulo"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  avanti();
                }}
              >
                <Campo id="nome" etichetta="Nome" errore={errori.nome}>
                  <input
                    id="campo-nome"
                    autoComplete="given-name"
                    value={ospite.nome}
                    aria-invalid={!!errori.nome}
                    aria-describedby={errori.nome ? "errore-nome" : undefined}
                    onChange={(e) => {
                      setOspite({ ...ospite, nome: e.target.value });
                      togliErrore("nome");
                    }}
                  />
                </Campo>
                <Campo id="cognome" etichetta="Cognome" errore={errori.cognome}>
                  <input
                    id="campo-cognome"
                    autoComplete="family-name"
                    value={ospite.cognome}
                    aria-invalid={!!errori.cognome}
                    aria-describedby={errori.cognome ? "errore-cognome" : undefined}
                    onChange={(e) => {
                      setOspite({ ...ospite, cognome: e.target.value });
                      togliErrore("cognome");
                    }}
                  />
                </Campo>
                <Campo id="email" etichetta="Email" errore={errori.email}>
                  <input
                    id="campo-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={ospite.email}
                    aria-invalid={!!errori.email}
                    aria-describedby={errori.email ? "errore-email" : undefined}
                    onChange={(e) => {
                      setOspite({ ...ospite, email: e.target.value });
                      togliErrore("email");
                    }}
                  />
                </Campo>
                <Campo id="telefono" etichetta="Telefono" errore={errori.telefono}>
                  <input
                    id="campo-telefono"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={ospite.telefono}
                    aria-invalid={!!errori.telefono}
                    aria-describedby={errori.telefono ? "errore-telefono" : undefined}
                    onChange={(e) => {
                      setOspite({ ...ospite, telefono: e.target.value });
                      togliErrore("telefono");
                    }}
                  />
                </Campo>
                <Campo id="orario" etichetta="Arrivo previsto">
                  <select
                    id="campo-orario"
                    value={ospite.orario}
                    onChange={(e) => {
                      setOspite({ ...ospite, orario: e.target.value });
                      if (e.target.value.startsWith("Dopo")) setExtra((x) => ({ ...x, arrivoTardivo: true }));
                    }}
                  >
                    {ORARI.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </Campo>
                <Campo id="note" etichetta="Note per il ricevimento (facoltative)" largo>
                  <textarea
                    id="campo-note"
                    value={ospite.note}
                    placeholder="Allergie per la colazione, un anniversario, un treno che arriva tardi…"
                    onChange={(e) => setOspite({ ...ospite, note: e.target.value })}
                  />
                </Campo>
                <div className="largo">
                  <label className="spunta">
                    <input
                      id="campo-privacy"
                      type="checkbox"
                      checked={privacy}
                      aria-invalid={!!errori.privacy}
                      aria-describedby={errori.privacy ? "errore-privacy" : undefined}
                      onChange={(e) => {
                        setPrivacy(e.target.checked);
                        togliErrore("privacy");
                      }}
                    />
                    <span>Acconsento a conservare questi dati per gestire il soggiorno.</span>
                  </label>
                  {errori.privacy && (
                    <p className="campo-errore" id="errore-privacy">
                      {errori.privacy}
                    </p>
                  )}
                </div>
                {ospite.orario.startsWith("Dopo") && (
                  <p className="riepilogo-nota largo">
                    Arrivi dopo le 23: abbiamo aggiunto l&apos;arrivo tardivo negli extra, così il portiere ti aspetta.
                  </p>
                )}
                <button type="submit" hidden />
              </form>
            </section>
          )}

          {passo === 4 && camera && arrivo && partenza && conto && (
            <section aria-labelledby="t-passo">
              <h2 id="t-passo" className="passo-titolo display" ref={titolo} tabIndex={-1}>
                {tariffa === "flessibile" ? "Paghi in hotel" : "Il pagamento"}
              </h2>
              <p className="passo-sotto">
                {tariffa === "flessibile"
                  ? `Con la tariffa Flessibile non ti chiediamo la carta: il conto si salda alla partenza. Puoi cancellare gratis fino al ${dataLunga(aggiungi(arrivo, -2))}.`
                  : "Con la tariffa Non rimborsabile si paga subito. In un sito vero qui si aprirebbe la pagina sicura della banca: in questa demo non si paga e non si inseriscono carte."}
              </p>
              <dl className="scheda">
                <div>
                  <dt>Camera</dt>
                  <dd>
                    {camera.id} · <span className="corsivo">{camera.nome}</span>, {camera.mq} m²
                  </dd>
                </div>
                <div>
                  <dt>Soggiorno</dt>
                  <dd>
                    Dal {dataLunga(arrivo)} al {dataLunga(partenza)}
                  </dd>
                </div>
                <div>
                  <dt>Ospiti</dt>
                  <dd>{descriviOspiti(ospiti)}</dd>
                </div>
                <div>
                  <dt>A nome di</dt>
                  <dd>
                    {ospite.nome} {ospite.cognome}, {ospite.email}
                  </dd>
                </div>
                <div>
                  <dt>Tariffa</dt>
                  <dd>{TARIFFE.find((t) => t.id === tariffa)!.riga}</dd>
                </div>
                <div>
                  <dt>Da pagare</dt>
                  <dd className="cifre">
                    {euro(conto.totale)} {tariffa === "flessibile" ? "in hotel" : "ora"} + {euro(conto.tassa.importo, true)} di tassa
                    di soggiorno in hotel
                  </dd>
                </div>
              </dl>
              <p className="demo-nota">Demo: nessun dato inviato, nessun pagamento.</p>
            </section>
          )}
        </div>

        <div className="navigazione-passi">
          {passo > 0 ? (
            <button type="button" className="tasto tasto--chiaro" onClick={indietro}>
              <span aria-hidden>←</span> Indietro
            </button>
          ) : (
            <span />
          )}
          {passo < 4 ? (
            <button type="button" className="tasto" aria-disabled={!puoAvanzare} onClick={avanti}>
              {passo === 0 ? "Vedi le camere libere" : passo === 1 ? "Continua" : passo === 2 ? "Ai tuoi dati" : "Rivedi e conferma"}{" "}
              <span className="freccia" aria-hidden>
                →
              </span>
            </button>
          ) : (
            <button type="button" className="tasto tasto--verde" onClick={prenota} disabled={invio} aria-busy={invio}>
              {invio ? "Registro la prenotazione…" : tariffa === "flessibile" ? "Prenota, pago in hotel" : `Prenota e paga ${euro(conto!.totale)}`}
            </button>
          )}
        </div>
        {passo === 1 && !camera && <p className="riepilogo-nota">Scegli una tariffa sotto una camera per continuare.</p>}

        {conto && (
          <div className="barra-totale" aria-hidden>
            <div>
              <strong className="cifre">{euro(conto.totale)}</strong>
              <small>
                {plurale(n, "notte", "notti")} · + {euro(conto.tassa.importo, true)} tassa in hotel
              </small>
            </div>
            <span className="occhiello">{camera ? `Camera ${camera.id}` : ""}</span>
          </div>
        )}

        {passo === 0 && prenotazioni.length > 0 && <MiePrenotazioni prenotazioni={prenotazioni} annulla={annulla} />}
      </div>
      {Riepilogo}
    </div>
  );
}

function Campo({
  id,
  etichetta,
  errore,
  largo,
  children,
}: {
  id: string;
  etichetta: string;
  errore?: string;
  largo?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`campo${largo ? " largo" : ""}`}>
      <label htmlFor={`campo-${id}`}>
        <span>{etichetta}</span>
      </label>
      {children}
      {errore && (
        <p className="campo-errore" id={`errore-${id}`}>
          {errore}
        </p>
      )}
    </div>
  );
}

function CameraLibera({
  camera: c,
  arrivo,
  partenza,
  ospiti,
  scelta,
  scegli,
}: {
  camera: Camera;
  arrivo: ISO;
  partenza: ISO;
  ospiti: Ospiti;
  scelta: IdTariffa | null;
  scegli: (t: IdTariffa) => void;
}) {
  const piano = c.piano === "M" ? "Mansarda" : `${c.piano}° piano`;
  return (
    <article className="libera" aria-labelledby={`camera-${c.id}`} data-scelta={!!scelta}>
      <Foto nome={c.inquadrature[1].foto} alt={`Camera ${c.id}, ${c.nome}: il letto`} sizes="(max-width: 899px) 92vw, 260px" />
      <div>
        <div className="libera-testa">
          <h3 className="libera-nome corsivo" id={`camera-${c.id}`}>
            {c.nome}
          </h3>
          <span className="libera-num">
            N° {c.id} · {piano}
          </span>
        </div>
        <p className="libera-dati">
          {c.mq} m² · {c.letto} · {c.vista}
        </p>
        <p className="libera-incluso">{c.segno} Colazione inclusa.</p>
        <div className="tariffe" role="group" aria-label={`Tariffe per la camera ${c.id}`}>
          {TARIFFE.map((t) => {
            const p = preventivo(c, arrivo, partenza, ospiti, t.id);
            return (
              <button key={t.id} type="button" className="tariffa" aria-pressed={scelta === t.id} onClick={() => scegli(t.id)}>
                <b>{t.nome}</b>
                <strong className="cifre">{euro(p.totale)}</strong>
                <small>{t.riga}</small>
              </button>
            );
          })}
        </div>
        <Link className="link libera-visita" href={`/camere/${c.slug}`} target="_blank">
          Guarda la camera<span className="solo-lettori"> {c.nome} (si apre in una nuova scheda)</span>
        </Link>
      </div>
    </article>
  );
}

function MiePrenotazioni({ prenotazioni, annulla }: { prenotazioni: Prenotazione[]; annulla: (c: string) => void }) {
  if (!prenotazioni.length) return null;
  return (
    <section className="mie" aria-labelledby="t-mie">
      <h2 id="t-mie" className="occhiello">
        Le tue prenotazioni in questo browser
      </h2>
      <ul>
        {[...prenotazioni]
          .sort((a, b) => a.arrivo.localeCompare(b.arrivo))
          .map((p) => {
            const c = cameraDaId(p.cameraId)!;
            return (
              <li key={p.codice}>
                <span>
                  <b className="cifre">{p.codice}</b> · {c.id} <span className="corsivo">{c.nome}</span>, {dataBreve(p.arrivo)} →{" "}
                  {dataBreve(p.partenza)}
                </span>
                <span className="mie-azioni">
                  <button type="button" className="link" onClick={() => scaricaIcs(p, c)}>
                    .ics
                  </button>
                  <button
                    type="button"
                    className="link"
                    onClick={() => {
                      if (confirm(`Annullare la prenotazione ${p.codice}? Le notti tornano libere.`)) annulla(p.codice);
                    }}
                  >
                    {p.tariffa === "flessibile" ? "Cancella gratis" : "Annulla (demo)"}
                  </button>
                </span>
              </li>
            );
          })}
      </ul>
    </section>
  );
}

