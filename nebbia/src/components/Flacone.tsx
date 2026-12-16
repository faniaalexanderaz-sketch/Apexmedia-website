"use client";
// Il flacone che si condensa dalla nebbia mentre scorri, ruota appena seguendo il cursore,
// e lascia comparire le note come etichette legate da un filo.
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Profumo } from "@data/profumi";
import { altezzaFlacone, FLACONI } from "@/lib/immagini";
import { gsap, gsapPronto, menoMovimento, ScrollTrigger } from "@/lib/movimento";

type Misure = { W: number; H: number; bw: number; bh: number; base: number };

const LIVELLI = [
  { chiave: "testa", y: 0.16, lato: "d", rot: -2.5 },
  { chiave: "cuore", y: 0.47, lato: "s", rot: 2 },
  { chiave: "fondo", y: 0.8, lato: "d", rot: -1.5 },
] as const;

export function Flacone({ p, idFlacone, priorita }: { p: Profumo; idFlacone?: string; priorita?: boolean }) {
  const img = FLACONI[p.slug];
  const alt = altezzaFlacone(img);
  const scena = useRef<HTMLDivElement>(null);
  const corpo = useRef<HTMLDivElement>(null);
  const nitido = useRef<HTMLDivElement>(null);
  const sfocato = useRef<HTMLDivElement>(null);
  const riflesso = useRef<HTMLDivElement>(null);
  const [m, setM] = useState<Misure | null>(null);
  const [attivo, setAttivo] = useState(false);

  // si prepara solo quando il flacone si avvicina: all'apertura la pagina resta leggera
  useEffect(() => {
    const el = scena.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (voci) => {
        if (!voci.some((v) => v.isIntersecting)) return;
        io.disconnect();
        setAttivo(true);
      },
      { rootMargin: "100% 0px 100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // misure in pixel per etichette e fili
  useLayoutEffect(() => {
    const el = scena.current;
    if (!el || !attivo) return;
    const calcola = () => {
      const W = el.clientWidth, H = el.clientHeight;
      const bh = H * 0.78 * alt;
      const bw = bh * (img.width / img.height);
      setM({ W, H, bw, bh, base: H * 0.88 });
    };
    calcola();
    const ro = new ResizeObserver(calcola);
    ro.observe(el);
    return () => ro.disconnect();
  }, [alt, img, attivo]);

  // condensa + etichette + rotazione
  useEffect(() => {
    gsapPronto();
    const el = scena.current;
    if (!el || !m) return;
    const etichette = el.querySelectorAll(".etichetta");
    const fili = el.querySelectorAll<SVGPathElement>(".fili path");
    if (menoMovimento()) {
      gsap.set(sfocato.current, { opacity: 0 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(corpo.current, { scale: 1.07, yPercent: 6 }, { scale: 1, yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 92%", end: "center 55%", scrub: 0.8 } });
      gsap.fromTo(nitido.current, { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "center 55%", scrub: 0.8 } });
      gsap.fromTo(sfocato.current, { opacity: 0.85 }, { opacity: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 70%", end: "center 50%", scrub: 0.8 } });
      fili.forEach((f) => {
        const l = f.getTotalLength();
        gsap.set(f, { strokeDasharray: l, strokeDashoffset: l });
      });
      gsap.set(etichette, { opacity: 0, scale: 0.92, y: 8 });
      ScrollTrigger.create({
        trigger: el,
        start: "center 62%",
        once: true,
        onEnter: () => {
          gsap.to(fili, { strokeDashoffset: 0, duration: 0.9, ease: "nebbia", stagger: 0.18 });
          gsap.to(etichette, { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: "nebbia", stagger: 0.18, delay: 0.35 });
        },
      });
    }, el);

    // rotazione: col mouse segue il cursore, col dito segue lo scorrimento
    const fine = matchMedia("(pointer: fine)").matches;
    const ry = gsap.quickTo(corpo.current, "rotationY", { duration: 1.2, ease: "power3" });
    const rz = gsap.quickTo(corpo.current, "rotationZ", { duration: 1.2, ease: "power3" });
    const rx = gsap.quickTo(riflesso.current, "xPercent", { duration: 1.2, ease: "power3" });
    let vicino = false;
    const io = new IntersectionObserver(([e]) => (vicino = e.isIntersecting));
    io.observe(el);
    const muovi = (e: PointerEvent) => {
      if (!vicino) return;
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2);
      const ny = (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2);
      ry(gsap.utils.clamp(-1, 1, nx) * 14);
      rz(gsap.utils.clamp(-1, 1, nx) * -1.5 + gsap.utils.clamp(-1, 1, ny) * 0.8);
      rx(gsap.utils.clamp(-1, 1, nx) * 35);
    };
    let st: ScrollTrigger | undefined;
    if (fine) addEventListener("pointermove", muovi, { passive: true });
    else
      st = ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (s) => {
          ry((s.progress - 0.5) * 18);
          rx((s.progress - 0.5) * 60);
        },
      });
    return () => {
      ctx.revert();
      io.disconnect();
      st?.kill();
      removeEventListener("pointermove", muovi);
    };
  }, [m]);

  const note = p.note;
  const mezzo = m ? m.W / 2 : 0;
  return (
    <div
      ref={scena}
      className="scena"
      style={{ ["--alt" as string]: alt, ["--larg" as string]: m ? `${m.bw}px` : "8rem" }}
    >
      <div className="scena__ombra" aria-hidden />
      <div ref={corpo} className="scena__flacone" id={idFlacone}>
        <div ref={sfocato} className="scena__sfocato" aria-hidden>
          <Image src={img} alt="" sizes="(max-width: 760px) 45vw, 320px" style={{ height: "100%", width: "auto" }} priority={priorita} />
        </div>
        <div ref={nitido} style={{ height: "100%" }}>
          <Image
            src={img}
            alt={`Flacone di ${p.nome}: vetro spesso, fotografato su fondo grigio`}
            sizes="(max-width: 760px) 45vw, 320px"
            style={{ height: "100%", width: "auto" }}
            priority={priorita}
          />
        </div>
        <div ref={riflesso} className="scena__riflesso" aria-hidden style={{ ["--maschera" as string]: `url(${img.src})` }} />
      </div>
      {m && (
        <>
          <svg className="fili" aria-hidden>
            {LIVELLI.map((l) => {
              const y = m.base - m.bh * (1 - l.y);
              const bordo = l.lato === "d" ? mezzo + m.bw * 0.36 : mezzo - m.bw * 0.36;
              const fuori = l.lato === "d" ? mezzo + m.bw / 2 + 26 : mezzo - m.bw / 2 - 26;
              const yl = y + (l.lato === "d" ? -10 : 12);
              return <path key={l.chiave} d={`M${bordo},${y} C${(bordo + fuori) / 2},${y} ${(bordo + fuori) / 2},${yl} ${fuori},${yl}`} />;
            })}
          </svg>
          {LIVELLI.map((l) => {
            const y = m.base - m.bh * (1 - l.y) + (l.lato === "d" ? -10 : 12);
            const maxw = m.W < 420 ? 112 : 170;
            const stile: React.CSSProperties =
              l.lato === "d"
                ? { left: Math.min(mezzo + m.bw / 2 + 22, m.W - maxw + 14), top: y, maxWidth: maxw }
                : { right: Math.min(m.W - (mezzo - m.bw / 2 - 22), m.W - maxw + 14), top: y, maxWidth: maxw };
            return (
              <div
                key={l.chiave}
                className={`etichetta etichetta--${l.lato}`}
                style={{ ...stile, translate: "0 -50%", ["--rot" as string]: `${l.rot}deg`, transformOrigin: l.lato === "d" ? "left center" : "right center" }}
              >
                <small>{l.chiave}</small>
                {note[l.chiave].join(", ")}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}
