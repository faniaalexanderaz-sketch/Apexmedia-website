import { waNumber } from "./phone";

export type TemplateVars = { nome?: string; trattamento?: string; data?: string; centro?: string; codice?: string };

/** Sostituisce {nome} {trattamento} {data} {centro} {codice} nel testo del modello. */
export function fillTemplate(body: string, vars: TemplateVars): string {
  return body.replace(/\{(nome|trattamento|data|centro|codice)\}/g, (_, k: keyof TemplateVars) => vars[k] ?? "");
}

/** Link https://wa.me/{numero}?text={messaggio} (nessuna API a pagamento). */
export function waLink(phoneE164: string | null | undefined, text?: string): string | null {
  const n = waNumber(phoneE164);
  if (!n) return null;
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Data nei messaggi ai clienti: sempre in italiano, D/M/YYYY */
export function itDate(d: string | Date): string {
  const x = typeof d === "string" ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T12:00:00` : d) : d;
  return new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "numeric", year: "numeric", timeZone: "Europe/Rome" }).format(x);
}
