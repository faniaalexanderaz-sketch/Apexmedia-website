import type { Metadata } from "next";
import { ElencoClienti } from "@/components/clienti/Elenco";

export const metadata: Metadata = { title: "Clienti" };

export default function Pagina() {
  return <ElencoClienti />;
}
