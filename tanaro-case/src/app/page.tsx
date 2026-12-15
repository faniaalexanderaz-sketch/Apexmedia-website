import type { Metadata } from "next";
import { Accesso } from "@/components/shell/Accesso";

export const metadata: Metadata = { title: "Entra" };

export default function Pagina() {
  return <Accesso />;
}
