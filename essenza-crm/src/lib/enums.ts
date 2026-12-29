/* Valori fissi usati nel database. Le etichette (cinese e italiano) stanno
   nei file messages/zh-CN.json e messages/it-IT.json sotto "enum.*". */
export const SOURCES = ["google", "instagram", "facebook", "tiktok", "treatwell", "passaparola", "passaggio", "altro"] as const;
export const PAYMENT_METHODS = ["contanti", "carta", "buono", "pacchetto", "treatwell"] as const;
export const VISIT_STATUSES = ["completata", "no_show", "annullata"] as const;
export const CATEGORIES = ["massaggio", "riflessologia", "viso", "corpo", "coppia", "altro"] as const;
export const ROLES = ["admin", "titolare", "operatrice"] as const;
export const LANG_MODES = ["dual", "zh", "it"] as const;
/** regalo di compleanno: da preparare, pronto, consegnato */
export const GIFT_STATUSES = ["da_fare", "pronto", "consegnato"] as const;
/** appuntamento: prenotato, arrivato (visita registrata), annullato, non è venuta */
export const APPOINTMENT_STATUSES = ["prenotato", "arrivato", "annullato", "non_venuto"] as const;

export type Source = (typeof SOURCES)[number];
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type VisitStatus = (typeof VISIT_STATUSES)[number];
export type Category = (typeof CATEGORIES)[number];
export type Role = (typeof ROLES)[number];
export type LangMode = (typeof LANG_MODES)[number];
export type GiftStatus = (typeof GIFT_STATUSES)[number];
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

/** Carta fedeltà: 12 caselle, premi al 7° e al 12° timbro. */
export const LOYALTY_SIZE = 12;
export const LOYALTY_REWARDS = [7, 12] as const;
