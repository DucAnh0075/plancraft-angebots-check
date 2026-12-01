import type { ProviderId } from "../types";
import { claude } from "./claude";
import { gemini } from "./gemini";
import type { Provider } from "./types";

export const PROVIDERS: Record<ProviderId, Provider> = { claude, gemini };

export function isProviderId(value: unknown): value is ProviderId {
  return value === "claude" || value === "gemini";
}

export function getProvider(id: ProviderId): Provider {
  return PROVIDERS[id];
}

/** The server's own key for a provider (env), or undefined. Read per call. */
export function serverKeyFor(id: ProviderId): string | undefined {
  const value = process.env[PROVIDERS[id].envKey]?.trim();
  return value ? value : undefined;
}

export function defaultModels(): Record<ProviderId, string> {
  return { claude: claude.defaultModel, gemini: gemini.defaultModel };
}
