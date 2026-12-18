import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/db";
import { buildExport, toCsv, toXlsx, type ExportKind } from "@/lib/server/export";
import { logActivity } from "@/lib/server/log";
import { currentUser } from "@/lib/server/session";

/* Esportazione CSV / Excel: solo titolare e admin. */

export const runtime = "nodejs";
const KINDS: ExportKind[] = ["clienti", "visite", "buoni"];

export async function GET(req: NextRequest) {
  const user = await currentUser();
  if (!user || user.role === "operatrice") return new NextResponse("Forbidden", { status: 403 });
  const kind = req.nextUrl.searchParams.get("tipo") as ExportKind;
  const xlsx = req.nextUrl.searchParams.get("formato") === "xlsx";
  if (!KINDS.includes(kind)) return new NextResponse("Bad request", { status: 400 });
  const sheet = await buildExport(kind);
  const db = await getDb();
  await logActivity(db, user.id, "export", kind, "export", { rows: sheet.rows.length, formato: xlsx ? "xlsx" : "csv" });
  const date = new Date().toISOString().slice(0, 10);
  const headers = { "Cache-Control": "no-store", "Content-Disposition": `attachment; filename="essenza-${kind}-${date}.${xlsx ? "xlsx" : "csv"}"` };
  if (xlsx) return new NextResponse(await toXlsx(sheet), { headers: { ...headers, "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" } });
  return new NextResponse(toCsv(sheet), { headers: { ...headers, "Content-Type": "text/csv; charset=utf-8" } });
}
