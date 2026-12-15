import type { Metadata } from "next";
import { CARTE } from "@data/prodotti";
import { CatalogoCarte } from "@/components/prodotti/Carte";
import { CartaProdotto } from "@/components/prodotti/CartaProdotto";
import { TestataProdotto } from "@/components/prodotti/TestataProdotto";
import { Illustrativo } from "@/components/prodotti/Illustrativo";

export const metadata: Metadata = {
  title: "Carte: debito, prepagata, credito e Platinum",
  description: "Scegli la carta giusta partendo da quello che ti serve: debito, prepagata Rivellino dai 12 anni, carta di credito Bastione, Cittadella Platinum. Sito dimostrativo.",
};

/** Le quattro carte a ventaglio, come appoggiate sul banco. */
function Ventaglio() {
  return (
    <div className="relative mx-auto aspect-[1.25] w-full max-w-[30rem]" aria-hidden>
      {CARTE.map((c, i) => (
        <div
          key={c.id}
          className="absolute top-[18%] left-[8%] w-[70%] rounded-[14px] shadow-[0_24px_40px_-24px_rgba(0,8,20,0.6)]"
          style={{ transform: `translate(${i * 9}%, ${i * 6}%) rotate(${-14 + i * 8}deg)`, zIndex: i }}
        >
          <CartaProdotto c={c} nascosta />
        </div>
      ))}
    </div>
  );
}

export default function PaginaCarte() {
  return (
    <>
      <TestataProdotto
        percorso={[{ href: "/carte", nome: "Carte" }]}
        tinta="cielo"
        occhiello="Carte"
        titolo={
          <>
            La carta giusta
            <br />
            <em className="text-ottone-testo">è quella che ti serve.</em>
          </>
        }
        sotto="Non partire dal nome: parti da cosa devi fare. Pagare subito, a fine mese, viaggiare, dare una carta a tuo figlio."
      >
        <Ventaglio />
      </TestataProdotto>
      <div className="contenitore mt-10">
        <Illustrativo>Canoni e vantaggi sono inventati. Le carte non appartengono a nessun circuito reale.</Illustrativo>
      </div>
      <CatalogoCarte />
    </>
  );
}
