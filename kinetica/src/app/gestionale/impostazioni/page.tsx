import type { Metadata } from "next";
import { Impostazioni } from "@/components/gestionale/Impostazioni";

export const metadata: Metadata = { title: "Impostazioni" };
export default function Pagina() {
  return <Impostazioni />;
}
