import { notFound } from "next/navigation";
import { isPlus } from "@/config/site";
import { immagineSocial } from "@/lib/immagineSocial";

export const alt = "Bagnarino s.r.l. — Multifunzione, stampanti e registratori di cassa Olivetti ad Alessandria";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Immagine() {
  if (!isPlus) notFound();
  return immagineSocial({ sopra: "PRODOTTI OLIVETTI · ALESSANDRIA", righe: ["Multifunzione,", "stampanti e", "registratori."] });
}
