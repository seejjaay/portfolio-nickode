"use client";

import { useEffect, useRef } from "react";

/* The glitch trail that follows the pointer across a service card (DESIGN.md
   7.3.1): square tiles snap to a grid behind the cursor, flicker, tear and die.
   Each card has its own symbols and one habit of its own: code tears wide
   (web), tiles stay wired together (software), some become selection frames
   (UI/UX), tiles drop in pixel steps (game). Off under reduced motion. */

type Glyph = [path: string, filled?: boolean]; // SVG path data on a 24x24 grid

const GLYPHS: Record<string, Glyph[]> = {
  "web-development": [
    ["M9 6l-6 6 6 6M15 6l6 6-6 6"],
    ["M15 3L9 21"],
    ["M10 3c-5 0-1 9-6 9 5 0 1 9 6 9M14 3c5 0 1 9 6 9-5 0-1 9-6 9"],
    ["M10 3L8 21M17 3l-2 18M4 9h17M3 15h17"],
    ["M3 4h18v16H3zM3 9h18"],
    ["M6 3v16l4-4 3 6 3-2-3-5h6z", true],
  ],
  "software-development": [
    ["M5 6c0-4 14-4 14 0s-14 4-14 0zM5 6v12c0 4 14 4 14 0V6M5 12c0 4 14 4 14 0"],
    ["M12 7a5 5 0 100 10 5 5 0 000-10zM12 2v5M12 17v5M2 12h5M17 12h5M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"],
    ["M3 12h17M13 5l7 7-7 7"],
    ["M3 3h8v8H3zM13 13h8v8h-8zM11 7h6v6"],
    ["M3 13l6 6L21 5"],
    ["M5 7l3-3v16M13 8c0-6 8-6 8 0v8c0 6-8 6-8 0z"],
  ],
  "ui-ux-design": [
    ["M12 4a8 8 0 100 16 8 8 0 000-16z"],
    ["M12 4l9 16H3z"],
    ["M12 3v18M3 12h18"],
    ["M4 19C11 19 13 5 20 5M2 17h4v4H2zM18 3h4v4h-4z"],
    ["M12 3c4 5 7 9 7 12a7 7 0 01-14 0c0-3 3-7 7-12z", true],
    ["M2 19L8 5l6 14M4 15h8M16 11c6-2 6 1 6 3v5M22 14c-8 0-8 6 0 4"],
  ],
  "game-development": [
    ["M5 5h4v2h2v2h2V7h2V5h4v2h2v7h-2v2h-2v2h-2v2h-2v2h-2v-2H9v-2H7v-2H5v-2H3V7h2z", true],
    ["M9 3h6v6h6v6h-6v6H9v-6H3V9h6z", true],
    ["M3 4h3v3h3v2h6V7h3V4h3v14h-3v3H6v-3H3zM7 11v3h3v-3zM14 11v3h3v-3z", true],
    ["M12 4l9 16H3z"],
    ["M12 4a8 8 0 100 16 8 8 0 000-16z"],
    ["M14 2L5 14h6l-2 8 10-13h-6z", true],
  ],
};

const MAX_TILES = 140;

type Tile = { col: number; row: number; born: number; life: number; glyph: number; invert: boolean; frame: boolean };

const chance = (p: number) => Math.random() < p;

export function GlitchTrail({ kind }: { kind: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const face = canvas.parentElement!;
    const glyphs = (GLYPHS[kind] ?? []).map(([d, filled]) => ({ path: new Path2D(d), filled }));
    const ctx = canvas.getContext("2d");
    if (!ctx || !glyphs.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let tiles: Tile[] = [];
    let frame = 0;
    let last: { x: number; y: number } | null = null;
    let w = 0;
    let h = 0;
    let size = 46;
    let ink = "";
    let tint = "";
    let light = "";

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = face.clientWidth;
      h = face.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = w < 768 ? 34 : 46;
      const style = getComputedStyle(face);
      ink = style.getPropertyValue("--ink");
      tint = style.getPropertyValue("--tint");
      light = style.getPropertyValue("--blend-white");
    };

    const add = (col: number, row: number, now: number) => {
      if (tiles.some((t) => t.col === col && t.row === row)) return;
      tiles.push({
        col,
        row,
        born: now + Math.random() * 90,
        life: 380 + Math.random() * 450,
        glyph: Math.floor(Math.random() * glyphs.length),
        invert: chance(0.09),
        frame: kind === "ui-ux-design" && chance(0.35),
      });
      if (tiles.length > MAX_TILES) tiles.shift();
    };

    // The cell under the point, and a neighbour or two, so the trail is ragged.
    const spawn = (x: number, y: number, extra: number) => {
      const col = Math.floor(x / size);
      const row = Math.floor(y / size);
      const now = performance.now();
      add(col, row, now);
      for (let i = 0; i < extra; i++) {
        if (chance(0.6)) add(col + Math.round(Math.random() * 2 - 1), row + Math.round(Math.random() * 2 - 1), now);
      }
    };

    const mark = (t: Tile, x: number, y: number, color: string) => {
      const { path, filled } = glyphs[t.glyph];
      ctx.save();
      ctx.translate(x + size * 0.2, y + size * 0.2);
      ctx.scale((size * 0.6) / 24, (size * 0.6) / 24);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = ctx.fillStyle = color;
      if (filled) ctx.fill(path, "evenodd");
      else ctx.stroke(path);
      ctx.restore();
    };

    const draw = () => {
      const now = performance.now();
      ctx.clearRect(0, 0, w, h);
      tiles = tiles.filter((t) => now - t.born < t.life);

      if (kind === "software-development" && tiles.length > 1) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        tiles.forEach((t, i) => ctx[i ? "lineTo" : "moveTo"]((t.col + 0.5) * size, (t.row + 0.5) * size));
        ctx.stroke();
        ctx.setLineDash([]);
      }

      for (const t of tiles) {
        const age = (now - t.born) / t.life;
        if (age < 0 || ((age < 0.12 || age > 0.7) && chance(0.35))) continue; // flicker in and out
        if (chance(0.06)) t.glyph = Math.floor(Math.random() * glyphs.length);

        const jolt = chance(0.07) ? (Math.random() - 0.5) * size * 0.6 : 0;
        const x = t.col * size + jolt;
        const y = t.row * size + (kind === "game-development" ? Math.floor(age * age * 5) * 6 : 0);
        const block = t.invert ? light : ink;
        const color = t.invert ? ink : tint;

        if (t.frame) {
          // a selected layer: outline and corner handles
          ctx.strokeStyle = ink;
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, size, size);
          ctx.fillStyle = ink;
          for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) ctx.fillRect(x + dx * size - 4, y + dy * size - 4, 8, 8);
          mark(t, x, y, ink);
        } else {
          ctx.fillStyle = block;
          ctx.fillRect(x, y, size + 0.5, size + 0.5);
          if (jolt) mark(t, x + 4, y, light); // colour split while it jumps
          mark(t, x, y, color);
        }

        if (chance(0.025)) {
          // a torn scanline
          ctx.fillStyle = ink;
          ctx.fillRect(x - size, y + Math.random() * size, size * (kind === "web-development" ? 5 : 2.5), 2 + Math.random() * 4);
        }
      }

      frame = tiles.length ? requestAnimationFrame(draw) : 0;
    };

    const at = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    // Links stay clear: nothing is spawned while the pointer is on one.
    const onLink = (e: PointerEvent) => !!(e.target as Element).closest("a, button");

    const move = (e: PointerEvent) => {
      if (onLink(e)) {
        last = null;
        return;
      }
      const p = at(e);
      // fill the gaps a fast pointer leaves
      const steps = last ? Math.min(12, Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / (size * 0.8))) : 1;
      for (let i = 1; i <= steps; i++) {
        const k = i / steps;
        spawn(last ? last.x + (p.x - last.x) * k : p.x, last ? last.y + (p.y - last.y) * k : p.y, 2);
      }
      last = p;
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const down = (e: PointerEvent) => {
      if (onLink(e)) return;
      const p = at(e);
      for (let i = 0; i < 5; i++) spawn(p.x + (Math.random() - 0.5) * size * 3, p.y + (Math.random() - 0.5) * size * 3, 2);
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const leave = () => {
      last = null;
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(face);
    face.addEventListener("pointermove", move);
    face.addEventListener("pointerdown", down);
    face.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      face.removeEventListener("pointermove", move);
      face.removeEventListener("pointerdown", down);
      face.removeEventListener("pointerleave", leave);
    };
  }, [kind]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-[3] h-full w-full" />;
}
