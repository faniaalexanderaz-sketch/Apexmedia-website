import "server-only";
import { and, asc, desc, eq, gte, isNull, lt, or, sql, type SQL } from "drizzle-orm";
import { getDb, type Db } from "@/db";
import {
  activityLog,
  attachments,
  clients,
  giftVouchers,
  loyaltyCards,
  messageTemplates,
  packages,
  settings,
  staff,
  treatments,
  treatwellMonths,
  users,
  visits,
} from "@/db/schema";
import { searchTerms } from "@/lib/search";
import { addDays, dayStart, isoDay, monthStart, romeToday } from "./dates";

/* Tutte le letture dal database passano da qui. */

export function rowsOf<T>(r: unknown): T[] {
  const x = r as { rows?: T[] };
  return (x.rows ?? (r as T[])) as T[];
}

/* ---------- Dati di riferimento (listino, operatrici, impostazioni) ---------- */

export type RefData = {
  treatments: { id: string; nameZh: string; nameIt: string; category: string; durationMin: number; priceCents: number; active: boolean; sortOrder: number }[];
  staff: { id: string; name: string; color: string; active: boolean; sortOrder: number }[];
  recontactDays: number;
  centerName: string;
  /** modelli dei messaggi WhatsApp (per i tasti "Manda su WhatsApp" ovunque) */
  templates: { key: string; bodyIt: string; bodyZh: string; labelZh: string; labelIt: string; isPromo: boolean }[];
};

export async function getSetting<T>(db: Db, key: string, fallback: T): Promise<T> {
  const [row] = await db.select().from(settings).where(eq(settings.key, key));
  return (row?.value as T) ?? fallback;
}

export async function getRefData(): Promise<RefData> {
  const db = await getDb();
  const [tr, st, recontactDays, centerName, tpl] = await Promise.all([
    db.select().from(treatments).orderBy(asc(treatments.sortOrder), asc(treatments.nameIt)),
    db.select().from(staff).orderBy(asc(staff.sortOrder), asc(staff.name)),
    getSetting(db, "recontact_days", 45),
    getSetting(db, "center_name", "Essenza d'Oriente"),
    db.select().from(messageTemplates).orderBy(asc(messageTemplates.key)),
  ]);
  return {
    treatments: tr.map(({ createdAt: _c, ...t }) => t),
    staff: st.map(({ createdAt: _c, ...s }) => s),
    recontactDays: Number(recontactDays) || 45,
    centerName: String(centerName),
    templates: tpl.map(({ key, bodyIt, bodyZh, labelZh, labelIt, isPromo }) => ({ key, bodyIt, bodyZh, labelZh, labelIt, isPromo })),
  };
}

export async function getTemplates() {
  const db = await getDb();
  return db.select().from(messageTemplates).orderBy(asc(messageTemplates.key));
}

/* ---------- Clienti ---------- */

export type ClientRow = {
  id: string;
  firstName: string;
  lastName: string;
  phoneE164: string | null;
  email: string | null;
  birthDate: string | null;
  source: string | null;
  tags: string[];
  marketingConsent: boolean;
  preferredStaffId: string | null;
  createdAt: string;
  archivedAt: string | null;
  lastVisit: string | null;
  visitCount: number;
  totalCents: number;
  stamps: number;
  searchText: string;
};

export type ClientFilters = {
  q?: string;
  source?: string;
  tag?: string;
  staffId?: string;
  absentDays?: number;
  birthdayThisMonth?: boolean;
  marketing?: boolean;
  archived?: boolean;
  sort?: "name" | "last" | "spent" | "visits" | "recent";
  limit?: number;
};

function searchCondition(q: string): SQL | undefined {
  const terms = searchTerms(q);
  if (!terms.length) return undefined;
  return and(...terms.map((t) => sql`${clients.searchText} LIKE ${"%" + t + "%"}`));
}

export async function listClients(f: ClientFilters = {}): Promise<ClientRow[]> {
  const db = await getDb();
  const where: SQL[] = [f.archived ? sql`c.archived_at IS NOT NULL` : sql`c.archived_at IS NULL`];
  if (f.q) {
    const terms = searchTerms(f.q);
    for (const t of terms) where.push(sql`c.search_text LIKE ${"%" + t + "%"}`);
  }
  if (f.source) where.push(sql`c.source = ${f.source}`);
  if (f.tag) where.push(sql`${f.tag} = ANY(c.tags)`);
  if (f.staffId) where.push(sql`c.preferred_staff_id = ${f.staffId}`);
  if (f.marketing) where.push(sql`c.marketing_consent = true`);
  if (f.birthdayThisMonth) {
    const { m } = romeToday();
    where.push(sql`c.birth_mmdd BETWEEN ${m * 100} AND ${m * 100 + 31}`);
  }
  if (f.absentDays) where.push(sql`v.last_visit < ${addDays(new Date(), -f.absentDays).toISOString()}`);
  const order =
    f.sort === "last"
      ? sql`v.last_visit DESC NULLS LAST`
      : f.sort === "spent"
        ? sql`COALESCE(v.total, 0) DESC`
        : f.sort === "visits"
          ? sql`COALESCE(v.n, 0) DESC`
          : f.sort === "recent"
            ? sql`c.created_at DESC`
            : sql`lower(c.last_name) ASC, lower(c.first_name) ASC`;
  const res = await db.execute(sql`
    SELECT c.id, c.first_name AS "firstName", c.last_name AS "lastName", c.phone_e164 AS "phoneE164", c.email,
           c.birth_date::text AS "birthDate", c.source, c.tags, c.marketing_consent AS "marketingConsent",
           c.preferred_staff_id AS "preferredStaffId", c.created_at AS "createdAt", c.archived_at AS "archivedAt",
           v.last_visit AS "lastVisit", COALESCE(v.n, 0)::int AS "visitCount", COALESCE(v.total, 0)::int AS "totalCents",
           COALESCE(l.stamps, 0)::int AS stamps, c.search_text AS "searchText"
    FROM clients c
    LEFT JOIN (
      SELECT client_id, MAX(date_time) AS last_visit, COUNT(*) AS n, SUM(price_paid_cents) AS total
      FROM visits WHERE status = 'completata' GROUP BY client_id
    ) v ON v.client_id = c.id
    LEFT JOIN LATERAL (
      SELECT stamps FROM loyalty_cards lc WHERE lc.client_id = c.id AND lc.completed_at IS NULL ORDER BY lc.started_at DESC LIMIT 1
    ) l ON true
    WHERE ${sql.join(where, sql` AND `)}
    ORDER BY ${order}
    LIMIT ${f.limit ?? 1000}
  `);
  return rowsOf<ClientRow>(res).map(normalizeDates);
}

function normalizeDates<T extends Record<string, unknown>>(r: T): T {
  const out: Record<string, unknown> = { ...r };
  for (const [k, v] of Object.entries(out)) if (v instanceof Date) out[k] = v.toISOString();
  return out as T;
}

/** Ricerca veloce: clienti (nome, telefono, email, note, tag) e codici dei buoni. */
export async function quickSearch(q: string) {
  const db = await getDb();
  const cond = searchCondition(q);
  const code = q.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const [cl, vo] = await Promise.all([
    cond
      ? db
          .select({ id: clients.id, firstName: clients.firstName, lastName: clients.lastName, phoneE164: clients.phoneE164, archivedAt: clients.archivedAt })
          .from(clients)
          .where(and(cond, isNull(clients.archivedAt)))
          .orderBy(asc(clients.lastName), asc(clients.firstName))
          .limit(8)
      : Promise.resolve([]),
    code.length >= 3
      ? db
          .select({ id: giftVouchers.id, code: giftVouchers.code, valueCents: giftVouchers.valueCents, description: giftVouchers.description, beneficiaryName: giftVouchers.beneficiaryName, redeemedAt: giftVouchers.redeemedAt, expiresAt: giftVouchers.expiresAt })
          .from(giftVouchers)
          .where(sql`${giftVouchers.code} LIKE ${code + "%"}`)
          .limit(4)
      : Promise.resolve([]),
  ]);
  return { clients: cl, vouchers: vo };
}

export async function findClientByPhone(e164: string) {
  const db = await getDb();
  const [c] = await db.select().from(clients).where(eq(clients.phoneE164, e164)).limit(1);
  return c ?? null;
}

export async function getClientCard(id: string) {
  const db = await getDb();
  const [client] = await db.select().from(clients).where(eq(clients.id, id));
  if (!client) return null;
  const [vis, pk, cards, vBought, vReceived, files] = await Promise.all([
    db
      .select({
        id: visits.id,
        dateTime: visits.dateTime,
        treatmentId: visits.treatmentId,
        staffId: visits.staffId,
        priceListCents: visits.priceListCents,
        pricePaidCents: visits.pricePaidCents,
        paymentMethod: visits.paymentMethod,
        status: visits.status,
        notes: visits.notes,
      })
      .from(visits)
      .where(eq(visits.clientId, id))
      .orderBy(desc(visits.dateTime)),
    db.select().from(packages).where(eq(packages.clientId, id)).orderBy(desc(packages.purchasedAt)),
    db.select().from(loyaltyCards).where(eq(loyaltyCards.clientId, id)).orderBy(desc(loyaltyCards.startedAt)),
    db.select().from(giftVouchers).where(eq(giftVouchers.buyerClientId, id)).orderBy(desc(giftVouchers.issuedAt)),
    db.select().from(giftVouchers).where(eq(giftVouchers.beneficiaryClientId, id)).orderBy(desc(giftVouchers.issuedAt)),
    db.select().from(attachments).where(eq(attachments.clientId, id)).orderBy(desc(attachments.createdAt)),
  ]);
  const done = vis.filter((v) => v.status === "completata");
  const total = done.reduce((s, v) => s + v.pricePaidCents, 0);
  const count = (key: "treatmentId" | "staffId") => {
    const m = new Map<string, number>();
    for (const v of done) if (v[key]) m.set(v[key]!, (m.get(v[key]!) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  };
  return {
    client,
    visits: vis,
    packages: pk,
    card: cards.find((c) => !c.completedAt) ?? null,
    completedCards: cards.filter((c) => c.completedAt).length,
    vouchersBought: vBought,
    vouchersReceived: vReceived,
    files,
    summary: {
      visits: done.length,
      noShows: vis.filter((v) => v.status === "no_show").length,
      totalCents: total,
      avgCents: done.length ? Math.round(total / done.length) : 0,
      lastVisit: done[0]?.dateTime ?? null,
      favTreatmentId: count("treatmentId"),
      favStaffId: count("staffId"),
    },
  };
}

export async function getClientLog(id: string) {
  const db = await getDb();
  return db
    .select({ id: activityLog.id, action: activityLog.action, entity: activityLog.entity, diff: activityLog.diff, createdAt: activityLog.createdAt, userName: users.name })
    .from(activityLog)
    .leftJoin(users, eq(users.id, activityLog.userId))
    .where(or(and(eq(activityLog.entity, "client"), eq(activityLog.entityId, id)), sql`${activityLog.diff}->>'clientId' = ${id}`))
    .orderBy(desc(activityLog.createdAt))
    .limit(100);
}

export async function allTags(): Promise<string[]> {
  const db = await getDb();
  const res = await db.execute(sql`SELECT DISTINCT unnest(tags) AS tag FROM clients WHERE archived_at IS NULL ORDER BY 1`);
  return rowsOf<{ tag: string }>(res).map((r) => r.tag);
}

/* ---------- Visite ---------- */

export type VisitRow = {
  id: string;
  dateTime: string;
  clientId: string;
  firstName: string;
  lastName: string;
  treatmentId: string | null;
  staffId: string | null;
  pricePaidCents: number;
  priceListCents: number;
  paymentMethod: string;
  status: string;
  notes: string | null;
};

export async function visitsBetween(from: Date, to: Date, staffId?: string, limit = 2000): Promise<VisitRow[]> {
  const db = await getDb();
  const rows = await db
    .select({
      id: visits.id,
      dateTime: visits.dateTime,
      clientId: visits.clientId,
      firstName: clients.firstName,
      lastName: clients.lastName,
      treatmentId: visits.treatmentId,
      staffId: visits.staffId,
      pricePaidCents: visits.pricePaidCents,
      priceListCents: visits.priceListCents,
      paymentMethod: visits.paymentMethod,
      status: visits.status,
      notes: visits.notes,
    })
    .from(visits)
    .innerJoin(clients, eq(clients.id, visits.clientId))
    .where(and(gte(visits.dateTime, from), lt(visits.dateTime, to), staffId ? eq(visits.staffId, staffId) : undefined))
    .orderBy(asc(visits.dateTime))
    .limit(limit);
  return rows.map((r) => ({ ...r, dateTime: r.dateTime.toISOString() }));
}

export async function latestVisits(n = 10): Promise<VisitRow[]> {
  const db = await getDb();
  const rows = await db
    .select({
      id: visits.id,
      dateTime: visits.dateTime,
      clientId: visits.clientId,
      firstName: clients.firstName,
      lastName: clients.lastName,
      treatmentId: visits.treatmentId,
      staffId: visits.staffId,
      pricePaidCents: visits.pricePaidCents,
      priceListCents: visits.priceListCents,
      paymentMethod: visits.paymentMethod,
      status: visits.status,
      notes: visits.notes,
    })
    .from(visits)
    .innerJoin(clients, eq(clients.id, visits.clientId))
    .orderBy(desc(visits.dateTime))
    .limit(n);
  return rows.map((r) => ({ ...r, dateTime: r.dateTime.toISOString() }));
}

/* ---------- Home ---------- */

export async function homeData() {
  const db = await getDb();
  const now = new Date();
  const m0 = monthStart(0);
  const m1 = monthStart(-1);
  // stesso periodo del mese scorso (dal 1° allo stesso giorno)
  const elapsed = now.getTime() - m0.getTime();
  const m1Same = new Date(Math.min(m1.getTime() + elapsed, m0.getTime()));

  const kpiQ = db.execute(sql`
    SELECT
      COUNT(*) FILTER (WHERE status = 'completata' AND date_time >= ${m0.toISOString()})::int AS "visitsNow",
      COUNT(*) FILTER (WHERE status = 'completata' AND date_time >= ${m1.toISOString()} AND date_time < ${m1Same.toISOString()})::int AS "visitsPrev",
      COALESCE(SUM(price_paid_cents) FILTER (WHERE status = 'completata' AND date_time >= ${m0.toISOString()}), 0)::int AS "revenueNow",
      COALESCE(SUM(price_paid_cents) FILTER (WHERE status = 'completata' AND date_time >= ${m1.toISOString()} AND date_time < ${m1Same.toISOString()}), 0)::int AS "revenuePrev"
    FROM visits WHERE date_time >= ${m1.toISOString()}
  `);
  const newClientsQ = db.execute(sql`
    SELECT COUNT(*) FILTER (WHERE created_at >= ${m0.toISOString()})::int AS "now",
           COUNT(*) FILTER (WHERE created_at >= ${m1.toISOString()} AND created_at < ${m1Same.toISOString()})::int AS "prev"
    FROM clients WHERE archived_at IS NULL
  `);
  // clienti del periodo che erano già venuti prima del periodo
  const returningQ = (from: Date, to: Date) =>
    db.execute(sql`
      SELECT COUNT(DISTINCT v.client_id)::int AS total,
             COUNT(DISTINCT v.client_id) FILTER (WHERE EXISTS (
               SELECT 1 FROM visits p WHERE p.client_id = v.client_id AND p.status = 'completata' AND p.date_time < ${from.toISOString()}
             ))::int AS returning
      FROM visits v WHERE v.status = 'completata' AND v.date_time >= ${from.toISOString()} AND v.date_time < ${to.toISOString()}
    `);

  const [kpi, nc, retNow, retPrev, latest] = await Promise.all([kpiQ, newClientsQ, returningQ(m0, addDays(now, 1)), returningQ(m1, m1Same), latestVisits(8)]);
  const k = rowsOf<{ visitsNow: number; visitsPrev: number; revenueNow: number; revenuePrev: number }>(kpi)[0];
  const n = rowsOf<{ now: number; prev: number }>(nc)[0];
  const rn = rowsOf<{ total: number; returning: number }>(retNow)[0];
  const rp = rowsOf<{ total: number; returning: number }>(retPrev)[0];

  return {
    kpi: {
      visits: [k.visitsNow, k.visitsPrev] as const,
      newClients: [n.now, n.prev] as const,
      revenue: [k.revenueNow, k.revenuePrev] as const,
      returning: [rn.total ? Math.round((rn.returning / rn.total) * 100) : 0, rp.total ? Math.round((rp.returning / rp.total) * 100) : 0] as const,
    },
    latest,
  };
}

/* ---------- Buoni e fedeltà ---------- */

export async function listVouchers(q?: string) {
  const db = await getDb();
  const code = (q ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const buyer = sql<string | null>`(SELECT first_name || ' ' || last_name FROM clients WHERE clients.id = ${giftVouchers.buyerClientId})`;
  return db
    .select({
      id: giftVouchers.id,
      code: giftVouchers.code,
      valueCents: giftVouchers.valueCents,
      description: giftVouchers.description,
      buyerClientId: giftVouchers.buyerClientId,
      buyerName: buyer,
      beneficiaryName: giftVouchers.beneficiaryName,
      beneficiaryClientId: giftVouchers.beneficiaryClientId,
      issuedAt: giftVouchers.issuedAt,
      expiresAt: giftVouchers.expiresAt,
      redeemedAt: giftVouchers.redeemedAt,
      redeemedVisitId: giftVouchers.redeemedVisitId,
      notes: giftVouchers.notes,
      // a chi scrivere per il promemoria di scadenza: chi lo riceve se è cliente, altrimenti chi l'ha comprato
      contactPhone: sql<string | null>`COALESCE((SELECT phone_e164 FROM clients WHERE clients.id = ${giftVouchers.beneficiaryClientId}), (SELECT phone_e164 FROM clients WHERE clients.id = ${giftVouchers.buyerClientId}))`,
      contactFirstName: sql<string | null>`COALESCE((SELECT first_name FROM clients WHERE clients.id = ${giftVouchers.beneficiaryClientId}), (SELECT first_name FROM clients WHERE clients.id = ${giftVouchers.buyerClientId}))`,
    })
    .from(giftVouchers)
    .where(code ? sql`${giftVouchers.code} LIKE ${"%" + code + "%"} OR lower(${giftVouchers.beneficiaryName}) LIKE ${"%" + (q ?? "").toLowerCase() + "%"}` : undefined)
    .orderBy(desc(giftVouchers.issuedAt))
    .limit(500);
}

export async function activeLoyaltyCards() {
  const db = await getDb();
  return db
    .select({ id: loyaltyCards.id, clientId: loyaltyCards.clientId, stamps: loyaltyCards.stamps, startedAt: loyaltyCards.startedAt, reward7RedeemedAt: loyaltyCards.reward7RedeemedAt, firstName: clients.firstName, lastName: clients.lastName, phoneE164: clients.phoneE164 })
    .from(loyaltyCards)
    .innerJoin(clients, eq(clients.id, loyaltyCards.clientId))
    .where(and(isNull(loyaltyCards.completedAt), isNull(clients.archivedAt), sql`${loyaltyCards.stamps} > 0`))
    .orderBy(desc(loyaltyCards.stamps), asc(clients.lastName));
}

/** Pacchetti con sedute ancora da usare, di tutti i clienti */
export async function openPackages() {
  const db = await getDb();
  return db
    .select({ id: packages.id, clientId: packages.clientId, name: packages.name, sessionsTotal: packages.sessionsTotal, sessionsUsed: packages.sessionsUsed, expiresAt: packages.expiresAt, purchasedAt: packages.purchasedAt, firstName: clients.firstName, lastName: clients.lastName })
    .from(packages)
    .innerJoin(clients, eq(clients.id, packages.clientId))
    .where(and(sql`${packages.sessionsUsed} < ${packages.sessionsTotal}`, isNull(clients.archivedAt)))
    .orderBy(asc(packages.expiresAt), asc(clients.lastName));
}

export async function activePackagesForClient(clientId: string) {
  const db = await getDb();
  return db
    .select()
    .from(packages)
    .where(and(eq(packages.clientId, clientId), sql`${packages.sessionsUsed} < ${packages.sessionsTotal}`, or(isNull(packages.expiresAt), gte(packages.expiresAt, isoDay(new Date())))));
}

/* ---------- Statistiche ---------- */

export async function statsData(from: Date, to: Date) {
  const db = await getDb();
  const F = from.toISOString();
  const TT = to.toISOString();
  const [byMonth, byTreatment, bySource, noShow, top, retention, totals] = await Promise.all([
    db.execute(sql`
      SELECT to_char(date_trunc('month', date_time AT TIME ZONE 'Europe/Rome'), 'YYYY-MM') AS month,
             COALESCE(SUM(price_paid_cents), 0)::int AS cents, COUNT(*)::int AS visits
      FROM visits WHERE status = 'completata' AND date_time >= ${monthStart(-11).toISOString()}
      GROUP BY 1 ORDER BY 1
    `),
    db.execute(sql`
      SELECT v.treatment_id AS "treatmentId", COUNT(*)::int AS n, COALESCE(SUM(v.price_paid_cents), 0)::int AS cents
      FROM visits v WHERE v.status = 'completata' AND v.date_time >= ${F} AND v.date_time < ${TT}
      GROUP BY 1 ORDER BY n DESC
    `),
    db.execute(sql`
      SELECT COALESCE(source, 'altro') AS source, COUNT(*)::int AS n
      FROM clients WHERE created_at >= ${F} AND created_at < ${TT}
      GROUP BY 1 ORDER BY n DESC
    `),
    db.execute(sql`
      SELECT COUNT(*) FILTER (WHERE status = 'no_show')::int AS "noShow", COUNT(*)::int AS total
      FROM visits WHERE date_time >= ${F} AND date_time < ${TT} AND status IN ('completata', 'no_show')
    `),
    db.execute(sql`
      SELECT c.id, c.first_name AS "firstName", c.last_name AS "lastName", SUM(v.price_paid_cents)::int AS cents, COUNT(*)::int AS n
      FROM visits v JOIN clients c ON c.id = v.client_id
      WHERE v.status = 'completata' AND v.date_time >= ${F} AND v.date_time < ${TT} AND c.archived_at IS NULL
      GROUP BY c.id ORDER BY cents DESC LIMIT 20
    `),
    // clienti con la prima visita nel periodo (e almeno 60 giorni fa): quanti sono tornati entro 60 giorni
    db.execute(sql`
      WITH first AS (
        SELECT client_id, MIN(date_time) AS first_at FROM visits WHERE status = 'completata' GROUP BY client_id
      )
      SELECT COUNT(*)::int AS total,
             COUNT(*) FILTER (WHERE EXISTS (
               SELECT 1 FROM visits v WHERE v.client_id = f.client_id AND v.status = 'completata'
                 AND v.date_time > f.first_at AND v.date_time <= f.first_at + interval '60 days'
             ))::int AS returned
      FROM first f
      WHERE f.first_at >= ${F} AND f.first_at < ${TT} AND f.first_at <= now() - interval '60 days'
    `),
    db.execute(sql`
      SELECT COALESCE(SUM(price_paid_cents), 0)::int AS cents, COUNT(*)::int AS visits, COUNT(DISTINCT client_id)::int AS clients
      FROM visits WHERE status = 'completata' AND date_time >= ${F} AND date_time < ${TT}
    `),
  ]);
  const tt = rowsOf<{ cents: number; visits: number; clients: number }>(totals)[0];
  const ns = rowsOf<{ noShow: number; total: number }>(noShow)[0];
  const rt = rowsOf<{ total: number; returned: number }>(retention)[0];
  return {
    byMonth: rowsOf<{ month: string; cents: number; visits: number }>(byMonth),
    byTreatment: rowsOf<{ treatmentId: string | null; n: number; cents: number }>(byTreatment),
    bySource: rowsOf<{ source: string; n: number }>(bySource),
    noShow: { count: ns.noShow, total: ns.total, pct: ns.total ? Math.round((ns.noShow / ns.total) * 1000) / 10 : 0 },
    retention: { total: rt.total, returned: rt.returned, pct: rt.total ? Math.round((rt.returned / rt.total) * 100) : 0 },
    top: rowsOf<{ id: string; firstName: string; lastName: string; cents: number; n: number }>(top),
    totals: { cents: tt.cents, visits: tt.visits, clients: tt.clients, avgCents: tt.visits ? Math.round(tt.cents / tt.visits) : 0 },
  };
}

export async function listUsers() {
  const db = await getDb();
  const rows = await db.select({ id: users.id, name: users.name, email: users.email, role: users.role, active: users.active, createdAt: users.createdAt }).from(users).orderBy(asc(users.createdAt));
  const pk = rowsOf<{ userId: string; n: number }>(await db.execute(sql`SELECT user_id AS "userId", COUNT(*)::int AS n FROM passkeys GROUP BY user_id`));
  return rows.map((u) => ({ ...u, passkeys: pk.find((p) => p.userId === u.id)?.n ?? 0 }));
}

/* ---------- Compleanni e regali ---------- */

export type BirthdayRow = {
  id: string;
  firstName: string;
  lastName: string;
  phoneE164: string | null;
  birthDate: string;
  mmdd: number;
  marketingConsent: boolean;
  lastVisit: string | null;
  visitCount: number;
  /** regalo del compleanno nell'anno indicato e in quello dopo */
  giftStatus: string | null;
  giftNote: string | null;
  giftStatusNext: string | null;
  giftNoteNext: string | null;
};

/** Tutti i clienti con il compleanno, con lo stato del regalo dell'anno indicato. */
export async function birthdaysForYear(year: number): Promise<BirthdayRow[]> {
  if (!Number.isInteger(year)) return [];
  const db = await getDb();
  const res = await db.execute(sql`
    SELECT c.id, c.first_name AS "firstName", c.last_name AS "lastName", c.phone_e164 AS "phoneE164",
           c.birth_date::text AS "birthDate", c.birth_mmdd AS "mmdd", c.marketing_consent AS "marketingConsent",
           v.last_visit AS "lastVisit", COALESCE(v.n, 0)::int AS "visitCount",
           g.status AS "giftStatus", g.note AS "giftNote", g1.status AS "giftStatusNext", g1.note AS "giftNoteNext"
    FROM clients c
    LEFT JOIN (SELECT client_id, MAX(date_time) AS last_visit, COUNT(*) AS n FROM visits WHERE status = 'completata' GROUP BY client_id) v ON v.client_id = c.id
    LEFT JOIN birthday_gifts g ON g.client_id = c.id AND g.year = ${year}::int
    LEFT JOIN birthday_gifts g1 ON g1.client_id = c.id AND g1.year = ${year + 1}::int
    WHERE c.archived_at IS NULL AND c.birth_mmdd IS NOT NULL
    ORDER BY c.birth_mmdd, c.first_name
  `);
  return rowsOf<BirthdayRow & { lastVisit: Date | string | null }>(res).map((r) => ({ ...r, lastVisit: r.lastVisit ? new Date(r.lastVisit).toISOString() : null }));
}

/** Quanti clienti attivi non hanno ancora la data di nascita. */
export async function clientsWithoutBirthday(): Promise<number> {
  const db = await getDb();
  const r = rowsOf<{ n: number }>(await db.execute(sql`SELECT COUNT(*)::int AS n FROM clients WHERE archived_at IS NULL AND birth_mmdd IS NULL`));
  return r[0]?.n ?? 0;
}

/* ---------- Appuntamenti ---------- */

export type AppointmentRow = {
  id: string;
  clientId: string;
  firstName: string;
  lastName: string;
  phoneE164: string | null;
  marketingConsent: boolean;
  startsAt: string;
  durationMin: number;
  treatmentId: string | null;
  staffId: string | null;
  status: string;
  notes: string | null;
  reminderSentAt: string | null;
  visitId: string | null;
};

export async function appointmentsBetween(from: Date, to: Date, opts: { clientId?: string; withCancelled?: boolean } = {}): Promise<AppointmentRow[]> {
  const db = await getDb();
  const r = await db.execute(sql`
    SELECT a.id, a.client_id AS "clientId", c.first_name AS "firstName", c.last_name AS "lastName", c.phone_e164 AS "phoneE164",
           c.marketing_consent AS "marketingConsent", a.starts_at AS "startsAt", a.duration_min AS "durationMin",
           a.treatment_id AS "treatmentId", a.staff_id AS "staffId", a.status, a.notes, a.reminder_sent_at AS "reminderSentAt", a.visit_id AS "visitId"
    FROM appointments a JOIN clients c ON c.id = a.client_id
    WHERE a.starts_at >= ${from.toISOString()} AND a.starts_at < ${to.toISOString()}
      ${opts.clientId ? sql`AND a.client_id = ${opts.clientId}` : sql``}
      ${opts.withCancelled ? sql`` : sql`AND a.status <> 'annullato'`}
    ORDER BY a.starts_at
    LIMIT 1000
  `);
  return rowsOf<AppointmentRow>(r).map((x) => ({
    ...x,
    startsAt: new Date(x.startsAt).toISOString(),
    reminderSentAt: x.reminderSentAt ? new Date(x.reminderSentAt).toISOString() : null,
  }));
}

/** Prossimi appuntamenti di un cliente (scheda cliente) */
export async function nextAppointmentsForClient(clientId: string) {
  const { y, m, d } = romeToday();
  const from = dayStart(`${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
  return appointmentsBetween(from, addDays(from, 366), { clientId });
}

/* ---------- Messaggi WhatsApp pronti ---------- */

export type MsgRow = {
  clientId: string;
  firstName: string;
  lastName: string;
  phoneE164: string | null;
  marketingConsent: boolean;
  /** a cosa si riferisce il messaggio (per "già mandato") */
  ref: string;
  sent: boolean;
  /** dati per il testo e per la riga */
  date?: string | null;
  time?: string | null;
  code?: string | null;
  pkg?: string | null;
  left?: number | null;
  days?: number | null;
  visits?: number | null;
  treatmentId?: string | null;
};

export type MsgList = { key: string; template: string; rows: MsgRow[] };

/** Le liste della pagina Messaggi: chi scrivere oggi e con quale messaggio. */
export async function messagesData(recontactDays: number): Promise<MsgList[]> {
  const db = await getDb();
  const { y, m, d } = romeToday();
  const todayIso = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const t0 = dayStart(todayIso);
  const t1 = addDays(t0, 1);
  const t2 = addDays(t0, 2);
  const todayMmdd = m * 100 + d;
  const in7 = addDays(t0, 7);
  const endMmdd = Number(isoDay(in7).slice(5, 7)) * 100 + Number(isoDay(in7).slice(8, 10));
  const bCond = endMmdd >= todayMmdd ? sql`c.birth_mmdd BETWEEN ${todayMmdd} AND ${endMmdd}` : sql`(c.birth_mmdd >= ${todayMmdd} OR c.birth_mmdd <= ${endMmdd})`;
  const C = sql`c.id AS "clientId", c.first_name AS "firstName", c.last_name AS "lastName", c.phone_e164 AS "phoneE164", c.marketing_consent AS "marketingConsent"`;
  const in30 = isoDay(addDays(t0, 30));

  const [log, tomorrow, birthdays, vouchers, pkgExp, pkgLow, visitStats, thanks] = await Promise.all([
    db.execute(sql`SELECT client_id AS "clientId", template_key AS "key", ref FROM message_log WHERE sent_at >= ${addDays(t0, -400).toISOString()}`),
    db.execute(sql`
      SELECT ${C}, a.id AS ref, a.starts_at AS "startsAt", a.treatment_id AS "treatmentId", a.reminder_sent_at AS "reminderSentAt"
      FROM appointments a JOIN clients c ON c.id = a.client_id
      WHERE a.status = 'prenotato' AND a.starts_at >= ${t1.toISOString()} AND a.starts_at < ${t2.toISOString()} AND c.archived_at IS NULL
      ORDER BY a.starts_at`),
    db.execute(sql`
      SELECT ${C}, c.birth_date::text AS "birthDate", c.birth_mmdd AS mmdd
      FROM clients c WHERE c.archived_at IS NULL AND c.birth_mmdd IS NOT NULL AND ${bCond}
      ORDER BY CASE WHEN c.birth_mmdd >= ${todayMmdd} THEN 0 ELSE 1 END, c.birth_mmdd`),
    db.execute(sql`
      SELECT ${C}, v.id AS ref, v.code, v.expires_at::text AS "date"
      FROM gift_vouchers v JOIN clients c ON c.id = COALESCE(v.beneficiary_client_id, v.buyer_client_id)
      WHERE v.redeemed_at IS NULL AND v.expires_at >= ${todayIso} AND v.expires_at <= ${in30} AND c.archived_at IS NULL
      ORDER BY v.expires_at`),
    db.execute(sql`
      SELECT ${C}, p.id AS ref, p.name AS pkg, p.expires_at::text AS "date", (p.sessions_total - p.sessions_used)::int AS "left"
      FROM packages p JOIN clients c ON c.id = p.client_id
      WHERE p.sessions_used < p.sessions_total AND p.expires_at >= ${todayIso} AND p.expires_at <= ${in30} AND c.archived_at IS NULL
      ORDER BY p.expires_at`),
    db.execute(sql`
      SELECT ${C}, p.id AS ref, p.name AS pkg, p.expires_at::text AS "date", (p.sessions_total - p.sessions_used)::int AS "left"
      FROM packages p JOIN clients c ON c.id = p.client_id
      WHERE p.sessions_used < p.sessions_total AND p.sessions_total - p.sessions_used <= 2 AND p.sessions_total >= 3
        AND (p.expires_at IS NULL OR p.expires_at > ${in30}) AND c.archived_at IS NULL
      ORDER BY (p.sessions_total - p.sessions_used), c.first_name`),
    // ultima visita, numero di visite e intervallo medio fra una visita e l'altra
    db.execute(sql`
      SELECT ${C}, s.last_visit AS "lastVisit", s.n::int AS visits,
             CASE WHEN s.n > 1 THEN EXTRACT(EPOCH FROM (s.last_visit - s.first_visit)) / 86400 / (s.n - 1) ELSE NULL END AS "avgGap"
      FROM clients c
      JOIN (SELECT client_id, MAX(date_time) AS last_visit, MIN(date_time) AS first_visit, COUNT(*) AS n FROM visits WHERE status = 'completata' GROUP BY client_id) s ON s.client_id = c.id
      WHERE c.archived_at IS NULL AND s.last_visit < ${addDays(t0, -21).toISOString()}
        AND NOT EXISTS (SELECT 1 FROM appointments a WHERE a.client_id = c.id AND a.status = 'prenotato' AND a.starts_at >= ${t0.toISOString()})
      ORDER BY s.n DESC, s.last_visit DESC
      LIMIT 400`),
    db.execute(sql`
      SELECT ${C}, v.id AS ref, v.date_time AS "dateTime", v.treatment_id AS "treatmentId"
      FROM visits v JOIN clients c ON c.id = v.client_id
      WHERE v.status = 'completata' AND v.date_time >= ${addDays(t0, -1).toISOString()} AND v.date_time < ${t1.toISOString()} AND c.archived_at IS NULL
      ORDER BY v.date_time DESC`),
  ]);

  const sentSet = new Set(rowsOf<{ clientId: string; key: string; ref: string | null }>(log).map((l) => `${l.clientId}|${l.key}|${l.ref ?? ""}`));
  const was = (clientId: string, key: string, ref: string) => sentSet.has(`${clientId}|${key}|${ref}`);
  type Base = { clientId: string; firstName: string; lastName: string; phoneE164: string | null; marketingConsent: boolean };
  const base = (r: Base) => ({ clientId: r.clientId, firstName: r.firstName, lastName: r.lastName, phoneE164: r.phoneE164, marketingConsent: r.marketingConsent });
  const fmtRomeTime = (x: string | Date) => new Intl.DateTimeFormat("it-IT", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" }).format(new Date(x));
  const daysAgo = (x: string | Date) => Math.floor((t0.getTime() - new Date(x).getTime()) / 86_400_000) + 1;

  const lists: MsgList[] = [];

  lists.push({
    key: "promemoria",
    template: "promemoria",
    rows: rowsOf<Base & { ref: string; startsAt: string; treatmentId: string | null; reminderSentAt: string | null }>(tomorrow).map((r) => ({
      ...base(r),
      ref: r.ref,
      sent: !!r.reminderSentAt || was(r.clientId, "promemoria", r.ref),
      date: isoDay(new Date(r.startsAt)),
      time: fmtRomeTime(r.startsAt),
      treatmentId: r.treatmentId,
    })),
  });

  lists.push({
    key: "compleanno",
    template: "compleanno",
    rows: rowsOf<Base & { birthDate: string; mmdd: number }>(birthdays).map((r) => {
      const year = r.mmdd >= todayMmdd ? y : y + 1;
      return { ...base(r), ref: String(year), sent: was(r.clientId, "compleanno", String(year)), date: `${year}-${String(Math.floor(r.mmdd / 100)).padStart(2, "0")}-${String(r.mmdd % 100).padStart(2, "0")}`, days: r.mmdd === todayMmdd ? 0 : null };
    }),
  });

  // clienti a rischio: venivano spesso (3+ visite) e ora sono in ritardo rispetto al loro solito
  // da richiamare: non vengono da più di N giorni (impostazione), tutti gli altri
  const stats = rowsOf<Base & { lastVisit: string; visits: number; avgGap: number | string | null }>(visitStats);
  const risk: MsgRow[] = [];
  const recall: MsgRow[] = [];
  for (const r of stats) {
    const days = daysAgo(r.lastVisit);
    const gap = r.avgGap === null ? null : Number(r.avgGap);
    const ref = isoDay(new Date(r.lastVisit));
    if (r.visits >= 3 && gap !== null && days > Math.max(21, gap * 2)) {
      risk.push({ ...base(r), ref, sent: was(r.clientId, "ci_manchi", ref) || was(r.clientId, "richiamo", ref), days, visits: r.visits, date: ref });
    } else if (days > recontactDays) {
      recall.push({ ...base(r), ref, sent: was(r.clientId, "richiamo", ref) || was(r.clientId, "ci_manchi", ref), days, visits: r.visits, date: ref });
    }
  }
  lists.push({ key: "rischio", template: "ci_manchi", rows: risk.slice(0, 60) });
  lists.push({ key: "richiamo", template: "richiamo", rows: recall.slice(0, 60) });

  lists.push({
    key: "pacchetto_finito",
    template: "pacchetto_finito",
    rows: rowsOf<Base & { ref: string; pkg: string; date: string | null; left: number }>(pkgLow).map((r) => ({ ...base(r), ref: r.ref, sent: was(r.clientId, "pacchetto_finito", r.ref), pkg: r.pkg, left: r.left, date: r.date })),
  });
  lists.push({
    key: "pacchetto_scadenza",
    template: "pacchetto_scadenza",
    rows: rowsOf<Base & { ref: string; pkg: string; date: string; left: number }>(pkgExp).map((r) => ({ ...base(r), ref: r.ref, sent: was(r.clientId, "pacchetto_scadenza", r.ref), pkg: r.pkg, left: r.left, date: r.date })),
  });
  lists.push({
    key: "buono_scadenza",
    template: "buono_scadenza",
    rows: rowsOf<Base & { ref: string; code: string; date: string }>(vouchers).map((r) => ({ ...base(r), ref: r.ref, sent: was(r.clientId, "buono_scadenza", r.ref), code: r.code, date: r.date })),
  });
  lists.push({
    key: "grazie",
    template: "grazie",
    rows: rowsOf<Base & { ref: string; dateTime: string; treatmentId: string | null }>(thanks).map((r) => ({ ...base(r), ref: r.ref, sent: was(r.clientId, "grazie", r.ref), date: isoDay(new Date(r.dateTime)), time: fmtRomeTime(r.dateTime), treatmentId: r.treatmentId })),
  });
  return lists;
}

/** Storico dei report Treatwell, dal mese più recente. */
export async function treatwellHistory() {
  const db = await getDb();
  return db.select().from(treatwellMonths).orderBy(desc(treatwellMonths.month));
}
