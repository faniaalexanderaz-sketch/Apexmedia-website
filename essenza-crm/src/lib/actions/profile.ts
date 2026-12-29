"use server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { LANG_MODES, type LangMode } from "@/lib/enums";
import { currentUser } from "@/lib/server/session";

export async function saveLangMode(mode: LangMode) {
  if (!LANG_MODES.includes(mode)) return;
  const u = await currentUser();
  if (!u) return;
  const db = await getDb();
  await db.update(users).set({ langMode: mode, updatedAt: new Date() }).where(eq(users.id, u.id));
}

export async function saveTheme(theme: "light" | "dark" | "system") {
  if (!["light", "dark", "system"].includes(theme)) return;
  const u = await currentUser();
  if (!u) return;
  const db = await getDb();
  await db.update(users).set({ theme, updatedAt: new Date() }).where(eq(users.id, u.id));
}
