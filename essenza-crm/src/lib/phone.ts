/** Normalizza un numero di telefono in formato E.164. Senza prefisso si assume l'Italia (+39). */
export function normalizePhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let s = raw.trim().replace(/[\s\-./()]/g, "");
  if (!s) return null;
  if (s.startsWith("00")) s = "+" + s.slice(2);
  if (s.startsWith("+")) {
    const digits = s.slice(1).replace(/\D/g, "");
    return digits.length >= 6 ? "+" + digits : null;
  }
  const digits = s.replace(/\D/g, "");
  if (digits.length < 6) return null;
  // 39 + cellulare (3xx) o fisso (0xx) già con prefisso, senza "+"
  if (digits.length >= 11 && digits.startsWith("39") && /^(3|0)/.test(digits.slice(2))) return "+" + digits;
  return "+39" + digits;
}

/** Numero leggibile: +39 340 123 4567 */
export function formatPhone(e164: string | null | undefined): string {
  if (!e164) return "";
  if (e164.startsWith("+39")) {
    const n = e164.slice(3);
    if (n.startsWith("3") && n.length === 10) return `+39 ${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
    return `+39 ${n}`;
  }
  return e164;
}

/** Numero per i link wa.me (solo cifre, con prefisso internazionale). */
export function waNumber(e164: string | null | undefined): string | null {
  if (!e164) return null;
  return e164.replace(/\D/g, "");
}
