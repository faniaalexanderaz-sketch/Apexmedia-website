"use server";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import type { ImportField, Mapping } from "@/lib/import-fields";
import { normalizeText } from "@/lib/search";
import { importTable, type ImportSummary } from "@/lib/server/import-core";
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


export async function runImport(form: FormData, mapping: Mapping): Promise<Result<ImportSummary>> {
  return guarded(["admin", "titolare"], async (u) => {
    const file = form.get("file");
    if (!(file instanceof File) || !file.size || file.size > MAX_BYTES) return fail("import.noFile");
    const table = (await readTable(file)).slice(1, MAX_ROWS + 1);
    if (mapping.phone === undefined && mapping.firstName === undefined && mapping.fullName === undefined) return fail("import.needName");
    const db = await getDb();
    const res = await importTable(db, table, mapping);
    await logActivity(db, u.id, "import", null, "import", { file: file.name, created: res.created, updated: res.updated, duplicates: res.duplicates.length, errors: res.errors.length });
    revalidatePath("/", "layout");
    return { ok: true as const, ...res };
  });
}
