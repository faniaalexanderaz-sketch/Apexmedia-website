"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Lancette } from "./Lancette";
import { BOTTEGA } from "@data/bottega";
import { useCarrello } from "@/lib/carrello";

const VOCI = [
  { ora: 12, num: "XII", testo: "La bottega", href: "/#bottega" },
  { ora: 2, num: "II", testo: "Come lo facciamo", href: "/#metodo" },
  { ora: 4, num: "IV", testo: "La collezione", href: "/collezione" },
  { ora: 6, num: "VI", testo: "Revisione", href: "/revisione" },
  { ora: 8, num: "VIII", testo: "Stato riparazione", href: "/revisione/stato" },
  { ora: 10, num: "X", testo: "Contatti", href: "/#contatti" },
];

export function Menu() {
  const [aperto, setAperto] = useState(false);
  const [puntata, setPuntata] = useState<number | null>(null);
  const pannello = useRef<HTMLDivElement>(null);
  const bottone = useRef<HTMLButtonElement>(null);
  const righe = useCarrello();

  const chiudi = useCallback(() => setAperto(false), []);

  useEffect(() => {
    const apri = () => setAperto((a) => !a);
    window.addEventListener("tp:menu", apri);
    return () => window.removeEventListener("tp:menu", apri);
  }, []);

  useEffect(() => {
    const el = pannello.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    if (aperto) {
      document.documentElement.classList.add("menu-aperto");
      gsap.set(el, { visibility: "visible" });
      const r = bottone.current!.getBoundingClientRect();
      const tl = gsap.timeline({ defaults: { ease: "tp.molla" } });
      tl.fromTo(el, { clipPath: `circle(0px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)` }, { clipPath: `circle(150vmax at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)`, duration: 0.8 })
        .fromTo(q(".m-quadrante"), { rotate: -30, scale: 0.86, opacity: 0 }, { rotate: 0, scale: 1, opacity: 1, duration: 1.1 }, 0.05)
        .fromTo(q(".m-voce"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05 }, 0.3)
        .fromTo(q(".m-info"), { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.5);
      (q(".m-voce a")[0] as HTMLElement)?.focus({ preventScroll: true });
      return () => {
        tl.kill();
      };
    } else if (el.style.visibility === "visible") {
      document.documentElement.classList.remove("menu-aperto");
      const r = bottone.current!.getBoundingClientRect();
      gsap.to(el, {
        clipPath: `circle(0px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)`,
        duration: 0.55,
        ease: "tp.scatto",
        onComplete: () => {
          gsap.set(el, { visibility: "hidden" });
        },
      });
    }
  }, [aperto]);

  useEffect(() => {
    if (!aperto) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        chiudi();
        bottone.current?.focus();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [aperto, chiudi]);

  return (
    <>
      <button
        ref={bottone}
        className="m-bottone"
        onClick={() => setAperto((a) => !a)}
        aria-expanded={aperto}
        aria-controls="indice"
        aria-label={aperto ? "Chiudi l'indice" : "Apri l'indice"}
      >
        <Lancette dimensione={52} />
        <span className="m-etichetta mono">{aperto ? "Chiudi" : "Indice"}</span>
      </button>

      <div id="indice" ref={pannello} className="m-pannello" role="dialog" aria-modal="true" aria-label="Indice" style={{ visibility: "hidden" }}>
        <div className="m-quadrante">
          <Lancette dimensione={1000} tacche={12} forzaOra={puntata} className="m-svg" />
          <ol className="m-voci">
            {VOCI.map((v) => {
              const a = (v.ora % 12) * 30 * (Math.PI / 180);
              return (
                <li
                  key={v.ora}
                  className="m-voce"
                  style={{ ["--x" as string]: `${(50 + Math.sin(a) * 31).toFixed(2)}%`, ["--y" as string]: `${(50 - Math.cos(a) * 31).toFixed(2)}%` }}
                >
                  <Link
                    href={v.href}
                    onClick={chiudi}
                    onMouseEnter={() => setPuntata(v.ora)}
                    onMouseLeave={() => setPuntata(null)}
                    onFocus={() => setPuntata(v.ora)}
                    onBlur={() => setPuntata(null)}
                  >
                    <span className="mono ottone">{v.num}</span>
                    <span className="m-testo">{v.testo}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <Link href="/carrello" onClick={chiudi} className="m-centro mono">
            Carrello · <span className="cifre">{righe.length}</span>
          </Link>
        </div>
        <div className="m-info m-info-sx mono">
          <p className="ottone">{BOTTEGA.nome} · {BOTTEGA.sottotitolo}</p>
          <p>{BOTTEGA.via}, {BOTTEGA.citta}</p>
          {BOTTEGA.orari.map((o) => (
            <p key={o.giorni} className="acciaio">{o.giorni}: {o.ore}</p>
          ))}
        </div>
        <div className="m-info m-info-dx mono">
          <p>Le lancette segnano la tua ora.</p>
          <p className="acciaio">Esc per chiudere · M per riaprire</p>
          <a href="https://infoapex.eu" target="_blank" rel="noopener" className="filo">Demo · Apex Media ↗</a>
        </div>
      </div>
    </>
  );
}
