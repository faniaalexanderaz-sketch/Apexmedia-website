import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/db";
import { attachments, clients } from "@/db/schema";
import { blobEnabled, MAX_UPLOAD_BYTES, UPLOAD_TYPES } from "@/lib/server/blob";
import { logActivity } from "@/lib/server/log";
import { currentUser } from "@/lib/server/session";

/* Allegati privati su Vercel Blob. Caricamento e lettura passano sempre di qui,
   dopo il controllo della sessione: il file non ha un link pubblico. */

export const runtime = "nodejs";

const UUID = /^[0-9a-f-]{36}$/i;

export async function POST(req: NextRequest) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "errors.forbidden" }, { status: 401 });
  if (!blobEnabled()) return NextResponse.json({ error: "files.disabled" }, { status: 503 });
  const form = await req.formData();
  const clientId = String(form.get("clientId") ?? "");
  const file = form.get("file");
  if (!UUID.test(clientId) || !(file instanceof File)) return NextResponse.json({ error: "errors.invalid" }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "files.tooBig" }, { status: 413 });
  if (!UPLOAD_TYPES.includes(file.type)) return NextResponse.json({ error: "files.badType" }, { status: 415 });
  const db = await getDb();
  const [c] = await db.select({ id: clients.id }).from(clients).where(eq(clients.id, clientId));
  if (!c) return NextResponse.json({ error: "errors.notFound" }, { status: 404 });
  const { put } = await import("@vercel/blob");
  const safe = file.name.replace(/[^\w.\-]+/g, "_").slice(-80) || "file";
  const blob = await put(`allegati/${clientId}/${safe}`, file, { access: "private", addRandomSuffix: true, contentType: file.type });
  const [row] = await db
    .insert(attachments)
    .values({ clientId, pathname: blob.pathname, name: file.name.slice(0, 200), contentType: file.type, size: file.size, createdBy: user.id })
    .returning({ id: attachments.id });
  await logActivity(db, user.id, "attachment", row.id, "create", { clientId, name: [null, file.name] });
  return NextResponse.json({ id: row.id });
}

export async function GET(req: NextRequest) {
  const user = await currentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!UUID.test(id) || !blobEnabled()) return new NextResponse("Not found", { status: 404 });
  const db = await getDb();
  const [f] = await db.select().from(attachments).where(eq(attachments.id, id));
  if (!f) return new NextResponse("Not found", { status: 404 });
  const { get } = await import("@vercel/blob");
  const res = await get(f.pathname, { access: "private" });
  if (!res || res.statusCode !== 200) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(res.stream, {
    headers: {
      "Content-Type": f.contentType ?? "application/octet-stream",
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(f.name)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
