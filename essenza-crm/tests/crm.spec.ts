import { expect, test, type Page } from "@playwright/test";

/* Alex (admin) usa l'interfaccia in solo italiano: i test leggono i testi italiani.
   Jenny (titolare) usa cinese + italiano: serve per il cambio lingua. */

const unique = Date.now().toString().slice(-6);
const phone = `347 ${unique.slice(0, 3)} ${unique.slice(3)}0`;
const firstName = "Prova";
const lastName = `Test${unique}`;
const SKIP = /^Non ora/;

async function asAdmin(page: Page) {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

test.describe("accesso", () => {
  test("password sbagliata respinta, password giusta entra", async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ baseURL });
    const page = await ctx.newPage();
    await page.goto("/clienti");
    await expect(page).toHaveURL(/\/login/);
    await page.locator('input[type="email"]').fill("lin@essenza.demo");
    await page.locator('input[type="password"]').fill("password-sbagliata");
    await page.locator('input[type="password"]').press("Enter");
    await expect(page.getByText(/Email o password non corretti/)).toBeVisible();
    await page.locator('input[type="password"]').fill("essenza-demo-2026");
    await page.locator('input[type="password"]').press("Enter");
    await page.waitForURL((u) => u.pathname === "/" || u.pathname === "/clienti");
    // l'operatrice non vede le statistiche degli incassi
    await page.goto("/statistiche");
    await expect(page).not.toHaveURL(/\/statistiche$/);
    await ctx.close();
  });
});

test.describe("lavoro quotidiano", () => {
  test.use({ storageState: "tests/.auth/admin.json" });

  test("nuovo cliente, poi visita con timbro fedeltà", async ({ page }) => {
    await asAdmin(page);
    await page.getByRole("button", { name: /Nuovo cliente/ }).first().click();
    const sheet = page.getByRole("dialog");
    await sheet.getByLabel("Nome", { exact: true }).fill(firstName);
    await sheet.getByLabel("Cognome").fill(lastName);
    await sheet.getByLabel("Telefono").fill(phone);
    await sheet.getByRole("button", { name: /^Salva/ }).click();
    await expect(page.getByText(new RegExp(`${firstName} ${lastName} aggiunt`))).toBeVisible();

    await page.goto("/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Registra visita/ }).first().click();
    const visit = page.getByRole("dialog");
    await visit.getByLabel("Scrivi nome o telefono").fill(lastName);
    await visit.getByRole("button", { name: new RegExp(lastName) }).click();
    await visit.getByRole("radiogroup", { name: "Trattamento" }).getByRole("radio").first().click();
    await visit.getByRole("button", { name: /Salva la visita/ }).click();
    await expect(visit.getByText("Visita registrata")).toBeVisible();
    await visit.getByRole("button", { name: /Aggiungi timbro/ }).click();
    await expect(page.getByText(/Timbro aggiunto: 1 su 12/)).toBeVisible();
  });

  test("ricerca per numero di telefono", async ({ page }) => {
    await asAdmin(page);
    // ricerca globale (⌘K): bastano le ultime cifre del telefono
    await page.getByRole("button", { name: /^Cerca/ }).first().click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("combobox").fill(phone.replace(/\s/g, "").slice(-7));
    await expect(dialog.getByText(new RegExp(lastName))).toBeVisible();
    await dialog.getByText(new RegExp(lastName)).first().click();
    await expect(page).toHaveURL(/\/clienti\/[0-9a-f-]{36}/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(lastName);
  });

  test("buono regalo segnato come usato", async ({ page }) => {
    await page.goto("/buoni");
    const row = page.locator("li").filter({ has: page.getByRole("button", { name: /Segna come usato/ }) }).first();
    const code = (await row.locator(".num").first().innerText()).trim();
    await row.getByRole("button", { name: /Segna come usato/ }).click();
    await expect(page.getByText("Buono segnato come usato").or(page.getByText(/segnato come usato/i)).first()).toBeVisible();
    await page.getByRole("radio", { name: /^Usati/ }).click();
    await expect(page.getByText(code).first()).toBeVisible();
  });

  test("compleanni: aggiungere la data dal tasto + e segnare il regalo", async ({ page }) => {
    await asAdmin(page);
    // dal tasto "+": aggiungi compleanno al cliente creato nel primo test
    await page.getByRole("button", { name: /^Aggiungi$/ }).first().click();
    await page.getByRole("button", { name: /Aggiungi compleanno/ }).click();
    const sheet = page.getByRole("dialog", { name: "Aggiungi compleanno" });
    await sheet.getByRole("textbox").first().fill(lastName);
    await sheet.getByRole("button", { name: new RegExp(lastName) }).first().click();
    const d = new Date(Date.now() + 2 * 86_400_000);
    const iso = `1990-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    await sheet.locator('input[type="date"]').fill(iso);
    await sheet.getByRole("button", { name: "Salva" }).click();
    await expect(page.getByText(new RegExp(`Compleanno di ${firstName} ${lastName} salvato`))).toBeVisible();
    await sheet.getByRole("button", { name: "Fatto" }).click();

    await page.goto("/compleanni", { waitUntil: "networkidle" });
    const card = page.locator("li").filter({ hasText: lastName });
    await expect(card).toBeVisible();
    await card.getByRole("radio", { name: "Pronto" }).click();
    await expect(page.getByText(`Regalo per ${firstName} pronto`)).toBeVisible();
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("li").filter({ hasText: lastName }).getByRole("radio", { name: "Pronto" })).toHaveAttribute("aria-checked", "true");
  });

  test("appuntamento: prenotare, promemoria WhatsApp, è arrivata", async ({ page, context }) => {
    // WhatsApp si apre in una nuova scheda: qui la chiudiamo subito
    context.on("page", (p) => void p.close());
    await asAdmin(page);
    await page.getByRole("button", { name: /^Aggiungi$/ }).first().click();
    await page.getByRole("dialog").getByRole("button", { name: /Nuovo appuntamento/ }).click();
    const sheet = page.getByRole("dialog", { name: "Nuovo appuntamento" });
    await sheet.getByRole("textbox").first().fill(lastName);
    await sheet.getByRole("button", { name: new RegExp(lastName) }).first().click();
    await sheet.getByRole("radio", { name: "Domani", exact: true }).click();
    await sheet.getByRole("radio", { name: "11:00" }).click();
    await sheet.getByRole("button", { name: /Salva appuntamento/ }).click();
    await expect(sheet.getByText("Appuntamento salvato")).toBeVisible();
    await expect(sheet.getByRole("link", { name: /Manda su WhatsApp/ })).toHaveAttribute("href", /wa\.me\/39347.*conferm/);
    await sheet.getByRole("button", { name: "Fatto" }).click();

    // il giorno prima: nella pagina Messaggi c'è il promemoria da mandare
    await page.goto("/messaggi?lista=promemoria", { waitUntil: "networkidle" });
    const row = page.locator("li").filter({ hasText: lastName });
    await expect(row).toBeVisible();
    await row.getByRole("link", { name: /Manda su WhatsApp/ }).click();
    await expect(row.getByRole("link", { name: /Mandato/ })).toBeVisible();
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("li").filter({ hasText: lastName }).getByRole("link", { name: /Mandato/ })).toBeVisible();

    // spostato a oggi: "È arrivata" apre la visita già compilata
    await page.goto("/appuntamenti", { waitUntil: "networkidle" });
    const appt = page.locator("li").filter({ hasText: lastName });
    await appt.getByRole("button", { name: "Altro" }).click();
    await page.getByRole("button", { name: "Modifica appuntamento" }).click();
    const edit = page.getByRole("dialog", { name: "Modifica appuntamento" });
    await edit.getByRole("radio", { name: "Oggi", exact: true }).click();
    await edit.getByRole("textbox", { name: "Altra ora" }).fill("09:00");
    await edit.getByRole("radiogroup", { name: "Trattamento" }).getByRole("radio").first().click();
    await edit.getByRole("button", { name: /Salva appuntamento/ }).click();
    await expect(page.getByText("Appuntamento modificato")).toBeVisible();
    await page.locator("li").filter({ hasText: lastName }).getByRole("button", { name: /È arrivata/ }).click();
    const visit = page.getByRole("dialog", { name: "Registra visita" });
    await visit.getByRole("button", { name: /Salva la visita/ }).click();
    await expect(visit.getByText("Visita registrata")).toBeVisible();
    await visit.getByRole("button", { name: SKIP }).first().click();
    await page.goto("/appuntamenti", { waitUntil: "networkidle" });
    await expect(page.locator("li").filter({ hasText: lastName }).getByText("È venuta")).toBeVisible();
  });
});

test.describe("lingua", () => {
  test.use({ storageState: "tests/.auth/jenny.json" });

  test("cambio lingua istantaneo: cinese + italiano, solo cinese, solo italiano", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: /主导航|Navigazione principale/ }).first();
    const sw = page.getByRole("radiogroup", { name: "语言 · Lingua" }).first();

    await sw.getByRole("radio", { name: "IT", exact: true }).click();
    await expect(nav.getByText("Clienti", { exact: true })).toBeVisible();
    await expect(nav.getByText("客户", { exact: true })).toHaveCount(0);

    await sw.getByRole("radio", { name: "中文", exact: true }).click();
    await expect(nav.getByText("客户", { exact: true })).toBeVisible();
    await expect(nav.getByText("Clienti", { exact: true })).toHaveCount(0);

    await sw.getByRole("radio", { name: /中 \+ IT/ }).click();
    await expect(nav.getByText("客户", { exact: true })).toBeVisible();
    await expect(nav.getByText("Clienti", { exact: true })).toBeVisible();

    // la scelta resta dopo il ricaricamento
    await page.reload();
    await expect(sw.getByRole("radio", { name: /中 \+ IT/ })).toHaveAttribute("aria-checked", "true");
  });

  test("foto del quaderno: legge, si corregge, aggiunge tutti", async ({ page }) => {
    await page.goto("/clienti/foto", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1, name: /Foto del quaderno/ })).toBeVisible();
    // una piccola immagine vera: il telefono la rimpicciolisce e la manda (qui l'AI risponde finta)
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
    await page.locator('input[type="file"][multiple]').setInputFiles({ name: "pagina.png", mimeType: "image/png", buffer: png });
    await expect(page.getByRole("heading", { name: /Ho trovato 2 clienti/ })).toBeVisible();
    await expect(page.getByText("Da controllare")).toBeVisible();
    // correggo il telefono illeggibile del secondo cliente
    const tel = page.getByLabel("Telefono").nth(1);
    await tel.fill(`348 ${unique}1`);
    await page.getByLabel("Nome").first().fill(`Lucia${unique}`);
    await page.getByRole("button", { name: /Aggiungi 2 clienti/ }).click();
    await expect(page.getByText(/Creati 2 clienti/)).toBeVisible();
    await page.goto(`/clienti?q=Lucia${unique}`, { waitUntil: "networkidle" });
    await expect(page.getByText(`Lucia${unique}`).first()).toBeVisible();
  });
});
