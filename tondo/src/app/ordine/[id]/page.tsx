import type { Metadata } from "next";
import { Tracking } from "@/components/ordine/Tracking";

export const metadata: Metadata = { title: "Il tuo ordine", robots: { index: false } };

export default function Pagina() {
  return <Tracking />;
}
