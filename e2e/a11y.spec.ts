import { expect, expectNoHorizontalScroll, fulfillReport, mockAnalyze, open, seedKey, test, analyzeButton, uploadDemoPdf } from "./helpers";

test.describe("accessibility smoke", () => {
  test("FAQ items open with the keyboard", async ({ page }) => {
    await open(page);
    const faq = page.locator("section", { has: page.getByRole("heading", { name: "Häufige Fragen" }) });
    const summaries = faq.locator("details > summary");
    const count = await summaries.count();
    expect(count).toBe(7);

    const first = summaries.first();
    await first.focus();
    await expect(first).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(first.locator("xpath=..")).toHaveJSProperty("open", true);
    await page.keyboard.press("Space");
    await expect(first.locator("xpath=..")).toHaveJSProperty("open", false);
  });

  test("tabs are keyboard operable", async ({ page }) => {
    await open(page);
    const fileTab = page.getByRole("tab", { name: "Datei hochladen" });
    await fileTab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Text einfügen" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tab", { name: "Text einfügen" })).toBeFocused();
  });

  test("report: no horizontal scroll and no console errors", async ({ page }) => {
    await seedKey(page);
    await mockAnalyze(page, fulfillReport());
    await open(page);
    await uploadDemoPdf(page);
    await analyzeButton(page).click();
    await expect(page.getByRole("heading", { level: 1, name: "Dein Angebots-Check" })).toBeVisible({
      timeout: 20_000,
    });
    await expectNoHorizontalScroll(page);
  });
});
