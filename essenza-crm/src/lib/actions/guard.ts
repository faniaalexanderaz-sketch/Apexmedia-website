import "server-only";
import type { Role } from "@/lib/enums";
import { Forbidden, requireUser, type SessionUser } from "@/lib/server/session";
import { fail } from "./result";

/** Esegue un'azione solo se l'utente ha il ruolo giusto; trasforma gli errori in chiavi tradotte. */
export async function guarded<T>(roles: Role[] | undefined, fn: (u: SessionUser) => Promise<T>): Promise<T | { ok: false; error: string }> {
  let user: SessionUser;
  try {
    user = await requireUser(roles);
  } catch (e) {
    if (e instanceof Forbidden) return fail("errors.forbidden");
    throw e;
  }
  try {
    return await fn(user);
  } catch (e) {
    console.error("[azione]", e);
    return fail("errors.generic");
  }
}
