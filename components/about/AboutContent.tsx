import Image from "next/image";
import type { CSSProperties } from "react";
import { about } from "@/content/about";
import { MaskIcon } from "@/components/ui/MaskIcon";
import { ViewStackButton } from "./AboutSlider";

/* About (DESIGN.md 7.2): photo left, copy and info panel right. Each element
   rises in as it scrolls into view; `--i` staggers them. */
const reveal = (i: number) => ({ "data-reveal": "", style: { "--i": i } as CSSProperties });

export function AboutContent() {
  return (
    <div className="relative w-full px-[var(--gutter)] py-16 md:py-[120px]">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-20">
        <div
          {...reveal(0)}
            className="relative aspect-[440/560] w-full max-w-[340px] shrink-0 overflow-hidden lg:max-w-none lg:w-[360px] xl:w-[440px] rounded-card border border-border bg-bg-raised"
        >
          <Image
            src="/assets/about/portrait.webp"
            alt="CJ Nicko Rosales"
            width={1000}
            height={1086}
            sizes="(min-width: 1280px) 440px, 360px"
            className="size-full object-contain object-bottom"
          />
        </div>

        <div className="@container flex min-w-0 flex-1 flex-col items-start gap-6">
          <p
            {...reveal(1)}
            className="font-display text-label font-normal uppercase leading-[1.4] tracking-[0.18em] text-text-muted"
          >
            {about.eyebrow}
          </p>
          <div {...reveal(2)}
            className="flex flex-col gap-[14px]">
            <h2 className="font-display text-section font-medium uppercase leading-[1.1] tracking-[0.04em] text-text">
              {about.title}
            </h2>
            <span aria-hidden className="block h-[2px] w-8 bg-text" />
          </div>
          <p
            {...reveal(3)}
            className="text-body leading-[1.7] text-text-2"
          >
            {about.intro}
          </p>
          <dl
            {...reveal(4)}
            className="grid w-full gap-x-12 @[520px]:grid-cols-2 gap-y-4 rounded-control border border-border-strong p-7"
          >
            {about.info.map(({ key, value }) => (
              <div key={key} className="flex min-w-0 items-center gap-3">
                <dt className="font-display text-label font-medium uppercase leading-[1.4] tracking-[0.08em] text-text">
                  {key}:
                </dt>
                <dd className="min-w-0 break-words text-body leading-[1.7] text-text-2">{value}</dd>
              </div>
            ))}
            <div className="flex min-w-0 items-center gap-3">
              <dt className="font-display text-label font-medium uppercase leading-[1.4] tracking-[0.08em] text-text">
                Socials:
              </dt>
              <dd className="flex items-center gap-2">
                {about.socials.map(({ label, icon, href }) => (
                  <a
                    key={icon}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex size-11 items-center justify-center rounded-full border border-border-strong text-text transition-colors duration-300 hover:border-text motion-reduce:transition-none"
                  >
                    <MaskIcon name={icon} />
                  </a>
                ))}
              </dd>
            </div>
          </dl>
          {/* The wrapper takes the reveal so the button keeps its own hover transform. */}
          <div {...reveal(5)} className="flex flex-wrap items-center gap-3">
            <a
              href={about.cv.href}
              download={about.cv.file}
              className="inline-flex items-center gap-[10px] rounded-control bg-text px-8 py-4 font-display text-label font-medium uppercase leading-[1.4] tracking-[0.12em] text-text-inverse transition-[transform,box-shadow] duration-300 ease-brand hover:-translate-y-0.5 hover:shadow-[0_8px_24px_color-mix(in_srgb,var(--text)_20%,transparent)] motion-reduce:transition-none"
            >
              {about.cv.label}
              <span aria-hidden className="icon-download" />
            </a>
            <ViewStackButton />
          </div>
        </div>
      </div>
    </div>
  );
}
