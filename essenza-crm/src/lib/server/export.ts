import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { getDb } from "@/db";
import { clients, giftVouchers, staff, treatments, visits } from "@/db/schema";
import { tIt, tZh } from "@/lib/i18n";

/* Esportazioni: intestazioni "Italiano · 中文", importi in euro con la virgola. */

export type ExportKind = "clienti" | "visite" | "buoni";
type Sheet = { name: string; headers: string[]; rows: (string | number | null)[][] };

const h = (k: string) => `${tIt(k)} · ${tZh(k)}`;
const euro = (c: number | null) => (c == null ? null : Math.round(c) / 100);
const day = (d: Date | string | null) => (d ? (d instanceof Date ? d.toISOString().slice(0, 10) : d) : null);
const dt = (d: Date | null) => (d ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome", dateStyle: "short", timeStyle: "short" }).format(d) : null);

export async function buildExport(kind: ExportKind): Promise<Sheet> {
  const db = await getDb();
  if (kind === "clienti") {
    const rows = await db.select().from(clients).orderBy(asc(clients.lastName), asc(clients.firstName));
    return {
      name: "Clienti",
      headers: ["fields.firstName", "fields.lastName", "fields.phone", "fields.email", "fields.birthDate", "fields.source", "fields.tags", "fields.preferences", "fields.notes", "fields.privacyConsent", "fields.marketingConsent", "export.createdAt", "export.archived"].map(h),
      rows: rows.map((c) => [c.firstName, c.lastName, c.phoneE164 ?? c.phoneRaw, c.email, c.birthDate, c.source ? tIt(`enum.source.${c.source}`) : null, c.tags.join(", "), c.preferences, c.notes, day(c.privacyConsentAt), c.marketingConsent ? day(c.marketingConsentAt) ?? "sì" : "no", day(c.createdAt), c.archivedAt ? day(c.archivedAt) : null]),
    };
  }
  if (kind === "visite") {
    const rows = await db
      .select({ v: visits, firstName: clients.firstName, lastName: clients.lastName, tr: treatments.nameIt, st: staff.name })
      .from(visits)
      .innerJoin(clients, eq(clients.id, visits.clientId))
      .leftJoin(treatments, eq(treatments.id, visits.treatmentId))
      .leftJoin(staff, eq(staff.id, visits.staffId))
      .orderBy(desc(visits.dateTime));
    return {
      name: "Visite",
      headers: ["fields.dateTime", "fields.firstName", "fields.lastName", "fields.treatment", "fields.staff", "visits.listPrice", "fields.pricePaid", "fields.payment", "fields.status", "fields.notes"].map(h),
      rows: rows.map((r) => [dt(r.v.dateTime), r.firstName, r.lastName, r.tr, r.st, euro(r.v.priceListCents), euro(r.v.pricePaidCents), tIt(`enum.payment.${r.v.paymentMethod}`), tIt(`enum.status.${r.v.status}`), r.v.notes]),
    };
  }
  const buyer = alias(clients, "buyer");
  const rows = await db.select({ g: giftVouchers, bf: buyer.firstName, bl: buyer.lastName }).from(giftVouchers).leftJoin(buyer, eq(buyer.id, giftVouchers.buyerClientId)).orderBy(desc(giftVouchers.issuedAt));
  return {
    name: "Buoni",
    headers: ["vouchers.code", "vouchers.value", "vouchers.description", "vouchers.buyer", "vouchers.beneficiaryName", "vouchers.issuedAt", "vouchers.expiresAt", "export.redeemedAt"].map(h),
    rows: rows.map((r) => [r.g.code, euro(r.g.valueCents), r.g.description, r.bf ? `${r.bf} ${r.bl}`.trim() : null, r.g.beneficiaryName, r.g.issuedAt, r.g.expiresAt, day(r.g.redeemedAt)]),
  };
}

export function toCsv(sheet: Sheet): string {
  const esc = (v: string | number | null) => {
    if (v == null) return "";
    const s = typeof v === "number" ? String(v).replace(".", ",") : v;
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  // separatore ";" e BOM: Excel in italiano apre il file con le colonne giuste e gli accenti
  return "\uFEFF" + [sheet.headers, ...sheet.rows].map((r) => r.map(esc).join(";")).join("\r\n");
}

export async function toXlsx(sheet: Sheet): Promise<ArrayBuffer> {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = "Essenza d'Oriente";
  const ws = wb.addWorksheet(sheet.name, { views: [{ state: "frozen", ySplit: 1 }] });
  ws.addRow(sheet.headers).font = { bold: true };
  for (const r of sheet.rows) ws.addRow(r);
  ws.columns.forEach((c, i) => {
    const max = Math.max(sheet.headers[i].length, ...sheet.rows.slice(0, 300).map((r) => String(r[i] ?? "").length));
    c.width = Math.min(48, Math.max(10, max + 2));
  });
  return (await wb.xlsx.writeBuffer()) as ArrayBuffer;
}
