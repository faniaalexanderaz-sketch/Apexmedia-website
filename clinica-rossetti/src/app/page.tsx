import { Suspense } from "react";
import { preload } from "react-dom";
import { Calendario } from "@/components/Calendario";
import { Cursore } from "@/components/Cursore";
import { Guscio } from "@/components/Guscio";
import { Ingresso } from "@/components/Ingresso";
import { LineaDelTempo } from "@/components/LineaDelTempo";
import { StatoProvider } from "@/components/Stato";
import { VistaClinica } from "@/components/VistaClinica";
import { VistaScheda } from "@/components/VistaScheda";
import { VistaVeterinari } from "@/components/VistaVeterinari";
import { Prenota } from "@/components/prenota/Prenota";

export default function Pagina() {
  // La medaglietta statica è il primo elemento grande: parte prima degli script.
  preload("/medaglietta/cane-00.webp", { as: "image", fetchPriority: "high" });
  return (
    <StatoProvider>
      <Ingresso />
      <Guscio>
        <Suspense>
          <VistaScheda />
        </Suspense>
        <Suspense>
          <LineaDelTempo />
        </Suspense>
        <Suspense>
          <VistaClinica />
        </Suspense>
        <Suspense>
          <VistaVeterinari />
        </Suspense>
        <Suspense>
          <Prenota />
        </Suspense>
      </Guscio>
      <Suspense>
        <Calendario />
      </Suspense>
      <Cursore />
    </StatoProvider>
  );
}
