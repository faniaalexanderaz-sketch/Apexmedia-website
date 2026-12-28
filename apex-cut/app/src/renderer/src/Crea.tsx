// La schermata che si apre: scrivo un'idea, scelgo durata, voce e cliente, premo un tasto e mi ritrovo il reel.
// Tutto il resto (timeline, pannelli, progetti) sta dietro «Modifica a mano».
import { useEffect, useRef, useState } from "react";
import type { GenereVoce, StatoCrea } from "../../motore/crea";
import { Icona } from "./Icona";
import { crea, scegliClip, useStato } from "./stato";

const ESEMPIO = "due palestre nella stessa via, una ha la fila, l'altra è vuota, perché?";
const DURATE = [15, 20, 30] as const;
const crediti = (x: number): string => (Math.round(x * 100) / 100).toLocaleString("it-IT", { maximumFractionDigits: 2 });
function tempo(s: number): string {
  if (s < 60) return `${s < 10 ? s.toLocaleString("it-IT", { maximumFractionDigits: 1 }) : Math.round(s)} s`;
  return `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`;
}

function Testa({ s }: { s: StatoCrea | null }) {
  return (
    <header className="inizio-testa">
      <span className="marchio">APEX CUT</span>
      <span className="marchio-sotto">Apex Media</span>
      <span className="spazio" />
      <button className="tasto chiaro piccolo" data-prova="le-mie-clip" onClick={() => useStato.setState({ clipAperte: true })}><Icona nome="video" misura={14} /> Le mie clip{s ? ` (${s.clip.length})` : ""}</button>
      <button className="tasto chiaro piccolo" data-prova="a-mano" onClick={() => useStato.setState({ manuale: true })}><Icona nome="forbici" misura={14} /> Modifica a mano</button>
      <button className="tasto chiaro piccolo" onClick={() => useStato.setState({ impostazioniAperte: true })}><Icona nome="ingranaggio" misura={14} /> Impostazioni</button>
    </header>
  );
}

/** Il campo grande e le tre scelte. */
function Idea({ s }: { s: StatoCrea }) {
  const chiave = useStato((x) => x.chiave);
  const [idea, setIdea] = useState(s.richiesta?.idea ?? "");
  const [durata, setDurata] = useState<15 | 20 | 30>(s.richiesta?.durata ?? 20);
  const [voce, setVoce] = useState<GenereVoce>(s.richiesta?.voce ?? "uomo");
  const [cliente, setCliente] = useState(s.richiesta?.cliente ?? "");
  const [parto, setParto] = useState(false);
  const scelto = s.clienti.includes(cliente) ? cliente : s.clienti.find((c) => /^apex/i.test(c)) ?? s.clienti[0] ?? "Apex Media";
  const apri = (): void => useStato.setState({ impostazioniAperte: true });
  const mancano: { testo: string; tasto: string; fai: () => void }[] = [];
  if (chiave && !chiave.presente) mancano.push({ testo: "Manca la chiave di Claude: serve per scrivere il testo e scegliere le scene.", tasto: "Inseriscila nelle Impostazioni", fai: apri });
  if (!s.voci.collegato) mancano.push({ testo: "Higgsfield non è collegato: serve per la voce.", tasto: "Collegalo nelle Impostazioni", fai: apri });
  if (s.clip.length === 0) mancano.push({ testo: "Non hai ancora clip in archivio: persone su fondo verde e luoghi.", tasto: "Aggiungi le tue clip", fai: () => useStato.setState({ clipAperte: true }) });
  const voci = [...s.voci.elenco].sort((a, b) => Number(b.sua) - Number(a.sua) || a.nome.localeCompare(b.nome));

  async function vai() {
    if (!idea.trim() || parto) return;
    setParto(true);
    await crea({ tipo: "crea.vai", idea: idea.trim(), durata, voce, cliente: scelto });
    setParto(false);
  }

  return (
    <section className="inizio-crea crea-idea">
      <label htmlFor="campo-idea" className="inizio-domanda">Di cosa parla il video?</label>
      <form onSubmit={(e) => { e.preventDefault(); void vai(); }}>
        <textarea id="campo-idea" className="campo-grande" rows={2} autoFocus maxLength={600} value={idea} onChange={(e) => setIdea(e.target.value)} placeholder={ESEMPIO}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void vai(); } }} />
        <div className="inizio-scelte">
          <fieldset>
            <legend>Durata</legend>
            <div className="pasticche">
              {DURATE.map((d) => <button type="button" key={d} className={d === durata ? "pasticca attiva" : "pasticca"} aria-pressed={d === durata} onClick={() => setDurata(d)}>{d} secondi</button>)}
            </div>
          </fieldset>
          <fieldset>
            <legend>Voce</legend>
            <div className="pasticche">
              {(["uomo", "donna"] as const).map((v) => <button type="button" key={v} className={v === voce ? "pasticca attiva" : "pasticca"} aria-pressed={v === voce} onClick={() => setVoce(v)}>{v === "uomo" ? "Uomo" : "Donna"}</button>)}
              {voci.length > 0 && (
                <select className="crea-voce" aria-label={`Quale voce da ${voce}`} value={s.voci[voce] ?? ""} onChange={(e) => void crea({ tipo: "crea.scelte", voci: voce === "uomo" ? { uomo: e.target.value || null } : { donna: e.target.value || null } })}>
                  <option value="">scelgo io la voce</option>
                  {voci.map((v) => <option key={v.id} value={v.id}>{v.nome}{v.sua ? " (tua)" : ""}</option>)}
                </select>
              )}
            </div>
          </fieldset>
          <fieldset>
            <legend>Cliente</legend>
            <div className="pasticche">
              {s.clienti.map((c) => <button type="button" key={c} className={c === scelto ? "pasticca attiva" : "pasticca"} aria-pressed={c === scelto} onClick={() => setCliente(c)}>{c}</button>)}
            </div>
          </fieldset>
        </div>
        <div className="inizio-azioni">
          <button type="submit" className="tasto principale crea-vai" data-prova="crea-il-video" disabled={!idea.trim() || parto || !s.pronto}>Crea il video</button>
        </div>
      </form>
      {!s.pronto && s.manca && <p className="inizio-nota errore">{s.manca}</p>}
      {mancano.map((m) => <p key={m.testo} className="inizio-nota">{m.testo} <button className="collegamento" onClick={m.fai}>{m.tasto}</button></p>)}
    </section>
  );
}

/** Il conto prima di spendere: niente parte senza il mio clic. */
function Costo({ s }: { s: StatoCrea }) {
  const p = s.preventivo!;
  return (
    <div className="crea-costo" role="group" aria-label="Costo su Higgsfield">
      <h2>Costa {crediti(p.costo)} crediti</h2>
      <ul>
        {p.voce && <li><span>Voce «{p.voce}»</span><b>{crediti(p.costoVoce)}</b></li>}
        {p.clip.length > 0 && <li><span>{p.clip.length === 1 ? "1 clip nuova" : `${p.clip.length} clip nuove`} da 3 secondi</span><b>{crediti(p.costoClip * p.clip.length)}</b></li>}
        {p.clip.map((c, i) => <li key={i} className="crea-costo-clip"><span>{c.tipo}: {c.descrizione}</span></li>)}
      </ul>
      <p className="crea-saldo">Hai {crediti(p.saldo)} crediti. Dopo te ne restano <b>{crediti(p.dopo)}</b>.</p>
      {!p.bastano && <p className="crea-manca">I crediti non bastano. {p.riducibile ? "Con «Riduci il costo» uso solo le tue clip e paghi solo la voce." : "Ricarica su Higgsfield e riprova."}</p>}
      <div className="crea-azioni">
        <button className="tasto principale" data-prova="genera" disabled={!p.bastano} onClick={() => void crea({ tipo: "crea.conferma" })}>Genera</button>
        {p.riducibile && <button className="tasto chiaro" data-prova="riduci" onClick={() => void crea({ tipo: "crea.riduci" })}>Riduci il costo</button>}
        <button className="tasto chiaro" onClick={() => void crea({ tipo: "crea.annulla" })}>Modifica</button>
      </div>
    </div>
  );
}

/** Una sola pagina di avanzamento: i passi in chiaro e i fotogrammi che compaiono man mano. */
function Avanzamento({ s }: { s: StatoCrea }) {
  return (
    <section className="crea-lavoro" aria-live="polite">
      <p className="crea-cosa">«{s.richiesta?.idea}»</p>
      <ol className="crea-passi">
        {s.passi.filter((p) => p.stato !== "saltato").map((p) => (
          <li key={p.id} className={`crea-passo ${p.stato}`}>
            <i aria-hidden="true">{p.stato === "fatto" ? "✓" : ""}</i>
            <span>{p.testo}</span>
            {p.secondi !== null && <small>{tempo(p.secondi)}</small>}
          </li>
        ))}
      </ol>
      {s.fase === "costo" && s.preventivo ? <Costo s={s} /> : (
        <>
          <span className="barra crea-barra"><i style={{ width: `${Math.round(s.parte * 100)}%` }} /></span>
          <p className="crea-messaggio">{s.messaggio || "…"}</p>
        </>
      )}
      {s.scene.length > 0 && (
        <ul className="crea-scene" aria-label="Scene pronte">
          {s.scene.map((x) => <li key={x.n}>{x.miniatura ? <img src={`${s.indirizzo}mini/${x.miniatura}`} alt={`Scena ${x.n}`} /> : <span aria-hidden="true" />}</li>)}
        </ul>
      )}
      {s.fase !== "costo" && <div className="crea-azioni"><button className="tasto chiaro piccolo" onClick={() => void crea({ tipo: "crea.annulla" })}>Annulla</button></div>}
    </section>
  );
}

/** Il video parte da solo, con tre tasti: Scarica, Cambia qualcosa, Rifai. */
function Risultato({ s }: { s: StatoCrea }) {
  const v = s.video!;
  const [cambio, setCambio] = useState(false);
  const [testo, setTesto] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const punto = useRef(0);
  const origine = `${s.indirizzo}${v.finale ?? v.anteprima ?? ""}`;
  // quando arriva la versione in alta qualita' il video continua dal punto in cui era
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const riparti = (): void => { if (punto.current > 0 && punto.current < el.duration) el.currentTime = punto.current; void el.play().catch(() => { /* parte al primo clic */ }); };
    el.addEventListener("loadedmetadata", riparti, { once: true });
    return () => { punto.current = el.currentTime; el.removeEventListener("loadedmetadata", riparti); };
  }, [origine]);
  const t = s.tempi;
  const tempi = [t.scrittura !== null ? `testo e scene ${tempo(t.scrittura)}` : "", t.cambio !== null ? `modifica ${tempo(t.cambio)}` : "", t.anteprima !== null ? `anteprima ${tempo(t.anteprima)}` : "",
    t.finale !== null ? `video finale ${tempo(t.finale)}` : ""].filter(Boolean);

  return (
    <section className="crea-fatto">
      <div className="crea-video">
        <video ref={video} key="video" src={origine} autoPlay loop controls playsInline data-prova="video-fatto" />
      </div>
      <div className="crea-lato">
        <h1>Il tuo reel</h1>
        <p className="crea-info">{Math.round(v.durata)} secondi · {v.scene} scene · {v.modelli} modelli diversi</p>
        <div className="crea-tre">
          <button className="tasto principale" data-prova="scarica" onClick={() => void crea({ tipo: "crea.scarica" })} disabled={s.scaricaDopo}><Icona nome="esporta" misura={15} /> {s.scaricaDopo ? "Scarico appena è pronto…" : "Scarica"}</button>
          <button className="tasto chiaro" data-prova="cambia" aria-expanded={cambio} onClick={() => setCambio(!cambio)}>Cambia qualcosa</button>
          <button className="tasto chiaro" data-prova="rifai" onClick={() => void crea({ tipo: "crea.rifai" })}>Rifai</button>
        </div>
        {cambio && (
          <form className="crea-cambio" onSubmit={(e) => { e.preventDefault(); if (testo.trim()) void crea({ tipo: "crea.cambia", testo: testo.trim() }).then((ok) => { if (ok) { setTesto(""); setCambio(false); } }); }}>
            <input autoFocus id="campo-cambio" value={testo} maxLength={600} onChange={(e) => setTesto(e.target.value)} aria-label="Che cosa vuoi cambiare" placeholder="la terza scena più corta · cambia la parola grande · musica più forte" />
            <button type="submit" className="tasto principale piccolo" disabled={!testo.trim()}>Applica</button>
          </form>
        )}
        {s.finale.stato === "in corso" && <p className="crea-riga"><span className="barra"><i style={{ width: `${Math.round(s.finale.parte * 100)}%` }} /></span>Stai guardando l'anteprima. Preparo il video in alta qualità: {Math.round(s.finale.parte * 100)}%</p>}
        {s.finale.stato === "pronto" && <p className="crea-riga pronto">Video in alta qualità pronto (1080×1920).</p>}
        {s.finale.stato === "errore" && <p className="crea-riga errore">Il video in alta qualità non è riuscito: premi «Rifai».</p>}
        {s.finale.stato === "no" && <p className="crea-riga">Stai guardando l'anteprima. Con «Scarica» preparo il video in alta qualità.</p>}
        {s.scaricato && <p className="crea-riga pronto">Scaricato nella cartella Download. <button className="collegamento" onClick={() => void window.apex.mostraNelFinder(s.scaricato!)}>Mostra nel Finder</button></p>}
        {tempi.length > 0 && <p className="crea-tempi">Tempi veri: {tempi.join(" · ")}{t.higgsfield !== null ? `. A parte, Higgsfield: ${tempo(t.higgsfield)}` : ""}.</p>}
        {s.avvisi.length > 0 && <ul className="crea-avvisi">{s.avvisi.map((a, i) => <li key={i}>{a}</li>)}</ul>}
        <p className="crea-ia">Quando lo pubblichi attiva «Contenuto generato dall'IA»: la voce è sintetica.</p>
        <button className="collegamento" data-prova="nuovo-video" onClick={() => void crea({ tipo: "crea.nuovo" })}>Nuovo video</button>
      </div>
    </section>
  );
}

function Errore({ s }: { s: StatoCrea }) {
  const e = s.errore;
  return (
    <section className="crea-lavoro" role="alert">
      <p className="crea-cosa">«{s.richiesta?.idea}»</p>
      <div className="crea-costo errore">
        <h2>{e?.messaggio ?? "Qualcosa è andato storto."}</h2>
        {e?.cosaFare && <p>{e.cosaFare}</p>}
        <div className="crea-azioni">
          {e?.riprendi
            ? <button className="tasto principale" data-prova="riprendi" onClick={() => void crea({ tipo: "crea.riprendi" })}>Riprendi</button>
            : s.richiesta && <button className="tasto principale" onClick={() => void crea({ tipo: "crea.vai", ...s.richiesta! })}>Riprova</button>}
          <button className="tasto chiaro" onClick={() => void crea({ tipo: "crea.annulla" })}>Torna all'idea</button>
        </div>
      </div>
    </section>
  );
}

/** L'archivio delle clip: le aggiungo una volta e restano. Qui anche i limiti dei crediti. */
function Clip({ s }: { s: StatoCrea }) {
  const aperte = useStato((x) => x.clipAperte);
  const finestra = useRef<HTMLDialogElement>(null);
  const [carico, setCarico] = useState(false);
  useEffect(() => {
    const el = finestra.current;
    if (!el) return;
    if (aperte && !el.open) el.showModal();
    if (!aperte && el.open) el.close();
  }, [aperte]);
  const chiudi = (): void => useStato.setState({ clipAperte: false });
  const numero = (campo: "soglia" | "perVideo" | "perMese", valore: string): void => { const n = Number(valore.replace(",", ".")); if (Number.isFinite(n) && n >= 0) void crea({ tipo: "crea.scelte", ...(campo === "soglia" ? { soglia: n } : campo === "perVideo" ? { perVideo: n } : { perMese: n }) }); };
  return (
    <dialog ref={finestra} className="crea-clip" aria-label="Le mie clip" onClose={chiudi}>
      <header>
        <h2>Le mie clip</h2>
        <button className="tasto principale piccolo" data-prova="aggiungi-clip" disabled={carico} onClick={() => { setCarico(true); void scegliClip().finally(() => setCarico(false)); }}><Icona nome="piu" misura={14} /> {carico ? "Aggiungo…" : "Aggiungi clip"}</button>
        <button className="tasto-icona" onClick={chiudi} aria-label="Chiudi">×</button>
      </header>
      <p className="tenue">Persone e oggetti su fondo verde, luoghi a tutto schermo. Le clip si copiano qui una volta e restano: l'agente le usa prima di generarne di nuove. La descrizione gli serve per scegliere quella giusta.</p>
      {s.clip.length === 0 ? <p className="crea-vuoto">Ancora nessuna clip. Premi «Aggiungi clip» e scegli i tuoi video.</p> : (
        <ul className="crea-griglia">
          {s.clip.map((c) => (
            <li key={c.id}>
              {c.miniatura ? <img src={`${s.indirizzo}clip/${c.id}.jpg`} alt="" /> : <span className="crea-senza" />}
              <select value={c.tipo} aria-label={`Tipo di ${c.id}`} onChange={(e) => void crea({ tipo: "crea.clip.modifica", id: c.id, genere: e.target.value as "persona" | "oggetto" | "luogo" })}>
                <option value="persona">Persona</option><option value="oggetto">Oggetto</option><option value="luogo">Luogo</option>
              </select>
              <textarea rows={3} defaultValue={c.descrizione} key={c.descrizione} maxLength={160} aria-label={`Che cosa si vede in ${c.id}`} placeholder="Che cosa si vede: chi, che gesto, che emozione"
                onBlur={(e) => { if (e.target.value.trim() !== c.descrizione) void crea({ tipo: "crea.clip.modifica", id: c.id, descrizione: e.target.value }); }} />
              <div className="crea-piede"><small>{c.secondi.toLocaleString("it-IT", { maximumFractionDigits: 1 })} s{c.origine === "generata" ? " · generata" : ""}</small>
                <button className="tasto-icona" onClick={() => void crea({ tipo: "crea.clip.togli", id: c.id })} title="Togli dall'archivio (il tuo file originale resta dov'è)" aria-label={`Togli ${c.id} dall'archivio`}><Icona nome="cestino" misura={14} /></button></div>
            </li>
          ))}
        </ul>
      )}
      <section className="crea-limiti">
        <h3>Crediti Higgsfield</h3>
        <label>Non chiedermi conferma sotto <input type="number" min={0} step={0.5} defaultValue={s.crediti.soglia} onBlur={(e) => numero("soglia", e.target.value)} /> crediti <small>(0 = chiedi sempre)</small></label>
        <label>Massimo per video <input type="number" min={0} step={1} defaultValue={s.crediti.perVideo} onBlur={(e) => numero("perVideo", e.target.value)} /> <small>(0 = nessun tetto)</small></label>
        <label>Massimo al mese <input type="number" min={0} step={1} defaultValue={s.crediti.perMese} onBlur={(e) => numero("perMese", e.target.value)} /> <small>spesi questo mese dall'app: {crediti(s.crediti.spesiNelMese)}</small></label>
      </section>
    </dialog>
  );
}

export function Crea() {
  const s = useStato((x) => x.crea);
  return (
    <main className="inizio crea" data-fase={s?.fase ?? "carico"}>
      <Testa s={s} />
      {!s && <p className="inizio-nota">Un attimo…</p>}
      {s?.fase === "fermo" && <Idea s={s} />}
      {s && (s.fase === "scrivo" || s.fase === "costo" || s.fase === "genero" || s.fase === "disegno") && <Avanzamento s={s} />}
      {s?.fase === "fatto" && s.video && <Risultato s={s} />}
      {s?.fase === "errore" && <Errore s={s} />}
      {s && <Clip s={s} />}
    </main>
  );
}
