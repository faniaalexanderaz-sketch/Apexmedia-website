"use server";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, isDemo } from "@/db";
import { GeminiError, readWithGemini } from "@/lib/server/gemini-vision";
import { importTable, type ImportSummary } from "@/lib/server/import-core";
import { logActivity } from "@/lib/server/log";
import { guarded } from "./guard";
import { fail, type Result } from "./result";

/* "Foto del quaderno": Jenny fotografa una pagina scritta a mano, l'AI legge nomi,
   telefoni e compleanni, lei controlla l'elenco e li aggiunge tutti insieme.
   La foto non viene salvata da nessuna parte: va solo all'AI e poi si butta. */

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_ROWS = 300;

export type PhotoRow = { firstName: string; lastName: string; phone: string; birthDate: string; notes: string };

const Schema = z.object({
  clients: z.array(
    z.object({
      firstName: z.string(),
      lastName: z.string(),
      phone: z.string(),
      birthDate: z.string(),
      notes: z.string(),
    }),
  ),
});

const PROMPT = `This is a photo of a page from the client notebook of a beauty and wellness centre in Italy. The owner wrote it by hand. Names can be Italian or Chinese, written in Latin letters or in Chinese characters.

Read every client on the page and return them in order, top to bottom. For each client:
- firstName and lastName exactly as written (keep Chinese characters as they are). If you can't tell which is which, put the whole name in firstName and leave lastName empty.
- phone: the digits as written, with a leading + only if it is written. Empty if there is none.
- birthDate: the birthday as YYYY-MM-DD. If the year is missing use 1900 as the year. Italian dates are day/month (12/03 means 12 March). Empty if there is none.
- notes: any other short thing written on the same line (treatment, allergy, remark), otherwise empty.

Skip headings, dates of the page, crossed-out lines and doodles. Never invent anything: if a digit or a letter can't be read, write what you can and put a ? where it is unclear. If the photo shows no client list, return an empty list.`;

const GEMINI_SCHEMA = {
  type: "OBJECT",
  properties: {
    clients: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { firstName: { type: "STRING" }, lastName: { type: "STRING" }, phone: { type: "STRING" }, birthDate: { type: "STRING" }, notes: { type: "STRING" } },
        required: ["firstName", "lastName", "phone", "birthDate", "notes"],
      },
    },
  },
  required: ["clients"],
};

/** C'è la chiave dell'AI? Senza, la pagina spiega come attivarla. */
export async function photoImportReady(): Promise<boolean> {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.GEMINI_API_KEY) || fakeAi();
}

/* solo per i test automatici in modalità demo (mai in produzione): risposta finta al posto dell'AI */
function fakeAi() {
  return process.env.E2E_FAKE_AI === "1" && isDemo();
}
const FAKE: PhotoRow[] = [
  { firstName: "Lucia", lastName: "Ferrero", phone: "333 123 4567", birthDate: "1984-03-12", notes: "" },
  { firstName: "王芳", lastName: "", phone: "347 55?1 220", birthDate: "1900-07-05", notes: "按摩" },
];

export async function readNotebookPhoto(form: FormData): Promise<Result<{ rows: PhotoRow[] }>> {
  return guarded(["admin", "titolare"], async () => {
    const file = form.get("photo");
    if (!(file instanceof File) || !file.size) return fail("photo.noPhoto");
    if (file.size > MAX_BYTES) return fail("photo.tooBig");
    const type = file.type === "image/png" ? "image/png" : file.type === "image/webp" ? "image/webp" : file.type === "image/jpeg" ? "image/jpeg" : null;
    if (!type) return fail("photo.badType");
    if (fakeAi()) return { ok: true as const, rows: FAKE };
    const data = Buffer.from(await file.arrayBuffer()).toString("base64");
    // prima Claude (i dati non servono ad addestrare), se manca la chiave Gemini gratuito
    let found: z.infer<typeof Schema>["clients"];
    if (process.env.ANTHROPIC_API_KEY) {
      const client = new Anthropic();
      let res;
      try {
        res = await client.beta.messages.parse({
          model: "claude-opus-5-5",
          max_tokens: 16000,
          thinking: { type: "adaptive" },
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          output_config: { format: betaZodOutputFormat(Schema) },
          messages: [
            {
              role: "user",
              content: [
                { type: "image", source: { type: "base64", media_type: type, data } },
                { type: "text", text: PROMPT },
              ],
            },
          ],
        });
      } catch (e) {
        if (e instanceof Anthropic.AuthenticationError) return fail("photo.noKey");
        if (e instanceof Anthropic.RateLimitError) return fail("photo.busy");
        if (e instanceof Anthropic.APIError) {
          console.error("[foto quaderno]", e.status, e.message);
          return fail("photo.aiError");
        }
        throw e;
      }
      if (res.stop_reason === "refusal" || !res.parsed_output) return fail("photo.unreadable");
      found = res.parsed_output.clients;
    } else if (process.env.GEMINI_API_KEY) {
      try {
        const parsed = Schema.safeParse(await readWithGemini(PROMPT, type, data, GEMINI_SCHEMA));
        if (!parsed.success) return fail("photo.unreadable");
        found = parsed.data.clients;
      } catch (e) {
        if (e instanceof GeminiError) return fail(e.key);
        throw e;
      }
    } else return fail("photo.noKey");
    const clean = (s: string, n: number) => s.replace(/\s+/g, " ").trim().slice(0, n);
    const rows = found
      .map((c) => ({
        firstName: clean(c.firstName, 60),
        lastName: clean(c.lastName, 80),
        phone: clean(c.phone, 30),
        birthDate: /^\d{4}-\d{2}-\d{2}$/.test(c.birthDate.trim()) ? c.birthDate.trim() : "",
        notes: clean(c.notes, 300),
      }))
      .filter((c) => c.firstName || c.lastName || c.phone)
      .slice(0, MAX_ROWS);
    return { ok: true as const, rows };
  });
}

const RowSchema = z.object({
  firstName: z.string().max(60),
  lastName: z.string().max(80),
  phone: z.string().max(30),
  birthDate: z.string().max(12),
  notes: z.string().max(300),
});

/* compleanno senza anno ("12/03"): si salva con l'anno 1900, l'età non viene mostrata */
function noYear(s: string) {
  const t = s.trim();
  return /^\d{1,2}[/.\-]\d{1,2}$/.test(t) ? `${t.replace(/[.\-]/g, "/")}/1900` : t;
}

export async function savePhotoClients(input: PhotoRow[]): Promise<Result<ImportSummary>> {
  return guarded(["admin", "titolare"], async (u) => {
    const parsed = z.array(RowSchema).max(MAX_ROWS).safeParse(input);
    if (!parsed.success) return fail("errors.invalid");
    if (!parsed.data.length) return fail("photo.nothing");
    // stesse regole dell'import da Excel: colonne 0 nome, 1 cognome, 2 telefono, 3 compleanno, 4 note
    const table = parsed.data.map((r) => [r.firstName, r.lastName, r.phone.replace(/\?/g, ""), noYear(r.birthDate), r.notes]);
    const db = await getDb();
    const res = await importTable(db, table, { firstName: 0, lastName: 1, phone: 2, birthDate: 3, notes: 4 }, 1);
    await logActivity(db, u.id, "import", null, "import", { file: "foto", created: res.created, updated: res.updated, duplicates: res.duplicates.length, errors: res.errors.length });
    revalidatePath("/", "layout");
    return { ok: true as const, ...res };
  });
}
