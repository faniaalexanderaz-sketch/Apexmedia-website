import { iniziali } from "@/lib/formato";
import type { Agente } from "@/lib/tipi";

/** Testo leggibile sopra il colore di un agente: bianco sui colori scuri, carbone su quelli chiari. */
export function testoSu(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  return l > 0.16 ? "#17181A" : "#FFFFFF";
}

/** Agenti: cerchio del loro colore con le iniziali (niente ritratti: sono persone inventate). */
export function AvatarAgente({ agente, size = 28, anello }: { agente: Agente; size?: number; anello?: boolean }) {
  return (
    <span
      aria-hidden
      className="inline-grid shrink-0 place-items-center rounded-full font-bold leading-none"
      style={{ width: size, height: size, fontSize: Math.max(11, size * 0.4), background: agente.colore, color: testoSu(agente.colore), boxShadow: anello ? `0 0 0 2px var(--color-bianco), 0 0 0 4px ${agente.colore}` : undefined }}
    >
      {iniziali(agente.nome, agente.cognome)}
    </span>
  );
}

/** Contatti: iniziali su grigio chiaro, niente foto (sono persone inventate). */
export function AvatarContatto({ nome, cognome, size = 32 }: { nome: string; cognome: string; size?: number }) {
  return (
    <span aria-hidden className="inline-grid shrink-0 place-items-center rounded-full bg-nebbia-scura font-semibold text-carbone" style={{ width: size, height: size, fontSize: Math.max(11, size * 0.38) }}>
      {iniziali(nome, cognome)}
    </span>
  );
}
