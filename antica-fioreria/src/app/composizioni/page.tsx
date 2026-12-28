import type { Metadata } from "next";
import { PRODOTTI } from "@/lib/catalogo";
import { stagioneAttiva } from "@/lib/stagioni";
import { Catalogo } from "@/componenti/Catalogo";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Tutte le composizioni di fiori artificiali",
  description: `Le ${PRODOTTI.length} composizioni della bottega: fiori artificiali composti a mano ad Alessandria, spediti in tutta Italia in 48/72 ore.`,
  alternates: { canonical: "/composizioni" },
};

export default function Pagina() {
  const stagione = stagioneAttiva();
  // la categoria di stagione viene prima; per il resto vale l'ordine della bottega
  const prodotti = [...PRODOTTI].sort((a, b) =>
    Number(b.categorie.includes(stagione.categoria ?? "")) - Number(a.categorie.includes(stagione.categoria ?? "")));
  return (
    <Catalogo
      titolo="Tutte le composizioni" attiva="tutte" stagione={stagione} prodotti={prodotti}
      testo="Fiori artificiali composti a mano in bottega, una composizione alla volta. Quella che vedi in foto è quella che prepariamo per te."
    />
  );
}
