// Il pannello della voce: leggo la frase a schermo e la registro. Ogni frase si rifà da sola.
import { useEffect, useMemo, useRef, useState } from "react";
import { frasiDaLeggere } from "../../agente/voce";
import { Icona } from "./Icona";
import { avvisa, salvaVoce, togliVoce, useStato } from "./stato";

const secondi = (s: number): string => `${s.toFixed(1).replace(".", ",")} s`;

function Riascolta({ indirizzo, parola }: { indirizzo: string; parola: string }) {
  const [suona, setSuona] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => { audio.current?.pause(); audio.current = null; }, [indirizzo]);
  function premi() {
    if (suona) { audio.current?.pause(); return; }
    document.querySelectorAll("audio").forEach((a) => a.pause());
    audio.current ??= Object.assign(new Audio(indirizzo), { onpause: () => setSuona(false), onplay: () => setSuona(true), onended: () => setSuona(false) });
    audio.current.currentTime = 0;
    void audio.current.play().catch(() => setSuona(false));
  }
  return <button type="button" className="tasto piccolo scuro" onClick={premi} aria-label={suona ? `Ferma la voce di ${parola}` : `Ascolta la voce di ${parola}`}><Icona nome={suona ? "pausa" : "riproduci"} misura={12} pieno /> {suona ? "Ferma" : "Ascolta"}</button>;
}

/** Quello che serve per una registrazione in corso: microfono, registratore e misuratore del volume. */
interface Presa { flusso: MediaStream; registratore: MediaRecorder; pezzi: Blob[]; contesto: AudioContext; analisi: AnalyserNode }

export function Voce() {
  const aperta = useStato((s) => s.voceAperta);
  const doc = useStato((s) => s.progetto?.doc);
  const anteprima = useStato((s) => s.progetto?.anteprima);
  const finestra = useRef<HTMLDialogElement>(null);
  const frasi = useMemo(() => (doc ? frasiDaLeggere(doc) : []), [doc]);
  const fps = doc?.impostazioni.fps ?? 30;
  const originali = anteprima ? new URL("originali/", anteprima).href : null; // i file del progetto, serviti solo in locale
  const [inCorso, setInCorso] = useState<string | null>(null); // la scena che sto registrando
  const [salvo, setSalvo] = useState<string | null>(null); // la scena la cui registrazione sto salvando
  const [tempo, setTempo] = useState(0);
  const [livello, setLivello] = useState(0);
  const [nota, setNota] = useState<{ scena: string; testo: string } | null>(null);
  const [negato, setNegato] = useState(false);
  const presa = useRef<Presa | null>(null);
  const giro = useRef(0);

  useEffect(() => {
    const el = finestra.current;
    if (!el) return;
    if (aperta && !el.open) el.showModal();
    if (!aperta && el.open) el.close();
  }, [aperta]);

  function spegni(): void {
    cancelAnimationFrame(giro.current);
    const p = presa.current;
    presa.current = null;
    if (!p) return;
    p.flusso.getTracks().forEach((t) => t.stop()); // il microfono si spegne appena finisce la frase
    void p.contesto.close();
  }
  useEffect(() => () => spegni(), []);
  function chiudi(): void {
    if (presa.current) { presa.current.registratore.onstop = null; if (presa.current.registratore.state !== "inactive") presa.current.registratore.stop(); }
    spegni();
    setInCorso(null);
    useStato.setState({ voceAperta: false });
  }

  async function registra(scena: string): Promise<void> {
    if (inCorso || salvo) return;
    setNota(null);
    document.querySelectorAll("audio").forEach((a) => a.pause());
    let flusso: MediaStream;
    try {
      flusso = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true, channelCount: 1 } });
    } catch {
      setNegato(true);
      return;
    }
    setNegato(false);
    const registratore = new MediaRecorder(flusso, { mimeType: "audio/webm;codecs=opus", audioBitsPerSecond: 128000 });
    const contesto = new AudioContext();
    const analisi = contesto.createAnalyser();
    analisi.fftSize = 1024;
    contesto.createMediaStreamSource(flusso).connect(analisi);
    const p: Presa = { flusso, registratore, pezzi: [], contesto, analisi };
    presa.current = p;
    registratore.ondataavailable = (e) => { if (e.data.size) p.pezzi.push(e.data); };
    registratore.onstop = () => void finita(scena, p);
    registratore.start();
    const partenza = performance.now(), campioni = new Uint8Array(analisi.fftSize);
    const misura = (): void => {
      analisi.getByteTimeDomainData(campioni);
      let picco = 0;
      for (const c of campioni) picco = Math.max(picco, Math.abs(c - 128) / 128);
      setLivello(picco);
      setTempo((performance.now() - partenza) / 1000);
      if (performance.now() - partenza > 90000) return ferma(); // una frase non dura un minuto e mezzo: mi fermo da solo
      giro.current = requestAnimationFrame(misura);
    };
    setTempo(0); setLivello(0); setInCorso(scena);
    giro.current = requestAnimationFrame(misura);
  }

  function ferma(): void {
    const p = presa.current;
    if (p && p.registratore.state !== "inactive") p.registratore.stop();
  }

  async function finita(scena: string, p: Presa): Promise<void> {
    spegni();
    setInCorso(null);
    setSalvo(scena);
    try {
      const audio = new Uint8Array(await new Blob(p.pezzi, { type: "audio/webm" }).arrayBuffer());
      if (!audio.byteLength) return avvisa("La registrazione è vuota.", "Riprova: premi Registra, leggi la frase, poi Ferma.");
      const r = await salvaVoce(scena, audio);
      if (r) setNota({ scena, testo: r.allungata ? `Registrata: ${secondi(r.secondi)}. La scena è stata allungata per farci stare la frase.` : `Registrata: ${secondi(r.secondi)}.` });
    } finally {
      setSalvo(null);
    }
  }

  // Spazio ferma la registrazione: le mani restano libere dal mouse
  useEffect(() => {
    if (!inCorso) return;
    const tasto = (e: KeyboardEvent): void => { if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); e.stopPropagation(); ferma(); } };
    window.addEventListener("keydown", tasto, true);
    return () => window.removeEventListener("keydown", tasto, true);
  }, [inCorso]);

  const registrate = frasi.filter((f) => f.voce).length;
  const corrente = frasi.find((f) => f.scena === inCorso);
  return (
    <dialog ref={finestra} className="voce" aria-label="Voce" onClose={chiudi} onCancel={(e) => { if (inCorso) { e.preventDefault(); ferma(); } }}
      onPointerDown={(e) => { if (e.target === e.currentTarget && !inCorso) chiudi(); }}>
      {aperta && (
        <div className="voce-dentro">
          <header>
            <div>
              <h2>Voce</h2>
              <p>Leggi la frase a schermo e registrala. Ogni frase si rifà da sola. {frasi.length ? `${registrate} su ${frasi.length} registrate.` : ""}</p>
            </div>
            <button className="tasto-icona" onClick={chiudi} disabled={!!inCorso} aria-label="Chiudi la voce">×</button>
          </header>
          {negato && (
            <p className="voce-avviso" role="alert">Apex Cut non può usare il microfono. Sul Mac apri Impostazioni di Sistema → Privacy e sicurezza → Microfono, attiva Apex Cut e riprova.</p>
          )}
          {corrente ? (
            <div className="voce-leggio" aria-live="polite">
              <span className="voce-rosso"><i /> Sto registrando · {secondi(tempo)}</span>
              <p className="voce-frase-grande">{corrente.frase}</p>
              <div className="voce-livello" role="meter" aria-label="Volume del microfono" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(livello * 100)}><i style={{ width: `${Math.min(100, Math.round(livello * 140))}%` }} /></div>
              <button className="tasto principale" autoFocus onClick={ferma}>Ferma <kbd>Spazio</kbd></button>
            </div>
          ) : frasi.length === 0 ? (
            <p className="voce-vuoto">Il video non ha ancora scene. Crea prima il video, poi torna qui a registrare la voce.</p>
          ) : (
            <ol className="voce-elenco">
              {frasi.map((f, i) => (
                <li key={f.scena} className={f.voce ? "voce-riga fatta" : "voce-riga"}>
                  <span className="voce-numero">{i + 1}</span>
                  <div className="voce-testo">
                    <span className="voce-parola">{f.parola}</span>
                    <p>{f.frase}</p>
                    <span className="voce-stato">
                      {salvo === f.scena ? "Pulisco e salvo la registrazione…" : nota?.scena === f.scena ? nota.testo : f.voce ? `Registrata: ${secondi(f.voce.durata / fps)}` : "Da registrare"}
                    </span>
                  </div>
                  <div className="voce-tasti">
                    {f.voce && originali && <Riascolta indirizzo={`${originali}${f.voce.media}.wav`} parola={f.parola} />}
                    <button className={f.voce ? "tasto piccolo scuro" : "tasto piccolo principale"} disabled={!!salvo} onClick={() => void registra(f.scena)} aria-label={f.voce ? `Rifai la frase ${i + 1}` : `Registra la frase ${i + 1}`}>
                      <Icona nome="microfono" misura={13} /> {f.voce ? "Rifai" : "Registra"}
                    </button>
                    {f.voce && <button className="tasto-icona" disabled={!!salvo} onClick={() => void togliVoce(f.scena)} aria-label={`Togli la voce dalla frase ${i + 1}`} title="Togli la voce da questa frase"><Icona nome="cestino" misura={14} /></button>}
                  </div>
                </li>
              ))}
            </ol>
          )}
          {!corrente && frasi.length > 0 && (
            <footer>
              <span>La voce viene pulita da sola (rumore, volume, sibilanti) e la musica si abbassa quando parli.</span>
              <button className="tasto piccolo scuro" disabled={!registrate || !!salvo} onClick={() => void togliVoce(null)}>Nessuna voce</button>
            </footer>
          )}
        </div>
      )}
    </dialog>
  );
}
