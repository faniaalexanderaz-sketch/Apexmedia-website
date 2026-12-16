import type { Metadata } from "next";
import { Carrello } from "@/components/negozio/Carrello";
export const metadata: Metadata = { title: "Carrello", robots: { index: false } };
export default function Pagina() {
  return <Carrello />;
}
