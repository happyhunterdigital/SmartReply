import { describe, expect, it, vi, afterEach } from "vitest";
import { DEFAULT_SITE_URL, getSiteUrl } from "../lib/site-url";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getSiteUrl", () => {
  it("defaults to the live hosted.app origin", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(getSiteUrl()).toBe(DEFAULT_SITE_URL);
  });

  it("uses a configured origin and strips trailing slashes", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://smartreply.happyhunterdigital.com/");
    expect(getSiteUrl()).toBe("https://smartreply.happyhunterdigital.com");
  });
});
