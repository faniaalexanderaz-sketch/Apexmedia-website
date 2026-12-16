"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import type { Orologio, Materiale } from "@data/orologi";

/** L'orologio ritagliato con il cinturino scelto, tinto dal vivo, e la lente da orologiaio sul quadrante. */
export function Polso({ o, materiale, tinta }: { o: Orologio; materiale: Materiale; tinta: string }) {
  const chiave = `${materiale}-${tinta}`;
  const [strati, setStrati] = useState([{ chiave, materiale, tinta }]);
  const nuovo = useRef<HTMLDivElement>(null);
  const testa = useRef<HTMLDivElement>(null);
  const lente = useRef<HTMLDivElement>(null);

  if (strati[strati.length - 1].chiave !== chiave) {
    setStrati((s) => [s[s.length - 1], { chiave, materiale, tinta }]);
  }

  // il cinturino nuovo si stende dalle anse verso fuori
  useLayoutEffect(() => {
    if (strati.length < 2 || !nuovo.current) return;
    const t = gsap.fromTo(
      nuovo.current,
      { clipPath: "inset(50% 0% 50% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "tp.molla", onComplete: () => setStrati((s) => s.slice(-1)) },
    );
    return () => {
      t.kill();
    };
  }, [strati]);

  const muovi = (e: React.PointerEvent) => {
    const t = testa.current!, l = lente.current!;
    const r = t.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const z = 2.6;
    const m = l.offsetWidth / 2;
    l.style.opacity = "1";
    l.style.transform = `translate3d(${x - m}px, ${y - m}px, 0)`;
    l.style.backgroundSize = `${r.width * z}px ${r.height * z}px`;
    l.style.backgroundPosition = `${-x * z + m}px ${-y * z + m}px`;
  };
  const esci = () => {
    if (lente.current) lente.current.style.opacity = "0";
  };

  return (
    <div className="polso" style={{ ["--cx" as string]: String(o.centroX), ["--ansa" as string]: String(o.ansa) }}>
      <div className="polso-cinturini" aria-hidden="true">
        {strati.map((s, i) => (
          <div key={s.chiave} ref={i === strati.length - 1 && strati.length > 1 ? nuovo : undefined} className={`cinturino c-${s.materiale}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/img/cinturini/${s.materiale}.webp`} alt="" />
            <span className="tinta" style={{ background: s.tinta, WebkitMaskImage: `url(/img/cinturini/${s.materiale}.webp)`, maskImage: `url(/img/cinturini/${s.materiale}.webp)` }} />
          </div>
        ))}
      </div>
      <div ref={testa} className="polso-testa" onPointerMove={muovi} onPointerLeave={esci} onPointerDown={muovi} onPointerUp={esci} data-senza-cursore>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/img/orologi/${o.slug}-fronte.webp`} srcSet={`/img/orologi/${o.slug}-fronte-m.webp 640w, /img/orologi/${o.slug}-fronte.webp 1400w`} sizes="(max-width: 899px) 70vw, 40vw" alt={`Tempo Perso ${o.nome} visto di fronte, quadrante ${o.quadrante.toLowerCase()}`} fetchPriority="high" />
        <div ref={lente} className="lente" aria-hidden="true" style={{ backgroundImage: `url(/img/orologi/${o.slug}-fronte.webp)` }} />
      </div>
    </div>
  );
}
