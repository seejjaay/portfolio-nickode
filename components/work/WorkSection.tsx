import { SectionHeader } from "@/components/ui/SectionHeader";
import { projects } from "@/content/projects";
import { ProjectCarousel } from "./ProjectCarousel";

/* What I've done (DESIGN.md 7.4): the section header, then the looping project
   carousel. */
export function WorkSection() {
  return (
    <section id="work">
      <div className="pt-[72px]">
        <SectionHeader eyebrow="04 — SELECTED WORK" title="WHAT I'VE DONE" />
      </div>
      <ProjectCarousel projects={projects} />
    </section>
  );
}
