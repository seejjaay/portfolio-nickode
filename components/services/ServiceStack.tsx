"use client";

import { useEffect, useRef, useState, type FocusEvent } from "react";
import type { Service } from "@/content/services";
import { ScrollTrigger, scrollToY } from "@/lib/scroll";
import { ServiceCard, type ServiceProject } from "./ServiceCard";

/* A title card, then the service cards, rise one over another, each covering the
   whole screen (DESIGN.md 7.3.1). CSS `position: sticky` does the stacking and a
   covered card stays put; this only tracks which card is on top so that one video
   plays. Reduced motion gets a plain list (globals.css). */

export function ServiceStack({ items }: { items: { service: Service; project: ServiceProject }[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const list = listRef.current!;
    const cards = [...list.querySelectorAll<HTMLElement>("[data-svc-card]")];
    // A card taller than the screen sticks once its bottom is in view.
    const measure = () => {
      for (const c of cards) c.style.top = `${Math.min(0, window.innerHeight - c.offsetHeight)}px`;
    };

    const render = () => {
      let top = 0;
      cards.forEach((c, i) => {
        if (c.getBoundingClientRect().top < window.innerHeight * 0.5) top = i;
      });
      setActive(top);
    };

    const trigger = ScrollTrigger.create({
      trigger: list,
      start: "top bottom",
      end: "bottom top",
      onUpdate: render,
      onRefresh: () => {
        measure();
        render();
      },
    });
    return () => trigger.kill();
  }, []);

  // Bring card i to the top of the screen (0 is the title card).
  const goTo = (i: number) => {
    const cards = listRef.current!.querySelectorAll<HTMLElement>("[data-svc-card]");
    if (getComputedStyle(cards[i]).position !== "sticky") {
      scrollToY(cards[i].getBoundingClientRect().top + window.scrollY);
      return;
    }
    let y = listRef.current!.getBoundingClientRect().top + window.scrollY;
    for (let j = 0; j < i; j++) y += cards[j].offsetHeight + parseFloat(getComputedStyle(cards[j]).marginBottom);
    scrollToY(y);
  };

  // Tabbing back to something on a covered card brings that card up.
  const reveal = (e: FocusEvent<HTMLLIElement>, i: number) => {
    if (e.target.matches(":focus-visible")) goTo(i);
  };

  return (
    <ol ref={listRef} className="svc-list">
      <li className="svc-card" data-svc-card onFocus={(e) => reveal(e, 0)}>
        <div className="svc-face">
          <div className="grid w-full items-center gap-8 md:grid-cols-12 md:gap-14">
            <div className="md:col-span-5">
              <p className="font-display text-label font-normal uppercase leading-[1.4] tracking-[0.18em] text-text-muted">
                02 — WHAT I OFFER
              </p>
              <h2 id="services-title" className="mt-4 font-display text-section font-medium uppercase leading-[1.1] tracking-[0.04em] text-text">
                WHAT CAN I OFFER
              </h2>
            </div>
            <ul className="flex flex-col gap-3 md:col-span-7">
              {items.map(({ service }, i) => (
                <li key={service.id}>
                  <button type="button" data-tint={service.tint} onClick={() => goTo(i + 1)} className="svc-row">
                    <span className="font-display text-card font-semibold uppercase leading-[1.15] tracking-[0.02em]">{service.title}</span>
                    <span className="font-display text-label font-medium tracking-[0.18em]">{service.index}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </li>
      {items.map(({ service, project }, i) => (
        <ServiceCard key={service.id} service={service} project={project} total={items.length} active={active === i + 1} onFocus={(e) => reveal(e, i + 1)} />
      ))}
    </ol>
  );
}
