import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cn, formatDate } from "./utils";

describe("cn", () => {
  it("merges multiple class strings", () => {
    expect(cn("p-2", "text-sm")).toBe("p-2 text-sm");
  });

  it("dedups conflicting tailwind utilities (last wins)", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
  });

  it("ignores falsy and conditional values", () => {
    expect(cn("a", undefined, null, false, "b")).toBe("a b");
  });

  it("flattens arrays and objects via clsx", () => {
    expect(cn(["a", "b"], { c: true, d: false })).toBe("a b c");
  });
});

describe("formatDate", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Midnight UTC keeps "Today" assertions stable across timezones (TZ shift up to ±14h still floors to 0 days).
    vi.setSystemTime(new Date("2026-05-15T00:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns 'Today' for same-day YYYY-MM-DD input", () => {
    expect(formatDate("2026-05-15")).toBe("Today");
  });

  it("formats days-ago for inputs within the last week", () => {
    const result = formatDate("2026-05-10");
    expect(result).toContain("May 10, 2026");
    expect(result).toMatch(/\(\d+d ago\)$/);
  });

  it("formats weeks-ago for inputs 7-29 days back", () => {
    const result = formatDate("2026-04-30");
    expect(result).toContain("April 30, 2026");
    expect(result).toMatch(/\(\d+w ago\)$/);
  });

  it("formats months-ago for inputs 30-364 days back", () => {
    const result = formatDate("2026-01-15");
    expect(result).toContain("January 15, 2026");
    expect(result).toMatch(/\(\d+mo ago\)$/);
  });

  it("formats years-ago for inputs 365+ days back", () => {
    const result = formatDate("2024-05-15");
    expect(result).toContain("May 15, 2024");
    expect(result).toMatch(/\(\d+y ago\)$/);
  });

  it("accepts ISO strings with explicit time component", () => {
    const result = formatDate("2026-05-10T12:00:00Z");
    expect(result).toMatch(/\(\d+d ago\)$/);
  });
});
