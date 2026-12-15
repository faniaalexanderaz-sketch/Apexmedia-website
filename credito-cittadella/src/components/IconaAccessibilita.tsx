import { Armchair, Dog, DoorOpen, Ear, Toilet, Wheelchair } from "@phosphor-icons/react/dist/ssr";

const M = { rampa: DoorOpen, sportello: Wheelchair, bagno: Toilet, cani: Dog, ascolto: Ear, sedute: Armchair } as const;
export function IconaAccessibilita({ id, className = "" }: { id: string; className?: string }) {
  const I = M[id as keyof typeof M] ?? Wheelchair;
  return <I weight="light" className={className} aria-hidden />;
}
