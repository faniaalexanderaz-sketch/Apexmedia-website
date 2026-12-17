import type { Metadata } from "next";
import { Istantanea } from "@/components/Istantanea";

export const metadata: Metadata = { title: "Pagina", robots: { index: false, follow: false } };

export default function Pagina() {
  return <Istantanea />;
}
