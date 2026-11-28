import { NextResponse, type NextRequest } from "next/server";
import { controlla } from "@/lib/studio/api";
import { numeriSito } from "@/lib/studio/andamento";

/** GET /api/studio/numeri — visite e contatti del sito Apex (solo dentro lo Studio). */
export async function GET(req: NextRequest) {
  const no = await controlla(req);
  if (no) return no;
  try {
    return NextResponse.json({ ok: true, sito: await numeriSito() }, { headers: { "cache-control": "private, no-store" } });
  } catch (e) {
    console.error("[numeri]", e);
    return NextResponse.json({ ok: false, errore: "Non riesco a leggere i numeri del sito adesso." }, { status: 500 });
  }
}
