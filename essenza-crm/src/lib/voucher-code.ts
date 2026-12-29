/** Codici dei buoni: 8 caratteri leggibili, senza 0/O/1/I (e senza L, che si confonde con 1). */
const ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateVoucherCode(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALFABETO[b % ALFABETO.length]).join("");
}

/** Pulisce un codice scritto a mano: maiuscole, senza spazi né trattini. */
export function cleanVoucherCode(s: string): string {
  return s.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
}

/** Mostra il codice in due gruppi: ABCD EFGH */
export function displayVoucherCode(code: string): string {
  return code.length === 8 ? `${code.slice(0, 4)} ${code.slice(4)}` : code;
}
