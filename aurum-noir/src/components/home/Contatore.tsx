"use client";
// Eccellenze italiane: contatore meccanico dei mesi di stagionatura, le cifre scorrono come un contachilometri.
import { useRef } from "react";
import { gsap, riduciMovimento, useGSAP } from "@/lib/gsap";

export function Contatore({ valore, unita, etichetta }: { valore: number; unita: string; etichetta: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const cifre = String(valore).split("").map(Number);
  useGSAP(
    () => {
      const colonne = ref.current!.querySelectorAll<HTMLElement>("[data-colonna]");
      colonne.forEach((col, i) => {
        const fine = -(cifre[i] + 10) * 10; // due giri: 0-9 poi la cifra
        if (riduciMovimento()) {
          gsap.set(col, { yPercent: fine / 2 });
          return;
        }
        gsap.fromTo(
          col,
          { yPercent: 0 },
          { yPercent: fine / 2, duration: 2.4 + i * 0.4, ease: "power4.inOut", scrollTrigger: { trigger: ref.current, start: "top 80%", once: true } },
        );
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className="flex flex-col">
      <div className="flex items-end gap-3">
        <div className="flex overflow-hidden rounded-md border border-filetto bg-noir/60 px-2" aria-hidden="true">
          {cifre.map((_, i) => (
            <div key={i} className="h-[1em] overflow-hidden font-display text-[clamp(4rem,9vw,7.5rem)] leading-none tabular-nums">
              <div data-colonna className="flex flex-col">
                {Array.from({ length: 20 }, (_, n) => (
                  <span key={n} className="block h-[1em] text-center text-perla">
                    {n % 10}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <span className="pb-3 font-display text-3xl text-avorio/80 italic">{unita}</span>
      </div>
      <p className="sr-only">
        {valore} {unita}
      </p>
      <p className="etichetta mt-3 text-fumo">{etichetta}</p>
    </div>
  );
}
