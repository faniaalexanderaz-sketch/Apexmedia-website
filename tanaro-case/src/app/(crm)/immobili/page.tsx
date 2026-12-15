import type { Metadata } from "next";
import { Immobili } from "@/components/immobili/Immobili";

export const metadata: Metadata = { title: "Immobili" };

export default function Pagina() {
  return <Immobili />;
}
