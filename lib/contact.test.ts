import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const ENV_VARS = [
  "NEXT_PUBLIC_CALCOM_URL",
  "NEXT_PUBLIC_CONTACT_EMAIL",
  "NEXT_PUBLIC_CONTACT_EMAIL_SUBJECT",
  "NEXT_PUBLIC_CONTACT_EMAIL_BODY",
] as const;

const clearEnv = () => {
  for (const key of ENV_VARS) {
    vi.stubEnv(key, "");
  }
};

describe("contactConfig", () => {
  beforeEach(() => {
    vi.resetModules();
    clearEnv();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses fallback values when env vars are unset", async () => {
    const { contactConfig } = await import("./contact");
    expect(contactConfig.calComUrl).toBe("https://cal.com/centurion-studio");
    expect(contactConfig.email).toBe("hello@centurionstudio.example");
    expect(contactConfig.emailSubject).toBe("Discovery call request");
    expect(contactConfig.emailBody).toContain("Power Platform");
  });

  it("uses env values when set", async () => {
    vi.stubEnv("NEXT_PUBLIC_CALCOM_URL", "https://cal.com/firstchoice");
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL", "info@1fcinsurance.com");
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL_SUBJECT", "Insurance quote request");
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL_BODY", "Hello there");

    const { contactConfig } = await import("./contact");

    expect(contactConfig.calComUrl).toBe("https://cal.com/firstchoice");
    expect(contactConfig.email).toBe("info@1fcinsurance.com");
    expect(contactConfig.emailSubject).toBe("Insurance quote request");
    expect(contactConfig.emailBody).toBe("Hello there");
  });

  it("falls back when env var is whitespace-only", async () => {
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL", "   ");
    const { contactConfig } = await import("./contact");
    expect(contactConfig.email).toBe("hello@centurionstudio.example");
  });

  it("trims surrounding whitespace from env values", async () => {
    vi.stubEnv("NEXT_PUBLIC_CALCOM_URL", "  https://cal.com/firstchoice  ");
    const { contactConfig } = await import("./contact");
    expect(contactConfig.calComUrl).toBe("https://cal.com/firstchoice");
  });
});

describe("contactLinks.mailtoHref", () => {
  beforeEach(() => {
    vi.resetModules();
    clearEnv();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("builds a valid mailto with encoded subject and body", async () => {
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL", "info@1fcinsurance.com");
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL_SUBJECT", "Hi there");
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL_BODY", "Plain body text");

    const { contactLinks } = await import("./contact");

    expect(contactLinks.mailtoHref).toBe(
      "mailto:info@1fcinsurance.com?subject=Hi%20there&body=Plain%20body%20text"
    );
  });

  it("decodes already-URL-encoded body before re-encoding (no double-encoding)", async () => {
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL_BODY", "Hello%20world");

    const { contactLinks } = await import("./contact");

    expect(contactLinks.mailtoHref).toContain("body=Hello%20world");
    expect(contactLinks.mailtoHref).not.toContain("body=Hello%2520world");
  });

  it("returns the raw body unchanged when decodeURIComponent throws", async () => {
    // A bare percent sign is invalid encoding and triggers the catch branch.
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL_BODY", "50% off");

    const { contactLinks } = await import("./contact");

    expect(contactLinks.mailtoHref).toContain("body=50%25%20off");
  });

  it("exposes bookingUrl and emailAddress mirroring contactConfig", async () => {
    vi.stubEnv("NEXT_PUBLIC_CALCOM_URL", "https://cal.com/firstchoice");
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL", "info@1fcinsurance.com");

    const { contactConfig, contactLinks } = await import("./contact");

    expect(contactLinks.bookingUrl).toBe(contactConfig.calComUrl);
    expect(contactLinks.emailAddress).toBe(contactConfig.email);
  });
});
