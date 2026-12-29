import { chromium, type FullConfig } from "@playwright/test";
import fs from "node:fs";

/* Un solo accesso per utente (il login ha un limite di 5 tentativi al minuto):
   le sessioni vengono salvate in tests/.auth e riusate dai test. */
export const USERS = { admin: "alex@apexmedia.demo", jenny: "jenny@essenza.demo" } as const;
export const PASSWORD = "essenza-demo-2026";

export default async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0].use.baseURL!;
  fs.mkdirSync("tests/.auth", { recursive: true });
  const browser = await chromium.launch();
  for (const [name, email] of Object.entries(USERS)) {
    const page = await browser.newPage({ baseURL });
    await page.goto("/login");
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').fill(PASSWORD);
    await page.locator('input[type="password"]').press("Enter");
    await page.waitForURL((u) => u.pathname === "/", { timeout: 60_000 });
    await page.context().storageState({ path: `tests/.auth/${name}.json` });
    await page.close();
  }
  await browser.close();
}
