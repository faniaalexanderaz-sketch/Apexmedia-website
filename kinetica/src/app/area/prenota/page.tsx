import type { Metadata } from "next";
import { Prenota } from "@/components/area/Prenota";

export const metadata: Metadata = { title: "Prenota" };
export default function Pagina() {
  return <Prenota />;
}
