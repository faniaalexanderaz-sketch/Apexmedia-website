"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { appointments, clients, messageLog } from "@/db/schema";
import { APPOINTMENT_STATUSES, type AppointmentStatus } from "@/lib/enums";
import { fromLocalInput } from "@/lib/format";
import { diffOf, logActivity } from "@/lib/server/log";
import { guarded } from "./guard";
import { fail, zodFail, type Result } from "./result";

/* Appuntamenti: si prenotano, si spostano, si annullano.
   Quando la cliente arriva si registra la visita (registerVisit con appointmentId). */

const schema = z.object({
  clientId: z.string().uuid("errors.required"),
  startsAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "errors.date"),
  durationMin: z.number().int().min(10).max(480),
  treatmentId: z.string().uuid().optional().or(z.literal("")),
  staffId: z.string().uuid().optional().or(z.literal("")),
  notes: z.string().trim().max(1000, "errors.tooLong").optional(),
});
export type AppointmentInput = z.input<typeof schema>;

export type SavedAppointment = { id: string; firstName: string; phoneE164: string | null; marketingConsent: boolean };

export async function saveAppointment(id: string | null, input: AppointmentInput): Promise<Result<SavedAppointment>> {
  return guarded(undefined, async (u) => {
    const p = schema.safeParse(input);
    if (!p.success) return zodFail(p.error);
    const d = p.data;
    const db = await getDb();
    const [c] = await db.select({ id: clients.id, firstName: clients.firstName, phoneE164: clients.phoneE164, marketingConsent: clients.marketingConsent }).from(clients).where(eq(clients.id, d.clientId));
    if (!c) return fail("errors.notFound");
    const values = {
      clientId: d.clientId,
      startsAt: fromLocalInput(d.startsAt),
      durationMin: d.durationMin,
      treatmentId: d.treatmentId || null,
      staffId: d.staffId || null,
      notes: d.notes || null,
    };
    if (id) {
      const [prev] = await db.select().from(appointments).where(eq(appointments.id, id));
      if (!prev) return fail("errors.notFound");
      // se cambia giorno o ora, il promemoria va rimandato
      const moved = prev.startsAt.getTime() !== values.startsAt.getTime();
      await db
        .update(appointments)
        .set({ ...values, ...(moved ? { reminderSentAt: null } : {}), status: prev.status === "arrivato" ? prev.status : "prenotato", updatedAt: new Date() })
        .where(eq(appointments.id, id));
      await logActivity(db, u.id, "appointment", id, "update", { clientId: d.clientId, ...diffOf(prev as unknown as Record<string, unknown>, { ...prev, ...values } as unknown as Record<string, unknown>) });
      revalidatePath("/", "layout");
      return { ok: true as const, id, firstName: c.firstName, phoneE164: c.phoneE164, marketingConsent: c.marketingConsent };
    }
    const [row] = await db.insert(appointments).values({ ...values, createdBy: u.id }).returning({ id: appointments.id });
    await logActivity(db, u.id, "appointment", row.id, "create", { clientId: d.clientId, quando: [null, d.startsAt] });
    revalidatePath("/", "layout");
    return { ok: true as const, id: row.id, firstName: c.firstName, phoneE164: c.phoneE164, marketingConsent: c.marketingConsent };
  });
}

/** Annullato, non è venuta, o di nuovo prenotato. "Arrivato" si mette registrando la visita. */
export async function setAppointmentStatus(id: string, status: AppointmentStatus): Promise<Result> {
  return guarded(undefined, async (u) => {
    if (!APPOINTMENT_STATUSES.includes(status) || status === "arrivato") return fail("errors.invalid");
    const db = await getDb();
    const [prev] = await db.select().from(appointments).where(eq(appointments.id, id));
    if (!prev) return fail("errors.notFound");
    await db.update(appointments).set({ status, updatedAt: new Date() }).where(eq(appointments.id, id));
    await logActivity(db, u.id, "appointment", id, "update", { clientId: prev.clientId, status: [prev.status, status] });
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

export async function deleteAppointment(id: string): Promise<Result> {
  return guarded(undefined, async (u) => {
    const db = await getDb();
    const [prev] = await db.select().from(appointments).where(eq(appointments.id, id));
    if (!prev) return fail("errors.notFound");
    await db.delete(appointments).where(eq(appointments.id, id));
    await logActivity(db, u.id, "appointment", id, "delete", { clientId: prev.clientId });
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

/** Si chiama quando si apre WhatsApp da una lista: serve a mostrare "già mandato". */
export async function markMessageSent(clientId: string, templateKey: string, ref?: string | null): Promise<Result> {
  return guarded(undefined, async (u) => {
    if (!/^[a-z_]{2,40}$/.test(templateKey)) return fail("errors.invalid");
    const db = await getDb();
    await db.insert(messageLog).values({ clientId, templateKey, ref: ref ? String(ref).slice(0, 80) : null, userId: u.id });
    if (templateKey === "promemoria" && ref && /^[0-9a-f-]{36}$/.test(ref)) {
      await db.update(appointments).set({ reminderSentAt: new Date() }).where(eq(appointments.id, ref));
    }
    revalidatePath("/messaggi");
    revalidatePath("/appuntamenti");
    return { ok: true as const };
  });
}

/** Telefono e consenso di un cliente, per "Scrivi a un cliente". */
export async function clientForMessage(clientId: string): Promise<{ firstName: string; phoneE164: string | null; marketingConsent: boolean } | null> {
  const r = await guarded(undefined, async () => {
    const db = await getDb();
    const [c] = await db.select({ firstName: clients.firstName, phoneE164: clients.phoneE164, marketingConsent: clients.marketingConsent }).from(clients).where(eq(clients.id, clientId));
    return c ?? null;
  });
  return r && "ok" in r ? null : (r as { firstName: string; phoneE164: string | null; marketingConsent: boolean } | null);
}
