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
  return (
    <StatoProvider>
      <Ingresso />
      <Guscio>
        <VistaScheda />
        <LineaDelTempo />
        <VistaClinica />
        <VistaVeterinari />
        <Prenota />
      </Guscio>
      <Calendario />
      <Cursore />
    </StatoProvider>
  );
}
