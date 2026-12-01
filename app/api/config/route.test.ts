import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/server", () => ({ connection: async () => {} }));

import { GET } from "./route";

describe("GET /api/config", () => {
  beforeEach(() => {
    delete process.env.ANTHROPIC_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.CLAUDE_MODEL;
    delete process.env.GEMINI_MODEL;
  });
  afterEach(() => {
    delete process.env.ANTHROPIC_API_KEY;
    delete process.env.GEMINI_API_KEY;
  });

  it("returns no server providers and the default models", async () => {
    const res = await GET();
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({
      serverProviders: [],
      models: { claude: "claude-sonnet-5-5", gemini: "gemini-4-hydrogen" },
    });
  });

  it("lists providers whose env key is set, without exposing the key", async () => {
    process.env.GEMINI_API_KEY = "AIzaSECRETSECRETSECRETSECRETSECRETSECRET";
    const text = await (await GET()).text();
    expect(JSON.parse(text).serverProviders).toEqual(["gemini"]);
    expect(text).not.toContain("SECRET");
  });

  it("reflects model overrides", async () => {
    process.env.CLAUDE_MODEL = "claude-haiku-5-5";
    expect((await (await GET()).json()).models.claude).toBe("claude-haiku-5-5");
  });
});
