import type { Metadata } from "next";
import { PaginaArticoli } from "@/components/articoli/Articoli";

export const metadata: Metadata = { title: "Articoli" };

export default function Pagina() {
  return <PaginaArticoli />;
}
