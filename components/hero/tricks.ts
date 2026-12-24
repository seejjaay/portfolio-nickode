import { clamp, lerp, smoothstep } from "@/lib/motion";

/* The four ways Bidot shows a project (DESIGN.md 7.1.2). Pure geometry: given
   the stage, the time into the trick and which project is in focus, where Bidot
   wants to be and where each card goes. Positions are px inside the stage; a
   card's x/y is its centre. */
export const TRICKS = ["hologram", "juggle", "delivery", "claw"] as const;
export type Trick = (typeof TRICKS)[number];

export type Stage = {
  w: number;
  h: number;
  bot: number; // Bidot's size
  cw: number; // a card's size at scale 1
  ch: number;
};

export type CardPose = { x: number; y: number; s: number; r: number; o: number };
export type Point = { x: number; y: number };

export const DELIVERY_SWAP_MS = 900; // he is off stage: change the card now

/** Where Bidot's top-left wants to be. */
export function botHome(trick: Trick, st: Stage, ms: number, focus: number, count: number): Point {
  const { w, h, bot } = st;
  if (trick === "hologram") return { x: w * 0.02, y: h - bot };
  if (trick === "juggle") return { x: (w - bot) / 2, y: h - bot };
  if (trick === "delivery") {
    if (ms < DELIVERY_SWAP_MS) return { x: w + bot * 0.3, y: h * 0.05 };
    return { x: (w - bot) / 2, y: h * 0.02 };
  }
  // claw: above the card he is fishing for, then back to the middle
  return ms < 2000 ? { x: pileX(st, focus, count) - bot / 2, y: 0 } : { x: (w - bot) / 2, y: 0 };
}

const pileX = (st: Stage, i: number, count: number) => st.w * (0.18 + (0.64 * i) / Math.max(1, count - 1));
const pileY = (st: Stage) => st.h - st.ch * 0.2;

/** Where card `i` goes. `bot` is where Bidot is right now; `spin` is the
 *  juggling clock in seconds, which stops while a card is pointed at. */
export function cardPose(
  trick: Trick,
  st: Stage,
  i: number,
  focus: number,
  count: number,
  ms: number,
  spin: number,
  bot: Point,
  held: number | null,
): CardPose {
  const { w, h, ch } = st;
  const front = i === focus;
  const narrow = w < 520;

  if (trick === "hologram") {
    return { x: w * (narrow ? 0.5 : 0.54), y: ch * 0.5 + h * 0.06, s: front ? 1 : 0.6, r: 0, o: front ? 1 : 0 };
  }

  if (trick === "juggle") {
    const phase = (spin * 0.16 + i / count) % 1;
    const a = phase * Math.PI * 2;
    const caught = held === i;
    return {
      x: w / 2 + Math.sin(a) * w * 0.3,
      y: h * 0.36 - Math.cos(a) * h * 0.22,
      s: caught ? 0.72 : narrow ? 0.5 : 0.44,
      r: caught ? 0 : Math.sin(a) * 12,
      o: 1,
    };
  }

  if (trick === "delivery") {
    const s = 0.78;
    return { x: bot.x + st.bot / 2, y: bot.y + st.bot + (ch * s) / 2 + 18, s, r: 0, o: front ? 1 : 0 };
  }

  const pile: CardPose = { x: pileX(st, i, count), y: pileY(st), s: 0.34, r: (i - (count - 1) / 2) * 7, o: 1 };
  if (!front || ms < 1300) return pile;
  if (ms < 2000) {
    // on the claw, coming up
    const k = smoothstep(1300, 2000, ms);
    return { ...pile, y: lerp(pileY(st), st.bot + ch * 0.2, k), r: 0 };
  }
  return { x: w / 2, y: st.bot + (ch * 0.85) / 2 + 16, s: 0.85, r: 0, o: 1 };
}

/** The claw's length below Bidot (0 outside the claw trick's fishing time). */
export function clawLength(st: Stage, ms: number, bot: Point): number {
  if (ms < 600 || ms > 2000) return 0;
  const full = Math.max(0, pileY(st) - (st.ch * 0.34) / 2 - (bot.y + st.bot * 0.9));
  return ms < 1300 ? full * smoothstep(600, 1300, ms) : full * (1 - clamp((ms - 1300) / 700, 0, 1));
}
