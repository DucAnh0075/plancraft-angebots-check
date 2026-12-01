import {
  analyzeButton,
  expect,
  expectNoHorizontalScroll,
  FAKE_KEY,
  fulfillError,
  fulfillReport,
  KEY_STORAGE,
  MODEL_ID,
  mockedReport,
  mockAnalyze,
  open,
  openKeyDialogViaUpload,
  seedKey,
  test,
  uploadDemoPdf,
} from "./helpers";

/** Chromium logs every mocked non-2xx response / aborted request as a console error. */
const FAILED_401 = /Failed to load resource.*\b401\b/;
const FAILED_422 = /Failed to load resource.*\b422\b/;
const FAILED_ABORT = /Failed to load resource.*net::ERR_FAILED/;

/**
 * A native modal <dialog> makes the page inert. Tab may leave the document for
 * the browser UI (activeElement becomes body), but never lands on page content.
 */
const inDialogOrBrowserUi = () => {
  const el = document.activeElement;
  return !el || el === document.body || !!el.closest("dialog");
};

test.describe("key dialog", () => {
  test("opens without key, validates format, sends key only as header", async ({ page }) => {
    const api = await mockAnalyze(page, fulfillReport());
    await open(page);
    const dialog = await openKeyDialogViaUpload(page);
    expect(api.requests()).toHaveLength(0);

    const input = dialog.getByLabel("API-Key");
    await input.fill("not-a-key");
    await dialog.getByRole("button", { name: "Speichern und prüfen" }).click();
    await expect(dialog.getByRole("alert")).toContainText("sieht nicht wie ein gültiger Key");
    expect(api.requests()).toHaveLength(0);

    await input.fill(FAKE_KEY);
    await dialog.getByRole("button", { name: "Speichern und prüfen" }).click();

    await expect(page.getByRole("heading", { level: 1, name: "Dein Angebots-Check" })).toBeVisible({
      timeout: 20_000,
    });
    expect(api.requests()).toHaveLength(1);
    const req = api.requests()[0];
    expect(await req.headerValue("x-provider-key")).toBe(FAKE_KEY);
    expect(req.url()).not.toContain(FAKE_KEY);
    expect(req.url()).not.toContain("sk-ant");
    expect(req.postData() ?? "").not.toContain(FAKE_KEY);

    // Stored in sessionStorage only
    const storage = await page.evaluate(
      ([k]) => ({
        session: window.sessionStorage.getItem(k),
        localKeys: Object.keys(window.localStorage).map((n) => [n, window.localStorage.getItem(n)]),
      }),
      [KEY_STORAGE],
    );
    expect(storage.session).toBe(FAKE_KEY);
    for (const [name, value] of storage.localKeys) {
      expect(`${name}=${value}`).not.toContain("sk-ant");
    }
    expect(page.url()).not.toContain("sk-ant");
  });

  test("a rejected key (401 INVALID_KEY) reopens the dialog and clears the stored key", async ({
    page,
    allowConsole,
  }) => {
    allowConsole(FAILED_401);
    const api = await mockAnalyze(page, fulfillError(401, "INVALID_KEY"));
    await open(page);
    const dialog = await openKeyDialogViaUpload(page);
    await dialog.getByLabel("API-Key").fill(FAKE_KEY);
    await dialog.getByRole("button", { name: "Speichern und prüfen" }).click();

    const reopened = page.getByRole("dialog");
    await expect(reopened).toBeVisible();
    await expect(reopened).toContainText("Dein API-Key wurde abgelehnt");
    expect(api.requests()).toHaveLength(1);
    expect(await page.evaluate((k) => window.sessionStorage.getItem(k), KEY_STORAGE)).toBeNull();
    // The reopened field is empty again
    await expect(reopened.getByLabel("API-Key")).toHaveValue("");

    // Esc hands focus back to the error alert on the page (a11y nit)
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator("#analysis-error")).toBeFocused();
  });

  test("traps focus and closes with Esc (focus returns to the button)", async ({ page }) => {
    await open(page);
    const dialog = await openKeyDialogViaUpload(page);
    await expect(dialog.getByLabel("API-Key")).toBeFocused();

    for (let i = 0; i < 14; i++) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(inDialogOrBrowserUi);
      expect(inside, `focus escaped the dialog after ${i + 1} Tab presses`).toBe(true);
    }
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press("Shift+Tab");
      const inside = await page.evaluate(inDialogOrBrowserUi);
      expect(inside, `focus escaped the dialog on Shift+Tab ${i + 1}`).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(analyzeButton(page)).toBeFocused();
  });

  test("show/hide key toggle uses the keyDialog labels", async ({ page }) => {
    await open(page);
    const dialog = await openKeyDialogViaUpload(page);
    const input = dialog.getByLabel("API-Key");
    await expect(input).toHaveAttribute("type", "password");
    await dialog.getByRole("button", { name: "Key anzeigen" }).click();
    await expect(input).toHaveAttribute("type", "text");
    await dialog.getByRole("button", { name: "Key verbergen" }).click();
    await expect(input).toHaveAttribute("type", "password");
  });

  test("shows the free-tier note only while Gemini is selected", async ({ page }) => {
    await open(page);
    const dialog = await openKeyDialogViaUpload(page);
    const note = dialog.getByTestId("gemini-note");
    await expect(note).toHaveCount(0);
    await dialog.getByRole("radio", { name: "Gemini (Google)" }).click();
    await expect(note).toBeVisible();
    await expect(note).toContainText("Free Tier");
    await dialog.getByRole("radio", { name: "Claude (Anthropic)" }).click();
    await expect(note).toHaveCount(0);
  });

  test("429 FREE_TIER_LIMIT explains the quota and offers to enter another key", async ({
    page,
    allowConsole,
  }) => {
    allowConsole(/Failed to load resource.*\b429\b/);
    await seedKey(page);
    await mockAnalyze(page, fulfillError(429, "FREE_TIER_LIMIT"));
    await open(page);
    await uploadDemoPdf(page);
    await analyzeButton(page).click();

    const alert = page.locator("#analysis-error");
    await expect(alert).toContainText("kostenlose Kontingent deines Gemini-Keys ist aufgebraucht");
    await alert.getByRole("button", { name: "Deinen API-Key eintragen" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });
});

test.describe("analysis", () => {
  test("success path shows the model in the report", async ({ page }) => {
    await seedKey(page);
    const api = await mockAnalyze(page, fulfillReport());
    await open(page);
    await uploadDemoPdf(page);
    await analyzeButton(page).click();

    await expect(page.getByRole("heading", { level: 1, name: "Dein Angebots-Check" })).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText(`Analysiert mit ${MODEL_ID}`)).toBeVisible();
    expect(api.requests()).toHaveLength(1);
    expect(await api.requests()[0].headerValue("x-provider-key")).toBe(FAKE_KEY);
    await expectNoHorizontalScroll(page);
  });

  test("pasted text is sent and analysed", async ({ page }) => {
    await seedKey(page);
    const api = await mockAnalyze(page, fulfillReport());
    await open(page);
    await page.getByRole("tab", { name: "Text einfügen" }).click();
    await page.getByLabel("Text deines Angebots").fill("Angebot Nr. 1. ".repeat(12));
    await analyzeButton(page).click();
    await expect(page.getByText(`Analysiert mit ${MODEL_ID}`)).toBeVisible({ timeout: 20_000 });
    expect(api.requests()).toHaveLength(1);
    expect(api.requests()[0].postData() ?? "").toContain("Angebot Nr. 1.");
  });

  test("double click sends exactly one request", async ({ page }) => {
    await seedKey(page);
    // Real race: analyze() awaits /api/config, so the second click lands while
    // the first call is still pending (before any request or phase change).
    await page.route("**/api/config", async (route) => {
      await new Promise((r) => setTimeout(r, 2500));
      await route.fulfill({
        json: { serverProviders: [], models: { claude: MODEL_ID, gemini: "gemini-test" } },
      });
    });
    const api = await mockAnalyze(page, async (route) => {
      await new Promise((r) => setTimeout(r, 1200));
      await route.fulfill({ json: mockedReport() });
    });
    await open(page);
    await uploadDemoPdf(page);
    await analyzeButton(page).dblclick();
    // Third attempt while /api/config is still pending
    await page.waitForTimeout(500);
    await analyzeButton(page).click({ force: true }).catch(() => {});
    await expect(page.getByText(`Analysiert mit ${MODEL_ID}`)).toBeVisible({ timeout: 20_000 });
    expect(api.requests()).toHaveLength(1);
  });
});

test.describe("errors", () => {
  test("422 NOT_A_QUOTE shows a focused alert with the detail", async ({ page, allowConsole }) => {
    allowConsole(FAILED_422);
    await seedKey(page);
    await mockAnalyze(page, fulfillError(422, "NOT_A_QUOTE", "Es ist eine Rechnung."));
    await open(page);
    await uploadDemoPdf(page);
    await analyzeButton(page).click();

    const alert = page.locator("#analysis-error");
    await expect(alert).toBeVisible({ timeout: 20_000 });
    await expect(alert).toContainText("Das sieht nicht nach einem Angebot aus.");
    await expect(alert).toContainText("Es ist eine Rechnung.");
    await expect(alert).toBeFocused();
    await expect(alert).toBeInViewport();
    // aria-describedby on the button points at the alert (a11y nit)
    await expect(analyzeButton(page)).toHaveAttribute("aria-describedby", "analysis-error");
    await expectNoHorizontalScroll(page);
  });

  test("TEXT_TOO_SHORT is caught client-side without a request", async ({ page }) => {
    const api = await mockAnalyze(page, fulfillReport());
    await open(page);
    await page.getByRole("tab", { name: "Text einfügen" }).click();
    await page.getByLabel("Text deines Angebots").fill("zu kurz");
    await analyzeButton(page).click();
    await expect(page.locator("#analysis-error")).toContainText("Der Text ist zu kurz");
    expect(api.requests()).toHaveLength(0);
  });

  test("unsupported file type shows an error", async ({ page }) => {
    const api = await mockAnalyze(page, fulfillReport());
    await open(page);
    await page
      .locator('input[type="file"]')
      .setInputFiles({ name: "notizen.txt", mimeType: "text/plain", buffer: Buffer.from("hallo") });
    await expect(page.locator("#analysis-error")).toContainText("Dieser Dateityp geht nicht");
    expect(api.requests()).toHaveLength(0);
  });

  test("network failure shows the network message", async ({ page, allowConsole }) => {
    allowConsole(FAILED_ABORT);
    await seedKey(page);
    await mockAnalyze(page, (route) => route.abort("failed"));
    await open(page);
    await uploadDemoPdf(page);
    await analyzeButton(page).click();
    const alert = page.locator("#analysis-error");
    await expect(alert).toContainText("Keine Verbindung", { timeout: 20_000 });
    await expect(alert).toBeFocused();
  });
});
