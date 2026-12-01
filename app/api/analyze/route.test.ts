import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/checklist", () => ({
  getChecklist: () => [
    {
      id: "validity_period",
      title: { de: "Gültigkeit", en: "Validity" },
      lookFor: "validity stated",
    },
  ],
}));
const { buildReport, readProducer } = vi.hoisted(() => ({
  buildReport: vi.fn(),
  readProducer: vi.fn(),
}));
vi.mock("@/lib/report", () => ({ buildReport }));
vi.mock("@/lib/pdfMeta", () => ({ readProducer }));

import Anthropic from "@anthropic-ai/sdk";
import { ApiError } from "@google/genai";
import { API_KEY_HEADER, MAX_UPLOAD_BYTES } from "@/lib/constants";
import { PROVIDERS } from "@/lib/providers";
import { resetRateLimit } from "@/lib/rateLimit";
import { AnalyzeError } from "@/lib/server/errors";
import { POST } from "./route";

const CLAUDE_KEY = "sk-ant-LEAKCANARY1234567890abcdef";
const GEMINI_KEY = "AIzaLEAKCANARYabcdefghijklmnopqrstu";
const LONG_TEXT = "Angebot Malerarbeiten Wohnzimmer streichen, 45 m2, 1200 EUR netto. ".repeat(3);

const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31];
const JPG = [0xff, 0xd8, 0xff, 0xe0];
const PNG = [0x89, 0x50, 0x4e, 0x47];

const validAnalysis = {
  isQuote: true,
  notQuoteReason: null,
  trade: "Maler",
  customerType: "private",
  customerData: [],
  summary: "ok",
  items: [
    {
      id: "validity_period",
      status: "weak",
      evidence: null,
      finding: "f",
      suggestion: "s",
    },
  ],
  rewrite: null,
};

function makeRequest(
  fields: Record<string, string | File | undefined>,
  headers: Record<string, string> = {},
): Request {
  const form = new FormData();
  const base = { locale: "de", market: "DE", provider: "claude" };
  for (const [k, v] of Object.entries({ ...base, ...fields })) {
    if (v !== undefined) form.set(k, v);
  }
  return new Request("http://localhost/api/analyze", {
    method: "POST",
    body: form,
    headers,
  });
}

const file = (bytes: number[] | Uint8Array, type: string, name = "angebot.pdf") =>
  new File([new Uint8Array(bytes)], name, { type });

const withKey = (key = CLAUDE_KEY) => ({ [API_KEY_HEADER]: key });

async function errorOf(res: Response) {
  const body = await res.json();
  return { status: res.status, body };
}

let consoleSpies: ReturnType<typeof vi.spyOn>[];
function consoleOutput(): string {
  return JSON.stringify(consoleSpies.flatMap((s) => s.mock.calls));
}

describe("POST /api/analyze", () => {
  let claudeAnalyze: ReturnType<typeof vi.spyOn>;
  let geminiAnalyze: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    resetRateLimit();
    delete process.env.ANTHROPIC_API_KEY;
    delete process.env.GEMINI_API_KEY;
    buildReport.mockReset().mockReturnValue({ version: 1, marker: "report" });
    readProducer.mockReset().mockResolvedValue({ tool: "word" });
    claudeAnalyze = vi.spyOn(PROVIDERS.claude, "analyze").mockResolvedValue(validAnalysis);
    geminiAnalyze = vi.spyOn(PROVIDERS.gemini, "analyze").mockResolvedValue(validAnalysis);
    consoleSpies = (["log", "info", "warn", "error", "debug"] as const).map((m) =>
      vi.spyOn(console, m).mockImplementation(() => {}),
    );
  });
  afterEach(() => vi.restoreAllMocks());

  describe("request validation", () => {
    it.each([
      ["locale", { locale: "fr" }],
      ["market", { market: "FR" }],
      ["provider", { provider: "openai" }],
      ["missing locale", { locale: undefined }],
    ])("BAD_REQUEST for invalid %s", async (_n, fields) => {
      const res = await POST(makeRequest({ text: LONG_TEXT, ...fields }, withKey()));
      expect(await errorOf(res)).toEqual({ status: 400, body: { error: { code: "BAD_REQUEST" } } });
    });

    it("BAD_REQUEST when the body is not multipart", async () => {
      const res = await POST(
        new Request("http://localhost/api/analyze", { method: "POST", body: "x" }),
      );
      expect((await errorOf(res)).body.error.code).toBe("BAD_REQUEST");
    });

    it("NO_FILE when neither or both of file and text are sent", async () => {
      expect((await errorOf(await POST(makeRequest({}, withKey())))).body.error.code).toBe("NO_FILE");
      const both = makeRequest({ text: LONG_TEXT, file: file(PDF, "application/pdf") }, withKey());
      expect((await errorOf(await POST(both))).body.error.code).toBe("NO_FILE");
      expect(claudeAnalyze).not.toHaveBeenCalled();
    });

    it("UNSUPPORTED_TYPE for an unsupported MIME type", async () => {
      const res = await POST(makeRequest({ file: file(PDF, "application/zip") }, withKey()));
      expect(await errorOf(res)).toEqual({ status: 415, body: { error: { code: "UNSUPPORTED_TYPE" } } });
    });

    it("UNSUPPORTED_TYPE for a supported MIME type with fake magic bytes", async () => {
      const exe = [0x4d, 0x5a, 0x90, 0x00];
      for (const type of ["application/pdf", "image/jpeg", "image/png"]) {
        const res = await POST(makeRequest({ file: file(exe, type) }, withKey()));
        expect((await errorOf(res)).body.error.code).toBe("UNSUPPORTED_TYPE");
      }
      // real PNG bytes claimed as PDF
      const res = await POST(makeRequest({ file: file(PNG, "application/pdf") }, withKey()));
      expect((await errorOf(res)).body.error.code).toBe("UNSUPPORTED_TYPE");
      expect(claudeAnalyze).not.toHaveBeenCalled();
    });

    it("FILE_TOO_LARGE (413) above MAX_UPLOAD_BYTES", async () => {
      const big = new Uint8Array(MAX_UPLOAD_BYTES + 1);
      big.set(PDF);
      const res = await POST(makeRequest({ file: file(big, "application/pdf") }, withKey()));
      expect(await errorOf(res)).toEqual({ status: 413, body: { error: { code: "FILE_TOO_LARGE" } } });
    });

    it("FILE_TOO_LARGE from content-length before parsing", async () => {
      const res = await POST(
        makeRequest({ text: LONG_TEXT }, { ...withKey(), "content-length": String(50 * 1024 * 1024) }),
      );
      expect(res.status).toBe(413);
    });

    it("text length limits", async () => {
      const short = await POST(makeRequest({ text: "zu kurz" }, withKey()));
      expect((await errorOf(short)).body.error.code).toBe("TEXT_TOO_SHORT");
      const long = await POST(makeRequest({ text: "x".repeat(20_001) }, withKey()));
      expect((await errorOf(long)).body.error.code).toBe("TEXT_TOO_LONG");
    });
  });

  describe("key handling", () => {
    it("NO_KEY (401) without header and server key", async () => {
      const res = await POST(makeRequest({ text: LONG_TEXT }));
      expect(await errorOf(res)).toEqual({ status: 401, body: { error: { code: "NO_KEY" } } });
      expect(claudeAnalyze).not.toHaveBeenCalled();
    });

    it("INVALID_KEY by format without calling the provider", async () => {
      const res = await POST(makeRequest({ text: LONG_TEXT }, withKey("hello world")));
      expect(await errorOf(res)).toEqual({ status: 401, body: { error: { code: "INVALID_KEY" } } });
      // a Claude key sent to Gemini
      const res2 = await POST(makeRequest({ text: LONG_TEXT, provider: "gemini" }, withKey(CLAUDE_KEY)));
      expect((await errorOf(res2)).body.error.code).toBe("INVALID_KEY");
      expect(claudeAnalyze).not.toHaveBeenCalled();
      expect(geminiAnalyze).not.toHaveBeenCalled();
    });

    it("uses the server key when no header is sent, the header key otherwise", async () => {
      process.env.ANTHROPIC_API_KEY = "sk-ant-serverkeyserverkeyserver";
      await POST(makeRequest({ text: LONG_TEXT }));
      expect(claudeAnalyze.mock.calls[0][0].apiKey).toBe("sk-ant-serverkeyserverkeyserver");
      await POST(makeRequest({ text: LONG_TEXT }, withKey()));
      expect(claudeAnalyze.mock.calls[1][0].apiKey).toBe(CLAUDE_KEY);
    });
  });

  describe("rate limit", () => {
    it("with the server key: 429 with Retry-After after 10 requests", async () => {
      process.env.ANTHROPIC_API_KEY = "sk-ant-serverkeyserverkeyserver";
      const headers = { "x-forwarded-for": "203.0.113.7, 10.0.0.1" };
      for (let i = 0; i < 10; i++) {
        expect((await POST(makeRequest({ text: LONG_TEXT }, headers))).status).toBe(200);
      }
      const res = await POST(makeRequest({ text: LONG_TEXT }, headers));
      expect(res.status).toBe(429);
      expect((await res.json()).error.code).toBe("TOO_MANY_REQUESTS");
      expect(Number(res.headers.get("retry-after"))).toBeGreaterThan(0);
      // another IP is unaffected
      const other = await POST(
        makeRequest({ text: LONG_TEXT }, { "x-forwarded-for": "198.51.100.1" }),
      );
      expect(other.status).toBe(200);
    });

    it("with a user-supplied key: never rate limited (shared office IP)", async () => {
      const headers = { ...withKey(), "x-forwarded-for": "203.0.113.7" };
      for (let i = 0; i < 25; i++) {
        expect((await POST(makeRequest({ text: LONG_TEXT }, headers))).status).toBe(200);
      }
    });
  });

  describe("success", () => {
    it("returns buildReport's result with no-store and passes the right inputs", async () => {
      const res = await POST(makeRequest({ file: file(PDF, "application/pdf", "mein angebot.pdf") }, withKey()));
      expect(res.status).toBe(200);
      expect(res.headers.get("cache-control")).toBe("no-store");
      expect(await res.json()).toEqual({ version: 1, marker: "report" });

      const call = claudeAnalyze.mock.calls[0][0];
      expect(call.file.mimeType).toBe("application/pdf");
      expect(call.systemPrompt).toContain("validity_period");
      expect(call.jsonSchema).toHaveProperty("properties.items");
      expect(call.jsonSchema).not.toHaveProperty("$schema");
      expect(call.model).toBe("claude-sonnet-5-5");

      expect(readProducer).toHaveBeenCalledTimes(1);
      const [analysis, options] = buildReport.mock.calls[0];
      expect(analysis).not.toHaveProperty("customerData");
      expect(analysis).toEqual({ ...validAnalysis, customerData: undefined });
      expect(options).toEqual({
        market: "DE",
        locale: "de",
        source: "claude",
        model: "claude-sonnet-5-5",
        fileName: "mein angebot.pdf",
        producer: { tool: "word" },
      });
    });

    it("removes the customer data the AI listed before building the report", async () => {
      claudeAnalyze.mockResolvedValue({
        ...validAnalysis,
        customerData: ["Familie Becker", "Lindenstraße 5"],
        summary: "Angebot an Familie Becker.",
        items: [
          {
            id: "validity_period",
            status: "weak",
            evidence: "Familie Becker\nLindenstraße 5\n50667 Köln",
            finding: "f",
            suggestion: "Betreff: Arbeiten bei [Kunde], Lindenstraße 5, 50667 Köln",
          },
        ],
      });
      const res = await POST(makeRequest({ text: LONG_TEXT }, withKey()));
      expect(res.status).toBe(200);
      const [analysis] = buildReport.mock.calls[0];
      expect(analysis).not.toHaveProperty("customerData");
      expect(analysis.summary).toBe("Angebot an [Kunde].");
      expect(analysis.items[0].evidence).toBe("[Kunde]\n50667 Köln");
      expect(analysis.items[0].suggestion).toBe("Betreff: Arbeiten bei [Kunde], 50667 Köln");
    });

    it("pasted text goes to the provider as text/plain, producer is not read", async () => {
      const res = await POST(
        makeRequest({ text: LONG_TEXT, provider: "gemini", locale: "en", market: "UK" }, withKey(GEMINI_KEY)),
      );
      expect(res.status).toBe(200);
      const call = geminiAnalyze.mock.calls[0][0];
      expect(call.file.mimeType).toBe("text/plain");
      expect(new TextDecoder().decode(call.file.bytes)).toBe(LONG_TEXT.trim());
      expect(readProducer).not.toHaveBeenCalled();
      expect(buildReport.mock.calls[0][1]).toMatchObject({ source: "gemini", fileName: null, producer: null });
    });

    it("accepts JPEG and PNG", async () => {
      expect((await POST(makeRequest({ file: file(JPG, "image/jpeg", "a.jpg") }, withKey()))).status).toBe(200);
      expect((await POST(makeRequest({ file: file(PNG, "image/png", "a.png") }, withKey()))).status).toBe(200);
    });

    it("a failing readProducer does not fail the request", async () => {
      readProducer.mockRejectedValue(new Error("pdf broken"));
      const res = await POST(makeRequest({ file: file(PDF, "application/pdf") }, withKey()));
      expect(res.status).toBe(200);
      expect(buildReport.mock.calls[0][1].producer).toBeNull();
    });
  });

  describe("AI response handling", () => {
    it("NOT_A_QUOTE (422) with a truncated detail", async () => {
      claudeAnalyze.mockResolvedValue({
        ...validAnalysis,
        isQuote: false,
        notQuoteReason: "x".repeat(500),
        items: [],
      });
      const res = await POST(makeRequest({ text: LONG_TEXT }, withKey()));
      const { status, body } = await errorOf(res);
      expect(status).toBe(422);
      expect(body.error.code).toBe("NOT_A_QUOTE");
      expect(body.error.detail).toHaveLength(200);
      expect(buildReport).not.toHaveBeenCalled();
    });

    it.each([
      ["schema mismatch", { isQuote: true, items: "nope" }],
      ["not an object", "just a string"],
      ["null", null],
      ["a quote without items", { ...validAnalysis, items: [] }],
    ])("BAD_RESPONSE (502) on %s", async (_n, raw) => {
      claudeAnalyze.mockResolvedValue(raw);
      const res = await POST(makeRequest({ text: LONG_TEXT }, withKey()));
      expect(await errorOf(res)).toEqual({ status: 502, body: { error: { code: "BAD_RESPONSE" } } });
    });
  });

  describe("provider error mapping", () => {
    const apiError = (status: number, type: string) =>
      Anthropic.APIError.generate(status, { type: "error", error: { type, message: "m" } }, undefined, new Headers());
    const gError = (status: number, grpc: string, message = "m") =>
      new ApiError({ status, message: JSON.stringify({ error: { code: status, message, status: grpc } }) });

    const claudeCases: [string, unknown, string, number][] = [
      ["INVALID_KEY", apiError(401, "authentication_error"), "INVALID_KEY", 401],
      ["NO_CREDIT", apiError(402, "billing_error"), "NO_CREDIT", 402],
      ["RATE_LIMITED", apiError(429, "rate_limit_error"), "RATE_LIMITED", 429],
      ["OVERLOADED", apiError(529, "overloaded_error"), "OVERLOADED", 503],
      ["BLOCKED", new AnalyzeError("BLOCKED"), "BLOCKED", 422],
      ["TIMEOUT", new Anthropic.APIConnectionTimeoutError(), "TIMEOUT", 504],
      ["BAD_RESPONSE", new AnalyzeError("BAD_RESPONSE"), "BAD_RESPONSE", 502],
      ["UNKNOWN", new Error("boom"), "UNKNOWN", 500],
    ];
    it.each(claudeCases)("claude %s", async (_n, error, code, status) => {
      claudeAnalyze.mockRejectedValue(error);
      const res = await POST(makeRequest({ text: LONG_TEXT }, withKey()));
      expect(await errorOf(res)).toEqual({ status, body: { error: { code } } });
    });

    const geminiCases: [string, unknown, string, number][] = [
      ["INVALID_KEY", gError(403, "PERMISSION_DENIED"), "INVALID_KEY", 401],
      ["NO_CREDIT", gError(402, "RESOURCE_EXHAUSTED", "Prepay credit balance is depleted"), "NO_CREDIT", 402],
      ["RATE_LIMITED", gError(429, "RESOURCE_EXHAUSTED", "Quota exceeded"), "RATE_LIMITED", 429],
      [
        "FREE_TIER_LIMIT",
        gError(
          429,
          "RESOURCE_EXHAUSTED",
          "You exceeded your current quota, please check your plan and billing details. Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests",
        ),
        "FREE_TIER_LIMIT",
        429,
      ],
      ["OVERLOADED", gError(503, "UNAVAILABLE"), "OVERLOADED", 503],
      ["BLOCKED", new AnalyzeError("BLOCKED"), "BLOCKED", 422],
      ["TIMEOUT", gError(504, "DEADLINE_EXCEEDED"), "TIMEOUT", 504],
      ["BAD_RESPONSE", new AnalyzeError("BAD_RESPONSE"), "BAD_RESPONSE", 502],
      ["UNKNOWN", new Error("boom"), "UNKNOWN", 500],
    ];
    it.each(geminiCases)("gemini %s", async (_n, error, code, status) => {
      geminiAnalyze.mockRejectedValue(error);
      const res = await POST(
        makeRequest({ text: LONG_TEXT, provider: "gemini" }, withKey(GEMINI_KEY)),
      );
      expect(await errorOf(res)).toEqual({ status, body: { error: { code } } });
    });

    it("an unexpected throw inside the handler becomes UNKNOWN 500", async () => {
      buildReport.mockImplementation(() => {
        throw new Error("buildReport exploded");
      });
      const res = await POST(makeRequest({ text: LONG_TEXT }, withKey()));
      expect(await errorOf(res)).toEqual({ status: 500, body: { error: { code: "UNKNOWN" } } });
    });
  });

  describe("key and data hygiene", () => {
    it("never leaks the key, the text or headers into bodies or console output", async () => {
      const secretText = "GEHEIMER-KUNDE-Max-Mustermann-Hauptstr-5 ".repeat(5);
      const leakyMessage = `request failed with key ${CLAUDE_KEY} and ${secretText}`;
      const errors: unknown[] = [
        Object.assign(new Error(leakyMessage), { status: 500 }),
        Anthropic.APIError.generate(
          400,
          { type: "error", error: { type: "invalid_request_error", message: leakyMessage } },
          leakyMessage,
          new Headers({ "x-api-key": CLAUDE_KEY }),
        ),
        new Anthropic.APIConnectionError({ message: leakyMessage }),
      ];
      const bodies: string[] = [];
      for (const error of errors) {
        claudeAnalyze.mockRejectedValue(error);
        const res = await POST(
          makeRequest({ text: secretText }, { ...withKey(), authorization: "Bearer topsecret" }),
        );
        bodies.push(await res.text());
      }
      // also schema failure and success paths
      claudeAnalyze.mockResolvedValue({ isQuote: "yes" });
      bodies.push(await (await POST(makeRequest({ text: secretText }, withKey()))).text());
      claudeAnalyze.mockResolvedValue(validAnalysis);
      bodies.push(await (await POST(makeRequest({ text: secretText }, withKey()))).text());

      const everything = bodies.join("\n") + consoleOutput();
      expect(everything).not.toContain(CLAUDE_KEY);
      expect(everything).not.toContain("LEAKCANARY");
      expect(everything).not.toContain("GEHEIMER-KUNDE");
      expect(everything).not.toContain("topsecret");
      expect(everything).not.toContain("x-api-key");
    });

    it("logs at most code, provider and status", async () => {
      claudeAnalyze.mockRejectedValue(Object.assign(new Error("secret detail"), { status: 500 }));
      await POST(makeRequest({ text: LONG_TEXT }, withKey()));
      const errorSpy = consoleSpies[3];
      expect(errorSpy).toHaveBeenCalledTimes(1);
      expect(errorSpy.mock.calls[0]).toEqual([
        "analyze failed",
        { code: "UNKNOWN", provider: "claude", status: 500 },
      ]);
    });

    it("passes the key only to the provider call, never in the URL-ish fields", async () => {
      await POST(makeRequest({ text: LONG_TEXT }, withKey()));
      const call = claudeAnalyze.mock.calls[0][0];
      expect(call.systemPrompt).not.toContain(CLAUDE_KEY);
      expect(call.userPrompt).not.toContain(CLAUDE_KEY);
    });
  });
});
