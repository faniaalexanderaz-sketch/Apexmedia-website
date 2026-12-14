import type { Metadata } from "next";
import { Guscio } from "@/components/layout/Guscio";
import { PaginaNonTrovata } from "@/pagine/nonTrovata";

export const metadata: Metadata = { title: "Pagina non trovata", robots: { index: false } };

export default function NonTrovata() {
  return (
    <Guscio>
      <PaginaNonTrovata />
    </Guscio>
  );
}
