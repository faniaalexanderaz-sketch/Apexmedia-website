import type { Metadata } from "next";
import { Accesso } from "@/components/guscio/Accesso";

export const metadata: Metadata = { title: "Accesso" };

export default function Pagina() {
  return <Accesso />;
}
