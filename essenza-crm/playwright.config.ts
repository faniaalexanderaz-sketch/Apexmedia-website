import { defineConfig, devices } from "@playwright/test";

/* Test end-to-end. Girano sulla modalità demo (nessun DATABASE_URL: dati di prova in memoria).
   npm run build && npm run test:e2e
   Con un server già acceso: PW_BASE_URL=http://localhost:3000 npm run test:e2e */
const port = 3100;
const baseURL = process.env.PW_BASE_URL || `http://localhost:${port}`;

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  globalSetup: "./tests/global-setup.ts",
  use: { baseURL, trace: "off", locale: "it-IT", timezoneId: "Europe/Rome" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: process.env.PW_BASE_URL
    ? undefined
    : { command: `npx next start -p ${port}`, url: `${baseURL}/login`, reuseExistingServer: true, timeout: 120_000 },
});
