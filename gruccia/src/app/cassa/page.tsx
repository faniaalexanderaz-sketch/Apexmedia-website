import type { Metadata } from "next";
import { Cassa } from "@/components/cassa/Cassa";

export const metadata: Metadata = {
  title: "Cassa",
  description: "Consegna, confezione, riepilogo. Demo: nessun dato inviato, nessun pagamento.",
  robots: { index: false, follow: false },
};

export default function Pagina() {
  return <Cassa />;
}
