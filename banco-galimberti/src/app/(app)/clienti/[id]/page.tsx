import type { Metadata } from "next";
import { SchedaCliente } from "@/components/clienti/Scheda";

export const metadata: Metadata = { title: "Cliente" };

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SchedaCliente id={id} />;
}
