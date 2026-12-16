import type { Metadata } from "next";
import { Cassa } from "@/components/Cassa";

export const metadata: Metadata = { title: "Cassa" };

export default function PaginaCassa() {
  return (
    <main className="libretto cassa">
      <Cassa />
    </main>
  );
}
