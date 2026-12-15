import type { Metadata } from "next";
import { Bonifico } from "@/components/area/Bonifico";

export const metadata: Metadata = { title: "Bonifico" };

export default function Pagina() {
  return <Bonifico />;
}
