import { NextResponse } from "next/server";
import { orariPresi } from "@/lib/pacchetto/contatto";

/* GET /api/pacchetto-2027/orari: gli orari già prenotati ("2027-01-12|11:00"), così il calendario non li propone
   due volte. Nessun dato personale. 503 se il database non risponde. */
export async function GET() {
  const presi = await orariPresi();
  return NextResponse.json(presi ? { presi } : { errore: "non-disponibile" }, { status: presi ? 200 : 503, headers: { "cache-control": "no-store" } });
}
