import type { Metadata } from "next";
import { Suspense } from "react";
import { Crm } from "@/components/gestionale/Crm";

export const metadata: Metadata = { title: "CRM" };
export default function Pagina() {
  return (
    <Suspense>
      <Crm />
    </Suspense>
  );
}
