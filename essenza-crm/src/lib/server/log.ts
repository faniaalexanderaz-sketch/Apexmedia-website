import "server-only";
import type { Db } from "@/db";
import { activityLog } from "@/db/schema";

type Diff = Record<string, [unknown, unknown]>;

/** Confronta due oggetti e tiene solo i campi cambiati: { campo: [prima, dopo] } */
export function diffOf(before: Record<string, unknown> | null, after: Record<string, unknown> | null, ignore: string[] = ["updatedAt", "searchText"]): Diff {
  const out: Diff = {};
  const keys = new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})]);
  for (const k of keys) {
    if (ignore.includes(k)) continue;
    const a = before?.[k] ?? null;
    const b = after?.[k] ?? null;
    if (JSON.stringify(a) !== JSON.stringify(b)) out[k] = [a, b];
  }
  return out;
}

/** Scrive una riga nel registro attività (chi, cosa, quando, prima e dopo). */
export async function logActivity(
  db: Pick<Db, "insert">,
  userId: string | null,
  entity: string,
  entityId: string | null,
  action: string,
  diff?: Diff | Record<string, unknown> | null,
) {
  await db.insert(activityLog).values({ userId, entity, entityId, action, diff: diff ?? null });
}
