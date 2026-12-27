// Anteprima: la stessa pagina che viene esportata, mostrata dentro il lettore di HyperFrames.
// A ogni modifica la pagina nuova si carica dietro quella vecchia e la sostituisce solo quando e' pronta: niente lampi.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icona } from "./Icona";
import { regia, riproduciOPausa, useStato, vaiA } from "./stato";
import { tempo } from "./util";

interface Lettore extends HTMLElement {
  play(): void; pause(): void; seek(t: number): void;
  readonly currentTime: number; readonly paused: boolean; readonly ready: boolean;
}

export function Anteprima() {
  const url = useStato((s) => s.progetto!.anteprima);
  const imp = useStato((s) => s.progetto!.doc.impostazioni);
  const fotogramma = useStato((s) => s.fotogramma);
  const inRiproduzione = useStato((s) => s.inRiproduzione);
  const palco = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLDivElement>(null);
  const attivo = useRef<Lettore | null>(null);
  const inArrivo = useRef<Lettore | null>(null);
  const [misura, setMisura] = useState({ l: 0, a: 0 });
  const [carica, setCarica] = useState(true);
  const fps = imp.fps;

  // la tela occupa tutto lo spazio che c'e', mantenendo le proporzioni del video
  useLayoutEffect(() => {
    const el = palco.current!;
    const calcola = () => {
      const r = el.getBoundingClientRect();
      const scala = Math.min((r.width - 24) / imp.larghezza, (r.height - 24) / imp.altezza);
      setMisura({ l: Math.max(40, Math.floor(imp.larghezza * scala)), a: Math.max(40, Math.floor(imp.altezza * scala)) });
    };
    calcola();
    const oss = new ResizeObserver(calcola);
    oss.observe(el);
    return () => oss.disconnect();
  }, [imp.larghezza, imp.altezza]);

  // pagina nuova: si prepara nascosta, poi prende il posto di quella vecchia
  useEffect(() => {
    const contenitore = tela.current!;
    inArrivo.current?.remove();
    const nuovo = document.createElement("hyperframes-player") as Lettore;
    nuovo.setAttribute("src", url);
    nuovo.setAttribute("width", String(imp.larghezza));
    nuovo.setAttribute("height", String(imp.altezza));
    nuovo.setAttribute("assets-loading-ui", "none");
    nuovo.setAttribute("disable-click-to-play", "");
    nuovo.className = "lettore in-arrivo";
    inArrivo.current = nuovo;
    let vivo = true;
    const pronto = () => {
      if (!vivo || inArrivo.current !== nuovo) return;
      const s = useStato.getState();
      nuovo.seek(s.fotogramma / fps);
      window.setTimeout(() => {
        if (!vivo || inArrivo.current !== nuovo) return;
        const vecchio = attivo.current;
        const suonava = vecchio ? !vecchio.paused : false;
        vecchio?.pause();
        attivo.current = nuovo;
        inArrivo.current = null;
        nuovo.className = "lettore";
        vecchio?.remove();
        setCarica(false);
        if (suonava) nuovo.play();
      }, 120);
    };
    nuovo.addEventListener("ready", pronto, { once: true });
    contenitore.appendChild(nuovo);
    if (nuovo.ready) pronto();
    return () => { vivo = false; };
  }, [url, imp.larghezza, imp.altezza, fps]);

  useEffect(() => () => { attivo.current?.pause(); attivo.current?.remove(); inArrivo.current?.remove(); attivo.current = null; inArrivo.current = null; }, []);

  // la regia: unico modo in cui il resto della finestra muove l'anteprima
  useEffect(() => {
    // Subito dopo una pausa il lettore puo' perdere un piccolo spostamento: poco dopo ripeto la richiesta,
    // cosi' il fotogramma mostrato e' sempre quello scritto nell'orologio.
    let assesta = 0;
    const fissa = () => {
      window.clearTimeout(assesta);
      assesta = window.setTimeout(() => { if (!useStato.getState().inRiproduzione) attivo.current?.seek(useStato.getState().fotogramma / fps); }, 260);
    };
    regia.vai = (f) => { attivo.current?.seek(f / fps); fissa(); };
    regia.riproduci = () => {
      const l = attivo.current;
      if (!l) return;
      window.clearTimeout(assesta);
      const s = useStato.getState();
      if (s.fotogramma >= imp.durata - 1) { l.seek(0); useStato.setState({ fotogramma: 0 }); }
      l.play();
      useStato.setState({ inRiproduzione: true });
    };
    regia.pausa = () => {
      const l = attivo.current;
      if (l && !l.paused) {
        l.pause();
        const f = Math.max(0, Math.min(imp.durata - 1, Math.round(l.currentTime * fps)));
        useStato.setState({ fotogramma: f });
        l.seek(f / fps);
        fissa();
      }
      useStato.setState({ inRiproduzione: false });
    };
    return () => { window.clearTimeout(assesta); regia.vai = () => {}; regia.riproduci = () => {}; regia.pausa = () => {}; };
  }, [fps, imp.durata]);

  // durante la riproduzione il tempo lo detta il lettore
  useEffect(() => {
    if (!inRiproduzione) return;
    let giro = 0;
    const passo = () => {
      const l = attivo.current;
      if (l) {
        const f = Math.min(imp.durata - 1, Math.round(l.currentTime * fps));
        if (f !== useStato.getState().fotogramma) useStato.setState({ fotogramma: f });
        if (l.paused || f >= imp.durata - 1) { regia.pausa(); useStato.setState({ inRiproduzione: false }); return; }
      }
      giro = requestAnimationFrame(passo);
    };
    giro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(giro);
  }, [inRiproduzione, fps, imp.durata]);

  return (
    <section className="anteprima" aria-label="Anteprima">
      <div className="palco" ref={palco}>
        <div className="tela" ref={tela} style={{ width: misura.l, height: misura.a }} data-carica={carica ? "si" : "no"} />
      </div>
      <div className="trasporto">
        <button className="tasto-icona" onClick={() => vaiA(fotogramma - 1)} title="Fotogramma indietro (←)" aria-label="Fotogramma indietro"><Icona nome="indietro" /></button>
        <button className="tasto-tondo" onClick={riproduciOPausa} title="Riproduci o ferma (Spazio)" aria-label={inRiproduzione ? "Ferma" : "Riproduci"}>
          <Icona nome={inRiproduzione ? "pausa" : "riproduci"} misura={18} pieno />
        </button>
        <button className="tasto-icona" onClick={() => vaiA(fotogramma + 1)} title="Fotogramma avanti (→)" aria-label="Fotogramma avanti"><Icona nome="avanti" /></button>
        <span className="orologio" aria-label="Tempo">{tempo(fotogramma, fps)} <i>/ {tempo(imp.durata, fps)}</i></span>
        <span className="formato">{imp.larghezza}×{imp.altezza} · {fps} fps</span>
      </div>
    </section>
  );
}
