"use client";
// Cursore della casa, solo con mouse: un anello che "porta" la scia. Sopra gli elementi dice cosa succede.
import { useEffect, useRef, useState } from "react";
import { gsap, menoMovimento } from "@/lib/movimento";

export function Cursore() {
  const el = useRef<HTMLDivElement>(null);
  const [attivo, setAttivo] = useState(false);
  const [testo, setTesto] = useState("");

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || menoMovimento()) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAttivo(true);
    document.documentElement.classList.add("ha-cursore");
    return () => document.documentElement.classList.remove("ha-cursore");
  }, []);

  useEffect(() => {
    if (!attivo || !el.current) return;
    const x = gsap.quickTo(el.current, "x", { duration: 0.45, ease: "power3" });
    const y = gsap.quickTo(el.current, "y", { duration: 0.45, ease: "power3" });
    const muovi = (e: PointerEvent) => {
      el.current?.classList.add("vivo");
      x(e.clientX);
      y(e.clientY);
      const t = (e.target as HTMLElement).closest<HTMLElement>("a, button, label, [data-cursore]");
      const etichetta = t?.dataset.cursore ?? (t ? "" : "");
      el.current?.classList.toggle("su", !!t);
      setTesto(etichetta);
    };
    addEventListener("pointermove", muovi, { passive: true });
    return () => removeEventListener("pointermove", muovi);
  }, [attivo]);

  if (!attivo) return null;
  return (
    <div ref={el} className="cursore" aria-hidden>
      {testo && <span>{testo}</span>}
    </div>
  );
}
