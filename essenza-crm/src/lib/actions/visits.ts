"use server";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { appointments, clients, giftVouchers, loyaltyCards, packages, visits } from "@/db/schema";
import { PAYMENT_METHODS, VISIT_STATUSES } from "@/lib/enums";
import { fromLocalInput } from "@/lib/format";
import { isoDay } from "@/lib/server/dates";
import { diffOf, logActivity } from "@/lib/server/log";
import { activePackagesForClient } from "@/lib/server/queries";
import { requireUser } from "@/lib/server/session";
import { cleanVoucherCode } from "@/lib/voucher-code";
import { guarded } from "./guard";
import { fail, fieldFail, zodFail, type Result } from "./result";

const visitSchema = z.object({
  clientId: z.string().uuid("errors.required"),
  treatmentId: z.string().uuid("errors.required"),
  staffId: z.string().uuid().optional().or(z.literal("")),
  dateTime: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "errors.date"),
  priceListCents: z.number().int().min(0).max(10_000_00),
  pricePaidCents: z.number().int("errors.amount").min(0, "errors.amount").max(10_000_00, "errors.amount"),
  paymentMethod: z.enum(PAYMENT_METHODS),
  status: z.enum(VISIT_STATUSES),
  notes: z.string().trim().max(2000, "errors.tooLong").optional(),
  voucherCode: z.string().optional(),
  packageId: z.string().uuid().optional().or(z.literal("")),
  /** appuntamento da cui arriva la cliente: diventa "arrivato" (o "non_venuto") */
  appointmentId: z.string().uuid().optional().or(z.literal("")),
});
export type VisitInput = z.input<typeof visitSchema>;

export async function registerVisit(input: VisitInput): Promise<Result<{ id: string; stamps: number | null; canStamp: boolean }>> {
  return guarded(undefined, async (u) => {
    const p = visitSchema.safeParse(input);
    if (!p.success) return zodFail(p.error);
    const d = p.data;
    const when = fromLocalInput(d.dateTime);
    if (when.getTime() > Date.now() + 24 * 3600_000) return fieldFail("dateTime", "visits.futureDate");
    const db = await getDb();
    const done = d.status === "completata";

    const out: { id?: string; error?: string } = await db.transaction(async (tx): Promise<{ id?: string; error?: string }> => {
      let voucherId: string | null = null;
      let packageId: string | null = null;
      if (done && d.paymentMethod === "buono") {
        const code = cleanVoucherCode(d.voucherCode ?? "");
        if (code.length !== 8) return { error: "vouchers.codeRequired" } as const;
        const [v] = await tx.select().from(giftVouchers).where(eq(giftVouchers.code, code));
        if (!v) return { error: "vouchers.notFound" } as const;
        if (v.redeemedAt) return { error: "vouchers.alreadyUsed" } as const;
        if (v.expiresAt && v.expiresAt < isoDay(new Date())) return { error: "vouchers.expired" } as const;
        voucherId = v.id;
      }
      if (done && d.paymentMethod === "pacchetto") {
        if (!d.packageId) return { error: "packages.choose" } as const;
        const [pk] = await tx.select().from(packages).where(and(eq(packages.id, d.packageId), eq(packages.clientId, d.clientId)));
        if (!pk) return { error: "errors.notFound" } as const;
        if (pk.sessionsUsed >= pk.sessionsTotal) return { error: "packages.empty" } as const;
        packageId = pk.id;
      }
      const [row] = await tx
        .insert(visits)
        .values({
          clientId: d.clientId,
          dateTime: when,
          treatmentId: d.treatmentId,
          staffId: d.staffId || null,
          priceListCents: d.priceListCents,
          pricePaidCents: done ? d.pricePaidCents : 0,
          paymentMethod: d.paymentMethod,
          status: d.status,
          notes: d.notes || null,
          voucherId,
          packageId,
          createdBy: u.id,
        })
        .returning({ id: visits.id });
      if (d.appointmentId) {
        await tx
          .update(appointments)
          .set({ status: d.status === "no_show" ? "non_venuto" : d.status === "annullata" ? "annullato" : "arrivato", visitId: row.id, updatedAt: new Date() })
          .where(and(eq(appointments.id, d.appointmentId), eq(appointments.clientId, d.clientId)));
      }
      if (voucherId) {
        await tx.update(giftVouchers).set({ redeemedAt: new Date(), redeemedVisitId: row.id }).where(eq(giftVouchers.id, voucherId));
        await logActivity(tx, u.id, "voucher", voucherId, "redeem", { clientId: d.clientId, visitId: row.id });
      }
      if (packageId) {
        await tx.update(packages).set({ sessionsUsed: sql`${packages.sessionsUsed} + 1` }).where(eq(packages.id, packageId));
        await logActivity(tx, u.id, "package", packageId, "use", { clientId: d.clientId, visitId: row.id });
      }
      await logActivity(tx, u.id, "visit", row.id, "create", { clientId: d.clientId, ...diffOf(null, { ...d, voucherCode: undefined }) });
      return { id: row.id, error: undefined };
    });
    if ("error" in out && out.error) return fieldFail(out.error.startsWith("packages") ? "packageId" : "voucherCode", out.error);

    const [card] = await db.select().from(loyaltyCards).where(and(eq(loyaltyCards.clientId, d.clientId), isNull(loyaltyCards.completedAt))).orderBy(desc(loyaltyCards.startedAt)).limit(1);
    revalidatePath("/", "layout");
    return { ok: true as const, id: out.id!, stamps: card?.stamps ?? 0, canStamp: done };
  });
}

const editSchema = z.object({
  status: z.enum(VISIT_STATUSES),
  pricePaidCents: z.number().int().min(0).max(10_000_00, "errors.amount"),
  paymentMethod: z.enum(PAYMENT_METHODS),
  staffId: z.string().uuid().optional().or(z.literal("")),
  treatmentId: z.string().uuid(),
  dateTime: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "errors.date"),
  notes: z.string().trim().max(2000).optional(),
});

export async function updateVisit(id: string, input: z.input<typeof editSchema>): Promise<Result> {
  return guarded(undefined, async (u) => {
    const p = editSchema.safeParse(input);
    if (!p.success) return zodFail(p.error);
    const db = await getDb();
    const [prev] = await db.select().from(visits).where(eq(visits.id, id));
    if (!prev) return fail("errors.notFound");
    const next = {
      status: p.data.status,
      pricePaidCents: p.data.status === "completata" ? p.data.pricePaidCents : 0,
      paymentMethod: p.data.paymentMethod,
      staffId: p.data.staffId || null,
      treatmentId: p.data.treatmentId,
      dateTime: fromLocalInput(p.data.dateTime),
      notes: p.data.notes || null,
      updatedAt: new Date(),
    };
    await db.update(visits).set(next).where(eq(visits.id, id));
    await logActivity(db, u.id, "visit", id, "update", { clientId: prev.clientId, ...diffOf(prev as unknown as Record<string, unknown>, { ...prev, ...next } as unknown as Record<string, unknown>) });
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

/** Elimina una visita registrata per errore: restituisce il buono e la seduta del pacchetto. */
export async function deleteVisit(id: string): Promise<Result> {
  return guarded(["admin", "titolare"], async (u) => {
    const db = await getDb();
    const [prev] = await db.select().from(visits).where(eq(visits.id, id));
    if (!prev) return fail("errors.notFound");
    await db.transaction(async (tx) => {
      if (prev.voucherId) await tx.update(giftVouchers).set({ redeemedAt: null, redeemedVisitId: null }).where(eq(giftVouchers.id, prev.voucherId));
      if (prev.packageId) await tx.update(packages).set({ sessionsUsed: sql`GREATEST(${packages.sessionsUsed} - 1, 0)` }).where(eq(packages.id, prev.packageId));
      await tx.delete(visits).where(eq(visits.id, id));
      await logActivity(tx, u.id, "visit", id, "delete", { clientId: prev.clientId, ...diffOf(prev as unknown as Record<string, unknown>, null) });
    });
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

/** Pacchetti attivi del cliente, per il modulo visita. */
export async function clientPackagesAction(clientId: string) {
  await requireUser();
  const list = await activePackagesForClient(clientId);
  return list.map((p) => ({ id: p.id, name: p.name, left: p.sessionsTotal - p.sessionsUsed, treatmentId: p.treatmentId }));
}

/** Dati minimi di un cliente per precompilare il modulo visita. */
export async function clientBrief(clientId: string) {
  await requireUser();
  const db = await getDb();
  const [c] = await db.select({ id: clients.id, firstName: clients.firstName, lastName: clients.lastName, phoneE164: clients.phoneE164, preferredStaffId: clients.preferredStaffId }).from(clients).where(eq(clients.id, clientId));
  if (!c) return null;
  const [last] = await db.select({ treatmentId: visits.treatmentId }).from(visits).where(and(eq(visits.clientId, clientId), eq(visits.status, "completata"))).orderBy(desc(visits.dateTime)).limit(1);
  return { ...c, lastTreatmentId: last?.treatmentId ?? null };
}

