// Una materia prima vera, ritagliata: la foto ha già dentro la sua ombra lunga (luce radente da sinistra).
// La misura che dai al riquadro è quella dell'oggetto: l'ombra esce a destra e in basso senza spostare nulla.
import Image from "next/image";
import type { CSSProperties } from "react";
import { RITAGLI } from "@/lib/immagini";

type Props = { id: string; className?: string; sizes?: string; alt?: string; priorita?: boolean };

export function Ritaglio({ id, className = "", sizes = "320px", alt = "", priorita = false }: Props) {
  const r = RITAGLI[id];
  if (!r) return null;
  return (
    <span className={`ritaglio ${className}`} style={{ "--ox": r.ox, "--forma": r.forma } as CSSProperties} aria-hidden={alt ? undefined : true}>
      <Image src={r.src} alt={alt} sizes={sizes} priority={priorita} draggable={false} />
    </span>
  );
}
