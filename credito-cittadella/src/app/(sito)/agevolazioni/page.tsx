import type { Metadata } from "next";
import { ElencoAgevolazioni } from "@/components/prodotti/Agevolazioni";
import { TestataProdotto } from "@/components/prodotti/TestataProdotto";
import { Illustrativo } from "@/components/prodotti/Illustrativo";

export const metadata: Metadata = {
  title: "Agevolazioni per giovani, famiglie, pensionati e imprese",
  description: "Tutte le agevolazioni di Credito Cittadella in una pagina: conto a 0 € under 35, sconti sul mutuo, prestiti agevolati, depositi per chi è in pensione. Sito dimostrativo.",
};

export default function PaginaAgevolazioni() {
  return (
    <>
      <TestataProdotto
        percorso={[{ href: "/agevolazioni", nome: "Agevolazioni" }]}
        tinta="pesca"
        occhiello="Agevolazioni"
        titolo={
          <>
            Gli sconti che ti spettano,
            <br />
            <em className="text-ottone-testo">in una pagina sola.</em>
          </>
        }
        sotto="Dicci chi sei e ti lasciamo solo quello che puoi usare. Ogni voce porta al calcolo o all'appuntamento giusto."
      />
      <div className="contenitore mt-10">
        <Illustrativo />
      </div>
      <ElencoAgevolazioni />
    </>
  );
}
