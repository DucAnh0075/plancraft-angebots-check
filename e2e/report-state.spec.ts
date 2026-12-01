import {
  analyzeButton,
  expect,
  fulfillReport,
  KEY_STORAGE,
  mockedReport,
  FAKE_KEY,
  mockAnalyze,
  open,
  seedKey,
  test,
  uploadDemoPdf,
} from "./helpers";

const MARKET_STORAGE = "angebots-check:market";

test.describe("market default", () => {
  test("is Germany regardless of UI language; an explicit choice sticks for the tab", async ({ page }) => {
    await open(page);
    const market = page.getByLabel("Rechtsraum");
    await expect(market).toHaveValue("DE");

    await page.getByRole("button", { name: "English" }).click();
    await expect(page.getByLabel("Country rules")).toHaveValue("DE");

    await page.getByLabel("Country rules").selectOption("UK");
    expect(await page.evaluate((k) => window.sessionStorage.getItem(k), MARKET_STORAGE)).toBe("UK");
    await page.getByRole("button", { name: "Deutsch" }).click();
    await expect(page.getByLabel("Rechtsraum")).toHaveValue("UK");
    await page.reload();
    await expect(page.getByLabel("Rechtsraum")).toHaveValue("UK");
  });

  test("the chosen market is sent with the request", async ({ page }) => {
    await seedKey(page);
    const api = await mockAnalyze(page, fulfillReport());
    await open(page);
    await page.getByRole("button", { name: "English" }).click();
    await uploadDemoPdf(page);
    await page.getByRole("button", { name: "Check my quote", exact: true }).click();
    await expect(page.getByText(/Analysed with/)).toBeVisible({ timeout: 20_000 });
    expect(api.requests()[0].postData() ?? "").toMatch(/name="market"\r?\n\r?\nDE/);
  });
});

test.describe("check another quote", () => {
  test("returns to a clean input but keeps market, provider, language and key", async ({ page }) => {
    await seedKey(page);
    await mockAnalyze(page, fulfillReport());
    await open(page);
    await page.getByLabel("KI-Anbieter").selectOption("claude");
    await page.getByLabel("Rechtsraum").selectOption("UK");

    // Run once with a file, then once with text, so both inputs are dirty
    await uploadDemoPdf(page);
    await page.getByRole("tab", { name: "Text einfügen" }).click();
    await page.getByLabel("Text deines Angebots").fill("Angebot Nr. 1. ".repeat(12));
    await page.getByRole("tab", { name: "Datei hochladen" }).click();
    await analyzeButton(page).click();
    await expect(page.getByRole("heading", { level: 1, name: "Dein Angebots-Check" })).toBeVisible({
      timeout: 20_000,
    });

    await page.getByRole("button", { name: "Anderes Angebot prüfen" }).click();
    await expect(analyzeButton(page)).toBeVisible();

    // No file selected, drop zone is back
    await expect(page.getByText("beispiel-angebot.pdf")).toHaveCount(0);
    await expect(page.getByText("Angebot hierher ziehen")).toBeVisible();
    // Text cleared
    await page.getByRole("tab", { name: "Text einfügen" }).click();
    await expect(page.getByLabel("Text deines Angebots")).toHaveValue("");
    // No error
    await expect(page.locator("#analysis-error")).toHaveCount(0);
    // Kept
    await expect(page.getByLabel("Rechtsraum")).toHaveValue("UK");
    await expect(page.getByLabel("KI-Anbieter")).toHaveValue("claude");
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    expect(await page.evaluate((k) => window.sessionStorage.getItem(k), KEY_STORAGE)).toBe(FAKE_KEY);
  });

  test("clears a previous error", async ({ page }) => {
    await open(page);
    await page.getByRole("tab", { name: "Text einfügen" }).click();
    await page.getByLabel("Text deines Angebots").fill("zu kurz");
    await analyzeButton(page).click();
    await expect(page.locator("#analysis-error")).toBeVisible();
    await page.getByRole("button", { name: "Beispiel-Angebot ansehen" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Dein Angebots-Check" })).toBeVisible({
      timeout: 20_000,
    });
    await page.getByRole("button", { name: "Anderes Angebot prüfen" }).click();
    await expect(analyzeButton(page)).toBeVisible();
    await expect(page.locator("#analysis-error")).toHaveCount(0);
  });
});

test.describe("print layout", () => {
  test("light, single column, no overflow, top issues once, suggestions kept, at most 6 A4 pages", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "Beispiel-Angebot ansehen" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Dein Angebots-Check" })).toBeVisible({
      timeout: 20_000,
    });
    await page.emulateMedia({ media: "print" });

    // Light, and no horizontal overflow even at the project's viewport width
    const info = await page.evaluate(() => ({
      bg: getComputedStyle(document.body).backgroundColor,
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(info.bg).toBe("rgb(255, 255, 255)");
    expect(info.scroll).toBeLessThanOrEqual(info.client);

    // Single column: the score sidebar sits above the content, not beside it
    const boxes = await page.evaluate(() => {
      const aside = document.querySelector("aside[aria-label]")!.getBoundingClientRect();
      const main = document.querySelector("main")!.getBoundingClientRect();
      return { asideBottom: aside.bottom, mainTop: main.top };
    });
    expect(boxes.mainTop).toBeGreaterThanOrEqual(boxes.asideBottom - 1);

    // Top issues are printed once: their duplicates in the category list are hidden
    const topIds = await page.locator('article[id^="top-"]').evaluateAll((els) => els.map((e) => e.id.slice(4)));
    expect(topIds.length).toBeGreaterThan(0);
    for (const id of topIds) {
      await expect(page.locator(`#top-${id}`)).toBeVisible();
      await expect(page.locator(`#item-${id}`)).toBeHidden();
    }

    // Every weak/missing item keeps its improvement suggestion on paper
    const needFix = mockedReport().items.filter((i) => (i.status === "weak" || i.status === "missing") && i.suggestion);
    expect(needFix.length).toBeGreaterThan(0);
    const suggestions = page.locator('[data-print-block="suggestion"]:visible');
    expect(await suggestions.count()).toBeGreaterThanOrEqual(needFix.length);
    // Top issues also print evidence, finding, why it matters and the fix example
    for (const id of topIds) {
      const card = page.locator(`#top-${id}`);
      await expect(card.getByText("Warum das zählt")).toBeVisible();
      await expect(card.getByText("Im Angebot")).toBeVisible();
      await expect(card.getByText("Formulierung zum Übernehmen")).toBeVisible();
    }

    // ok items collapse to a single line (body hidden)
    const okBodies = page.locator("article:has(span:text-is('Passt')) .finding-body");
    const n = await okBodies.count();
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) await expect(okBodies.nth(i)).toBeHidden();

    // Page count
    const pdf = await page.pdf({ format: "A4", margin: { top: "12mm", bottom: "12mm", left: "12mm", right: "12mm" } });
    const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
    console.log(`print pages (${page.viewportSize()!.width}px viewport): ${pages}`);
    expect(pages).toBeGreaterThan(0);
    expect(pages).toBeLessThanOrEqual(6);
  });
});
