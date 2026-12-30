import type { ReactNode } from "react";
import { CARTONE_CHIUSO } from "@/data/foto";

/**
 * Il cartone vero, chiuso, visto dall'alto. Se c'è un nome, sopra c'è l'etichetta bianca
 * con il nome della pizza (testo vero, non dentro la foto).
 */
export function CoperchioCartone({ nome, className = "", piccolo = false }: { nome?: string; className?: string; piccolo?: boolean }) {
  return (
    <div className={`relative [container-type:inline-size] ${className}`} role="img" aria-label={nome ? `Cartone con scritto ${nome}` : "Cartone della pizza"}>
      <img
        src={piccolo ? CARTONE_CHIUSO.piccola : CARTONE_CHIUSO.src}
        width={CARTONE_CHIUSO.w}
        height={CARTONE_CHIUSO.h}
        alt=""
        className="block h-auto w-full"
        loading="lazy"
        decoding="async"
      />
      {nome && (
        <div className="absolute top-[52%] left-1/2 w-[62%] -translate-x-1/2 -rotate-3 bg-white px-[5cqw] py-[4cqw] text-[var(--color-nero)]">
          <span className="block text-[4.2cqw] leading-none font-bold tracking-[0.06em] uppercase">Tondo · per</span>
          <span className="mt-[1.5cqw] block font-[family-name:var(--font-titolo)] text-[11cqw] leading-[0.9] font-extrabold break-words uppercase italic">
            {nome.length > 22 ? `${nome.slice(0, 21)}…` : nome}
          </span>
        </div>
      )}
    </div>
  );
}

/** Riquadro color cartone per il riepilogo ("Nel cartone"). */
export function Cartone({ children, titolo, className = "" }: { children: ReactNode; titolo?: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[4px] bg-[var(--color-cartone-chiaro)] ${className}`}>
      <div className="border-b-2 border-[var(--color-nero)] px-5 py-4 md:px-6">{titolo}</div>
      <div className="px-5 pb-5 md:px-6 md:pb-6">{children}</div>
    </div>
  );
}
