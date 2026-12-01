import path from "node:path";
import { expect, test as base, type Page, type Route } from "@playwright/test";
import { getDemoReport } from "../lib/demo";
import type { QuoteReport } from "../lib/types";

export const DEMO_PDF = path.join(__dirname, "..", "public", "beispiel-angebot.pdf");
export const MODEL_ID = "claude-test-model-1";
/** Matches KEY_PATTERNS.claude but is not a real key. */
export const FAKE_KEY = "sk-ant-FAKEKEY0123456789abcdefghij";
export const KEY_STORAGE = "angebots-check:key:claude";

/**
 * Console errors that are expected and ignored. Per-test additions go through
 * the `allowConsole` fixture (for example the browser logs every non-2xx
 * response of a mocked API failure as "Failed to load resource").
 * Nothing is ignored globally: the app must not log errors on its own.
 */
const BASE_ALLOWED: RegExp[] = [];

interface Fixtures {
  allowConsole: (pattern: RegExp) => void;
  /** Mocks GET /api/config: no server-side provider, so a key is required. */
  mockConfig: void;
}

export const test = base.extend<Fixtures>({
  allowConsole: [async ({ page }, use) => {
    const allowed = [...BASE_ALLOWED];
    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() !== "error") return;
      const text = m.text();
      if (allowed.some((re) => re.test(text))) return;
      problems.push(`console.error: ${text}`);
    });
    await use((p) => allowed.push(p));
    expect(problems, "unexpected page errors / console errors").toEqual([]);
  }, { auto: true }],
  mockConfig: [
    async ({ page }, use) => {
      await page.route("**/api/config", (route) =>
        route.fulfill({
          json: { serverProviders: [], models: { claude: MODEL_ID, gemini: "gemini-test" } },
        }),
      );
      await use();
    },
    { auto: true },
  ],
});

export { expect };

/** The stored demo report with source "claude" and a model id, as the API would return it. */
export function mockedReport(locale: "de" | "en" = "de"): QuoteReport {
  return { ...getDemoReport(locale), source: "claude", model: MODEL_ID, fileName: "beispiel-angebot.pdf" };
}

export async function mockAnalyze(
  page: Page,
  handler: (route: Route) => Promise<void> | void,
): Promise<{ requests: () => import("@playwright/test").Request[] }> {
  const seen: import("@playwright/test").Request[] = [];
  await page.route("**/api/analyze", async (route) => {
    seen.push(route.request());
    await handler(route);
  });
  return { requests: () => seen };
}

export const fulfillReport =
  (locale: "de" | "en" = "de") =>
  (route: Route) =>
    route.fulfill({ json: mockedReport(locale) });

export const fulfillError = (status: number, code: string, detail?: string) => (route: Route) =>
  route.fulfill({ status, json: { error: { code, ...(detail ? { detail } : {}) } } });

export async function seedKey(page: Page, key = FAKE_KEY) {
  await page.addInitScript(
    ([k, v]) => {
      try {
        window.sessionStorage.setItem(k, v);
      } catch {
        /* ignore */
      }
    },
    [KEY_STORAGE, key],
  );
}

/** Opens the app in a clean state (German, nothing stored). */
export async function open(page: Page) {
  // The config request is fired on mount, so it doubles as a hydration signal.
  const hydrated = page.waitForRequest("**/api/config");
  await page.goto("/");
  await hydrated;
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

export async function uploadDemoPdf(page: Page) {
  await page.locator('input[type="file"]').setInputFiles(DEMO_PDF);
  await expect(page.getByText("beispiel-angebot.pdf").first()).toBeVisible();
}

export function analyzeButton(page: Page) {
  return page.getByRole("button", { name: "Angebot prüfen", exact: true });
}

export async function expectNoHorizontalScroll(page: Page) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(client);
}

export async function openKeyDialogViaUpload(page: Page) {
  await uploadDemoPdf(page);
  await analyzeButton(page).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  return dialog;
}
