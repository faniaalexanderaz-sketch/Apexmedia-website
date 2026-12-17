"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { CLINICA } from "@data/clinica";
import type { Specie } from "@data/tappe";
import { clicLaser, tintinnio } from "@/lib/audio";
import { dataDa, dataPunti } from "@/lib/eta";
import { caricaTrascina, gsap, motoRidotto, registra } from "@/lib/moto";
import type { Dati } from "./medaglietta/incisione";
import type { Scheda } from "./Stato";

const Scena = dynamic(() => import("./medaglietta/Scena"), { ssr: false });

/** Dalla scheda alle quattro righe incise. */
export function datiIncisi(s: Scheda, specie: Specie): Dati {
  const nascita = dataDa(s.nascita);
  const peso = s.peso.trim().replace(".", ",");
  const chip = s.microchip.replace(/\D/g, "");
  if (specie === "cane") {
    return {
      nome: s.nome.trim().toUpperCase(),
      riga1: nascita ? `CANE · NATO IL ${dataPunti(nascita)}` : "",
      riga2: peso ? `PESO ${peso} KG` : "",
      chip: chip ? `MICROCHIP ${chip}` : "",
    };
  }
  return {
    nome: s.nome.trim().toUpperCase(),
    riga1: nascita ? `GATTO · ${dataPunti(nascita)}` : "",
    riga2: peso ? `${peso} KG` : "",
    chip,
  };
}

/** Il 3D si usa solo dove regge: niente WebGL, poca memoria o moto ridotto → riprese statiche. */
function puoTreD(): boolean {
  if (motoRidotto()) return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
  if (navigator.hardwareConcurrency !== undefined && navigator.hardwareConcurrency < 4) return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

const QUADRI = 12;

type Props = {
  specie: Specie;
  dati: Dati;
  /** Incide subito, senza animazione: nella conferma. */
  immediata?: boolean;
  /** Carica il 3D solo dopo il primo gesto o quando entra nello schermo. */
  attesa?: "gesto" | "vista";
  compatta?: boolean;
};

export function Medaglietta({ specie, dati, immediata, attesa = "vista", compatta }: Props) {
  const riquadro = useRef<HTMLDivElement>(null);
  const [modo, setModo] = useState<"attesa" | "3d" | "statica">("attesa");
  const [pronta, setPronta] = useState(false);
  // La scena montata adesso ha già disegnato: finché è falso si vede la ripresa statica.
  const [disegnata, setDisegnata] = useState(false);
  const [retro, setRetro] = useState(false);
  const [inVista, setInVista] = useState(false);
  const [rientro, setRientro] = useState(false);
  const prontaRef = useRef(false);
  const [quadro, setQuadro] = useState(0);
  const leggera = useMemo(() => typeof window !== "undefined" && window.matchMedia("(max-width: 820px)").matches, []);

  // Si decide una volta sola quale versione mostrare, e quando caricarla.
  useEffect(() => {
    const el = riquadro.current;
    if (!el) return;
    if (!puoTreD()) {
      setModo("statica");
      return;
    }
    let fatto = false;
    const carica = () => {
      if (fatto) return;
      fatto = true;
      setModo("3d");
      pulisci();
    };
    const eventi = ["pointerdown", "pointermove", "keydown", "touchstart", "wheel"] as const;
    const pulisci = () => eventi.forEach((e) => window.removeEventListener(e, carica));
    if (attesa === "gesto") eventi.forEach((e) => window.addEventListener(e, carica, { once: true, passive: true }));
    else carica();
    return pulisci;
  }, [attesa]);

  useEffect(() => {
    const el = riquadro.current;
    if (!el) return;
    const oss = new IntersectionObserver(([v]) => {
      setInVista(v.isIntersecting);
      // Uscita dallo schermo a incisione fatta: al rientro la piastrina è già incisa, senza suoni.
      if (!v.isIntersecting && prontaRef.current) {
        setRientro(true);
        setDisegnata(false);
      }
    }, { rootMargin: "120px" });
    oss.observe(el);
    return () => oss.disconnect();
  }, []);

  // Versione statica: dodici riprese, si gira trascinando.
  useEffect(() => {
    if (modo !== "statica") return;
    const el = riquadro.current;
    if (!el) return;
    registra();
    const stato = { x: 0 };
    const applica = () => {
      const n = Math.round(stato.x / 46);
      setQuadro(((n % QUADRI) + QUADRI) % QUADRI);
    };
    let d: { kill: () => void } | null = null;
    let via = false;
    caricaTrascina().then((Draggable) => {
      if (via) return;
      [d] = Draggable.create(document.createElement("div"), {
        trigger: el,
        type: "x",
        inertia: !motoRidotto(),
        onDrag() {
          stato.x = this.x;
          applica();
        },
        onThrowUpdate() {
          stato.x = this.x;
          applica();
        },
        snap: { x: (v: number) => Math.round(v / (46 * 6)) * 46 * 6 },
      });
    });
    return () => {
      via = true;
      d?.kill();
    };
  }, [modo]);

  useEffect(() => {
    if (modo !== "statica") return;
    const el = riquadro.current?.querySelector(".medaglietta-statica");
    if (el && !motoRidotto()) gsap.fromTo(el, { opacity: 0.6 }, { opacity: 1, duration: 0.4 });
  }, [modo, specie]);

  const fronteStatico = quadro === 0;
  const retroStatico = quadro === QUADRI / 2;
  const descrizione = dati.nome
    ? `Medaglietta in acciaio di ${dati.nome}. ${[dati.riga1, dati.riga2, dati.chip].filter(Boolean).join(". ")}. Sul retro: ${CLINICA.nome}, ${CLINICA.telefono}.`
    : `Medaglietta in acciaio senza incisione. Sul retro: ${CLINICA.nome}, ${CLINICA.telefono}.`;

  return (
    <div className={`medaglietta ${compatta ? "medaglietta--compatta" : ""}`}>
      <div className="medaglietta-riquadro" ref={riquadro} role="img" aria-label={descrizione} data-modo={modo}>
        {(modo !== "3d" || !disegnata) && (
          <div className="medaglietta-statica" data-specie={specie}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/medaglietta/${specie}-${String(modo === "statica" ? quadro : 0).padStart(2, "0")}.webp`} alt="" width={900} height={900} draggable={false} decoding="async" fetchPriority={compatta || immediata ? "auto" : "high"} />
            {(modo !== "statica" || fronteStatico) && (
              <svg className="medaglietta-testo" viewBox="0 0 900 900" aria-hidden="true">
                {specie === "cane" ? (
                  <g textAnchor="middle">
                    <text x="450" y="422" className="inc-nome" textLength={dati.nome.length > 7 ? 452 : undefined} lengthAdjust="spacingAndGlyphs">{dati.nome}</text>
                    <text x="450" y="490" className="inc-riga">{dati.riga1}</text>
                    <text x="450" y="541" className="inc-riga">{dati.riga2}</text>
                    <text x="450" y="589" className="inc-chip">{dati.chip}</text>
                  </g>
                ) : (
                  <g textAnchor="middle">
                    <text x="450" y="440" className="inc-nome inc-nome--gatto" textLength={dati.nome.length > 6 ? 330 : undefined} lengthAdjust="spacingAndGlyphs">{dati.nome}</text>
                    <text x="450" y="506" className="inc-riga inc-riga--gatto">{dati.riga1}</text>
                    <text x="450" y="554" className="inc-riga inc-riga--gatto">{dati.riga2}</text>
                    <path id="arco-chip" d="M 268 466 A 182 182 0 0 0 632 466" fill="none" />
                    <text className="inc-chip inc-chip--gatto"><textPath href="#arco-chip" startOffset="50%">{dati.chip}</textPath></text>
                  </g>
                )}
              </svg>
            )}
            {modo === "statica" && retroStatico && <span className="visuallyhidden">Retro: {CLINICA.nome}, {CLINICA.telefono}</span>}
          </div>
        )}
        {modo === "3d" && (
          <div className="medaglietta-3d" data-pronta={disegnata}>
            {(inVista || !pronta) && (
              <Scena
                forma={specie}
                dati={dati}
                retro={retro}
                onFaccia={setRetro}
                onFermo={tintinnio}
                onCarattere={clicLaser}
                immediata={immediata}
                incisaAllAvvio={rientro}
                leggera={leggera}
                onPronta={() => {
                  prontaRef.current = true;
                  setPronta(true);
                  setDisegnata(true);
                }}
              />
            )}
          </div>
        )}
      </div>
      <div className="medaglietta-comandi">
        <span className="t-micro">Trascina per girare la medaglietta.</span>
        <button
          type="button"
          className="link"
          onClick={() => {
            if (modo === "statica") setQuadro((q) => (q === 0 ? QUADRI / 2 : 0));
            else setRetro((r) => !r);
          }}
        >
          {(modo === "statica" ? retroStatico : retro) ? "Mostra il fronte" : "Mostra il retro"}
        </button>
      </div>
    </div>
  );
}
