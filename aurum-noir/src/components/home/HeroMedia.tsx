"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger, puntatoreFine, riduciMovimento } from "@/lib/gsap";
import type { ScenaLatta } from "./scenaLatta";

declare global {
  interface Window {
    __fotogramma?: (t: number) => void;
  }
}

function webgl() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Desktop: latta 3D (Three.js caricato in modo lazy). Scorrendo il coperchio si solleva e ruota,
 * il prodotto segue il cursore con inerzia. Mobile: video loop di 6 s con poster. Movimento ridotto: solo poster.
 */
export function HeroMedia() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [modo, setModo] = useState<"poster" | "3d" | "video">("poster");
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    const registra = new URLSearchParams(location.search).has("registra");
    if (riduciMovimento() && !registra) return;
    const desktop = window.matchMedia("(min-width: 1024px)").matches && puntatoreFine();
    const scelta = (desktop || registra) && webgl() ? "3d" : "video";
    if (scelta === "3d") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- scelta del media dopo il montaggio (dipende da schermo e GPU)
      setModo(scelta);
      return;
    }
    // il video (0,5 MB) parte solo a pagina caricata: prima la banda serve a testi, font e poster
    const via = () => setTimeout(() => setModo("video"), 300);
    if (document.readyState === "complete") via();
    else window.addEventListener("load", via, { once: true });
    return () => window.removeEventListener("load", via);
  }, []);

  useEffect(() => {
    if (modo !== "3d") return;
    let scena: ScenaLatta | null = null;
    let st: ScrollTrigger | null = null;
    let vivo = true;
    const registra = new URLSearchParams(location.search).has("registra");
    const carica = () =>
      import("./scenaLatta").then(({ creaScena }) => {
        if (!vivo || !canvas.current) return;
        scena = creaScena(canvas.current, { perle: 1500 });
        if (registra) {
          window.__fotogramma = (t) => scena?.fotogramma(t);
          setPronto(true);
          return;
        }
        const sezione = box.current!.closest("section")!;
        st = ScrollTrigger.create({
          trigger: sezione,
          start: "top top",
          end: "+=85%",
          pin: true,
          scrub: 0.6,
          onUpdate: (s) => scena?.setProgresso(s.progress),
        });
        const io = new IntersectionObserver(([e]) => (e.isIntersecting ? scena?.avvia() : scena?.ferma()));
        io.observe(canvas.current);
        const muovi = (e: PointerEvent) => scena?.setPuntatore((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
        const ridim = () => scena?.ridimensiona();
        window.addEventListener("pointermove", muovi, { passive: true });
        window.addEventListener("resize", ridim);
        setPronto(true);
        pulizia = () => {
          io.disconnect();
          window.removeEventListener("pointermove", muovi);
          window.removeEventListener("resize", ridim);
        };
      });
    let pulizia = () => {};
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 300));
    const h = idle(() => carica(), { timeout: 1500 } as IdleRequestOptions);
    return () => {
      vivo = false;
      if (window.cancelIdleCallback && typeof h === "number") window.cancelIdleCallback(h);
      pulizia();
      st?.kill();
      scena?.distruggi();
    };
  }, [modo]);

  return (
    <div ref={box} className="relative h-full w-full">
      <Image
        src="/media/latta-poster.webp"
        alt="Latta di caviale Aurum Noir aperta, perle nere lucide sotto il coperchio d'oro"
        fill
        fetchPriority="high"
        loading="eager"
        sizes="(min-width:1024px) 55vw, 100vw"
        className={`object-contain transition-opacity duration-700 ${pronto || modo === "video" ? "opacity-0" : "opacity-100"}`}
      />
      {modo === "3d" ? <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${pronto ? "opacity-100" : "opacity-0"}`} /> : null}
      {modo === "video" ? (
        <video className="absolute inset-0 h-full w-full object-contain" autoPlay muted loop playsInline preload="auto" poster="/media/latta-poster.webp" aria-hidden="true">
          <source src="/media/latta-loop.webm" type="video/webm" />
          <source src="/media/latta-loop.mp4" type="video/mp4" />
        </video>
      ) : null}
    </div>
  );
}
