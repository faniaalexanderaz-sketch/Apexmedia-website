import type { Metadata } from "next";
import { Suspense } from "react";
import { Prenota } from "@/components/prenota/Prenota";

export const metadata: Metadata = {
  title: "Prenota un appuntamento",
  description: "Prenota un appuntamento con un consulente della filiale: motivo, giorno e ora, e la lista dei documenti da portare. Sito dimostrativo.",
};

export default function Pagina() {
  return (
    <Suspense>
      <Prenota />
    </Suspense>
  );
}
