"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { CAPITOLI, BOTTEGA } from "@data/bottega";
import { OROLOGI } from "@data/orologi";
import { euro } from "@/lib/carrello";
import { angoli } from "@/lib/treno";
import { stato } from "@/lib/moto";
import { LIVELLI, FERMATE, F, liscio, type Fermata } from "./scena";
import "./home.css";

type Cam = { x: number; y: number; z: number; D: number };

export function Movimento() {
  const corsa = useRef<HTMLElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const livelli = useRef<Record<string, HTMLDivElement | null>>({});
  const ombre = useRef<Record<string, HTMLImageElement | null>>({});
  const nitide = useRef<Record<string, HTMLImageElement | null>>({});
  const sfocate = useRef<Record<string, HTMLImageElement | null>>({});
  const pannelli = useRef<Record<string, HTMLDivElement | null>>({});
  const lancettaRiserva = useRef<SVGGElement>(null);
  const oreRiserva = useRef<HTMLSpanElement>(null);
  const corona = useRef<SVGSVGElement>(null);
  const oscillazioni = useRef<HTMLSpanElement>(null);
  const secondiVivi = useRef<HTMLSpanElement>(null);
  const [ridotto, setRidotto] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRidotto(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (ridotto) return;
    const track = corsa.current!;
    let vw = innerWidth, vh = innerHeight, mobile = false, k = 1;
    let fermate: { f: Fermata; cam: Cam }[] = [];
    const L = Object.fromEntries(LIVELLI.map((l) => [l.id, l]));

    const calcola = () => {
      vw = innerWidth;
      vh = palco.current!.clientHeight;
      mobile = vw < 760 || vh > vw * 1.15;
      const lato = mobile ? vw : Math.min(vw, vh);
      k = lato / 1000;
      fermate = FERMATE.map((f) => {
        const l = L[f.livello];
        const o = mobile ? f.mob : f.desk;
        const scala = (o.size * lato) / l.w;
        const z = l.D - (F * k) / scala;
        return { f, cam: { x: l.x - (o.ox * vw) / scala, y: l.y - (o.oy * vh) / scala, z, D: l.D } };
      });
    };
    calcola();

    const camera = (p: number): Cam => {
      for (let i = 0; i < fermate.length; i++) {
        const a = fermate[i];
        if (p <= a.f.p[1]) {
          if (p >= a.f.p[0] || i === 0) return a.cam;
          const b = fermate[i - 1];
          const t = liscio((p - b.f.p[1]) / (a.f.p[0] - b.f.p[1]));
          return {
            x: b.cam.x + (a.cam.x - b.cam.x) * t,
            y: b.cam.y + (a.cam.y - b.cam.y) * t,
            z: b.cam.z + (a.cam.z - b.cam.z) * t,
            D: b.cam.D + (a.cam.D - b.cam.D) * t,
          };
        }
      }
      return fermate[fermate.length - 1].cam;
    };

    // posizione della corsa letta una volta sola (niente letture di layout a ogni fotogramma)
    let inizioCorsa = 0, lunghezzaCorsa = 1;
    const misuraCorsa = () => {
      inizioCorsa = track.getBoundingClientRect().top + scrollY;
      lunghezzaCorsa = Math.max(1, track.offsetHeight - vh);
    };
    misuraCorsa();
    const progresso = () => {
      const y = stato.lenis ? stato.lenis.animatedScroll : scrollY;
      return Math.min(1, Math.max(0, (y - inizioCorsa) / lunghezzaCorsa));
    };
    const ultimoV: Record<string, number> = {};

    // salti dal menu, dalla riserva e dalle scorciatoie
    const vaiA = (id: string, subito = false) => {
      const f = FERMATE.find((x) => x.id === id);
      if (!f) return;
      const top = track.getBoundingClientRect().top + scrollY;
      const y = top + ((f.p[0] + f.p[1]) / 2) * (track.offsetHeight - vh);
      if (stato.lenis) stato.lenis.scrollTo(y, { duration: subito ? 0 : 2.2, immediate: subito, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
      else window.scrollTo({ top: y, behavior: subito ? "auto" : "smooth" });
    };
    const daHash = () => {
      const id = location.hash.slice(1);
      if (id) setTimeout(() => vaiA(id, true), 60);
    };
    daHash();
    const suCapitolo = (e: Event) => vaiA((e as CustomEvent).detail);
    window.addEventListener("tp:capitolo", suCapitolo);
    window.addEventListener("hashchange", daHash);

    let T = 1000 + (Date.now() % 3600000) / 1000; // la ruota di centro parte dall'ora giusta
    let Tb = T;
    let spinta = 0;
    const inizio = performance.now();
    let ultimo = performance.now();

    const fotogramma = () => {
      const ora = performance.now();
      const dt = Math.min(0.05, (ora - ultimo) / 1000);
      ultimo = ora;
      const p = progresso();
      const vel = Math.abs(stato.lenis?.velocity ?? 0);
      // lo scroll carica il movimento, ma con un tetto: oltre, le ruote "sfarfallano" a 60 fps
      spinta += (Math.min(vel * 0.6, 7) - spinta) * (vel * 0.6 > spinta ? 0.06 : 0.03);
      T += dt * (1 + spinta);
      // il bilanciere si mostra al rallentatore: a 2,5 Hz veri su uno schermo a 60 fps sembra a scatti
      Tb += dt * 0.3;
      const ang = angoli(T, Tb);
      const cam = camera(p);

      for (const l of LIVELLI) {
        const el = livelli.current[l.id];
        if (!el) continue;
        const dist = l.D - cam.z;
        const s = dist < 0.45 ? 0 : (F * k) / dist;
        const h = l.h ?? l.w;
        const cx = vw / 2 + (l.x - cam.x) * s;
        const cy = vh / 2 + (l.y - cam.y) * s;
        const mw = (l.w * s) / 2, mh = (h * s) / 2;
        let opLivello = 1;
        if (l.id === "orologio") {
          // si attraversa il quadrante: l'orologio si allarga e svanisce
          const via = Math.min(1, Math.max(0, (p - 0.02) / 0.06));
          opLivello = 1 - via * via;
        }
        // fuori dallo schermo o alle spalle della camera: non disegnare
        const visibile = s > 0 && opLivello > 0.01 && cx - mw < vw && cy - mh < vh && cx + mw > 0 && cy + mh > 0;
        if (!visibile) {
          // display, non visibility: le immagini dentro hanno visibility propria e resterebbero disegnate
          if (el.style.display !== "none") el.style.display = "none";
          continue;
        }
        if (el.style.display !== "block") el.style.display = "block";
        if (el.style.visibility !== "visible") el.style.visibility = "visible";

        // ogni immagine è un livello a sé: la scheda video la sposta, scala e ruota senza ridisegnarla
        const giro = l.ruota ? `rotate(${ang[l.ruota].toFixed(2)}deg)` : "";
        const specchio = l.specchio ? " scaleX(-1)" : "";
        const base = `translate3d(${(cx - l.w / 2).toFixed(1)}px,${(cy - h / 2).toFixed(1)}px,0) scale(${s.toFixed(4)})`;
        const t = `${base} ${giro}${specchio}`;

        // profondità di campo: dissolvenza tra nitida e sfocata
        const b = Math.min(1, Math.pow(Math.abs(l.D - cam.D) / 1.5, 0.85));
        const n = nitide.current[l.id];
        const sf = sfocate.current[l.id];
        const opN = sf ? 1 - b * 0.92 : 1;
        const opS = l.id === "piastra" ? 0.35 + b * 0.65 : b;
        if (n) {
          n.style.transform = t;
          n.style.opacity = (opN * opLivello).toFixed(3);
          n.style.visibility = opN * opLivello < 0.02 ? "hidden" : "visible";
        }
        if (sf) {
          sf.style.transform = t;
          sf.style.opacity = opS.toFixed(3);
          // sopra la nitida quasi piena la sfocata non si vede: non disegnarla
          sf.style.visibility = opS < 0.02 || (opN > 0.97 && l.id !== "piastra") ? "hidden" : "visible";
        }
        const om = ombre.current[l.id];
        if (om) {
          const dx = (l.id === "orologio" ? 0.03 * 0.88 * l.w : 0.04 * 0.96 * l.w) * s;
          const dy = (l.id === "orologio" ? 0.06 * 0.52 * h : 0.06 * 0.96 * l.w) * s;
          om.style.transform = `translate3d(${(cx - l.w / 2 + dx).toFixed(1)}px,${(cy - h / 2 + dy).toFixed(1)}px,0) scale(${s.toFixed(4)})`;
          if (l.id === "orologio") om.style.opacity = opLivello.toFixed(3);
        }
      }

      // testi dei capitoli: compaiono mentre la camera è ferma sulla loro ruota
      for (const f of FERMATE) {
        const pan = pannelli.current[f.id];
        if (!pan) continue;
        const ampio = f.id === "intro" ? 0.04 : f.id === "insieme" ? 0.045 : 0.055;
        const d = p < f.p[0] ? f.p[0] - p : p > f.p[1] ? p - f.p[1] : 0;
        const v = f.id === "contatti" && p > f.p[0] ? 1 : Math.max(0, 1 - d / ampio);
        const vq = Math.round(v * 500) / 500;
        if (ultimoV[f.id] === vq) continue;
        ultimoV[f.id] = vq;
        pan.style.setProperty("--v", String(vq));
        pan.style.visibility = vq <= 0.001 ? "hidden" : "visible";
        pan.toggleAttribute("inert", vq < 0.6);
      }

      // riserva di carica: quanto manca alla fine della pagina
      const ore = Math.round(60 * (1 - p));
      if (oreRiserva.current) oreRiserva.current.textContent = String(ore).padStart(2, "0");
      lancettaRiserva.current?.setAttribute("transform", `rotate(${-60 + 120 * (1 - p)} 0 0)`);
      if (corona.current) corona.current.style.transform = `rotate(${p * 1440}deg)`;
      const sec = (ora - inizio) / 1000;
      if (oscillazioni.current) oscillazioni.current.textContent = Math.floor(sec * 5).toLocaleString("it-IT");
      if (secondiVivi.current) secondiVivi.current.textContent = String(new Date().getSeconds()).padStart(2, "0");
    };

    gsap.ticker.add(fotogramma);
    fotogramma();
    palco.current!.classList.add("vivo");
    const ridim = () => {
      calcola();
      misuraCorsa();
    };
    const rimisura = window.setTimeout(misuraCorsa, 1200);
    window.addEventListener("load", misuraCorsa);
    window.addEventListener("resize", ridim);
    return () => {
      gsap.ticker.remove(fotogramma);
      window.removeEventListener("resize", ridim);
      window.removeEventListener("load", misuraCorsa);
      window.clearTimeout(rimisura);
      window.removeEventListener("tp:capitolo", suCapitolo);
      window.removeEventListener("hashchange", daHash);
    };
  }, [ridotto]);

  const vai = (id: string) => window.dispatchEvent(new CustomEvent("tp:capitolo", { detail: id }));

  return (
    <main className={`home ${ridotto ? "statico" : ""}`}>
      <section ref={corsa} className="corsa" aria-label="Dentro il movimento">
        <div ref={palco} className="palco">
          <div className="mondo" aria-hidden="true">
            {LIVELLI.map((l) => {
              const h = l.h ?? l.w;
              const box = { width: l.w, height: h };
              return (
                <div
                  key={l.id}
                  ref={(el) => {
                    livelli.current[l.id] = el;
                  }}
                  className={`livello liv-${l.id}`}
                >
                  {(l.ombra || l.id === "orologio") && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      ref={(el) => {
                        ombre.current[l.id] = el;
                      }}
                      className="ombra"
                      src={l.id === "orologio" ? "/img/parti/ombra-orologio.webp" : "/img/parti/ombra-ruota.webp"}
                      alt=""
                      decoding="async"
                      style={box}
                    />
                  )}
                  {l.sfocata && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      ref={(el) => {
                        sfocate.current[l.id] = el;
                      }}
                      className="sfocata"
                      src={l.sfocata}
                      alt=""
                      decoding="async"
                      style={box}
                    />
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={(el) => {
                      nitide.current[l.id] = el;
                    }}
                    className="nitida"
                    src={l.src}
                    srcSet={`${l.src.replace(".webp", "-m.webp")} ${l.id === "piastra" ? 1400 : 640}w, ${l.src} ${l.id === "piastra" ? 2400 : l.id === "orologio" ? 1385 : 1200}w`}
                    sizes={l.id === "piastra" ? "(max-width: 899px) 160vw, 100vw" : "(max-width: 899px) 86vw, 56vw"}
                    alt=""
                    decoding="async"
                    fetchPriority={l.id === "orologio" || l.id === "piastra" ? "high" : "auto"}
                    style={box}
                  />
                </div>
              );
            })}
            <div className="vignetta" />
          </div>

          {/* INTRO */}
          <div
            className="pannello intro"
            ref={(el) => {
              pannelli.current.intro = el;
            }}
          >
            <p className="mono ottone riga-1">Orologiai dal 1962 · Via San Lorenzo 27 · Alessandria</p>
            <h1 className="t-xxl titolo-intro">
              <span className="maschera"><span>Tempo</span></span>
              <span className="maschera"><span>Perso</span></span>
            </h1>
            <p className="corpo intro-testo">
              Cinque orologi meccanici finiti a mano al nostro banco, da 890 €. E revisioni con il preventivo scritto prima di
              aprire la cassa.
            </p>
            <div className="azioni">
              <Link href="/collezione" className="corona-btn">
                <span className="tacche" /> La collezione
              </Link>
              <Link href="/revisione" className="corona-btn vuoto">
                <span>Prenota una revisione</span>
              </Link>
            </div>
            <div className="carica-hint mono acciaio">
              <svg ref={corona} viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
                <circle cx="20" cy="20" r="15" fill="none" stroke="#B9A27A" strokeWidth="1.2" />
                {Array.from({ length: 24 }, (_, i) => (
                  <line key={i} x1="20" y1="3.5" x2="20" y2="7.5" stroke="#B9A27A" strokeWidth="1" transform={`rotate(${i * 15} 20 20)`} />
                ))}
                <circle cx="20" cy="20" r="3" fill="#B9A27A" />
              </svg>
              Scorri: è la corona. Carichi l&apos;orologio ed entri nel movimento.
            </div>
          </div>

          <div
            className="pannello insieme"
            ref={(el) => {
              pannelli.current.insieme = el;
            }}
          >
            <p className="mono ottone">Calibro TP-01 · 17 rubini · 132 pezzi</p>
            <p className="t-l">
              Dentro c&apos;è un piccolo paese.
              <br />
              <em className="ottone">Ve lo presentiamo una ruota alla volta.</em>
            </p>
          </div>

          {CAPITOLI.map((c, i) => (
            <div
              key={c.id}
              id={c.id}
              className={`pannello capitolo cap-${i % 2 ? "dx" : "sx"} cap-${c.id}`}
              ref={(el) => {
                pannelli.current[c.id] = el;
              }}
            >
              <p className="mono ottone">
                {c.numero} · {c.parte}
                {c.id === "bottega" && " · un giro all'ora"}
                {c.id === "metodo" && " · 2,5 oscillazioni al secondo"}
                {c.id === "collezione" && " · un giro al minuto"}
                {c.id === "revisione" && " · un giro ogni 8 ore"}
                {c.id === "contatti" && " · 15 denti, un giro ogni 6 s"}
              </p>
              <h2 className="t-xl cap-titolo">
                {c.titolo.split(" ").map((p, j) => (
                  <span className="maschera" key={j} style={{ ["--i" as string]: String(j) }}>
                    <span>{p}</span>{" "}
                  </span>
                ))}
              </h2>
              <p className="corpo cap-testo">{c.testo}</p>

              {c.id === "metodo" && (
                <p className="mono vivo">
                  Da quando sei qui il nostro bilanciere ha fatto <span ref={oscillazioni} className="cifre ottone">0</span> alternanze.
                </p>
              )}

              {c.id === "collezione" ? (
                <ol className="vassoio-mini">
                  {OROLOGI.map((o) => (
                    <li key={o.slug}>
                      <Link href={`/orologi/${o.slug}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/img/orologi/${o.slug}-fronte-xs.webp`} alt={`Tempo Perso ${o.nome}`} loading="lazy" decoding="async" />
                        <span className="nome">{o.nome}</span>
                        <span className="mono acciaio">{o.diametro} mm · {euro(o.prezzo)}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              ) : null}
              {c.id === "collezione" && (
                <p className="mono vivo">
                  La ruota dei secondi, adesso, è a <span ref={secondiVivi} className="cifre ottone">00</span>. Spedizione assicurata gratuita, garanzia 3 anni.
                </p>
              )}
              {c.id !== "collezione" && (
                <dl className="dettagli">
                  {c.dettagli.map((d) => (
                    <div key={d.k}>
                      <dt className="mono acciaio">{d.k}</dt>
                      <dd className="mono-m">{d.v}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {c.id === "contatti" ? (
                <div className="azioni">
                  <a className="corona-btn" href={`tel:${BOTTEGA.telefonoLink}`}>
                    <span className="tacche" /> Chiama la bottega
                  </a>
                  <a
                    className="corona-btn vuoto"
                    href="https://www.google.com/maps/search/?api=1&query=Via+San+Lorenzo+27+Alessandria"
                    target="_blank"
                    rel="noopener"
                  >
                    <span>Indicazioni ↗</span>
                  </a>
                </div>
              ) : (
                c.link && (
                  <div className="azioni">
                    <Link href={c.link.href} className="corona-btn">
                      <span className="tacche" /> {c.link.testo}
                    </Link>
                  </div>
                )
              )}
            </div>
          ))}

          {/* riserva di carica: indicatore sul bordo */}
          <nav className="riserva" aria-label="Capitoli del movimento">
            <svg viewBox="-60 -60 120 120" className="riserva-arco" aria-hidden="true">
              <path d="M -34.6 -20 A 40 40 0 0 1 -34.6 20" fill="none" stroke="#8D9096" strokeWidth="0.8" transform="rotate(180)" />
              {Array.from({ length: 13 }, (_, i) => (
                <line key={i} x1="40" y1="0" x2={i % 3 ? 44 : 47} y2="0" stroke={i % 3 ? "#8D9096" : "#F1ECE2"} strokeWidth="0.8" transform={`rotate(${180 - 60 + i * 10})`} />
              ))}
              <g ref={lancettaRiserva}>
                <line x1="0" y1="0" x2="-42" y2="0" stroke="#B9A27A" strokeWidth="1.2" />
              </g>
              <circle r="2.4" fill="#B9A27A" />
            </svg>
            <p className="mono riserva-ore">
              <span ref={oreRiserva} className="cifre">60</span> h
            </p>
            <p className="mono acciaio riserva-et">Riserva di carica</p>
            <ol className="riserva-capitoli">
              {CAPITOLI.map((c) => (
                <li key={c.id}>
                  <button className="mono" onClick={() => vai(c.id)} aria-label={`Vai a ${c.titolo}`}>
                    {c.numero}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </section>
      <Fondello />
    </main>
  );
}

function Fondello() {
  const anello = "TEMPO PERSO · OROLOGIAI DAL 1962 · VIA SAN LORENZO 27 · ALESSANDRIA · ACCIAIO 316L · ";
  return (
    <section className="fondello" aria-labelledby="fondello-t">
      <div className="fondello-disco">
        <svg viewBox="0 0 400 400" aria-hidden="true" className="fondello-svg">
          <defs>
            <path id="giro" d="M200,200 m-172,0 a172,172 0 1,1 344,0 a172,172 0 1,1 -344,0" />
          </defs>
          <circle cx="200" cy="200" r="198" fill="none" stroke="#8D9096" strokeWidth="0.6" />
          <circle cx="200" cy="200" r="160" fill="none" stroke="#8D9096" strokeWidth="0.6" />
          <text className="fondello-anello">
            <textPath href="#giro">{anello + anello}</textPath>
          </text>
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/foto/vetrina-m.webp" srcSet="/img/foto/vetrina-m.webp 800w, /img/foto/vetrina.webp 1440w" sizes="(max-width: 899px) 80vw, 40vw" alt="La vetrina della bottega sotto i portici, al tramonto" loading="lazy" decoding="async" className="fondello-foto" />
      </div>
      <div className="fondello-testo">
        <h2 id="fondello-t" className="t-l">Sotto i portici di via San Lorenzo, dal 1962.</h2>
        <div className="fondello-righe mono">
          {BOTTEGA.orari.map((o) => (
            <p key={o.giorni}>
              <span className="acciaio">{o.giorni}</span> {o.ore}
            </p>
          ))}
          <p>
            <a className="filo" href={`tel:${BOTTEGA.telefonoLink}`}>{BOTTEGA.telefono}</a> ·{" "}
            <a className="filo" href={`mailto:${BOTTEGA.email}`}>{BOTTEGA.email}</a>
          </p>
        </div>
        <div className="azioni">
          <Link href="/collezione" className="corona-btn"><span className="tacche" /> La collezione</Link>
          <Link href="/revisione" className="corona-btn vuoto"><span>Prenota una revisione</span></Link>
          <Link href="/revisione/stato" className="corona-btn vuoto"><span>Stato riparazione</span></Link>
        </div>
        <p className="mono acciaio avviso">
          Demo realizzata da <a className="filo" href="https://infoapex.eu" target="_blank" rel="noopener">Apex Media</a>. Attività non reale: nessun dato
          viene inviato, nessun pagamento. Foto generate e ritoccate per questo progetto (crediti in CREDITS.md).
        </p>
      </div>
    </section>
  );
}
