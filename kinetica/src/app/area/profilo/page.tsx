import type { Metadata } from "next";
import { Profilo } from "@/components/area/Profilo";

export const metadata: Metadata = { title: "Profilo" };
export default function Pagina() {
  return <Profilo />;
}
