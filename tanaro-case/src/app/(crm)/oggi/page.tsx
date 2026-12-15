import type { Metadata } from "next";
import { Oggi } from "@/components/oggi/Oggi";

export const metadata: Metadata = { title: "Oggi" };

export default function Pagina() {
  return <Oggi />;
}
