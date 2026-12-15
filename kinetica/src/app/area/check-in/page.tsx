import type { Metadata } from "next";
import { CheckIn } from "@/components/area/CheckIn";

export const metadata: Metadata = { title: "Check-in" };
export default function Pagina() {
  return <CheckIn />;
}
