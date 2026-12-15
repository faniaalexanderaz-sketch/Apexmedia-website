"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { movimentoRidotto } from "@/lib/preferenze";

const CIFRE = "0123456789";

/**
 * Numeri a palette, come il tabellone di una stazione: le tessere che cambiano
 * girano su sé stesse (solo transform). Alla prima comparsa si compongono cifra per cifra.
 */
export function Tabellone({ valore, etichetta, className = "", componi = true }: { valore: string; etichetta?: string; className?: string; componi?: boolean }) {
  const [mostrato, setMostrato] = useState(valore);
  const radice = useRef<HTMLSpanElement>(null);
  const primo = useRef(true);
  const visto = useRef(false);

  // composizione iniziale quando entra nello schermo
  useEffect(() => {
    const el = radice.current;
    if (!el || !componi || movimentoRidotto()) return;
    const timers: number[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || visto.current) return;
        visto.current = true;
        io.disconnect();
        const finale = valore.split("");
        let giri = 0;
        const id = window.setInterval(() => {
          giri++;
          setMostrato(
            finale
              .map((c, i) => (CIFRE.includes(c) && giri < 3 + i * 2 ? CIFRE[Math.floor(Math.random() * 10)] : c))
              .join(""),
          );
          if (giri > 3 + finale.length * 2) window.clearInterval(id);
        }, 55);
        timers.push(id);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach((t) => window.clearInterval(t));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // cambio di valore: le tessere diverse girano
  useEffect(() => {
    if (primo.current) {
      primo.current = false;
      return;
    }
    const el = radice.current;
    const vecchio = mostrato;
    setMostrato(valore);
    if (!el || movimentoRidotto()) return;
    requestAnimationFrame(() => {
      const tessere = el.querySelectorAll<HTMLElement>("[data-tessera]");
      const cambiate = [...tessere].filter((t) => vecchio[Number(t.dataset.i)] !== valore[Number(t.dataset.i)]);
      gsap.fromTo(cambiate, { rotateX: -90, opacity: 0.4 }, { rotateX: 0, opacity: 1, duration: 0.42, ease: "back.out(1.6)", stagger: 0.06, transformOrigin: "50% 50%" });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valore]);

  return (
    <span ref={radice} className={`inline-flex flex-wrap gap-x-[0.38em] gap-y-[0.12em] ${className}`}>
      <span className="sr-only">{etichetta ? `${etichetta}: ${valore}` : valore}</span>
      {/* una parola alla volta: se manca spazio va a capo tra un orario e l'altro, mai dentro un orario */}
      {parole(mostrato).map(({ testo, da }) => (
        <span key={da} aria-hidden className="inline-flex gap-[0.08em] whitespace-nowrap">
          {testo.split("").map((c, j) =>
            !CIFRE.includes(c) && c !== ":" ? (
              <span key={j} className="cifre self-end px-[0.02em] leading-[1.18]">
                {c}
              </span>
            ) : (
              <span key={j} data-tessera data-i={da + j} className="palette cifre">
                {c}
              </span>
            ),
          )}
        </span>
      ))}
    </span>
  );
}

function parole(v: string) {
  const out: { testo: string; da: number }[] = [];
  let da = 0;
  for (const testo of v.split(" ")) {
    if (testo) out.push({ testo, da });
    da += testo.length + 1;
  }
  return out;
}
