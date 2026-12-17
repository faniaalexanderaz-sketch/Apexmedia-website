"use client";

import Lenis from "lenis";
import { useEffect, useRef, useState } from "react";
import { CLINICA } from "@data/clinica";
import { ScrollTrigger, gsap, impostaLenis, motoRidotto, prendiLenis, preparaTutto, registra } from "@/lib/moto";
import { Apex } from "./Apex";
import { useStato } from "./Stato";

const VISTE = [
  { id: "scheda", nome: "Scheda" },
  { id: "eta", nome: "Età della vita" },
  { id: "clinica", nome: "La clinica" },
  { id: "veterinari", nome: "I veterinari" },
  { id: "prenota", nome: "Prenota" },
];

const N_TAPPE = 6;

/** Posizione verticale di una vista o di una tappa della linea del tempo. */
function metaDi(id: string): { y: number; fuoco: HTMLElement | null } | null {
  const tappa = /^tappa-(\d)$/.exec(id);
  const st = ScrollTrigger.getById("eta");
  if ((tappa || id === "pronto-soccorso") && st) {
    const i = tappa ? Number(tappa[1]) : N_TAPPE - 1;
    return { y: st.start + ((st.end - st.start) * i) / (N_TAPPE - 1), fuoco: document.getElementById(id) };
  }
  const el = document.getElementById(id);
  if (!el) return null;
  if (id === "eta" && st) return { y: st.start, fuoco: el };
  const testa = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--testa")) || 0;
  const pinnata = el.closest(".pin-spacer") ?? el;
  const dentroTempo = Boolean(el.closest(".tempo")) && !st;
  return { y: Math.max(0, pinnata.getBoundingClientRect().top + window.scrollY - (dentroTempo ? testa : 0)), fuoco: el };
}

export function Guscio({ children }: { children: React.ReactNode }) {
  const { specie, cambiaSpecie, audio, scegliAudio, prenota, vaiA, registraNavigazione, calendarioAperto } = useStato();
  const tenda = useRef<HTMLDivElement>(null);
  const [vista, setVista] = useState("scheda");

  // Scorrimento morbido e navigazione con tenda.
  useEffect(() => {
    registra();
    const ridotto = motoRidotto();
    let lenis: Lenis | null = null;
    let tic: ((t: number) => void) | null = null;
    if (!ridotto) {
      lenis = new Lenis({ lerp: 0.12, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      tic = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(tic);
      gsap.ticker.lagSmoothing(0);
      impostaLenis(lenis);
    }

    const salta = (y: number) => {
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
      ScrollTrigger.update();
    };
    const fuoco = (el: HTMLElement | null) => {
      const t = el?.matches("h1,h2,h3,[tabindex]") ? el : el?.querySelector<HTMLElement>("h1,h2,h3");
      t?.focus({ preventScroll: true });
    };
    registraNavigazione((id) => {
      preparaTutto();
      const meta = metaDi(id);
      if (!meta) return;
      const distanza = Math.abs(meta.y - window.scrollY);
      const velo = tenda.current;
      if (ridotto || !velo) {
        salta(meta.y);
        fuoco(meta.fuoco);
        return;
      }
      if (distanza < window.innerHeight * 1.1) {
        lenis?.scrollTo(meta.y, { duration: 0.9, force: true, onComplete: () => fuoco(meta.fuoco) });
        return;
      }
      // Salto lungo: la tenda scende, la pagina cambia posizione, la tenda esce dal basso.
      gsap
        .timeline()
        .set(velo, { display: "block", clipPath: "inset(0 0 100% 0)" })
        .to(velo, { clipPath: "inset(0 0 0% 0)", duration: 0.5, ease: "tenda" })
        .add(() => {
          salta(meta.y);
          fuoco(meta.fuoco);
        })
        .to(velo, { clipPath: "inset(100% 0 0 0)", duration: 0.55, ease: "tenda" }, "+=0.08")
        .set(velo, { display: "none" });
    });

    const oss = new IntersectionObserver(
      (voci) => {
        for (const v of voci) if (v.isIntersecting) setVista(v.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const v of VISTE) {
      const el = document.getElementById(v.id);
      if (el) oss.observe(el);
    }
    const rinfresca = () => {
      if (ScrollTrigger.getAll().length) ScrollTrigger.refresh();
    };
    document.fonts.ready.then(rinfresca);
    window.addEventListener("load", rinfresca);
    return () => {
      oss.disconnect();
      window.removeEventListener("load", rinfresca);
      if (tic) gsap.ticker.remove(tic);
      lenis?.destroy();
      impostaLenis(null);
    };
  }, [registraNavigazione]);

  useEffect(() => {
    const l = prendiLenis();
    if (!l) return;
    if (calendarioAperto) l.stop();
    else l.start();
  }, [calendarioAperto]);

  return (
    <>
      <a className="salta" href="#prenota" onClick={(e) => { e.preventDefault(); prenota(); }}>
        Vai alla prenotazione
      </a>
      <a className="salta" href="#clinica" onClick={(e) => { e.preventDefault(); vaiA("clinica"); }}>
        Vai a orari e contatti
      </a>
      <header className="testa">
        <a className="testa-nome" href="#scheda" onClick={(e) => { e.preventDefault(); vaiA("scheda"); }}>
          <span className="testa-nome-lungo">Clinica Veterinaria Rossetti</span>
          <span className="testa-nome-corto">Clinica Rossetti</span>
        </a>
        <div className="interruttore" role="radiogroup" aria-label="Specie dell'animale">
          {(["cane", "gatto"] as const).map((s) => (
            <button key={s} type="button" role="radio" aria-checked={specie === s} onClick={() => cambiaSpecie(s)}>
              {s === "cane" ? "Cane" : "Gatto"}
            </button>
          ))}
          <span className="interruttore-pomello" data-specie={specie} aria-hidden="true" />
        </div>
        <a className="testa-soccorso" href="#pronto-soccorso" onClick={(e) => { e.preventDefault(); vaiA("pronto-soccorso"); }}>
          Pronto soccorso<span className="testa-soccorso-numero"> {CLINICA.prontoSoccorso}</span>
        </a>
        <button type="button" className="pillola testa-prenota" onClick={() => prenota()}>
          Prenota una visita
        </button>
      </header>

      <main id="contenuto">{children}</main>

      <nav className="fascia" aria-label="Viste del sito">
        <Apex />
        <ul className="fascia-viste">
          {VISTE.map((v) => (
            <li key={v.id}>
              <a href={`#${v.id}`} aria-current={vista === v.id ? "true" : undefined} onClick={(e) => { e.preventDefault(); if (v.id === "prenota") prenota(); else vaiA(v.id); }}>
                {v.nome}
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="fascia-audio" aria-pressed={audio === true} onClick={() => scegliAudio(!(audio === true))}>
          Audio: {audio === true ? "attivo" : "spento"}
        </button>
      </nav>
      <div className="tenda" ref={tenda} aria-hidden="true" />
    </>
  );
}
