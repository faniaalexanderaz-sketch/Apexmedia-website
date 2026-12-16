"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SALA } from "@data/sala";

const VOCI = [
  { id: "stasera", nome: "Stasera", nota: "Il film di stasera e quanto manca", tasto: "1" },
  { id: "programma", nome: "Programma", nota: "Quattordici giorni su una pellicola", tasto: "2" },
  { id: "rassegne", nome: "Rassegne", nota: "Città di notte, registe, il muto", tasto: "3" },
  { id: "cineforum", nome: "Cineforum", nota: "Il mercoledì alle 21, e la tessera", tasto: "4" },
  { id: "sala", nome: "La sala", nota: "Si accendono le luci: com'è, dove sta", tasto: "5" },
  { id: "biglietti", nome: "Biglietti", nota: "Scegli il posto dalla pianta", tasto: "B" },
];

export default function Menu({ aperto, chiudi, scegli }: { aperto: boolean; chiudi: () => void; scegli: (id: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const primo = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const carta = el.querySelector(".foglio")!;
    const piega = el.querySelector(".foglio-piega")!;
    const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tl = gsap.timeline({ defaults: { overwrite: "auto" } });
    if (aperto) {
      tl.set(el, { visibility: "visible" })
        .to(el.querySelector(".velo"), { opacity: 1, duration: ridotto ? 0 : 0.5, ease: "power2.out" }, 0)
        .fromTo(carta, { yPercent: 110, rotate: -2 }, { yPercent: 0, rotate: -0.6, duration: ridotto ? 0 : 0.8, ease: "expo.out" }, 0)
        .fromTo(piega, { rotateX: -100 }, { rotateX: 0, duration: ridotto ? 0 : 0.7, ease: "power3.out" }, ridotto ? 0 : 0.35)
        .fromTo(el.querySelectorAll(".voce"), { y: 14, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.04, duration: ridotto ? 0 : 0.45, ease: "power3.out" }, ridotto ? 0 : 0.45)
        .add(() => primo.current?.focus({ preventScroll: true }));
    } else {
      tl.to(carta, { yPercent: 115, rotate: -3, duration: ridotto ? 0 : 0.55, ease: "power3.in" }, 0)
        .to(el.querySelector(".velo"), { opacity: 0, duration: ridotto ? 0 : 0.4, ease: "power2.in" }, 0.1)
        .set(el, { visibility: "hidden" });
    }
    return () => {
      tl.kill();
    };
  }, [aperto]);

  return (
    <div className="menu" ref={ref} inert={!aperto} role="dialog" aria-modal="true" aria-label="Programma di sala" style={{ visibility: "hidden" }}>
      <div className="velo" onClick={chiudi} />
      <div className="foglio">
        <div className="foglio-testa">
          <span>Programma di sala</span>
          <span>N. {new Date().getFullYear() - SALA.dal} · stagione 2026/27</span>
        </div>
        <p className="foglio-titolo">Cinema Moderno</p>
        <div className="foglio-piega">
          <nav aria-label="Sezioni">
            <ol>
              {VOCI.map((v, i) => (
                <li key={v.id} className="voce">
                  <button ref={i === 0 ? primo : undefined} onClick={() => scegli(v.id)}>
                    <span className="v-num">{String(i + 1).padStart(2, "0")}</span>
                    <span className="v-nome">{v.nome}</span>
                    <span className="v-nota">{v.nota}</span>
                    <kbd>{v.tasto}</kbd>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          <div className="foglio-piede">
            <span>
              {SALA.indirizzo}, {SALA.citta} · {SALA.cassa}
            </span>
            <span>
              Demo realizzata da <a href="https://infoapex.eu" target="_blank" rel="noopener">Apex Media</a>. Attività non reale.
            </span>
          </div>
          <button className="foglio-chiudi" onClick={chiudi}>
            Rimetti sotto la poltrona <kbd>Esc</kbd>
          </button>
        </div>
      </div>
    </div>
  );
}
