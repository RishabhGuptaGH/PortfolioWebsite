import { describe, expect, it, vi } from "vitest";
import { handleContactPost, type RateLimiterLike } from "@/lib/contact-service";
import { buildCspHeader, escapeHtml, isAllowedOrigin, safeJsonLd } from "@/lib/security";

const ORIGIN = "https://portfolio.example.com";

function makeRequest(
  body: unknown,
  overrides: {
    origin?: string | null;
    host?: string;
    contentType?: string;
    ip?: string;
    contentLength?: string;
    rawBody?: string;
  } = {},
): Request {
  const headers = new Headers();
  headers.set("Content-Type", overrides.contentType ?? "application/json");
  headers.set("Host", overrides.host ?? "portfolio.example.com");
  if (overrides.origin !== null) {
    headers.set("Origin", overrides.origin ?? ORIGIN);
  }
  headers.set("x-forwarded-for", overrides.ip ?? "203.0.113.10");
  if (overrides.contentLength) {
    headers.set("Content-Length", overrides.contentLength);
  }

  return new Request(`${ORIGIN}/api/contact`, {
    method: "POST",
    headers,
    body: overrides.rawBody ?? JSON.stringify(body),
  });
}

function createMemoryRateLimiter(maxPerWindow: number): RateLimiterLike {
  const hits = new Map<string, number>();
  return {
    async limit(id: string) {
      const count = (hits.get(id) ?? 0) + 1;
      hits.set(id, count);
      return {
        success: count <= maxPerWindow,
        limit: maxPerWindow,
        remaining: Math.max(0, maxPerWindow - count),
        reset: Date.now() + 3_600_000,
      };
    },
  };
}

describe("Contact API security & validation", () => {
  const validPayload = {
    name: "Jane Visitor",
    email: "jane@example.org",
    message: "Hello, I would love to collaborate on a web engineering project.",
    company: "",
    turnstileToken: "valid-token",
  };

  it("accepts a valid submission and invokes Turnstile + email sender once", async () => {
    const verifyTurnstile = vi.fn().mockResolvedValue(true);
    const sendEmail = vi.fn().mockResolvedValue(undefined);
    const rateLimiter = createMemoryRateLimiter(5);

    const res = await handleContactPost(makeRequest(validPayload), {
      rateLimiter,
      verifyTurnstile,
      sendEmail,
      isProduction: true,
      env: { SITE_URL: ORIGIN },
    });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(verifyTurnstile).toHaveBeenCalledTimes(1);
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(sendEmail).toHaveBeenCalledWith({
      name: validPayload.name,
      email: validPayload.email,
      message: validPayload.message,
    });
  });

  it("rejects unknown fields via strict Zod validation", async () => {
    const res = await handleContactPost(
      makeRequest({ ...validPayload, extraField: "unexpected" }),
      {
        rateLimiter: createMemoryRateLimiter(5),
        verifyTurnstile: async () => true,
        sendEmail: async () => {},
        isProduction: true,
        env: { SITE_URL: ORIGIN },
      },
    );

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  it("enforces field length bounds (name <= 80, email <= 254, message <= 2000)", async () => {
    const baseDeps = {
      rateLimiter: createMemoryRateLimiter(5),
      verifyTurnstile: async () => true,
      sendEmail: async () => {},
      isProduction: true,
      env: { SITE_URL: ORIGIN },
    };

    const longName = await handleContactPost(
      makeRequest({ ...validPayload, name: "A".repeat(81) }),
      baseDeps,
    );
    expect(longName.status).toBe(400);

    const longEmail = await handleContactPost(
      makeRequest({ ...validPayload, email: `${"a".repeat(250)}@e.co` }),
      baseDeps,
    );
    expect(longEmail.status).toBe(400);

    const longMessage = await handleContactPost(
      makeRequest({ ...validPayload, message: "M".repeat(2001) }),
      baseDeps,
    );
    expect(longMessage.status).toBe(400);
  });

  it("rejects oversized request payloads (>16KB)", async () => {
    const oversized = JSON.stringify({ ...validPayload, message: "X".repeat(20_000) });
    const res = await handleContactPost(
      makeRequest(validPayload, { rawBody: oversized }),
      {
        rateLimiter: createMemoryRateLimiter(5),
        verifyTurnstile: async () => true,
        sendEmail: async () => {},
        isProduction: true,
        env: { SITE_URL: ORIGIN },
      },
    );

    expect(res.status).toBe(413);
    expect(res.body.ok).toBe(false);
  });

  it("rejects CRLF header injection attempts in name or email", async () => {
    const baseDeps = {
      rateLimiter: createMemoryRateLimiter(5),
      verifyTurnstile: async () => true,
      sendEmail: async () => {},
      isProduction: true,
      env: { SITE_URL: ORIGIN },
    };

    const injectedName = await handleContactPost(
      makeRequest({ ...validPayload, name: "Jane\r\nBcc: attacker@evil.com" }),
      baseDeps,
    );
    expect(injectedName.status).toBe(400);

    const injectedEmail = await handleContactPost(
      makeRequest({ ...validPayload, email: "jane@example.org\nCc: bad@evil.com" }),
      baseDeps,
    );
    expect(injectedEmail.status).toBe(400);
  });

  it("rejects spam submissions with a filled honeypot field", async () => {
    const sendEmail = vi.fn().mockResolvedValue(undefined);
    const res = await handleContactPost(
      makeRequest({ ...validPayload, company: "Spam LLC" }),
      {
        rateLimiter: createMemoryRateLimiter(5),
        verifyTurnstile: async () => true,
        sendEmail,
        isProduction: true,
        env: { SITE_URL: ORIGIN },
      },
    );

    expect(res.status).toBe(400);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("rejects disallowed or missing Origin headers", async () => {
    const deps = {
      rateLimiter: createMemoryRateLimiter(5),
      verifyTurnstile: async () => true,
      sendEmail: async () => {},
      isProduction: true,
      env: { SITE_URL: ORIGIN },
    };

    const missing = await handleContactPost(makeRequest(validPayload, { origin: null }), deps);
    expect(missing.status).toBe(403);

    const evil = await handleContactPost(
      makeRequest(validPayload, { origin: "https://evil.example.net" }),
      deps,
    );
    expect(evil.status).toBe(403);
  });

  it("rejects non-JSON Content-Type", async () => {
    const res = await handleContactPost(
      makeRequest(validPayload, { contentType: "text/plain" }),
      {
        rateLimiter: createMemoryRateLimiter(5),
        verifyTurnstile: async () => true,
        sendEmail: async () => {},
        isProduction: true,
        env: { SITE_URL: ORIGIN },
      },
    );
    expect(res.status).toBe(415);
  });

  it("rejects invalid Cloudflare Turnstile tokens", async () => {
    const sendEmail = vi.fn().mockResolvedValue(undefined);
    const res = await handleContactPost(
      makeRequest({ ...validPayload, turnstileToken: "bad-token" }),
      {
        rateLimiter: createMemoryRateLimiter(5),
        verifyTurnstile: async () => false,
        sendEmail,
        isProduction: true,
        env: { SITE_URL: ORIGIN },
      },
    );

    expect(res.status).toBe(400);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("rate limits each IP to 5 submissions per hour and returns 429 on the 6th", async () => {
    const rateLimiter = createMemoryRateLimiter(5);
    const deps = {
      rateLimiter,
      verifyTurnstile: async () => true,
      sendEmail: async () => {},
      isProduction: true,
      env: { SITE_URL: ORIGIN },
    };

    for (let i = 0; i < 5; i++) {
      const res = await handleContactPost(makeRequest(validPayload, { ip: "198.51.100.7" }), deps);
      expect(res.status).toBe(200);
    }

    const sixth = await handleContactPost(makeRequest(validPayload, { ip: "198.51.100.7" }), deps);
    expect(sixth.status).toBe(429);
    expect(sixth.headers?.["Retry-After"]).toBeTruthy();

    // Separate IP is unaffected
    const otherIp = await handleContactPost(makeRequest(validPayload, { ip: "198.51.100.9" }), deps);
    expect(otherIp.status).toBe(200);
  });

  it("fails closed in production when shared Upstash store is not configured", async () => {
    const res = await handleContactPost(makeRequest(validPayload), {
      rateLimiter: null,
      verifyTurnstile: async () => true,
      sendEmail: async () => {},
      isProduction: true,
      env: { SITE_URL: ORIGIN },
    });

    expect(res.status).toBe(503);
  });
});

describe("Security utilities & CSP builder", () => {
  it("builds strict production CSP with per-request nonce and no unsafe-eval", () => {
    const csp = buildCspHeader({ nonce: "abc123==", isDev: false, isHttps: true });
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("'nonce-abc123=='");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("upgrade-insecure-requests");
    expect(csp).not.toContain("unsafe-eval");
  });

  it("omits upgrade-insecure-requests on local HTTP while still banning unsafe-eval in prod mode", () => {
    const csp = buildCspHeader({ nonce: "xyz==", isDev: false, isHttps: false });
    expect(csp).not.toContain("upgrade-insecure-requests");
    expect(csp).not.toContain("unsafe-eval");
  });

  it("escapes HTML and script breakouts safely", () => {
    expect(escapeHtml(`<script>alert("x")</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;",
    );
    expect(safeJsonLd({ text: "</script>" })).not.toContain("</script>");
  });

  it("validates origins strictly", () => {
    expect(isAllowedOrigin("https://example.com", "example.com", "", "https://example.com")).toBe(
      true,
    );
    expect(
      isAllowedOrigin("https://example.com.evil.com", "example.com", "", "https://example.com"),
    ).toBe(false);
    expect(isAllowedOrigin("not-a-url", "example.com")).toBe(false);
  });
});
