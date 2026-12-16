"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import Lenis from "lenis";
import { PALAZZO, PIANI } from "@data/palazzo";
import { cameraDelPiano, type Camera } from "@data/camere";
import { Foto } from "./Foto";
import { Testata } from "./Testata";
import { Quadrante, ANGOLO_PRIMO, PASSO_ANGOLO } from "./Quadrante";
import { Visita } from "./Visita";
import { disegnaCancello, preparaTela, scatti, type Tela } from "@/lib/cancello";
import { ding, scatto } from "@/lib/suono";
import { euro, prezzoDa } from "@/lib/prezzi";

const N = PIANI.length;
const SIGLE = PIANI.map((p) => p.sigla);

/** Le foto che un piano può mostrare in cabina: le sue vedute più le camere del piano. */
const fotoDelPiano = (i: number) => {
  const p = PIANI[i];
  const camere = cameraDelPiano(p.id).map((c) => c.inquadrature[0].foto);
  return [...new Set([...p.vedute, ...camere])];
};

export function Ascensore() {
  const router = useRouter();
  const [aperto, setAperto] = useState<number | null>(null); // piano con le porte aperte
  const [vicino, setVicino] = useState(0); // piano più vicino alla cabina
  const [giro, setGiro] = useState(0); // avanza le vedute del piano aperto
  const [sopra, setSopra] = useState<string | null>(null); // foto della camera indicata
  const [camera, setCamera] = useState<Camera | null>(null);
  const [caricati, setCaricati] = useState<Set<number>>(() => new Set([0]));

  const cabina = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const corsa = useRef<HTMLDivElement>(null);
  const motore = useRef<{ vai: (i: number) => void; lenis: Lenis | null } | null>(null);
  const ritorno = useRef<HTMLElement | null>(null);

  // ─── il motore: scroll → posizione della cabina ───
  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("anima")) {
      motore.current = {
        vai: (i) => document.getElementById(`piano-${PIANI[i].id}`)?.scrollIntoView({ behavior: "smooth" }),
        lenis: null,
      };
      return;
    }
    const cab = cabina.current!;
    const canvas = tela.current!;
    const livelli = Array.from(cab.querySelectorAll<HTMLElement>(".livello"));
    const buio = cab.querySelector<HTMLElement>(".buio")!;
    const ago = document.querySelector<SVGGElement>(".testata .ago");
    const sezioni = PIANI.map((p) => document.getElementById(`piano-${p.id}`)!);

    let H = 0;
    let S = 0;
    let STEP = 0;
    let t: Tela | null = null;
    const porta = { v: 0 };
    const disegna = () => t && disegnaCancello(t, porta.v);

    const misura = () => {
      H = cab.clientHeight;
      S = Math.round(H * 0.24);
      cab.style.setProperty("--solaio", `${S}px`);
      STEP = window.innerHeight;
      corsa.current!.style.height = `${STEP * (N - 1) + window.innerHeight}px`;
      t = preparaTela(canvas);
      disegna();
    };
    misura();

    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.85, smoothWheel: true });
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    if (ago) {
      gsap.set(ago, { clearProps: "transform" });
      gsap.set(ago, { svgOrigin: "88 92", rotation: ANGOLO_PRIMO });
    }
    const agoA = ago ? gsap.quickTo(ago, "rotation", { duration: 0.6, ease: "power3.out" }) : () => {};

    let p = 0;
    let arrivato = -1;
    let viaggio = false;
    let fermo = 0;
    let vicinoOra = 0;
    let ultimoScatto = -1;
    let tlContenuto: gsap.core.Timeline | null = null;

    const mostra = (i: number) => {
      const s = sezioni[i];
      tlContenuto?.kill();
      sezioni.forEach((x, k) => k !== i && x.removeAttribute("data-visibile"));
      s.setAttribute("data-visibile", "true");
      const tl = gsap.timeline({ delay: 0.5 });
      tl.fromTo(s.querySelectorAll(".piano-titolo .riga > span"), { yPercent: 105 }, { yPercent: 0, duration: 1.05, stagger: 0.085, ease: "expo.out" }, 0);
      tl.fromTo(s.querySelectorAll("[data-entra]"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, ease: "expo.out" }, 0.25);
      tlContenuto = tl;
    };
    const nascondi = (i: number) => {
      const s = sezioni[i];
      tlContenuto?.kill();
      tlContenuto = gsap
        .timeline({ onComplete: () => s.removeAttribute("data-visibile") })
        .to(s.querySelectorAll("[data-entra]"), { opacity: 0, duration: 0.22, ease: "power2.in" }, 0)
        .to(s.querySelectorAll(".piano-titolo .riga > span"), { yPercent: -105, duration: 0.32, ease: "power2.in", stagger: 0.03 }, 0);
    };

    const apri = () => {
      gsap.killTweensOf(porta);
      ultimoScatto = -1;
      gsap.to(porta, {
        v: 1,
        duration: 1.1,
        delay: 0.18,
        ease: scatti(6),
        onUpdate() {
          disegna();
          const k = Math.floor(this.progress() * 6);
          if (k !== ultimoScatto && k < 6) {
            ultimoScatto = k;
            scatto(0.6);
          }
        },
      });
    };
    const chiudi = () => {
      if (arrivato < 0) return;
      nascondi(arrivato);
      arrivato = -1;
      setAperto(null);
      gsap.killTweensOf(porta);
      gsap.to(porta, { v: 0, duration: 0.5, ease: "power2.inOut", onUpdate: disegna, onComplete: () => scatto(1) });
    };
    const arriva = (i: number) => {
      if (arrivato === i) return;
      arrivato = i;
      setAperto(i);
      setCaricati((c) => (c.has(i) ? c : new Set(c).add(i)));
      try {
        sessionStorage.setItem("pg-piano", String(i));
      } catch {}
      ding();
      apri();
      mostra(i);
      if (ago) gsap.fromTo(ago, { rotation: ANGOLO_PRIMO + i * PASSO_ANGOLO + 2.2 }, { rotation: ANGOLO_PRIMO + i * PASSO_ANGOLO, duration: 0.9, ease: "elastic.out(1.2, 0.35)" });
    };

    const vai = (i: number) => {
      const dist = Math.abs(i - p);
      if (dist < 0.01) return arriva(i);
      viaggio = true;
      chiudi();
      lenis.scrollTo(i * STEP, {
        duration: Math.min(3, 0.75 + dist * 0.6),
        easing: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
        lock: true,
        onComplete: () => {
          viaggio = false;
          arriva(i);
        },
      });
    };

    const fermato = () => {
      if (viaggio) return;
      const n = Math.round(p);
      const scarto = p - n;
      if (Math.abs(scarto) < 0.012) return arriva(n);
      // calamita: basta un piccolo colpo per andare al piano dopo
      const dir = lenis.direction || Math.sign(scarto);
      let meta = n;
      if (Math.abs(scarto) > 0.16) meta = dir > 0 ? Math.ceil(p) : Math.floor(p);
      vai(Math.max(0, Math.min(N - 1, meta)));
    };

    const aggiorna = () => {
      p = STEP ? lenis.animatedScroll / STEP : 0;
      for (let i = 0; i < livelli.length; i++) {
        const d = p - i;
        const el = livelli[i];
        if (Math.abs(d) > 1.6) {
          if (el.style.visibility !== "hidden") el.style.visibility = "hidden";
        } else {
          if (el.style.visibility === "hidden") el.style.visibility = "";
          el.style.transform = `translate3d(0, ${(d * (H + S)).toFixed(1)}px, 0)`;
        }
      }
      const frazione = Math.abs(p - Math.round(p));
      buio.style.opacity = String(Math.min(0.62, frazione * 2.6));
      agoA(ANGOLO_PRIMO + p * PASSO_ANGOLO);
      const n = Math.max(0, Math.min(N - 1, Math.round(p)));
      if (n !== vicinoOra) {
        vicinoOra = n;
        setVicino(n);
        setCaricati((c) => (c.has(n) ? c : new Set(c).add(n)));
      }
      if (arrivato >= 0 && Math.abs(p - arrivato) > 0.02) chiudi();
      window.clearTimeout(fermo);
      fermo = window.setTimeout(fermato, 150);
    };
    lenis.on("scroll", aggiorna);

    // partenza: dal piano dove eri rimasto (tornando da una camera o dalla prenotazione)
    let inizio = 0;
    const hash = window.location.hash.replace("#piano-", "");
    const daHash = PIANI.findIndex((x) => x.id === hash);
    if (daHash >= 0) inizio = daHash;
    else {
      try {
        inizio = Number(sessionStorage.getItem("pg-piano") ?? 0) || 0;
      } catch {}
    }
    lenis.scrollTo(inizio * STEP, { immediate: true, force: true });
    p = inizio;
    aggiorna();

    // loader alla prima visita: la lancetta scende dalla mansarda al piano terra
    const primo = html.classList.contains("prima-visita");
    if (primo) {
      const loader = document.querySelector<HTMLElement>(".loader");
      const agoL = loader?.querySelector<SVGGElement>(".ago");
      lenis.stop();
      const tl = gsap.timeline({
        onComplete: () => {
          html.classList.remove("prima-visita");
          try {
            localStorage.setItem("pg-visto", "1");
          } catch {}
          lenis.start();
          arriva(inizio);
        },
      });
      if (agoL) {
        gsap.set(agoL, { clearProps: "transform" });
        tl.fromTo(agoL, { svgOrigin: "88 92", rotation: ANGOLO_PRIMO + 4 * PASSO_ANGOLO }, { rotation: ANGOLO_PRIMO + inizio * PASSO_ANGOLO, duration: 0.95, ease: "power3.inOut" }, 0);
      }
      tl.fromTo(".loader-nome, .loader-sotto", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "expo.out" }, 0.1);
      tl.to(".loader", { clipPath: "inset(0% 0% 100% 0%)", duration: 0.6, ease: "expo.inOut" }, 0.9);
    } else {
      window.setTimeout(() => arriva(inizio), 250);
    }

    const ridimensiona = () => {
      misura();
      const qui = arrivato >= 0 ? arrivato : Math.round(p);
      lenis.resize();
      lenis.scrollTo(qui * STEP, { immediate: true, force: true });
      aggiorna();
    };
    let rt = 0;
    const suRidimensiona = () => {
      window.clearTimeout(rt);
      rt = window.setTimeout(ridimensiona, 160);
    };
    window.addEventListener("resize", suRidimensiona);

    motore.current = { vai, lenis };
    return () => {
      window.removeEventListener("resize", suRidimensiona);
      window.clearTimeout(fermo);
      gsap.ticker.remove(raf);
      tlContenuto?.kill();
      gsap.killTweensOf(porta);
      lenis.destroy();
      motore.current = null;
    };
  }, []);

  // tasti rapidi: T 1 2 3 M per i piani, P per prenotare
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (camera || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select")) return;
      const tasto = e.key.toUpperCase();
      const i = SIGLE.indexOf(tasto);
      if (i >= 0) motore.current?.vai(i);
      if (tasto === "P") router.push("/prenota");
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [camera, router]);

  // a porte aperte le vedute del piano cambiano da sole
  useEffect(() => {
    if (aperto === null || sopra) return;
    const t = window.setInterval(() => setGiro((g) => g + 1), 4800);
    return () => window.clearInterval(t);
  }, [aperto, sopra]);

  const apriCamera = useCallback((c: Camera, da: HTMLElement) => {
    ritorno.current = da;
    motore.current?.lenis?.stop();
    setCamera(c);
  }, []);
  const chiudiCamera = useCallback(() => {
    setCamera(null);
    motore.current?.lenis?.start();
    window.setTimeout(() => ritorno.current?.focus({ preventScroll: true }), 30);
  }, []);

  const vedutaAttiva = useMemo(
    () =>
      PIANI.map((p, i) => {
        const tutte = fotoDelPiano(i);
        if (i === aperto && sopra && tutte.includes(sopra)) return sopra;
        if (i !== aperto) return p.vedute[0];
        return p.vedute[giro % p.vedute.length];
      }),
    [aperto, giro, sopra],
  );

  return (
    <div className="palazzo">
      <Testata attivo={vicino} etichetta={`Piano attuale: ${PIANI[vicino].nome}`} />

      <div className="loader" aria-hidden>
        <div className="loader-dentro">
          <Quadrante posizione={4} />
          <p className="loader-nome">Palazzo Gaia</p>
          <p className="loader-sotto">Alessandria · dal {PALAZZO.costruito}</p>
        </div>
      </div>

      {/* la cabina: si guarda fuori attraverso il cancello a soffietto */}
      <div className="cabina" ref={cabina} aria-hidden>
        <div className="vano">
          {PIANI.map((p, i) => (
            <div className="livello" key={p.id} data-i={i}>
              {i < N && (
                <div className="solaio">
                  <span>{i === N - 1 ? "" : PIANI[i + 1]?.sigla}</span>
                </div>
              )}
              <div className="vedute">
                {fotoDelPiano(i).map((f) => (
                  <div className="veduta" key={f} data-attiva={vedutaAttiva[i] === f}>
                    <Foto nome={f} alt="" sizes="(max-width: 900px) 100vw, 46vw" priorita={caricati.has(i) && f === PIANI[i].vedute[0]} style={{ position: "absolute", inset: 0 }} />
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="buio" />
        </div>
        <canvas className="cancello" ref={tela} />
        <div className="telaio" />
        <p className="cabina-nota">
          {aperto !== null ? `${PIANI[aperto].nome} · porte aperte` : "In salita…"}
        </p>
      </div>

      {/* i piani: contenuti veri, leggibili anche senza animazioni */}
      <div className="piani">
        <nav className="indice-statico" aria-label="Piani">
          {PIANI.map((p) => (
            <a key={p.id} href={`#piano-${p.id}`} className="link">
              {p.nome}
            </a>
          ))}
        </nav>
        {PIANI.map((p) => {
          const camere = cameraDelPiano(p.id);
          const righe = p.titolo.split("\n");
          return (
            <section key={p.id} id={`piano-${p.id}`} className="piano" aria-labelledby={`titolo-${p.id}`} data-lenis-prevent-touch>
              <Foto nome={p.vedute[0]} alt={`${p.nome} di Palazzo Gaia`} className="piano-foto" sizes="(max-width: 900px) 100vw, 55vw" />
              <div className="piano-corpo">
                <p className="occhiello" data-entra>
                  {p.occhiello}
                </p>
                <h2 id={`titolo-${p.id}`} className="piano-titolo display" aria-label={righe.join(" ")}>
                  {righe.map((r) => (
                    <span className="riga" key={r} aria-hidden>
                      <span>{r}</span>
                    </span>
                  ))}
                </h2>
                <p className="piano-testo" data-entra>
                  {p.testo}
                </p>

                {camere.length > 0 && (
                  <ul className="registro" aria-label={`Camere del ${p.nome.toLowerCase()}`}>
                    {camere.map((c) => (
                      <li key={c.id} data-entra>
                        <button
                          type="button"
                          className="voce"
                          data-acceso={sopra === c.inquadrature[0].foto}
                          onMouseEnter={() => setSopra(c.inquadrature[0].foto)}
                          onMouseLeave={() => setSopra(null)}
                          onFocus={() => setSopra(c.inquadrature[0].foto)}
                          onBlur={() => setSopra(null)}
                          onClick={(e) => apriCamera(c, e.currentTarget)}
                          aria-label={`Visita la camera ${c.id}, ${c.nome}: ${c.mq} metri quadri, da ${prezzoDa(c)} euro a notte`}
                        >
                          <span className="voce-num cifre">{c.id}</span>
                          <span className="voce-nome">{c.nome}</span>
                          <span className="voce-prezzo cifre">
                            da {euro(prezzoDa(c))}
                            <small>a notte</small>
                          </span>
                          <span className="voce-dati">
                            {c.mq} m² · {c.segno.replace(/\.$/, "")}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {p.note && (
                  <dl className="note" data-entra>
                    {p.note.map((n) => (
                      <div key={n.etichetta}>
                        <dt>{n.etichetta}</dt>
                        <dd className="cifre">{n.valore}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                <div className="piano-azioni" data-entra>
                  {p.id === "T" && (
                    <>
                      <Link href="/prenota" className="tasto" data-porte>
                        Verifica le date <span className="freccia">→</span>
                      </Link>
                      <button type="button" className="tasto tasto--chiaro" onClick={() => motore.current?.vai(1)}>
                        Sali alle camere ↑
                      </button>
                    </>
                  )}
                  {(p.id === "1" || p.id === "2" || p.id === "3") && (
                    <Link href="/prenota" className="tasto tasto--chiaro" data-porte>
                      Disponibilità del piano <span className="freccia">→</span>
                    </Link>
                  )}
                  {p.id === "M" && (
                    <Link href="/prenota" className="tasto tasto--verde" data-porte>
                      Scendi al ricevimento e prenota <span className="freccia">→</span>
                    </Link>
                  )}
                </div>

                {p.id === "M" && (
                  <div className="congedo" data-entra>
                    <p>
                      {PALAZZO.nome} · {PALAZZO.indirizzo}, {PALAZZO.cap} {PALAZZO.citta} · {PALAZZO.stazione}
                    </p>
                    <p>
                      Ricevimento {PALAZZO.ricevimento} ·{" "}
                      <a className="link" href={PALAZZO.telefonoLink}>
                        {PALAZZO.telefono}
                      </a>
                    </p>
                    <p>
                      <strong>Demo realizzata da Apex Media. Attività non reale:</strong> nessuna camera si prenota davvero.{" "}
                      <a className="link" href="https://infoapex.eu" target="_blank" rel="noopener">
                        infoapex.eu
                      </a>
                    </p>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* pulsantiera: il menu */}
      <nav className="pulsantiera-cabina" aria-label="Pulsantiera dell'ascensore">
        <div className="piastra">
          <i className="vite vite--su" aria-hidden />
          {[...PIANI].reverse().map((p) => {
            const i = PIANI.indexOf(p);
            return (
              <button
                key={p.id}
                type="button"
                className="bottone"
                data-acceso={vicino === i}
                aria-current={aperto === i ? "location" : undefined}
                onClick={() => motore.current?.vai(i)}
                aria-label={`Vai al ${p.nome.toLowerCase()}: ${p.occhiello.split("·")[1]?.trim() ?? ""}`}
                title={`${p.nome} (tasto ${p.sigla})`}
              >
                <span>{p.sigla}</span>
              </button>
            );
          })}
          <span className="piastra-riga" aria-hidden />
          <Link href="/prenota" className="bottone-prenota" data-porte title="Prenota (tasto P)">
            Prenota
          </Link>
          <a className="targhetta" href="https://infoapex.eu" target="_blank" rel="noopener">
            <strong>Demo</strong>Apex Media
          </a>
          <i className="vite vite--giu" aria-hidden />
        </div>
      </nav>

      <nav className="pulsantiera-barra" aria-label="Pulsantiera dell'ascensore">
        {PIANI.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className="bottone"
            data-acceso={vicino === i}
            aria-current={aperto === i ? "location" : undefined}
            onClick={() => motore.current?.vai(i)}
            aria-label={`Vai al ${p.nome.toLowerCase()}`}
          >
            <span>{p.sigla}</span>
          </button>
        ))}
        <Link href="/prenota" className="bottone-prenota" data-porte>
          Prenota
        </Link>
      </nav>

      <div className="corsa" ref={corsa} aria-hidden />

      {camera && <Visita camera={camera} onChiudi={chiudiCamera} />}
    </div>
  );
}
