import type { Metadata } from "next";
import { PaginaChiusura } from "@/components/chiusura/Chiusura";

export const metadata: Metadata = { title: "Chiusura" };

export default function Pagina() {
  return <PaginaChiusura />;
}
