"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

type Variante = "primario" | "secondario" | "quieto" | "pericolo" | "conferma";
type Taglia = "s" | "m" | "l" | "cassa";

const varianti: Record<Variante, string> = {
  primario: "bg-bordeaux text-bianco hover:bg-bordeaux-scuro active:translate-y-px shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)]",
  secondario: "bg-bianco text-inchiostro ring-1 ring-inset ring-riga-forte hover:ring-inchiostro hover:bg-white",
  quieto: "text-inchiostro hover:bg-carta-3",
  pericolo: "bg-bianco text-rosso-testo ring-1 ring-inset ring-rosso/50 hover:bg-rosso-velo",
  conferma: "bg-verde text-bianco hover:brightness-95 shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)]",
};
const taglie: Record<Taglia, string> = {
  s: "h-10 px-3 text-[13.5px] gap-1.5 rounded-m",
  m: "h-11 px-4 text-[14.5px] gap-2 rounded-m",
  l: "h-12 px-5 text-[15.5px] gap-2 rounded-m",
  cassa: "min-h-[60px] px-5 text-[17px] gap-2.5 rounded-l",
};

export type BottoneProps = ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; taglia?: Taglia; icona?: ReactNode };

export const Bottone = forwardRef<HTMLButtonElement, BottoneProps>(function Bottone(
  { variante = "secondario", taglia = "m", icona, className = "", children, type = "button", ...p },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex select-none items-center justify-center font-medium transition-[background,box-shadow,transform,color] duration-150 disabled:opacity-45 ${varianti[variante]} ${taglie[taglia]} ${className}`}
      {...p}
    >
      {icona && <span className="inline-flex shrink-0" aria-hidden>{icona}</span>}
      {children}
    </button>
  );
});
