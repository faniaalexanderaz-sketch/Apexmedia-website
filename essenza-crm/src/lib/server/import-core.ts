import { eq } from "drizzle-orm";
import type { getDb } from "@/db";
import { clients } from "@/db/schema";
import { SOURCES } from "@/lib/enums";
import type { ImportField, Mapping } from "@/lib/import-fields";
import { normalizePhone } from "@/lib/phone";
import { buildSearchText, normalizeText } from "@/lib/search";

/* Cuore dell'import clienti, usato dal file Excel/CSV e dalla foto del quaderno.
   Riceve righe di testo e a quale colonna corrisponde ogni campo:
   crea i clienti, salta i doppioni (stesso telefono), aggiunge il compleanno a chi non l'aveva. */

type Field = ImportField;
type Db = Awaited<ReturnType<typeof getDb>>;
export type Skipped = { row: number; name: string; reason: string };
export type ImportSummary = { created: number; updated: number; duplicates: Skipped[]; errors: Skipped[] };

export const YES = new Set(["si", "sì", "yes", "y", "1", "x", "true", "vero", "是", "ok"]);

/** Data in formato ISO, gg/mm/aaaa o numero di serie di Excel. */
export function parseBirth(s: string): string | null {
  const t = s.trim();
  if (!t) return null;
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return valid(+m[1], +m[2], +m[3]);
  // numero di serie di Excel (es. 45231)
  if (/^\d{5}$/.test(t)) {
    const d = new Date(Date.UTC(1899, 11, 30) + Number(t) * 86_400_000);
    return valid(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
  }
  m = t.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})$/);
  if (m) {
    const y = m[3].length === 2 ? (Number(m[3]) > 30 ? 1900 : 2000) + Number(m[3]) : Number(m[3]);
    return valid(y, +m[2], +m[1]);
  }
  return null;
}
function valid(y: number, mo: number, d: number): string | null {
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || y < 1900 || dt > new Date()) return null;
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function cap(s: string) {
  return s.trim().replace(/\s+/g, " ").replace(/(^|[\s'-])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase());
}


/** firstRow = numero della prima riga da mostrare negli avvisi (2 per un file con intestazioni, 1 per la foto) */
export async function importTable(db: Db, table: string[][], mapping: Mapping, firstRow = 2): Promise<ImportSummary> {
    const col = (r: string[], f: Field) => (mapping[f] !== undefined && mapping[f]! >= 0 ? (r[mapping[f]!] ?? "").trim() : "");
    const existing = new Map(
      (await db.select({ id: clients.id, phone: clients.phoneE164, firstName: clients.firstName, lastName: clients.lastName, birthDate: clients.birthDate }).from(clients))
        .filter((c) => c.phone)
        .map((c) => [c.phone!, { id: c.id, name: `${c.firstName} ${c.lastName}`.trim(), birthDate: c.birthDate }]),
    );
    const birthUpdates: { id: string; birth: string }[] = [];
    const seen = new Set<string>();
    const duplicates: Skipped[] = [];
    const errors: Skipped[] = [];
    const values: (typeof clients.$inferInsert)[] = [];
    const now = new Date();
    // senza la colonna "cliente dal" l'ordine del file diventa l'ordine di arrivo (prima riga = arrivata per prima)
    const base = now.getTime() - table.length * 1000;
    table.forEach((r, i) => {
      const row = i + firstRow;
      let first = col(r, "firstName");
      let last = col(r, "lastName");
      const full = col(r, "fullName");
      if (!first && full) {
        const parts = full.trim().split(/\s+/);
        first = parts.shift() ?? "";
        last = last || parts.join(" ");
      }
      first = cap(first);
      last = cap(last);
      const name = `${first} ${last}`.trim();
      if (!r.some((c) => c.trim())) return;
      if (!first) return errors.push({ row, name: col(r, "phone") || "—", reason: "import.reason.noName" });
      const rawPhone = col(r, "phone");
      const phone = rawPhone ? normalizePhone(rawPhone) : null;
      if (rawPhone && !phone) return errors.push({ row, name, reason: "import.reason.badPhone" });
      if (phone && existing.has(phone)) {
        const ex = existing.get(phone)!;
        const b = parseBirth(col(r, "birthDate"));
        if (b && !ex.birthDate) {
          birthUpdates.push({ id: ex.id, birth: b });
          ex.birthDate = b;
          return;
        }
        return duplicates.push({ row, name, reason: ex.name });
      }
      if (phone && seen.has(phone)) return duplicates.push({ row, name, reason: "import.reason.dupInFile" });
      if (phone) seen.add(phone);
      const email = col(r, "email").toLowerCase();
      const birth = parseBirth(col(r, "birthDate"));
      const since = parseBirth(col(r, "since"));
      const createdAt = since ? new Date(new Date(`${since}T09:00:00Z`).getTime() + i) : new Date(base + i * 1000);
      const srcRaw = normalizeText(col(r, "source"));
      const source = (SOURCES as readonly string[]).find((s) => srcRaw.includes(s)) ?? (srcRaw ? "altro" : null);
      const marketing = YES.has(normalizeText(col(r, "marketingConsent")));
      const tags = col(r, "tags").split(/[,;|]/).map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 10);
      const c = {
        firstName: first.slice(0, 60),
        lastName: last.slice(0, 80),
        phoneRaw: rawPhone || null,
        phoneE164: phone,
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null,
        birthDate: birth,
        birthMmdd: birth ? Number(birth.slice(5, 7)) * 100 + Number(birth.slice(8, 10)) : null,
        source,
        notes: col(r, "notes").slice(0, 4000) || null,
        tags,
        // chi è già cliente ha firmato l'informativa al banco: si segna la data dell'import
        privacyConsentAt: now,
        marketingConsent: marketing,
        marketingConsentAt: marketing ? now : null,
      };
      values.push({ ...c, searchText: buildSearchText(c), createdAt, updatedAt: now });
    });
    for (let i = 0; i < values.length; i += 500) await db.insert(clients).values(values.slice(i, i + 500));
    for (const b of birthUpdates) {
      await db.update(clients).set({ birthDate: b.birth, birthMmdd: Number(b.birth.slice(5, 7)) * 100 + Number(b.birth.slice(8, 10)), updatedAt: now }).where(eq(clients.id, b.id));
    }
    return { created: values.length, updated: birthUpdates.length, duplicates, errors };
}
