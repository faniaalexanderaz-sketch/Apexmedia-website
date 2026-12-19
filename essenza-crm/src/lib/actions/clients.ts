"use server";
import { blobEnabled } from "@/lib/server/blob";
import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { attachments, clients } from "@/db/schema";
import { SOURCES } from "@/lib/enums";
import { normalizePhone } from "@/lib/phone";
import { buildSearchText } from "@/lib/search";
import { diffOf, logActivity } from "@/lib/server/log";
import { quickSearch, findClientByPhone } from "@/lib/server/queries";
import { requireUser } from "@/lib/server/session";
import { guarded } from "./guard";
import { fail, zodFail, type Result } from "./result";

const optText = z
  .string()
  .trim()
  .max(4000, "errors.tooLong")
  .optional()
  .transform((v) => (v ? v : null));

const clientSchema = z.object({
  firstName: z.string().trim().min(1, "errors.required").max(80, "errors.tooLong"),
  lastName: z.string().trim().max(80, "errors.tooLong").optional().default(""),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || normalizePhone(v) !== null, "errors.phone"),
  email: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "errors.email"),
  birthDate: z
    .string()
    .optional()
    .refine((v) => !v || (/^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(v) < new Date() && new Date(v).getFullYear() > 1900), "errors.date"),
  source: z.enum(SOURCES).optional().or(z.literal("")),
  preferredStaffId: z.string().uuid().optional().or(z.literal("")),
  preferences: optText,
  notes: optText,
  tags: z.array(z.string().trim().min(1).max(30)).max(12).optional().default([]),
  privacyConsent: z.boolean().optional().default(false),
  marketingConsent: z.boolean().optional().default(false),
  healthConsent: z.boolean().optional().default(false),
  healthNotes: optText,
});

export type ClientInput = z.input<typeof clientSchema>;

function toRow(d: z.output<typeof clientSchema>, prev?: typeof clients.$inferSelect) {
  const phoneE164 = normalizePhone(d.phone);
  const now = new Date();
  const birth = d.birthDate || null;
  const row = {
    firstName: d.firstName,
    lastName: d.lastName ?? "",
    phoneRaw: d.phone || null,
    phoneE164,
    email: d.email ? d.email.toLowerCase() : null,
    birthDate: birth,
    birthMmdd: birth ? Number(birth.slice(5, 7)) * 100 + Number(birth.slice(8, 10)) : null,
    source: d.source || null,
    preferredStaffId: d.preferredStaffId || null,
    preferences: d.preferences,
    notes: d.notes,
    tags: [...new Set(d.tags.map((t) => t.toLowerCase()))],
    privacyConsentAt: d.privacyConsent ? (prev?.privacyConsentAt ?? now) : null,
    marketingConsent: d.marketingConsent,
    marketingConsentAt: d.marketingConsent ? (prev?.marketingConsent ? prev.marketingConsentAt : now) : null,
    healthConsent: d.healthConsent,
    healthConsentAt: d.healthConsent ? (prev?.healthConsent ? prev.healthConsentAt : now) : null,
    // senza consenso i dati sanitari non si conservano
    healthNotes: d.healthConsent ? d.healthNotes : null,
    updatedAt: now,
  };
  return { ...row, searchText: buildSearchText(row) };
}

export async function createClient(input: ClientInput): Promise<Result<{ id: string }>> {
  return guarded(undefined, async (u) => {
    const p = clientSchema.safeParse(input);
    if (!p.success) return zodFail(p.error);
    const row = toRow(p.data);
    if (row.phoneE164) {
      const dup = await findClientByPhone(row.phoneE164);
      if (dup) return fail("clients.duplicatePhone", { id: dup.id, name: `${dup.firstName} ${dup.lastName}`.trim() });
    }
    const db = await getDb();
    const [c] = await db.insert(clients).values(row).returning({ id: clients.id });
    await logActivity(db, u.id, "client", c.id, "create", diffOf(null, row));
    revalidatePath("/", "layout");
    return { ok: true as const, id: c.id };
  });
}

export async function updateClient(id: string, input: ClientInput): Promise<Result> {
  return guarded(undefined, async (u) => {
    const p = clientSchema.safeParse(input);
    if (!p.success) return zodFail(p.error);
    const db = await getDb();
    const [prev] = await db.select().from(clients).where(eq(clients.id, id));
    if (!prev) return fail("errors.notFound");
    const row = toRow(p.data, prev);
    if (row.phoneE164) {
      const [dup] = await db.select({ id: clients.id, firstName: clients.firstName, lastName: clients.lastName }).from(clients).where(and(eq(clients.phoneE164, row.phoneE164), ne(clients.id, id)));
      if (dup) return fail("clients.duplicatePhone", { id: dup.id, name: `${dup.firstName} ${dup.lastName}`.trim() });
    }
    await db.update(clients).set(row).where(eq(clients.id, id));
    await logActivity(db, u.id, "client", id, "update", diffOf(prev as unknown as Record<string, unknown>, { ...prev, ...row } as unknown as Record<string, unknown>));
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

/** Modifica al volo di preferenze o note dalla scheda. */
export async function patchClientText(id: string, field: "preferences" | "notes" | "healthNotes", value: string): Promise<Result> {
  return guarded(undefined, async (u) => {
    const v = value.trim().slice(0, 4000) || null;
    const db = await getDb();
    const [prev] = await db.select().from(clients).where(eq(clients.id, id));
    if (!prev) return fail("errors.notFound");
    if (field === "healthNotes" && !prev.healthConsent) return fail("clients.healthNoConsent");
    const next = { ...prev, [field]: v, updatedAt: new Date() };
    await db.update(clients).set({ [field]: v, updatedAt: next.updatedAt, searchText: buildSearchText(next) }).where(eq(clients.id, id));
    await logActivity(db, u.id, "client", id, "update", { [field]: [prev[field], v] });
    revalidatePath(`/clienti/${id}`);
    return { ok: true as const };
  });
}

export async function setClientTags(id: string, tags: string[]): Promise<Result> {
  return guarded(undefined, async (u) => {
    const clean = [...new Set(tags.map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 12);
    const db = await getDb();
    const [prev] = await db.select().from(clients).where(eq(clients.id, id));
    if (!prev) return fail("errors.notFound");
    const next = { ...prev, tags: clean };
    await db.update(clients).set({ tags: clean, updatedAt: new Date(), searchText: buildSearchText(next) }).where(eq(clients.id, id));
    await logActivity(db, u.id, "client", id, "update", { tags: [prev.tags, clean] });
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

export async function archiveClient(id: string, archived: boolean): Promise<Result> {
  return guarded(undefined, async (u) => {
    const db = await getDb();
    await db.update(clients).set({ archivedAt: archived ? new Date() : null, updatedAt: new Date() }).where(eq(clients.id, id));
    await logActivity(db, u.id, "client", id, archived ? "archive" : "restore");
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

/** Cancellazione definitiva (richiesta GDPR): solo admin. Toglie anche visite, buoni collegati, allegati. */
export async function deleteClientForever(id: string): Promise<Result> {
  return guarded(["admin"], async (u) => {
    const db = await getDb();
    const [prev] = await db.select().from(clients).where(eq(clients.id, id));
    if (!prev) return fail("errors.notFound");
    const files = await db.select().from(attachments).where(eq(attachments.clientId, id));
    if (files.length && blobEnabled()) {
      const { del } = await import("@vercel/blob");
      await del(files.map((f) => f.pathname)).catch(() => {});
    }
    await db.delete(clients).where(eq(clients.id, id));
    // nel registro resta solo che è stata fatta una cancellazione, senza dati personali
    await logActivity(db, u.id, "client", id, "delete", { gdpr: true });
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

/** Ricerca per la barra ⌘K e per il modulo visita. */
export async function searchAction(q: string) {
  await requireUser();
  if (!q.trim()) return { clients: [], vouchers: [] };
  return quickSearch(q);
}

/** Controllo doppioni mentre si scrive il numero. */
export async function phoneLookup(phone: string) {
  await requireUser();
  const e = normalizePhone(phone);
  if (!e) return null;
  const c = await findClientByPhone(e);
  return c ? { id: c.id, name: `${c.firstName} ${c.lastName}`.trim(), archived: !!c.archivedAt } : null;
}
