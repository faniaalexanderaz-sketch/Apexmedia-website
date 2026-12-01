import { NextResponse, type NextRequest } from "next/server";
import { apriSessione, eAdmin, usaToken } from "@/lib/sessione";
import { SITO } from "@/lib/sito";

/** Il link dell'email arriva qui: se è valido apre la sessione e porta all'area. */
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("t") ?? "";
  const email = token ? await usaToken(token) : null;
  if (!email) return NextResponse.redirect(new URL("/accedi?errore=scaduto", SITO.url), 303);
  await apriSessione(email);
  return NextResponse.redirect(new URL(eAdmin(email) ? "/admin" : "/area", SITO.url), 303);
}
