"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { NetworkCanvas } from "@/components/stack/NetworkCanvas";
import { NetworkModal } from "@/components/stack/NetworkModal";
import { MaskIcon } from "@/components/ui/MaskIcon";
import { refreshScroll, scrollToSection } from "@/lib/scroll";

/* About me and, one slide to the right, the tech stack (DESIGN.md 7.2, 7.5).
   "View tech stack" slides About out to the left and brings in the network
   globe, already fully grown. Only the panel on show takes up height; the other
   is laid over it, off to the side and inert. */
const LABEL = "Network of the technologies I use; drag to rotate";

const OpenStack = createContext<{ open: () => void; ref: React.RefObject<HTMLButtonElement | null> } | null>(null);

/** The button inside About that slides to the tech stack. */
export function ViewStackButton() {
  const stack = useContext(OpenStack);
  return (
    <button
      ref={stack?.ref}
      type="button"
      onClick={stack?.open}
      className="inline-flex cursor-pointer items-center gap-[10px] rounded-control border border-border-strong px-8 py-4 font-display text-label font-medium uppercase leading-[1.4] tracking-[0.12em] text-text transition-colors duration-300 ease-brand hover:border-text motion-reduce:transition-none"
    >
      View tech stack
      <span aria-hidden>→</span>
    </button>
  );
}

export function AboutSlider({ children }: { children: ReactNode }) {
  const [show, setShow] = useState(false);
  const [built, setBuilt] = useState(false); // the globe is mounted on first use, then kept
  const [expanded, setExpanded] = useState(false);
  const viewRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const expandRef = useRef<HTMLButtonElement>(null);
  const grown = useRef({ p: 1 });
  const switched = useRef(false);

  const go = (to: boolean) => {
    switched.current = true;
    if (to) setBuilt(true);
    setShow(to);
  };

  // After a switch: bring the section's top into view, move focus with it, and
  // let the pinned scenes below re-measure the new height.
  useEffect(() => {
    if (!switched.current) return;
    scrollToSection("about");
    (show ? backRef : viewRef).current?.focus({ preventScroll: true });
    const timer = window.setTimeout(refreshScroll, 800);
    return () => window.clearTimeout(timer);
  }, [show]);

  const panel = "w-full transition-[translate,opacity] duration-700 ease-brand motion-reduce:transition-none";

  return (
    <OpenStack.Provider value={{ open: () => go(true), ref: viewRef }}>
      <div className="relative overflow-hidden">
        <div inert={show} className={`${panel} ${show ? "absolute inset-x-0 top-0 -translate-x-full opacity-0" : "relative"}`}>
          {children}
        </div>

        <div inert={!show} className={`${panel} ${show ? "relative" : "absolute inset-x-0 top-0 h-full translate-x-full overflow-hidden opacity-0"}`}>
          <div className="flex min-h-[calc(100svh-var(--nav-h))] flex-col justify-center gap-5 px-[var(--gutter)] py-6 lg:flex-row lg:items-center lg:gap-16">
            <div className="flex flex-col items-start gap-5 lg:w-[340px] lg:shrink-0">
              <p className="font-display text-label uppercase leading-[1.4] tracking-[0.18em] text-text-muted">TECH STACK</p>
              <h2 className="font-display text-section font-medium uppercase leading-[1.1] tracking-[0.04em] text-text">WHAT I USE</h2>
              <span aria-hidden className="block h-[2px] w-8 bg-text" />
              <p className="max-w-[52ch] text-body leading-[1.7] text-text-2">
                The tools I build with, from design to deployment: Figma for the layout, TypeScript, React and Next.js up front,
                Node, SQL and Supabase behind it, and UiPath when a task is better automated. Spin the globe to see the rest.
              </p>
              <button
                ref={backRef}
                type="button"
                onClick={() => go(false)}
                className="inline-flex cursor-pointer items-center gap-[10px] rounded-control border border-border-strong px-6 py-3 font-display text-label font-medium uppercase leading-[1.4] tracking-[0.12em] text-text transition-colors duration-300 hover:border-text motion-reduce:transition-none"
              >
                <span aria-hidden>←</span>
                Back to about me
              </button>
            </div>

            <div className="relative h-[min(42svh,460px)] w-full min-w-0 lg:h-[min(760px,calc(100svh-var(--nav-h)-48px))] lg:flex-1">
              {built && <NetworkCanvas progress={grown} label={LABEL} className="absolute inset-0" />}
              <p className="nw-hint pointer-events-none">
                DRAG TO ROTATE<span className="nw-hint-touch"> · TAP A LOGO</span>
              </p>
              <button
                ref={expandRef}
                type="button"
                aria-label="Expand the network"
                aria-haspopup="dialog"
                onClick={() => setExpanded(true)}
                className="nw-expand"
              >
                <MaskIcon name="expand" width={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
      <NetworkModal open={expanded} triggerRef={expandRef} onClose={() => setExpanded(false)} label={LABEL} />
    </OpenStack.Provider>
  );
}
