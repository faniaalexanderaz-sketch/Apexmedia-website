"use client";

import { euroC } from "@/lib/area/movimenti";
import { useArea } from "@/lib/area/store";

/** Un importo dell'area clienti: si sfoca con "Nascondi importi" (e lo screen reader non lo legge). */
export function Importo({ c, segno = false, className = "" }: { c: number; segno?: boolean; className?: string }) {
  const nascondi = useArea((s) => s.nascondi);
  return (
    <span className={`importo cifre ${className}`} data-nascosto={nascondi || undefined}>
      <span aria-hidden={nascondi || undefined}>{euroC(c, segno)}</span>
      {nascondi && <span className="sr-only">importo nascosto</span>}
    </span>
  );
}
