import type { Metadata } from "next";
import { Incassi } from "@/components/gestionale/Incassi";

export const metadata: Metadata = { title: "Incassi" };
export default function Pagina() {
  return <Incassi />;
}
