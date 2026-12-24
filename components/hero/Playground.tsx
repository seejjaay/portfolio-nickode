"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { CardVideo } from "@/components/work/CardVideo";
import { BIDOT_SIZE, drawBidot, readBidotPalette, type BidotState } from "@/lib/bidot";
import { clamp } from "@/lib/motion";
import { sfx, type Sfx } from "@/lib/sfx";
import { setSound, soundOn, subscribeSound } from "@/lib/voice";
import { botHome, cardPose, clawLength, DELIVERY_SWAP_MS, TRICKS, type CardPose, type Point, type Stage } from "./tricks";

/* Bidot's side of the hero (DESIGN.md 7.1): he shows off a few projects, one
   trick at a time, and answers back, in beeps, when played with. Gestures are told apart by
   how the pointer moves: a tap, many taps, a drag, a fling, a shake, a rub or a
   long press. The cards are real links, and the buttons under the stage move
   through them without touching him. Under reduced motion he holds still beside
   one card and only beeps. */
export type Teaser = { slug: string; title: string; category: string; video: { src: string; poster: string } };

const TRICK_MS = 8000; // then the next trick and project, unless someone is busy with him
const FRAME_MS = 90; // the sprite animates in steps
const LOOP_MS = 900;
const SLEEP_AFTER_MS = 18000;

type Actions = { next: () => void; step: (by: number) => void; keyPoke: () => void; hold: (i: number | null) => void };

export function Playground({ projects }: { projects: readonly Teaser[] }) {
  const count = projects.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const botRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const actions = useRef<Actions | null>(null);
  const focusRef = useRef(0);
  const pausedRef = useRef(false);
  const [focus, setFocus] = useState(0);
  const [paused, setPaused] = useState(false);
  const sound = useSyncExternalStore(subscribeSound, soundOn, () => false);
  const [live, setLive] = useState(false); // cards are placed: show them and play video

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const root = stageRef.current!;
    const body = botRef.current!;
    const sprite = canvasRef.current!;
    const hero = root.closest("section")!;
    const cards = [...root.querySelectorAll<HTMLElement>("[data-card]")];
    const beam = root.querySelector<HTMLElement>(".pg-beam")!;
    const rope = root.querySelector<HTMLElement>(".pg-rope")!;
    const fx = root.querySelector<HTMLElement>(".pg-fx")!;
    const ctx = sprite.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isLight = () => document.documentElement.dataset.theme === "light";
    let palette = readBidotPalette();

    const stage: Stage = { w: 0, h: 0, bot: 192, cw: 400, ch: 270 };
    const bot: Point = { x: 0, y: 0 };
    const velocity: Point = { x: 0, y: 0 };
    const poses: CardPose[] = [];
    let trick = 0;
    let trickStart = performance.now();
    let pendingFocus: number | null = null; // delivery: swapped while he is off stage
    let mode: "idle" | "held" | "flung" | "asleep" | "sulk" = "idle";
    let modeUntil = 0;
    let happyUntil = 0;
    let dizzyUntil = 0;
    let loopStart = -LOOP_MS;
    let droppedUntil = 0;
    let lastActive = performance.now();
    let held: number | null = null; // the card being pointed at
    let spin = 0; // the juggling clock
    let pointer: Point | null = null;
    let frame = 0;
    let step = 0;
    let drawn = 0;
    let last = 0;
    let visible = true;
    let hiddenAt = 0;
    const say = (event: Sfx) => sfx(event);

    const show = (i: number) => {
      focusRef.current = ((i % count) + count) % count;
      setFocus(focusRef.current);
    };

    // the next trick, showing the next project
    const next = () => {
      trick = (trick + 1) % TRICKS.length;
      trickStart = performance.now();
      const i = focusRef.current + 1;
      if (TRICKS[trick] === "delivery") pendingFocus = i;
      else show(i);
    };

    const hearts = () => {
      for (let i = 0; i < 5; i++) {
        const h = document.createElement("i");
        h.className = "pg-heart";
        h.style.left = `${bot.x + stage.bot * (0.2 + Math.random() * 0.6)}px`;
        h.style.top = `${bot.y + stage.bot * 0.2}px`;
        h.style.animationDelay = `${i * 90}ms`;
        h.onanimationend = () => h.remove();
        fx.appendChild(h);
      }
    };

    const pet = () => {
      happyUntil = performance.now() + 1800;
      say("pet");
      if (!still) hearts();
    };

    const wake = () => {
      lastActive = performance.now();
      if (mode === "asleep") {
        mode = "idle";
        velocity.y = -200;
        say("wake");
      }
    };

    /* ---- taps: one loops, many make him dizzy, too many and he sulks ---- */
    let taps: number[] = [];
    let dizzies: number[] = [];
    const tap = () => {
      const now = performance.now();
      if (mode === "sulk") return;
      taps = [...taps.filter((t) => now - t < 2000), now];
      if (taps.length >= 4) {
        taps = [];
        dizzies = [...dizzies.filter((t) => now - t < 30000), now];
        if (dizzies.length >= 3) {
          dizzies = [];
          mode = "sulk";
          modeUntil = now + 6000;
          say("sulk");
        } else {
          dizzyUntil = now + 2600;
          say("spam");
        }
      } else if (now > dizzyUntil) {
        loopStart = now;
        say("click");
        next();
      }
      if (still) draw(now);
    };

    /* ---- the pointer on him: press, drag, shake, fling, rub ---- */
    let press: { id: number; x: number; y: number; dx: number; dy: number; dragged: boolean; petted: boolean } | null = null;
    let longPress = 0;
    let trail: { x: number; y: number; t: number }[] = [];
    let turns: number[] = []; // direction changes, for shaking and rubbing
    let lastDir = 0;

    const at = (e: PointerEvent): Point => {
      const box = root.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const reversals = (dir: number, window_: number) => {
      const now = performance.now();
      if (dir !== 0 && lastDir !== 0 && dir !== lastDir) turns.push(now);
      if (dir !== 0) lastDir = dir;
      turns = turns.filter((t) => now - t < window_);
      return turns.length;
    };

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      wake();
      const p = at(e);
      press = { id: e.pointerId, x: p.x, y: p.y, dx: p.x - bot.x, dy: p.y - bot.y, dragged: false, petted: false };
      trail = [{ ...p, t: performance.now() }];
      turns = [];
      lastDir = 0;
      body.setPointerCapture(e.pointerId);
      // a long press is how a finger pets him
      longPress = window.setTimeout(() => {
        if (press && !press.dragged && mode !== "sulk") {
          press.petted = true;
          pet();
        }
      }, 600);
    };

    const moveOnBot = (e: PointerEvent) => {
      const p = at(e);
      if (!press) {
        // rubbing: a mouse going back and forth over him, no button down
        if (e.pointerType === "mouse" && Math.abs(e.movementX) > 1 && reversals(Math.sign(e.movementX), 1500) >= 4) {
          turns = [];
          if (performance.now() > happyUntil && mode !== "sulk") pet();
        }
        return;
      }
      if (still || mode === "sulk") return;
      if (!press.dragged && Math.hypot(p.x - press.x, p.y - press.y) > 8) {
        press.dragged = true;
        window.clearTimeout(longPress);
        mode = "held";
        say("drag");
      }
      if (!press.dragged) return;
      const now = performance.now();
      const prev = trail[trail.length - 1];
      const recent = trail.filter((t) => now - t.t < 90);
      trail = [...(recent.length ? recent : [prev]), { ...p, t: now }];
      velocity.x = ((p.x - prev.x) / Math.max(1, now - prev.t)) * 1000;
      velocity.y = ((p.y - prev.y) / Math.max(1, now - prev.t)) * 1000;
      bot.x = clamp(p.x - press.dx, -stage.bot * 0.2, stage.w - stage.bot * 0.8);
      bot.y = clamp(p.y - press.dy, -stage.bot * 0.2, stage.h - stage.bot * 0.8);
      const vx = (p.x - prev.x) / Math.max(1, now - prev.t);
      if (Math.abs(vx) > 0.3 && reversals(Math.sign(vx), 1200) >= 4) {
        turns = [];
        droppedUntil = now + 2600;
        say("shake");
      }
    };

    const up = (e: PointerEvent) => {
      if (!press || e.pointerId !== press.id) return;
      window.clearTimeout(longPress);
      const { dragged, petted } = press;
      press = null;
      if (dragged) {
        const now = performance.now();
        const first = trail[0];
        const end = trail[trail.length - 1];
        const ms = Math.max(16, end.t - first.t);
        const thrown = now - end.t < 120; // held still before letting go: no throw
        velocity.x = thrown ? ((end.x - first.x) / ms) * 1000 : 0;
        velocity.y = thrown ? ((end.y - first.y) / ms) * 1000 : 0;
        const speed = Math.hypot(velocity.x, velocity.y);
        if (speed > 2400) {
          velocity.x *= 2400 / speed; // a hard throw stays followable
          velocity.y *= 2400 / speed;
        }
        if (speed > 700) {
          mode = "flung";
          say("fling");
        } else mode = "idle";
      } else if (!petted && e.type === "pointerup") tap();
    };

    /* ---- drawing and placing ---- */
    const draw = (now: number) => {
      const mood: BidotState["mood"] =
        mode === "asleep" ? "asleep" : now < dizzyUntil || mode === "held" ? "dizzy" : now < happyUntil || now - loopStart < LOOP_MS ? "happy" : "normal";
      const cx = bot.x + stage.bot / 2;
      const cy = bot.y + stage.bot / 2;
      drawBidot(ctx, palette, {
        mood,
        shades: isLight(),
        back: mode === "sulk",
        frame: mode === "asleep" ? 0 : step, // rotors stop when he sleeps
        lift: still || mode === "asleep" ? 0 : Math.round(Math.sin(now / 420) * 1.6),
        blink: !still && now % 4200 < 160,
        eyeX: pointer ? clamp(Math.round((pointer.x - cx) / 90), -2, 2) : 0,
        eyeY: pointer ? clamp(Math.round((pointer.y - cy) / 90), -1, 1) : 0,
        sway: clamp(Math.round(-velocity.x / 250), -2, 2),
      });
    };

    const placeBot = (now: number) => {
      const p = clamp((now - loopStart) / LOOP_MS, 0, 1);
      const looping = !still && p < 1;
      const lx = looping ? Math.sin(p * Math.PI * 2) * stage.bot * 0.4 : 0;
      const ly = looping ? -(1 - Math.cos(p * Math.PI * 2)) * stage.bot * 0.3 : 0;
      let turn = looping ? Math.round(p * 8) * 45 : 0;
      if (now < dizzyUntil && !still) turn = Math.sin(now / 60) * 14;
      // held, he stretches the way he is being pulled
      const pull = mode === "held" ? clamp((Math.abs(velocity.y) - Math.abs(velocity.x)) / 2600, -0.22, 0.28) : 0;
      body.style.transform = `translate3d(${Math.round(bot.x + lx)}px, ${Math.round(bot.y + ly)}px, 0)`;
      sprite.style.transform = `rotate(${turn}deg) scale(${1 - pull}, ${1 + pull})`;
    };

    const placeCards = (now: number, dt: number) => {
      const name = TRICKS[trick];
      const ms = still ? 9999 : now - trickStart;
      const f = focusRef.current;
      const k = still ? 1 : 1 - Math.exp(-dt * 8);
      cards.forEach((card, i) => {
        let to = cardPose(name, stage, i, f, count, ms, spin, bot, held);
        if (now < droppedUntil) {
          // shaken loose: they lie where they fall until he picks them up
          to = { x: stage.w * (0.2 + 0.2 * i), y: stage.h - stage.ch * 0.18, s: 0.36, r: i % 2 ? 24 : -18, o: 1 };
        } else if (mode === "asleep") to = { ...to, o: to.o * 0.35 };
        const pose = poses[i] ?? (poses[i] = { ...to });
        pose.x += (to.x - pose.x) * k;
        pose.y += (to.y - pose.y) * k;
        pose.s += (to.s - pose.s) * k;
        pose.r += (to.r - pose.r) * k;
        pose.o += (to.o - pose.o) * k;
        card.style.transform = `translate3d(${pose.x - stage.cw / 2}px, ${pose.y - stage.ch / 2}px, 0) rotate(${pose.r}deg) scale(${pose.s})`;
        card.style.opacity = String(pose.o);
        card.style.zIndex = String(i === held ? 3 : i === f ? 2 : 1);
        card.inert = pose.o < 0.5;
      });

      // the beam, from his eyes to the hologram
      const screen = poses[f];
      const beaming = name === "hologram" && mode === "idle" && now >= droppedUntil && screen;
      beam.style.opacity = beaming ? "1" : "0";
      if (beaming) {
        const ex = bot.x + stage.bot * 0.5;
        const ey = bot.y + stage.bot * 0.42;
        const half = (stage.cw * screen.s) / 2;
        const bottom = screen.y + (stage.ch * screen.s) / 2;
        beam.style.clipPath = `polygon(${ex - 6}px ${ey}px, ${screen.x - half}px ${bottom}px, ${screen.x + half}px ${bottom}px, ${ex + 6}px ${ey}px)`;
      }

      // the rope: a tether to the delivery, or the claw
      let length = 0;
      if (mode === "idle" && now >= droppedUntil) {
        if (name === "delivery") length = 18;
        else if (name === "claw") length = clawLength(stage, ms, bot);
      }
      rope.style.opacity = length > 1 ? "1" : "0";
      rope.style.height = `${length}px`;
      rope.style.transform = `translate3d(${bot.x + stage.bot / 2 - 1}px, ${bot.y + stage.bot * 0.9}px, 0)`;
      rope.dataset.claw = name === "claw" ? "true" : "false";
    };

    const tick = (now: number) => {
      frame = 0;
      const dt = last ? Math.min(0.5, (now - last) / 1000) : 0.016;
      last = now;

      if (mode === "sulk" && now > modeUntil) mode = "idle";
      if (mode === "idle" && !press && now - lastActive > SLEEP_AFTER_MS) {
        mode = "asleep";
        say("sleep");
      }

      const busy = held !== null || press !== null || pausedRef.current || mode !== "idle" || now < droppedUntil;
      if (busy) trickStart += dt * 1000;
      else if (now - trickStart > TRICK_MS) next();
      if (held === null && !pausedRef.current && mode === "idle") spin += dt;
      if (pendingFocus !== null && now - trickStart > DELIVERY_SWAP_MS) {
        show(pendingFocus);
        pendingFocus = null;
      }

      const was = { x: bot.x, y: bot.y };
      if (mode === "idle" || mode === "sulk" || mode === "asleep") {
        const home = botHome(TRICKS[trick], stage, now - trickStart, pendingFocus === null ? focusRef.current : pendingFocus % count, count);
        const to = mode === "asleep" ? { x: bot.x, y: stage.h - stage.bot } : home;
        const k = 1 - Math.exp(-dt * (mode === "asleep" ? 1.2 : 3.2));
        bot.x += (to.x - bot.x) * k;
        bot.y += (to.y - bot.y) * k;
      } else if (mode === "flung") {
        bot.x += velocity.x * dt;
        bot.y += velocity.y * dt;
        const maxX = stage.w - stage.bot * 0.85;
        const maxY = stage.h - stage.bot * 0.85;
        if (bot.x < -stage.bot * 0.15 || bot.x > maxX) velocity.x *= -0.72;
        if (bot.y < -stage.bot * 0.15 || bot.y > maxY) velocity.y *= -0.72;
        bot.x = clamp(bot.x, -stage.bot * 0.15, maxX);
        bot.y = clamp(bot.y, -stage.bot * 0.15, maxY);
        const drag = Math.exp(-dt * 1.4);
        velocity.x *= drag;
        velocity.y *= drag;
        if (Math.hypot(velocity.x, velocity.y) < 60) mode = "idle";
      }
      if (mode === "held") {
        // the stretch relaxes when the pull stops
        const ease = Math.exp(-dt * 6);
        velocity.x *= ease;
        velocity.y *= ease;
      } else if (mode !== "flung" && dt > 0) {
        velocity.x = (bot.x - was.x) / dt;
        velocity.y = (bot.y - was.y) / dt;
      }

      if (now - drawn > FRAME_MS) {
        drawn = now;
        step++;
        draw(now);
      }
      placeBot(now);
      placeCards(now, dt);
      if (visible) frame = requestAnimationFrame(tick);
    };

    const run = () => {
      if (!still && !frame && visible) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    // Reduced motion: no loop, everything placed where it rests.
    const settle = () => {
      Object.assign(bot, botHome("hologram", stage, 0, focusRef.current, count));
      draw(performance.now());
      placeBot(performance.now());
      placeCards(performance.now(), 0);
    };

    const fit = () => {
      stage.w = root.clientWidth;
      stage.h = root.clientHeight;
      stage.bot = BIDOT_SIZE * (stage.w < 520 ? 3 : 4); // whole multiples keep the pixels square
      stage.cw = Math.min(stage.w * 0.86, 460, (stage.h - stage.bot * 0.7) * 1.45);
      stage.ch = cards[0].offsetHeight || stage.cw * 0.5625 + 48;
      body.style.width = body.style.height = `${stage.bot}px`;
      root.style.setProperty("--cw", `${stage.cw}px`);
      stage.ch = cards[0].offsetHeight;
      if (still) settle();
      else placeCards(performance.now(), 1);
    };

    actions.current = {
      next,
      step: (by) => {
        lastActive = performance.now();
        wake();
        pendingFocus = null;
        trickStart = performance.now() - (TRICKS[trick] === "hologram" || TRICKS[trick] === "juggle" ? 0 : 2200);
        show(focusRef.current + by);
        if (still) requestAnimationFrame(settle);
      },
      keyPoke: () => {
        wake();
        tap();
      },
      hold: (i) => (held = i),
    };

    const follow = (e: PointerEvent) => {
      wake();
      pointer = at(e);
    };
    const gone = () => (pointer = null);

    fit();
    // he flies in from the right
    Object.assign(bot, botHome(TRICKS[0], stage, 0, 0, count));
    if (!still) bot.x = stage.w;
    const reveal = window.setTimeout(() => setLive(true));
    const hello = window.setTimeout(() => say("hello"), 700);
    if (still) settle();
    else {
      placeBot(performance.now());
      run();
    }

    const io = new IntersectionObserver(([e]) => {
      const now = performance.now();
      if (e.isIntersecting && !visible && now - hiddenAt > 5000) say("back");
      if (!e.isIntersecting && visible) hiddenAt = now;
      // away time is not idle time
      if (e.isIntersecting) lastActive = now;
      visible = e.isIntersecting;
      run();
    });
    io.observe(root);
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    const theme = new MutationObserver(() => {
      palette = readBidotPalette();
      if (isLight()) say("light");
      if (still) settle();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    body.addEventListener("pointerdown", down);
    body.addEventListener("pointermove", moveOnBot);
    body.addEventListener("pointerup", up);
    body.addEventListener("pointercancel", up);
    hero.addEventListener("pointermove", follow);
    hero.addEventListener("pointerdown", follow);
    hero.addEventListener("pointerleave", gone);

    return () => {
      actions.current = null;
      cancelAnimationFrame(frame);
      window.clearTimeout(reveal);
      window.clearTimeout(hello);
      window.clearTimeout(longPress);
      io.disconnect();
      ro.disconnect();
      theme.disconnect();
      body.removeEventListener("pointerdown", down);
      body.removeEventListener("pointermove", moveOnBot);
      body.removeEventListener("pointerup", up);
      body.removeEventListener("pointercancel", up);
      hero.removeEventListener("pointermove", follow);
      hero.removeEventListener("pointerdown", follow);
      hero.removeEventListener("pointerleave", gone);
    };
  }, [count]);

  const current = projects[focus];

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div ref={stageRef} className="pg" data-live={live || undefined}>
        <div aria-hidden className="pg-beam" />
        {projects.map((p, i) => (
          <Link
            key={p.slug}
            href={`/projects/${p.slug}`}
            prefetch={false}
            data-card
            draggable={false}
            aria-label={`View project: ${p.title}`}
            className="pg-card"
            style={{ "--i": i } as CSSProperties}
            onPointerEnter={() => actions.current?.hold(i)}
            onPointerLeave={() => actions.current?.hold(null)}
            onFocus={() => actions.current?.hold(i)}
            onBlur={() => actions.current?.hold(null)}
          >
            <span className="pg-media">
              <Image src={p.video.poster} alt="" fill sizes="460px" loading="eager" draggable={false} className="object-cover object-top" />
              <CardVideo src={p.video.src} active={live && i === focus} />
            </span>
            <span className="flex items-baseline justify-between gap-3 px-3 py-2">
              <span className="truncate font-display text-lead font-semibold uppercase leading-[1.2] text-text">{p.title}</span>
              <span className="shrink-0 font-display text-label uppercase tracking-[0.14em] text-text-muted">{p.category}</span>
            </span>
          </Link>
        ))}
        <div aria-hidden className="pg-rope" />
        <div aria-hidden className="pg-fx" />
        <button
          ref={botRef}
          type="button"
          aria-label="Bidot, the robot. Press to make him do something"
          className="bidot"
          // pointer presses are handled by gesture; this is the keyboard's way in
          onClick={(e) => e.detail === 0 && actions.current?.keyPoke()}
        >
          <canvas ref={canvasRef} width={BIDOT_SIZE} height={BIDOT_SIZE} aria-hidden className="size-full [image-rendering:pixelated]" />
        </button>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button type="button" aria-label="Previous project" onClick={() => actions.current?.step(-1)} className="pg-nav">
          ←
        </button>
        <p className="min-w-24 text-center font-display text-label uppercase tracking-[0.18em] text-text-muted">
          <span className="sr-only">{current.title}, </span>
          {focus + 1} / {count}
        </p>
        <button type="button" aria-label="Next project" onClick={() => actions.current?.step(1)} className="pg-nav">
          →
        </button>
        <button type="button" aria-pressed={paused} onClick={() => setPaused((v) => !v)} className="pg-nav pg-pause">
          {paused ? "Play" : "Pause"}
        </button>
        <button type="button" aria-pressed={sound} onClick={() => setSound(!sound)} className="pg-nav pg-sound">
          {sound ? "Sound on" : "Sound off"}
        </button>
      </div>
    </div>
  );
}
