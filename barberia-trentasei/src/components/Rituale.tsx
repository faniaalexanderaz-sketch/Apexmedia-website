"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { RITUALE } from "@data/contenuti";
import { caricaGsap, movimentoRidotto, quandoLibero } from "@/lib/gsap";
import { Titolo } from "./Grafica";

/**
 * Il rituale in quattro momenti con scroll pinnato. Senza GSAP (o con "riduci movimento")
 * resta una lista: foto e riga di testo una sotto l'altra.
 */
export function Rituale() {
  const sezione = useRef<HTMLElement>(null);
  const [pin, setPin] = useState(false);
  const [attivo, setAttivo] = useState(0);

  useEffect(() => {
    if (movimentoRidotto()) return;
    let pulisci: (() => void) | undefined;
    let vivo = true;
    quandoLibero(() =>
      caricaGsap().then(({ gsap, ScrollTrigger }) => {
        if (!vivo || !sezione.current) return;
        setPin(true);
        requestAnimationFrame(() => {
          const s = sezione.current;
          if (!s) return;
          const ctx = gsap.context(() => {
            const foto = gsap.utils.toArray<HTMLElement>(".rituale-scatto", s);
            const passi = gsap.utils.toArray<HTMLElement>(".rituale-passo", s);
            const da = window.innerWidth < 900 ? -101 : 101;
            gsap.set(foto.slice(1), { yPercent: da });
            gsap.set(passi.slice(1), { autoAlpha: 0, y: 30 });
            const tl = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: s.querySelector(".rituale-palco"),
                start: "top top",
                end: () => `+=${window.innerHeight * 2.6}`,
                pin: true,
                scrub: 0.6,
                onUpdate: (st) => setAttivo(Math.min(RITUALE.length - 1, Math.floor(st.progress * RITUALE.length * 0.999))),
              },
            });
            for (let i = 1; i < foto.length; i++) {
              tl.to(passi[i - 1], { autoAlpha: 0, y: -30, duration: 0.4 }, i)
                .to(foto[i], { yPercent: 0, duration: 1 }, i - 0.3)
                .to(foto[i - 1].querySelector("img"), { scale: 1.08, duration: 1 }, i - 0.3)
                .to(passi[i], { autoAlpha: 1, y: 0, duration: 0.4 }, i + 0.3);
            }
            tl.to({}, { duration: 0.6 });
            ScrollTrigger.refresh();
          }, s);
          pulisci = () => ctx.revert();
        });
      }),
    );
    return () => {
      vivo = false;
      pulisci?.();
    };
  }, []);

  return (
    <section className={`rituale${pin ? " rituale-pin" : ""}`} id="rituale" ref={sezione} aria-labelledby="rituale-titolo">
      <div className="rituale-palco">
        <div className="rituale-testa">
          <p className="occhiello">Il rituale</p>
          <Titolo id="rituale-titolo" righe={["Cinquanta minuti,", "quattro tempi."]} />
          {pin && (
            <p className="rituale-conta" aria-hidden="true">
              <span className="tab">{attivo + 1}</span> di {RITUALE.length}
            </p>
          )}
        </div>
        {pin ? (
          <div className="rituale-scena">
            <div className="rituale-scatti">
              {RITUALE.map((r) => (
                <div className="rituale-scatto foto" key={r.nome}>
                  <Image src={r.foto} alt={r.alt} fill sizes="(max-width: 899px) 92vw, 46vw" quality={60} />
                </div>
              ))}
            </div>
            <ol className="rituale-passi">
              {RITUALE.map((r, i) => (
                <li className="rituale-passo" key={r.nome}>
                  <Passo i={i} />
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <ol className="rituale-lista">
            {RITUALE.map((r, i) => (
              <li className="rituale-momento" key={r.nome}>
                <div className="rituale-scatto foto">
                  <Image src={r.foto} alt={r.alt} fill sizes="(max-width: 899px) 92vw, 46vw" quality={60} />
                </div>
                <div className="rituale-passo">
                  <Passo i={i} />
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

function Passo({ i }: { i: number }) {
  const r = RITUALE[i];
  return (
    <>
      <p className="rituale-numero tab" aria-hidden="true">
        {i + 1}
      </p>
      <h3>{r.nome}</h3>
      <p>{r.testo}</p>
    </>
  );
}
