import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/db";
import { buildBackup, saveBackupToBlob } from "@/lib/server/backup";
import { blobEnabled } from "@/lib/server/blob";
import { logActivity } from "@/lib/server/log";
import { currentUser } from "@/lib/server/session";

/* GET  con "Authorization: Bearer CRON_SECRET": backup notturno (cron di Vercel, vedi vercel.json)
   GET  ?scarica=1 da admin collegato: scarica il backup in JSON
   GET  ?file=backup/... da admin: scarica un backup salvato
   POST da admin collegato: crea subito un backup su Vercel Blob */

export const runtime = "nodejs";
export const maxDuration = 60;

function isCron(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  return !!secret && req.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(req: NextRequest) {
  if (isCron(req)) {
    if (!blobEnabled()) return NextResponse.json({ ok: false, error: "blob non configurato" }, { status: 503 });
    const info = await saveBackupToBlob();
    const db = await getDb();
    await logActivity(db, null, "backup", info.pathname, "create", { size: info.size, auto: true });
    return NextResponse.json({ ok: true, ...info });
  }
  const user = await currentUser();
  if (!user || user.role !== "admin") return new NextResponse("Forbidden", { status: 403 });
  const file = req.nextUrl.searchParams.get("file");
  if (file) {
    if (!/^backup\/[\w.-]+\.json$/.test(file) || !blobEnabled()) return new NextResponse("Not found", { status: 404 });
    const { get } = await import("@vercel/blob");
    const res = await get(file, { access: "private" });
    if (!res || res.statusCode !== 200) return new NextResponse("Not found", { status: 404 });
    return new NextResponse(res.stream, { headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="${file.slice(7)}"`, "Cache-Control": "no-store" } });
  }
  const data = await buildBackup();
  const db = await getDb();
  await logActivity(db, user.id, "backup", null, "export", { download: true });
  const name = `essenza-backup-${data.createdAt.slice(0, 10)}.json`;
  return new NextResponse(JSON.stringify(data), { headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" } });
}

export async function POST() {
  const user = await currentUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "errors.forbidden" }, { status: 403 });
  if (!blobEnabled()) return NextResponse.json({ error: "data.backupNoBlob" }, { status: 503 });
  const info = await saveBackupToBlob();
  const db = await getDb();
  await logActivity(db, user.id, "backup", info.pathname, "create", { size: info.size });
  return NextResponse.json({ ok: true, ...info });
}
