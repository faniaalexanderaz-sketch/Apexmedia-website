import type { Metadata } from "next";
import { Contatti } from "@/components/contatti/Contatti";

export const metadata: Metadata = { title: "Contatti" };

export default function Pagina() {
  return <Contatti />;
}
