"use server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { birthdayGifts, clients } from "@/db/schema";
import { GIFT_STATUSES, type GiftStatus } from "@/lib/enums";
import { logActivity } from "@/lib/server/log";
import { guarded } from "./guard";
import { fail, fieldFail, type Result } from "./result";

/* Compleanni: data di nascita veloce e regalo dell'anno (da fare → pronto → consegnato). */

export async function setGift(clientId: string, year: number, input: { status?: GiftStatus | null; note?: string }): Promise<Result> {
  return guarded(undefined, async (u) => {
    if (!Number.isInteger(year) || year < 2020 || year > 2100) return fail("errors.invalid");
    if (input.status && !GIFT_STATUSES.includes(input.status)) return fail("errors.invalid");
    const note = input.note === undefined ? undefined : input.note.trim().slice(0, 300) || null;
    const db = await getDb();
    if (input.status === null) {
      await db.delete(birthdayGifts).where(and(eq(birthdayGifts.clientId, clientId), eq(birthdayGifts.year, year)));
    } else {
      const set: Partial<typeof birthdayGifts.$inferInsert> = { updatedAt: new Date() };
      if (input.status) set.status = input.status;
      if (note !== undefined) set.note = note;
      await db
        .insert(birthdayGifts)
        .values({ clientId, year, status: input.status ?? "da_fare", note: note ?? null })
        .onConflictDoUpdate({ target: [birthdayGifts.clientId, birthdayGifts.year], set });
    }
    await logActivity(db, u.id, "client", clientId, "update", { regalo: [null, `${year}: ${input.status ?? ""} ${note ?? ""}`.trim()] });
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

/** Aggiunge o cambia solo la data di nascita (dalla pagina Compleanni). */
export async function setBirthDate(clientId: string, birthDate: string): Promise<Result> {
  return guarded(undefined, async (u) => {
    const m = birthDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return fieldFail("birthDate", "errors.date");
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (d.getUTCDate() !== +m[3] || d > new Date() || +m[1] < 1900) return fieldFail("birthDate", "errors.date");
    const db = await getDb();
    const [prev] = await db.select({ birthDate: clients.birthDate }).from(clients).where(eq(clients.id, clientId));
    if (!prev) return fail("errors.notFound");
    await db.update(clients).set({ birthDate, birthMmdd: +m[2] * 100 + +m[3], updatedAt: new Date() }).where(eq(clients.id, clientId));
    await logActivity(db, u.id, "client", clientId, "update", { birthDate: [prev.birthDate, birthDate] });
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}
