import type { Metadata } from "next";
import { Suspense } from "react";
import { Calcolatore } from "@/components/mutuo/Calcolatore";

export const metadata: Metadata = {
  title: "Calcolatore del mutuo",
  description: "Quanto pago di mutuo? Rata mensile, interessi totali, LTV e piano di ammortamento in un grafico. Esempio a scopo illustrativo, non costituisce offerta.",
};

export default function Pagina() {
  return (
    <Suspense>
      <Calcolatore />
    </Suspense>
  );
}
