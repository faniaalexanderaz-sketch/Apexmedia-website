import type { Metadata } from "next";
import { Suspense } from "react";
import { Iscritti } from "@/components/gestionale/Iscritti";

export const metadata: Metadata = { title: "Iscritti" };
export default function Pagina() {
  return (
    <Suspense>
      <Iscritti />
    </Suspense>
  );
}
