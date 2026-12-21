export interface SkillGroup {
  label: string;
  accent: "violet" | "cyan" | "orange" | "rose";
  items: string[];
}

/**
 * Editable default skill groups — no percentage bars, just clear grouped chips.
 */
export const skillGroups: readonly SkillGroup[] = [
  {
    label: "Frontend",
    accent: "violet",
    items: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Accessibility (WCAG 2.2)",
      "Design Tokens",
      "Responsive Systems",
    ],
  },
  {
    label: "Motion & 3D",
    accent: "cyan",
    items: [
      "GSAP & ScrollTrigger",
      "Motion",
      "Lenis",
      "React Three Fiber",
      "GLSL Shaders",
      "SVG Filters",
      "CSS Keyframes",
    ],
  },
  {
    label: "Backend & Data",
    accent: "orange",
    items: [
      "Node.js",
      "REST & Route Handlers",
      "Zod Validation",
      "PostgreSQL",
      "Upstash Redis",
      "Serverless Edge",
      "Email APIs",
    ],
  },
  {
    label: "Security & Quality",
    accent: "rose",
    items: [
      "CSP & Nonces",
      "OWASP Hardening",
      "Rate Limiting",
      "Vitest",
      "Performance Budgets",
      "CI/CD Audits",
      "Cloudflare Turnstile",
    ],
  },
];
