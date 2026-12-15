import type { Metadata } from "next";
import { Notifiche } from "@/components/area/Notifiche";

export const metadata: Metadata = { title: "Notifiche" };

export default function Pagina() {
  return <Notifiche />;
}
