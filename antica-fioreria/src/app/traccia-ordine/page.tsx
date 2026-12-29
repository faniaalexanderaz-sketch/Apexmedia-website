import type { Metadata } from "next";
import { Traccia } from "@/componenti/Traccia";

export const metadata: Metadata = { title: "Segui il tuo ordine", robots: { index: false, follow: false } };

export default function Pagina() {
  return (
    <div className="contenitore pagina pagina--stretta">
      <h1 className="titolo-2">Segui il tuo ordine</h1>
      <p className="testo">Scrivi il numero d’ordine e l’email con cui hai ordinato: ti diciamo a che punto è.</p>
      <Traccia />
    </div>
  );
}
