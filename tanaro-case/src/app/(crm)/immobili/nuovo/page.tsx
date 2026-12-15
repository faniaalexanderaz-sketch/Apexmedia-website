import type { Metadata } from "next";
import { NuovoImmobile } from "@/components/immobili/NuovoImmobile";

export const metadata: Metadata = { title: "Nuovo immobile" };

export default function Pagina() {
  return <NuovoImmobile />;
}
