import { FileText, Footprints, Mail, MessageCircle, Phone, Send, StickyNote, type LucideIcon } from "lucide-react";
import type { StatoContatto, TipoAttivita, TipoContatto } from "@/lib/tipi";

export const TIPO_NOME: Record<TipoContatto, string> = { acquirente: "Acquirente", venditore: "Venditore", proprietario: "Proprietario", inquilino: "Inquilino" };
export const STATO_NOME: Record<StatoContatto, string> = { nuovo: "Nuovo", attivo: "Attivo", caldo: "Caldo", "in pausa": "In pausa", chiuso: "Chiuso" };
export const STATO_CHIP: Record<StatoContatto, string> = { nuovo: "chip-lilla", attivo: "chip-neutro", caldo: "chip-petrolio", "in pausa": "chip-neutro", chiuso: "chip-neutro" };

export const ATTIVITA: Record<TipoAttivita, { nome: string; icona: LucideIcon }> = {
  chiamata: { nome: "Chiamata", icona: Phone },
  email: { nome: "Email", icona: Mail },
  whatsapp: { nome: "WhatsApp", icona: MessageCircle },
  visita: { nome: "Visita", icona: Footprints },
  nota: { nome: "Nota", icona: StickyNote },
  proposta: { nome: "Proposta", icona: Send },
};
export const ICONA_DOC = FileText;
