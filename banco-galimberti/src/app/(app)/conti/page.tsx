import type { Metadata } from "next";
import { PaginaConti } from "@/components/conti/Conti";

export const metadata: Metadata = { title: "Conti" };

export default function Pagina() {
  return <PaginaConti />;
}
