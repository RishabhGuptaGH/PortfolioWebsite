import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNextProject, getProjectBySlug, projects } from "@/data/projects";
import { isExternalHttpUrl } from "@/lib/utils";
import { ScrollFadeUp } from "@/components/motion/ScrollReveal";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "@/components/ui/Icons";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return { title: "Project not found" };
  }

  return {
    title: project.title,
    description: project.summary,
    alternates: {
      canonical: `/work/${project.slug}`,
    },
    openGraph: {
      title: project.title,
      description: project.summary,
      type: "article",
    },
  };
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  const nextProject = getNextProject(project.slug);
  const liveUrl = project.links.live && isExternalHttpUrl(project.links.live) ? project.links.live : undefined;
  const codeUrl = project.links.code && isExternalHttpUrl(project.links.code) ? project.links.code : undefined;

  return (
    <article className="mx-auto max-w-6xl px-5 pb-24 pt-28 sm:px-8 lg:pt-36">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/#work"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#bcc1d6] transition-colors hover:text-[#22D3EE]"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          <span>Back to selected work</span>
        </Link>

        <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#989eb6]">
          Case study {project.indexLabel} / {String(projects.length).padStart(2, "0")}
        </span>
      </div>

      {/* Header */}
      <header className="mb-12 space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#22D3EE]">
            {project.category}
          </span>
          <span className="h-[1px] w-6 bg-white/20" aria-hidden="true" />
          <span className="font-mono text-xs text-[#bcc1d6]">{project.year}</span>
          {project.isPlaceholder && (
            <span className="rounded-full border border-[#8B5CF6]/45 bg-[#8B5CF6]/12 px-3 py-0.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#c4b5fd]">
              Template placeholder
            </span>
          )}
        </div>

        <h1 className="font-display text-[clamp(2.5rem,6vw,5rem)] font-medium leading-[1.02] tracking-[-0.035em] text-[#f4f5fa]">
          {project.title}
        </h1>

        <p className="max-w-[65ch] text-lg leading-relaxed text-[#c6cbe0] sm:text-xl">
          {project.subtitle}
        </p>

        {/* Links */}
        <div className="flex flex-wrap items-center gap-4 pt-1">
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-gradient-to-r from-[#8B5CF6]/45 to-[#22D3EE]/35 px-6 py-2.5 text-sm font-semibold text-[#f8fafc] transition-colors hover:from-[#8B5CF6]/65 hover:to-[#22D3EE]/50"
            >
              <span>Live preview</span>
              <ArrowUpRightIcon className="h-4 w-4" />
            </a>
          )}
          {codeUrl && (
            <a
              href={codeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-6 py-2.5 text-sm font-medium text-[#f4f5fa] transition-colors hover:border-white/35 hover:text-[#22D3EE]"
            >
              <span>Source code</span>
              <ArrowUpRightIcon className="h-4 w-4" />
            </a>
          )}
        </div>
      </header>

      {/* Cover */}
      <div className="glass-panel mb-16 overflow-hidden p-2.5 sm:p-4">
        <div className="overflow-hidden rounded-[1.1rem] bg-[#05060A]">
          <Image
            src={project.cover.src}
            alt={project.cover.alt}
            width={project.cover.width}
            height={project.cover.height}
            priority
            sizes="(max-width: 1200px) 100vw, 1152px"
            className="aspect-[16/10] w-full object-cover"
          />
        </div>
      </div>

      {/* Narrative: Problem / Approach / Result + Tools */}
      <div className="mb-20 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-12 lg:col-span-8">
          <ScrollFadeUp className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#a78bfa]">
              Problem
            </h2>
            <p className="max-w-[65ch] text-lg leading-relaxed text-[#e6e9f4]">
              {project.problem}
            </p>
          </ScrollFadeUp>

          <ScrollFadeUp className="space-y-3" delay={0.05}>
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#22D3EE]">
              Approach
            </h2>
            <p className="max-w-[65ch] text-lg leading-relaxed text-[#e6e9f4]">
              {project.approach}
            </p>
          </ScrollFadeUp>

          <ScrollFadeUp className="space-y-3" delay={0.1}>
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#FB923C]">
              Result
            </h2>
            <p className="max-w-[65ch] text-lg leading-relaxed text-[#e6e9f4]">
              {project.result}
            </p>
          </ScrollFadeUp>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="glass-panel space-y-5 p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#f4f5fa]">
              Tools &amp; stack
            </h2>
            <ul className="flex flex-wrap gap-2">
              {project.tools.map((tool) => (
                <li
                  key={tool}
                  className="rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 font-mono text-xs text-[#e6e9f4]"
                >
                  {tool}
                </li>
              ))}
            </ul>
            <div className="border-t border-white/10 pt-4 font-mono text-xs text-[#989eb6]">
              Status: {project.status}
            </div>
          </div>
        </aside>
      </div>

      {/* Gallery */}
      <section aria-labelledby="gallery-heading" className="mb-20 space-y-8">
        <h2
          id="gallery-heading"
          className="font-display text-2xl font-medium tracking-tight text-[#f4f5fa] sm:text-3xl"
        >
          Gallery
        </h2>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {project.gallery.map((item) => (
            <ScrollFadeUp key={item.src}>
              <figure className="glass-panel overflow-hidden p-3">
                <div className="overflow-hidden rounded-[1rem] bg-[#05060A]">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
                <figcaption className="px-2 pb-1 pt-3 font-mono text-xs leading-relaxed text-[#989eb6]">
                  {item.caption}
                </figcaption>
              </figure>
            </ScrollFadeUp>
          ))}
        </div>
      </section>

      {/* Next Project */}
      <section aria-label="Next project" className="border-t border-white/10 pt-14">
        <Link
          href={`/work/${nextProject.slug}`}
          className="glass-panel group flex flex-col justify-between gap-6 p-7 sm:flex-row sm:items-center sm:p-10"
        >
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#22D3EE]">
              Next project &middot; {nextProject.indexLabel}
            </p>
            <h2 className="font-display text-3xl font-medium tracking-tight text-[#f4f5fa] sm:text-4xl">
              {nextProject.title}
            </h2>
            <p className="max-w-[50ch] text-sm text-[#bcc1d6]">
              {nextProject.subtitle}
            </p>
          </div>
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-[#f4f5fa] transition-transform duration-200 group-hover:translate-x-1 group-hover:border-[#22D3EE]">
            <ArrowRightIcon className="h-5 w-5" />
          </span>
        </Link>
      </section>
    </article>
  );
}
