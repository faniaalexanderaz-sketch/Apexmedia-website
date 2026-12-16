"use client";
// Intermezzo a tutta larghezza: la pianura nella nebbia, con un leggero parallasse.
import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef } from "react";
import { gsap, gsapPronto, menoMovimento } from "@/lib/movimento";

export function Pianura({ src, alt, didascalia }: { src: StaticImageData; alt: string; didascalia: string }) {
  const box = useRef<HTMLElement>(null);
  const img = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsapPronto();
    if (menoMovimento() || !box.current) return;
    const t = gsap.fromTo(img.current, { yPercent: -12 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: box.current, start: "top bottom", end: "bottom top", scrub: true } });
    return () => {
      t.scrollTrigger?.kill();
      t.kill();
    };
  }, []);
  return (
    <figure className="pianura" ref={box}>
      <div ref={img} style={{ height: "118%", position: "relative" }}>
        <Image src={src} alt={alt} fill sizes="100vw" placeholder="blur" style={{ objectFit: "cover" }} quality={70} />
      </div>
      <figcaption>{didascalia}</figcaption>
    </figure>
  );
}

export function Intensita({ valore }: { valore: number }) {
  return (
    <span className="intensita" role="img" aria-label={`Intensità ${valore} su 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} className={i <= valore ? "piena" : ""} />
      ))}
    </span>
  );
}
