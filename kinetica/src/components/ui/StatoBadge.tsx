import type { StatoAbbonamento } from "@/lib/repo";
import { Icona } from "./Icona";

// Stato dell'abbonamento: sempre icona + parola, mai solo colore.
const STILI: Record<StatoAbbonamento, { testo: string; classe: string; icona: "ok" | "orologio" | "attenzione" }> = {
  attivo: { testo: "Attivo", classe: "bg-cobalto-velo text-cobalto", icona: "ok" },
  inScadenza: { testo: "In scadenza", classe: "bg-[#ffe3d6] text-arancio-scuro", icona: "orologio" },
  scaduto: { testo: "Scaduto", classe: "bg-[#e7e7e1] text-grafite-2", icona: "attenzione" },
};

export function StatoBadge({ stato, piccolo = false }: { stato: StatoAbbonamento; piccolo?: boolean }) {
  const s = STILI[stato];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-semibold ${s.classe} ${piccolo ? "px-2 py-0.5 text-[0.75rem]" : "px-2.5 py-1 text-[0.8rem]"}`}>
      <Icona nome={s.icona} size={piccolo ? 13 : 15} /> {s.testo}
    </span>
  );
}
