"use client";

import Link from "next/link";
import { useRef } from "react";
import { VINI_IN_ORDINE } from "@data/vini";
import { CANTINA } from "@data/cantina";
import { SPEDIZIONE } from "@data/spedizioni";
import { Bottiglia } from "../Bottiglia";
import { dopoIlGate, useScena } from "@/hooks/useScena";
import { euro } from "@/lib/soldi";

/**
 * Apertura: le sei bottiglie in fila su una linea, alte quasi quanto lo schermo, il nome dietro e il
 * grappolo di Barbera sopra il nome. Un solo tasto: "Compra il vino".
 */
export function Apertura({ prezzoDa }: { prezzoDa: number }) {
  const ref = useRef<HTMLElement>(null);

  // Le bottiglie salgono una dopo l'altra quando si è passata la soglia d'età.
  // Lo stato di partenza lo mette GSAP: senza script la fila è già lì, ferma.
  useScena(ref, ({ gsap }) => {
    const tl = gsap.timeline({ paused: true });
    tl.from(".apertura-fila li", { yPercent: 9, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.07 }, 0)
      .from(".apertura-grappolo", { rotation: -7, opacity: 0, duration: 1.2, ease: "power2.out" }, 0.25);
    return dopoIlGate(() => tl.play());
  });

  return (
    <section ref={ref} className="apertura" aria-labelledby="apertura-nome">
      <h1 id="apertura-nome" className="titolo apertura-nome">
        <span>Cascina </span>
        <span>Valbrina</span>
      </h1>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="apertura-grappolo" src="/foto/ritagli/grappolo.webp" width={1007} height={1400} alt="" fetchPriority="high" decoding="async" />

      <div className="apertura-testo">
        <p className="apertura-cosa">
          Sei vini da otto vigne a {CANTINA.comune}. <strong>Da {euro(prezzoDa, false)} a bottiglia</strong>
          <span className="solo-stretto">, a casa tua in 2 o 3 giorni.</span>
          <span className="solo-largo">.</span>
          <span className="apertura-nota-larga">
            A casa tua in 2 o 3 giorni, spedizione gratis da {euro(SPEDIZIONE.gratisDa, false)}. La cassa da 6 costa il 10% in meno.
          </span>
        </p>
        <div className="apertura-azioni">
          <Link href="/shop" className="btn apertura-tasto no-underline">
            Compra il vino
          </Link>
          <Link href="/visita" className="link inline-flex min-h-11 items-center text-[0.9375rem] font-medium">
            Prenota una degustazione
          </Link>
        </div>
      </div>

      <ul className="apertura-fila" aria-label="I sei vini">
        {VINI_IN_ORDINE.map((v) => (
          <li key={v.slug}>
            <a href={`#vino-${v.slug}`} className="alza" aria-label={`${v.breve} ${v.annata}, ${euro(v.prezzo)}`}>
              <Bottiglia vino={v} decorativa subito />
            </a>
          </li>
        ))}
      </ul>

      <p className="apertura-banco">
        {CANTINA.famiglia.replace("famiglia", "Famiglia")}, dal {CANTINA.dal}. Spedizione gratis da {euro(SPEDIZIONE.gratisDa, false)}.
      </p>
    </section>
  );
}
