# Angebots-Check / Quote Check

A tradesperson uploads a quote (PDF, photo) or pastes its text. An AI checks it against a fixed checklist in five categories and returns a 0-100 score, the costliest weaknesses, findings with quotes from the document and ready-to-paste improvements. The report ends with a link to try plancraft. The UI is available in German and English.

Live demo: https://plancraft-angebots-check.vercel.app

Concept prototype. Not an official plancraft product.

## Quick start

```bash
npm ci
cp .env.example .env.local   # optional
npm run dev
```

Open http://localhost:3000. The example quote works without any key.

## API keys

- Testers enter their own Claude (Anthropic) or Gemini (Google) key in the browser.
- The key is kept in the tab's `sessionStorage`, sent per request in the `x-provider-key` header, and never stored or logged by the server.
- Optional server-side keys skip the dialog for that provider: set `ANTHROPIC_API_KEY` and/or `GEMINI_API_KEY` in `.env.local`.

## Switching provider and model

The provider is chosen in the UI (`claude` or `gemini`). Default models live in `lib/providers/*.ts`; override them with env vars:

```
CLAUDE_MODEL=<model id>
GEMINI_MODEL=<model id>
```

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm test` | Unit tests (Vitest) |
| `npm run typecheck` | `next typegen && tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run test:e2e` | End-to-end tests (Playwright) |

## Testing

- **Unit tests:** `npm test` (Vitest, `lib/**` and `app/**`).
- **End-to-end tests:** `npm run test:e2e`. Playwright builds the app and runs the production server on port 3107 (an already running server is reused). Run `npx playwright install chromium` once beforehand. Two projects run in Chromium: desktop (1440x900) and mobile (390x844).
- **Coverage:** landing in DE/EN and navbar CTA tracking params, the built-in demo (scan view, report with score 47, result CTA), the API-key dialog (format check, key only in the `x-provider-key` header and sessionStorage, rejected-key flow, focus trap, Esc), the success path with the model name, error states (not a quote, text too short, unsupported file, network failure), double-submit protection, FAQ keyboard access, no horizontal scroll at 390px and no console errors.
- **No real API key is used.** `/api/analyze` and `/api/config` are mocked with `page.route`; the suite needs no network access beyond the local server and makes no paid calls.

## Project structure

- `app/` – Next.js App Router: pages, layout and API routes (`/api/analyze`, `/api/config`)
- `components/` – UI components (upload, key dialog, report, FAQ)
- `lib/` – shared logic: types, constants, checklist, scoring, report building, schema validation, PDF metadata, demo data, i18n copy (`i18n.ts`)
- `lib/providers/` – Claude and Gemini adapters behind one provider interface
- `public/` – static assets
