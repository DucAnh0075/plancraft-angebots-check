import { expect, expectNoHorizontalScroll, open, test } from "./helpers";

test.describe("demo flow (no key, no API)", () => {
  test("the stored result works offline (network cut after load)", async ({ page, allowConsole }) => {
    // Only the PDF preview and lazy chunks need the server; the report itself is bundled.
    allowConsole(/Failed to load resource.*ERR_INTERNET_DISCONNECTED/);
    await open(page);
    await page.context().setOffline(true);
    await page.getByRole("button", { name: "Beispiel-Angebot ansehen" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Dein Angebots-Check" })).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByRole("img", { name: /Angebots-Score: 47 \/ 100/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Vorher / Nachher" })).toBeVisible();
  });

  test("scan view -> report with score 47 -> back to landing", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "Beispiel-Angebot ansehen" }).click();

    // Scan view: stage with the sample PDF and the steps
    await expect(page.getByRole("progressbar")).toBeVisible();
    await expect(page.locator(".scan-line")).toBeAttached();
    // The stage renders the PDF page as canvas or image
    await expect(page.locator("main canvas, main img").first()).toBeVisible({ timeout: 15_000 });
    // Steps: the sidebar list (desktop) or the current step in the top bar (mobile)
    if (page.viewportSize()!.width >= 1024) {
      const steps = page.locator("aside ol li");
      await expect(steps).toHaveCount(6);
      await expect(steps.first()).toContainText("Angebot lesen");
    } else {
      await expect(page.locator("span.truncate").first()).toBeVisible();
    }

    // Report
    await expect(page.getByRole("heading", { level: 1, name: "Dein Angebots-Check" })).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText("Beispiel-Ergebnis für ein erfundenes Angebot")).toBeVisible();
    await expect(page.getByRole("img", { name: /Angebots-Score: 47 \/ 100/ })).toBeVisible();

    // Five categories in the sidebar nav and as sections
    const names = ["Vollständigkeit", "Klarheit der Leistung", "Preis und Zahlung", "Absicherung", "Wirkung beim Kunden"];
    for (const name of names) {
      await expect(page.locator("aside").getByRole("link", { name: new RegExp(name) })).toBeVisible();
    }
    await expect(page.locator('section[id^="cat-"]')).toHaveCount(5);

    // Top issues
    await expect(page.getByRole("heading", { name: "Deine teuersten Schwächen" })).toBeVisible();
    await expect(page.locator("#top-title").locator("xpath=..").getByRole("button").first()).toBeVisible();

    // Rewrite
    await expect(page.getByRole("heading", { name: "Vorher / Nachher" })).toBeVisible();

    // Result CTA
    const cta = page.getByRole("link", { name: "7 Tage kostenlos testen" });
    await cta.scrollIntoViewIfNeeded();
    await expect(cta).toBeVisible();
    expect(await cta.getAttribute("href")).toContain("tool=quote-check&tool_placement=result-panel");

    await expectNoHorizontalScroll(page);

    // Back to landing
    await page.getByRole("button", { name: "Anderes Angebot prüfen" }).click();
    await expect(page.getByRole("button", { name: "Angebot prüfen", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: /Gewinnt dein Angebot/ })).toBeVisible();
  });

  test("demo in English shows English UI", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "English" }).click();
    await page.getByRole("button", { name: "See an example quote" }).click();

    await expect(page.getByRole("heading", { level: 1, name: "Your Quote Check" })).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText("Example result for a made-up quote")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Before / after" })).toBeVisible();
    const cta = page.getByRole("link", { name: "Start free trial" }).last();
    expect(await cta.getAttribute("href")).toContain("/en-gb/register");
    await expect(page.getByRole("button", { name: "Check another quote" })).toBeVisible();
  });

  test("language switch inside the report swaps the demo language", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "Beispiel-Angebot ansehen" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Dein Angebots-Check" })).toBeVisible({
      timeout: 20_000,
    });
    await page.getByRole("button", { name: "English" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Your Quote Check" })).toBeVisible();
  });
});
