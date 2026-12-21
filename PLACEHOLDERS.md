# Portfolio Content & Placeholders

Fill in the fields below and save this file. Once you're done, tell me to populate the app from `PLACEHOLDERS.md` — I will update all data files, SEO metadata, colors (if changed), images (if provided), and remove all temporary `Placeholder` / `Template entry` badges and helper captions.

> **Security note:** Do **not** paste secrets or API keys (`RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `UPSTASH_REDIS_REST_TOKEN`) into this file. Add those only in `.env.local` and Vercel Project Settings. Also do **not** include a phone number or home/street address (per the plan).

---

## 1. Profile & Identity (`src/data/site.ts`)

- **Full Name:** `Rishabh Gupta`
- **Monogram (1–3 letters for nav badge, loader & favicon):** `RG`
- **Title (shown in browser tab, Open Graph, JSON-LD):** ``
- **Short Role (single primary role):** `[REPLACE — e.g. Full-Stack Developer]`
- **Rotating Hero Roles (3 to 5 short roles, morphs every 3s):**
  - `[Role 1]`
  - `[Role 2]`
  - `[Role 3]`
  - `[Role 4]`
- **One-line Pitch (Hero subtitle & meta description):** `[REPLACE — what you do and for whom]`
- **Target Audience (e.g. recruiters, clients, collaborators):** `[REPLACE]`
- **Availability Pill (Hero top badge):** `Open to internships and meaningful projects`
- **Location Label (city/region only, optional — no street address):** `New Delhi`
- **Public Contact Email (direct `mailto:` link):** `rishabh8184@gmail.com`
- **GitHub URL:** `https://github.com/RishabhGuptaGH`
- **LinkedIn URL:** `https://www.linkedin.com/in/rishabhgupta122/`
- **Other Social Links (optional, leave blank to omit):**
  - `codeforces + https://codeforces.com/profile/RishabhGupta_cf`
- **Public Site URL (for canonical URLs, sitemap, robots, OG — optional until deployed):** `[REPLACE — e.g. https://yourdomain.com]`

---

## 2. About Section (`src/data/site.ts`)

Write 3 to 5 sentences (can be split into 2–4 short paragraphs). Words brighten smoothly as visitors scroll.

- **Paragraph 1:** `[REPLACE]`
- **Paragraph 2:** `[REPLACE]`
- **Paragraph 3:** `[REPLACE]`
- **Paragraph 4 (optional):** `[LEAVE BLANK OR REPLACE]`

### Portrait Image (`public/images/portrait-placeholder.webp`)
- **Portrait option:** `[Keep abstract frosted-glass silhouette / Replace with my file path or attached image / Generate a new stylized silhouette]`
  - Note: If you provide your own photo, I will convert it to WebP (4:5), strip EXIF/location metadata, and update dimensions.
- **Portrait Alt Text:** `[REPLACE]`
- **Portrait Caption (optional):** `[REPLACE — or leave blank]`

---

## 3. Visual Design & Branding (`src/app/globals.css` — optional)

Leave as `"keep default"` if you want to keep the current obsidian/aurora palette.

- **Accent Preference:** `keep default (Violet #8B5CF6 → Cyan #22D3EE, Sunset Orange #FB923C → Rose #F472B6)`
  - Custom primary accent (optional): `[hex or keep default]`
  - Custom secondary accent (optional): `[hex or keep default]`
  - Custom dusk accent 1 (optional): `[hex or keep default]`
  - Custom dusk accent 2 (optional): `[hex or keep default]`
- **Hero / Section Headings (optional custom wording):**
  - Selected Work heading (current: `Case studies shaped with precision.`): `[keep default or replace]`
  - About heading (current: `Calm craft, built to last.`): `[keep default or replace]`
  - Skills heading (current: `Tools, systems & craft.`): `[keep default or replace]`
  - Contact heading (current: `Let's build something thoughtful.`): `[keep default or replace]`
- **Footer Privacy Note (optional):** `[keep default or replace]`

---

## 4. Skills (`src/data/skills.ts`)

Grouped chips shown in the category cards and slow dual-row marquee (no percentage bars). Edit, add, or remove groups and items freely.

- **Group 1 Label:** `[e.g. Frontend]`
  - **Items (comma-separated):** `[e.g. Next.js, React, TypeScript, Tailwind CSS]`
- **Group 2 Label:** `[e.g. Motion & 3D]`
  - **Items (comma-separated):** `[e.g. GSAP, Motion, Lenis, Three.js]`
- **Group 3 Label:** `[e.g. Backend & Data]`
  - **Items (comma-separated):** `[e.g. Node.js, PostgreSQL, Redis, REST APIs]`
- **Group 4 Label:** `[e.g. Security & Quality]`
  - **Items (comma-separated):** `[e.g. CSP, OWASP, Testing, CI/CD]`

---

## 5. Projects (`src/data/projects.ts`)

Keep **3 to 6 projects**. Delete any extra project blocks you don't need, or copy Project 6 if you want more. Avoid inventing unverified numbers — share only real outcomes.

### Project 1
- **Slug (URL path, lowercase-with-hyphens):** `[e.g. acme-dashboard]`
- **Title:** `[REPLACE]`
- **Subtitle (short one-liner):** `[REPLACE]`
- **Category:** `[e.g. Product Engineering]`
- **Year:** `[e.g. 2026]`
- **Status:** `[e.g. Shipped / Open source / Case study]`
- **Summary (2 concise lines for the card):** `[REPLACE]`
- **Problem:** `[REPLACE]`
- **Approach (what you built & trade-offs):** `[REPLACE]`
- **Result (real outcome — qualitative or verified metrics):** `[REPLACE]`
- **Tools / Stack (comma-separated):** `[REPLACE]`
- **Live URL (optional, leave blank to hide button):** `[REPLACE]`
- **Code / GitHub URL (optional, leave blank to hide button):** `[REPLACE]`
- **Cover Image (keep current artwork or provide file path/URL/description):** `[keep current project-alpha.webp / replace with ...]`
- **Cover Alt Text:** `[REPLACE if replacing image]`
- **Gallery Images (optional — list 1 to 4 paths/captions, or keep current):** `[keep current or replace]`
- **Card Accent Gradient (optional):** `keep default (#8B5CF6 → #22D3EE)`

### Project 2
- **Slug:** `[REPLACE]`
- **Title:** `[REPLACE]`
- **Subtitle:** `[REPLACE]`
- **Category:** `[REPLACE]`
- **Year:** `[REPLACE]`
- **Status:** `[REPLACE]`
- **Summary:** `[REPLACE]`
- **Problem:** `[REPLACE]`
- **Approach:** `[REPLACE]`
- **Result:** `[REPLACE]`
- **Tools / Stack (comma-separated):** `[REPLACE]`
- **Live URL (optional):** `[REPLACE]`
- **Code / GitHub URL (optional):** `[REPLACE]`
- **Cover Image:** `[keep current project-beta.webp / replace with ...]`
- **Cover Alt Text:** `[REPLACE if replacing image]`
- **Gallery Images (optional):** `[keep current or replace]`
- **Card Accent Gradient (optional):** `keep default (#22D3EE → #8B5CF6)`

### Project 3
- **Slug:** `[REPLACE]`
- **Title:** `[REPLACE]`
- **Subtitle:** `[REPLACE]`
- **Category:** `[REPLACE]`
- **Year:** `[REPLACE]`
- **Status:** `[REPLACE]`
- **Summary:** `[REPLACE]`
- **Problem:** `[REPLACE]`
- **Approach:** `[REPLACE]`
- **Result:** `[REPLACE]`
- **Tools / Stack (comma-separated):** `[REPLACE]`
- **Live URL (optional):** `[REPLACE]`
- **Code / GitHub URL (optional):** `[REPLACE]`
- **Cover Image:** `[keep current project-gamma.webp / replace with ...]`
- **Cover Alt Text:** `[REPLACE if replacing image]`
- **Gallery Images (optional):** `[keep current or replace]`
- **Card Accent Gradient (optional):** `keep default (#8B5CF6 → #FB923C)`

### Project 4
- **Slug:** `[REPLACE]`
- **Title:** `[REPLACE]`
- **Subtitle:** `[REPLACE]`
- **Category:** `[REPLACE]`
- **Year:** `[REPLACE]`
- **Status:** `[REPLACE]`
- **Summary:** `[REPLACE]`
- **Problem:** `[REPLACE]`
- **Approach:** `[REPLACE]`
- **Result:** `[REPLACE]`
- **Tools / Stack (comma-separated):** `[REPLACE]`
- **Live URL (optional):** `[REPLACE]`
- **Code / GitHub URL (optional):** `[REPLACE]`
- **Cover Image:** `[keep current project-delta.webp / replace with ...]`
- **Cover Alt Text:** `[REPLACE if replacing image]`
- **Gallery Images (optional):** `[keep current or replace]`
- **Card Accent Gradient (optional):** `keep default (#FB923C → #F472B6)`

### Project 5 (optional — remove this block if not needed)
- **Slug:** `[OPTIONAL]`
- **Title:** `[OPTIONAL]`
- **Subtitle:** `[OPTIONAL]`
- **Category:** `[OPTIONAL]`
- **Year:** `[OPTIONAL]`
- **Status:** `[OPTIONAL]`
- **Summary:** `[OPTIONAL]`
- **Problem:** `[OPTIONAL]`
- **Approach:** `[OPTIONAL]`
- **Result:** `[OPTIONAL]`
- **Tools / Stack (comma-separated):** `[OPTIONAL]`
- **Live URL (optional):** `[OPTIONAL]`
- **Code / GitHub URL (optional):** `[OPTIONAL]`
- **Cover Image:** `[OPTIONAL]`
- **Cover Alt Text:** `[OPTIONAL]`
- **Gallery Images (optional):** `[OPTIONAL]`
- **Card Accent Gradient (optional):** `[OPTIONAL]`

### Project 6 (optional — remove this block if not needed)
- **Slug:** `[OPTIONAL]`
- **Title:** `[OPTIONAL]`
- **Subtitle:** `[OPTIONAL]`
- **Category:** `[OPTIONAL]`
- **Year:** `[OPTIONAL]`
- **Status:** `[OPTIONAL]`
- **Summary:** `[OPTIONAL]`
- **Problem:** `[OPTIONAL]`
- **Approach:** `[OPTIONAL]`
- **Result:** `[OPTIONAL]`
- **Tools / Stack (comma-separated):** `[OPTIONAL]`
- **Live URL (optional):** `[OPTIONAL]`
- **Code / GitHub URL (optional):** `[OPTIONAL]`
- **Cover Image:** `[OPTIONAL]`
- **Cover Alt Text:** `[OPTIONAL]`
- **Gallery Images (optional):** `[OPTIONAL]`
- **Card Accent Gradient (optional):** `[OPTIONAL]`

---

## 6. Deployment & Contact Form Checklist (Non-Secret Values Only)

Fill these in **only** if you want me to verify origin/config values in docs or `.env.example` notes. Put actual secrets directly in `.env.local` and Vercel.

- **Production Domain (`SITE_URL`):** `[e.g. https://yourdomain.com]`
- **Additional Allowed Origins (`ALLOWED_ORIGINS`, optional):** `[comma-separated or blank]`
- **Fixed Sender Address (`RESEND_FROM`, e.g. `Portfolio <no-reply@yourdomain.com>`):** `[optional]`
- **Want privacy-friendly analytics (Plausible / Umami / none)?** `none`
