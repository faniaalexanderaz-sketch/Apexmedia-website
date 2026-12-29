import { NextResponse } from "next/server";
import { orariPresi } from "@/lib/pacchetto/contatto";

/* GET /api/pacchetto-2027/orari — gli orari già prenotati nei prossimi giorni ("2027-01-12|11:00"),
   così il calendario non li propone due volte. Nessun dato personale. */
export async function GET() {
  return NextResponse.json({ presi: await orariPresi() }, { headers: { "cache-control": "no-store" } });
}
