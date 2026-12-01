import { expect, expectNoHorizontalScroll, open, test } from "./helpers";

test.describe("landing", () => {
  test("renders in German and has the navbar CTA with tracking params", async ({ page }) => {
    await open(page);
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(
      page.getByRole("heading", { level: 1, name: /Gewinnt dein Angebot den Auftrag/ }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Angebot prüfen", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Beispiel-Angebot ansehen" })).toBeVisible();

    const cta = page.locator("header").getByRole("link", { name: "plancraft kostenlos testen" });
    await expect(cta).toBeVisible();
    const href = await cta.getAttribute("href");
    expect(href).toContain("tool=quote-check&tool_placement=navbar");
    expect(href).toContain("plancraft.com/de-de/register");
  });

  test("language switch to EN and back", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "English" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("button", { name: "Check my quote", exact: true })).toBeVisible();
    const cta = page.locator("header").getByRole("link", { name: "Start free trial" });
    expect(await cta.getAttribute("href")).toContain("/en-gb/register?tool=quote-check&tool_placement=navbar");

    await page.getByRole("button", { name: "Deutsch" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.getByRole("button", { name: "Angebot prüfen", exact: true })).toBeVisible();
  });

  test("no horizontal scroll", async ({ page }) => {
    await open(page);
    await expectNoHorizontalScroll(page);
  });
});
