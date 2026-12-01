"use client";

import { forwardRef, useEffect, useRef } from "react";

/**
 * Video dentro un dispositivo: si scarica solo quando è vicino allo schermo,
 * parte quando si vede e si ferma quando esce (così non girano dieci video insieme).
 */
export function VideoVivo({ slug, titolo, fisso = false }: { slug: string; titolo: string; fisso?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = `/portfolio/${slug}-anteprima.mp4`;
          if (!fermo) v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: "150px 0px", threshold: 0.1 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [slug]);
  return (
    <video
      ref={ref}
      key={slug}
      poster={`/portfolio/${slug}.jpg`}
      muted
      loop
      playsInline
      preload={fisso ? "auto" : "none"}
      aria-label={titolo}
      disablePictureInPicture
    />
  );
}

/** Telefono originale YBD: bordo in metallo, isola, tasti, riflesso sul vetro. */
export const Telefono = forwardRef<
  HTMLDivElement,
  { slug?: string; titolo?: string; className?: string; style?: React.CSSProperties; children?: React.ReactNode; fisso?: boolean }
>(function Telefono({ slug, titolo = "", className, style, children, fisso }, ref) {
  return (
    <div ref={ref} className={`tel-box ${className ?? ""}`} style={style}>
      <div className="tel">
        <span className="tel-tasto" style={{ right: "-0.9cqw", top: "24%", height: "14%" }} aria-hidden />
        <span className="tel-tasto" style={{ left: "-0.9cqw", top: "20%", height: "7%" }} aria-hidden />
        <span className="tel-tasto" style={{ left: "-0.9cqw", top: "30%", height: "11%" }} aria-hidden />
        <div className="tel-schermo">
          {slug ? <VideoVivo slug={slug} titolo={titolo} fisso={fisso} /> : null}
          {children}
          <span className="tel-isola" aria-hidden />
        </div>
      </div>
    </div>
  );
});

/**
 * Laptop originale YBD. Il coperchio è un elemento a parte (ref) così GSAP lo può
 * aprire ruotandolo sulla cerniera. Dentro: il video verticale al centro e la sua
 * copertina sfocata dietro, come un vero lettore.
 */
export const Laptop = forwardRef<
  HTMLDivElement,
  { slug: string; titolo: string; className?: string; coperchio?: React.Ref<HTMLDivElement> }
>(function Laptop({ slug, titolo, className, coperchio }, ref) {
  return (
    <div ref={ref} className={`lap ${className ?? ""}`}>
      <div ref={coperchio} className="lap-coperchio">
        <span className="lap-cam" aria-hidden />
        <div className="lap-schermo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/portfolio/${slug}.jpg`} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-125 object-cover opacity-45 blur-2xl" />
          <div className="absolute inset-y-[4%] left-1/2 aspect-[9/16] -translate-x-1/2 overflow-hidden rounded-[0.6cqw] shadow-[0_0_40px_rgb(0_0_0/0.6)]">
            <VideoVivo slug={slug} titolo={titolo} />
          </div>
        </div>
      </div>
      <div className="lap-base" aria-hidden />
    </div>
  );
});
