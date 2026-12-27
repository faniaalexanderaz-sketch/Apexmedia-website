// Il pannello del parlato: leggo quello che e' stato detto, correggo le parole, taglio dal testo.
// Il testo della trascrizione e' sempre e solo testo: qui viene mostrato, mai eseguito.
import { useEffect, useMemo, useRef, useState } from "react";
import { NOMI_RITMI, RITMI, pezziDi, presente, proposte, rimetti, sulVideo, trattiSulVideo, trattoDelleParole, unisci, type Proposta, type Ritmo } from "../../core/parlato";
import type { StatoParlato } from "../../core/protocollo";
import { Icona } from "./Icona";
import { annullaLavoro, avvisa, comando, nuovoGruppo, parlatoImposta, parlatoScarica, parlatoStato, parlatoTrascrivi, useStato, vaiAlPunto } from "./stato";

const sec = (ms: number): string => `${(ms / 1000).toFixed(1).replace(".", ",")} s`;
const NOMI_MOTIVI: Record<Proposta["motivo"], string> = { pausa: "pause", esitazione: "esitazioni", ripetizione: "ripetizioni", "falsa partenza": "false partenze" };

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
  const chiudi = (): void => useStato.setState({ parlatoAperto: false });

  /** Toglie dal video dei tratti di sorgente (ms), dal fondo verso l'inizio, in un solo Annulla. */
  async function taglia(tratti: ReadonlyArray<readonly [number, number]>): Promise<void> {
    if (!doc || !media) return;
    const sulTempo = unisci(tratti).flatMap(([da, a]) => trattiSulVideo(pezziDi(doc, media.id), da, a, fps)).sort((x, y) => y[0] - x[0]);
    if (!sulTempo.length) return;
    const gruppo = nuovoGruppo();
    for (const [da, a] of sulTempo) if ((await comando({ tipo: "togli_tratto", da, a }, gruppo)) === null) return;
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
