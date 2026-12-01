import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, clientIp, resetRateLimit } from "./rateLimit";

describe("checkRateLimit", () => {
  beforeEach(resetRateLimit);

  it("allows up to max requests per window, then blocks with retry-after", () => {
    for (let i = 0; i < 3; i++) {
      expect(checkRateLimit("ip", 1000 + i, 3, 60_000).allowed).toBe(true);
    }
    const blocked = checkRateLimit("ip", 2000, 3, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(59);
  });

  it("slides: old hits expire", () => {
    for (let i = 0; i < 3; i++) checkRateLimit("ip", 0, 3, 60_000);
    expect(checkRateLimit("ip", 59_999, 3, 60_000).allowed).toBe(false);
    expect(checkRateLimit("ip", 60_001, 3, 60_000).allowed).toBe(true);
  });

  it("tracks keys separately", () => {
    checkRateLimit("a", 0, 1, 1000);
    expect(checkRateLimit("a", 1, 1, 1000).allowed).toBe(false);
    expect(checkRateLimit("b", 1, 1, 1000).allowed).toBe(true);
  });
});

describe("clientIp", () => {
  it("takes the first x-forwarded-for entry", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": " 1.2.3.4 , 5.6.7.8" }))).toBe("1.2.3.4");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
