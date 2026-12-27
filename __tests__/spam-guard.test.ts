import { describe, expect, it } from "vitest";
import {
  MAX_FORM_AGE_MS,
  MIN_FORM_FILL_MS,
  isLikelySpam,
} from "../lib/spam-guard";

describe("form spam guard", () => {
  const now = 1_800_000_000_000;

  it("flags a filled honeypot", () => {
    expect(isLikelySpam({ honeypot: "https://spam.example" }, now)).toBe(true);
  });

  it("ignores an empty or missing honeypot", () => {
    expect(isLikelySpam({ honeypot: "" }, now)).toBe(false);
    expect(isLikelySpam({ honeypot: "   " }, now)).toBe(false);
    expect(isLikelySpam({}, now)).toBe(false);
  });

  it("flags submissions faster than a human fill", () => {
    expect(
      isLikelySpam({ startedAt: String(now - MIN_FORM_FILL_MS + 1) }, now)
    ).toBe(true);
  });

  it("allows submissions after the minimum fill time", () => {
    expect(
      isLikelySpam({ startedAt: String(now - MIN_FORM_FILL_MS) }, now)
    ).toBe(false);
    expect(
      isLikelySpam({ startedAt: String(now - 4000) }, now)
    ).toBe(false);
  });

  it("flags stale form tokens", () => {
    expect(
      isLikelySpam({ startedAt: String(now - MAX_FORM_AGE_MS - 1) }, now)
    ).toBe(true);
  });

  it("allows missing or invalid timestamps (no-JS fallback)", () => {
    expect(isLikelySpam({ startedAt: "" }, now)).toBe(false);
    expect(isLikelySpam({ startedAt: "not-a-number" }, now)).toBe(false);
    expect(isLikelySpam({ startedAt: undefined }, now)).toBe(false);
  });
});
