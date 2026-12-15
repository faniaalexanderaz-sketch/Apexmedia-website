import type { Metadata } from "next";
import { PaginaFedelta } from "@/components/fedelta/PaginaFedelta";

export const metadata: Metadata = {
  title: "Tessera fedeltà",
  description: "Dieci timbri, una pizza gratis. Ogni pizza ordinata online vale un timbro.",
};

export default function Pagina() {
  return <PaginaFedelta />;
}
