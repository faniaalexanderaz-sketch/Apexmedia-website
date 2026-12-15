"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { dopoIlGate, useScena } from "@/hooks/useScena";
import { euro } from "@/lib/soldi";

export function Hero({ prezzoDa }: { prezzoDa: number }) {
  const ref = useRef<HTMLElement>(null);

  useScena(ref, ({ gsap, SplitText }, el) => {
    const titolo = el.querySelector("h1")!;
    const split = SplitText.create(titolo, { type: "lines", mask: "lines", linesClass: "riga" });
    const tl = gsap.timeline({ paused: true });
    tl.from(".hero-foto", { scale: 1.08, duration: 2.4, ease: "power2.out" }, 0)
      .from(split.lines, { yPercent: 105, duration: 1.15, ease: "power3.out", stagger: 0.11 }, 0.15)
      .from(".hero-dopo", { opacity: 0, y: 14, duration: 0.9, ease: "power2.out", stagger: 0.08 }, 0.7);
    gsap.set(titolo, { visibility: "visible" });
    const via = dopoIlGate(() => tl.play());
    // la foto scende più piano del testo mentre si scorre
    gsap.to(".hero-foto", { yPercent: 9, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
    return () => {
      via();
      split.revert();
    };
  });

  return (
    <section ref={ref} className="su-scuro relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-inchiostro text-carta" aria-labelledby="hero-titolo">
      <div className="hero-foto absolute inset-0 -z-10">
        <Image
          src="/foto/alba.jpg"
          alt="Filari di Barbera sulle colline all'alba, con la luce radente che arriva da est"
          fill
          priority
          sizes="100vw"
          quality={72}
          className="object-cover object-[50%_62%]"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(28_23_20/0.45)_0%,rgb(28_23_20/0)_28%,rgb(28_23_20/0.1)_50%,rgb(28_23_20/0.78)_100%)]" aria-hidden />

      <p className="matita hero-dopo absolute top-[calc(var(--header)+1.75rem)] right-[var(--margine)] hidden max-w-[17rem] rotate-[-1.5deg] text-right text-carta/85 md:block">
        Bricco del Pozzo, 7:10 di un mattino di settembre. La luce arriva da est e scalda prima la Barbera.
      </p>

      <div className="contenitore pb-[clamp(2.5rem,7vh,5rem)]">
        <p className="occhiello hero-dopo mb-6 text-carta/85">
          Vignale Monferrato <span aria-hidden>·</span> <span className="num">14</span> ettari <span aria-hidden>·</span> famiglia Cerrato dal <span className="num">1931</span>
        </p>
        <h1 id="hero-titolo" className="titolo t-xxl max-w-[14ch]">
          Otto vigne, ognuna con il suo nome <span className="corsivo">e il suo vino.</span>
        </h1>
        <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="hero-dopo max-w-[34rem] text-[1.0625rem] leading-relaxed text-carta/90">
            Barbera, Grignolino, Dolcetto, un Cortese e un metodo classico dalle colline del Casalese. Li puoi ordinare qui o assaggiare in cantina, nell&apos;infernot scavato nella pietra.
          </p>
          <div className="hero-dopo flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link href="/visita" className="btn btn-carta max-w-full text-center whitespace-normal">
              Prenota una degustazione · da {euro(prezzoDa, false)}
            </Link>
            <Link href="/shop" className="link inline-flex min-h-11 items-center gap-2 font-medium text-carta">
              Ordina i vini · da 12 € <ArrowRight size={16} weight="light" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
