"use client";
// Testo che emerge per lettere sfocate: le lettere vere entrano in ordine sparso mentre un "fantasma" sfocato
// (sfocatura statica, mai animata) si dissolve. Solo opacity e transform.
import { createElement, useEffect, useRef, type ElementType } from "react";
import { gsap, gsapPronto, menoMovimento, ScrollTrigger, SplitText } from "@/lib/movimento";

type Props = { as?: ElementType; className?: string; children: string; id?: string; subito?: boolean };

export function Emerge({ as = "h2", className, children, id, subito }: Props) {
  const vero = useRef<HTMLSpanElement>(null);
  const fantasma = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    gsapPronto();
    const el = vero.current, f = fantasma.current;
    if (!el || !f) return;
    if (menoMovimento()) {
      el.style.opacity = "1";
      f.style.opacity = "0";
      return;
    }
    // le lettere si spezzano solo quando il titolo si avvicina: all'apertura non si tocca il layout di tutta la pagina
    let split: SplitText | null = null;
    let tl: gsap.core.Timeline | null = null;
    const prepara = () => {
      if (split) return;
      split = new SplitText(el, { type: "chars,words", charsClass: "ch", aria: "none" });
      tl = gsap.timeline({ paused: true });
      if (!subito) tl.fromTo(f, { opacity: 0 }, { opacity: 0.9, duration: 0.5, ease: "nebbia" }, 0);
      tl.fromTo(split.chars, { opacity: 0, yPercent: 14 }, { opacity: 1, yPercent: 0, duration: 1.1, ease: "nebbia", stagger: { each: 0.035, from: "random" } }, 0.15)
        .to(f, { opacity: 0, duration: 0.9, ease: "vapore" }, 0.55);
    };
    if (subito) {
      prepara();
      gsap.set(el, { opacity: 1 });
      tl!.play(0);
      return () => {
        tl?.kill();
        split?.revert();
      };
    }
    const io = new IntersectionObserver(
      (voci) => {
        if (!voci.some((v) => v.isIntersecting)) return;
        io.disconnect();
        prepara();
        gsap.set(el, { opacity: 1 });
        st = ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: () => tl?.play() });
      },
      { rootMargin: "60% 0px 60% 0px" },
    );
    let st: ScrollTrigger | undefined;
    io.observe(el);
    return () => {
      io.disconnect();
      st?.kill();
      tl?.kill();
      split?.revert();
    };
  }, [subito]);

  return createElement(
    as,
    { className: `emerge${subito ? " emerge--subito" : ""} ${className ?? ""}`, id },
    <>
      <span ref={fantasma} className="emerge__fantasma" aria-hidden>
        {children}
      </span>
      <span ref={vero} className="emerge__vero" aria-hidden>
        {children}
      </span>
      <span className="solo-lettori">{children}</span>
    </>,
  );
}

