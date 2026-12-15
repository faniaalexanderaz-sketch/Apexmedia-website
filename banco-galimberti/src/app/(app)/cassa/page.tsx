import type { Metadata } from "next";
import { Cassa } from "@/components/cassa/Cassa";

export const metadata: Metadata = { title: "Cassa" };

export default function Pagina() {
  return <Cassa />;
}
