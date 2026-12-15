import type { Metadata } from "next";
import { CalendarioGestionale } from "@/components/gestionale/Calendario";

export const metadata: Metadata = { title: "Calendario" };
export default function Pagina() {
  return <CalendarioGestionale />;
}
