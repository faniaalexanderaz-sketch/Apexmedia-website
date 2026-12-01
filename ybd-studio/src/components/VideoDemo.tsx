"use client";

import { useEffect, useRef } from "react";
import { STILI } from "@/lib/offerta";
import { esempioPerStile } from "@/lib/portfolio";

/** Testo chiaro o scuro a seconda del fondo. */
function scuro(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const x = c / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.35;
}

/** Copertina grafica dello stile, finché il video vero non è nel portfolio. */
export function Copertina({ slug, className }: { slug: string; className?: string }) {
  const i = STILI.findIndex((s) => s.slug === slug);
  const s = STILI[i];
  if (!s) return null;
  const fondoScuro = scuro(s.colore);
  return (
    <div
      className={`absolute inset-0 flex flex-col justify-between p-[9%] ${fondoScuro ? "text-panna" : "text-ink"} ${className ?? ""}`}
      style={{ backgroundColor: s.colore }}
      aria-hidden="true"
    >
      <span className="font-display text-[clamp(11px,4.5cqw,15px)] font-semibold opacity-80">
        {String(i + 1).padStart(2, "0")} / 12
      </span>
      <span className="font-display text-[clamp(16px,13cqw,40px)] font-extrabold leading-[0.95] tracking-[-0.03em]">
        {s.nome}
      </span>
      <span className="flex items-center gap-2">
        <span className={`grid h-[clamp(22px,14cqw,40px)] w-[clamp(22px,14cqw,40px)] place-items-center rounded-full ${fondoScuro ? "bg-lime text-ink" : "bg-ink text-lime"}`}>
          <svg viewBox="0 0 20 20" className="h-[45%] w-[45%]">
            <path d="M6 4l10 6-10 6z" fill="currentColor" />
          </svg>
        </span>
        <span className="text-[clamp(10px,4.2cqw,14px)] font-medium leading-tight opacity-85">{s.marchio}</span>
      </span>
    </div>
  );
}

/** Anteprima muta di un video: scarica solo quando è vicina allo schermo, parte quando si vede. */
export function Anteprima({ src, poster, titolo }: { src: string; poster: string; titolo: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const fermo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (v.preload === "none") {
            v.preload = "auto";
            v.src = src;
          }
          if (!fermo) v.play().catch(() => {});
        } else {
          v.pause();
        }
      },
      { rootMargin: "200px 0px", threshold: 0.15 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      poster={poster}
      aria-label={titolo}
      disablePictureInPicture
    />
  );
}

/**
 * Lo stile dentro un telefono: se nel portfolio c'è un video in quello stile mostra la sua anteprima,
 * altrimenti la copertina grafica. Misura fissa 9:16: quando carica non sposta nulla.
 */
export default function VideoDemo({
  slug,
  titolo,
  colore,
  className,
}: {
  slug: string;
  titolo: string;
  colore?: string;
  className?: string;
}) {
  const esempio = esempioPerStile(slug);
  return (
    <div className={`telefono [container-type:inline-size] ${className ?? ""}`} style={{ backgroundColor: colore }}>
      {esempio ? (
        <Anteprima
          src={`/portfolio/${esempio.slug}-anteprima.mp4`}
          poster={`/portfolio/${esempio.slug}.jpg`}
          titolo={`Esempio di ${titolo}: ${esempio.titolo}`}
        />
      ) : (
        <Copertina slug={slug} />
      )}
    </div>
  );
}
