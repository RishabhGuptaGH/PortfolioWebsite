import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { CONTACT_LIMITS, contactPayloadSchema } from "@/lib/contact-schema";
import { escapeHtml, isAllowedOrigin, stripControlChars } from "@/lib/security";

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

export interface RateLimiterLike {
  limit(identifier: string): Promise<RateLimitResult>;
}

export interface ContactServiceDeps {
  rateLimiter?: RateLimiterLike | null;
  verifyTurnstile?: (token: string, remoteIp: string) => Promise<boolean>;
  sendEmail?: (payload: {
    name: string;
    email: string;
    message: string;
  }) => Promise<void>;
  isProduction?: boolean;
  env?: Record<string, string | undefined>;
}

export interface ContactResponse {
  status: number;
  body: {
    ok: boolean;
    message: string;
    fieldErrors?: Record<string, string[]>;
  };
  headers?: Record<string, string>;
}

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first && first.length <= 64) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp && realIp.length <= 64) return realIp;
  return "unknown";
}

function createUpstashRateLimiter(
  env: Record<string, string | undefined>,
): RateLimiterLike | null {
  const url = env.UPSTASH_REDIS_REST_URL?.trim();
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  const redis = new Redis({ url, token });
  const ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, "1 h"),
    prefix: "portfolio:contact",
    analytics: false,
  });

  return {
    async limit(identifier: string) {
      const result = await ratelimit.limit(identifier);
      return {
        success: result.success,
        limit: result.limit,
        remaining: result.remaining,
        reset: result.reset,
      };
    },
  };
}

async function defaultVerifyTurnstile(
  token: string,
  remoteIp: string,
  secretKey: string,
): Promise<boolean> {
  if (!token) return false;

  const body = new URLSearchParams();
  body.set("secret", secretKey);
  body.set("response", token);
  if (remoteIp && remoteIp !== "unknown") {
    body.set("remoteip", remoteIp);
  }

  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) return false;
  const data = (await response.json()) as { success?: boolean };
  return data.success === true;
}

async function defaultSendResendEmail(
  payload: { name: string; email: string; message: string },
  config: { apiKey: string; from: string; to: string },
): Promise<void> {
  const safeName = stripControlChars(payload.name, false);
  const safeEmail = stripControlChars(payload.email, false);
  const safeMessage = stripControlChars(payload.message, true);

  const html = `
    <div style="font-family: Inter, system-ui, sans-serif; line-height: 1.6; color: #111827;">
      <h2 style="margin: 0 0 12px;">New portfolio contact submission</h2>
      <p style="margin: 0 0 6px;"><strong>Name:</strong> ${escapeHtml(safeName)}</p>
      <p style="margin: 0 0 16px;"><strong>Reply-To:</strong> ${escapeHtml(safeEmail)}</p>
      <div style="padding: 16px; border: 1px solid #e5e7eb; border-radius: 12px; background: #f9fafb; white-space: pre-wrap;">${escapeHtml(safeMessage)}</div>
    </div>
  `.trim();

  const text = [
    "New portfolio contact submission",
    `Name: ${safeName}`,
    `Reply-To: ${safeEmail}`,
    "",
    safeMessage,
  ].join("\n");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.from,
      to: [config.to],
      reply_to: safeEmail,
      subject: `Portfolio inquiry from ${safeName}`.slice(0, 140),
      html,
      text,
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error("EMAIL_PROVIDER_ERROR");
  }
}

export async function handleContactPost(
  request: Request,
  deps: ContactServiceDeps = {},
): Promise<ContactResponse> {
  const env = deps.env ?? process.env;
  const isProduction = deps.isProduction ?? env.NODE_ENV === "production";

  // 1. Content-Type check
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    return {
      status: 415,
      body: { ok: false, message: "Unsupported content type." },
    };
  }

  // 2. Origin verification (CSRF defense)
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!isAllowedOrigin(origin, host, env.ALLOWED_ORIGINS, env.SITE_URL)) {
    return {
      status: 403,
      body: { ok: false, message: "Request origin is not allowed." },
    };
  }

  // 3. Reject oversized requests early (header + actual body bytes)
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const parsedLength = Number(contentLengthHeader);
    if (!Number.isFinite(parsedLength) || parsedLength > CONTACT_LIMITS.payloadMaxBytes) {
      return {
        status: 413,
        body: { ok: false, message: "Request payload is too large." },
      };
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      status: 400,
      body: { ok: false, message: "Unable to read request body." },
    };
  }

  if (new TextEncoder().encode(rawText).byteLength > CONTACT_LIMITS.payloadMaxBytes) {
    return {
      status: 413,
      body: { ok: false, message: "Request payload is too large." },
    };
  }

  // 4. Parse JSON
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return {
      status: 400,
      body: { ok: false, message: "Invalid JSON payload." },
    };
  }

  // 5. Strict Zod validation (rejects unknown fields & invalid bounds/chars)
  const validated = contactPayloadSchema.safeParse(parsedJson);
  if (!validated.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of validated.error.issues) {
      const key = issue.path.length > 0 ? String(issue.path[0]) : "form";
      fieldErrors[key] ??= [];
      fieldErrors[key].push(issue.message);
    }
    return {
      status: 400,
      body: {
        ok: false,
        message: "Please check your details and try again.",
        fieldErrors,
      },
    };
  }

  const data = validated.data;

  // 6. Honeypot trap — reject silently with generic error so bots cannot probe
  if (data.company.trim().length > 0) {
    return {
      status: 400,
      body: { ok: false, message: "Submission could not be processed." },
    };
  }

  const clientIp = getClientIp(request);

  // 7. Distributed rate limiting (5 submissions per hour per IP via Upstash Redis)
  const rateLimiter =
    deps.rateLimiter !== undefined ? deps.rateLimiter : createUpstashRateLimiter(env);

  if (rateLimiter) {
    try {
      const limitResult = await rateLimiter.limit(clientIp);
      if (!limitResult.success) {
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((limitResult.reset - Date.now()) / 1000),
        );
        return {
          status: 429,
          headers: {
            "Retry-After": String(retryAfterSeconds),
          },
          body: {
            ok: false,
            message: "Too many submissions. Please wait before trying again.",
          },
        };
      }
    } catch {
      return {
        status: 503,
        body: {
          ok: false,
          message: "Unable to process your request right now. Please try again later.",
        },
      };
    }
  } else if (isProduction) {
    // Do not fall back to server memory in production
    return {
      status: 503,
      body: {
        ok: false,
        message: "Contact service is not fully configured. Please use the email link directly.",
      },
    };
  }

  // 8. Verify Cloudflare Turnstile server-side
  const turnstileSecret = env.TURNSTILE_SECRET_KEY?.trim();
  if (deps.verifyTurnstile) {
    let ok = false;
    try {
      ok = await deps.verifyTurnstile(data.turnstileToken, clientIp);
    } catch {
      ok = false;
    }
    if (!ok) {
      return {
        status: 400,
        body: { ok: false, message: "Human verification failed. Please try again." },
      };
    }
  } else if (turnstileSecret) {
    let ok = false;
    try {
      ok = await defaultVerifyTurnstile(data.turnstileToken, clientIp, turnstileSecret);
    } catch {
      ok = false;
    }
    if (!ok) {
      return {
        status: 400,
        body: { ok: false, message: "Human verification failed. Please try again." },
      };
    }
  } else if (isProduction) {
    return {
      status: 503,
      body: {
        ok: false,
        message: "Contact service is not fully configured. Please use the email link directly.",
      },
    };
  }

  // 9. Send email via fixed server-side sender & recipient (reply_to = visitor email)
  if (deps.sendEmail) {
    try {
      await deps.sendEmail({
        name: data.name,
        email: data.email,
        message: data.message,
      });
    } catch {
      return {
        status: 502,
        body: {
          ok: false,
          message: "Unable to deliver your message right now. Please try again later.",
        },
      };
    }
  } else {
    const apiKey = env.RESEND_API_KEY?.trim();
    const from = env.RESEND_FROM?.trim();
    const to = env.RESEND_TO?.trim();

    if (!apiKey || !from || !to) {
      if (isProduction) {
        return {
          status: 503,
          body: {
            ok: false,
            message:
              "Contact service is not fully configured. Please use the email link directly.",
          },
        };
      }
      // Safe non-logging local development acknowledgement
      return {
        status: 200,
        body: {
          ok: true,
          message:
            "Message validated (development preview — configure Resend, Turnstile, and Upstash to send live emails).",
        },
      };
    }

    try {
      await defaultSendResendEmail(
        { name: data.name, email: data.email, message: data.message },
        { apiKey, from, to },
      );
    } catch {
      return {
        status: 502,
        body: {
          ok: false,
          message: "Unable to deliver your message right now. Please try again later.",
        },
      };
    }
  }

  // Never log message contents, name, or email
  return {
    status: 200,
    body: {
      ok: true,
      message: "Message received. Thank you for reaching out — I will respond shortly.",
    },
  };
}
