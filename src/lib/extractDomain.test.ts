import { describe, expect, it } from "vitest";
import { extractDomain } from "@/lib/extractDomain";

describe("extractDomain", () => {
  it("returns null for empty input", () => {
    expect(extractDomain(undefined)).toBeNull();
    expect(extractDomain("")).toBeNull();
    expect(extractDomain("   ")).toBeNull();
  });

  it("parses https URLs and strips www", () => {
    expect(extractDomain("https://www.example.com/path")).toBe("example.com");
  });

  it("prefixes scheme when host-shaped", () => {
    expect(extractDomain("news.bbc.co.uk/article")).toBe("news.bbc.co.uk");
  });

  it("returns null when no dot without scheme", () => {
    expect(extractDomain("localhost")).toBeNull();
  });

  it("returns null for invalid URLs", () => {
    expect(extractDomain("https://")).toBeNull();
  });
});
