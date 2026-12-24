"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import narration from "@/content/narration.json";
import { drawMe, ME_H, ME_W, readMePalette, type Outfit } from "@/lib/minime";
import { hush, playClip, setSound, soundOn, subscribeSound } from "@/lib/voice";

/* A pixel CJ who tells the story (DESIGN.md 7.10): once the hero is out of sight
   they stand in the bottom corner, change clothes with each section and tell its
   part the first time the visitor stops on it. The caption follows the clip
   sentence by sentence. Click to hear it again; mute or send away. */
const SETTLE_MS = 900; // passing through a section on the way elsewhere says nothing
const READ_MS = (text: string) => 1600 + text.length * 55; // without sound

type Part = (typeof narration)[number];

export function Narrator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const seen = useRef(new Set<string>());
  const timer = useRef(0);
  const talking = useRef(false);
  const [away, setAway] = useState(false); // the hero is out of view
  const [dismissed, setDismissed] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  const [line, setLine] = useState("");
  const sound = useSyncExternalStore(subscribeSound, soundOn, () => false);
  const present = away && !dismissed;
  const current = narration.find((n) => n.id === section);
  const outfit = (current?.outfit ?? "jacket") as Outfit;

  const silence = () => {
    window.clearInterval(timer.current);
    talking.current = false;
    hush();
    setLine("");
  };

  const tell = (part: Part) => {
    silence();
    const audio = playClip(`/voice/${part.id}.mp3`);
    // each sentence gets its share of the clip, by length
    const total = part.lines.join("").length;
    let index = 0;
    let since = performance.now();
    let heard = false;
    setLine(part.lines[0]);
    talking.current = true;
    timer.current = window.setInterval(() => {
      const playing = audio && !audio.paused && audio.duration > 0 && audio.currentTime > 0;
      if (playing) {
        heard = true;
        let chars = 0;
        const at = (audio.currentTime / audio.duration) * total;
        index = part.lines.findIndex((l) => (chars += l.length) >= at);
        if (index < 0) index = part.lines.length - 1;
      } else if (heard && audio?.ended) {
        return silence();
      } else if (!heard && performance.now() - since > READ_MS(part.lines[index])) {
        since = performance.now();
        if (++index >= part.lines.length) return silence();
      }
      setLine(part.lines[index]);
    }, 150);
  };

  // Where the visitor is: the section crossing the middle of the screen.
  useEffect(() => {
    const hero = document.getElementById("hero");
    const heroWatch = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { threshold: 0.25 });
    if (hero) heroWatch.observe(hero);
    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setSection(e.target.id);
      },
      { rootMargin: "-50% 0px -49% 0px" },
    );
    for (const { id } of narration) {
      const el = document.getElementById(id);
      if (el) watch.observe(el);
    }
    const hidden = () => document.hidden && hush();
    document.addEventListener("visibilitychange", hidden);
    return () => {
      heroWatch.disconnect();
      watch.disconnect();
      document.removeEventListener("visibilitychange", hidden);
      window.clearInterval(timer.current);
      hush();
    };
  }, []);

  // A new section cuts the old story; its own starts once the visitor stops.
  useEffect(() => {
    const wait = window.setTimeout(silence);
    if (!present || !current || seen.current.has(current.id)) return () => window.clearTimeout(wait);
    const start = window.setTimeout(() => {
      seen.current.add(current.id);
      tell(current);
    }, SETTLE_MS);
    return () => {
      window.clearTimeout(wait);
      window.clearTimeout(start);
    };
    // `tell` and `silence` only touch refs and setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [present, current]);

  useEffect(() => {
    if (!present) return;
    const ctx = canvasRef.current!.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const palette = readMePalette();
    const draw = () => drawMe(ctx, palette, outfit, still ? 0 : performance.now() / 1000, talking.current && !still);
    draw();
    const tick = window.setInterval(draw, 110);
    return () => window.clearInterval(tick);
  }, [present, outfit]);

  if (!away) return null;

  if (dismissed) {
    return (
      <button type="button" onClick={() => setDismissed(false)} className="narrator-recall">
        Mini CJ
      </button>
    );
  }

  return (
    <aside className="narrator" aria-label="Mini CJ, your guide">
      <p aria-live={sound ? "off" : "polite"} className="narrator-say" data-on={line !== "" || undefined}>
        {line}
      </p>
      <div className="narrator-row">
        <div className="narrator-tools">
          <button
            type="button"
            aria-pressed={sound}
            onClick={() => {
              setSound(!sound);
              if (!sound && current) tell(current);
            }}
          >
            {sound ? "Sound on" : "Sound off"}
          </button>
          <button
            type="button"
            onClick={() => {
              silence();
              setDismissed(true);
            }}
          >
            Hide
          </button>
        </div>
        <button type="button" aria-label="Hear this part of the story again" onClick={() => current && tell(current)} className="narrator-me">
          <canvas ref={canvasRef} width={ME_W} height={ME_H} aria-hidden className="size-full [image-rendering:pixelated]" />
        </button>
      </div>
    </aside>
  );
}
