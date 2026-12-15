import type { Metadata } from "next";
import { Ordini } from "@/components/ordine/Ordini";

export const metadata: Metadata = { title: "I miei ordini", robots: { index: false } };

export default function Pagina() {
  return <Ordini />;
}
