import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { SettingsView, type SettingsTab } from "@/components/settings/SettingsView";
import { getDb } from "@/db";
import { passkeys } from "@/db/schema";
import { listBackups } from "@/lib/server/backup";
import { blobEnabled } from "@/lib/server/blob";
import { getTemplates, listUsers } from "@/lib/server/queries";
import { requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "设置 · Impostazioni" };

const TABS: SettingsTab[] = ["profilo", "listino", "operatrici", "messaggi", "utenti", "dati"];

export default async function SettingsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePageUser();
  const sp = await searchParams;
  const manager = user.role !== "operatrice";
  const allowed = TABS.filter((t) => (t === "utenti" ? user.role === "admin" : t === "profilo" ? true : manager));
  const tab = allowed.includes(sp.sez as SettingsTab) ? (sp.sez as SettingsTab) : "profilo";
  const db = await getDb();
  const [myPasskeys, templates, users, backups] = await Promise.all([
    db.select({ id: passkeys.id, name: passkeys.name, createdAt: passkeys.createdAt, deviceType: passkeys.deviceType }).from(passkeys).where(eq(passkeys.userId, user.id)),
    tab === "messaggi" ? getTemplates() : Promise.resolve([]),
    tab === "utenti" ? listUsers() : Promise.resolve([]),
    tab === "dati" && user.role === "admin" ? listBackups() : Promise.resolve([]),
  ]);
  return (
    <SettingsView
      tab={tab}
      tabs={allowed}
      passkeys={myPasskeys.map((p) => ({ ...p, createdAt: p.createdAt ? p.createdAt.toISOString() : null }))}
      templates={templates.map((t) => ({ ...t, updatedAt: t.updatedAt.toISOString() }))}
      users={users.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() }))}
      backups={backups}
      blob={blobEnabled()}
    />
  );
}
