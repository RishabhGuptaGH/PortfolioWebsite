"use client";

import { useState } from "react";
import type { ProjectItem } from "@/data/projects";
import { ProjectCard } from "@/components/motion/ProjectCard";
import { FollowCursorLabel } from "@/components/motion/FollowCursorLabel";
import { ScrollFadeUp } from "@/components/motion/ScrollReveal";

export function WorkArchiveGrid({ items }: { items: readonly ProjectItem[] }) {
  const [hovering, setHovering] = useState(false);

  return (
    <>
      <FollowCursorLabel active={hovering} label="View project" />
      <div className="space-y-8">
        {items.map((project, index) => (
          <ScrollFadeUp key={project.slug} delay={Math.min(index * 0.06, 0.24)}>
            <ProjectCard
              project={project}
              onHoverChange={setHovering}
              priority={index === 0}
            />
          </ScrollFadeUp>
        ))}
      </div>
    </>
  );
}
