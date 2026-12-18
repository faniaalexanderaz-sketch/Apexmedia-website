"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { clients } from "@/db/schema";
import { SOURCES } from "@/lib/enums";
import type { ImportField, Mapping } from "@/lib/import-fields";
import { normalizePhone } from "@/lib/phone";
import { buildSearchText, normalizeText } from "@/lib/search";
import { logActivity } from "@/lib/server/log";
import { guarded } from "./guard";
import { fail, type Result } from "./result";

/* Importazione clienti da CSV o Excel, in due passi:
   1. previewImport: legge il file e propone a quale campo corrisponde ogni colonna
   2. runImport: con le colonne scelte crea i clienti, salta i doppioni (stesso telefono).
   L'ordine di arrivo resta: dalla colonna "cliente dal" se c'è, altrimenti dall'ordine delle righe del file.
   Ai doppioni senza compleanno si aggiunge quello del file. */

type Field = ImportField;

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_ROWS = 5000;

async function readTable(file: File): Promise<string[][]> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".xlsx")) {
    const ExcelJS = (await import("exceljs")).default;
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await file.arrayBuffer());
    const ws = wb.worksheets[0];
    if (!ws) return [];
    const out: string[][] = [];
    ws.eachRow({ includeEmpty: false }, (row) => {
      const vals = (row.values as unknown[]).slice(1).map((v) => {
        if (v == null) return "";
        if (v instanceof Date) return v.toISOString().slice(0, 10);
        if (typeof v === "object" && v && "text" in v) return String((v as { text: unknown }).text ?? "");
        if (typeof v === "object" && v && "result" in v) return String((v as { result: unknown }).result ?? "");
        return String(v);
      });
      out.push(vals);
    });
    return out;
  }
  const Papa = (await import("papaparse")).default;
  let text = await file.text();
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const res = Papa.parse<string[]>(text, { skipEmptyLines: "greedy" });
  return res.data.map((r) => r.map((c) => String(c ?? "")));
}

/** Indovina il campo dalla parola nell'intestazione (italiano, inglese, cinese). */
function guess(header: string): Field | null {
  const h = normalizeText(header);
  const has = (...w: string[]) => w.some((x) => h.includes(x));
  // prima le date: "Cliente dal" contiene "cliente", "Data di nascita" non deve finire nel nome
  if (has("nascita", "compleanno", "birth", "生日", "出生")) return "birthDate";
  if (has("cliente dal", "iscrizione", "registrazione", "prima visita", "arrivo", "since", "created", "first visit", "注册", "开始", "首次", "入会")) return "since";
  if (has("nome e cognome", "nominativo", "full name", "cliente", "姓名")) return "fullName";
  if (has("cognome", "last name", "surname", "姓")) return "lastName";
  if (has("nome", "first name", "name", "名")) return "firstName";
  if (has("telefono", "cellulare", "cell", "phone", "mobile", "whatsapp", "电话", "手机")) return "phone";
  if (has("email", "e-mail", "mail", "邮箱")) return "email";
  if (has("note", "notes", "备注")) return "notes";
  if (has("tag", "标签")) return "tags";
  if (has("fonte", "provenienza", "source", "来源")) return "source";
  if (has("marketing", "promo", "newsletter", "consenso")) return "marketingConsent";
  return null;
}

export async function previewImport(form: FormData): Promise<Result<{ headers: string[]; sample: string[][]; total: number; mapping: Mapping }>> {
  return guarded(["admin", "titolare"], async () => {
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) return fail("import.noFile");
    if (file.size > MAX_BYTES) return fail("import.tooBig");
    if (!/\.(csv|txt|xlsx)$/i.test(file.name)) return fail("import.badType");
    const table = await readTable(file);
    if (table.length < 2) return fail("import.empty");
    const headers = table[0].map((x) => x.trim());
    const mapping: Mapping = {};
    headers.forEach((hd, i) => {
      const f = guess(hd);
      if (f && mapping[f] === undefined) mapping[f] = i;
    });
    // se c'è "nome" e "cognome" separati, non serve il nome completo
    if (mapping.firstName !== undefined && mapping.lastName !== undefined) delete mapping.fullName;
    return { ok: true as const, headers, sample: table.slice(1, 9), total: Math.min(table.length - 1, MAX_ROWS), mapping };
  });
}

const YES = new Set(["si", "sì", "yes", "y", "1", "x", "true", "vero", "是", "ok"]);

/** Data in formato ISO, gg/mm/aaaa o numero di serie di Excel. */
function parseBirth(s: string): string | null {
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

function cap(s: string) {
  return s.trim().replace(/\s+/g, " ").replace(/(^|[\s'-])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase());
}

type Skipped = { row: number; name: string; reason: string };

export async function runImport(form: FormData, mapping: Mapping): Promise<Result<{ created: number; updated: number; duplicates: Skipped[]; errors: Skipped[] }>> {
  return guarded(["admin", "titolare"], async (u) => {
    const file = form.get("file");
    if (!(file instanceof File) || !file.size || file.size > MAX_BYTES) return fail("import.noFile");
    const table = (await readTable(file)).slice(1, MAX_ROWS + 1);
    const col = (r: string[], f: Field) => (mapping[f] !== undefined && mapping[f]! >= 0 ? (r[mapping[f]!] ?? "").trim() : "");
    if (mapping.phone === undefined && mapping.firstName === undefined && mapping.fullName === undefined) return fail("import.needName");
    const db = await getDb();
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
      const row = i + 2; // riga del file (1 = intestazioni)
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
    await logActivity(db, u.id, "import", null, "import", { file: file.name, created: values.length, updated: birthUpdates.length, duplicates: duplicates.length, errors: errors.length });
    revalidatePath("/", "layout");
    return { ok: true as const, created: values.length, updated: birthUpdates.length, duplicates, errors };
  });
}
