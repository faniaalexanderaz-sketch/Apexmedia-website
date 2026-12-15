import type { Consulente } from "@data/consulenti";
import { esagono } from "@/lib/pianta";

const TONI = {
  notte: { fondo: "#12263F", testo: "#F7F3EA", filo: "#C9A878" },
  ottone: { fondo: "#B08D57", testo: "#12263F", filo: "#12263F" },
  salvia: { fondo: "#4A6654", testo: "#F7F3EA", filo: "#C9A878" },
  pietra: { fondo: "#E6DFD0", testo: "#12263F", filo: "#7A5F33" },
};

/**
 * Ritratto del consulente: le iniziali incise dentro l'esagono della Cittadella.
 * Niente volti di repertorio: quando arrivano le foto vere della filiale si sostituisce qui.
 */
export function Ritratto({ c, className = "" }: { c: Pick<Consulente, "nome" | "tono">; className?: string }) {
  const t = TONI[c.tono];
  const iniziali = c.nome
    .split(" ")
    .map((p) => p[0])
    .join("");
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden="true">
      <rect x="-50" y="-50" width="100" height="100" rx="50" fill={t.fondo} />
      <path d={esagono(40, 0)} fill="none" stroke={t.filo} strokeWidth="0.8" opacity="0.8" />
      <path d={esagono(34, 0)} fill="none" stroke={t.filo} strokeWidth="0.5" opacity="0.5" />
      <text x="0" y="11" textAnchor="middle" fill={t.testo} style={{ fontFamily: "var(--f-serif), Georgia, serif", fontSize: 30, fontWeight: 500, letterSpacing: "0.02em" }}>
        {iniziali}
      </text>
    </svg>
  );
}
