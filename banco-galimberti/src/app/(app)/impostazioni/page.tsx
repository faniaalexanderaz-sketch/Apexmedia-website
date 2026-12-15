import type { Metadata } from "next";
import { PaginaImpostazioni } from "@/components/impostazioni/Impostazioni";

export const metadata: Metadata = { title: "Impostazioni" };

export default function Pagina() {
  return <PaginaImpostazioni />;
}
