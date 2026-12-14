import "server-only";

/**
 * Limite semplice per indirizzo IP: 5 invii ogni 10 minuti per ciascun modulo.
 * È in memoria, quindi vale per la singola istanza del server: basta a fermare gli
 * invii a raffica, non è un firewall.
 */
const FINESTRA = 10 * 60 * 1000;
const MASSIMO = 5;
const g = globalThis as unknown as { __bagnarinoLimiti?: Map<string, number[]> };
const limiti = (g.__bagnarinoLimiti ??= new Map<string, number[]>());

export function ipDi(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "sconosciuto";
}

/** `modulo` tiene separati i conteggi dei due moduli (richiamami, promemoria) */
export function troppeRichieste(ip: string, modulo = "richiamami"): boolean {
  const chiave = `${modulo}:${ip}`;
  const ora = Date.now();
  const recenti = (limiti.get(chiave) ?? []).filter((t) => ora - t < FINESTRA);
  if (recenti.length >= MASSIMO) {
    limiti.set(chiave, recenti);
    return true;
  }
  recenti.push(ora);
  limiti.set(chiave, recenti);
  if (limiti.size > 5000) for (const [k, v] of limiti) if (v.every((t) => ora - t >= FINESTRA)) limiti.delete(k);
  return false;
}
