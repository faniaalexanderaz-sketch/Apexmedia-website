"use server";
import { blobEnabled } from "@/lib/server/blob";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { attachments } from "@/db/schema";
import { logActivity } from "@/lib/server/log";
import { guarded } from "./guard";
import { fail, type Result } from "./result";

export async function deleteAttachment(id: string): Promise<Result> {
  return guarded(undefined, async (u) => {
    const db = await getDb();
    const [f] = await db.select().from(attachments).where(eq(attachments.id, id));
    if (!f) return fail("errors.notFound");
    if (blobEnabled()) {
      const { del } = await import("@vercel/blob");
      await del(f.pathname).catch(() => {});
    }
    await db.delete(attachments).where(eq(attachments.id, id));
    await logActivity(db, u.id, "attachment", id, "delete", { clientId: f.clientId, name: [f.name, null] });
    revalidatePath(`/clienti/${f.clientId}`);
    return { ok: true as const };
  });
}
