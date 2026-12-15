import type { Metadata } from "next";
import { Suspense } from "react";
import { Gestisci } from "@/components/prenota/Gestisci";

export const metadata: Metadata = { title: "Gestisci la prenotazione", robots: { index: false } };

export default function Pagina() {
  return (
    <Suspense>
      <Gestisci />
    </Suspense>
  );
}
