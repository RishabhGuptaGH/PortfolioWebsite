# Animated Portfolio Website

A futuristic, accessible, security-hardened portfolio built with **Next.js (App Router)**, **React**, **strict TypeScript**, **Tailwind CSS v4**, **GSAP** (`ScrollTrigger` + `SplitText`), **Motion**, **Lenis**, and **React Three Fiber**.

> **Note:** All profile text, projects, links, and artwork are clearly marked **placeholder defaults** ready to replace with your real work. No employers, metrics, testimonials, phone numbers, or street addresses are invented.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Serve the production build |
| `npm run typecheck` | Run TypeScript strict checks (`tsc --noEmit`) |
| `npm run lint` | Run ESLint with Next.js Core Web Vitals & TS rules |
| `npm test` | Run Vitest unit & API security tests |
| `npm run audit:prod` | Audit production dependencies |

## Editing content

All portfolio copy and project data live in typed local files (no database or CMS):

1. **Profile, biography, rotating roles & social links**: [src/data/site.ts](src/data/site.ts)
2. **Case studies (`/work` & `/work/[slug]`)**: [src/data/projects.ts](src/data/projects.ts)
3. **Skill groups (no percentage bars)**: [src/data/skills.ts](src/data/skills.ts)
4. **Artwork & portrait**: `public/images/*.webp` (EXIF/location metadata stripped). Replace with your own AVIF/WebP files and update `width`, `height`, and `alt` text.

## Environment variables

Copy `.env.example` to `.env.local` (never commit secrets; never prefix secrets with `NEXT_PUBLIC_`):

| Variable | Required in prod | Purpose |
| --- | --- | --- |
| `SITE_URL` | Yes | Canonical public URL, e.g. `https://yourdomain.com` |
| `TURNSTILE_SITE_KEY` | Yes | Cloudflare Turnstile site key (passed server → client via props) |
| `TURNSTILE_SECRET_KEY` | Yes | Server-only Cloudflare Turnstile secret key |
| `UPSTASH_REDIS_REST_URL` | Yes | Upstash Redis REST URL for shared 5/hour/IP rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | Yes | Upstash Redis REST token |
| `RESEND_API_KEY` | Yes | Server-only Resend API key |
| `RESEND_FROM` | Yes | Verified fixed sender email, e.g. `Portfolio <no-reply@yourdomain.com>` |
| `RESEND_TO` | Yes | Fixed recipient email address |
| `ALLOWED_ORIGINS` | Optional | Comma-separated additional allowed POST origins |

In production, `/api/contact` **fails closed (`503`)** if Upstash, Turnstile, or Resend credentials are missing — it never falls back to server memory.

## Security architecture

- **Dynamic per-request CSP nonce** generated in `src/proxy.ts` (Next.js 16 proxy) with `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, and zero `'unsafe-eval'` in production.
- **Security headers**: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=()`, `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy: same-origin`.
- **Contact form hardening**: Zod `.strict()` schema (rejects unknown fields), max length caps (`name <= 80`, `email <= 254`, `message <= 2000`), 16 KB body limit, CRLF header-injection blocking, hidden honeypot, strict Origin check, Cloudflare Turnstile server verification, Upstash Redis sliding-window rate limit (5/hour/IP), HTML escaping, fixed server sender/recipient (`reply_to` only), generic error responses, and zero logging of message contents.
- **CI & dependency hygiene**: `.github/workflows/ci.yml` runs `npm audit --omit=dev`, `typecheck`, `lint`, `test`, and `build`; `.github/dependabot.yml` keeps npm and GitHub Actions updated weekly.

## Accessibility & motion safeguards

- Respects `prefers-reduced-motion: reduce`: disables Lenis smooth scrolling, sticky pinning/scrub scaling, 3D particles, marquee animation, swirling headline, sunset scroll shifts, silk page sweep, pond ripples, and follow text. Flashlight mode is disabled when reduced motion is enabled.
- Includes skip link, semantic landmarks, single `<h1>` per page, visible focus rings, WCAG 2.2 AA contrast, pause controls on the rotating role title and skills marquee, and `Escape` dismissal for the mobile menu and flashlight mode.
- The 3D particle scene and the Contact pond ripple **never run simultaneously** (coordinated by `CanvasCoordinator`), cap DPR at `1.5`, and pause off screen or when the tab is hidden.

## Deployment on Vercel

1. Push the repository (including `package-lock.json`) to GitHub.
2. Import the repository into Vercel with the Next.js preset.
3. Add all environment variables from `.env.example` under **Project Settings → Environment Variables**.
4. Deploy to production, then verify headers with [securityheaders.com](https://securityheaders.com/) against your public URL.
5. Enable GitHub **Secret Scanning** and **Push Protection** under **Settings → Code security**.

## Two-factor authentication (2FA) checklist

Enable phishing-resistant 2FA (passkey / hardware security key preferred, or TOTP authenticator app — avoid SMS when possible) on:

- [ ] **GitHub** (plus store recovery codes offline)
- [ ] **Vercel** (enable 2FA on your team/account and protect Production env vars)
- [ ] **Domain registrar** (enable 2FA + domain transfer lock)
- [ ] **Email account(s)** (primary login email + `RESEND_TO` inbox + DNS/Cloudflare account)
