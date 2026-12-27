// Il pannello del parlato: leggo quello che e' stato detto, correggo le parole, taglio dal testo.
// Il testo della trascrizione e' sempre e solo testo: qui viene mostrato, mai eseguito.
import { useEffect, useMemo, useRef, useState } from "react";
import { NOMI_RITMI, RITMI, comandiTaglio, pezziDi, presente, proposte, rimetti, sulVideo, trattiSulVideo, trattoDelleParole, unisci, type Proposta, type Ritmo } from "../../core/parlato";
import type { StatoParlato } from "../../core/protocollo";
import { STILI_SOTTOTITOLI, type Sottotitoli } from "../../core/schema";
import { ASPETTI, cartelli, sottotitoliPredefiniti } from "../../core/sottotitoli";
import { Icona } from "./Icona";
import { annullaLavoro, avvisa, comando, nuovoGruppo, parlatoImposta, parlatoScarica, parlatoStato, parlatoTrascrivi, scriviSrt, useStato, vaiAlPunto } from "./stato";

const sec = (ms: number): string => `${(ms / 1000).toFixed(1).replace(".", ",")} s`;
const NOMI_MOTIVI: Record<Proposta["motivo"], string> = { pausa: "pause", esitazione: "esitazioni", ripetizione: "ripetizioni", "falsa partenza": "false partenze" };

/** La scheda dei sottotitoli: si accendono, si sceglie lo stile e si esporta il file SRT. */
function SchedaSottotitoli({ media }: { media: string }) {
  const doc = useStato((s) => s.progetto!.doc);
  const fotogramma = useStato((s) => s.fotogramma);
  const s = doc.sottotitoli?.media === media ? doc.sottotitoli : null;
  const lista = useMemo(() => cartelli(doc), [doc]);
  const [srt, setSrt] = useState<string | null>(null);
  const ultimo = useRef<{ campo: string; gruppo: string }>({ campo: "", gruppo: "" });

  /** Ogni ritocco allo stesso comando (trascinare un cursore, provare gli stili) sta in un solo Annulla. */
  function cambia(campo: string, modifica: Partial<Sottotitoli>): void {
    if (ultimo.current.campo !== campo) ultimo.current = { campo, gruppo: nuovoGruppo() };
    void comando({ tipo: "imposta_sottotitoli", sottotitoli: { ...(s ?? sottotitoliPredefiniti(media)), ...modifica } }, ultimo.current.gruppo);
  }
  async function accendi(si: boolean): Promise<void> {
    ultimo.current = { campo: "", gruppo: "" };
    const nuovi = si ? sottotitoliPredefiniti(media) : null;
    if ((await comando({ tipo: "imposta_sottotitoli", sottotitoli: nuovi })) === null || !nuovi) return;
    // porto la testina su un cartello, cosi' si vede subito come stanno
    const c = cartelli({ ...doc, sottotitoli: nuovi });
    if (c.length && !c.some((x) => fotogramma >= x.da && fotogramma < x.a)) vaiAlPunto(null, Math.round((c[0]!.da + c[0]!.a) / 2));
  }

  return (
    <div className="sottotitoli">
      <label className="riga-spunta"><input type="checkbox" checked={!!s} onChange={(e) => void accendi(e.target.checked)} /> Mostra i sottotitoli nel video</label>
      {s && (
        <>
          <div className="sottotitoli-stili" role="radiogroup" aria-label="Stile dei sottotitoli">
            {STILI_SOTTOTITOLI.map((st) => (
              <button key={st} role="radio" aria-checked={s.stile === st} className={s.stile === st ? "stile scelto" : "stile"}
                onClick={() => cambia("stile", { stile: st, maiuscole: ASPETTI[st].maiuscole })}>{ASPETTI[st].nome}</button>
            ))}
          </div>
          <div className="sottotitoli-riga">
            <span>Righe</span>
            <div className="interruttore" role="group" aria-label="Righe">
              <button aria-pressed={s.righe === 1} onClick={() => cambia("righe", { righe: 1 })}>Una</button>
              <button aria-pressed={s.righe === 2} onClick={() => cambia("righe", { righe: 2 })}>Due</button>
            </div>
            <label className="riga-spunta"><input type="checkbox" checked={s.maiuscole} onChange={(e) => cambia("maiuscole", { maiuscole: e.target.checked })} /> MAIUSCOLE</label>
          </div>
          <label className="campo"><span>Altezza nel video</span>
            <input type="range" min={0.1} max={0.9} step={0.01} value={s.posizione} aria-label="Altezza nel video" onChange={(e) => cambia("posizione", { posizione: Number(e.target.value) })} />
          </label>
          <label className="campo"><span>Grandezza</span>
            <input type="range" min={0.6} max={1.6} step={0.05} value={s.grandezza} aria-label="Grandezza" onChange={(e) => cambia("grandezza", { grandezza: Number(e.target.value) })} />
          </label>
          <div className="sottotitoli-riga">
            <label className="colore"><input type="color" value={s.colore} onChange={(e) => cambia("colore", { colore: e.target.value.toUpperCase() })} /> Testo</label>
            <label className="colore"><input type="color" value={s.accento} onChange={(e) => cambia("accento", { accento: e.target.value.toUpperCase() })} /> Parola che si sente</label>
          </div>
          <p className="parlato-nota">{lista.length} cartelli. Seguono da soli i tagli e le correzioni. Per nasconderli senza perderli usa l'occhio della traccia Sottotitoli.</p>
        </>
      )}
      <div className="sottotitoli-riga">
        <button className="tasto piccolo scuro" onClick={() => void scriviSrt(media).then((r) => { if (r) { setSrt(r.percorso); avvisa(`File SRT scritto: ${r.cartelli} cartelli.`, "Lo trovi nella cartella delle esportazioni del progetto.", "info"); } })}>Esporta il file SRT</button>
        {srt && <button className="tasto piccolo scuro" onClick={() => void window.apex.mostraNelFinder(srt)}><Icona nome="cartella" misura={14} /> Mostra nel Finder</button>}
      </div>
      <p className="parlato-nota">Con i sottotitoli accesi, il file SRT viene scritto anche accanto a ogni video esportato.</p>
    </div>
  );
}

export function Parlato() {
  const aperto = useStato((s) => s.parlatoAperto);
  const doc = useStato((s) => s.progetto?.doc);
  const lavori = useStato((s) => s.lavori);
  const fotogramma = useStato((s) => s.fotogramma);
  const [stato, setStato] = useState<StatoParlato | null>(null);
  const [scelto, setScelto] = useState<string | null>(null);
  const [ritmo, setRitmo] = useState<Ritmo>("serrato");
  const [esclusi, setEsclusi] = useState<ReadonlySet<string>>(new Set());
  const [scelta, setScelta] = useState<[number, number] | null>(null); // parole scelte (indici)
  const [correggo, setCorreggo] = useState<number | null>(null);
  const [dizionario, setDizionario] = useState("");
  const [scheda, setScheda] = useState<"testo" | "sottotitoli">("testo");
  const campo = useRef<HTMLInputElement>(null);

  // i file con del parlato: video con audio, e audio messi sulla traccia Voce (non le frasi registrate scena per scena)
  const file = useMemo(() => {
    if (!doc) return [];
    const voce = new Set(doc.tracce.filter((t) => t.tipo === "voce").map((t) => t.id));
    const usati = new Set(Object.values(doc.clip).filter((c) => c.sorgente && voce.has(c.traccia) && !c.segue).map((c) => c.sorgente!.media));
    return Object.values(doc.media).filter((m) => m.haAudio && (m.tipo === "video" || usati.has(m.id)));
  }, [doc]);
  const media = file.find((m) => m.id === scelto) ?? file[0] ?? null;
  const fps = doc?.impostazioni.fps ?? 30;
  const parole = media?.trascrizione?.parole ?? null;
  const pezzi = useMemo(() => (doc && media ? pezziDi(doc, media.id) : []), [doc, media]);
  const fineFile = media ? (media.durata / fps) * 1000 : 0;
  const ciSono = useMemo(() => (parole ? parole.map((p) => presente(pezzi, p, fps)) : []), [parole, pezzi, fps]);

  const aggiorna = (): void => { void parlatoStato().then((s) => { if (s) { setStato(s); setDizionario(s.dizionario.join(", ")); } }); };
  const lavoro = lavori.filter((l) => l.tipo === "trascrizione" || l.tipo === "modello").at(-1);
  const occupato = !!lavoro && (lavoro.stato === "in corso" || lavoro.stato === "in coda");
  useEffect(() => { if (aperto) aggiorna(); }, [aperto, lavoro?.stato]);
  useEffect(() => { setScelta(null); setCorreggo(null); setEsclusi(new Set()); }, [media?.id, parole]);
  useEffect(() => { if (correggo !== null) campo.current?.select(); }, [correggo]);

  // le proposte valgono solo su quello che si sente ancora: un tratto gia' tagliato non si ripropone
  const tutte = useMemo(() => (parole ? proposte(parole, ritmo, fineFile) : []), [parole, ritmo, fineFile]);
  const vive = useMemo(() => tutte.filter((p) => trattiSulVideo(pezzi, p.da, p.a, fps).length > 0), [tutte, pezzi, fps]);
  const chiave = (p: Proposta): string => `${p.motivo}:${p.da}:${p.a}`;
  const attive = vive.filter((p) => !esclusi.has(chiave(p)));
  const motivoDi = useMemo(() => {
    const m = new Map<number, Proposta>();
    for (const p of vive) if (p.parole) for (let i = p.parole[0]; i <= p.parole[1]; i++) m.set(i, p);
    return m;
  }, [vive]);
  const risparmio = unisci(attive.map((p) => [p.da, p.a] as const)).flatMap(([da, a]) => trattiSulVideo(pezzi, da, a, fps)).reduce((s, [x, y]) => s + (y - x), 0) / fps;

  // la parola che si sente adesso
  const adesso = useMemo(() => {
    if (!parole) return -1;
    // l'ultima parola gia' cominciata, finche' non e' finita (nelle pause non resta accesa)
    let trovata = -1;
    for (let i = 0; i < parole.length; i++) {
      if (!ciSono[i]) continue;
      const da = sulVideo(pezzi, parole[i]!.da, fps);
      if (da === null || Math.round(da) > fotogramma) continue;
      const a = sulVideo(pezzi, Math.max(parole[i]!.da, parole[i]!.a - 1), fps) ?? da;
      trovata = fotogramma <= Math.round(a) ? i : -1;
    }
    return trovata;
  }, [parole, ciSono, pezzi, fps, fotogramma]);

  if (!aperto || !doc) return null;
  // la coda vuota: dopo i tagli il parlato finisce prima del video (succede quando il progetto e' nato piu' lungo del girato)
  const fineClip = doc ? Object.values(doc.clip).reduce((m, c) => Math.max(m, c.inizio + c.durata), 0) : 0;
  const coda = doc && fineClip > 0 ? doc.impostazioni.durata - fineClip : 0;
  const chiudi = (): void => useStato.setState({ parlatoAperto: false });

  /** Toglie dal video dei tratti di sorgente (ms), dal fondo verso l'inizio, in un solo Annulla. */
  async function taglia(tratti: ReadonlyArray<readonly [number, number]>): Promise<void> {
    if (!doc || !media) return;
    const gruppo = nuovoGruppo();
    for (const c of comandiTaglio(doc, media.id, tratti)) if ((await comando(c, gruppo)) === null) return;
  }

  async function tagliaScelte(): Promise<void> {
    if (!parole || !scelta) return;
    await taglia([trattoDelleParole(parole, scelta[0], scelta[1], fineFile)]);
    setScelta(null);
  }

  async function rimettiParola(i: number): Promise<void> {
    if (!doc || !media || !parole) return;
    const cmd = rimetti(doc, media.id, (parole[i]!.da + parole[i]!.a) / 2);
    if (!cmd) return;
    const gruppo = nuovoGruppo();
    for (const c of cmd) if ((await comando(c, gruppo)) === null) return;
  }

  function clic(i: number, e: React.MouseEvent): void {
    if (!parole) return;
    if (e.shiftKey && scelta) { setScelta([Math.min(scelta[0], i), Math.max(scelta[1], i)]); return; }
    setScelta([i, i]);
    const f = sulVideo(pezzi, parole[i]!.da, fps);
    if (f !== null) vaiAlPunto(null, f);
  }

  async function salvaCorrezione(i: number, testo: string): Promise<void> {
    setCorreggo(null);
    const t = testo.trim();
    if (!media || !parole || !t || t === parole[i]!.t) return;
    await comando({ tipo: "correggi_parola", media: media.id, indice: i, testo: t });
  }

  const modello = stato?.modelli[stato.modello];
  const tagliate = ciSono.filter((c) => !c).length;

  return (
    <aside className="parlato" aria-label="Parlato">
      <header>
        <div>
          <h2>Parlato</h2>
          <p>{parole ? "Clic su una parola per andarci. Maiusc+clic per sceglierne più d'una. Doppio clic per correggerla." : "Trascrivo il parlato sul Mac: niente va in rete."}</p>
        </div>
        <button className="tasto-icona" onClick={chiudi} aria-label="Chiudi"><Icona nome="chiudi" misura={16} /></button>
      </header>

      {file.length === 0 && <p className="parlato-vuoto">In questo progetto non c'è ancora un video con del parlato. Importalo dalla Libreria e mettilo nella timeline.</p>}
      {file.length > 1 && (
        <label className="campo"><span>File</span>
          <select value={media?.id ?? ""} onChange={(e) => setScelto(e.target.value)}>{file.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}</select>
        </label>
      )}

      {media && !parole && stato && (
        <div className="parlato-prepara">
          {!stato.whisper && <p className="voce-avviso">Manca il programma di trascrizione. Apri il Terminale, scrivi <code>brew install whisper-cpp</code> e poi torna qui.</p>}
          <div className="parlato-modelli" role="radiogroup" aria-label="Modello">
            {(["veloce", "preciso"] as const).map((q) => {
              const m = stato.modelli[q];
              return (
                <label key={q} className={stato.modello === q ? "parlato-modello scelto" : "parlato-modello"}>
                  <input type="radio" name="modello" checked={stato.modello === q} onChange={() => void parlatoImposta({ modello: q }).then((s) => s && setStato(s))} />
                  <strong>{m.nome}</strong>
                  <span>{q === "veloce" ? "Per lavorare subito." : "Sbaglia meno parole, ci mette di più."}</span>
                  <span className="parlato-nota">{m.pronto ? "Sul computer" : `Da scaricare: ${m.megabyte} MB`} · {m.secondiPerMinuto ? `qui ${m.secondiPerMinuto} s per ogni minuto di parlato` : "tempo non ancora misurato qui"}</span>
                </label>
              );
            })}
          </div>
          <label className="campo"><span>Dizionario personale</span>
            <input value={dizionario} placeholder="Apex Media, nomi dei clienti, termini tecnici" onChange={(e) => setDizionario(e.target.value)}
              onBlur={() => void parlatoImposta({ dizionario: dizionario.split(",").map((d) => d.trim()).filter(Boolean).slice(0, 200) }).then((s) => s && setStato(s))} />
          </label>
          <p className="parlato-nota">Nomi e termini separati da virgole: aiutano a scriverli giusti.</p>
          {occupato ? (
            <div className="parlato-lavoro">
              <span>{lavoro!.tipo === "modello" ? "Scarico il modello" : "Trascrivo"}… {Math.round(lavoro!.avanzamento * 100)}%</span>
              <span className="barra"><i style={{ width: `${lavoro!.avanzamento * 100}%` }} /></span>
              <button className="tasto piccolo scuro" onClick={() => void annullaLavoro(lavoro!.id)}>Ferma</button>
            </div>
          ) : modello && !modello.pronto ? (
            <button className="tasto principale" onClick={() => void parlatoScarica(stato.modello)}>Scarica il modello ({modello.megabyte} MB)</button>
          ) : (
            <button className="tasto principale" disabled={!stato.whisper} onClick={() => void parlatoTrascrivi(media.id)}>Trascrivi</button>
          )}
          {lavoro?.stato === "errore" && lavoro.messaggio && <p className="voce-avviso">{lavoro.messaggio}</p>}
        </div>
      )}

      {media && parole && (
        <div className="interruttore parlato-schede" role="tablist" aria-label="Cosa vuoi fare">
          <button role="tab" aria-selected={scheda === "testo"} aria-pressed={scheda === "testo"} onClick={() => setScheda("testo")}>Testo e tagli</button>
          <button role="tab" aria-selected={scheda === "sottotitoli"} aria-pressed={scheda === "sottotitoli"} onClick={() => setScheda("sottotitoli")}>Sottotitoli</button>
        </div>
      )}
      {media && parole && scheda === "sottotitoli" && <SchedaSottotitoli media={media.id} />}

      {media && parole && scheda === "testo" && (
        <>
          <div className="parlato-pulizia">
            <label className="campo"><span>Ritmo</span>
              <select value={ritmo} onChange={(e) => { setRitmo(e.target.value as Ritmo); setEsclusi(new Set()); }}>{RITMI.map((r) => <option key={r} value={r}>{NOMI_RITMI[r]}</option>)}</select>
            </label>
            <button className="tasto principale piccolo" disabled={attive.length === 0} onClick={() => void taglia(attive.map((p) => [p.da, p.a] as const))}>
              {attive.length ? `Pulisci: ${attive.length} tagli, −${risparmio.toFixed(1).replace(".", ",")} s` : "Niente da pulire"}
            </button>
          </div>
          {vive.length > 0 && (
            <ul className="parlato-proposte" aria-label="Tagli proposti">
              {vive.map((p) => (
                <li key={chiave(p)}>
                  <label>
                    <input type="checkbox" checked={!esclusi.has(chiave(p))} onChange={(e) => { const n = new Set(esclusi); if (e.target.checked) n.delete(chiave(p)); else n.add(chiave(p)); setEsclusi(n); }} />
                    <span className={`parlato-motivo m-${p.motivo.replace(" ", "-")}`}>{NOMI_MOTIVI[p.motivo]}</span>
                    <span className="parlato-cosa">{p.testo}</span>
                    <span className="parlato-nota">{sec(p.a - p.da)}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}

          {coda > doc.impostazioni.fps / 2 && (
            <div className="parlato-coda" role="status">
              <span>Dopo l'ultima clip restano {sec((coda / doc.impostazioni.fps) * 1000)} vuoti: verrebbero esportati.</span>
              <button className="tasto piccolo scuro" onClick={() => void comando({ tipo: "imposta_progetto", modifiche: { durata: fineClip } }, nuovoGruppo())}>Fai finire il video qui</button>
            </div>
          )}

          <div className="parlato-testo" role="group" aria-label="Trascrizione">
            {parole.map((p, i) => {
              const proposta = motivoDi.get(i);
              const classi = ["parola", ciSono[i] ? "" : "tagliata", proposta && ciSono[i] && !esclusi.has(chiave(proposta)) ? "proposta" : "", scelta && i >= scelta[0] && i <= scelta[1] ? "scelta" : "", i === adesso ? "adesso" : ""].filter(Boolean).join(" ");
              if (correggo === i) {
                return <input key={i} ref={campo} className="parola-campo" defaultValue={p.t} maxLength={80} size={Math.max(3, p.t.length)}
                  onBlur={(e) => void salvaCorrezione(i, e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); else if (e.key === "Escape") setCorreggo(null); e.stopPropagation(); }} />;
              }
              return <button key={i} className={classi} onClick={(e) => clic(i, e)} onDoubleClick={() => setCorreggo(i)} title={ciSono[i] ? undefined : "Tagliata: sceglila e premi «Rimetti»"}>{p.t}</button>;
            })}
          </div>

          <footer>
            {scelta ? (
              <>
                <span className="parlato-nota">{scelta[1] - scelta[0] + 1} {scelta[1] === scelta[0] ? "parola scelta" : "parole scelte"}</span>
                {ciSono.slice(scelta[0], scelta[1] + 1).some(Boolean)
                  ? <button className="tasto piccolo scuro" onClick={() => void tagliaScelte()}><Icona nome="forbici" misura={14} /> Taglia dal video</button>
                  : <button className="tasto piccolo scuro" onClick={() => void rimettiParola(scelta[0])}>Rimetti nel video</button>}
              </>
            ) : (
              <span className="parlato-nota">{parole.length} parole{tagliate ? ` · ${tagliate} tagliate (restano recuperabili)` : ""}</span>
            )}
            <button className="tasto piccolo scuro" disabled={occupato || !stato?.whisper} onClick={() => { if (media) void parlatoTrascrivi(media.id).then((ok) => ok && avvisa("Rifaccio la trascrizione.", "Le correzioni a mano verranno sostituite; con Annulla tornano.", "info")); }}>Rifai</button>
          </footer>
        </>
      )}
    </aside>
  );
}
