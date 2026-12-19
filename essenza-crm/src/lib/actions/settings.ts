"use server";
import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { hashPassword } from "better-auth/crypto";
import { getDb } from "@/db";
import { accounts, messageTemplates, sessions, settings, staff, treatments, users } from "@/db/schema";
import { CATEGORIES, ROLES } from "@/lib/enums";
import { diffOf, logActivity } from "@/lib/server/log";
import { guarded } from "./guard";
import { fail, fieldFail, zodFail, type Result } from "./result";

const MANAGE = ["admin", "titolare"] as ("admin" | "titolare")[];

/* ---------- Listino ---------- */

const treatmentSchema = z.object({
  nameZh: z.string().trim().min(1, "errors.required").max(80, "errors.tooLong"),
  nameIt: z.string().trim().min(1, "errors.required").max(80, "errors.tooLong"),
  category: z.enum(CATEGORIES),
  durationMin: z.number().int().min(5, "errors.invalid").max(480, "errors.invalid"),
  priceCents: z.number().int().min(0, "errors.amount").max(10_000_00, "errors.amount"),
  active: z.boolean(),
  sortOrder: z.number().int().optional(),
});

export async function saveTreatment(id: string | null, input: z.input<typeof treatmentSchema>): Promise<Result<{ id: string }>> {
  return guarded(MANAGE, async (u) => {
    const p = treatmentSchema.safeParse(input);
    if (!p.success) return zodFail(p.error);
    const db = await getDb();
    if (id) {
      const [prev] = await db.select().from(treatments).where(eq(treatments.id, id));
      if (!prev) return fail("errors.notFound");
      await db.update(treatments).set(p.data).where(eq(treatments.id, id));
      await logActivity(db, u.id, "treatment", id, "update", diffOf(prev as unknown as Record<string, unknown>, { ...prev, ...p.data } as unknown as Record<string, unknown>));
      revalidatePath("/", "layout");
      return { ok: true as const, id };
    }
    const [t] = await db.insert(treatments).values({ ...p.data, sortOrder: p.data.sortOrder ?? 999 }).returning({ id: treatments.id });
    await logActivity(db, u.id, "treatment", t.id, "create", diffOf(null, p.data));
    revalidatePath("/", "layout");
    return { ok: true as const, id: t.id };
  });
}

export async function moveTreatment(id: string, dir: -1 | 1): Promise<Result> {
  return guarded(MANAGE, async () => {
    const db = await getDb();
    const all = await db.select({ id: treatments.id }).from(treatments).orderBy(treatments.sortOrder, treatments.nameIt);
    const i = all.findIndex((t) => t.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= all.length) return { ok: true as const };
    [all[i], all[j]] = [all[j], all[i]];
    for (let k = 0; k < all.length; k++) await db.update(treatments).set({ sortOrder: k * 10 }).where(eq(treatments.id, all[k].id));
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

/* ---------- Operatrici ---------- */

const staffSchema = z.object({
  name: z.string().trim().min(1, "errors.required").max(60, "errors.tooLong"),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "errors.invalid"),
  active: z.boolean(),
});

export async function saveStaff(id: string | null, input: z.input<typeof staffSchema>): Promise<Result<{ id: string }>> {
  return guarded(MANAGE, async (u) => {
    const p = staffSchema.safeParse(input);
    if (!p.success) return zodFail(p.error);
    const db = await getDb();
    if (id) {
      const [prev] = await db.select().from(staff).where(eq(staff.id, id));
      if (!prev) return fail("errors.notFound");
      await db.update(staff).set(p.data).where(eq(staff.id, id));
      await logActivity(db, u.id, "staff", id, "update", diffOf(prev as unknown as Record<string, unknown>, { ...prev, ...p.data } as unknown as Record<string, unknown>));
      revalidatePath("/", "layout");
      return { ok: true as const, id };
    }
    const [s] = await db.insert(staff).values({ ...p.data, sortOrder: 999 }).returning({ id: staff.id });
    await logActivity(db, u.id, "staff", s.id, "create", diffOf(null, p.data));
    revalidatePath("/", "layout");
    return { ok: true as const, id: s.id };
  });
}

/* ---------- Modelli WhatsApp ---------- */

const templateSchema = z.object({
  bodyIt: z
    .string()
    .trim()
    .min(10, "errors.tooShort")
    .max(1000, "errors.tooLong")
    .refine((s) => !/\{(?!nome\}|trattamento\}|data\}|ora\}|centro\}|codice\}|pacchetto\}|sedute\})[^}]*\}/.test(s), "templates.unknownVariable"),
  bodyZh: z.string().trim().max(1000, "errors.tooLong"),
  isPromo: z.boolean(),
});

export async function saveTemplate(id: string, input: z.input<typeof templateSchema>): Promise<Result> {
  return guarded(MANAGE, async (u) => {
    const p = templateSchema.safeParse(input);
    if (!p.success) return zodFail(p.error);
    const db = await getDb();
    const [prev] = await db.select().from(messageTemplates).where(eq(messageTemplates.id, id));
    if (!prev) return fail("errors.notFound");
    await db.update(messageTemplates).set({ ...p.data, updatedAt: new Date() }).where(eq(messageTemplates.id, id));
    await logActivity(db, u.id, "template", id, "update", diffOf(prev as unknown as Record<string, unknown>, { ...prev, ...p.data } as unknown as Record<string, unknown>));
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

/* ---------- Soglia "da ricontattare" ---------- */

export async function saveRecontactDays(days: number): Promise<Result> {
  return guarded(MANAGE, async (u) => {
    const n = Math.round(days);
    if (!Number.isFinite(n) || n < 7 || n > 365) return fieldFail("days", "settings.recontactRange");
    const db = await getDb();
    await db.insert(settings).values({ key: "recontact_days", value: n }).onConflictDoUpdate({ target: settings.key, set: { value: n, updatedAt: new Date() } });
    await logActivity(db, u.id, "settings", "recontact_days", "update", { value: n });
    revalidatePath("/", "layout");
    return { ok: true as const };
  });
}

/* ---------- Utenti (solo admin) ---------- */

const userSchema = z.object({
  name: z.string().trim().min(1, "errors.required").max(80, "errors.tooLong"),
  email: z.string().trim().toLowerCase().email("errors.email"),
  role: z.enum(ROLES),
  password: z.string().min(10, "errors.passwordShort").max(128).optional().or(z.literal("")),
});

export async function createUser(input: z.input<typeof userSchema>): Promise<Result<{ id: string }>> {
  return guarded(["admin"], async (u) => {
    const p = userSchema.safeParse(input);
    if (!p.success) return zodFail(p.error);
    if (!p.data.password) return fieldFail("password", "errors.passwordShort");
    const db = await getDb();
    const [dup] = await db.select({ id: users.id }).from(users).where(eq(users.email, p.data.email));
    if (dup) return fieldFail("email", "users.emailTaken");
    const id = crypto.randomUUID();
    await db.insert(users).values({ id, name: p.data.name, email: p.data.email, role: p.data.role, emailVerified: true, langMode: p.data.role === "admin" ? "it" : "dual" });
    await db.insert(accounts).values({ id: crypto.randomUUID(), accountId: id, providerId: "credential", userId: id, password: await hashPassword(p.data.password) });
    await logActivity(db, u.id, "user", id, "create", { name: p.data.name, email: p.data.email, role: p.data.role });
    revalidatePath("/impostazioni");
    return { ok: true as const, id };
  });
}

export async function updateUser(id: string, input: { role?: (typeof ROLES)[number]; active?: boolean; password?: string; name?: string }): Promise<Result> {
  return guarded(["admin"], async (u) => {
    const db = await getDb();
    const [prev] = await db.select().from(users).where(eq(users.id, id));
    if (!prev) return fail("errors.notFound");
    if (id === u.id && (input.active === false || (input.role && input.role !== "admin"))) return fail("users.cannotDemoteSelf");
    const set: Partial<typeof users.$inferInsert> = { updatedAt: new Date() };
    if (input.role && ROLES.includes(input.role)) set.role = input.role;
    if (typeof input.active === "boolean") set.active = input.active;
    if (input.name?.trim()) set.name = input.name.trim().slice(0, 80);
    await db.update(users).set(set).where(eq(users.id, id));
    if (input.password) {
      if (input.password.length < 10) return fieldFail("password", "errors.passwordShort");
      const hash = await hashPassword(input.password);
      const [acc] = await db.select().from(accounts).where(and(eq(accounts.userId, id), eq(accounts.providerId, "credential")));
      if (acc) await db.update(accounts).set({ password: hash, updatedAt: new Date() }).where(eq(accounts.id, acc.id));
      else await db.insert(accounts).values({ id: crypto.randomUUID(), accountId: id, providerId: "credential", userId: id, password: hash });
    }
    // utente disattivato: chiude subito le sessioni aperte
    if (input.active === false) await db.delete(sessions).where(eq(sessions.userId, id));
    await logActivity(db, u.id, "user", id, "update", { ...diffOf({ role: prev.role, active: prev.active, name: prev.name }, { role: set.role ?? prev.role, active: set.active ?? prev.active, name: set.name ?? prev.name }), ...(input.password ? { password: ["•••", "•••"] } : {}) });
    revalidatePath("/impostazioni");
    return { ok: true as const };
  });
}

/** Cambio della propria password. */
export async function changeOwnPassword(current: string, next: string): Promise<Result> {
  return guarded(undefined, async (u) => {
    if (next.length < 10) return fieldFail("next", "errors.passwordShort");
    const { getAuth } = await import("@/lib/server/auth");
    const { headers } = await import("next/headers");
    const auth = await getAuth();
    try {
      await auth.api.changePassword({ body: { currentPassword: current, newPassword: next, revokeOtherSessions: false }, headers: await headers() });
    } catch {
      return fieldFail("current", "auth.wrongPassword");
    }
    const db = await getDb();
    await logActivity(db, u.id, "user", u.id, "password");
    return { ok: true as const };
  });
}

/** Esce da tutti gli altri dispositivi. */
export async function signOutOthers(): Promise<Result> {
  return guarded(undefined, async (u) => {
    const { getAuth } = await import("@/lib/server/auth");
    const { headers } = await import("next/headers");
    const auth = await getAuth();
    const s = await auth.api.getSession({ headers: await headers() });
    const db = await getDb();
    if (s?.session) await db.delete(sessions).where(and(eq(sessions.userId, u.id), ne(sessions.id, s.session.id)));
    return { ok: true as const };
  });
}
