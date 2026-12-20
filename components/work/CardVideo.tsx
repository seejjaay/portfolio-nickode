"use client";

import { useEffect, useRef, useState } from "react";

/* The project's demo, looping silently over its cover so the cards on the laptop
   screen are not static. It only plays while its card is the active one, on
   screen and not hidden, and it downloads nothing until it is first needed (the file is fetched
   the first time it plays). Reduced motion and Save-Data keep the still cover. The
   cover stays underneath until the first frame is playing, then the video fades in. */
type Conn = { saveData?: boolean };

export function CardVideo({ src, active }: { src: string; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  // Not rendered, so the server/client difference cannot cause a hydration mismatch.
  const [allowed] = useState(() => {
    if (typeof window === "undefined") return false;
    const saveData = (navigator as Navigator & { connection?: Conn }).connection?.saveData;
    return !matchMedia("(prefers-reduced-motion: reduce)").matches && !saveData;
  });
  const [inView, setInView] = useState(false);
  const [open, setOpen] = useState(true); // false while the laptop screen / pop-out card is hidden (inert)
  const [armed, setArmed] = useState(false); // set once, the first time it should play
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);

    // WorkScene marks the screen layer (or a pop-out card) `inert` while it is hidden,
    // and an invisible element still counts as "in view", so follow that attribute too.
    const host = el.closest("[data-layer], [data-pop]");
    let mo: MutationObserver | undefined;
    if (host) {
      const sync = () => setOpen(!host.hasAttribute("inert"));
      sync();
      mo = new MutationObserver(sync);
      mo.observe(host, { attributes: true, attributeFilter: ["inert"] });
    }
    return () => {
      io.disconnect();
      mo?.disconnect();
    };
  }, []);

  const shouldPlay = allowed && active && inView && open;
  if (shouldPlay && !armed) setArmed(true);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (shouldPlay && armed) v.play().catch(() => {});
    else v.pause();
  }, [shouldPlay, armed]);

  return (
    <video
      ref={ref}
      src={armed ? src : undefined}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      tabIndex={-1}
      draggable={false}
      onPlaying={() => setPlaying(true)}
      className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500"
      style={{ opacity: playing && active ? 1 : 0 }}
    />
  );
}
