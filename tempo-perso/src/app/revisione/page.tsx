import type { Metadata } from "next";
import { Revisione } from "@/components/servizi/Revisione";
export const metadata: Metadata = {
  title: "Revisione di orologi meccanici ad Alessandria",
  description: "Revisione completa da 180 €, cronografi da 280 €, 3–6 settimane. Porti l'orologio in bottega o lo spedisci con il nostro kit. Preventivo scritto prima di aprire la cassa.",
};
export default function Pagina() {
  return <Revisione />;
}
