import Image from "next/image";
import { iniziali } from "@/lib/formato";
import type { Agente } from "@/lib/tipi";

export function AvatarAgente({ agente, size = 28, anello }: { agente: Agente; size?: number; anello?: boolean }) {
  return (
    <span className="relative inline-block shrink-0 overflow-hidden rounded-full bg-pietra-scura" style={{ width: size, height: size, boxShadow: anello ? `0 0 0 2px var(--color-carta), 0 0 0 4px ${agente.colore}` : undefined }}>
      <Image src={agente.foto} alt="" width={size * 2} height={size * 2} className="h-full w-full object-cover" />
    </span>
  );
}

/** Contatti: iniziali su lilla, niente foto (sono persone inventate). */
export function AvatarContatto({ nome, cognome, size = 32 }: { nome: string; cognome: string; size?: number }) {
  return (
    <span aria-hidden className="inline-grid shrink-0 place-items-center rounded-full bg-lilla-velo font-semibold text-lilla-testo" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {iniziali(nome, cognome)}
    </span>
  );
}
