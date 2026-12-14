"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { caricaGsap, quandoLibero } from "@/lib/gsap";
import { Titolo } from "./Titolo";

const CIRC = 2 * Math.PI * 92;

/**
 * Tre tempi dell'impasto, scanditi dallo scroll: la sezione resta ferma e cambiano foto, colori e numeri.
 * Senza JavaScript o con "riduci movimento" i tre tempi sono semplicemente uno sotto l'altro.
 */
export function Impasto() {
  const radice = useRef<HTMLElement>(null);

  useEffect(() => {
    let annulla = () => {};
    let finito = false;
    quandoLibero(() =>
      caricaGsap().then(({ gsap, ScrollTrigger }) => {
        if (finito || !radice.current) return;
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          const sez = radice.current;
          if (!sez) return;
          sez.classList.add("impasto-vivo");
          const passi = gsap.utils.toArray<HTMLElement>(".passo", sez);
          const ore = sez.querySelector<HTMLElement>("[data-ore]")!;
          const gradi = sez.querySelector<HTMLElement>("[data-gradi]")!;
          const anello = sez.querySelector<SVGCircleElement>("[data-anello]")!;
          const panetto = sez.querySelector<SVGGElement>("[data-panetto]")!;
          const riempi = sez.querySelector<HTMLElement>("[data-riempi]")!;
          const tappe = gsap.utils.toArray<HTMLElement>("[data-tappa]", sez);

          gsap.set(passi.slice(1), { autoAlpha: 0 });
          gsap.set(anello, { strokeDashoffset: CIRC });
          const cont = { ore: 0, gradi: 20 };
          ore.textContent = "0";
          gradi.textContent = "20";

          const segna = (i: number) => tappe.forEach((t, k) => t.classList.toggle("attiva", k <= i));
          segna(0);

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: sez.querySelector(".impasto-palco"),
              start: "top top",
              end: () => "+=" + window.innerHeight * 2.6,
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (st) => segna(st.progress < 0.36 ? 0 : st.progress < 0.7 ? 1 : 2),
            },
          });

          tl.to(riempi, { scaleX: 1, duration: 3 }, 0)
            // tempo 1: la foto della stesura si avvicina
            .fromTo(passi[0].querySelector(".passo-media img"), { scale: 1.12 }, { scale: 1, duration: 0.8 }, 0)
            // verso il tempo 2
            .to(passi[0], { autoAlpha: 0, yPercent: -6, duration: 0.25 }, 0.8)
            .to(sez, { backgroundColor: "#F29E38", duration: 0.3 }, 0.8)
            .fromTo(passi[1], { autoAlpha: 0, yPercent: 6 }, { autoAlpha: 1, yPercent: 0, duration: 0.25 }, 0.95)
            .to(cont, { ore: 48, duration: 0.8, onUpdate: () => (ore.textContent = String(Math.round(cont.ore))) }, 1.15)
            .to(anello, { strokeDashoffset: 0, duration: 0.8 }, 1.15)
            .fromTo(panetto, { scale: 0.72 }, { scale: 1.08, transformOrigin: "50% 80%", duration: 0.8 }, 1.15)
            // verso il tempo 3
            .to(passi[1], { autoAlpha: 0, yPercent: -6, duration: 0.25 }, 2.0)
            .to(sez, { backgroundColor: "#141414", color: "#FFF4DC", duration: 0.3 }, 2.0)
            .fromTo(passi[2], { autoAlpha: 0, yPercent: 6 }, { autoAlpha: 1, yPercent: 0, duration: 0.25 }, 2.15)
            .fromTo(passi[2].querySelector(".passo-media img"), { scale: 1.15 }, { scale: 1, duration: 0.8 }, 2.15)
            .to(cont, { gradi: 450, duration: 0.6, onUpdate: () => (gradi.textContent = String(Math.round(cont.gradi))) }, 2.3);

          return () => {
            sez.classList.remove("impasto-vivo");
            ore.textContent = "48";
            gradi.textContent = "450";
          };
        });
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        annulla = () => mm.revert();
      }),
    );
    return () => {
      finito = true;
      annulla();
    };
  }, []);

  return (
    <section id="impasto" className="impasto" ref={radice} aria-labelledby="titolo-impasto">
      <div className="impasto-palco">
        <header className="impasto-testa">
          <Titolo id="titolo-impasto" righe={["L'impasto, in tre tempi"]} className="impasto-titolo" />
          <div className="impasto-tappe" aria-hidden="true">
            <span data-tappa>Farina</span>
            <span data-tappa>48 ore</span>
            <span data-tappa>Forno</span>
            <span className="impasto-riempi" data-riempi />
          </div>
        </header>

        <ol className="impasto-passi">
          <li className="passo passo-farina">
            <div className="passo-media">
              <Image
                src="/img/stesura.webp"
                alt="Mani infarinate che sollevano e allargano un disco di impasto sul banco di marmo"
                width={1600}
                height={1067}
                sizes="(max-width: 760px) 92vw, 50vw"
              />
            </div>
            <div className="passo-testo">
              <p className="passo-quando">Tempo 1 · la farina</p>
              <h3 className="passo-titolo">Due farine. Nessun segreto.</h3>
              <p>
                Tipo 00 di forza W 300 per tenere le bolle, più un 20% di tipo 1 macinata a pietra per il profumo.
                Acqua al 70%, sale marino di Trapani, un grammo di lievito di birra per chilo di farina. Tutto qui.
              </p>
              <p className="passo-dato">70% acqua · 1 g di lievito al kg · 280 g a panetto</p>
            </div>
          </li>

          <li className="passo passo-lievito">
            <div className="passo-media passo-quadrante">
              <svg viewBox="0 0 220 220" aria-hidden="true" focusable="false">
                <circle cx="110" cy="110" r="92" fill="none" stroke="currentColor" strokeOpacity=".18" strokeWidth="10" />
                <circle
                  data-anello
                  cx="110"
                  cy="110"
                  r="92"
                  fill="none"
                  stroke="var(--pomodoro)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={CIRC}
                  strokeDashoffset={0}
                  transform="rotate(-90 110 110)"
                />
                {Array.from({ length: 48 }, (_, i) => (
                  <line
                    key={i}
                    x1="110"
                    y1="8"
                    x2="110"
                    y2={i % 12 === 0 ? 22 : 15}
                    stroke="currentColor"
                    strokeWidth={i % 12 === 0 ? 3 : 1.5}
                    transform={`rotate(${i * 7.5} 110 110)`}
                  />
                ))}
                <g data-panetto>
                  <ellipse cx="110" cy="150" rx="52" ry="8" fill="currentColor" opacity=".18" />
                  <path d="M58 146C56 116 80 96 110 96C141 96 164 116 162 146C150 152 72 152 58 146Z" fill="var(--crema)" stroke="currentColor" strokeWidth="2.5" />
                  <path d="M82 112C90 104 100 101 110 101" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".35" />
                </g>
              </svg>
              <p className="quadrante-numero">
                <span data-ore>48</span>
                <span className="quadrante-unita">ore</span>
              </p>
            </div>
            <div className="passo-testo">
              <p className="passo-quando">Tempo 2 · la lievitazione</p>
              <h3 className="passo-titolo">48 ore. Non abbiamo fretta.</h3>
              <p>
                I panetti riposano due giorni in cella a 4 °C, poi sei ore fuori, coperti, sul legno. Per questo la
                pizza è leggera e la notte non ti svegli per bere.
              </p>
              <p className="passo-dato">L&apos;impasto di stasera l&apos;abbiamo fatto l&apos;altro ieri.</p>
            </div>
          </li>

          <li className="passo passo-forno">
            <div className="passo-media">
              <Image
                src="/img/forno.webp"
                alt="Una margherita dentro il forno a legna, con le fiamme che lambiscono la cupola"
                width={1600}
                height={1067}
                sizes="(max-width: 760px) 92vw, 50vw"
              />
              <p className="forno-gradi" aria-hidden="true">
                <span data-gradi>450</span>°
              </p>
            </div>
            <div className="passo-testo">
              <p className="passo-quando">Tempo 3 · il forno</p>
              <h3 className="passo-titolo">450 gradi. 90 secondi. Girata una volta.</h3>
              <p>
                Cupola in terra, murata da un fornaio di Sant&apos;Anastasia. Va a legna di faggio e quercia: si
                accende alle 15 e alle 19 è pronto. Il cornicione si gonfia, si macchia e resta morbido.
              </p>
              <p className="passo-dato">Legna di faggio e quercia · pala di legno per infornare, di ferro per girare</p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
