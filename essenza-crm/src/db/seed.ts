/* =============================================================
   DATI DI PROVA — solo sviluppo e anteprima, MAI in produzione.
   Si usano in automatico quando non c'è DATABASE_URL (PGlite in memoria).
   60 clienti, visite degli ultimi 8 mesi, buoni, pacchetti e carte fedeltà.
   ============================================================= */
import { hashPassword } from "better-auth/crypto";
import { ensureBaseData } from "./base-data";
import type { Db } from "./index";
import { fromLocalInput } from "@/lib/format";
import { accounts, appointments, birthdayGifts, clients, giftVouchers, loyaltyCards, packages, staff, treatments, treatwellMonths, users, visits } from "./schema";
import { normalizePhone } from "@/lib/phone";
import { buildSearchText } from "@/lib/search";

export const DEMO_USERS = [
  { id: "u_admin", name: "Alex · Apex Media", email: "alex@apexmedia.demo", role: "admin", langMode: "it" },
  { id: "u_jenny", name: "Jenny", email: "jenny@essenza.demo", role: "titolare", langMode: "dual" },
  { id: "u_lin", name: "Lin", email: "lin@essenza.demo", role: "operatrice", langMode: "zh" },
] as const;
export const DEMO_PASSWORD = "essenza-demo-2026";

const FIRST_F = ["Giulia", "Elena", "Francesca", "Chiara", "Sara", "Valentina", "Federica", "Laura", "Paola", "Silvia", "Alessandra", "Martina", "Roberta", "Cristina", "Simona", "Monica", "Barbara", "Daniela", "Anna", "Marta", "Ilaria", "Beatrice", "Serena", "Claudia", "Lucia", "Giorgia", "Emanuela", "Nicoletta", "Patrizia", "Stefania", "Michela", "Erica", "Arianna", "Caterina", "Teresa", "Rossella", "Manuela", "Veronica", "Irene", "Noemi"];
const FIRST_M = ["Marco", "Luca", "Andrea", "Paolo", "Stefano", "Davide", "Matteo", "Riccardo", "Alberto", "Fabio", "Massimo", "Giorgio", "Roberto", "Simone", "Enrico", "Franco", "Claudio", "Lorenzo", "Pietro", "Gianluca"];
const LAST = ["Ferrero", "Bianchi", "Cavallo", "Rossi", "Rossì", "Gallo", "Bosio", "Ferraris", "Bertolotti", "Gatti", "Ricci", "Barbero", "Grassi", "Martinotti", "Lanza", "Pastorino", "Cortese", "Sacco", "Ghiglione", "Bellingeri", "Carosio", "Re", "Merlo", "Fornaro", "Robotti", "Zanoni", "Morando", "Canepa", "Vaccari", "Moretti", "Colombo", "Fontana", "Marchetti", "Peretti", "Torre", "Accornero", "Bovone", "Daglio", "Repetto", "Scotti"];
const PREFS = [
  "Pressione media, olio di mandorla. Preferisce musica bassa.",
  "Pressione forte sulle spalle. Stanza calda.",
  "Pressione leggera, niente oli profumati.",
  "Preferisce lavanda. Temperatura alta.",
  "Pressione decisa sulla schiena, evitare il collo.",
  "Silenzio durante il trattamento.",
  "",
  "",
];
const NOTES = ["Lavora in ospedale, orari a turni.", "Viene spesso il sabato mattina.", "Ha regalato un buono alla sorella.", "Preferisce la cabina 2.", "", "", "", ""];
const HEALTH = ["Lieve ernia lombare: evitare pressione forte in zona L4-L5.", "Pressione bassa: alzarsi con calma a fine trattamento.", "Allergia all'olio di arachidi."];
const TAGS = ["abituale", "coppia", "sportiva", "schiena", "regalo", "vip"];

const DEMO_EXTRA_TREATMENTS = [
  { nameZh: "放松按摩 60分钟", nameIt: "Massaggio rilassante 60 min", category: "massaggio", durationMin: 60, priceCents: 5500 },
  { nameZh: "深层肌肉按摩", nameIt: "Massaggio decontratturante", category: "massaggio", durationMin: 60, priceCents: 6000 },
  { nameZh: "面部护理", nameIt: "Trattamento viso", category: "viso", durationMin: 50, priceCents: 5000 },
  { nameZh: "双人按摩", nameIt: "Massaggio di coppia", category: "coppia", durationMin: 60, priceCents: 11000 },
] as const;

/** Generatore pseudo-casuale con seme fisso: i dati di prova sono sempre gli stessi. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

export async function seed(db: Db) {
  if (process.env.VERCEL_ENV === "production" || process.env.VERCEL_TARGET_ENV === "production") {
    throw new Error("Seed bloccato: non si caricano dati di prova nel database di produzione.");
  }
  const r = rng(20261218);
  const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)];
  const now = new Date();
  const DAY = 86_400_000;

  await ensureBaseData(db);
  await db.insert(treatments).values(DEMO_EXTRA_TREATMENTS.map((t, i) => ({ ...t, sortOrder: 100 + i * 10 })));
  const listino = await db.select().from(treatments);

  // Utenti di prova
  const hash = await hashPassword(DEMO_PASSWORD);
  for (const u of DEMO_USERS) {
    await db.insert(users).values({ ...u, emailVerified: true });
    await db.insert(accounts).values({ id: `acc_${u.id}`, accountId: u.id, providerId: "credential", userId: u.id, password: hash });
  }

  // Operatrici
  const team = await db
    .insert(staff)
    .values([
      { name: "Jenny", color: "#1F3D2E", sortOrder: 0 },
      { name: "Lin", color: "#A8874F", sortOrder: 10 },
      { name: "Mei", color: "#6B4E3D", sortOrder: 20 },
    ])
    .returning();

  // Clienti
  const used = new Set<string>();
  const clientRows: (typeof clients.$inferInsert)[] = [];
  for (let i = 0; i < 60; i++) {
    let first = "";
    let last = "";
    do {
      first = r() < 0.78 ? pick(FIRST_F) : pick(FIRST_M);
      last = pick(LAST);
    } while (used.has(first + last));
    used.add(first + last);
    const mobile = `3${pick(["40", "47", "48", "49", "33", "35", "39", "28", "20"])}${String(Math.floor(r() * 1e7)).padStart(7, "0")}`;
    const phoneRaw = i % 3 === 0 ? `+39 ${mobile.slice(0, 3)} ${mobile.slice(3)}` : i % 3 === 1 ? mobile : `${mobile.slice(0, 3)}-${mobile.slice(3)}`;
    const phoneE164 = normalizePhone(phoneRaw);
    // compleanni: alcuni nei prossimi 7 giorni
    let birth: Date;
    if (i < 4) {
      birth = new Date(now.getTime() + (i * 2 + 1) * DAY);
      birth.setFullYear(1965 + Math.floor(r() * 35));
    } else {
      birth = new Date(1960 + Math.floor(r() * 42), Math.floor(r() * 12), 1 + Math.floor(r() * 28), 12);
    }
    const hasBirth = i < 4 || r() < 0.8;
    // le ultime 6 schede sono clienti nuovi delle ultime settimane (KPI "nuovi clienti" realistico)
    const createdAt = i >= 54 ? new Date(now.getTime() - (2 + (i - 54) * 4) * DAY) : new Date(now.getTime() - (30 + Math.floor(r() * 220)) * DAY);
    const marketing = r() < 0.72;
    const health = r() < 0.18;
    const tags = r() < 0.4 ? [pick(TAGS)] : [];
    const notes = pick(NOTES);
    const email = r() < 0.6 ? `${first}.${last}`.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "") + pick(["@gmail.com", "@libero.it", "@outlook.it", "@hotmail.it"]) : null;
    clientRows.push({
      firstName: first,
      lastName: last,
      phoneRaw,
      phoneE164,
      email,
      birthDate: hasBirth ? iso(birth) : null,
      birthMmdd: hasBirth ? (birth.getMonth() + 1) * 100 + birth.getDate() : null,
      source: pick(["google", "google", "google", "instagram", "instagram", "facebook", "treatwell", "treatwell", "passaparola", "passaparola", "passaggio", "tiktok"]),
      preferredStaffId: r() < 0.6 ? pick(team).id : null,
      preferences: pick(PREFS) || null,
      tags,
      notes: notes || null,
      privacyConsentAt: createdAt,
      marketingConsent: marketing,
      marketingConsentAt: marketing ? createdAt : null,
      healthConsent: health,
      healthConsentAt: health ? createdAt : null,
      healthNotes: health ? pick(HEALTH) : null,
      searchText: buildSearchText({ firstName: first, lastName: last, email, phoneE164, phoneRaw, notes, tags }),
      createdAt,
      updatedAt: createdAt,
    });
  }
  const inserted = await db.insert(clients).values(clientRows).returning();

  // Visite degli ultimi 8 mesi
  const visitRows: (typeof visits.$inferInsert)[] = [];
  const completedByClient = new Map<string, number>();
  inserted.forEach((c, idx) => {
    const loyal = r();
    const count = loyal < 0.2 ? 1 : loyal < 0.55 ? 2 + Math.floor(r() * 3) : loyal < 0.85 ? 5 + Math.floor(r() * 6) : 11 + Math.floor(r() * 8);
    const fav = pick(listino);
    const start = Math.min((now.getTime() - c.createdAt.getTime()) / DAY, 240);
    // una parte dei clienti non torna da più di 45 giorni
    const lapsed = idx % 5 === 0 && start > 120;
    const end = lapsed ? 50 + Math.floor(r() * 60) : 0;
    const visitsN = start < 30 ? Math.min(count, 2) : count;
    for (let v = 0; v < visitsN; v++) {
      const daysAgo = Math.max(end, Math.floor(end + r() * Math.max(1, start - end)));
      const d = new Date(now.getTime() - daysAgo * DAY);
      d.setHours(10 + Math.floor(r() * 11), r() < 0.5 ? 0 : 30, 0, 0);
      if (d > now) d.setTime(now.getTime() - 3600_000);
      const tr = r() < 0.65 ? fav : pick(listino);
      const roll = r();
      const status = roll < 0.06 ? "no_show" : roll < 0.09 ? "annullata" : "completata";
      const pay = pick(["carta", "carta", "contanti", "contanti", "treatwell"]);
      const paid = status === "completata" ? tr.priceCents - (r() < 0.1 ? 500 : 0) : 0;
      visitRows.push({
        clientId: c.id,
        dateTime: d,
        treatmentId: tr.id,
        staffId: c.preferredStaffId ?? pick(team).id,
        priceListCents: tr.priceCents,
        pricePaidCents: paid,
        paymentMethod: pay,
        status,
        createdBy: "u_jenny",
        createdAt: d,
        updatedAt: d,
      });
      if (status === "completata") completedByClient.set(c.id, (completedByClient.get(c.id) ?? 0) + 1);
    }
  });
  for (let i = 0; i < visitRows.length; i += 200) await db.insert(visits).values(visitRows.slice(i, i + 200));

  // Carte fedeltà (alcune a metà, una vicina al premio)
  const cards: (typeof loyaltyCards.$inferInsert)[] = [];
  for (const c of inserted) {
    const n = completedByClient.get(c.id) ?? 0;
    if (n === 0) continue;
    const stamps = n % 12 === 0 ? 11 : n % 12;
    cards.push({
      clientId: c.id,
      stamps,
      startedAt: c.createdAt,
      reward7RedeemedAt: stamps >= 8 ? new Date(now.getTime() - 20 * DAY) : null,
    });
    if (n >= 12) cards.push({ clientId: c.id, stamps: 12, startedAt: c.createdAt, completedAt: new Date(now.getTime() - 60 * DAY), reward7RedeemedAt: c.createdAt, reward12RedeemedAt: new Date(now.getTime() - 60 * DAY) });
  }
  await db.insert(loyaltyCards).values(cards);

  // Pacchetti prepagati
  const pk = listino.find((t) => t.nameIt.startsWith("Massaggio agli oli")) ?? listino[0];
  await db.insert(packages).values([
    { clientId: inserted[5].id, name: "5 massaggi agli oli essenziali", treatmentId: pk.id, sessionsTotal: 5, sessionsUsed: 2, pricePaidCents: 27000, purchasedAt: iso(new Date(now.getTime() - 40 * DAY)), expiresAt: iso(new Date(now.getTime() + 140 * DAY)) },
    { clientId: inserted[9].id, name: "10 sedute di riflessologia", sessionsTotal: 10, sessionsUsed: 7, pricePaidCents: 30000, purchasedAt: iso(new Date(now.getTime() - 120 * DAY)), expiresAt: iso(new Date(now.getTime() + 60 * DAY)) },
    { clientId: inserted[14].id, name: "5 massaggi agli oli essenziali", treatmentId: pk.id, sessionsTotal: 5, sessionsUsed: 4, pricePaidCents: 27000, purchasedAt: iso(new Date(now.getTime() - 90 * DAY)), expiresAt: iso(new Date(now.getTime() + 20 * DAY)) },
    { clientId: inserted[21].id, name: "3 trattamenti viso", sessionsTotal: 3, sessionsUsed: 0, pricePaidCents: 13500, purchasedAt: iso(new Date(now.getTime() - 5 * DAY)), expiresAt: null },
  ]);

  // Buoni regalo
  const codes = ["K7MPQ2XA", "H4RTW9EC", "N8VBZ3DF", "P2SGX6HJ", "T5YKC8MR", "W3QAN7GB", "E9HDR4TP", "M6ZFU2KV", "B8CXJ5WS", "R4NTE7YH", "G2PWK9QD", "U7SMA3FC"];
  const vouchers: (typeof giftVouchers.$inferInsert)[] = codes.map((code, i) => {
    const issued = new Date(now.getTime() - (20 + i * 17) * DAY);
    const expires = i < 3 ? new Date(now.getTime() + (6 + i * 9) * DAY) : i === 10 ? new Date(now.getTime() - 15 * DAY) : new Date(issued.getTime() + 365 * DAY);
    const byValue = i % 3 !== 2;
    return {
      code,
      valueCents: byValue ? [5000, 6000, 9000, 10000][i % 4] : null,
      description: byValue ? null : i % 2 ? "2 massaggi agli oli essenziali" : "Massaggio di coppia",
      buyerClientId: inserted[(i * 7) % 60].id,
      beneficiaryName: i % 4 === 0 ? `${inserted[(i * 11 + 3) % 60].firstName} ${inserted[(i * 11 + 3) % 60].lastName}` : pick(["Sara Gatti", "Lorenzo Re", "Marta Canepa", "Irene Bovone", "Paolo Scotti"]),
      beneficiaryClientId: i % 4 === 0 ? inserted[(i * 11 + 3) % 60].id : null,
      issuedAt: iso(issued),
      expiresAt: iso(expires),
      redeemedAt: i >= 6 && i < 10 ? new Date(issued.getTime() + 30 * DAY) : null,
    };
  });
  await db.insert(giftVouchers).values(vouchers);

  // Regali di compleanno: i primi clienti compiono gli anni nei prossimi giorni
  const yearOf = (i: number) => new Date(now.getTime() + (i * 2 + 1) * DAY).getFullYear();
  await db.insert(birthdayGifts).values([
    { clientId: inserted[0].id, year: yearOf(0), status: "pronto", note: "Campioncino di olio al gelsomino" },
    { clientId: inserted[1].id, year: yearOf(1), status: "da_fare", note: null },
  ]);

  // Appuntamenti: oggi, domani e dopodomani (ora di Roma)
  const romeDay = (offset: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date(now.getTime() + offset * DAY));
  const staffRows = await db.select().from(staff);
  const plan: [number, string, number, number][] = [
    [0, "10:00", 2, 0],
    [0, "15:00", 7, 1],
    [0, "17:30", 12, 4],
    [1, "11:00", 3, 2],
    [1, "16:00", 18, 0],
    [2, "14:00", 25, 3],
  ];
  await db.insert(appointments).values(
    plan.map(([d, time, ci, ti]) => {
      const t = listino[ti % listino.length];
      return { clientId: inserted[ci].id, startsAt: fromLocalInput(`${romeDay(d)}T${time}`), durationMin: t.durationMin, treatmentId: t.id, staffId: staffRows[ci % staffRows.length]?.id ?? null };
    }),
  );
  // storico Treatwell di prova (numeri inventati, solo demo)
  await db.insert(treatwellMonths).values([
    { month: "2026-05", totalCents: 42000, marketplaceCents: 18000, widgetCents: 24000, services: [{ name: "Pedicure", n: 6, cents: 21000 }, { name: "Massaggio Spa", n: 3, cents: 21000 }] },
    { month: "2026-06", totalCents: 31500, marketplaceCents: 31500, services: [{ name: "Riflessologia Plantare", n: 5, cents: 17500 }, { name: "Massaggio Shiatsu", n: 2, cents: 14000 }] },
  ]);
}
