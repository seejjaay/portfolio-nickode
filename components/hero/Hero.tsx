import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { Playground } from "./Playground";

/* Hero (DESIGN.md 7.1): who I am on the left; on the right Bidot, showing off a
   few projects. Stacked on narrow screens. */
const TEASERS = ["lokal-md", "verifund-ph", "explore-amadeo", "pencil-whiskers"];

// Only the fields a card shows go to the client.
const teasers = TEASERS.map((slug) => {
  const project = projects.find((p) => p.slug === slug);
  if (!project) throw new Error(`Hero: no project "${slug}"`);
  const { title, category, video } = project;
  return { slug, title, category, video };
});

const button =
  "rounded-control px-7 py-3.5 font-display text-label font-medium uppercase leading-[1.4] tracking-[0.12em] transition-colors duration-200";

export function Hero() {
  return (
    <section id="hero" className="relative z-[1] -mt-[var(--nav-h)] min-h-svh overflow-hidden">
      <div className="grid min-h-svh content-center items-center gap-8 px-[var(--gutter)] pb-6 pt-[calc(var(--nav-h)+24px)] lg:grid-cols-12 lg:gap-10">
        <div className="@container flex min-w-0 flex-col items-start gap-5 lg:col-span-5">
          <p className="font-display text-label font-medium uppercase leading-[1.4] tracking-[0.18em] text-text-muted">{site.role}</p>
          {/* the wordmark is artwork, sized to its column */}
          <h1 className="whitespace-nowrap font-display text-[25cqw] font-semibold uppercase leading-[0.95] text-text">{site.name}</h1>
          <p className="max-w-[42ch] text-lead leading-[1.6] text-text-2">{site.bio}</p>
          <div className="flex flex-wrap gap-3">
            <a href="#work" className={`${button} bg-text text-text-inverse`}>
              See my work
            </a>
            <a href="#contact" className={`${button} border border-border-strong text-text hover:border-text`}>
              Contact me
            </a>
          </div>
        </div>
        <div className="h-[max(420px,calc(100svh-390px))] min-w-0 lg:col-span-7 lg:h-[min(720px,calc(100svh-var(--nav-h)-48px))] lg:min-h-[480px]">
          <Playground projects={teasers} />
        </div>
      </div>
    </section>
  );
}
