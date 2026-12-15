import type { Metadata } from "next";
import { Suspense } from "react";
import { Ticket } from "@/components/ticket/Ticket";

export const metadata: Metadata = {
  title: "Prendi il numero per lo sportello",
  description: "Eliminacode digitale: prendi il numero dal telefono, segui la coda in diretta e ricevi un avviso quando mancano due persone. Sito dimostrativo.",
};

export default function Pagina() {
  return (
    <Suspense>
      <Ticket />
    </Suspense>
  );
}
