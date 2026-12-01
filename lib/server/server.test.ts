import { describe, expect, it } from "vitest";
import { getAnalysisJsonSchema } from "../schema";
import { AnalyzeError } from "./errors";
import { parseModelJson } from "./json";

describe("parseModelJson", () => {
  it("parses bare, fenced and prose-wrapped JSON", () => {
    expect(parseModelJson('{"a":1}')).toEqual({ a: 1 });
    expect(parseModelJson('```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(parseModelJson('```\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(parseModelJson('Here you go: {"a":1} done')).toEqual({ a: 1 });
  });

  it("throws BAD_RESPONSE without echoing the text", () => {
    try {
      parseModelJson("secret text {broken");
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(AnalyzeError);
      expect((e as AnalyzeError).code).toBe("BAD_RESPONSE");
      expect((e as Error).message).not.toContain("secret");
    }
  });
});

describe("getAnalysisJsonSchema", () => {
  const schema = getAnalysisJsonSchema() as {
    $schema?: string;
    additionalProperties: boolean;
    required: string[];
    properties: Record<string, unknown>;
  };

  it("is a strict object schema without $schema", () => {
    expect(schema).not.toHaveProperty("$schema");
    expect(schema.additionalProperties).toBe(false);
    expect(schema.required.sort()).toEqual(
      ["customerData", "customerType", "isQuote", "items", "notQuoteReason", "rewrite", "summary", "trade"],
    );
  });

  it("uses none of the keywords Claude rejects", () => {
    const json = JSON.stringify(schema);
    for (const kw of ["oneOf", "minLength", "maxLength", "maxItems", "minimum", "maximum", "pattern"]) {
      expect(json).not.toContain(`"${kw}"`);
    }
  });
});
