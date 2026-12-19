import { sql } from "drizzle-orm";
import type { Db } from "./index";
import { accounts, messageTemplates, settings, treatments, users } from "./schema";

/* Dati di partenza che servono anche in produzione (non sono dati di prova):
   modelli WhatsApp, impostazioni e il listino del sito essenzadoriente.it.
   Si inseriscono solo se mancano: le modifiche fatte da Jenny restano. */

export const CENTER_NAME = "Essenza d'Oriente";

export const DEFAULT_TEMPLATES = [
  {
    key: "richiamo",
    labelZh: "发送回访消息",
    labelIt: "Invia messaggio di richiamo",
    isPromo: true,
    bodyIt:
      "Buongiorno {nome}, è passato un po' di tempo dalla sua ultima visita da {centro}. Se desidera prenotare un nuovo trattamento siamo a sua disposizione.",
    bodyZh: "{nome}您好，距离您上次光临 {centro} 已经有一段时间了。如果您想预约新的护理项目，我们随时为您服务。",
  },
  {
    key: "compleanno",
    labelZh: "发送生日祝福",
    labelIt: "Invia gli auguri di compleanno",
    isPromo: true,
    bodyIt: "Buongiorno {nome}, tutto lo staff di {centro} le augura un buon compleanno.",
    bodyZh: "{nome}您好，{centro} 全体员工祝您生日快乐。",
  },
  {
    key: "buono_scadenza",
    labelZh: "发送到期提醒",
    labelIt: "Invia promemoria di scadenza",
    isPromo: false,
    bodyIt: "Buongiorno {nome}, le ricordiamo che il suo buono regalo {codice} scade il {data}.",
    bodyZh: "{nome}您好，提醒您：您的礼品卡 {codice} 将于 {data} 到期。",
  },
  {
    key: "promozione",
    labelZh: "发送优惠信息",
    labelIt: "Invia messaggio promozionale",
    isPromo: true,
    bodyIt:
      "Buongiorno {nome}, da {centro} sono disponibili nuove date per i nostri trattamenti. Se desidera prenotare siamo a sua disposizione.",
    bodyZh: "{nome}您好，{centro} 的护理项目现有新的空闲时段。如需预约，我们随时为您服务。",
  },
  {
    key: "promemoria",
    labelZh: "发送预约提醒",
    labelIt: "Invia promemoria appuntamento",
    isPromo: false,
    bodyIt: "Buongiorno {nome}, le ricordiamo il suo appuntamento da {centro} il {data} alle {ora}. Se non può venire ci scriva, grazie.",
    bodyZh: "{nome}您好，提醒您：您在 {centro} 的预约时间是 {data} {ora}。如果不能来，请回复告诉我们，谢谢。",
  },
  {
    key: "conferma",
    labelZh: "发送预约确认",
    labelIt: "Invia conferma appuntamento",
    isPromo: false,
    bodyIt: "Buongiorno {nome}, confermiamo il suo appuntamento da {centro} il {data} alle {ora}. A presto.",
    bodyZh: "{nome}您好，您在 {centro} 的预约已确认：{data} {ora}。期待您的光临。",
  },
  {
    key: "pacchetto_scadenza",
    labelZh: "发送套餐到期提醒",
    labelIt: "Invia avviso pacchetto in scadenza",
    isPromo: false,
    bodyIt: "Buongiorno {nome}, le ricordiamo che il suo pacchetto {pacchetto} scade il {data} e le restano {sedute} sedute. Se vuole prenotare siamo a sua disposizione.",
    bodyZh: "{nome}您好，提醒您：您的套餐「{pacchetto}」将于 {data} 到期，还剩 {sedute} 次。如需预约，我们随时为您服务。",
  },
  {
    key: "pacchetto_finito",
    labelZh: "发送套餐快用完消息",
    labelIt: "Invia avviso pacchetto quasi finito",
    isPromo: true,
    bodyIt: "Buongiorno {nome}, il suo pacchetto {pacchetto} sta per finire (sedute rimaste: {sedute}). Se desidera rinnovarlo siamo a sua disposizione.",
    bodyZh: "{nome}您好，您的套餐「{pacchetto}」还剩 {sedute} 次。如果您想续购，我们随时为您服务。",
  },
  {
    key: "ci_manchi",
    labelZh: "发送想念您的消息",
    labelIt: "Invia messaggio \"ci manca\"",
    isPromo: true,
    bodyIt: "Buongiorno {nome}, è da un po' che non la vediamo da {centro} e ci farebbe piacere rivederla. Quando vuole, ci scriva per prenotare.",
    bodyZh: "{nome}您好，好久没在 {centro} 见到您了，我们很想再见到您。您随时可以给我们发消息预约。",
  },
  {
    key: "grazie",
    labelZh: "发送感谢消息",
    labelIt: "Invia un grazie dopo la visita",
    isPromo: false,
    bodyIt: "Buongiorno {nome}, grazie per essere venuta da {centro}. Speriamo di rivederla presto.",
    bodyZh: "{nome}您好，感谢您光临 {centro}。希望很快再见到您。",
  },
] as const;

/** Listino pubblicato su essenzadoriente.it (dicembre 2026). Si modifica da Impostazioni → Listino. */
export const SITE_TREATMENTS = [
  { nameZh: "精油按摩", nameIt: "Massaggio agli oli essenziali", category: "massaggio", durationMin: 60, priceCents: 6000 },
  { nameZh: "推拿指压", nameIt: "Tuina Shiatsu", category: "massaggio", durationMin: 50, priceCents: 5000 },
  { nameZh: "足底反射疗法 40分钟", nameIt: "Riflessologia plantare 40 min", category: "riflessologia", durationMin: 40, priceCents: 3500 },
  { nameZh: "足底反射疗法 60分钟", nameIt: "Riflessologia plantare 60 min", category: "riflessologia", durationMin: 60, priceCents: 5000 },
  { nameZh: "全身 SPA 按摩", nameIt: "Massaggio Spa", category: "massaggio", durationMin: 90, priceCents: 9000 },
  { nameZh: "拔罐", nameIt: "Coppettazione", category: "corpo", durationMin: 20, priceCents: 2500 },
  { nameZh: "刮痧", nameIt: "Gua Sha", category: "corpo", durationMin: 20, priceCents: 2500 },
  { nameZh: "采耳", nameIt: "Pulizia delle orecchie", category: "altro", durationMin: 20, priceCents: 2500 },
] as const;

export const DEFAULT_SETTINGS: Record<string, unknown> = {
  recontact_days: 45,
  center_name: CENTER_NAME,
};

export async function ensureBaseData(db: Db) {
  for (const t of DEFAULT_TEMPLATES) {
    await db.insert(messageTemplates).values({ ...t }).onConflictDoNothing({ target: messageTemplates.key });
  }
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await db.insert(settings).values({ key, value }).onConflictDoNothing({ target: settings.key });
  }
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(treatments);
  if (n === 0) {
    await db.insert(treatments).values(SITE_TREATMENTS.map((t, i) => ({ ...t, sortOrder: i * 10 })));
  }
  await ensureFirstAdmin(db);
}

/** Primo accesso in produzione: se non c'è nessun utente, crea l'admin
    da ADMIN_EMAIL e ADMIN_PASSWORD (variabili su Vercel). Dopo il primo
    accesso la password si cambia da "Il mio profilo" e le variabili si possono togliere. */
async function ensureFirstAdmin(db: Db) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(users);
  if (n > 0) return;
  if (password.length < 10) throw new Error("ADMIN_PASSWORD deve avere almeno 10 caratteri");
  const { hashPassword } = await import("better-auth/crypto");
  const id = crypto.randomUUID();
  await db.insert(users).values({ id, name: process.env.ADMIN_NAME || "Alex · Apex Media", email, role: "admin", emailVerified: true, langMode: "it" });
  await db.insert(accounts).values({ id: crypto.randomUUID(), accountId: id, providerId: "credential", userId: id, password: await hashPassword(password) });
}
