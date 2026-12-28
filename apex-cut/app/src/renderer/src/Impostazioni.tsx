// Impostazioni: chiave API (si consegna e non si rilegge piu'), limiti di spesa, modo di lavorare, clienti.
import { useEffect, useRef, useState } from "react";
import { dollari } from "../../agente/costi";
import type { Cliente } from "../../motore/agente";
import type { Brano } from "../../motore/musica";
import { Ascolta } from "./Agente";
import { Icona } from "./Icona";
import { aggiungiBrani, aggiungiLoghi, cambiaImpostazioni, caricaMusica, modificaBrano, rimuoviBrano, rimuoviChiave, salvaChiave, tagliSulRitmo, usaBrano, useStato, verificaChiave } from "./stato";
import { tempo } from "./util";
import { chiedi } from "./ponte";
import { leggiHiggsfield } from "./stato";
import type { Generato, Preventivo } from "../../motore/higgsfield";

/** Higgsfield: collegamento con l'account (nel browser), saldo dei crediti, una foto di prova con costo approvato. */
function Higgsfield() {
  const h = useStato((s) => s.higgsfield);
  const [richiesta, setRichiesta] = useState("Uomo sui 50 anni con i baffi e il grembiule, a mezzo busto, sorride e indica verso la camera, fondo verde piatto #00FF00");
  const [preventivo, setPreventivo] = useState<Preventivo | null>(null);
  const [foto, setFoto] = useState<(Generato & { immagine: string | null }) | null>(null);
  const [attesa, setAttesa] = useState<string | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  useEffect(() => { void leggiHiggsfield(); }, []);

  async function fai<T>(etichetta: string, richiestaMotore: Parameters<typeof chiedi>[0], poi: (dati: T) => void): Promise<void> {
    setAttesa(etichetta); setErrore(null);
    const r = await chiedi<T>(richiestaMotore);
    setAttesa(null);
    if (r.ok) poi(r.dati); else setErrore(r.errore.messaggio + (r.errore.cosaFare ? " " + r.errore.cosaFare : ""));
  }
  const crediti = (n: number): string => `${n.toLocaleString("it-IT", { maximumFractionDigits: 2 })} crediti`;

  return (
    <section className="higgsfield">
      <h3>Higgsfield</h3>
      <p className={h?.collegato ? "stato-chiave ok" : "stato-chiave"} data-prova="higgsfield-stato">
        {!h ? "…" : h.fase === "in attesa" ? "Si è aperto il browser: entra nel tuo account Higgsfield e clicca Autorizza. Poi torna qui."
          : h.collegato ? `Collegato al tuo account${h.piano ? ` (piano ${h.piano})` : ""}. ${h.protetto ? "Accesso protetto dal Portachiavi del Mac." : "Accesso tenuto solo in memoria fino alla chiusura (su questo computer il Portachiavi non è disponibile)."}`
          : "Non collegato. Foto, clip, voce e musica si generano con i crediti del tuo piano Higgsfield."}
      </p>
      {h?.collegato && (
        <p className="saldo-higgsfield" data-prova="higgsfield-saldo">
          Saldo: <strong>{h.saldo === null ? "non letto" : crediti(h.saldo)}</strong>
          <button className="tasto-testo" disabled={attesa !== null} onClick={() => void fai("saldo", { tipo: "higgsfield.saldo" }, () => {})}>Aggiorna</button>
        </p>
      )}
      {h?.collegato && h.mancanti.length > 0 && <p className="avviso-riga">Il server non offre più questi strumenti: {h.mancanti.join(", ")}. Dimmelo: vanno aggiornati i nomi.</p>}
      {h?.errore && <p className="avviso-riga" data-prova="higgsfield-errore">{h.errore}</p>}
      <div className="riga-tasti">
        {!h?.collegato && h?.fase !== "in attesa" && <button className="tasto principale" data-prova="higgsfield-collega" onClick={() => void chiedi({ tipo: "higgsfield.collega" })}>Collega</button>}
        {h?.fase === "in attesa" && <button className="tasto" onClick={() => void chiedi({ tipo: "higgsfield.annulla" })}>Annulla</button>}
        {h?.collegato && <button className="tasto" data-prova="higgsfield-scollega" onClick={() => { setPreventivo(null); setFoto(null); void chiedi({ tipo: "higgsfield.scollega" }); }}>Scollega</button>}
      </div>
      {h?.collegato && (
        <div className="prova-higgsfield">
          <h4>Una foto di prova</h4>
          <textarea rows={3} value={richiesta} maxLength={2000} onChange={(e) => { setRichiesta(e.target.value); setPreventivo(null); }} aria-label="Cosa deve esserci nella foto" />
          {!preventivo && <button className="tasto" disabled={attesa !== null || richiesta.trim().length < 3} data-prova="higgsfield-costo"
            onClick={() => void fai<Preventivo>("costo", { tipo: "higgsfield.foto.preventivo", richiesta }, (p) => { setPreventivo(p); setFoto(null); })}>{attesa === "costo" ? "Chiedo il costo…" : "Quanto costa?"}</button>}
          {preventivo && (
            <div className="preventivo" data-prova="higgsfield-preventivo">
              <p>Costa <strong>{crediti(preventivo.costo)}</strong>. Saldo ora {crediti(preventivo.saldo)}, dopo {crediti(preventivo.dopo)}. Modello: {preventivo.modello}.</p>
              <div className="riga-tasti">
                <button className="tasto principale" disabled={attesa !== null || preventivo.dopo < 0} data-prova="higgsfield-genera"
                  onClick={() => void fai<Generato & { immagine: string | null }>("genera", { tipo: "higgsfield.foto.genera", preventivo: preventivo.id }, (g) => { setFoto(g); setPreventivo(null); })}>{attesa === "genera" ? "Genero e scarico…" : "Genera"}</button>
                <button className="tasto" disabled={attesa !== null} onClick={() => setPreventivo(null)}>Annulla</button>
              </div>
              {preventivo.dopo < 0 && <p className="avviso-riga">Crediti insufficienti.</p>}
            </div>
          )}
          {errore && <p className="avviso-riga" data-prova="higgsfield-errore-foto">{errore}</p>}
          {foto && (
            <figure className="foto-generata" data-prova="higgsfield-foto">
              {foto.immagine && <img src={foto.immagine} alt="Foto generata con Higgsfield" />}
              <figcaption>Scaricata sul computer. <button className="tasto-testo" onClick={() => void window.apex.mostraNelFinder(foto.file)}>Mostra il file</button></figcaption>
            </figure>
          )}
        </div>
      )}
    </section>
  );
}

function Chiave() {
  const chiave = useStato((s) => s.chiave);
  const [valore, setValore] = useState("");
  const [esito, setEsito] = useState<{ ok: boolean; messaggio: string } | null>(null);
  const [attesa, setAttesa] = useState(false);

  async function salva(): Promise<void> {
    if (!valore.trim() || attesa) return;
    setAttesa(true);
    const r = await salvaChiave(valore);
    // la chiave esce subito dal campo: da qui in poi la finestra non la conosce piu'
    if (r.ok) setValore("");
    setEsito(r);
    setAttesa(false);
  }
  async function verifica(): Promise<void> {
    setAttesa(true);
    setEsito({ ok: true, messaggio: "Controllo…" });
    setEsito(await verificaChiave());
    setAttesa(false);
  }

  return (
    <section>
      <h3>Chiave API di Claude</h3>
      <p className={chiave?.presente ? "stato-chiave ok" : "stato-chiave"}>
        {!chiave ? "…" : !chiave.presente ? "Nessuna chiave inserita. Senza chiave puoi montare a mano; l'agente resta spento."
          : chiave.protetta ? "Chiave inserita, protetta dal Portachiavi del Mac." : "Chiave inserita, tenuta solo in memoria fino alla chiusura (su questo computer il Portachiavi non è disponibile)."}
      </p>
      <form className="riga-chiave" onSubmit={(e) => { e.preventDefault(); void salva(); }}>
        <input type="password" autoComplete="off" spellCheck={false} value={valore} onChange={(e) => setValore(e.target.value)} placeholder={chiave?.presente ? "Incolla una chiave nuova per sostituirla" : "Incolla qui la chiave (inizia con sk-ant-)"} aria-label="Chiave API" />
        <button type="submit" className="tasto principale piccolo" disabled={!valore.trim() || attesa}>Salva</button>
      </form>
      <div className="riga-tasti">
        <button className="tasto piccolo scuro" disabled={!chiave?.presente || attesa} onClick={() => void verifica()}>Verifica che funzioni</button>
        <button className="tasto piccolo scuro pericolo" disabled={!chiave?.presente || attesa} onClick={() => { void rimuoviChiave(); setEsito({ ok: true, messaggio: "Chiave rimossa da questo computer." }); }}>Rimuovi</button>
      </div>
      {esito && <p className={esito.ok ? "esito ok" : "esito errore"} role="status">{esito.messaggio}</p>}
      <ul className="note">
        <li>La chiave si crea su console.anthropic.com, sezione «API keys». Si paga a consumo, con il credito caricato lì.</li>
        <li>Una volta salvata non si può più rileggere da qui: resta nel Portachiavi e non finisce nei progetti, nei registri o nei file.</li>
        <li>Il modello principale (Opus 5.6) richiede che Anthropic conservi i dati delle richieste per 30 giorni.</li>
        <li>Se il modello principale rifiuta una richiesta per le sue regole, risponde un modello di riserva scelto da Anthropic.</li>
      </ul>
    </section>
  );
}

function Spesa() {
  const a = useStato((s) => s.agente)!;
  const [video, setVideo] = useState(String(a.impostazioni.limiti.perVideo));
  const [mese, setMese] = useState(String(a.impostazioni.limiti.perMese));
  const numero = (t: string, max: number): number | null => { const n = Number(t.replace(",", ".")); return Number.isFinite(n) && n >= 0 && n <= max ? n : null; };
  const salva = (): void => {
    const v = numero(video, 1000), m = numero(mese, 10000);
    if (v === null || m === null) { setVideo(String(a.impostazioni.limiti.perVideo)); setMese(String(a.impostazioni.limiti.perMese)); return; }
    if (v !== a.impostazioni.limiti.perVideo || m !== a.impostazioni.limiti.perMese) void cambiaImpostazioni({ limiti: { perVideo: v, perMese: m } });
  };
  return (
    <section>
      <h3>Limiti di spesa</h3>
      <p>Quando un limite è raggiunto l'agente si ferma e te lo dice. Scrivi 0 per non avere limite.</p>
      <div className="riga-limiti">
        <label>Per ogni video<span><input inputMode="decimal" value={video} onChange={(e) => setVideo(e.target.value)} onBlur={salva} /> $</span></label>
        <label>Al mese<span><input inputMode="decimal" value={mese} onChange={(e) => setMese(e.target.value)} onBlur={salva} /> $</span></label>
      </div>
      <p className="tenue">Speso questo mese: {dollari(a.costo.mese)}. I costi sono in dollari, calcolati dai consumi veri con i prezzi ufficiali di Anthropic verificati il {a.prezziVerificati.split("-").reverse().join("/")}.</p>
    </section>
  );
}

function Lavoro() {
  const a = useStato((s) => s.agente)!;
  const presentazione = useStato((s) => s.presentazione);
  return (
    <section>
      <h3>Come lavora</h3>
      <label className="riga-spunta">
        <input type="checkbox" checked={a.impostazioni.senzaChiedere} onChange={(e) => void cambiaImpostazioni({ senzaChiedere: e.target.checked })} />
        <span><strong>Crea senza chiedere</strong><small>Salta l'approvazione delle tavole e monta subito.</small></span>
      </label>
      <label className="riga-spunta">
        <input type="checkbox" checked={presentazione} onChange={(e) => useStato.setState({ presentazione: e.target.checked })} />
        <span><strong>Modalità Presentazione</strong><small>Nasconde costi, nomi dei file e dati dei clienti: per mostrare l'app a qualcuno.</small></span>
      </label>
    </section>
  );
}

/** Un campo di testo che salva quando esco o premo Invio (non a ogni lettera). */
function CampoBrano({ valore, etichetta, segnaposto, vuotoNo, salva }: { valore: string; etichetta: string; segnaposto?: string; vuotoNo?: boolean; salva: (v: string) => void }) {
  const [v, setV] = useState(valore);
  useEffect(() => setV(valore), [valore]);
  const conferma = (): void => { const t = v.trim(); if (t === valore) return; if (!t && vuotoNo) return setV(valore); salva(t); };
  return <input type="text" value={v} aria-label={etichetta} placeholder={segnaposto} maxLength={etichetta === "Licenza" ? 300 : 120} onChange={(e) => setV(e.target.value)} onBlur={conferma} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />;
}

/** I loghi ufficiali di un cliente: li carico io, l'agente usa solo questi. */
function LoghiCliente({ c, salva }: { c: Cliente; salva: (loghi: Cliente["loghi"]) => void }) {
  const base = useStato((s) => s.indirizzoLoghi);
  const [attesa, setAttesa] = useState(false);
  return (
    <div className="loghi">
      <h4>Loghi</h4>
      {c.loghi.length === 0 && <p className="tenue">Nessun logo. Carica i file ufficiali (SVG o PNG): l'agente usa solo questi, non ne disegna mai.</p>}
      {c.loghi.map((l) => (
        <div key={l.id} className="logo-riga">
          <span className="logo-miniatura">{base && <img src={base + l.file} alt={`Logo ${l.nome}`} />}</span>
          <div className="logo-campi">
            <CampoBrano valore={l.nome} etichetta="Nome del logo" vuotoNo salva={(nome) => salva(c.loghi.map((x) => (x.id === l.id ? { ...x, nome: nome.slice(0, 80) } : x)))} />
            <div className="brano-riga">
              <span className={l.motivo.trim() ? "bollino ok" : "bollino manca"}>{l.motivo.trim() ? "Si può usare" : "Manca il motivo"}</span>
              <CampoBrano valore={l.motivo} etichetta="Perché possiamo usarlo" segnaposto="Perché possiamo usarlo: cliente, partner certificato, prodotto venduto" salva={(motivo) => salva(c.loghi.map((x) => (x.id === l.id ? { ...x, motivo: motivo.slice(0, 200) } : x)))} />
            </div>
          </div>
          <button className="tasto-icona" onClick={() => salva(c.loghi.filter((x) => x.id !== l.id))} title="Togli dal kit (il tuo file originale resta dov'è)" aria-label={`Togli il logo ${l.nome}`}><Icona nome="cestino" misura={14} /></button>
        </div>
      ))}
      <button className="tasto piccolo scuro" disabled={attesa || c.loghi.length >= 20} onClick={() => { setAttesa(true); void aggiungiLoghi(c.nome).finally(() => setAttesa(false)); }}><Icona nome="piu" misura={14} /> Aggiungi logo</button>
    </div>
  );
}

function Clienti() {
  const clienti = useStato((s) => s.agente!.impostazioni.clienti);
  const [nuovo, setNuovo] = useState("");
  const [nota, setNota] = useState<Record<string, string>>({});
  const salva = (c: Cliente[]): void => void cambiaImpostazioni({ clienti: c });
  return (
    <section>
      <h3>Clienti: preferenze e loghi</h3>
      <p>Quello che l'agente ricorda per ogni cliente e i suoi loghi ufficiali. Puoi leggere, aggiungere e cancellare tutto.</p>
      {clienti.map((c) => (
        <div key={c.nome} className="cliente">
          <div className="cliente-testa">
            <strong>{c.nome}</strong>
            <button className="tasto-icona" onClick={() => salva(clienti.filter((x) => x.nome !== c.nome))} title={`Togli ${c.nome} e le sue preferenze`} aria-label={`Togli il cliente ${c.nome}`}><Icona nome="cestino" misura={14} /></button>
          </div>
          <label className="cliente-colore">
            <span>Colore del marchio nei reel</span>
            <input type="color" value={c.colore ?? "#FF3A2D"} onChange={(e) => salva(clienti.map((x) => (x.nome === c.nome ? { ...x, colore: e.target.value } : x)))} aria-label={`Colore del marchio di ${c.nome}`} />
            {c.colore ? <button type="button" className="collegamento" onClick={() => salva(clienti.map((x) => { if (x.nome !== c.nome) return x; const { colore: _via, ...resto } = x; return resto; }))}>usa quello di Apex</button> : <small>quello di Apex</small>}
          </label>
          {c.preferenze.length === 0 && <p className="tenue">Nessuna preferenza salvata.</p>}
          <ul>
            {c.preferenze.map((p, i) => (
              <li key={i}><span>{p}</span><button className="tasto-icona" onClick={() => salva(clienti.map((x) => (x.nome === c.nome ? { ...x, preferenze: x.preferenze.filter((_, k) => k !== i) } : x)))} aria-label={`Cancella la preferenza: ${p}`}>×</button></li>
            ))}
          </ul>
          <form onSubmit={(e) => {
            e.preventDefault();
            const t = (nota[c.nome] ?? "").trim();
            if (!t) return;
            salva(clienti.map((x) => (x.nome === c.nome ? { ...x, preferenze: [...x.preferenze, t.slice(0, 160)] } : x)));
            setNota({ ...nota, [c.nome]: "" });
          }}>
            <input value={nota[c.nome] ?? ""} maxLength={160} onChange={(e) => setNota({ ...nota, [c.nome]: e.target.value })} placeholder="Aggiungi una preferenza (es. mai il rosso)" aria-label={`Nuova preferenza per ${c.nome}`} />
            <button type="submit" className="tasto piccolo scuro" disabled={!(nota[c.nome] ?? "").trim()}>Aggiungi</button>
          </form>
          <LoghiCliente c={c} salva={(loghi) => salva(clienti.map((x) => (x.nome === c.nome ? { ...x, loghi } : x)))} />
        </div>
      ))}
      <form className="cliente-nuovo" onSubmit={(e) => {
        e.preventDefault();
        const n = nuovo.trim();
        if (!n || clienti.some((c) => c.nome.toLowerCase() === n.toLowerCase())) return;
        salva([...clienti, { nome: n, preferenze: [], loghi: [] }]);
        setNuovo("");
      }}>
        <input value={nuovo} maxLength={60} onChange={(e) => setNuovo(e.target.value)} placeholder="Nome di un nuovo cliente" aria-label="Nome di un nuovo cliente" />
        <button type="submit" className="tasto piccolo scuro" disabled={!nuovo.trim()}>Aggiungi cliente</button>
      </form>
    </section>
  );
}

function RigaBrano({ b, generi, aperto }: { b: Brano; generi: string[]; aperto: boolean }) {
  const [conferma, setConferma] = useState(false);
  return (
    <li className="brano-libreria">
      <div className="brano-riga">
        <Ascolta id={b.id} titolo={b.titolo} />
        <CampoBrano valore={b.titolo} etichetta="Titolo" vuotoNo salva={(titolo) => void modificaBrano(b.id, { titolo })} />
        <select value={b.genere} aria-label="Genere" onChange={(e) => void modificaBrano(b.id, { genere: e.target.value as Brano["genere"] })}>
          {generi.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <span className="brano-dati" title={b.ritmoSicuro ? "Battute al minuto misurate" : "Battito non chiaro: i tagli non si agganciano a questo brano"}>{tempo(Math.round(b.secondi * 30), 30).slice(0, 5)} · {b.ritmoSicuro ? `${Math.round(b.bpm)} bpm` : "ritmo incerto"}</span>
      </div>
      <div className="brano-riga">
        <span className={b.licenza.trim() ? "bollino ok" : "bollino manca"}>{b.licenza.trim() ? "Licenza" : "Manca la licenza"}</span>
        <CampoBrano valore={b.licenza} etichetta="Licenza" segnaposto="Da dove viene e perché puoi usarlo (es. abbonamento Artlist, 2026)" salva={(licenza) => void modificaBrano(b.id, { licenza })} />
        {aperto && <button className="tasto piccolo scuro" onClick={() => void usaBrano(b.id)} title="Mette questo brano nel video aperto">Usa nel video</button>}
        {conferma
          ? <button className="tasto piccolo pericolo" onClick={() => void rimuoviBrano(b.id)} onBlur={() => setConferma(false)} autoFocus>Togli davvero</button>
          : <button className="tasto-icona" onClick={() => setConferma(true)} title="Togli dalla libreria (il tuo file originale resta dov'è)" aria-label={`Togli ${b.titolo} dalla libreria`}><Icona nome="cestino" misura={14} /></button>}
      </div>
    </li>
  );
}

function Musica() {
  const musica = useStato((s) => s.musica);
  const aperto = useStato((s) => s.progetto !== null);
  const [attesa, setAttesa] = useState(false);
  useEffect(() => { void caricaMusica(); }, []); // ogni volta che apro le impostazioni: l'elenco vero, com'e' adesso
  const brani = musica?.brani ?? [];
  const senza = brani.filter((b) => !b.licenza.trim()).length;
  return (
    <section>
      <h3>Musica</h3>
      <p>Solo i tuoi brani. L'app li copia nella sua cartella, misura il ritmo e li propone prima di montare. Scrivi per ognuno la licenza: un brano senza diritti può far bloccare un'inserzione.</p>
      {brani.length === 0 && <p className="tenue">Nessun brano. Aggiungi file mp3, wav, m4a o aac che hai il diritto di usare.</p>}
      <ul className="libreria-musica">{brani.map((b) => <RigaBrano key={b.id} b={b} generi={musica?.generi ?? []} aperto={aperto} />)}</ul>
      <div className="musica-azioni">
        <button className="tasto piccolo principale" disabled={attesa} onClick={() => { setAttesa(true); void aggiungiBrani().finally(() => setAttesa(false)); }}><Icona nome="piu" misura={14} /> {attesa ? "Leggo i brani…" : "Aggiungi brani"}</button>
        {aperto && <button className="tasto piccolo scuro" onClick={() => void tagliSulRitmo()} title="Sposta i tagli tra le scene sulla battuta più vicina della musica del video">Tagli sul ritmo</button>}
        {senza > 0 && <span className="tenue">{senza === 1 ? "1 brano senza licenza" : `${senza} brani senza licenza`}</span>}
      </div>
    </section>
  );
}

export function Impostazioni() {
  const aperte = useStato((s) => s.impostazioniAperte);
  const pronto = useStato((s) => s.agente !== null);
  const finestra = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = finestra.current;
    if (!el) return;
    if (aperte && !el.open) el.showModal();
    if (!aperte && el.open) el.close();
  }, [aperte]);
  return (
    <dialog ref={finestra} className="impostazioni" aria-label="Impostazioni" onClose={() => useStato.setState({ impostazioniAperte: false })}
      onPointerDown={(e) => { if (e.target === e.currentTarget) useStato.setState({ impostazioniAperte: false }); }}>
      {aperte && (
        <div className="impostazioni-dentro">
          <header>
            <h2>Impostazioni</h2>
            <button className="tasto-icona" onClick={() => useStato.setState({ impostazioniAperte: false })} aria-label="Chiudi le impostazioni">×</button>
          </header>
          <Chiave />
          <Higgsfield />
          <Musica />
          {pronto && <><Spesa /><Lavoro /><Clienti /></>}
        </div>
      )}
    </dialog>
  );
}
