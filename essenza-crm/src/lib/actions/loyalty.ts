"use server";
import { and, desc, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { loyaltyCards } from "@/db/schema";
import { LOYALTY_SIZE } from "@/lib/enums";
import { logActivity } from "@/lib/server/log";
import { guarded } from "./guard";
import { fail, type Result } from "./result";

/* Carta fedeltà: 12 caselle, premio al 7° e al 12° timbro.
   La carta piena resta aperta finché non si consegna il premio del 12°;
   un nuovo timbro su una carta piena la chiude e ne apre una nuova. */

type Card = typeof loyaltyCards.$inferSelect;
type CardResult = Result<{ card: Card }>;

export async function addStamp(clientId: string): Promise<CardResult> {
  return guarded(undefined, async (u) => {
    const db = await getDb();
    const card = await db.transaction(async (tx) => {
      const [cur] = await tx.select().from(loyaltyCards).where(and(eq(loyaltyCards.clientId, clientId), isNull(loyaltyCards.completedAt))).orderBy(desc(loyaltyCards.startedAt)).limit(1);
      if (!cur) {
        const [c] = await tx.insert(loyaltyCards).values({ clientId, stamps: 1 }).returning();
        return c;
      }
      if (cur.stamps >= LOYALTY_SIZE) {
        await tx.update(loyaltyCards).set({ completedAt: new Date() }).where(eq(loyaltyCards.id, cur.id));
        const [c] = await tx.insert(loyaltyCards).values({ clientId, stamps: 1 }).returning();
        return c;
      }
      const [c] = await tx.update(loyaltyCards).set({ stamps: cur.stamps + 1 }).where(eq(loyaltyCards.id, cur.id)).returning();
      return c;
    });
    await logActivity(db, u.id, "loyalty", card.id, "stamp", { clientId, stamps: [card.stamps - 1, card.stamps] });
    revalidatePath("/", "layout");
    return { ok: true as const, card };
  });
}

export async function removeStamp(clientId: string): Promise<CardResult> {
  return guarded(undefined, async (u) => {
    const db = await getDb();
    const [cur] = await db.select().from(loyaltyCards).where(and(eq(loyaltyCards.clientId, clientId), isNull(loyaltyCards.completedAt))).orderBy(desc(loyaltyCards.startedAt)).limit(1);
    if (!cur || cur.stamps === 0) return fail("loyalty.nothingToRemove");
    const [card] = await db.update(loyaltyCards).set({ stamps: cur.stamps - 1 }).where(eq(loyaltyCards.id, cur.id)).returning();
    await logActivity(db, u.id, "loyalty", card.id, "unstamp", { clientId, stamps: [cur.stamps, card.stamps] });
    revalidatePath("/", "layout");
    return { ok: true as const, card };
  });
}

/** Consegna del premio (7° o 12° timbro). Il premio del 12° chiude la carta e ne apre una nuova. */
export async function redeemReward(cardId: string, at: 7 | 12): Promise<CardResult> {
  return guarded(undefined, async (u) => {
    const db = await getDb();
    const [cur] = await db.select().from(loyaltyCards).where(eq(loyaltyCards.id, cardId));
    if (!cur) return fail("errors.notFound");
    if (cur.stamps < at) return fail("loyalty.notYet");
    const now = new Date();
    let card: Card;
    if (at === 7) {
      [card] = await db.update(loyaltyCards).set({ reward7RedeemedAt: now }).where(eq(loyaltyCards.id, cardId)).returning();
    } else {
      await db.update(loyaltyCards).set({ reward12RedeemedAt: now, reward7RedeemedAt: cur.reward7RedeemedAt ?? now, completedAt: now }).where(eq(loyaltyCards.id, cardId));
      [card] = await db.insert(loyaltyCards).values({ clientId: cur.clientId, stamps: 0 }).returning();
    }
    await logActivity(db, u.id, "loyalty", cardId, "reward", { clientId: cur.clientId, reward: at });
    revalidatePath("/", "layout");
    return { ok: true as const, card };
  });
}
