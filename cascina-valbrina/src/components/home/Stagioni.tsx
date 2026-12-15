"use client";

import Image from "next/image";
import { useRef, useState, useEffect } from "react";
import { STAGIONI } from "@data/racconto";
import { useScena } from "@/hooks/useScena";
import { movimentoRidotto } from "@/lib/gsap";
import { usePreferenze } from "@/lib/store";

/**
 * Le stagioni della vigna: la sezione si ferma e, scorrendo, la foto passa da una stagione
 * all'altra con una tendina morbida (solo transform). Con movimento ridotto: quattro blocchi in fila.
 */
export function Stagioni() {
  const ref = useRef<HTMLElement>(null);
  const ridottoPref = usePreferenze((s) => s.ridotto);
  const [statico, setStatico] = useState(false);
  const [attiva, setAttiva] = useState(0);

  useEffect(() => setStatico(movimentoRidotto()), [ridottoPref]);

  useScena(
    ref,
    ({ gsap }, el) => {
      if (statico) return;
      const veli = gsap.utils.toArray<HTMLElement>(".stagione-velo");
      const interni = gsap.utils.toArray<HTMLElement>(".stagione-interno");
      const testi = gsap.utils.toArray<HTMLElement>(".stagione-testo");
      gsap.set(veli.slice(1), { yPercent: 100 });
      gsap.set(interni.slice(1), { yPercent: -100 });
      gsap.set(testi.slice(1), { opacity: 0, y: 30 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * 3}`,
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          onUpdate: (st) => setAttiva(Math.min(3, Math.floor(st.progress * 3.999))),
        },
      });
      for (let i = 1; i < veli.length; i++) {
        const t = i - 1;
        tl.to(veli[i], { yPercent: 0, duration: 1 }, t)
          .to(interni[i], { yPercent: 0, duration: 1 }, t)
          .to(interni[i - 1], { yPercent: 12, scale: 1.04, duration: 1 }, t)
          .to(testi[i - 1], { opacity: 0, y: -30, duration: 0.35 }, t + 0.1)
          .to(testi[i], { opacity: 1, y: 0, duration: 0.4 }, t + 0.55);
      }
      tl.to({}, { duration: 0.3 });
    },
    [statico],
  );

  if (statico) {
    return (
      <section id="stagioni" aria-labelledby="stagioni-titolo" className="sezione">
        <div className="contenitore">
          <Intestazione />
          <div className="mt-12 grid gap-14 md:grid-cols-2">
            {STAGIONI.map((s) => (
              <article key={s.id}>
                <div className="foto aspect-[16/10]">
                  <Image src={s.foto} alt={`La vigna in ${s.nome.toLowerCase()}`} fill sizes="(min-width: 768px) 50vw, 100vw" quality={60} className="object-cover" />
                </div>
                <h3 className="titolo t-l mt-5">
                  {s.nome}<span className="ml-[0.3em] mr-[0.5em] text-inchiostro-2">·</span><span className="corsivo text-inchiostro-2">{s.lavoro}</span>
                </h3>
                <p className="num mt-1 text-[0.875rem] text-matita">{s.mesi}</p>
                <p className="mt-3 max-w-[34rem] text-inchiostro-2">{s.testo}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} id="stagioni" aria-labelledby="stagioni-titolo" className="su-scuro relative h-[100svh] overflow-hidden bg-inchiostro text-carta">
      {STAGIONI.map((s, i) => (
        <div key={s.id} className="stagione-velo absolute inset-0 overflow-hidden" style={{ zIndex: i, transform: i ? "translateY(100%)" : undefined }}>
          <div className="stagione-interno absolute inset-0" style={{ transform: i ? "translateY(-100%)" : undefined }}>
            <Image src={s.foto} alt={i === attiva ? `La vigna in ${s.nome.toLowerCase()}` : ""} fill sizes="100vw" quality={60} className="object-cover" />
          </div>
          {/* bordo morbido della tendina */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-inchiostro/50 to-transparent" aria-hidden />
        </div>
      ))}
      <div className="absolute inset-0 z-10 bg-[linear-gradient(90deg,rgb(28_23_20/0.82)_0%,rgb(28_23_20/0.45)_45%,rgb(28_23_20/0)_75%)]" aria-hidden />

      <div className="contenitore relative z-20 flex h-full flex-col justify-between pt-[calc(var(--header)+2.5rem)] pb-10">
        <Intestazione chiaro />
        <div className="relative min-h-[15rem] md:min-h-[17rem]">
          {STAGIONI.map((s, i) => (
            <article key={s.id} className="stagione-testo absolute bottom-0 left-0 max-w-[36rem]" aria-hidden={i !== attiva} style={{ opacity: i ? 0 : undefined }}>
              <p className="num text-[0.875rem] text-carta/75">{s.mesi}</p>
              <h3 className="titolo t-xl mt-2">
                {s.nome}
                <span className="ml-[0.3em] mr-[0.5em] text-[0.5em] text-carta/80">·</span><span className="corsivo text-[0.5em] text-carta/80">{s.lavoro}</span>
              </h3>
              <p className="mt-4 text-[1.0625rem] leading-relaxed text-carta/90">{s.testo}</p>
            </article>
          ))}
        </div>
        <ol className="flex gap-6 text-[0.875rem]" aria-label="Stagione mostrata">
          {STAGIONI.map((s, i) => (
            <li key={s.id} className={`flex items-center gap-2 transition-opacity ${i === attiva ? "opacity-100" : "opacity-50"}`} aria-current={i === attiva ? "step" : undefined}>
              <span className={`h-px transition-all duration-500 ${i === attiva ? "w-10 bg-oro" : "w-4 bg-carta"}`} aria-hidden />
              {s.nome}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Intestazione({ chiaro = false }: { chiaro?: boolean }) {
  return (
    <div>
      <p className={`occhiello ${chiaro ? "text-oro" : "text-rosso"}`}>Le stagioni della vigna</p>
      <h2 id="stagioni-titolo" className="titolo t-l mt-4 max-w-[16ch]">
        Un anno di lavoro <span className="corsivo">per una bottiglia.</span>
      </h2>
    </div>
  );
}
