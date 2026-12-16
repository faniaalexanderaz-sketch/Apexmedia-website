import { Laboratorio } from "@/components/organo/Laboratorio";

// L'organo resta montato tra la home e le formule: si apre il foglio sopra il banco, senza ricaricare.
export default function LayoutBanco({ children }: { children: React.ReactNode }) {
  return <Laboratorio>{children}</Laboratorio>;
}
