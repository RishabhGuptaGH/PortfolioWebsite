"use client";

import Link from "next/link";
import { siteConfig } from "@/data/site";
import { ArrowUpIcon, ArrowUpRightIcon } from "@/components/ui/Icons";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";

export function Footer() {
  const reducedMotion = usePrefersReducedMotion();

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <footer className="relative border-t border-white/10 bg-[#05060A]/60 backdrop-blur-md">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 py-14 sm:px-8 md:grid-cols-12 md:items-end">
        <div className="space-y-4 md:col-span-6">
          <p className="font-display text-xl font-medium tracking-tight text-[#f4f5fa]">
            {siteConfig.name}
          </p>
          <p className="max-w-[54ch] text-sm leading-relaxed text-[#bcc1d6]">
            {siteConfig.privacyNote}
          </p>
          <p className="font-mono text-xs text-[#989eb6]">
            &copy; {new Date().getFullYear()} {siteConfig.name}. Built with Next.js, TypeScript, and calm motion.
          </p>
        </div>

        <div className="flex flex-col gap-6 md:col-span-6 md:items-end">
          <div className="flex flex-wrap items-center gap-5 text-sm">
            <a
              href={siteConfig.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#d6dae8] transition-colors hover:text-[#22D3EE]"
            >
              GitHub
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </a>
            <a
              href={siteConfig.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#d6dae8] transition-colors hover:text-[#22D3EE]"
            >
              LinkedIn
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </a>
            <a
              href={`mailto:${siteConfig.email}`}
              className="text-[#d6dae8] transition-colors hover:text-[#fb923c]"
            >
              Email
            </a>
            <Link
              href="/work"
              className="text-[#d6dae8] transition-colors hover:text-[#a78bfa]"
            >
              Archive
            </Link>
          </div>

          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-[#f4f5fa] transition-colors hover:border-white/30 hover:bg-white/10"
          >
            Back to top
            <ArrowUpIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
