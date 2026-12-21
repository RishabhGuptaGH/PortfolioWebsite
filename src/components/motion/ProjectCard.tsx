"use client";

import { useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ProjectItem } from "@/data/projects";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { useIsFinePointer, usePrefersReducedMotion } from "@/lib/reduced-motion";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: ProjectItem;
  onHoverChange?: (hovering: boolean) => void;
  className?: string;
  priority?: boolean;
}

/**
 * Interactive project showcase card:
 * - Up to 6-degree tilt + soft pointer light spot on fine-pointer desktop only.
 * - Click expands the project cover image into the /work/[slug] case study page.
 * - Falls back cleanly to standard Link navigation / fade under reduced motion.
 */
export function ProjectCard({
  project,
  onHoverChange,
  className,
  priority = false,
}: ProjectCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const finePointer = useIsFinePointer();
  const reducedMotion = usePrefersReducedMotion();
  const { navigateWithProjectExpand } = usePageTransition();

  const tiltEnabled = finePointer && !reducedMotion;

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!tiltEnabled || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * 12; // max +/- 6 deg
      const rotateX = (0.5 - py) * 12; // max +/- 6 deg

      cardRef.current.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      cardRef.current.style.setProperty("--spot-x", `${(px * 100).toFixed(1)}%`);
      cardRef.current.style.setProperty("--spot-y", `${(py * 100).toFixed(1)}%`);
    },
    [tiltEnabled],
  );

  const handlePointerEnter = useCallback(() => {
    onHoverChange?.(true);
  }, [onHoverChange]);

  const handlePointerLeave = useCallback(() => {
    onHoverChange?.(false);
    if (!cardRef.current) return;
    cardRef.current.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg)";
  }, [onHoverChange]);

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      // Allow modifier clicks (open in new tab) to behave natively
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }
      if (reducedMotion || !imageWrapRef.current) return;

      event.preventDefault();
      const rect = imageWrapRef.current.getBoundingClientRect();
      navigateWithProjectExpand({
        href: `/work/${project.slug}`,
        src: project.cover.src,
        alt: project.cover.alt,
        rect: {
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        },
      });
    },
    [navigateWithProjectExpand, project.cover.alt, project.cover.src, project.slug, reducedMotion],
  );

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "glass-panel group relative overflow-hidden transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform",
        className,
      )}
    >
      {/* Light spot overlay on hover */}
      <div
        aria-hidden="true"
        className="card-spot pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      <Link
        href={`/work/${project.slug}`}
        onClick={handleClick}
        className="relative z-20 grid grid-cols-1 gap-6 p-5 sm:p-7 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-9"
      >
        <div
          ref={imageWrapRef}
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#05060A] lg:col-span-7"
        >
          <Image
            src={project.cover.src}
            alt={project.cover.alt}
            width={project.cover.width}
            height={project.cover.height}
            priority={priority}
            sizes="(max-width: 1024px) 100vw, 56vw"
            className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05060A]/55 via-transparent to-transparent"
          />
        </div>

        <div className="flex flex-col justify-between gap-5 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs tracking-[0.2em] text-[#22D3EE]">
                {project.indexLabel}
              </span>
              <span className="h-[1px] w-6 bg-white/20" aria-hidden="true" />
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#bcc1d6]">
                {project.category}
              </span>
              {project.isPlaceholder && (
                <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#a78bfa]">
                  Placeholder
                </span>
              )}
            </div>

            <h3 className="font-display text-[clamp(1.75rem,3vw,2.6rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[#f4f5fa]">
              {project.title}
            </h3>

            <p className="max-w-[52ch] text-base leading-relaxed text-[#bcc1d6]">
              {project.summary}
            </p>
          </div>

          <div className="space-y-5 pt-2">
            <ul className="flex flex-wrap gap-2" aria-label={`Tools used in ${project.title}`}>
              {project.tools.slice(0, 4).map((tool) => (
                <li
                  key={tool}
                  className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-xs text-[#d6dae8]"
                >
                  {tool}
                </li>
              ))}
            </ul>

            <div className="inline-flex items-center gap-2 text-sm font-medium text-[#f4f5fa] transition-colors group-hover:text-[#22D3EE]">
              <span>Read case study</span>
              <ArrowUpRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
