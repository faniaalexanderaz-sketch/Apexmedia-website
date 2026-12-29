import type { Metadata } from "next";
import C from "@catalogo/prodotti.js";
import { arrivoStimato } from "@/lib/consegna";
import { giornoEsteso } from "@/lib/testo";
import { Pagamento } from "@/componenti/Pagamento";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Pagamento", robots: { index: false, follow: false } };

export default function Pagina() {
  const s = arrivoStimato();
  return (
    <div className="contenitore pagina">
      <h1 className="titolo-2">Completa l’ordine</h1>
      <Pagamento
        coupon={C.AFC_COUPON} contrassegno={C.AFC_COSTO_CONTRASSEGNO}
        arrivo={`Arrivo stimato tra ${giornoEsteso(s.dal)} e ${giornoEsteso(s.al)}.`}
      />
    </div>
  );
}
