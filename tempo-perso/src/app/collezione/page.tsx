import type { Metadata } from "next";
import { Vassoio } from "@/components/negozio/Vassoio";

export const metadata: Metadata = {
  title: "La collezione: cinque orologi meccanici",
  description: "Nebbia, Tanaro, Bormida, Cittadella, Marengo: cinque orologi meccanici finiti a mano ad Alessandria, da 890 a 2.400 €. Spedizione assicurata gratuita, garanzia 3 anni.",
};

export default function Collezione() {
  return <Vassoio />;
}
