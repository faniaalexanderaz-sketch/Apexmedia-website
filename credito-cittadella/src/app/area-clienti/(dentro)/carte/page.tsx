import type { Metadata } from "next";
import { Carte } from "@/components/area/Carte";

export const metadata: Metadata = { title: "Carte" };

export default function Pagina() {
  return <Carte />;
}
