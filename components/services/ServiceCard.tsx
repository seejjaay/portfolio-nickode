import Image from "next/image";
import Link from "next/link";
import type { FocusEventHandler } from "react";
import { CardVideo } from "@/components/work/CardVideo";
import type { Service } from "@/content/services";
import { GlitchTrail } from "./GlitchTrail";

export type ServiceProject = { slug: string; title: string; demo?: boolean; video: { src: string; poster: string } };

type Props = { service: Service; project: ServiceProject; total: number; active: boolean; onFocus: FocusEventHandler<HTMLLIElement> };

/* One full-screen service card (DESIGN.md 7.3.1): copy on one side, a matching
   project's demo video on the other, sides alternating. ServiceStack moves it. */
export function ServiceCard({ service, project, total, active, onFocus }: Props) {
  const href = `/projects/${project.slug}`;
  const flip = service.index % 2 === 0;

  return (
    <li className="svc-card" data-svc-card data-tint={service.tint} onFocus={onFocus}>
      <div className="svc-face">
        <div className="relative grid w-full items-center gap-7 md:grid-cols-12 md:gap-14">
          <div className={`order-2 flex flex-col items-start md:col-span-5 ${flip ? "md:order-2" : "md:order-1"}`}>
            <p className="font-display text-label font-medium leading-[1.4] tracking-[0.18em]">
              {service.index} / {total}
            </p>
            <h3 className="mt-3 font-display text-section font-semibold uppercase leading-[1.1] tracking-[0.02em]">
              {service.title}
            </h3>
            <p className="mt-4 max-w-[52ch] text-body leading-[1.65]">{service.summary}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {service.tags.map((tag) => (
                <li key={tag} className="svc-tag font-display text-label font-medium uppercase leading-[1.4] tracking-[0.12em]">
                  {tag}
                </li>
              ))}
            </ul>
          </div>

          <figure className={`order-1 md:col-span-7 ${flip ? "md:order-1" : "md:order-2"}`}>
            <Link href={href} className="svc-shot" aria-label={`View ${project.title}`}>
              <Image src={project.video.poster} alt="" fill sizes="(min-width: 768px) 55vw, 100vw" className="object-cover object-top" />
              <CardVideo src={project.video.src} active={active} />
            </Link>
            <figcaption className="mt-5 flex items-baseline justify-between gap-4">
              <span className="font-display text-label font-medium uppercase tracking-[0.12em]">
                {project.title}
                {project.demo && " (demo project)"}
              </span>
              <Link href={href} className="svc-link font-display text-label font-medium uppercase tracking-[0.12em]">
                View project
              </Link>
            </figcaption>
          </figure>
        </div>
        <GlitchTrail kind={service.id} />
      </div>
    </li>
  );
}
