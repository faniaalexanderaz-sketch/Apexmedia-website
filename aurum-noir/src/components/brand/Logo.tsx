import { useId } from "react";

// Monogramma AN originale: A e N intrecciate con contrasto pieno/filo da incisione,
// e un punto d'oro che richiama una perla di caviale.

export function Monogramma({ className, titolo = "Aurum Noir" }: { className?: string; titolo?: string }) {
  const id = `m${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg viewBox="0 0 96 64" className={className} {...(titolo ? { role: "img", "aria-label": titolo } : { "aria-hidden": true })}>
      <defs>
        <linearGradient id={`${id}o`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8a6d2c" />
          <stop offset=".35" stopColor="#e8d3a0" />
          <stop offset=".55" stopColor="#c9a24b" />
          <stop offset="1" stopColor="#7a5e22" />
        </linearGradient>
        <radialGradient id={`${id}p`} cx=".35" cy=".3" r=".75">
          <stop offset="0" stopColor="#fff6dc" />
          <stop offset=".35" stopColor="#e8d3a0" />
          <stop offset="1" stopColor="#7a5e22" />
        </radialGradient>
      </defs>
      <g fill={`url(#${id}o)`}>
        {/* A: gamba sinistra a filo, gamba destra piena, traversa a filo */}
        <path d="M29.6 6h3.2L17.4 56h-2.6z" />
        <path d="M29.6 6h3.6l15.4 50h-6.9z" />
        <path d="M21.2 38.6h19.6l.5 1.7H20.7z" />
        <path d="M10.5 55.2h10.4v1.4H10.5zM38.4 55.2h13.4v1.4H38.4z" />
        {/* N: aste a filo, diagonale piena che incrocia la A */}
        <path d="M47.6 8.2h1.8v47.9h-1.8z" />
        <path d="M47.6 6h5.8l21.2 50h-5.6z" />
        <path d="M72.8 6h1.8v50h-1.8z" />
        <path d="M43.6 6h9.8v1.4h-9.8zM68.6 6h10v1.4h-10zM43.8 54.6h9.6V56h-9.6z" />
      </g>
      <circle cx="85.5" cy="52.5" r="4.2" fill={`url(#${id}p)`} />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className ?? ""}`}>
      <Monogramma className="h-7 w-auto md:h-8" titolo="" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[19px] tracking-[0.18em] text-avorio md:text-[21px]">AURUM NOIR</span>
        <span className="mt-1 hidden text-[8.5px] tracking-[0.32em] text-fumo uppercase sm:block">Maison de l&apos;Exceptionnel</span>
      </span>
    </span>
  );
}
