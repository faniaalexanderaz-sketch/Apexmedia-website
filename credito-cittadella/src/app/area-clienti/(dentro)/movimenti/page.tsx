import type { Metadata } from "next";
import { Movimenti } from "@/components/area/Movimenti";

export const metadata: Metadata = { title: "Movimenti" };

export default function Pagina() {
  return <Movimenti />;
}
