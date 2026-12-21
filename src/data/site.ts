export const siteConfig = {
  /**
   * Default placeholder profile — replace every field below with your real details.
   * No employers, metrics, testimonials, phone numbers, or home addresses are invented.
   */
  isTemplatePlaceholder: true,
  name: "Your Name",
  monogram: "YN",
  title: "Design Engineer & Full-Stack Developer",
  shortRole: "Design Engineer",
  rotatingRoles: [
    "Design Engineer",
    "Creative Developer",
    "Systems Architect",
    "UI Craftsman",
  ],
  oneLinePitch:
    "Crafting calm, resilient web software and tactile interfaces for teams building what comes next.",
  audience: "recruiters, clients, and collaborators",
  availability: "Open to select projects [placeholder]",
  locationLabel: "Location [placeholder — city/region only, no street address]",
  email: "hello@example.com",
  social: {
    github: "https://github.com/your-handle",
    linkedin: "https://www.linkedin.com/in/your-handle",
  },
  aboutParagraphs: [
    "I design and engineer digital products where visual clarity, motion discipline, and application security work together as one system.",
    "This biography is a clearly marked placeholder. Replace these lines in src/data/site.ts with three to five sentences describing your real background, focus areas, and the kinds of problems you enjoy solving.",
    "Every interaction on this site prioritizes fast server-rendered text, keyboard accessibility, reduced-motion respect, and strict client/server boundaries so craft never comes at the expense of reliability.",
  ],
  portrait: {
    src: "/images/portrait-placeholder.webp",
    alt: "Minimalist frosted-glass bust silhouette placeholder with soft violet and cyan rim lighting",
    width: 960,
    height: 1200,
    caption: "Abstract silhouette placeholder — swap with your portrait (metadata stripped)",
  },
  privacyNote:
    "No third-party trackers, ad pixels, or cookies are set on this portfolio. Messages sent through the contact form are processed solely to reply to your inquiry and are not logged.",
} as const;

export function getSiteUrl(): string {
  const configured = process.env.SITE_URL?.trim();
  if (configured) {
    try {
      const parsed = new URL(configured);
      return parsed.origin;
    } catch {
      // Fall back safely if malformed
    }
  }
  return "https://example.com";
}
