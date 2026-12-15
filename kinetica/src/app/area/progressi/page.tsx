import type { Metadata } from "next";
import { Progressi } from "@/components/area/Progressi";

export const metadata: Metadata = { title: "Progressi" };
export default function Pagina() {
  return <Progressi />;
}
