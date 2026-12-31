import type { Metadata } from "next";
import { Prenotazioni } from "@/components/Prenotazioni";
export const metadata: Metadata = { title: "Prenotazioni" };
export default async function P({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return <Prenotazioni daConfermare={(await searchParams).stato === "da_confermare"} />;
}
