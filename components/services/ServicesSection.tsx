import { projects } from "@/content/projects";
import { services } from "@/content/services";
import { ServiceStack } from "./ServiceStack";

/* What I offer (DESIGN.md 7.3.1): a full-screen title card, then one card per
   service, each rising over the last. Only the fields a card shows are passed
   to the client. */
const items = services.map((service) => {
  const project = projects.find((p) => p.slug === service.project);
  if (!project) throw new Error(`services.ts: no project "${service.project}"`);
  const { slug, title, demo, video } = project;
  return { service, project: { slug, title, demo, video } };
});

export function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-title">
      <ServiceStack items={items} />
    </section>
  );
}
