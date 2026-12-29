import type { ZodError } from "zod";

/* Risultato standard delle azioni: gli errori sono chiavi di traduzione. */
export type Result<T extends object = object> = ({ ok: true } & T) | { ok: false; error: string; fields?: Record<string, string>; extra?: Record<string, string> };

export function fail(error: string, extra?: Record<string, string>): { ok: false; error: string; extra?: Record<string, string> } {
  return { ok: false, error, extra };
}

/** Trasforma gli errori di Zod in { campo: chiave di traduzione } */
export function zodFail(e: ZodError): { ok: false; error: string; fields: Record<string, string> } {
  const fields: Record<string, string> = {};
  for (const issue of e.issues) {
    const k = String(issue.path[0] ?? "_");
    if (!fields[k]) fields[k] = issue.message.startsWith("errors.") ? issue.message : "errors.invalid";
  }
  return { ok: false, error: "errors.checkFields", fields };
}

/** Errore su un solo campo del modulo */
export function fieldFail(field: string, key: string): { ok: false; error: string; fields: Record<string, string> } {
  return { ok: false, error: "errors.checkFields", fields: { [field]: key } };
}
