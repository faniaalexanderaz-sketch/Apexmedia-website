import "server-only";
import { getDb } from "@/db";
import * as s from "@/db/schema";
import { blobEnabled } from "./blob";

/* Backup completo del database in un file JSON.
   - ogni notte il cron di Vercel chiama /api/backup e il file va su Vercel Blob (privato)
   - si tengono gli ultimi 30 giorni, i più vecchi si cancellano da soli
   - l'admin può crearne uno a mano o scaricarlo dalle Impostazioni */

const KEEP_DAYS = 30;
const PREFIX = "backup/";

export async function buildBackup() {
  const db = await getDb();
  const [users, accounts, passkeys, staff, treatments, clients, visits, packages, giftVouchers, loyaltyCards, messageTemplates, settings, attachments, activityLog, birthdayGifts, appointments, messageLog] = await Promise.all([
    db.select().from(s.users),
    db.select().from(s.accounts),
    db.select().from(s.passkeys),
    db.select().from(s.staff),
    db.select().from(s.treatments),
    db.select().from(s.clients),
    db.select().from(s.visits),
    db.select().from(s.packages),
    db.select().from(s.giftVouchers),
    db.select().from(s.loyaltyCards),
    db.select().from(s.messageTemplates),
    db.select().from(s.settings),
    db.select().from(s.attachments),
    db.select().from(s.activityLog),
    db.select().from(s.birthdayGifts),
    db.select().from(s.appointments),
    db.select().from(s.messageLog),
  ]);
  return {
    format: "essenza-crm-backup",
    version: 1,
    createdAt: new Date().toISOString(),
    tables: { users, accounts, passkeys, staff, treatments, clients, visits, packages, giftVouchers, loyaltyCards, messageTemplates, settings, attachments, activityLog, birthdayGifts, appointments, messageLog },
  };
}

export type BackupInfo = { pathname: string; size: number; uploadedAt: string };

export async function saveBackupToBlob(): Promise<BackupInfo> {
  if (!blobEnabled()) throw new Error("BLOB_READ_WRITE_TOKEN mancante");
  const { put } = await import("@vercel/blob");
  const data = JSON.stringify(await buildBackup());
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const res = await put(`${PREFIX}essenza-${stamp}.json`, data, { access: "private", contentType: "application/json", addRandomSuffix: false });
  await pruneBackups();
  return { pathname: res.pathname, size: data.length, uploadedAt: new Date().toISOString() };
}

export async function listBackups(): Promise<BackupInfo[]> {
  if (!blobEnabled()) return [];
  const { list } = await import("@vercel/blob");
  const out: BackupInfo[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
    out.push(...page.blobs.map((b) => ({ pathname: b.pathname, size: b.size, uploadedAt: new Date(b.uploadedAt).toISOString() })));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
}

async function pruneBackups() {
  const all = await listBackups();
  const limit = Date.now() - KEEP_DAYS * 86_400_000;
  const old = all.filter((b) => new Date(b.uploadedAt).getTime() < limit).map((b) => b.pathname);
  if (old.length) {
    const { del } = await import("@vercel/blob");
    await del(old);
  }
}
