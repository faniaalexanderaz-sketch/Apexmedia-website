import type { Metadata } from "next";
import { Impresa } from "@/components/area/Impresa";
import { SoloPer } from "@/components/area/SoloPer";

export const metadata: Metadata = { title: "Impresa" };

export default function Pagina() {
  return (
    <SoloPer profilo="impresa">
      <Impresa />
    </SoloPer>
  );
}
