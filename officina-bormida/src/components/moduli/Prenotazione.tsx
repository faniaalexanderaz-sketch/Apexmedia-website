"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { TARGHE, targaLeggibile } from "@/data/auto";
import { SERVIZI, euro } from "@/data/listino";
import { OFFICINA, SOSTITUTIVA } from "@/data/officina";
import { righe, totali, type Preventivo } from "@/lib/preventivo";
import { CHIAVE_PREVENTIVO, leggi, salvaPratica } from "@/lib/archivio";
import {
  FASCE,
  dataBreve,
  dataLunga,
  fileCalendario,
  giorniLavorativi,
  numeroPratica,
  scaricaTesto,
  statoFascia,
  telefonoValido,
  type GiornoLavoro,
} from "@/lib/prenotazione";
import CampoTarga, { erroreTarga } from "./CampoTarga";
import { Freccia } from "../Icone";

type Errori = Partial<Record<"targa" | "giorno" | "fascia" | "nome" | "telefono", string>>;

type Conferma = { numero: string; data: string; fascia: (typeof FASCE)[number]; sostitutiva: boolean; targa: string; lavori: string };

export default function Prenotazione() {
  const [preventivo, setPreventivo] = useState<Preventivo | null>(null);
  const [giorni, setGiorni] = useState<GiornoLavoro[]>([]);
  const [targa, setTarga] = useState("");
  const [lavoro, setLavoro] = useState("SRV-011");
  const [giorno, setGiorno] = useState("");
  const [fascia, setFascia] = useState("");
  const [sostitutiva, setSostitutiva] = useState<"si" | "no">("no");
  const [nome, setNome] = useState("");
  const [telefono, setTelefono] = useState("");
  const [toccati, setToccati] = useState<Record<string, boolean>>({});
  const [inviato, setInviato] = useState(false);
  const [conferma, setConferma] = useState<Conferma | null>(null);
  const riepilogoErrori = useRef<HTMLDivElement>(null);
  const titoloConferma = useRef<HTMLHeadingElement>(null);

  // giorni e bozza del preventivo si leggono solo nel browser (data di oggi, localStorage)
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- dati disponibili solo dopo il montaggio */
    setGiorni(giorniLavorativi());
    const p = leggi<Preventivo>(CHIAVE_PREVENTIVO);
    if (p && new URLSearchParams(location.search).get("da") === "preventivo") {
      setPreventivo(p);
      setTarga(p.auto.targa);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (conferma) titoloConferma.current?.focus();
  }, [conferma]);

  const g = giorni.find((x) => x.data === giorno);
  const descrizioneLavori = useMemo(() => {
    if (preventivo) return righe(preventivo).map((r) => r.nome).join(", ");
    return SERVIZI.find((s) => s.codice === lavoro)?.nome ?? "";
  }, [preventivo, lavoro]);

  const errori: Errori = {};
  if (!preventivo) {
    const e = erroreTarga(targa);
    if (e) errori.targa = e;
  }
  if (!giorno) errori.giorno = "Scegli il giorno in cui ci porti l'auto.";
  if (giorno && !fascia) errori.fascia = "Scegli a che ora la porti.";
  if (nome.trim().length < 2) errori.nome = "Scrivi nome e cognome: ci serve per l'accettazione.";
  if (!telefonoValido(telefono)) errori.telefono = telefono ? "Questo numero non sembra italiano. Esempio: 333 123 4567." : "Scrivi un numero di telefono: ti chiamiamo solo per l'auto.";

  const mostra = (k: keyof Errori) => (inviato || toccati[k] ? errori[k] : undefined);

  function conferma_() {
    setInviato(true);
    if (Object.keys(errori).length) {
      requestAnimationFrame(() => riepilogoErrori.current?.focus());
      return;
    }
    const f = FASCE.find((x) => x.id === fascia)!;
    const t = preventivo?.auto.targa ?? targa;
    const numero = numeroPratica(`${t}|${giorno}|${fascia}|${nome}`, giorno);
    const auto = preventivo ? `${preventivo.auto.marca} ${preventivo.auto.modello}` : TARGHE[t] ? `${TARGHE[t].marca} ${TARGHE[t].modello}` : "Auto da verificare in accettazione";
    salvaPratica({
      numero,
      targa: t,
      auto,
      nome: nome.trim(),
      data: giorno,
      fascia: f.etichetta,
      sostitutiva: sostitutiva === "si",
      preventivo: preventivo ?? { auto: { targa: t, marca: "", modello: auto, alimentazione: "Benzina", classe: "city", riconosciuta: false }, servizi: [lavoro], sintomi: [] },
    });
    setConferma({ numero, data: giorno, fascia: f, sostitutiva: sostitutiva === "si", targa: t, lavori: descrizioneLavori });
    window.scrollTo({ top: 0 });
  }

  if (conferma) {
    return (
      <section aria-labelledby="t-conferma" className="max-w-[760px] pb-16">
        <div className="pannello">
          <div className="bg-minio px-5 py-4 md:px-8">
            <h2 id="t-conferma" ref={titoloConferma} tabIndex={-1} className="t-espanso text-[clamp(38px,6vw,56px)] outline-none">
              Prenotazione fatta
            </h2>
          </div>
          <div className="p-5 md:p-8">
            <p className="t-etichetta text-grafite">Numero di pratica</p>
            <p className="t-prezzo cifre mt-1 text-[clamp(44px,10vw,72px)]">{conferma.numero}</p>
            <dl className="mt-6 grid gap-4 border-t-[3px] border-gomma pt-5 sm:grid-cols-2">
              <div>
                <dt className="t-etichetta text-grafite">Porti l&apos;auto</dt>
                <dd className="text-[17px] font-medium">
                  {dataLunga(conferma.data)}, {conferma.fascia.etichetta}
                </dd>
              </div>
              <div>
                <dt className="t-etichetta text-grafite">Targa</dt>
                <dd className="cifre text-[17px] font-bold tracking-[0.06em]">{targaLeggibile(conferma.targa)}</dd>
              </div>
              <div>
                <dt className="t-etichetta text-grafite">Lavori</dt>
                <dd className="text-[16px]">{conferma.lavori}</dd>
              </div>
              <div>
                <dt className="t-etichetta text-grafite">Auto sostitutiva</dt>
                <dd className="text-[16px]">{conferma.sostitutiva ? "Sì, è tenuta da parte per te" : "No"}</dd>
              </div>
            </dl>
            <p className="mt-6 text-[16px]">
              Porta il libretto di circolazione. Il prezzo definitivo te lo diamo all&apos;accettazione, prima di toccare la macchina.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                className="btn"
                onClick={() =>
                  scaricaTesto(`${conferma.numero}.ics`, fileCalendario({ numero: conferma.numero, data: conferma.data, fascia: conferma.fascia, targa: conferma.targa, lavori: conferma.lavori }), "text/calendar;charset=utf-8")
                }
              >
                Aggiungi al calendario (.ics)
              </button>
              <Link href={`/stato?pratica=${conferma.numero}&targa=${conferma.targa}`} className="btn btn-linea">
                Segui la tua auto
                <Freccia />
              </Link>
            </div>
          </div>
          <p className="flex gap-3 border-t border-[var(--filo-forte)] p-5 text-[16px] md:px-8">
            <strong className="flex-none font-bold">Demo</strong>
            <span>Nessuna prenotazione è stata inviata: è un sito dimostrativo di Apex Media e l&apos;officina non esiste.</span>
          </p>
        </div>
      </section>
    );
  }

  const nErrori = Object.keys(errori).length;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        conferma_();
      }}
      className="grid gap-10 pb-16 lg:grid-cols-12"
    >
      <div className="flex flex-col gap-10 lg:col-span-8">
        {inviato && nErrori ? (
          <div ref={riepilogoErrori} tabIndex={-1} role="alert" className="pannello border-2 border-errore p-4 outline-none">
            <p className="font-semibold text-errore">
              Manca{nErrori > 1 ? "no" : ""} {nErrori} {nErrori > 1 ? "dati" : "dato"} per prenotare:
            </p>
            <ul className="mt-2 list-disc pl-5 text-[15px]">
              {Object.values(errori).map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* 1. il lavoro */}
        <fieldset>
          <legend className="t-largo mb-4 flex items-center gap-3 text-[30px]">
            <span className="passo-num t-prezzo" aria-hidden="true">1</span>Il lavoro
          </legend>
          {preventivo ? (
            <div className="pannello">
              <p className="su-scuro flex items-center justify-between bg-gomma px-4 py-1 text-[15px] font-semibold text-white">
                <span>Dal tuo preventivo</span>
                <Link href="/preventivo?modifica=1" className="inline-flex min-h-11 items-center px-2 underline underline-offset-4">
                  Modifica
                </Link>
              </p>
              <div className="flex flex-wrap items-baseline gap-x-4 border-b border-[var(--filo-forte)] p-4">
                <span className="cifre text-[18px] font-bold tracking-[0.06em]">{targaLeggibile(preventivo.auto.targa)}</span>
                <span className="text-[15px]">
                  {preventivo.auto.marca} {preventivo.auto.modello} · {preventivo.auto.alimentazione}
                </span>
              </div>
              <ul>
                {righe(preventivo).map((r) => (
                  <li key={r.codice} className="flex gap-3 border-b border-[var(--filo)] px-4 py-3 text-[16px]">
                    <span className="flex-1">{r.nome}</span>
                    <span className="cifre">{r.da === r.a ? euro(r.da) : `${r.da}–${r.a} €`}</span>
                  </li>
                ))}
              </ul>
              <p className="flex flex-wrap items-baseline justify-between gap-x-4 bg-minio px-4 py-3">
                <span className="t-etichetta">Totale indicativo</span>
                <span className="t-prezzo text-[36px]">
                  {euro(totali(righe(preventivo)).da)} – {euro(totali(righe(preventivo)).a)}
                </span>
              </p>
            </div>
          ) : (
            <div className="grid gap-6">
              <CampoTarga
                id="targa-p"
                valore={targa}
                onCambia={(v) => {
                  setTarga(v);
                  setToccati((t) => ({ ...t, targa: v.length === 7 }));
                }}
                errore={mostra("targa")}
              />
              <div>
                <label htmlFor="lavoro" className="t-etichetta mb-2 block">
                  Cosa facciamo
                </label>
                <select id="lavoro" className="campo max-w-[420px]" value={lavoro} onChange={(e) => setLavoro(e.target.value)}>
                  {SERVIZI.filter((s) => s.minuti > 0).map((s) => (
                    <option key={s.codice} value={s.codice}>
                      {s.nome}, da {euro(s.da)}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-[16px]">
                  Più lavori o un problema da capire?{" "}
                  <Link href="/preventivo" className="link font-semibold">
                    Fai prima il preventivo
                  </Link>
                  : la prenotazione si compila da sola.
                </p>
              </div>
            </div>
          )}
        </fieldset>

        {/* 2. il giorno */}
        <fieldset aria-describedby={mostra("giorno") ? "err-giorno" : undefined}>
          <legend className="t-largo mb-1 flex items-center gap-3 text-[30px]">
            <span className="passo-num t-prezzo" aria-hidden="true">2</span>Quando porti l&apos;auto
          </legend>
          <p className="mb-4 text-[16px] text-grafite">Prossimi 14 giorni lavorativi. I giorni barrati sono già pieni.</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-7">
            {giorni.length === 0
              ? Array.from({ length: 14 }, (_, i) => <span key={i} className="h-[72px] rounded-[var(--r-s)] bg-fumo" />)
              : giorni.map((x) => (
                  <label key={x.data} className={`scelta !min-h-[72px] !flex-col !items-start !gap-0 !px-2.5 !py-2 ${x.pieno ? "line-through" : ""}`}>
                    <input
                      type="radio"
                      name="giorno"
                      value={x.data}
                      checked={giorno === x.data}
                      disabled={x.pieno}
                      onChange={() => {
                        setGiorno(x.data);
                        setFascia("");
                        if (x.sostitutive === 0) setSostitutiva("no");
                      }}
                      aria-label={`${dataLunga(x.data)}${x.pieno ? ", pieno" : ""}`}
                    />
                    <span className="t-etichetta">{dataBreve(x.data).split(" ")[0]}</span>
                    <span className="t-prezzo text-[26px] leading-none">{dataBreve(x.data).split(" ").slice(1).join(" ")}</span>
                    <span className="text-[13px] leading-tight">{x.pieno ? "pieno" : x.sostitutive ? "" : "senza auto sost."}</span>
                  </label>
                ))}
          </div>
          {mostra("giorno") ? (
            <p id="err-giorno" className="errore">
              {mostra("giorno")}
            </p>
          ) : null}
        </fieldset>

        {/* 3. la fascia */}
        <fieldset disabled={!giorno} aria-describedby={mostra("fascia") ? "err-fascia" : undefined}>
          <legend className="t-largo mb-1 flex items-center gap-3 text-[30px]">
            <span className="passo-num t-prezzo" aria-hidden="true">3</span>A che ora
          </legend>
          <p className="mb-4 text-[16px] text-grafite">
            {giorno ? `Fasce di consegna per ${dataLunga(giorno)}.` : "Prima scegli il giorno."} Se la porti entro le 9, di solito è pronta in giornata.
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {FASCE.map((f) => {
              const st = giorno ? statoFascia(giorno, f) : "libera";
              return (
                <label key={f.id} className="scelta items-center">
                  <input type="radio" name="fascia" value={f.id} checked={fascia === f.id} disabled={!giorno || st !== "libera"} onChange={() => setFascia(f.id)} />
                  <span className="casella tonda" aria-hidden="true" />
                  <span className="cifre flex-1 text-[17px] font-bold">{f.etichetta}</span>
                  {giorno && st !== "libera" ? <span className="text-[14px]">{st === "piena" ? "piena" : "chiusi"}</span> : null}
                </label>
              );
            })}
          </div>
          {mostra("fascia") ? (
            <p id="err-fascia" className="errore">
              {mostra("fascia")}
            </p>
          ) : null}
        </fieldset>

        {/* 4. auto sostitutiva */}
        <fieldset>
          <legend className="t-largo mb-1 flex items-center gap-3 text-[30px]">
            <span className="passo-num t-prezzo" aria-hidden="true">4</span>Ti serve un&apos;auto?
          </legend>
          <p className="mb-4 max-w-[60ch] text-[16px] text-grafite">{SOSTITUTIVA.testo}</p>
          <div className="grid max-w-[520px] grid-cols-2 gap-2">
            <label className="scelta items-center">
              <input type="radio" name="sost" checked={sostitutiva === "no"} onChange={() => setSostitutiva("no")} />
              <span className="casella tonda" aria-hidden="true" />
              <span>No, grazie</span>
            </label>
            <label className="scelta items-center">
              <input
                type="radio"
                name="sost"
                checked={sostitutiva === "si"}
                disabled={!!g && g.sostitutive === 0}
                onChange={() => setSostitutiva("si")}
                aria-describedby="sost-nota"
              />
              <span className="casella tonda" aria-hidden="true" />
              <span>Sì</span>
            </label>
          </div>
          <p id="sost-nota" className="mt-2 text-[15px] font-semibold" aria-live="polite">
            {!g
              ? "La disponibilità dipende dal giorno."
              : g.sostitutive === 0
                ? `Esaurite per ${dataBreve(g.data)}: scegli un altro giorno se ti serve.`
                : `${g.sostitutive === 1 ? "Ne resta 1" : "Ne restano 2"} per ${dataBreve(g.data)}.`}
          </p>
        </fieldset>

        {/* 5. contatti */}
        <fieldset>
          <legend className="t-largo mb-4 flex items-center gap-3 text-[30px]">
            <span className="passo-num t-prezzo" aria-hidden="true">5</span>A chi intestiamo la pratica
          </legend>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="nome" className="t-etichetta mb-2 block">
                Nome e cognome
              </label>
              <input
                id="nome"
                className="campo"
                value={nome}
                autoComplete="name"
                onChange={(e) => setNome(e.target.value)}
                onBlur={() => setToccati((t) => ({ ...t, nome: true }))}
                aria-invalid={mostra("nome") ? "true" : "false"}
                aria-describedby={mostra("nome") ? "err-nome" : undefined}
              />
              {mostra("nome") ? (
                <p id="err-nome" className="errore">
                  {mostra("nome")}
                </p>
              ) : null}
            </div>
            <div>
              <label htmlFor="tel" className="t-etichetta mb-2 block">
                Telefono
              </label>
              <input
                id="tel"
                className="campo cifre"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                onBlur={() => setToccati((t) => ({ ...t, telefono: true }))}
                aria-invalid={mostra("telefono") ? "true" : "false"}
                aria-describedby={`tel-aiuto${mostra("telefono") ? " err-tel" : ""}`}
              />
              <p id="tel-aiuto" className="mt-2 text-[15px] text-grafite">
                Ti scriviamo qui quando l&apos;auto è pronta.
              </p>
              {mostra("telefono") ? (
                <p id="err-tel" className="errore">
                  {mostra("telefono")}
                </p>
              ) : null}
            </div>
          </div>
        </fieldset>
      </div>

      {/* colonna di conferma */}
      <div className="lg:col-span-4">
        <div className="pannello lg:sticky lg:top-24">
          <p className="t-largo px-5 pt-5 text-[26px]">Riepilogo</p>
          <dl className="grid gap-3 p-5 text-[16px]">
            <div>
              <dt className="t-etichetta text-grafite">Lavori</dt>
              <dd className="font-semibold">{descrizioneLavori || "Da scegliere"}</dd>
            </div>
            <div>
              <dt className="t-etichetta text-grafite">Consegna</dt>
              <dd className="cifre font-semibold">
                {giorno ? dataBreve(giorno) : "Giorno da scegliere"}
                {fascia ? `, ${FASCE.find((f) => f.id === fascia)?.etichetta}` : ""}
              </dd>
            </div>
            <div>
              <dt className="t-etichetta text-grafite">Auto sostitutiva</dt>
              <dd className="font-semibold">{sostitutiva === "si" ? "Sì" : "No"}</dd>
            </div>
          </dl>
          <div className="border-t border-[var(--filo-forte)] p-5">
            <button type="submit" className="btn w-full">
              Conferma la prenotazione
            </button>
            <p className="mt-3 text-[15px]">
              Nessun anticipo. Se cambi idea chiama lo {OFFICINA.telefono}: spostiamo o annulliamo senza costi.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
