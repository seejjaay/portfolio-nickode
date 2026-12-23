"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { coverOf, type Project } from "@/content/projects";
import { CardVideo } from "./CardVideo";

/* The project carousel (DESIGN.md 7.4): a looping row, the current project large
   in the middle with its neighbours peeking. A change snaps: the cards slide on a
   hard ease, each picture counter-slides inside its frame, then the text rises
   from behind its own edge. Behind it all runs the project's name in outline
   type, the site's wordmark treatment. Arrows, the bars, arrow keys, a swipe or
   clicking a neighbour move it.

   It also moves on by itself: the current bar fills (a CSS animation, whose end
   is the timer) and holds still while pointed at, focused by keyboard, off
   screen or paused with the button. Not under reduced motion. */
const pad = (n: number) => String(n).padStart(2, "0");

export function ProjectCarousel({ projects }: { projects: readonly Project[] }) {
  const count = projects.length;
  const half = Math.floor(count / 2);
  // signed steps from `from` to `to` the short way round the loop
  const around = (to: number, from: number) => ((((to - from + half) % count) + count) % count) - half;

  const [{ active, previous }, setState] = useState({ active: 0, previous: 0 });
  const startX = useRef<number | null>(null);
  const dragged = useRef(false); // a swipe must not also count as a click on a card
  const moved = around(active, previous);
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false); // by the pause button

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(rootRef.current!);
    return () => io.disconnect();
  }, []);

  const go = (to: number) =>
    setState((s) => {
      const next = ((to % count) + count) % count;
      return next === s.active ? s : { active: next, previous: s.active };
    });

  const down = (e: PointerEvent) => {
    startX.current = e.clientX;
    dragged.current = false;
  };
  const up = (e: PointerEvent) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    dragged.current = Math.abs(dx) > 8;
    if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(active + 1);
    else if (e.key === "ArrowLeft") go(active - 1);
  };

  const name = `${projects[active].title} / `.repeat(3);

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Selected projects"
      data-idle={!inView || paused || undefined}
      className="pc"
      onKeyDown={key}
    >
      <div key={active} aria-hidden className="pc-backdrop">
        <div className="pc-marquee">
          <span>{name}</span>
          <span>{name}</span>
        </div>
      </div>

      <div
        className="pc-track"
        onPointerDown={down}
        onPointerUp={up}
        onPointerCancel={() => (startX.current = null)}
      >
        {projects.map((p, i) => {
          const d = around(i, active);
          const current = d === 0;
          return (
            <article
              key={p.slug}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}: ${p.title}`}
              inert={Math.abs(d) > 1}
              data-active={current || undefined}
              data-far={Math.abs(d) > 1 || undefined}
              // wrapped from one end of the loop to the other: no sliding across
              data-jump={around(i, previous) - moved !== d || undefined}
              className="pc-card"
              style={{ "--d": d } as CSSProperties}
            >
              <Link
                href={`/projects/${p.slug}`}
                prefetch={false}
                draggable={false}
                tabIndex={current ? 0 : -1}
                aria-label={`View project: ${p.title}`}
                className="block"
                onClick={(e) => {
                  if (dragged.current || !current) e.preventDefault();
                  if (!dragged.current && !current) go(i);
                  dragged.current = false;
                }}
              >
                <span className="pc-media">
                  <span className="pc-img">
                    {coverOf(p) && (
                      <Image
                        src={coverOf(p)}
                        alt={`${p.title} screenshot`}
                        fill
                        sizes="(min-width: 900px) 68vw, 90vw"
                        draggable={false}
                        className="object-cover object-top"
                      />
                    )}
                    <CardVideo src={p.video.src} active={current} />
                  </span>
                </span>
                <span className="flex flex-col items-start gap-1 pt-4">
                  <span className="pc-line" style={{ "--n": 0 } as CSSProperties}>
                    <span className="font-display text-label uppercase tracking-[0.18em] text-text-muted">
                      {p.featured ? "Featured" : p.category}
                    </span>
                  </span>
                  <span className="pc-line" style={{ "--n": 1 } as CSSProperties}>
                    <span className="font-display text-feature font-semibold uppercase leading-[1.15] tracking-[0.02em] text-text">
                      {p.title}
                    </span>
                  </span>
                  <span className="pc-line" style={{ "--n": 2 } as CSSProperties}>
                    <span className="pc-summary max-w-[70ch] text-body leading-[1.55] text-text-2">{p.summary}</span>
                  </span>
                  <span className="pc-line" style={{ "--n": 3 } as CSSProperties}>
                    <span className="border-b-2 border-text py-1 font-display text-label font-medium uppercase tracking-[0.14em] text-text">
                      View project
                    </span>
                  </span>
                </span>
              </Link>
            </article>
          );
        })}
      </div>

      <div className="pc-controls">
        <button type="button" aria-label="Previous project" onClick={() => go(active - 1)} className="pc-nav">
          ←
        </button>
        <p aria-live={paused ? "polite" : "off"} className="font-display text-label uppercase tracking-[0.18em] whitespace-nowrap text-text-muted">
          {pad(active + 1)} / {pad(count)}
        </p>
        <button
          type="button"
          aria-label={paused ? "Play the carousel" : "Pause the carousel"}
          onClick={() => setPaused((v) => !v)}
          className="pc-play"
        >
          <span aria-hidden className={paused ? "pc-icon-play" : "pc-icon-pause"} />
        </button>
        <div className="pc-bars">
          {projects.map((p, i) => (
            <button key={p.slug} type="button" aria-label={`Go to ${p.title}`} aria-current={i === active} onClick={() => go(i)}>
              {i === active && <span aria-hidden className="pc-fill" onAnimationEnd={() => go(active + 1)} />}
            </button>
          ))}
        </div>
        <button type="button" aria-label="Next project" onClick={() => go(active + 1)} className="pc-nav">
          →
        </button>
      </div>
    </div>
  );
}
