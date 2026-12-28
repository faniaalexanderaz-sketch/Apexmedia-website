import type { Metadata } from "next";
import { Esito } from "@/componenti/Esito";

export const metadata: Metadata = { title: "Ordine confermato", robots: { index: false, follow: false } };

export default function Pagina() {
  return <div className="contenitore pagina pagina--stretta"><Esito /></div>;
}
