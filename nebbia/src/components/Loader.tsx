"use client";
// Loader d'autore, solo alla prima visita e al massimo 1,4 s: la parola si condensa nella nebbia piena, poi la nebbia si apre.
import { useEffect, useRef, useState } from "react";
import { gsap, menoMovimento } from "@/lib/movimento";
import { DENSITA_MURO, nebbia } from "@/lib/nebbia";

export function Loader() {
  const [mostra, setMostra] = useState(false);
  const parola = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // solo se si entra dalla copertina: chi arriva da un link diretto (cassa, scheda) va subito al punto
    if (location.pathname !== "/" || localStorage.getItem("nebbia-visto") === "1" || menoMovimento()) return;
    localStorage.setItem("nebbia-visto", "1");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMostra(true);
  }, []);

  useEffect(() => {
    if (!mostra || !parola.current) return;
    nebbia.densita(DENSITA_MURO, true);
    const lettere = parola.current.querySelectorAll("span");
    const tl = gsap.timeline({ onComplete: () => setMostra(false) });
    tl.fromTo(lettere, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, ease: "nebbia" })
      .add(() => nebbia.dirada(1.2), 0.75)
      .to(lettere, { opacity: 0, y: -8, duration: 0.5, stagger: 0.03, ease: "vapore" }, 0.85);
    return () => {
      tl.kill();
    };
  }, [mostra]);

  if (!mostra) return null;
  return (
    <div className="loader" aria-hidden>
      <div className="loader__parola" ref={parola}>
        {"Nebbia".split("").map((c, i) => (
          <span key={i} style={{ display: "inline-block", opacity: 0 }}>
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}
