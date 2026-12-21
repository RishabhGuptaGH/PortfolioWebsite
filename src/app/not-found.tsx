import Link from "next/link";
import { ArrowLeftIcon } from "@/components/ui/Icons";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[82svh] max-w-4xl flex-col items-center justify-center px-5 py-28 text-center sm:px-8">
      <div className="glass-panel max-w-xl space-y-6 p-10 sm:p-14">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#22D3EE]">
          404 &middot; Signal lost
        </p>
        <h1 className="font-display text-4xl font-medium tracking-tight text-[#f4f5fa] sm:text-5xl">
          Page not found.
        </h1>
        <p className="mx-auto max-w-[42ch] text-base leading-relaxed text-[#bcc1d6]">
          The route you requested does not exist or may have moved. Head back home to explore selected work.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-gradient-to-r from-[#8B5CF6]/45 to-[#22D3EE]/35 px-6 py-3 text-sm font-semibold text-[#f8fafc] transition-colors hover:from-[#8B5CF6]/65 hover:to-[#22D3EE]/50"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>Return home</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
