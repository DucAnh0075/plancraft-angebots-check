# Angebots-Check / Quote Check

A tradesperson uploads a quote (PDF, photo) or pastes its text. An AI checks it against a fixed checklist in five categories and returns a 0-100 score, the costliest weaknesses, findings with quotes from the document and ready-to-paste improvements. The report ends with a link to try plancraft. The UI is available in German and English.

Live demo: `<VERCEL_URL>`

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

## Project structure

- `app/` – Next.js App Router: pages, layout and API routes (`/api/analyze`, `/api/config`)
- `components/` – UI components (upload, key dialog, report, FAQ)
- `lib/` – shared logic: types, constants, checklist, scoring, report building, schema validation, PDF metadata, demo data, i18n copy (`i18n.ts`)
- `lib/providers/` – Claude and Gemini adapters behind one provider interface
- `public/` – static assets
