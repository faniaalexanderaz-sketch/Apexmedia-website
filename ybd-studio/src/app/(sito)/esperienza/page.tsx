import type { Metadata } from "next";
import Esperienza from "@/components/esperienza/Esperienza";

// Prototipo della home in 3D (scene 1-4): resta fuori dai motori di ricerca finché non è approvato.
export const metadata: Metadata = {
  title: "Esperienza 3D (prototipo)",
  robots: { index: false, follow: false },
};

export default function PaginaEsperienza() {
  return <Esperienza />;
}
