import type { Metadata } from "next";
import { Match } from "@/components/match/Match";

export const metadata: Metadata = { title: "Match" };

export default function Pagina() {
  return <Match />;
}
