"use client";

import Link from "next/link";
import { ArrowLeftIcon } from "@/components/ui/Icons";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto flex min-h-[82svh] max-w-4xl flex-col items-center justify-center px-5 py-28 text-center sm:px-8">
      <div className="glass-panel max-w-xl space-y-6 p-10 sm:p-14">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FB923C]">
          Unexpected error
        </p>
        <h1 className="font-display text-4xl font-medium tracking-tight text-[#f4f5fa] sm:text-5xl">
          Something interrupted the view.
        </h1>
        <p className="mx-auto max-w-[44ch] text-base leading-relaxed text-[#bcc1d6]">
          An unexpected error occurred while rendering this page. You can retry safely or return home.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center rounded-full border border-white/25 bg-gradient-to-r from-[#FB923C]/80 to-[#F472B6]/75 px-6 py-3 text-sm font-semibold text-[#05060A] transition-opacity hover:opacity-90"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-6 py-3 text-sm font-medium text-[#f4f5fa] hover:border-white/35"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>Return home</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
