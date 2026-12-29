"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as PE } from "react";
import { Container } from "@/components/ui/Container";
import { GESTIONALE as G, type Vista } from "@content/pacchetto-2027";

const SCHERMI = ["clienti", "fatturato", "oggi"] as const;
const file = (nome: string, misura: 1200 | 2400, tipo: "avif" | "webp") => `${G.base}/${nome}-${misura}.${tipo}`;
const insieme = (nome: string, tipo: "avif" | "webp") => `${file(nome, 1200, tipo)} 1200w, ${file(nome, 2400, tipo)} 2400w`;
const pct = (n: number, su: number) => `${((n / su) * 100).toFixed(3)}%`;

/** Una schermata intera del gestionale, AVIF con WebP di riserva, in due misure. */
function Schermata({ nome, alt, pronta, sizes }: { nome: string; alt: string; pronta: boolean; sizes: string }) {
  return (
    <picture>
      <source type="image/avif" srcSet={insieme(nome, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={insieme(nome, "webp")} sizes={sizes} />
      { }
      <img src={file(nome, 1200, "webp")} width={G.schermo.width} height={G.schermo.height} alt={alt} loading={pronta ? "eager" : "lazy"} decoding="async" draggable={false} data-schermo={nome} />
    </picture>
  );
}

/**
 * 7. Il gestionale dentro un grande computer disegnato in CSS (schermo 16:9, cornice nera, fascia chiara, piede in metallo).
 * Quattro bottoni cambiano la schermata con uno scorrimento laterale di 0,4 s.
 * Sul computer il blocco resta fermo mentre si scorre e le schermate cambiano da sole; sul telefono niente blocco:
 * si cambia con i bottoni o trascinando. Sotto, un ingrandimento leggibile per ogni schermata;
 * toccando lo schermo si apre a tutto schermo e si ingrandisce con due dita.
 * Le schermate si caricano tutte prima che la sezione entri in vista; la precedente resta finché la nuova non è pronta.
 */
export function Gestionale({ prenota, as: Titolo = "h2" }: { prenota: string; as?: "h1" | "h2" }) {
  const [vista, setVista] = useState(0);
  const [pronta, setPronta] = useState(false); // true quando la sezione si avvicina: si scaricano tutte le schermate
  const [gioca, setGioca] = useState(false); // le barre del fatturato crescono
  const [pieno, setPieno] = useState(false);
  const corsa = useRef<HTMLDivElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const schermo = useRef<HTMLButtonElement>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const richiesta = useRef(0);
  const v = G.viste[vista];

  /* Cambia vista solo quando la schermata nuova è pronta da disegnare: mai un riquadro vuoto */
  const vai = useCallback((i: number) => {
    const n = Math.max(0, Math.min(G.viste.length - 1, i));
    richiesta.current = n;
    const img = schermo.current?.querySelector<HTMLImageElement>(`img[data-schermo="${G.viste[n].schermo}"]`);
    const fatto = () => {
      if (richiesta.current === n) setVista(n);
    };
    if (!img || (img.complete && img.naturalWidth > 0)) return fatto();
    img.loading = "eager";
    img.decode().then(fatto, fatto);
  }, []);

  /* Carica tutto prima che la sezione entri in vista */
  useEffect(() => {
    const el = corsa.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setPronta(true);
        io.disconnect();
      },
      { rootMargin: "1600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!pronta) return;
    schermo.current?.querySelectorAll("img").forEach((img) => void img.decode().catch(() => {}));
  }, [pronta]);

  /* Sul computer: il blocco è fermo (sticky, in CSS) e la schermata dipende da quanto si è scesi */
  useEffect(() => {
    const el = corsa.current;
    const fermo = palco.current;
    if (!el || !fermo) return;
    let raf = 0;
    const misura = () => {
      raf = 0;
      if (getComputedStyle(fermo).position !== "sticky") return;
      const r = el.getBoundingClientRect();
      const tratto = r.height - fermo.offsetHeight;
      if (tratto <= 0) return;
      const alto = parseFloat(getComputedStyle(fermo).top) || 0;
      const fatto = Math.min(0.999, Math.max(0, (alto - r.top) / tratto));
      const n = Math.floor(fatto * G.viste.length);
      if (n !== richiesta.current) vai(n);
    };
    const chiedi = () => {
      if (!raf) raf = requestAnimationFrame(misura);
    };
    window.addEventListener("scroll", chiedi, { passive: true });
    window.addEventListener("resize", chiedi);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", chiedi);
      window.removeEventListener("resize", chiedi);
    };
  }, [vai]);

  /* I bottoni: sul computer portano lo scorrimento nel punto di quella schermata, sul telefono la cambiano e basta */
  const scegli = (i: number) => {
    const el = corsa.current;
    const fermo = palco.current;
    if (el && fermo && getComputedStyle(fermo).position === "sticky") {
      const tratto = el.offsetHeight - fermo.offsetHeight;
      const alto = parseFloat(getComputedStyle(fermo).top) || 0;
      const cima = el.getBoundingClientRect().top + window.scrollY - alto;
      window.scrollTo({ top: cima + ((i + 0.5) / G.viste.length) * tratto, behavior: "smooth" });
      return;
    }
    vai(i);
  };

  /* Le barre del fatturato crescono ogni volta che si arriva su quella schermata */
  useEffect(() => {
    if (v.id !== "fatturato") return;
    const t = window.setTimeout(() => setGioca(true), 420);
    return () => {
      window.clearTimeout(t);
      setGioca(false);
    };
  }, [v.id]);

  /* Trascinare lo schermo di lato cambia schermata; un tocco senza trascinare lo apre a tutto schermo */
  const dito = useRef({ giu: false, x: 0, y: 0, mosso: false });
  const giu = (e: PE<HTMLButtonElement>) => {
    dito.current = { giu: true, x: e.clientX, y: e.clientY, mosso: false };
  };
  const su = (e: PE<HTMLButtonElement>) => {
    const d = dito.current;
    if (!d.giu) return;
    d.giu = false;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(e.clientY - d.y) * 1.3) {
      d.mosso = true;
      scegli(richiesta.current + (dx < 0 ? 1 : -1));
    }
  };
  const tocco = () => {
    if (dito.current.mosso) return void (dito.current.mosso = false);
    setPieno(true);
  };

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (pieno && !d.open) d.showModal();
    if (!pieno && d.open) d.close();
  }, [pieno]);

  const indice = SCHERMI.indexOf(v.schermo);
  const gr = G.grafico;

  return (
    <section id="area-riservata" aria-labelledby="p27-gest" className="p27-gest scroll-mt-[var(--nav-h)] border-t-2 border-ink">
      <Container className="pt-14 lg:pt-24">
        <Titolo id="p27-gest" className="p27-h2 max-w-[18ch]" data-entra>
          {G.titolo}
        </Titolo>
      </Container>

      <div ref={corsa} className="p27-gest-corsa">
        <div ref={palco} className="p27-gest-palco">
          <div className="p27-gest-tasti" role="group" aria-label="Scegli la schermata">
            {G.viste.map((x, i) => (
              <button key={x.id} type="button" aria-pressed={i === vista} onClick={() => scegli(i)} data-track="gestionale_vista" data-track-vista={x.id}>
                {x.nome}
              </button>
            ))}
          </div>

          <div className="p27-imac-scena" data-vista={v.id} data-entra="su">
            <div className="p27-imac">
              <div className="p27-imac-corpo">
                <button ref={schermo} type="button" className="p27-imac-schermo" onPointerDown={giu} onPointerUp={su} onPointerCancel={() => (dito.current.giu = false)} onClick={tocco} aria-label="Apri la schermata a tutto schermo" data-track="gestionale_tutto_schermo">
                  <span className="p27-imac-binario" style={{ transform: `translate3d(${-indice * 100}%,0,0)` }}>
                    {SCHERMI.map((nome, i) => (
                      <span key={nome} className="p27-imac-vista" aria-hidden={i === indice ? undefined : "true"}>
                        {nome === "fatturato" ? (
                          <>
                            {/* Sotto: la schermata senza barre, con le barre ricostruite che crescono. Sopra: la schermata vera, che torna alla fine. */}
                            <Schermata nome="fatturato-vuoto" alt="" pronta={pronta} sizes="(min-width: 1024px) 70vw, 106vw" />
                            <span className="p27-imac-grafico" data-gioca={gioca ? "" : undefined} style={{ "--raggio": `${(gr.raggio / gr.larghezza) * 100}cqw`, "--font": `${(gr.font / gr.larghezza) * 100}cqw` } as CSSProperties}>
                              {gr.barre.map((b, k) => (
                                <i key={b.mese} style={{ left: pct(b.x, gr.larghezza), top: pct(b.y, gr.altezza), width: pct(b.w, gr.larghezza), height: pct(b.h, gr.altezza), background: b.colore, "--k": k } as CSSProperties} />
                              ))}
                              {gr.barre.map((b, k) => (
                                <b key={b.mese} style={{ left: pct(b.ex, gr.larghezza), top: pct(b.ey, gr.altezza), width: pct(b.ew, gr.larghezza), height: pct(b.eh, gr.altezza), "--k": k } as CSSProperties}>
                                  {b.valore}
                                </b>
                              ))}
                            </span>
                            <span className="p27-imac-vera" data-gioca={gioca ? "" : undefined}>
                              <Schermata nome="fatturato" alt={G.viste[1].alt} pronta={pronta} sizes="(min-width: 1024px) 70vw, 106vw" />
                            </span>
                            <span className="p27-imac-linea" data-gioca={gioca ? "" : undefined} style={{ left: pct(gr.barre[0].x, gr.larghezza), top: pct(gr.barre[7].y - 14, gr.altezza), width: pct(gr.barre[7].x + gr.barre[7].w - gr.barre[0].x, gr.larghezza), height: pct(gr.barre[3].y - gr.barre[7].y + 28, gr.altezza) }}>
                              <svg viewBox={`${gr.barre[0].x} ${gr.barre[7].y - 14} ${gr.barre[7].x + gr.barre[7].w - gr.barre[0].x} ${gr.barre[3].y - gr.barre[7].y + 28}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
                                <polyline points={gr.barre.map((b) => `${b.x + b.w / 2},${b.y - 2}`).join(" ")} />
                              </svg>
                            </span>
                          </>
                        ) : (
                          <Schermata nome={nome} alt={G.viste.find((x) => x.id === nome)?.alt ?? ""} pronta={pronta || nome === "clienti"} sizes="(min-width: 1024px) 70vw, 106vw" />
                        )}
                      </span>
                    ))}
                  </span>
                </button>
                <span className="p27-imac-mento" aria-hidden="true" />
              </div>
              <span className="p27-imac-collo" aria-hidden="true" />
              <span className="p27-imac-base" aria-hidden="true" />
            </div>

            {/* Area clienti: il telefono davanti al computer, a destra, sopra per un quarto */}
            <div className="p27-gest-tel" aria-hidden={v.id === "area" ? undefined : "true"}>
              <span className="p27-cell">
                {/* eslint-disable-next-line @next/next/no-img-element -- file già pronti in due formati */}
                <img src={G.telefono.src} width={G.telefono.width} height={G.telefono.height} alt={v.id === "area" ? v.alt : ""} loading={pronta ? "eager" : "lazy"} decoding="async" draggable={false} />
              </span>
            </div>
            <p className="p27-gest-avviso">{G.avviso}</p>
          </div>

          <p className="p27-gest-frase" aria-live="polite">
            {v.testo}
          </p>

          {/* L'ingrandimento: una cosa sola per schermata, leggibile dal telefono senza zoom */}
          <Ingrandimento v={v} />
        </div>
      </div>

      <Container className="pb-14 pt-8 lg:pb-24 lg:pt-10">
        <p className="mb-5 max-w-[60ch] text-[16px] font-medium leading-snug lg:text-[17px]">
          {G.avviso} Le schermate sono di Kinetica, la palestra dimostrativa del nostro portfolio.
        </p>
        <a href={prenota} className="p27-tasto w-full sm:w-auto" data-stile="pieno" data-track="click_cta" data-track-posizione="gestionale">
          {G.bottone}
        </a>
      </Container>

      <TuttoSchermo ref={dialogo} v={v} aperto={pieno} chiudi={() => setPieno(false)} />
    </section>
  );
}

function Ingrandimento({ v }: { v: Vista }) {
  const z = v.zoom;
  return (
    <figure className="p27-gest-zoom" key={v.id}>
      <span className="p27-gest-zoom-foto" style={{ aspectRatio: z.taglio ?? `${z.width} / ${z.height}` }}>
        <picture>
          {/* la versione "-3x" è la stessa schermata con più punti: sui telefoni il testo resta nitido */}
          <source type="image/avif" srcSet={`${z.src.replace(".webp", ".avif")} 1x, ${z.src.replace(".webp", "-3x.avif")} 2x`} />
          <img src={z.src} srcSet={`${z.src} 1x, ${z.src.replace(".webp", "-3x.webp")} 2x`} width={z.width} height={z.height} alt={z.alt} loading="lazy" decoding="async" />
        </picture>
      </span>
      <figcaption>{z.didascalia}</figcaption>
    </figure>
  );
}

/** La schermata a tutto schermo: si ingrandisce con due dita (o con i tasti + e −) e si sposta trascinando. */
function TuttoSchermo({ ref, v, aperto, chiudi }: { ref: React.RefObject<HTMLDialogElement | null>; v: Vista; aperto: boolean; chiudi: () => void }) {
  const foto = useRef<HTMLDivElement>(null);
  const t = useRef({ s: 1, x: 0, y: 0 });
  const dita = useRef(new Map<number, { x: number; y: number }>());
  const inizio = useRef({ d: 0, s: 1, mx: 0, my: 0, x: 0, y: 0 });

  const applica = useCallback(() => {
    const el = foto.current;
    if (!el) return;
    const { s } = t.current;
    const larg = el.parentElement?.clientWidth ?? 0;
    const alt = el.parentElement?.clientHeight ?? 0;
    // non si può trascinare la schermata fuori dallo schermo
    const mx = Math.max(0, (el.offsetWidth * s - larg) / 2);
    const my = Math.max(0, (el.offsetHeight * s - alt) / 2);
    t.current.x = Math.max(-mx, Math.min(mx, t.current.x));
    t.current.y = Math.max(-my, Math.min(my, t.current.y));
    el.style.transform = `translate3d(${t.current.x}px,${t.current.y}px,0) scale(${s})`;
  }, []);
  const scala = (s: number) => {
    t.current.s = Math.max(1, Math.min(6, s));
    applica();
  };
  useEffect(() => {
    t.current = { s: 1, x: 0, y: 0 };
    applica();
  }, [aperto, v.id, applica]);

  const giu = (e: PE<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dita.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = [...dita.current.values()];
    inizio.current = { d: p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0, s: t.current.s, mx: e.clientX, my: e.clientY, x: t.current.x, y: t.current.y };
  };
  const muovi = (e: PE<HTMLDivElement>) => {
    if (!dita.current.has(e.pointerId)) return;
    dita.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = [...dita.current.values()];
    if (p.length > 1 && inizio.current.d > 0) {
      t.current.s = Math.max(1, Math.min(6, (inizio.current.s * Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)) / inizio.current.d));
    } else if (p.length === 1) {
      t.current.x = inizio.current.x + e.clientX - inizio.current.mx;
      t.current.y = inizio.current.y + e.clientY - inizio.current.my;
    }
    applica();
  };
  const via = (e: PE<HTMLDivElement>) => {
    dita.current.delete(e.pointerId);
    const p = [...dita.current.values()];
    if (p.length === 1) inizio.current = { ...inizio.current, d: 0, mx: p[0].x, my: p[0].y, x: t.current.x, y: t.current.y };
  };

  const area = v.id === "area";
  return (
    <dialog ref={ref} className="p27-gest-pieno" data-lenis-prevent aria-label={`${v.nome}, a tutto schermo`} onClose={chiudi}>
      <div className="p27-gest-pieno-barra">
        <button type="button" className="p27-tasto" data-stile="bordo" data-misura="piccolo" onClick={chiudi}>
          <span aria-hidden="true">←</span> Chiudi
        </button>
        <span>{G.avviso}</span>
        <span className="flex gap-2">
          <button type="button" className="p27-tasto" data-stile="bordo" data-misura="piccolo" aria-label="Rimpicciolisci" onClick={() => scala(t.current.s / 1.5)}>
            −
          </button>
          <button type="button" className="p27-tasto" data-stile="bordo" data-misura="piccolo" aria-label="Ingrandisci" onClick={() => scala(t.current.s * 1.5)}>
            +
          </button>
        </span>
      </div>
      <div className="p27-gest-pieno-campo" onPointerDown={giu} onPointerMove={muovi} onPointerUp={via} onPointerCancel={via} onDoubleClick={() => scala(t.current.s > 1.2 ? 1 : 2.5)}>
        <div ref={foto} className="p27-gest-pieno-foto" data-forma={area ? "telefono" : "schermo"}>
          {aperto &&
            (area ? (
              // eslint-disable-next-line @next/next/no-img-element -- file già pronto
              <img src={G.telefono.src} width={G.telefono.width} height={G.telefono.height} alt={v.alt} draggable={false} />
            ) : (
              <picture>
                <source type="image/avif" srcSet={file(v.schermo, 2400, "avif")} />
                { }
                <img src={file(v.schermo, 2400, "webp")} width={G.schermo.width} height={G.schermo.height} alt={v.alt} draggable={false} />
              </picture>
            ))}
        </div>
      </div>
      <p className="p27-gest-pieno-aiuto">Allarga con due dita per ingrandire.</p>
    </dialog>
  );
}
