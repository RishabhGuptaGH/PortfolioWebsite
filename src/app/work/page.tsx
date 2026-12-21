import type { Metadata } from "next";
import Link from "next/link";
import { projects } from "@/data/projects";
import { siteConfig } from "@/data/site";
import { WorkArchiveGrid } from "@/components/sections/WorkArchiveGrid";
import { MaskHeadingReveal } from "@/components/motion/ScrollReveal";
import { ArrowLeftIcon } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: "Work",
  description: `Selected case studies and engineering work by ${siteConfig.name}.`,
  alternates: {
    canonical: "/work",
  },
};

export default function WorkArchivePage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-32 sm:px-8 lg:pt-36">
      <div className="mb-14 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#bcc1d6] transition-colors hover:text-[#22D3EE]"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          <span>Back home</span>
        </Link>

        <div className="space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#a78bfa]">
            Archive &middot; {projects.length} entries
          </p>
          <MaskHeadingReveal>
            <h1 className="font-display text-[clamp(2.4rem,5.5vw,4.6rem)] font-medium leading-[1.03] tracking-[-0.035em] text-[#f4f5fa]">
              Selected work.
            </h1>
          </MaskHeadingReveal>
          <p className="max-w-[60ch] text-lg leading-relaxed text-[#bcc1d6]">
            Placeholder case studies ready to swap with your real projects inside{" "}
            <code className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-sm text-[#f4f5fa]">
              src/data/projects.ts
            </code>
            .
          </p>
        </div>
      </div>

      <WorkArchiveGrid items={projects} />
    </div>
  );
}
