import type { Metadata } from "next";
import { ElencoFatture } from "@/components/fatture/Elenco";

export const metadata: Metadata = { title: "Fatture" };

export default function Pagina() {
  return <ElencoFatture />;
}
