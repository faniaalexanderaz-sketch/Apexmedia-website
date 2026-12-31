import type { Film } from "@data/film";

/** Locandina di carta ritagliata (pieghe, angolo sollevato) con la sua ombra sotto. Immagini in public/img/loc-*.webp. */
export default function Locandina({ film, sizes = "30vw", className = "", subito, muta }: { film: Film; sizes?: string; className?: string; subito?: boolean; muta?: boolean }) {
  const alt = muta ? "" : `Locandina di ${film.titolo}, un film di ${film.regia}`;
  return (
    <span className={`locandina ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ritagli WebP già pronti */}
      <img className="loc-ombra" src="/img/carta-ombra.webp" alt="" width={420} height={584} loading={subito ? "eager" : "lazy"} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="loc-carta"
        src={`/img/loc-${film.id}-720.webp`}
        srcSet={`/img/loc-${film.id}-360.webp 360w, /img/loc-${film.id}-720.webp 720w`}
        sizes={sizes}
        alt={alt}
        width={720}
        height={1040}
        loading={subito ? "eager" : "lazy"}
        fetchPriority={subito ? "high" : undefined}
        decoding="async"
      />
    </span>
  );
}
