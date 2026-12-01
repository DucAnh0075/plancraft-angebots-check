import { connection } from "next/server";
import { defaultModels, PROVIDERS, serverKeyFor } from "@/lib/providers";
import type { AppConfig, ProviderId } from "@/lib/types";

export async function GET(): Promise<Response> {
  // Env vars must be read per request, not frozen into a build-time prerender.
  await connection();

  const serverProviders = (Object.keys(PROVIDERS) as ProviderId[]).filter(
    (id) => serverKeyFor(id) !== undefined,
  );
  const config: AppConfig = { serverProviders, models: defaultModels() };
  return Response.json(config, { headers: { "Cache-Control": "no-store" } });
}
