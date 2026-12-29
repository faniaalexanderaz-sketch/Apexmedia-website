import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { passkey } from "@better-auth/passkey";
import { eq } from "drizzle-orm";
import { getDb, isDemo, schema, type Db } from "@/db";

/* Accesso: passkey (Touch ID / Face ID) oppure email e password.
   Le registrazioni libere sono chiuse: gli utenti li crea l'admin da Impostazioni → Utenti. */

const THIRTY_DAYS = 60 * 60 * 24 * 30;

/** Dominio su cui vivono le passkey. In produzione conviene impostare PASSKEY_RP_ID e BETTER_AUTH_URL. */
export function rpId(): string {
  if (process.env.PASSKEY_RP_ID) return process.env.PASSKEY_RP_ID;
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) return process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (process.env.VERCEL_URL) return process.env.VERCEL_URL;
  return "localhost";
}

function origins(): string[] {
  const id = rpId();
  if (id === "localhost") return ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3100"];
  const list = new Set([`https://${id}`]);
  if (process.env.BETTER_AUTH_URL) list.add(process.env.BETTER_AUTH_URL.replace(/\/$/, ""));
  if (process.env.VERCEL_BRANCH_URL) list.add(`https://${process.env.VERCEL_BRANCH_URL}`);
  return [...list];
}

function authSecret(): string {
  if (process.env.BETTER_AUTH_SECRET) return process.env.BETTER_AUTH_SECRET;
  if (process.env.DATABASE_URL || process.env.POSTGRES_URL) throw new Error("Manca BETTER_AUTH_SECRET: impostala su Vercel prima di collegare il database.");
  // solo modalità demo / sviluppo (dati di prova in memoria)
  return "essenza-crm-demo-solo-dati-di-prova-0001";
}

function build(db: Db) {
  return betterAuth({
    appName: "Essenza d'Oriente",
    secret: authSecret(),
    baseURL: process.env.BETTER_AUTH_URL || origins()[0],
    trustedOrigins: origins(),
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: schema.users,
        session: schema.sessions,
        account: schema.accounts,
        verification: schema.verifications,
        passkey: schema.passkeys,
        rateLimit: schema.rateLimits,
      },
    }),
    emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 10 },
    session: {
      expiresIn: THIRTY_DAYS,
      updateAge: 60 * 60 * 24,
      // Modalità demo su Vercel: ogni funzione ha il suo database in memoria, quindi la sessione
      // viaggia firmata nel cookie. Con il database vero la sessione si controlla sempre nel database.
      cookieCache: { enabled: isDemo(), maxAge: THIRTY_DAYS },
    },
    user: {
      additionalFields: {
        role: { type: "string", required: false, defaultValue: "operatrice", input: false },
        langMode: { type: "string", required: false, defaultValue: "dual", input: false },
        theme: { type: "string", required: false, defaultValue: "light", input: false },
        active: { type: "boolean", required: false, defaultValue: true, input: false },
      },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/sign-in/passkey": { window: 60, max: 10 },
      },
    },
    databaseHooks: {
      session: {
        create: {
          before: async (s) => {
            const [u] = await db.select({ active: schema.users.active }).from(schema.users).where(eq(schema.users.id, s.userId));
            if (!u?.active) return false;
          },
        },
      },
    },
    advanced: { cookiePrefix: "essenza", useSecureCookies: rpId() !== "localhost" },
    plugins: [passkey({ rpID: rpId(), rpName: "Essenza d'Oriente", origin: origins() }), nextCookies()],
  });
}

type Auth = ReturnType<typeof build>;
declare global {
  var __essenzaAuth: Promise<Auth> | undefined;
}

export function getAuth(): Promise<Auth> {
  if (!globalThis.__essenzaAuth) globalThis.__essenzaAuth = getDb().then(build);
  return globalThis.__essenzaAuth;
}
