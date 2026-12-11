"use client";
// Cursore personalizzato: cerchio dorato che diventa "Scopri" sopra i prodotti ([data-cursore]).
// CTA magnetiche: [data-magnetico] segue il puntatore e torna al suo posto con un rimbalzo.
// Solo con mouse/trackpad e movimento ammesso.
import { useEffect, useRef } from "react";
import { gsap, puntatoreFine, riduciMovimento } from "@/lib/gsap";

export function Cursore() {
  const anello = useRef<HTMLDivElement>(null);
  const punto = useRef<HTMLDivElement>(null);
  const testo = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!puntatoreFine() || riduciMovimento()) return;
    const a = anello.current!, p = punto.current!, t = testo.current!;
    document.documentElement.classList.add("cursore-on");
    gsap.set([a, p], { xPercent: -50, yPercent: -50, opacity: 0 });
    const ax = gsap.quickTo(a, "x", { duration: 0.55, ease: "power3" });
    const ay = gsap.quickTo(a, "y", { duration: 0.55, ease: "power3" });
    const px = gsap.quickTo(p, "x", { duration: 0.12, ease: "power3" });
    const py = gsap.quickTo(p, "y", { duration: 0.12, ease: "power3" });
    let stato = "";
    let magnete: HTMLElement | null = null;

    const muovi = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      gsap.to([a, p], { opacity: 1, duration: 0.3, overwrite: "auto" });
      ax(e.clientX);
      ay(e.clientY);
      px(e.clientX);
      py(e.clientY);
      const el = e.target as HTMLElement;
      const scopri = el.closest<HTMLElement>("[data-cursore]");
      const cliccabile = el.closest("a, button, [role=button], label, summary, select");
      const nuovo = scopri ? "scopri" : cliccabile ? "link" : "";
      if (nuovo !== stato) {
        stato = nuovo;
        t.textContent = scopri?.dataset.cursore ?? "";
        gsap.to(a, {
          width: nuovo === "scopri" ? 92 : nuovo === "link" ? 52 : 34,
          height: nuovo === "scopri" ? 92 : nuovo === "link" ? 52 : 34,
          backgroundColor: nuovo === "scopri" ? "rgba(201,162,75,0.92)" : "rgba(201,162,75,0)",
          borderColor: nuovo === "link" ? "rgba(232,211,160,0.9)" : "rgba(201,162,75,0.7)",
          duration: 0.45,
          ease: "expo.out",
        });
        gsap.to(t, { opacity: nuovo === "scopri" ? 1 : 0, duration: 0.25 });
        gsap.to(p, { opacity: nuovo === "scopri" ? 0 : 1, duration: 0.2 });
      }
      // --- magnetismo ---
      const m = el.closest<HTMLElement>("[data-magnetico]");
      if (magnete && magnete !== m) {
        gsap.to(magnete, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });
        magnete = null;
      }
      if (m) {
        magnete = m;
        const r = m.getBoundingClientRect();
        const forza = Number(m.dataset.magnetico || 0.3);
        gsap.to(m, { x: (e.clientX - (r.left + r.width / 2)) * forza, y: (e.clientY - (r.top + r.height / 2)) * forza, duration: 0.5, ease: "power3.out" });
      }
    };
    const esci = () => gsap.to([a, p], { opacity: 0, duration: 0.3 });
    const premi = () => gsap.to(a, { scale: 0.82, duration: 0.15, yoyo: true, repeat: 1 });
    window.addEventListener("pointermove", muovi, { passive: true });
    document.documentElement.addEventListener("pointerleave", esci);
    window.addEventListener("pointerdown", premi);
    return () => {
      document.documentElement.classList.remove("cursore-on");
      window.removeEventListener("pointermove", muovi);
      document.documentElement.removeEventListener("pointerleave", esci);
      window.removeEventListener("pointerdown", premi);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[95] hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      <div ref={anello} className="fixed top-0 left-0 grid h-[34px] w-[34px] place-items-center rounded-full border border-aurum/70 opacity-0">
        <span ref={testo} className="text-[10px] font-semibold tracking-[0.2em] text-noir uppercase opacity-0" />
      </div>
      <div ref={punto} className="fixed top-0 left-0 h-[5px] w-[5px] rounded-full bg-perla opacity-0" />
    </div>
  );
}
