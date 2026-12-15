import type { Metadata } from "next";
import { MutuoArea } from "@/components/area/MutuoArea";
import { SoloPer } from "@/components/area/SoloPer";

export const metadata: Metadata = { title: "Mutuo" };

export default function Pagina() {
  return (
    <SoloPer profilo="privato">
      <MutuoArea />
    </SoloPer>
  );
}
