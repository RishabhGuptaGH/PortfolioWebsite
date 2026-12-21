export function generateNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary);
}

export interface CspOptions {
  nonce: string;
  isDev: boolean;
  isHttps?: boolean;
}

/**
 * Builds a strict per-request Content-Security-Policy header.
 * - No unsafe-eval in production.
 * - Allows only Cloudflare Turnstile as an external script/frame/connect origin.
 * - Forces nonce on scripts; styles allow unsafe-inline attributes only for React/GSAP/Motion runtime layout styles if needed,
 *   while keeping script execution strictly nonce-gated.
 */
export function buildCspHeader({ nonce, isDev, isHttps = !isDev }: CspOptions): string {
  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    "https://challenges.cloudflare.com",
    ...(isDev ? ["'unsafe-eval'"] : []),
  ].join(" ");

  const styleSrc = "'self' 'unsafe-inline'";

  const connectSrc = [
    "'self'",
    "https://challenges.cloudflare.com",
    ...(isDev ? ["ws:", "wss:"] : []),
  ].join(" ");

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    `style-src ${styleSrc}`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src ${connectSrc}`,
    "frame-src https://challenges.cloudflare.com",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isHttps ? ["upgrade-insecure-requests"] : []),
  ];

  return directives.join("; ");
}

/**
 * Strips CR, LF, NUL and other C0 control characters (except optional tab/newline for multi-line body).
 */
export function stripControlChars(input: string, allowNewlines = false): string {
  if (allowNewlines) {
    return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  }
  return input.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Escapes text for safe insertion into HTML email bodies.
 */
export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Safe JSON-LD serialization preventing </script> breakout.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

/**
 * Checks whether an incoming request Origin matches the allowed origin set.
 */
export function isAllowedOrigin(
  originHeader: string | null,
  requestHost: string | null,
  envAllowedOrigins?: string,
  siteUrl?: string,
): boolean {
  if (!originHeader) return false;

  let parsedOrigin: string;
  try {
    parsedOrigin = new URL(originHeader).origin;
  } catch {
    return false;
  }

  const allowed = new Set<string>();

  if (siteUrl) {
    try {
      allowed.add(new URL(siteUrl).origin);
    } catch {
      // Ignore malformed SITE_URL
    }
  }

  if (envAllowedOrigins) {
    for (const candidate of envAllowedOrigins.split(",")) {
      const trimmed = candidate.trim();
      if (!trimmed) continue;
      try {
        allowed.add(new URL(trimmed).origin);
      } catch {
        // Ignore malformed entry
      }
    }
  }

  if (requestHost) {
    const cleanHost = requestHost.trim().toLowerCase();
    // Validate host matches hostname(:port) pattern
    if (/^[a-z0-9.-]+(:\d{1,5})?$/.test(cleanHost)) {
      allowed.add(`https://${cleanHost}`);
      allowed.add(`http://${cleanHost}`);
    }
  }

  return allowed.has(parsedOrigin);
}
