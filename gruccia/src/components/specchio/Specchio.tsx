"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PASSI, CAPITOLI, capitoloDi, passoDaHash } from "@/lib/passi";
import { registra, gsap, Flip, Observer, SplitText, ridotto, telefono } from "@/lib/moto";
import { foto, VISTE, NOME_VISTA } from "@/lib/foto";
import { euro } from "@data/collezione";
import { ATELIER, STORIA } from "@data/maison";
import { Calendarietto } from "./Calendarietto";
import "./specchio.css";

const ORDINE = [1, 0, 2]; // la tendina cambia prima il centro, poi il profilo, poi le spalle
const RITARDO = 0.1;
const DURATA = 1.25;

/** Lo specchio da camerino a tre ante: l'ossatura di tutto il sito. */
export function Specchio() {
  const router = useRouter();
  const radice = useRef<HTMLDivElement>(null);
  const [passo, setPasso] = useState(0);
  const [vista, setVista] = useState(1); // telefono: 0 profilo, 1 davanti, 2 spalle
  const [caricati, setCaricati] = useState<Set<number>>(() => new Set([0, 1]));
  const [largo, setLargo] = useState<number | null>(null);
  const corrente = useRef(0);
  const occupato = useRef(false);
  const inCoda = useRef<number | null>(null);
  const statoFlip = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const prossimo = useRef<(n: number) => void>(() => {});
  const p = PASSI[passo];
  const capitolo = capitoloDi(passo);

  // ---------- cambio di passo: tendina verticale sfalsata ----------
  const vai = useCallback((dest: number, subito = false) => {
    const n = Math.max(0, Math.min(PASSI.length - 1, dest));
    const da = corrente.current;
    if (n === da) return;
    if (occupato.current) {
      inCoda.current = n;
      return;
    }
    corrente.current = n;
    setCaricati((s) => {
      const x = new Set(s);
      [n - 1, n, n + 1, n + 2].forEach((i) => i >= 0 && i < PASSI.length && x.add(i));
      return x;
    });
    setPasso(n);
    history.replaceState(null, "", n === 0 ? location.pathname : `#${PASSI[n].id}`);
    const el = radice.current;
    if (!el) return;
    const avanti = n > da;
    const tl = gsap.timeline({
      onComplete: () => {
        occupato.current = false;
        el.querySelectorAll<HTMLElement>(`.strato[data-p="${da}"]`).forEach((s) => gsap.set(s, { autoAlpha: 0, zIndex: 0 }));
        if (inCoda.current !== null) {
          const q = inCoda.current;
          inCoda.current = null;
          prossimo.current(q);
        }
      },
    });
    occupato.current = true;
    const veloce = subito || ridotto();
    ORDINE.forEach((a, k) => {
      const nuovo = el.querySelector<HTMLElement>(`.anta[data-a="${a}"] .strato[data-p="${n}"]`);
      const vecchio = el.querySelector<HTMLElement>(`.anta[data-a="${a}"] .strato[data-p="${da}"]`);
      if (!nuovo) return;
      gsap.set(nuovo, { autoAlpha: 1, zIndex: 2 });
      if (vecchio) gsap.set(vecchio, { zIndex: 1 });
      if (veloce) {
        tl.fromTo(nuovo, { opacity: 0 }, { opacity: 1, duration: subito ? 0 : 0.35, ease: "none" }, 0);
        return;
      }
      const t = k * RITARDO;
      tl.fromTo(nuovo, { clipPath: avanti ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: DURATA, ease: "sipario" }, t);
      tl.fromTo(nuovo.querySelector("img"), { scale: 1.07, yPercent: avanti ? -3 : 3 }, { scale: 1, yPercent: 0, duration: DURATA + 0.3, ease: "sipario" }, t);
      if (vecchio) tl.to(vecchio.querySelector("img"), { yPercent: avanti ? 4 : -4, scale: 0.985, duration: DURATA, ease: "sipario" }, t);
    });
    // didascalie: salgono da una maschera
    const righe = el.querySelectorAll(".didascalia [data-riga]");
    if (!veloce) tl.fromTo(righe, { yPercent: avanti ? 110 : -110 }, { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.06 }, 0.25);
  }, []);
  useEffect(() => {
    prossimo.current = vai;
  }, [vai]);

  // ---------- montaggio: hash, sipario d'apertura, input ----------
  useEffect(() => {
    registra();
    const el = radice.current!;
    const iniziale = passoDaHash(location.hash);
    if (iniziale) {
      corrente.current = iniziale;
      const t = setTimeout(() => {
        setCaricati(new Set([iniziale - 1, iniziale, iniziale + 1].filter((i) => i >= 0 && i < PASSI.length)));
        setPasso(iniziale);
      }, 0);
      gsap.set(el.querySelectorAll(`.strato`), { autoAlpha: 0 });
      gsap.set(el.querySelectorAll(`.strato[data-p="${iniziale}"]`), { autoAlpha: 1, zIndex: 2 });
      void t;
    }

    // sipario: le tre ante si aprono dal centro (solo alla prima visita, max 1,5 s)
    const root = document.documentElement;
    if (root.classList.contains("primo")) {
      const ante = el.querySelectorAll<HTMLElement>(".anta");
      const tl = gsap.timeline({
        onComplete: () => {
          root.classList.remove("primo");
          try {
            localStorage.setItem("gruccia:visto", "1");
          } catch {}
          gsap.set(ante, { clearProps: "transform,clipPath" });
        },
      });
      const mobile = telefono();
      tl.fromTo(ante[1], { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.85, ease: "expo.inOut" }, 0.05);
      if (!mobile) {
        tl.fromTo(ante[0], { rotateY: 92 }, { rotateY: 0, duration: 0.95, ease: "expo.inOut" }, 0.4);
        tl.fromTo(ante[2], { rotateY: -92 }, { rotateY: 0, duration: 0.95, ease: "expo.inOut" }, 0.48);
      }
      tl.fromTo(el.querySelectorAll(".didascalia, .barra"), { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" }, 0.9);
    }

    // rotella e dita: verticale = capo, orizzontale (telefono) = vista
    const obs = Observer.create({
      target: window,
      type: "wheel,touch",
      wheelSpeed: -1,
      tolerance: 12,
      preventDefault: true,
      onDown: () => vai(corrente.current - 1),
      onUp: () => vai(corrente.current + 1),
      onLeft: () => telefono() && setVista((v) => Math.min(2, v + 1)),
      onRight: () => telefono() && setVista((v) => Math.max(0, v - 1)),
      ignore: ".indice, .borsa, .calendarietto, .badge-apex",
      lockAxis: true,
    });
    const tasti = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input, textarea, .indice, .borsa")) return;
      if (["ArrowDown", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        vai(corrente.current + 1);
      } else if (["ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        vai(corrente.current - 1);
      } else if (e.key === "Home") vai(0);
      else if (e.key === "End") vai(PASSI.length - 1);
      else if (e.key === "ArrowRight") setVista((v) => Math.min(2, v + 1));
      else if (e.key === "ArrowLeft") setVista((v) => Math.max(0, v - 1));
    };
    const salta = (e: Event) => vai(passoDaHash("#" + (e as CustomEvent<string>).detail));
    const pop = () => vai(passoDaHash(location.hash));
    window.addEventListener("keydown", tasti);
    window.addEventListener("gruccia:vai", salta);
    window.addEventListener("popstate", pop);
    document.documentElement.classList.add("su-specchio");
    return () => {
      obs.kill();
      window.removeEventListener("keydown", tasti);
      window.removeEventListener("gruccia:vai", salta);
      window.removeEventListener("popstate", pop);
      document.documentElement.classList.remove("su-specchio");
    };
  }, [vai]);

  // ---------- titoli dei capitoli: lettera per lettera, la spaziatura si stringe ----------
  useEffect(() => {
    const el = radice.current?.querySelector<HTMLElement>(".capitolo h2");
    if (!el) return;
    registra();
    if (ridotto()) return;
    const split = new SplitText(el, { type: "chars", charsClass: "lettera" });
    const tl = gsap.timeline({ delay: 0.35 });
    tl.fromTo(el, { letterSpacing: "0.22em" }, { letterSpacing: "-0.018em", duration: 1.6, ease: "expo.out" }, 0);
    tl.fromTo(split.chars, { opacity: 0, yPercent: 18 }, { opacity: 1, yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.035 }, 0);
    return () => {
      tl.kill();
      split.revert();
    };
  }, [capitolo]);

  // ---------- telefono: cambio di vista con tendina orizzontale ----------
  useEffect(() => {
    const el = radice.current;
    if (!el || !telefono()) return;
    const anta = el.querySelector<HTMLElement>(`.anta[data-a="${vista}"]`);
    if (!anta || ridotto()) return;
    gsap.fromTo(anta, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "sipario", clearProps: "clipPath" });
  }, [vista]);

  // ---------- desktop: l'anta sotto il cursore si allarga (Flip) ----------
  const allarga = (a: number | null) => {
    const el = radice.current;
    if (!el || telefono() || occupato.current || a === largo) return;
    statoFlip.current = Flip.getState(el.querySelectorAll(".anta"));
    setLargo(a);
  };
  useLayoutEffect(() => {
    const st = statoFlip.current;
    if (!st) return;
    statoFlip.current = null;
    Flip.from(st, { duration: ridotto() ? 0 : 1, ease: "expo.inOut", scale: false });
  }, [largo]);

  // ---------- clic su un capo: le ante laterali si chiudono, si apre la scheda ----------
  const apri = (slug: string) => {
    const el = radice.current;
    if (!el || occupato.current) return;
    occupato.current = true;
    if (ridotto() || telefono()) {
      gsap.to(el.querySelectorAll(".anta, .didascalia"), { opacity: 0, duration: 0.4, onComplete: () => router.push(`/capi/${slug}`) });
      return;
    }
    const [s, , d] = Array.from(el.querySelectorAll<HTMLElement>(".anta"));
    const tl = gsap.timeline({ onComplete: () => router.push(`/capi/${slug}`) });
    tl.to(el.querySelectorAll(".didascalia, .capitolo, .lente"), { opacity: 0, duration: 0.5, ease: "power2.out" }, 0);
    tl.to(s, { rotateY: 178, duration: 1.1, ease: "expo.inOut" }, 0.05);
    tl.to(d, { rotateY: -178, duration: 1.1, ease: "expo.inOut" }, 0.15);
  };

  return (
    <main className="specchio-pagina" ref={radice} data-vista={vista} data-tipo={p.tipo}>
      <h1 className="sr">GRUCCIA, maison di Corso Roma ad Alessandria: la collezione Autunno–Inverno 2026</h1>

      <div className={`specchio${largo !== null ? ` largo-${largo}` : ""}`} data-tipo={p.tipo} data-vista={vista} onMouseLeave={() => allarga(null)}>
        {[0, 1, 2].map((a) => (
          <div
            key={a}
            className="anta"
            data-a={a}
            onMouseEnter={() => allarga(a)}
          >
            <div className="anta-fronte">
              <div className="vetro">
                {PASSI.map((ps, i) => {
                  const l = ps.lastre[a];
                  const f = foto(l.img);
                  const vis = i === passo;
                  const ora = caricati.has(i);
                  return (
                    <div key={i} className="strato" data-p={i} style={vis ? { visibility: "visible", opacity: 1, zIndex: 2 } : undefined} aria-hidden={!vis}>
                      {ora && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={f.src}
                          srcSet={srcset(f.src, f.width)}
                          sizes="(max-width: 760px) 100vw, 40vw"
                          width={f.width}
                          height={f.height}
                          alt={vis ? l.alt : ""}
                          loading={i === 0 ? "eager" : "lazy"}
                          fetchPriority={i === 0 && a === 1 ? "high" : "auto"}
                          decoding="async"
                          style={{ backgroundImage: f.blurDataURL ? `url(${f.blurDataURL})` : undefined }}
                          draggable={false}
                        />
                      )}
                    </div>
                  );
                })}
                {p.tipo === "capo" && (
                  <Lente src={foto(p.lastre[a].img)} attiva={largo === a} onClick={() => apri(p.capo.slug)} etichetta={`Apri la scheda: ${p.capo.nome}, ${NOME_VISTA[VISTE[a]].toLowerCase()}`} />
                )}
                {p.tipo === "maison" && <span className="anno" aria-hidden="true">{STORIA[a].anno}</span>}
                <span className="riflesso" aria-hidden="true" />
              </div>
            </div>
            <div className="anta-retro" aria-hidden="true" />
          </div>
        ))}

        {p.tipo === "appuntamento" && <Calendarietto />}
      </div>

      {capitolo && (
        <div className="capitolo" key={capitolo} aria-live="polite">
          <h2 className="t-xxl">{CAPITOLI[capitolo].titolo}</h2>
        </div>
      )}

      <div className="didascalia">
        {p.tipo === "capo" && (
          <div className="riga-capo">
            <span className="maschera">
              <span data-riga>
                <Link href={`/capi/${p.capo.slug}`} className="nome-capo" onClick={(e) => { e.preventDefault(); apri(p.capo.slug); }}>
                  {p.capo.nome}
                </Link>
              </span>
            </span>
            <span className="maschera">
              <span data-riga className="piccolo secondario">{p.capo.riga}</span>
            </span>
            <span className="maschera">
              <span data-riga className="piccolo">{euro(p.capo.prezzo)}</span>
            </span>
          </div>
        )}
        {p.tipo === "atelier" && (
          <div className="riga-tre">
            {ATELIER.map((x) => (
              <p key={x.momento} className="maschera">
                <span data-riga>
                  <span className="etichetta">{x.momento}</span> <span className="piccolo secondario">{x.frase}</span>
                </span>
              </p>
            ))}
          </div>
        )}
        {p.tipo === "maison" && (
          <div className="riga-tre">
            {STORIA.map((x) => (
              <p key={x.anno} className="maschera">
                <span data-riga>
                  <span className="etichetta">{x.titolo}</span> <span className="piccolo secondario">{x.testo}</span>
                </span>
              </p>
            ))}
          </div>
        )}
        {p.tipo === "appuntamento" && (
          <div className="riga-capo">
            <span className="maschera">
              <span data-riga className="piccolo secondario">La boutique chiude al pubblico per un&apos;ora: shopping privato, prove, sartoria.</span>
            </span>
            <span className="maschera">
              <span data-riga>
                <Link href="/su-appuntamento" className="azione sottolineata">Tutti gli appuntamenti</Link>
              </span>
            </span>
          </div>
        )}
        <div className="contatore piccolo" aria-label={`Passo ${passo + 1} di ${PASSI.length}`}>
          {String(passo + 1).padStart(2, "0")}
          <span className="secondario"> / {PASSI.length}</span>
        </div>
        <div className="viste" role="tablist" aria-label="Angolazione">
          {VISTE.map((v, i) => (
            <button key={v} type="button" role="tab" aria-selected={vista === i} className={`azione${vista === i ? " sottolineata" : ""}`} onClick={() => setVista(i)}>
              {NOME_VISTA[v]}
            </button>
          ))}
        </div>
        {passo === 0 && <p className="suggerimento etichetta secondario" aria-hidden="true">Scorrete</p>}
      </div>

      <nav className="sr" aria-label="Tutti i capi">
        <ul>
          {PASSI.map((ps) =>
            ps.tipo === "capo" ? (
              <li key={ps.id}>
                <Link href={`/capi/${ps.capo.slug}`}>
                  {ps.capo.nome}, {ps.capo.riga}, {euro(ps.capo.prezzo)}
                </Link>
              </li>
            ) : null,
          )}
          <li><Link href="/su-appuntamento">Su appuntamento</Link></li>
        </ul>
      </nav>
    </main>
  );
}

/** srcset sull'ottimizzatore di Next (AVIF/WebP) a 640, 1280 e 2400. */
export function srcset(src: string, w: number) {
  return [640, 1280, 1920]
    .filter((x) => x <= w + 1)
    .map((x) => `/_next/image?url=${encodeURIComponent(src)}&w=${x}&q=70 ${x}w`)
    .join(", ");
}

/** La lente del tessuto: segue il cursore dentro l'anta e ingrandisce la foto in quel punto. */
function Lente({ src, attiva, onClick, etichetta }: { src: ReturnType<typeof foto>; attiva: boolean; onClick: () => void; etichetta: string }) {
  const lente = useRef<HTMLSpanElement>(null);
  const muovi = (e: React.PointerEvent<HTMLButtonElement>) => {
    const l = lente.current;
    if (!l || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    // object-fit: cover, centrato
    const s = Math.max(r.width / src.width, r.height / src.height);
    const rw = src.width * s;
    const rh = src.height * s;
    const ox = (r.width - rw) / 2;
    const oy = (r.height - rh) / 2;
    const z = 2.6;
    const R = l.offsetWidth / 2;
    l.style.transform = `translate3d(${x - R}px, ${y - R}px, 0)`;
    l.style.backgroundSize = `${rw * z}px ${rh * z}px`;
    l.style.backgroundPosition = `${-((x - ox) * z - R)}px ${-((y - oy) * z - R)}px`;
  };
  return (
    <button type="button" className={`lente-area${attiva ? " attiva" : ""}`} onPointerMove={muovi} onClick={onClick} aria-label={etichetta} data-cursore="Guarda">
      <span ref={lente} className="lente" style={{ backgroundImage: attiva ? `url(${src.src})` : undefined }} aria-hidden="true" />
    </button>
  );
}
