import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Fornitore } from "@/components/Contesto";
import { Presenta } from "@/components/Presenta";
import { sessione } from "@/lib/sessione";
export const metadata: Metadata = { title: "Presenta" };
export default async function P() {
  const s = await sessione();
  if (!s) redirect("/entra");
  if (s.ruolo !== "sede") redirect("/oggi");
  return <Fornitore ruolo={s.ruolo} massimo={s.massimo} mio={s.locale} ogni={1000}><Presenta /></Fornitore>;
}
