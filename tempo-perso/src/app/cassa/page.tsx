import type { Metadata } from "next";
import { Cassa } from "@/components/negozio/Cassa";
export const metadata: Metadata = { title: "Cassa", robots: { index: false } };
export default function Pagina() {
  return <Cassa />;
}
