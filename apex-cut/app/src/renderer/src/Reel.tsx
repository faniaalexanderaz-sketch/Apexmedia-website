// Il reel fatto col motore nuovo: testo, voce, clip e musica da una parte, il video finito dall'altra.
import { useEffect, useRef, useState } from "react";
import { chiediFilm, film, leggiFilm, leggiHiggsfield, scegliPerReel, useStato } from "./stato";
import type { Preventivo, Voce } from "../../motore/higgsfield";

const ESEMPIO = "Stessa via.\nStessa pizza.\nQuesta è *piena*.\nQuesta è *vuota*.\n*Perché?*";

export function Reel() {
  const s = useStato((x) => x.film);
  const [testo, setTesto] = useState<string | null>(null);
  const [vedi, setVedi] = useState<string | null>(null);
  const salvataggio = useRef<number | null>(null);
  useEffect(() => { void leggiFilm(); void leggiHiggsfield(); }, []);
  // voce generata: elenco delle voci dell'account, preventivo, e si genera solo dopo il clic
  const collegato = useStato((x) => x.higgsfield?.collegato === true);
  const [voci, setVoci] = useState<Voce[] | null>(null);
  const [voce, setVoce] = useState<string>(() => window.localStorage.getItem("apex-voce") ?? "");
  const [costo, setCosto] = useState<Preventivo | null>(null);
  const [faVoce, setFaVoce] = useState<"" | "costo" | "genera">("");
  useEffect(() => {
    if (!collegato) return;
    void chiediFilm<Voce[]>({ tipo: "film.voci" }).then((v) => { if (v) { setVoci(v); setVoce((ora) => (v.some((x) => x.id === ora) ? ora : v[0]?.id ?? "")); } });
  }, [collegato]);
  const chiediCosto = async (): Promise<void> => {
    if (salvataggio.current) window.clearTimeout(salvataggio.current);
    setFaVoce("costo");
    await film({ tipo: "film.scrivi", testo: testo ?? "" });
    window.localStorage.setItem("apex-voce", voce);
    setCosto(await chiediFilm<Preventivo>({ tipo: "film.voce.preventivo", voce }));
    setFaVoce("");
  };
  const generaVoce = async (): Promise<void> => {
    if (!costo) return;
    setFaVoce("genera");
    await film({ tipo: "film.voce.genera", preventivo: costo.id });
    setCosto(null); setFaVoce("");
  };
  useEffect(() => { if (s && testo === null) setTesto(s.bozza.testo); }, [s, testo]);
  // appena un reel e' finito lo faccio vedere
  const finito = s?.lavoro.stato === "finito" ? s.lavoro.risultato : null;
  useEffect(() => { if (finito) setVedi(finito); }, [finito]);

  const [idea, setIdea] = useState("");
  // quando il copione arriva (o cambia per conto suo) lo ricarico nel campo del testo
  const faseAuto = s?.auto.fase;
  useEffect(() => { if (faseAuto === "conto") setTesto((t) => (salvataggio.current ? t : null)); }, [faseAuto]);
  if (!s) return <main className="reel"><p className="reel-nota">Carico…</p></main>;
  const a = s.auto, occupato = a.fase === "scrivo" || a.fase === "conto" || a.fase === "genero";
  const b = s.bozza, l = s.lavoro, lavora = l.stato === "in corso";
  const scrivi = (t: string): void => {
    setTesto(t);
    if (salvataggio.current) window.clearTimeout(salvataggio.current);
    salvataggio.current = window.setTimeout(() => void film({ tipo: "film.scrivi", testo: t }), 400);
  };
  const crea = async (anteprima: boolean): Promise<void> => {
    if (salvataggio.current) window.clearTimeout(salvataggio.current);
    await film({ tipo: "film.scrivi", testo: testo ?? "" });
    await film({ tipo: "film.crea", anteprima });
  };
  const righe = (testo ?? "").split("\n").filter((r) => r.trim()).length;
  const persone = b.clip.filter((c) => c.tipo === "persona").length, ambienti = b.clip.length - persone;
  const puo = s.pronto && !lavora && righe > 0 && b.clip.length > 0;

  return (
    <main className="reel" data-prova="reel">
      <header className="reel-testa">
        <button className="tasto piccolo scuro" onClick={() => useStato.setState({ reelAperto: false })}>← Indietro</button>
        <h1>Crea un reel</h1>
        <span className="spazio" />
        <button className="tasto piccolo scuro" onClick={() => useStato.setState({ impostazioniAperte: true })}>Impostazioni</button>
      </header>
      {s.manca && <p className="reel-nota errore" role="alert">{s.manca}</p>}
      <div className="reel-corpo">
        <section className="reel-sinistra">
          <div className="reel-auto" data-prova="reel-auto">
            <label className="reel-etichetta" htmlFor="reel-idea">Che video vuoi? <small>scrivilo come lo diresti a voce (per dettare sul Mac: premi due volte il tasto fn). Testo, voce, immagini e montaggio li faccio io.</small></label>
            <textarea id="reel-idea" data-prova="reel-idea" className="reel-idea" value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="Es. Un video che spiega perché un locale con belle foto su Google lavora più di uno bravo ma invisibile" maxLength={2000} disabled={a.fase !== "fermo" && a.fase !== "errore" && a.fase !== "pronto"} />
            <div className="reel-riga">
              {voci && voci.length > 0 && (
                <select className="reel-scelta" aria-label="Voce" value={voce} disabled={occupato} onChange={(e) => { setVoce(e.target.value); window.localStorage.setItem("apex-voce", e.target.value); }}>
                  {voci.map((v) => <option key={v.id} value={v.id}>{v.sua ? "★ " : ""}{v.nome}</option>)}
                </select>
              )}
              {a.fase === "pronto" && a.preventivo ? (
                <>
                  <button className="tasto principale" data-prova="reel-auto-vai" disabled={a.preventivo.dopo < 0} onClick={() => void film({ tipo: "film.auto.vai" })}>Genera e monta · {a.preventivo.costo} crediti</button>
                  <button className="tasto scuro" onClick={() => void film({ tipo: "film.auto.annulla" })}>Annulla</button>
                </>
              ) : occupato ? (
                <>
                  <span className="reel-costo" role="status" data-prova="reel-auto-passo">{a.messaggio}</span>
                  <button className="tasto piccolo scuro" onClick={() => void film({ tipo: "film.auto.annulla" })}>Annulla</button>
                </>
              ) : (
                <button className="tasto principale" data-prova="reel-auto-prepara" disabled={!collegato || !voce || idea.trim().length < 5 || lavora || !s.pronto} onClick={() => { window.localStorage.setItem("apex-voce", voce); if (salvataggio.current) window.clearTimeout(salvataggio.current); salvataggio.current = null; void film({ tipo: "film.auto.prepara", idea: idea.trim(), voce }); }}>Prepara il video</button>
              )}
            </div>
            {a.fase === "pronto" && a.preventivo && (
              <p className="reel-nota" data-prova="reel-auto-costo">{a.preventivo.richiesta}. Hai {a.preventivo.saldo} crediti, dopo ne restano {a.preventivo.dopo}. Il testo è qui sotto: puoi correggerlo prima di generare.{a.preventivo.dopo < 0 ? " Non bastano: ricarica su Higgsfield." : ""}</p>
            )}
            {a.fase === "errore" && <p className="reel-nota errore" role="alert" data-prova="reel-auto-errore">{a.errore} {a.cosaFare}</p>}
            {!collegato && <p className="reel-nota">Serve Higgsfield collegato (Impostazioni → Higgsfield → Collega) e la chiave di Claude (Impostazioni).</p>}
          </div>

          <label className="reel-etichetta" htmlFor="reel-testo">Oppure a mano · 1. Il testo della voce <small>una frase per riga · metti tra *asterischi* la parola che deve comparire gigante</small></label>
          <textarea id="reel-testo" data-prova="reel-testo" value={testo ?? ""} onChange={(e) => scrivi(e.target.value)} placeholder={ESEMPIO} maxLength={6000} spellCheck={false} />

          <div className="reel-etichetta">2. La voce <small>la registrazione dello stesso testo: le pause le stringo io</small></div>
          <div className="reel-riga">
            {b.voce ? <span className="reel-file">{b.voce}<button aria-label="Togli la voce" onClick={() => void film({ tipo: "film.togli", cosa: "voce" })}>×</button></span> : <span className="reel-vuoto">Nessuna voce: il reel esce senza parlato</span>}
            <button className="tasto piccolo scuro" data-prova="reel-voce" onClick={() => void scegliPerReel("voce")}>{b.voce ? "Cambia" : "Scegli la voce"}</button>
          </div>

          {collegato && voci && voci.length > 0 ? (
            <div className="reel-riga">
              <select className="reel-scelta" data-prova="reel-voci" value={voce} disabled={faVoce !== ""} onChange={(e) => { setVoce(e.target.value); setCosto(null); }}>
                {voci.map((v) => <option key={v.id} value={v.id}>{v.sua ? "★ " : ""}{v.nome}</option>)}
              </select>
              {costo ? (
                <>
                  <span className="reel-costo" data-prova="reel-costo">Costa {costo.costo} crediti · ne restano {costo.dopo}</span>
                  <button className="tasto piccolo principale" data-prova="reel-voce-genera" disabled={faVoce !== "" || costo.dopo < 0} onClick={() => void generaVoce()}>{faVoce === "genera" ? "Genero la voce…" : "Genera"}</button>
                  <button className="tasto piccolo scuro" disabled={faVoce !== ""} onClick={() => setCosto(null)}>Annulla</button>
                </>
              ) : (
                <button className="tasto piccolo scuro" data-prova="reel-voce-costo" disabled={faVoce !== "" || righe === 0 || !voce} onClick={() => void chiediCosto()}>{faVoce === "costo" ? "Calcolo il costo…" : "Genera la voce dal testo"}</button>
              )}
            </div>
          ) : (
            <p className="reel-nota">{collegato ? "Carico le tue voci…" : "Per far leggere il testo alla tua voce: Impostazioni → Higgsfield → Collega."}</p>
          )}

          <div className="reel-etichetta">3. Le clip <small>{persone} su fondo verde · {ambienti} a tutto schermo · ne servono almeno 6 per un reel di 20 secondi</small></div>
          <div className="reel-riga">
            <button className="tasto piccolo scuro" data-prova="reel-persone" onClick={() => void scegliPerReel("persone")}>+ Persone e oggetti su verde</button>
            <button className="tasto piccolo scuro" data-prova="reel-ambienti" onClick={() => void scegliPerReel("ambienti")}>+ Ambienti a tutto schermo</button>
          </div>
          {b.clip.length > 0 && (
            <ul className="reel-clip">
              {b.clip.map((c, i) => (
                <li key={c.nome + i}>
                  <span className="reel-nome" title={c.nome}>{c.nome}</span>
                  <button className={c.tipo === "persona" ? "pasticca attiva" : "pasticca"} onClick={() => void film({ tipo: "film.genere", indice: i, genere: "persona" })}>Su verde</button>
                  <button className={c.tipo === "ambiente" ? "pasticca attiva" : "pasticca"} onClick={() => void film({ tipo: "film.genere", indice: i, genere: "ambiente" })}>Tutto schermo</button>
                  <button className="tasto-icona" aria-label={`Togli ${c.nome}`} onClick={() => void film({ tipo: "film.togli", cosa: "clip", indice: i })}>×</button>
                </li>
              ))}
            </ul>
          )}

          <div className="reel-etichetta">4. Musica e marchio <small>facoltativi</small></div>
          <div className="reel-riga">
            {b.musica ? <span className="reel-file">{b.musica}<button aria-label="Togli la musica" onClick={() => void film({ tipo: "film.togli", cosa: "musica" })}>×</button></span> : null}
            <button className="tasto piccolo scuro" onClick={() => void scegliPerReel("musica")}>{b.musica ? "Cambia musica" : "Scegli la musica"}</button>
            {b.logo ? <span className="reel-file">{b.logo}<button aria-label="Togli il logo" onClick={() => void film({ tipo: "film.togli", cosa: "logo" })}>×</button></span> : null}
            <button className="tasto piccolo scuro" onClick={() => void scegliPerReel("logo")}>{b.logo ? "Cambia logo" : "Scegli il logo (PNG)"}</button>
          </div>
          <div className="reel-riga">
            <label className="reel-campo">Scritta accanto al logo<input value={b.marchio} maxLength={24} onChange={(e) => void film({ tipo: "film.scrivi", marchio: e.target.value })} /></label>
            <label className="reel-campo">Parola di chiusura<input value={b.chiusura} maxLength={22} placeholder="es. APEX MEDIA" onChange={(e) => void film({ tipo: "film.scrivi", chiusura: e.target.value })} /></label>
          </div>

          <div className="reel-azioni">
            {lavora ? (
              <>
                <div className="reel-avanza" role="status"><span className="barra"><i style={{ width: `${Math.round(l.parte * 100)}%` }} /></span><span data-prova="reel-passo">{l.testo}</span></div>
                <button className="tasto scuro" onClick={() => void film({ tipo: "film.annulla" })}>Annulla</button>
              </>
            ) : (
              <>
                <button className="tasto principale" data-prova="reel-crea" disabled={!puo} onClick={() => void crea(false)}>Crea il reel</button>
                <button className="tasto scuro" data-prova="reel-anteprima" disabled={!puo} onClick={() => void crea(true)}>Anteprima veloce</button>
              </>
            )}
          </div>
          {!lavora && b.clip.length === 0 && <p className="reel-nota">Senza clip non parto: non sostituisco persone e luoghi con forme disegnate.</p>}
          {l.stato === "errore" && <p className="reel-nota errore" role="alert" data-prova="reel-errore">{l.errore}</p>}
          {l.stato === "finito" && (
            <p className="reel-nota" data-prova="reel-fatto">Fatto in {l.secondi} secondi: {l.durata?.toFixed(1)} s di video, {l.inquadrature} inquadrature{l.anteprima ? " (anteprima a metà risoluzione)" : ""}.</p>
          )}
          {l.avvisi.map((a, i) => <p key={i} className="reel-nota avvertenza">{a}</p>)}
        </section>

        <section className="reel-destra">
          {vedi ? (
            <>
              <video key={vedi} data-prova="reel-video" src={s.indirizzo + encodeURIComponent(vedi)} controls autoPlay loop playsInline />
              <button className="tasto piccolo scuro" onClick={() => void window.apex.mostraNelFinder(`${s.cartella}/${vedi}`)}>Mostra il file</button>
            </>
          ) : <div className="reel-schermo-vuoto">Il reel compare qui</div>}
          {s.fatti.length > 0 && (
            <ul className="reel-fatti">
              {s.fatti.map((f) => (
                <li key={f.nome}><button className={f.nome === vedi ? "attivo" : ""} onClick={() => setVedi(f.nome)}>{f.nome.replace(/\.mp4$/, "")}<small>{f.megabyte} MB</small></button></li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
