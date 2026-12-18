"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { giftVouchers, packages } from "@/db/schema";
import { diffOf, logActivity } from "@/lib/server/log";
import { requireUser } from "@/lib/server/session";
import { cleanVoucherCode, generateVoucherCode } from "@/lib/voucher-code";
import { isoDay } from "@/lib/server/dates";
import { guarded } from "./guard";
import { fail, zodFail, type Result } from "./result";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "errors.date");

const voucherSchema = z
  .object({
    valueCents: z.number().int().min(0).max(10_000_00, "errors.amount").nullable().optional(),
    description: z.string().trim().max(200, "errors.tooLong").optional(),
    buyerClientId: z.string().uuid().optional().or(z.literal("")),
    beneficiaryName: z.string().trim().max(120, "errors.tooLong").optional(),
    beneficiaryClientId: z.string().uuid().optional().or(z.literal("")),
    issuedAt: isoDate,
    expiresAt: isoDate.optional().or(z.literal("")),
    notes: z.string().trim().max(1000, "errors.tooLong").optional(),
  })
  .refine((v) => (v.valueCents ?? 0) > 0 || !!v.description, { message: "vouchers.valueOrDescription", path: ["valueCents"] })
  .refine((v) => !v.expiresAt || v.expiresAt >= v.issuedAt, { message: "vouchers.expiryBeforeIssue", path: ["expiresAt"] });

export async function createVoucher(input: z.input<typeof voucherSchema>): Promise<Result<{ id: string; code: string }>> {
  return guarded(undefined, async (u) => {
    const p = voucherSchema.safeParse(input);
    if (!p.success) return zodFail(p.error);
    const d = p.data;
    const db = await getDb();
    for (let i = 0; i < 6; i++) {
      const code = generateVoucherCode();
      const [exists] = await db.select({ id: giftVouchers.id }).from(giftVouchers).where(eq(giftVouchers.code, code));
      if (exists) continue;
      const row = {
        code,
        valueCents: d.valueCents && d.valueCents > 0 ? d.valueCents : null,
        description: d.description || null,
        buyerClientId: d.buyerClientId || null,
        beneficiaryName: d.beneficiaryName || null,
        beneficiaryClientId: d.beneficiaryClientId || null,
        issuedAt: d.issuedAt,
        expiresAt: d.expiresAt || null,
        notes: d.notes || null,
      };
      const [v] = await db.insert(giftVouchers).values(row).returning({ id: giftVouchers.id });
      await logActivity(db, u.id, "voucher", v.id, "create", { ...diffOf(null, row), clientId: row.buyerClientId });
      revalidatePath("/", "layout");
      return { ok: true as const, id: v.id, code };
    }
    return fail("errors.generic");
  });
}

/** Segna un buono come usato senza registrare una visita (es. venduto come prodotto). */
export async function setVoucherRedeemed(id: string, redeemed: boolean): Promise<Result> {
  return guarded(undefined, async (u) => {
    const db = await getDb();
    const [prev] = await db.select().from(giftVouchers).where(eq(giftVouchers.id, id));
    if (!prev) return fail("errors.notFound");
    if (!redeemed && prev.redeemedVisitId) return fail("vouchers.linkedToVisit");
    await db.update(giftVouchers).set({ redeemedAt: redeemed ? new Date() : null }).where(eq(giftVouchers.id, id));
    await logActivity(db, u.id, "voucher", id, redeemed ? "redeem" : "unredeem", { clientId: prev.beneficiaryClientId ?? prev.buyerClientId });
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

export async function deleteVoucher(id: string): Promise<Result> {
  return guarded(["admin", "titolare"], async (u) => {
    const db = await getDb();
    const [prev] = await db.select().from(giftVouchers).where(eq(giftVouchers.id, id));
    if (!prev) return fail("errors.notFound");
    if (prev.redeemedAt) return fail("vouchers.cannotDeleteUsed");
    await db.delete(giftVouchers).where(eq(giftVouchers.id, id));
    await logActivity(db, u.id, "voucher", id, "delete", diffOf(prev as unknown as Record<string, unknown>, null));
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

/** Verifica un codice mentre lo si scrive nel modulo visita. */
export async function checkVoucher(codeRaw: string) {
  await requireUser();
  const code = cleanVoucherCode(codeRaw);
  if (code.length !== 8) return null;
  const db = await getDb();
  const [v] = await db.select().from(giftVouchers).where(eq(giftVouchers.code, code));
  if (!v) return { status: "notFound" as const };
  if (v.redeemedAt) return { status: "used" as const };
  if (v.expiresAt && v.expiresAt < isoDay(new Date())) return { status: "expired" as const, expiresAt: v.expiresAt };
  return { status: "ok" as const, valueCents: v.valueCents, description: v.description, beneficiaryName: v.beneficiaryName, expiresAt: v.expiresAt };
}

/* ---------- Pacchetti prepagati ---------- */

const packageSchema = z.object({
  clientId: z.string().uuid(),
  name: z.string().trim().min(1, "errors.required").max(120, "errors.tooLong"),
  treatmentId: z.string().uuid().optional().or(z.literal("")),
  sessionsTotal: z.number().int().min(1, "errors.invalid").max(100, "errors.invalid"),
  pricePaidCents: z.number().int().min(0).max(100_000_00, "errors.amount"),
  purchasedAt: isoDate,
  expiresAt: isoDate.optional().or(z.literal("")),
});

export async function createPackage(input: z.input<typeof packageSchema>): Promise<Result<{ id: string }>> {
  return guarded(undefined, async (u) => {
    const p = packageSchema.safeParse(input);
    if (!p.success) return zodFail(p.error);
    const db = await getDb();
    const row = { ...p.data, treatmentId: p.data.treatmentId || null, expiresAt: p.data.expiresAt || null };
    const [pk] = await db.insert(packages).values(row).returning({ id: packages.id });
    await logActivity(db, u.id, "package", pk.id, "create", { ...diffOf(null, row), clientId: row.clientId });
    revalidatePath("/", "layout");
    return { ok: true as const, id: pk.id };
  });
}

export async function adjustPackage(id: string, delta: 1 | -1): Promise<Result> {
  return guarded(undefined, async (u) => {
    const db = await getDb();
    const [pk] = await db.select().from(packages).where(eq(packages.id, id));
    if (!pk) return fail("errors.notFound");
    const used = Math.min(pk.sessionsTotal, Math.max(0, pk.sessionsUsed + delta));
    await db.update(packages).set({ sessionsUsed: used }).where(eq(packages.id, id));
    await logActivity(db, u.id, "package", id, "update", { clientId: pk.clientId, sessionsUsed: [pk.sessionsUsed, used] });
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

export async function deletePackage(id: string): Promise<Result> {
  return guarded(["admin", "titolare"], async (u) => {
    const db = await getDb();
    const [pk] = await db.select().from(packages).where(eq(packages.id, id));
    if (!pk) return fail("errors.notFound");
    await db.delete(packages).where(eq(packages.id, id));
    await logActivity(db, u.id, "package", id, "delete", { clientId: pk.clientId, ...diffOf(pk as unknown as Record<string, unknown>, null) });
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}
