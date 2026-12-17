"use client";
/* Pagine 15–18: sede e orari, appuntamento con tre agende, note sulla dimostrazione, richieste salvate. */
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AGENZIA, CONSULENTI, type IdConsulente } from "@data/agenzia";
import { LISTA_NOZZE, viaggio } from "@data/viaggi";
import { vaiAPagina } from "@/lib/libro";
import { usaArchivio, type Appuntamento as TAppuntamento } from "@/lib/archivio";
import { DURATA, fine, giorniUtili, orari, type Modalita } from "@/lib/agenda";
import { scaricaICS } from "@/lib/ics";
import { codice } from "@/lib/codice";
import { aISO, daISO, dataLunga, dataMedia, euro, giornoBreve, meseNome } from "@/lib/formati";
import { suona } from "@/lib/suoni";
import { Bollo, Campo, FOTO, Foto, Scelta, alPrimoErrore } from "./comuni";
import { TEMI, usaAppuntamento } from "./stato";

/* Pianta schematica: la piazza, i portici, la stazione, il percorso a piedi. Disegnata qui, non è una mappa vera. */
function Pianta() {
  return (
    <svg className="pianta" viewBox="0 0 460 250" role="img" aria-label="Pianta schematica: dalla stazione di Alessandria all'agenzia, 350 metri a piedi fino ai portici di piazza Garibaldi, lato sud.">
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <rect x="150" y="26" width="250" height="118" />
        <rect x="158" y="34" width="234" height="102" strokeDasharray="2 3" opacity=".6" />
        <path d="M150 144h250" strokeWidth="3" />
        <path d="M20 214h420M20 222h420" opacity=".55" />
        <rect x="42" y="186" width="96" height="24" />
        <path d="M90 186V168h130v-24" strokeDasharray="5 4" strokeWidth="1.4" />
        <path d="M60 60h60M60 76h44M60 92h60" opacity=".35" />
      </g>
      <rect x="213" y="137" width="14" height="14" fill="currentColor" />
      <g fontFamily="var(--mono)" fontSize="10.5" fill="currentColor" letterSpacing=".06em">
        <text x="275" y="88" textAnchor="middle">PIAZZA GARIBALDI</text>
        <text x="236" y="162">N. 31 · PORTICI, LATO SUD</text>
        <text x="90" y="202" textAnchor="middle">STAZIONE FS</text>
        <text x="150" y="182">350 M · 5 MINUTI</text>
        <text x="430" y="40" textAnchor="end">N ↑</text>
      </g>
    </svg>
  );
}

export function Sede() {
  return (
    <>
      <p className="eti">Sede e orari</p>
      <h2 className="t-2" style={{ marginTop: "0.45em" }}>
        {AGENZIA.via}, <em>sotto i portici.</em>
      </h2>
      <div className="sede-testa">
        <Foto nome="agenzia-colloquio" sizes="(max-width: 699px) 40vw, 220px" fuoco="50% 70%" didascalia="Sala colloqui" />
        <dl className="voci">
          {AGENZIA.orari.map((o) => (
            <div key={o.giorni}>
              <dt className="eti">{o.giorni}</dt>
              <dd className="mono">{o.ore}</dd>
            </div>
          ))}
          <div>
            <dt className="eti">Telefono</dt>
            <dd className="mono">
              <a href={`tel:${AGENZIA.telefonoLink}`}>{AGENZIA.telefono}</a>
            </dd>
          </div>
        </dl>
      </div>
      <Pianta />
      <ul className="elenco" style={{ marginTop: "0.6em" }}>
        {AGENZIA.arrivo.map((a) => (
          <li key={a} className="txt-p">
            {a}
          </li>
        ))}
      </ul>
    </>
  );
}

/* L'ora di adesso letta una volta sul browser (sul server non c'è: niente agenda finché la pagina non è viva). */
let adessoCache: Date | null = null;
const nessunaSottoscrizione = () => () => {};
function useAdesso(): Date | null {
  return useSyncExternalStore(
    nessunaSottoscrizione,
    () => (adessoCache ??= new Date()),
    () => null,
  );
}

export function Appuntamento() {
  const { consulente, modo, tema, imposta } = usaAppuntamento();
  const appuntamenti = usaArchivio((s) => s.appuntamenti);
  const salva = usaArchivio((s) => s.salvaAppuntamento);
  const bozza = usaArchivio((s) => s.bozza);
  const adesso = useAdesso();
  const [giorno, setGiorno] = useState("");
  const [ora, setOra] = useState("");
  const [nome, setNome] = useState("");
  const [recapito, setRecapito] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  const [fatto, setFatto] = useState<TAppuntamento | null>(null);
  const testa = useRef<HTMLHeadingElement>(null);
  const modulo = useRef<HTMLFormElement>(null);

  const giorni = adesso ? giorniUtili(consulente, modo, adesso, 8) : [];
  // se cambia consulente o modo e il giorno scelto non è più disponibile, si passa al primo libero
  if (giorni.length && !giorni.includes(giorno)) {
    const libero = adesso ? giorni.find((g) => orari(consulente, modo, g, appuntamenti.filter((a) => a.consulente === consulente && a.data === g).map((a) => a.ora), adesso).some((f) => f.libero)) : undefined;
    setGiorno(libero ?? giorni[0]);
    setOra("");
  }
  // nome e recapito già scritti nel preventivo compilano il modulo, senza sovrascrivere quello che c'è
  const daBozza = `${bozza.nome}|${bozza.telefono || bozza.email}`;
  const [preso, setPreso] = useState("");
  if (daBozza !== preso) {
    setPreso(daBozza);
    if (!nome && bozza.nome) setNome(bozza.nome);
    if (!recapito && (bozza.telefono || bozza.email)) setRecapito(bozza.telefono || bozza.email);
  }

  const presi = appuntamenti.filter((a) => a.consulente === consulente && a.data === giorno).map((a) => a.ora);
  const fasce = adesso && giorno ? orari(consulente, modo, giorno, presi, adesso) : [];
  const c = CONSULENTI.find((x) => x.id === consulente)!;

  const conferma = () => {
    const e: Record<string, string> = {};
    if (!ora) e.ora = "Scegliere un orario libero.";
    if (nome.trim().length < 3) e.nome = "Scrivere nome e cognome.";
    const cifre = recapito.replace(/\D/g, "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(recapito.trim()) && cifre.length < 8) e.recapito = "Serve un telefono o un'email per la conferma.";
    setErr(e);
    if (Object.keys(e).length) {
      alPrimoErrore(modulo.current);
      return;
    }
    const a: TAppuntamento = { codice: codice("A"), quando: new Date().toISOString(), consulente, modo, data: giorno, ora, nome: nome.trim(), recapito: recapito.trim(), tema };
    salva(a);
    suona("timbro");
    setFatto(a);
    setOra("");
    requestAnimationFrame(() => testa.current?.focus({ preventScroll: true }));
  };

  if (fatto) {
    const cf = CONSULENTI.find((x) => x.id === fatto.consulente)!;
    const luogo = fatto.modo === "agenzia" ? `${AGENZIA.nome}, ${AGENZIA.via}, ${AGENZIA.cap} ${AGENZIA.citta}` : "Videochiamata: il collegamento arriva il giorno prima";
    return (
      <div className="esito" role="status">
        <p className="eti">Appuntamento</p>
        <h2 className="t-2" style={{ marginTop: "0.45em" }} tabIndex={-1} ref={testa}>
          Appuntamento fissato.
        </h2>
        <div style={{ marginTop: "1.6em" }}>
          <Bollo testo="FISSATO" sotto={fatto.codice} />
        </div>
        <dl className="voci" style={{ marginTop: "1.8em" }}>
          <div>
            <dt className="eti">Quando</dt>
            <dd className="mono">
              {dataLunga(fatto.data)}, {fatto.ora} – {fine(fatto.ora)}
            </dd>
          </div>
          <div>
            <dt className="eti">Con</dt>
            <dd className="mono">
              {cf.titolo} {cf.nome} · {fatto.tema}
            </dd>
          </div>
          <div>
            <dt className="eti">Dove</dt>
            <dd className="mono">{luogo}</dd>
          </div>
          <div>
            <dt className="eti">Codice</dt>
            <dd className="mono codice-grande">{fatto.codice}</dd>
          </div>
        </dl>
        <p className="txt-p" style={{ marginTop: "1em" }}>
          Per spostare o disdire basta telefonare allo {AGENZIA.telefono} entro le 12:00 del giorno prima.
        </p>
        <p className="demo-nota" style={{ marginTop: "0.8em" }}>
          Demo: nessun dato viene inviato, nessun pagamento. Il file del calendario è vero e si apre con qualunque agenda.
        </p>
        <div className="spinta" />
        <div className="fila">
          <button type="button" className="casella" onClick={() => setFatto(null)}>
            Altro appuntamento
          </button>
          <button
            type="button"
            className="casella piena"
            style={{ flex: "1 1 auto" }}
            onClick={() =>
              scaricaICS({
                codice: fatto.codice,
                titolo: `Ghilardi Viaggi: colloquio con ${cf.nome}`,
                descrizione: `${fatto.tema}. Codice ${fatto.codice}. Durata ${DURATA} minuti. Demo: appuntamento non reale.`,
                luogo,
                data: fatto.data,
                inizio: fatto.ora,
                fine: fine(fatto.ora),
              })
            }
          >
            Aggiungi al calendario (.ics)
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={modulo}
      className="modulo"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        conferma();
      }}
    >
      <div className="fila fine-riga">
        <p className="eti">Appuntamento</p>
        <p className="eti">{DURATA} minuti · gratuito</p>
      </div>
      <hr className="riga" style={{ marginTop: "0.8em" }} />

      <fieldset style={{ marginTop: "1em" }}>
        <legend className="eti">Dove</legend>
        <div className="scelte due fitte">
          {(["agenzia", "video"] as Modalita[]).map((m) => (
            <Scelta key={m} nome="modo" valore={m} scelto={modo === m} onScelta={() => imposta({ modo: m })}>
              <b>{m === "agenzia" ? "In agenzia" : "In videochiamata"}</b>
            </Scelta>
          ))}
        </div>
      </fieldset>

      <fieldset style={{ marginTop: "1em" }}>
        <legend className="eti">Con chi</legend>
        <div className="scelte fitte">
          {CONSULENTI.map((x) => (
            <Scelta key={x.id} nome="consulente" valore={x.id} scelto={consulente === x.id} onScelta={() => imposta({ consulente: x.id as IdConsulente })}>
              <b>
                {x.titolo} {x.nome}
              </b>
              <span>{x.ruolo}</span>
            </Scelta>
          ))}
        </div>
      </fieldset>

      <fieldset style={{ marginTop: "1em" }}>
        <legend className="eti">
          Giorno{giorno ? ` · ${meseNome(daISO(giorno).getMonth())} ${daISO(giorno).getFullYear()}` : ""}
        </legend>
        <div className="giorni-scelta ferma-gesto" role="radiogroup" aria-label="Giorno">
          {giorni.map((g) => (
            <button key={g} type="button" role="radio" aria-checked={giorno === g} aria-label={dataLunga(g)} onClick={() => { setGiorno(g); setOra(""); }}>
              <span>{giornoBreve(g)}</span>
              <b>{daISO(g).getDate()}</b>
            </button>
          ))}
          {!giorni.length && <p className="demo-nota">Agenda in caricamento.</p>}
        </div>
      </fieldset>

      <fieldset style={{ marginTop: "1em" }}>
        <legend className="eti">Ora · {c.titolo} {c.nome.split(" ")[1]}</legend>
        <div className="ore" role="radiogroup" aria-label="Ora">
          {fasce.map((f) => (
            <button key={f.ora} type="button" role="radio" aria-checked={ora === f.ora} disabled={!f.libero} aria-label={f.libero ? f.ora : `${f.ora}, occupato`} onClick={() => setOra(f.ora)}>
              {f.ora}
            </button>
          ))}
        </div>
        {giorno && fasce.length > 0 && !fasce.some((f) => f.libero) && (
          <p className="demo-nota" style={{ marginTop: "0.5em" }}>
            Nessun orario libero in questo giorno con {c.titolo === "Sig." ? "il" : "la"} {c.titolo} {c.nome.split(" ")[1]}. Scegliere un altro giorno o un altro consulente.
          </p>
        )}
        {err.ora && (
          <span className="errore" role="alert">
            {err.ora}
          </span>
        )}
      </fieldset>

      <div className="due-campi" style={{ marginTop: "1.1em" }}>
        <Campo etichetta="Nome e cognome" errore={err.nome}>
          {(p) => <input {...p} type="text" autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} />}
        </Campo>
        <Campo etichetta="Telefono o email" errore={err.recapito}>
          {(p) => <input {...p} type="text" value={recapito} onChange={(e) => setRecapito(e.target.value)} />}
        </Campo>
      </div>
      <div style={{ marginTop: "0.9em" }}>
        <Campo etichetta="Argomento">
          {(p) => (
            <select {...p} value={tema} onChange={(e) => imposta({ tema: e.target.value })}>
              {TEMI.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          )}
        </Campo>
      </div>

      <div className="spinta" />
      <p className="demo-nota" style={{ margin: "0.8em 0" }}>
        Demo: nessun dato viene inviato, nessun pagamento.
      </p>
      <button type="submit" className="casella piena azione">
        Conferma{ora && giorno ? `: ${giornoBreve(giorno)} ${daISO(giorno).getDate()}, ore ${ora}` : ""}
      </button>
    </form>
  );
}

export function Note() {
  const autori = useMemo(() => {
    const m = new Map<string, string>();
    Object.values(FOTO).forEach((f) => m.set(f.autore, f.autoreUrl));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, []);
  return (
    <>
      <p className="eti">Note</p>
      <h2 className="t-2" style={{ marginTop: "0.45em" }}>
        Questo sito è una dimostrazione.
      </h2>
      <p className="txt" style={{ marginTop: "1em" }}>
        Sito dimostrativo realizzato da Apex Media. Attività, persone e prodotti non reali.
      </p>
      <dl className="voci" style={{ marginTop: "1.2em" }}>
        <div>
          <dt className="eti">Dati</dt>
          <dd className="txt-p">Demo: nessun dato viene inviato, nessun pagamento. Preventivi, appuntamenti e quote restano nella memoria di questo browser e si cancellano dalla pagina accanto.</dd>
        </div>
        <div>
          <dt className="eti">Prezzi e partenze</dt>
          <dd className="txt-p">Itinerari, prezzi, date e posti sono inventati per mostrare come funziona il sito.</dd>
        </div>
        <div>
          <dt className="eti">Suoni</dt>
          <dd className="txt-p">Quattro suoni generati dal browser, senza file audio. Si spengono dal comando Audio.</dd>
        </div>
        <div>
          <dt className="eti">Caratteri</dt>
          <dd className="txt-p">Petrona, Cutive Mono e, solo nei timbri, Stardos Stencil. Licenza Open Font.</dd>
        </div>
        <div>
          <dt className="eti">Fotografie · Pexels, licenza Pexels</dt>
          <dd className="scorre crediti">
            <p className="demo-nota">
              {autori.map(([n, u], i) => (
                <span key={n}>
                  <a href={u} target="_blank" rel="noopener">
                    {n}
                  </a>
                  {i < autori.length - 1 ? ", " : "."}
                </span>
              ))}
            </p>
          </dd>
        </div>
      </dl>
      <div className="spinta" />
      <p className="txt-p">
        Richieste di preventivo qualificate per agenzie e studi. Apex Media.{" "}
        <a href="https://infoapex.eu" target="_blank" rel="noopener">
          infoapex.eu
        </a>
      </p>
    </>
  );
}

export function Richieste() {
  const preventivi = usaArchivio((s) => s.preventivi);
  const appuntamenti = usaArchivio((s) => s.appuntamenti);
  const contributi = usaArchivio((s) => s.contributi);
  const cancella = usaArchivio((s) => s.cancellaTutto);
  const [chiedi, setChiedi] = useState(false);
  const vuoto = !preventivi.length && !appuntamenti.length && !contributi.length;
  return (
    <>
      <div className="fila fine-riga">
        <p className="eti">Le vostre richieste</p>
        <p className="eti">Salvate in questo browser</p>
      </div>
      <hr className="riga" style={{ marginTop: "0.8em" }} />
      {vuoto ? (
        <>
          <p className="txt" style={{ marginTop: "1.2em" }}>
            Nessuna richiesta registrata. Qui compaiono i preventivi chiesti, gli appuntamenti fissati e le quote regalate, ciascuno con il suo codice.
          </p>
          <div className="fila" style={{ marginTop: "1.4em", flexWrap: "wrap" }}>
            <button type="button" className="casella piena" onClick={() => void vaiAPagina("preventivo")}>
              Richiedi un preventivo
            </button>
            <button type="button" className="casella" onClick={() => void vaiAPagina("appuntamento")}>
              Prenota un appuntamento
            </button>
          </div>
        </>
      ) : (
        <div className="scorre" style={{ marginTop: "0.6em", flex: "1 1 auto" }}>
          {preventivi.length > 0 && (
            <section>
              <h3 className="eti capo">Preventivi</h3>
              <ul className="registro">
                {preventivi.map((p) => {
                  const d = p.bozza;
                  const dest = d.destinazione === "consiglio" ? "Destinazione da consigliare" : d.destinazione === "altro" ? d.altraDestinazione : viaggio(d.destinazione).nome;
                  return (
                    <li key={p.codice}>
                      <span className="mono">{p.codice}</span>
                      <span className="txt-p">
                        {dest}, {d.durata} giorni, {d.adulti + d.ragazzi} {d.adulti + d.ragazzi === 1 ? "persona" : "persone"}, {euro(d.budget)} a persona. Risposta entro {dataMedia(aISO(new Date(p.entro)))}.
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          {appuntamenti.length > 0 && (
            <section>
              <h3 className="eti capo">Appuntamenti</h3>
              <ul className="registro">
                {appuntamenti.map((a) => {
                  const cf = CONSULENTI.find((x) => x.id === a.consulente)!;
                  return (
                    <li key={a.codice}>
                      <span className="mono">{a.codice}</span>
                      <span className="txt-p">
                        {dataLunga(a.data)}, ore {a.ora}, con {cf.titolo} {cf.nome}, {a.modo === "agenzia" ? "in agenzia" : "in videochiamata"}.
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          {contributi.length > 0 && (
            <section>
              <h3 className="eti capo">Quote della lista nozze</h3>
              <ul className="registro">
                {contributi.map((c) => {
                  const v = LISTA_NOZZE.voci.find((x) => x.id === c.voce);
                  return (
                    <li key={c.codice}>
                      <span className="mono">{c.codice}</span>
                      <span className="txt-p">
                        {v?.voce}: {c.quote} {c.quote === 1 ? "quota" : "quote"}, {euro((v?.quota ?? 0) * c.quote)}.
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      )}
      <div className="spinta" />
      {!vuoto &&
        (chiedi ? (
          <div className="fila">
            <button type="button" className="casella" onClick={() => setChiedi(false)}>
              Annulla
            </button>
            <button
              type="button"
              className="casella piena"
              style={{ flex: "1 1 auto" }}
              onClick={() => {
                cancella();
                setChiedi(false);
              }}
            >
              Conferma: cancella tutto
            </button>
          </div>
        ) : (
          <button type="button" className="casella" onClick={() => setChiedi(true)}>
            Cancella i dati di questo browser
          </button>
        ))}
      <p className="demo-nota" style={{ marginTop: "0.8em" }}>
        Sito dimostrativo realizzato da Apex Media. Attività, persone e prodotti non reali.
      </p>
    </>
  );
}
