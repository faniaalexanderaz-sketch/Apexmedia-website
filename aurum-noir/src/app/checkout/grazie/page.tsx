import type { Metadata } from "next";
import { Conferma } from "@/components/checkout/Conferma";

export const metadata: Metadata = { title: "Grazie", robots: { index: false } };

export default function Pagina() {
  return (
    <div className="sotto-testata">
      <div className="wrap max-w-3xl">
        <Conferma />
      </div>
    </div>
  );
}
