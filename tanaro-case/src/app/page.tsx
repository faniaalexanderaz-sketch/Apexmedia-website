import type { Metadata } from "next";
import { Accesso } from "@/components/shell/Accesso";

export const metadata: Metadata = { title: { absolute: "Entra · Tanaro Case CRM" } };

export default function Pagina() {
  return <Accesso />;
}
