import { beforeEach, describe, expect, it, vi } from "vitest";

const { generateContent, ctorArgs } = vi.hoisted(() => ({
  generateContent: vi.fn(),
  ctorArgs: vi.fn(),
}));

vi.mock("@google/genai", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@google/genai")>();
  class FakeGoogleGenAI {
    models = { generateContent };
    constructor(options: unknown) {
      ctorArgs(options);
    }
  }
  return { ...actual, GoogleGenAI: FakeGoogleGenAI };
});

import { ApiError } from "@google/genai";
import { AnalyzeError } from "../server/errors";
import { gemini } from "./gemini";
import type { AnalyzeInput } from "./types";

const input = (over: Partial<AnalyzeInput> = {}): AnalyzeInput => ({
  file: { bytes: new Uint8Array([0xff, 0xd8, 0xff]), mimeType: "image/jpeg" },
  systemPrompt: "sys",
  userPrompt: "user",
  jsonSchema: { type: "object" },
  apiKey: "AIzaSyAbcdefghijklmnopqrstuvwxyz0123456",
  ...over,
});

const reply = (text: string | undefined, finishReason = "STOP", promptFeedback?: object) => ({
  candidates: promptFeedback ? [] : [{ finishReason }],
  promptFeedback,
  text,
});

describe("gemini.analyze", () => {
  beforeEach(() => {
    generateContent.mockReset();
    ctorArgs.mockReset();
    delete process.env.GEMINI_MODEL;
  });

  it("sends inline data, JSON mime type and schema, system instruction, retry options", async () => {
    generateContent.mockResolvedValue(reply('{"a":1}'));
    await expect(gemini.analyze(input())).resolves.toEqual({ a: 1 });
    const [params] = generateContent.mock.calls[0];
    expect(params.model).toBe("gemini-4-hydrogen");
    const parts = params.contents[0].parts;
    expect(parts[0].inlineData.mimeType).toBe("image/jpeg");
    expect(parts[0].inlineData.data).toBe(Buffer.from([0xff, 0xd8, 0xff]).toString("base64"));
    expect(parts[1]).toEqual({ text: "user" });
    expect(params.config.systemInstruction).toBe("sys");
    expect(params.config.responseMimeType).toBe("application/json");
    expect(params.config.responseJsonSchema).toEqual({ type: "object" });
    expect(params.config).not.toHaveProperty("temperature");
    expect(params.config.thinkingConfig.thinkingLevel).toBe("MEDIUM");
    expect(params.config.maxOutputTokens).toBeGreaterThanOrEqual(16_000);
    expect(ctorArgs.mock.calls[0][0].httpOptions).toMatchObject({
      timeout: 240_000,
      retryOptions: { attempts: 2 },
    });
  });

  it("sends pasted text as a delimited text part", async () => {
    generateContent.mockResolvedValue(reply("{}"));
    await gemini.analyze(
      input({ file: { bytes: new TextEncoder().encode("Angebot"), mimeType: "text/plain" } }),
    );
    const part = generateContent.mock.calls[0][0].contents[0].parts[0];
    expect(part.text).toContain("<quote_document>");
    expect(part).not.toHaveProperty("inlineData");
  });

  it("honours GEMINI_MODEL", async () => {
    generateContent.mockResolvedValue(reply("{}"));
    process.env.GEMINI_MODEL = "gemini-3.5-flash-lite";
    await gemini.analyze(input());
    expect(generateContent.mock.calls[0][0].model).toBe("gemini-3.5-flash-lite");
  });

  it("maps blocked / truncated / empty / invalid responses", async () => {
    const codeOf = async () => {
      try {
        await gemini.analyze(input());
      } catch (e) {
        return gemini.mapError(e);
      }
    };
    generateContent.mockResolvedValue(reply(undefined, "STOP", { blockReason: "SAFETY" }));
    expect(await codeOf()).toBe("BLOCKED");
    generateContent.mockResolvedValue(reply("{}", "SAFETY"));
    expect(await codeOf()).toBe("BLOCKED");
    generateContent.mockResolvedValue(reply("{}", "RECITATION"));
    expect(await codeOf()).toBe("BLOCKED");
    generateContent.mockResolvedValue(reply('{"a":', "MAX_TOKENS"));
    expect(await codeOf()).toBe("BAD_RESPONSE");
    generateContent.mockResolvedValue(reply(undefined));
    expect(await codeOf()).toBe("BAD_RESPONSE");
    generateContent.mockResolvedValue(reply("nope"));
    expect(await codeOf()).toBe("BAD_RESPONSE");
    generateContent.mockResolvedValue({ candidates: [], text: undefined });
    expect(await codeOf()).toBe("BAD_RESPONSE");
  });
});

describe("gemini.mapError", () => {
  const apiError = (status: number, grpc: string, message: string, reason?: string) =>
    new ApiError({
      status,
      message: JSON.stringify({
        error: {
          code: status,
          message,
          status: grpc,
          details: reason ? [{ "@type": "x", reason }] : undefined,
        },
      }),
    });

  it.each([
    [apiError(400, "INVALID_ARGUMENT", "API key not valid. Please pass a valid API key.", "API_KEY_INVALID"), "INVALID_KEY"],
    [apiError(403, "PERMISSION_DENIED", "denied"), "INVALID_KEY"],
    [apiError(401, "UNAUTHENTICATED", "no"), "INVALID_KEY"],
    [apiError(402, "RESOURCE_EXHAUSTED", "Prepay credit balance is depleted"), "NO_CREDIT"],
    [apiError(400, "FAILED_PRECONDITION", "enable billing"), "NO_CREDIT"],
    [apiError(429, "RESOURCE_EXHAUSTED", "Quota exceeded for requests per minute"), "RATE_LIMITED"],
    [apiError(429, "RESOURCE_EXHAUSTED", "Spend cap reached"), "NO_CREDIT"],
    // Live wording (2026-12) mentions billing too, but it is the free tier.
    [
      apiError(
        429,
        "RESOURCE_EXHAUSTED",
        "You exceeded your current quota, please check your plan and billing details.\n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 0, model: gemini-4-carbon",
      ),
      "FREE_TIER_LIMIT",
    ],
    [apiError(429, "RESOURCE_EXHAUSTED", "Generate content requests per day limit exceeded on Free Tier."), "FREE_TIER_LIMIT"],
    [apiError(503, "UNAVAILABLE", "overloaded"), "OVERLOADED"],
    [apiError(500, "INTERNAL", "oops"), "OVERLOADED"],
    [apiError(504, "DEADLINE_EXCEEDED", "slow"), "TIMEOUT"],
    [apiError(404, "NOT_FOUND", "model"), "UNKNOWN"],
    [new ApiError({ status: 500, message: "plain text, not json" }), "OVERLOADED"],
    [Object.assign(new Error("x"), { name: "AbortError" }), "TIMEOUT"],
    [new Error("The operation was aborted"), "TIMEOUT"],
    [new AnalyzeError("BLOCKED"), "BLOCKED"],
    [new Error("boom"), "UNKNOWN"],
    [undefined, "UNKNOWN"],
  ])("%#", (error, expected) => {
    expect(gemini.mapError(error)).toBe(expected);
  });

  it("looksLikeKey uses the shared pattern", () => {
    expect(gemini.looksLikeKey("AIzaSyAbcdefghijklmnopqrstuvwxyz0123456")).toBe(true);
    expect(gemini.looksLikeKey("sk-ant-api03-abcdefghijklmnopqrstuvwxyz")).toBe(false);
    expect(gemini.looksLikeKey("short")).toBe(false);
  });
});
