/* =============================================================
   Schema del database (Drizzle ORM, Postgres).
   Gli importi sono in CENTESIMI interi (4500 = € 45,00).
   Dopo ogni modifica a questo file: `npm run db:generate`
   (crea una nuova migrazione in ./drizzle) e committare la cartella.
   ============================================================= */
import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });

/* ---------- Autenticazione (tabelle richieste da Better Auth) ---------- */

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  /** admin (Apex Media) · titolare (Jenny) · operatrice */
  role: text("role").notNull().default("operatrice"),
  /** dual = 中文 + Italiano · zh = 只用中文 · it = solo italiano */
  langMode: text("lang_mode").notNull().default("dual"),
  /** light · dark · system */
  theme: text("theme").notNull().default("light"),
  active: boolean("active").notNull().default(true),
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  expiresAt: ts("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
});

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: ts("access_token_expires_at"),
  refreshTokenExpiresAt: ts("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});

export const verifications = pgTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: ts("expires_at").notNull(),
  createdAt: ts("created_at").defaultNow(),
  updatedAt: ts("updated_at").defaultNow(),
});

export const passkeys = pgTable("passkeys", {
  id: text("id").primaryKey(),
  name: text("name"),
  publicKey: text("public_key").notNull(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  credentialID: text("credential_id").notNull(),
  counter: integer("counter").notNull(),
  deviceType: text("device_type").notNull(),
  backedUp: boolean("backed_up").notNull(),
  transports: text("transports"),
  createdAt: ts("created_at"),
  aaguid: text("aaguid"),
});

/** Limite di tentativi sul login (Better Auth, storage "database"). */
export const rateLimits = pgTable("rate_limits", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

/* ---------- Centro ---------- */

export const staff = pgTable("staff", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  color: text("color").notNull().default("#1F3D2E"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const treatments = pgTable("treatments", {
  id: uuid("id").primaryKey().defaultRandom(),
  nameZh: text("name_zh").notNull(),
  nameIt: text("name_it").notNull(),
  /** chiave di categoria: vedi CATEGORIE in src/lib/enums.ts */
  category: text("category").notNull().default("massaggio"),
  durationMin: integer("duration_min").notNull().default(60),
  priceCents: integer("price_cents").notNull().default(0),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const clients = pgTable(
  "clients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull().default(""),
    phoneRaw: text("phone_raw"),
    /** normalizzato, es. +393401234567 */
    phoneE164: text("phone_e164"),
    email: text("email"),
    birthDate: date("birth_date", { mode: "string" }),
    /** mese*100+giorno della nascita (es. 1218), per cercare i compleanni senza guardare l'anno */
    birthMmdd: smallint("birth_mmdd"),
    source: text("source"),
    preferredStaffId: uuid("preferred_staff_id").references(() => staff.id, { onDelete: "set null" }),
    preferences: text("preferences"),
    tags: text("tags").array().notNull().default(sql`'{}'::text[]`),
    notes: text("notes"),
    privacyConsentAt: ts("privacy_consent_at"),
    marketingConsent: boolean("marketing_consent").notNull().default(false),
    marketingConsentAt: ts("marketing_consent_at"),
    healthConsent: boolean("health_consent").notNull().default(false),
    healthConsentAt: ts("health_consent_at"),
    /** dati sanitari: si mostrano solo se health_consent è vero */
    healthNotes: text("health_notes"),
    /** testo normalizzato (minuscole, senza accenti, solo cifre del telefono) usato dalla ricerca */
    searchText: text("search_text").notNull().default(""),
    archivedAt: ts("archived_at"),
    createdAt: ts("created_at").notNull().defaultNow(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("clients_phone_e164_idx").on(t.phoneE164),
    index("clients_last_name_idx").on(t.lastName),
    index("clients_birth_mmdd_idx").on(t.birthMmdd),
    index("clients_search_trgm_idx").using("gin", sql`${t.searchText} gin_trgm_ops`),
  ],
);

export const visits = pgTable(
  "visits",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
    dateTime: ts("date_time").notNull(),
    treatmentId: uuid("treatment_id").references(() => treatments.id, { onDelete: "set null" }),
    staffId: uuid("staff_id").references(() => staff.id, { onDelete: "set null" }),
    priceListCents: integer("price_list_cents").notNull().default(0),
    pricePaidCents: integer("price_paid_cents").notNull().default(0),
    /** contanti · carta · buono · pacchetto · treatwell */
    paymentMethod: text("payment_method").notNull().default("carta"),
    /** completata · no_show · annullata */
    status: text("status").notNull().default("completata"),
    voucherId: uuid("voucher_id"),
    packageId: uuid("package_id"),
    notes: text("notes"),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: ts("created_at").notNull().defaultNow(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [index("visits_client_date_idx").on(t.clientId, t.dateTime), index("visits_date_idx").on(t.dateTime)],
);

export const packages = pgTable(
  "packages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    treatmentId: uuid("treatment_id").references(() => treatments.id, { onDelete: "set null" }),
    sessionsTotal: integer("sessions_total").notNull(),
    sessionsUsed: integer("sessions_used").notNull().default(0),
    pricePaidCents: integer("price_paid_cents").notNull().default(0),
    purchasedAt: date("purchased_at", { mode: "string" }).notNull(),
    expiresAt: date("expires_at", { mode: "string" }),
    notes: text("notes"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("packages_client_idx").on(t.clientId)],
);

export const giftVouchers = pgTable(
  "gift_vouchers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** 8 caratteri leggibili, senza 0/O/1/I */
    code: text("code").notNull(),
    valueCents: integer("value_cents"),
    /** in alternativa al valore, es. "2 massaggi" */
    description: text("description"),
    buyerClientId: uuid("buyer_client_id").references(() => clients.id, { onDelete: "set null" }),
    beneficiaryName: text("beneficiary_name"),
    beneficiaryClientId: uuid("beneficiary_client_id").references(() => clients.id, { onDelete: "set null" }),
    issuedAt: date("issued_at", { mode: "string" }).notNull(),
    expiresAt: date("expires_at", { mode: "string" }),
    redeemedAt: ts("redeemed_at"),
    redeemedVisitId: uuid("redeemed_visit_id"),
    notes: text("notes"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("gift_vouchers_code_idx").on(t.code), index("gift_vouchers_expires_idx").on(t.expiresAt)],
);

export const loyaltyCards = pgTable(
  "loyalty_cards",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
    stamps: integer("stamps").notNull().default(0),
    reward7RedeemedAt: ts("reward_7_redeemed_at"),
    reward12RedeemedAt: ts("reward_12_redeemed_at"),
    startedAt: ts("started_at").notNull().defaultNow(),
    completedAt: ts("completed_at"),
  },
  (t) => [index("loyalty_cards_client_idx").on(t.clientId)],
);

export const messageTemplates = pgTable("message_templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** richiamo · compleanno · buono_scadenza · promozione */
  key: text("key").notNull().unique(),
  /** testo che riceve il cliente, in italiano. Variabili: {nome} {trattamento} {data} {centro} {codice} */
  bodyIt: text("body_it").notNull(),
  /** traduzione in cinese, solo da leggere: serve a Jenny per sapere cosa manda */
  bodyZh: text("body_zh").notNull().default(""),
  labelZh: text("label_zh").notNull(),
  labelIt: text("label_it").notNull(),
  /** true = messaggio promozionale: solo ai clienti con consenso marketing */
  isPromo: boolean("is_promo").notNull().default(true),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});

export const attachments = pgTable(
  "attachments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
    /** percorso del file privato su Vercel Blob */
    pathname: text("pathname").notNull(),
    name: text("name").notNull(),
    contentType: text("content_type"),
    size: integer("size"),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("attachments_client_idx").on(t.clientId)],
);

export const activityLog = pgTable(
  "activity_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    /** client · visit · voucher · package · loyalty · treatment · staff · template · user · settings */
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    /** create · update · archive · restore · delete · redeem · stamp · import */
    action: text("action").notNull(),
    /** { campo: [prima, dopo] } */
    diff: jsonb("diff"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("activity_entity_idx").on(t.entity, t.entityId), index("activity_created_idx").on(t.createdAt)],
);

/** Regalo di compleanno: uno per cliente e per anno (da preparare → pronto → consegnato). */
export const birthdayGifts = pgTable(
  "birthday_gifts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
    year: smallint("year").notNull(),
    /** da_fare · pronto · consegnato */
    status: text("status").notNull().default("da_fare"),
    note: text("note"),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("birthday_gifts_client_year_idx").on(t.clientId, t.year)],
);

/** Appuntamento prenotato (futuro). Quando la cliente arriva si registra la visita. */
export const appointments = pgTable(
  "appointments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
    startsAt: ts("starts_at").notNull(),
    durationMin: integer("duration_min").notNull().default(60),
    treatmentId: uuid("treatment_id").references(() => treatments.id, { onDelete: "set null" }),
    staffId: uuid("staff_id").references(() => staff.id, { onDelete: "set null" }),
    /** prenotato · arrivato · annullato · non_venuto */
    status: text("status").notNull().default("prenotato"),
    notes: text("notes"),
    /** quando è stato mandato il promemoria WhatsApp */
    reminderSentAt: ts("reminder_sent_at"),
    visitId: uuid("visit_id"),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: ts("created_at").notNull().defaultNow(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [index("appointments_starts_idx").on(t.startsAt), index("appointments_client_idx").on(t.clientId)],
);

/** Messaggi WhatsApp aperti dal gestionale: servono a segnare "già mandato" nelle liste. */
export const messageLog = pgTable(
  "message_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
    /** chiave del modello (promemoria, compleanno, ci_manchi…) o "libero" */
    templateKey: text("template_key").notNull(),
    /** a cosa si riferisce (id appuntamento, pacchetto, buono, anno del compleanno…) */
    ref: text("ref"),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    sentAt: ts("sent_at").notNull().defaultNow(),
  },
  (t) => [index("message_log_client_idx").on(t.clientId, t.templateKey), index("message_log_sent_idx").on(t.sentAt)],
);

/** Storico mensile dei report di Treatwell (solo le prenotazioni arrivate da lì, prima del gestionale).
    Non sono visite di clienti: servono solo a vedere come andava Treatwell mese per mese. */
export const treatwellMonths = pgTable("treatwell_months", {
  /** mese nel formato 2026-07 */
  month: text("month").primaryKey(),
  totalCents: integer("total_cents").notNull().default(0),
  /** servizi del report: nome com'è scritto su Treatwell, quante volte, incasso */
  services: jsonb("services").$type<{ name: string; n: number; cents: number }[]>().notNull().default([]),
  /** incasso per canale: Treatwell (marketplace), Widget Treatwell (sito/Instagram), vendite dirette */
  marketplaceCents: integer("marketplace_cents").notNull().default(0),
  widgetCents: integer("widget_cents").notNull().default(0),
  directCents: integer("direct_cents").notNull().default(0),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});

export type Client = typeof clients.$inferSelect;
export type Visit = typeof visits.$inferSelect;
export type Treatment = typeof treatments.$inferSelect;
export type Staff = typeof staff.$inferSelect;
export type GiftVoucher = typeof giftVouchers.$inferSelect;
export type Package = typeof packages.$inferSelect;
export type LoyaltyCard = typeof loyaltyCards.$inferSelect;
export type MessageTemplate = typeof messageTemplates.$inferSelect;
export type User = typeof users.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
