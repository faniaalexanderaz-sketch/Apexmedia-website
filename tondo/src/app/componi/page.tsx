import type { Metadata } from "next";
import { Suspense } from "react";
import { Configuratore } from "@/components/componi/Configuratore";

export const metadata: Metadata = {
  title: "Componi la tua pizza",
  description: "Scegli impasto, base, fino a sei ingredienti e la finitura a crudo. Il prezzo si aggiorna mentre la componi.",
};

export default function Pagina() {
  return (
    <Suspense>
      <Configuratore />
    </Suspense>
  );
}
