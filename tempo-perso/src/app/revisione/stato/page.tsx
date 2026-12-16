import type { Metadata } from "next";
import { Suspense } from "react";
import { Stato } from "@/components/servizi/Stato";
export const metadata: Metadata = { title: "Stato della riparazione", robots: { index: false } };
export default function Pagina() {
  return (
    <Suspense>
      <Stato />
    </Suspense>
  );
}
