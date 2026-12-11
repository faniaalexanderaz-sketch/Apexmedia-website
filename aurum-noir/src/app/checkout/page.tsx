import type { Metadata } from "next";
import { Checkout } from "@/components/checkout/Checkout";
import { catalogoDemo } from "@/lib/site";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default function Pagina() {
  return (
    <div className="sotto-testata">
      <div className="wrap">
        <h1 className="titolo mb-3 text-[clamp(2.8rem,6vw,5rem)]">
          Il tuo <em>ordine</em>
        </h1>
        <p className="mb-10 text-[15px] text-fumo">Quattro passi, nessun account. {catalogoDemo ? "Modalità dimostrativa: nessun addebito." : ""}</p>
        <Checkout />
      </div>
    </div>
  );
}
