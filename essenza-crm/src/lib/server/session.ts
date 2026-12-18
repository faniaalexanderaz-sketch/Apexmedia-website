import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { getDb, isDemo, schema } from "@/db";
import type { LangMode, Role } from "@/lib/enums";
import { getAuth } from "./auth";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  langMode: LangMode;
  theme: "light" | "dark" | "system";
};

export class Forbidden extends Error {
  constructor() {
    super("forbidden");
  }
}

/** Utente della richiesta, o null. Una sola lettura per richiesta. */
export const currentUser = cache(async (): Promise<SessionUser | null> => {
  const auth = await getAuth();
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s?.user) return null;
  let u = s.user as typeof s.user & { role?: string; langMode?: string; theme?: string; active?: boolean };
  if (isDemo()) {
    // la sessione arriva dal cookie: lingua, tema e ruolo aggiornati si leggono dal database locale
    const db = await getDb();
    const [fresh] = await db.select().from(schema.users).where(eq(schema.users.id, u.id));
    if (fresh) u = { ...u, ...fresh };
  }
  if (u.active === false) return null;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: (u.role as Role) ?? "operatrice",
    langMode: (u.langMode as LangMode) ?? "dual",
    theme: (u.theme as SessionUser["theme"]) ?? "light",
  };
});

/** Per le pagine: se non c'è sessione si va al login. */
export async function requirePageUser(roles?: Role[]): Promise<SessionUser> {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (roles && !roles.includes(u.role)) redirect("/");
  return u;
}

/** Per azioni e API: errore se manca la sessione o il ruolo. */
export async function requireUser(roles?: Role[]): Promise<SessionUser> {
  const u = await currentUser();
  if (!u) throw new Forbidden();
  if (roles && !roles.includes(u.role)) throw new Forbidden();
  return u;
}

/** Chi vede incassi, statistiche ed esportazioni. */
export const MANAGERS: Role[] = ["admin", "titolare"];
export const canSeeMoney = (u: SessionUser) => u.role !== "operatrice";
