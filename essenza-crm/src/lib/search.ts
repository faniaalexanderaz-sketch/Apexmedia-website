/** Minuscole e senza accenti: "Rossì" → "rossi". */
export function normalizeText(s: string | null | undefined): string {
  if (!s) return "";
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

/** Testo su cui gira la ricerca dei clienti. */
export function buildSearchText(c: {
  firstName: string;
  lastName?: string | null;
  email?: string | null;
  phoneE164?: string | null;
  phoneRaw?: string | null;
  notes?: string | null;
  tags?: string[] | null;
}): string {
  const digits = (c.phoneE164 ?? "").replace(/\D/g, "");
  const local = digits.startsWith("39") ? digits.slice(2) : digits;
  const rawDigits = (c.phoneRaw ?? "").replace(/\D/g, "");
  return [c.firstName, c.lastName, `${c.lastName ?? ""} ${c.firstName}`, c.email, (c.tags ?? []).join(" "), c.notes, digits, local, rawDigits]
    .map((x) => normalizeText(x))
    .filter(Boolean)
    .join(" | ");
}

/** Spezza la ricerca in parole normalizzate (le cifre restano attaccate: "340 12" → "34012"). */
export function searchTerms(q: string): string[] {
  const n = normalizeText(q);
  if (/^[\d\s+\-.]+$/.test(n)) {
    const d = n.replace(/\D/g, "");
    return d ? [d.startsWith("39") && d.length > 9 ? d.slice(2) : d] : [];
  }
  return n.split(/\s+/).filter((x) => x.length > 0).map((x) => x.replace(/[%_\\]/g, ""));
}
