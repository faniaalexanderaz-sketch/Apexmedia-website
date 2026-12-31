import { connection } from "next/server";
import Cinema from "@/components/Cinema";

// Il programma dipende da che ora è: la pagina si compone a ogni visita, già leggibile senza script.
export default async function Pagina() {
  await connection();
  return <Cinema adesso={new Date().getTime()} />;
}
