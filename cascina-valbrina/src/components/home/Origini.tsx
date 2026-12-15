"use client";

import Image from "next/image";
import { useRef } from "react";
import { ANNATE } from "@data/racconto";
import { useScena } from "@/hooks/useScena";

/** Origini: tre annate chiave. Su schermi larghi la sezione si ferma e scorre di lato. */
export function Origini() {
  const ref = useRef<HTMLElement>(null);

  useScena(ref, ({ gsap }, el) => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const binario = el.querySelector<HTMLElement>(".binario")!;
      const distanza = () => binario.scrollWidth - window.innerWidth;
      const scorri = gsap.to(binario, {
        x: () => -distanza(),
        ease: "none",
        scrollTrigger: { trigger: el, pin: true, start: "top top", end: () => `+=${distanza()}`, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      // le annate grandi scorrono un po' più piano del resto: profondità senza 3D
      gsap.utils.toArray<HTMLElement>(".anno-grande").forEach((a) => {
        gsap.fromTo(a, { xPercent: 18 }, { xPercent: -10, ease: "none", scrollTrigger: { trigger: a, containerAnimation: scorri, start: "left right", end: "right left", scrub: true } });
      });
      gsap.utils.toArray<HTMLElement>(".pannello-foto").forEach((f) => {
        gsap.from(f, { opacity: 0, x: 80, ease: "none", scrollTrigger: { trigger: f, containerAnimation: scorri, start: "left 95%", end: "left 45%", scrub: true } });
      });
    });
    mm.add("(max-width: 1023px)", () => {
      gsap.utils.toArray<HTMLElement>(".anno-grande").forEach((a) => {
        gsap.from(a, { yPercent: 30, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: a, start: "top 85%" } });
      });
    });
    return () => mm.revert();
  });

  return (
    <section ref={ref} id="origini" aria-labelledby="origini-titolo" className="relative overflow-hidden bg-carta">
      <div className="binario flex flex-col lg:h-[100svh] lg:w-max lg:flex-row lg:items-stretch">
        <div className="contenitore flex flex-col justify-center pt-[var(--ritmo)] pb-12 lg:w-[38vw] lg:max-w-none lg:py-0 lg:pr-0">
          <p className="occhiello text-rosso">Origini</p>
          <h2 id="origini-titolo" className="titolo t-xl mt-5 max-w-[12ch]">
            Tre annate, <span className="corsivo">tre generazioni.</span>
          </h2>
          <p className="lead mt-6 max-w-[30rem]">
            La cascina è cresciuta un pezzo alla volta: tre ettari comprati con i risparmi di un muratore, una cantina riaperta, una vigna piantata dove nessuno l&apos;avrebbe messa.
          </p>
          <p className="matita mt-8 hidden lg:block">scorri: la storia va da sinistra a destra →</p>
        </div>

        {ANNATE.map((a, i) => (
          <article key={a.anno} className="relative flex flex-col px-[var(--margine)] pb-[var(--ritmo)] lg:w-[min(78vw,74rem)] lg:flex-row lg:items-center lg:gap-[4vw] lg:pb-0">
            <p className="anno-grande annata pointer-events-none text-[clamp(6rem,24vw,22rem)] leading-[0.8] text-rosso select-none lg:absolute lg:top-[9vh] lg:left-[2vw] lg:opacity-[0.95]" aria-hidden>
              {a.anno}
            </p>
            <div className="mt-6 lg:mt-[22vh] lg:ml-[2vw] lg:w-[40%] lg:flex-none">
              <h3 className="titolo t-l">
                <span className="sr-only">{a.anno} · </span>
                {a.titolo}
              </h3>
              <p className="mt-5 max-w-[32rem] text-inchiostro-2">{a.testo}</p>
            </div>
            <figure className="mt-8 lg:mt-[10vh] lg:w-[48%]">
              <div className={`pannello-foto foto cornice ${i === 1 ? "aspect-[4/3]" : "aspect-[5/4]"}`}>
                <Image src={a.foto} alt="" fill sizes="(min-width: 1024px) 36vw, 100vw" quality={60} className="object-cover" />
              </div>
              <figcaption className="didascalia mt-3">{a.didascalia}</figcaption>
            </figure>
          </article>
        ))}
        <div className="hidden lg:block lg:w-[6vw]" aria-hidden />
      </div>
    </section>
  );
}
