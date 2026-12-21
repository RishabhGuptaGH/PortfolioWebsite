export interface ProjectGalleryItem {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
}

export interface ProjectItem {
  slug: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  status: string;
  isPlaceholder: boolean;
  accentFrom: string;
  accentTo: string;
  cover: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  summary: string;
  problem: string;
  approach: string;
  result: string;
  tools: string[];
  gallery: ProjectGalleryItem[];
  links: {
    live?: string;
    code?: string;
  };
}

/**
 * Placeholder case studies. Replace with your own real projects, metrics, and links.
 * Per the brief, no project numbers, employers, or testimonials are fabricated here.
 */
export const projects: readonly ProjectItem[] = [
  {
    slug: "project-alpha",
    indexLabel: "01",
    title: "Project Alpha",
    subtitle: "Placeholder case study — Design system & product interface",
    category: "Product Engineering",
    year: "2026 [placeholder]",
    status: "Template entry",
    isPlaceholder: true,
    accentFrom: "#8B5CF6",
    accentTo: "#22D3EE",
    cover: {
      src: "/images/project-alpha.webp",
      alt: "Translucent frosted-glass prism array refracting violet and cyan light beams across dark brushed metal ripples",
      width: 1600,
      height: 1000,
    },
    summary:
      "Replace this summary with a concise two-line explanation of what you built, who it served, and why it mattered.",
    problem:
      "[Placeholder] Describe the core user or business problem that existed before this project began. Focus on constraints, ambiguity, and what made the problem interesting.",
    approach:
      "[Placeholder] Explain the architecture, interaction design, and engineering trade-offs you made. Note what you prototyped, simplified, or intentionally left out.",
    result:
      "[Placeholder — replace with real verified outcome] Summarize qualitative or measurable outcomes once you swap in real project data. Do not leave unverified numbers in production.",
    tools: ["Next.js", "TypeScript", "Tailwind CSS", "Design Tokens", "Playwright"],
    gallery: [
      {
        src: "/images/project-alpha-detail.webp",
        alt: "Close-up detail of refracted violet and cyan light passing through stacked frosted glass prisms",
        width: 1280,
        height: 800,
        caption: "Detail plate placeholder — swap with interface screenshot or architecture diagram.",
      },
      {
        src: "/images/project-alpha.webp",
        alt: "Wide view of the frosted-glass prism array visual for Project Alpha",
        width: 1600,
        height: 1000,
        caption: "Overview visual placeholder — swap with live product capture.",
      },
    ],
    links: {
      live: "https://example.com/project-alpha",
      code: "https://github.com/your-handle/project-alpha",
    },
  },
  {
    slug: "project-beta",
    indexLabel: "02",
    title: "Project Beta",
    subtitle: "Placeholder case study — Real-time web platform",
    category: "Full-Stack Architecture",
    year: "2026 [placeholder]",
    status: "Template entry",
    isPlaceholder: true,
    accentFrom: "#22D3EE",
    accentTo: "#8B5CF6",
    cover: {
      src: "/images/project-beta.webp",
      alt: "Floating concentric translucent glass rings hovering above a dark mirror plane illuminated by cyan caustics",
      width: 1600,
      height: 1000,
    },
    summary:
      "Replace this summary with your second flagship project. Highlight the system constraint you resolved and the experience you delivered.",
    problem:
      "[Placeholder] Outline the bottleneck, reliability issue, or workflow gap that prompted this build.",
    approach:
      "[Placeholder] Walk through how you structured the backend boundaries, state updates, validation rules, and performance budgets.",
    result:
      "[Placeholder — replace with real verified outcome] Record what shipped and how people or teams responded after launch.",
    tools: ["React", "TypeScript", "Node.js", "PostgreSQL", "Zod"],
    gallery: [
      {
        src: "/images/project-beta-detail.webp",
        alt: "Close-up crop of floating concentric glass rings reflecting cool cyan edge light",
        width: 1280,
        height: 800,
        caption: "Detail plate placeholder — swap with system view or performance capture.",
      },
      {
        src: "/images/project-beta.webp",
        alt: "Wide view of concentric glass rings artwork for Project Beta",
        width: 1600,
        height: 1000,
        caption: "Overview visual placeholder — swap with primary application view.",
      },
    ],
    links: {
      live: "https://example.com/project-beta",
      code: "https://github.com/your-handle/project-beta",
    },
  },
  {
    slug: "project-gamma",
    indexLabel: "03",
    title: "Project Gamma",
    subtitle: "Placeholder case study — Interactive visualization & motion",
    category: "Creative Engineering",
    year: "2025 [placeholder]",
    status: "Template entry",
    isPlaceholder: true,
    accentFrom: "#8B5CF6",
    accentTo: "#FB923C",
    cover: {
      src: "/images/project-gamma.webp",
      alt: "Sculptural dark smoked-glass ribbons carrying luminous optical fibers shifting from violet to warm sunset orange",
      width: 1600,
      height: 1000,
    },
    summary:
      "Replace this summary with a motion, shader, or visual storytelling build where craft and frame-rate discipline both mattered.",
    problem:
      "[Placeholder] Explain why static presentation fell short and what accessibility or device-tier limits had to be respected.",
    approach:
      "[Placeholder] Detail how you balanced visual expressiveness with progressive enhancement, reduced-motion modes, and graceful WebGL fallbacks.",
    result:
      "[Placeholder — replace with real verified outcome] Share real Lighthouse findings, user feedback, or launch milestones here.",
    tools: ["WebGL", "Three.js", "GSAP", "GLSL", "CSS Filters"],
    gallery: [
      {
        src: "/images/project-gamma-detail.webp",
        alt: "Close-up of fine luminous threads inside dark smoked glass transitioning from violet to orange",
        width: 1280,
        height: 800,
        caption: "Detail plate placeholder — swap with motion study frame.",
      },
      {
        src: "/images/project-gamma.webp",
        alt: "Wide view of smoked-glass optical ribbon artwork for Project Gamma",
        width: 1600,
        height: 1000,
        caption: "Overview visual placeholder — swap with final scene capture.",
      },
    ],
    links: {
      live: "https://example.com/project-gamma",
      code: "https://github.com/your-handle/project-gamma",
    },
  },
  {
    slug: "project-delta",
    indexLabel: "04",
    title: "Project Delta",
    subtitle: "Placeholder case study — Security-first developer tooling",
    category: "Application Security",
    year: "2025 [placeholder]",
    status: "Template entry",
    isPlaceholder: true,
    accentFrom: "#FB923C",
    accentTo: "#F472B6",
    cover: {
      src: "/images/project-delta.webp",
      alt: "Layered matte obsidian topographic terraces bathed in soft twilight gradients of rose and sunset orange",
      width: 1600,
      height: 1000,
    },
    summary:
      "Replace this summary with a tool, CLI, library, or internal platform you designed to raise engineering confidence.",
    problem:
      "[Placeholder] Describe the repetitive error, risk surface, or developer friction your project addressed.",
    approach:
      "[Placeholder] Document the threat model, API ergonomics, test strategy, and strict validation invariants you built.",
    result:
      "[Placeholder — replace with real verified outcome] Summarize actual adoption, workflow clarity, or audit outcomes here.",
    tools: ["TypeScript", "Security Headers", "Vitest", "GitHub Actions", "Edge APIs"],
    gallery: [
      {
        src: "/images/project-delta-detail.webp",
        alt: "Close-up of layered matte dark terraces illuminated by warm rose and amber mist",
        width: 1280,
        height: 800,
        caption: "Detail plate placeholder — swap with tooling output or diagram.",
      },
      {
        src: "/images/project-delta.webp",
        alt: "Wide view of twilight obsidian terraces artwork for Project Delta",
        width: 1600,
        height: 1000,
        caption: "Overview visual placeholder — swap with repository overview.",
      },
    ],
    links: {
      live: "https://example.com/project-delta",
      code: "https://github.com/your-handle/project-delta",
    },
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getNextProject(slug: string): ProjectItem {
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return projects[0]!;
  return projects[(index + 1) % projects.length]!;
}
