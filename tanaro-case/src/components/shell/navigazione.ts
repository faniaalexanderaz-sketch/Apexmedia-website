import { Building2, CalendarDays, Magnet, Settings2, SquareKanban, Sunrise, Users, type LucideIcon } from "lucide-react";

export type Voce = { href: string; label: string; icona: LucideIcon; tasto: string };

export const VOCI: Voce[] = [
  { href: "/oggi", label: "Oggi", icona: Sunrise, tasto: "O" },
  { href: "/contatti", label: "Contatti", icona: Users, tasto: "C" },
  { href: "/immobili", label: "Immobili", icona: Building2, tasto: "I" },
  { href: "/match", label: "Match", icona: Magnet, tasto: "M" },
  { href: "/pipeline", label: "Pipeline", icona: SquareKanban, tasto: "P" },
  { href: "/agenda", label: "Agenda", icona: CalendarDays, tasto: "A" },
  { href: "/impostazioni", label: "Impostazioni", icona: Settings2, tasto: "S" },
];

/** Su telefono: quattro voci fisse + "Altro". */
export const VOCI_MOBILE = ["/oggi", "/contatti", "/immobili", "/agenda"];
