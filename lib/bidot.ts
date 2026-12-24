/* Bidot's sprite (DESIGN.md 7.1.1): a 48x48 pixel drawing of a little robot
   carried by two rotors, painted part by part (each gets a one-pixel outline) and
   shaded with a dithered ramp. Colors come from the --bot-* tokens. */

export const BIDOT_SIZE = 48;
const N = BIDOT_SIZE;
const BAYER = [
  [0, 0.5],
  [0.75, 0.25],
];
const BLADES = [11, 7, 3, 7]; // blade half-width per frame: a spinning rotor

export type BidotPalette = {
  outline: string;
  metal: string[]; // dark to light
  dark: string[]; // dark to light
  screen: string;
  accent: string;
  rim: string;
  glint: string;
};

export type BidotState = {
  mood: "normal" | "happy" | "dizzy" | "asleep";
  shades: boolean; // worn in the light theme
  back: boolean; // sulking: turned away
  talking?: boolean; // a mouth opens and shuts on the screen
  frame: number; // drives the rotors
  lift: number; // bob, in sprite pixels
  blink: boolean;
  eyeX: number; // -2 to 2
  eyeY: number; // -1 to 1
  sway: number; // legs trail behind movement, -2 to 2
};

export function readBidotPalette(): BidotPalette {
  const css = getComputedStyle(document.documentElement);
  const c = (name: string) => css.getPropertyValue(`--bot-${name}`).trim();
  return {
    outline: c("outline"),
    metal: [1, 2, 3, 4, 5].map((i) => c(`metal-${i}`)),
    dark: [1, 2, 3, 4, 5].map((i) => c(`dark-${i}`)),
    screen: c("screen"),
    accent: c("accent"),
    rim: c("rim"),
    glint: c("glint"),
  };
}

type Layer = (string | undefined)[];

export function drawBidot(ctx: CanvasRenderingContext2D, p: BidotPalette, s: BidotState) {
  const buffer: Layer = new Array(N * N);

  const set = (l: Layer, x: number, y: number, c: string) => {
    if (x >= 0 && y >= 0 && x < N && y < N) l[y * N + x] = c;
  };
  const rect = (l: Layer, x: number, y: number, w: number, h: number, c: string) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(l, x + i, y + j, c);
  };
  // a ramp colour for brightness v (0 to 1), dithered where two bands meet
  const shade = (ramp: string[], v: number, x: number, y: number) => {
    const top = ramp.length - 1;
    const t = Math.max(0, Math.min(1, v)) * top;
    const i = Math.floor(t);
    return ramp[Math.min(top, i + (t - i > 0.3 + BAYER[y & 1][x & 1] * 0.5 ? 1 : 0))];
  };
  const ball = (l: Layer, cx: number, cy: number, r: number, ramp: string[]) => {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const dx = (x + 0.5 - cx) / r;
        const dy = (y + 0.5 - cy) / r;
        const q = dx * dx + dy * dy;
        if (q <= 1) set(l, x, y, shade(ramp, -0.42 * dx - 0.6 * dy + 0.62 * Math.sqrt(1 - q) + 0.08, x, y));
      }
    }
  };
  // a rounded box, lit from the top left; a string fills it flat
  const box = (l: Layer, X: number, Y: number, w: number, h: number, radius: number, fill: string[] | string) => {
    for (let y = Y; y < Y + h; y++) {
      for (let x = X; x < X + w; x++) {
        const ax = Math.max(X + radius - x - 0.5, x + 0.5 - (X + w - radius), 0);
        const ay = Math.max(Y + radius - y - 0.5, y + 0.5 - (Y + h - radius), 0);
        if (ax * ax + ay * ay > radius * radius) continue;
        set(l, x, y, typeof fill === "string" ? fill : shade(fill, 1 - ((y - Y) / h) * 0.75 - ((x - X) / w) * 0.3, x, y));
      }
    }
  };
  // one part on its own layer, outlined, then laid over what is there
  const part = (paint: (l: Layer) => void, rim?: string) => {
    const l: Layer = new Array(N * N);
    paint(l);
    if (rim) {
      const before = l.slice();
      for (let i = 0; i < N * (N - 1); i++) if (before[i] && !before[i + N]) l[i] = rim;
    }
    for (let i = 0; i < N * N; i++) {
      if (l[i]) buffer[i] = l[i];
      else {
        const x = i % N;
        if ((x > 0 && l[i - 1]) || (x < N - 1 && l[i + 1]) || l[i - N] || l[i + N]) buffer[i] = p.outline;
      }
    }
  };
  const eye = (x: number, y: number) => {
    if (s.mood === "happy") {
      for (let i = 0; i < 3; i++) rect(buffer, x + i, y + 1 + Math.abs(i - 1), 1, 2, p.accent);
    } else if (s.mood === "dizzy") {
      // a little cross that flips between upright and diagonal
      const spin = s.frame % 2;
      for (let i = -1; i <= 1; i++) {
        set(buffer, x + 1 + i, y + 2 + (spin ? i : 0), p.accent);
        set(buffer, x + 1 + (spin ? -i : 0), y + 2 + i, p.accent);
      }
    } else if (s.blink || s.mood === "asleep") {
      rect(buffer, x, y + 2, 3, 1, p.accent);
    } else {
      rect(buffer, x + s.eyeX, y + s.eyeY, 3, 5, p.accent);
      set(buffer, x + s.eyeX, y + s.eyeY, p.glint);
    }
  };

  const y = s.lift;
  const blade = BLADES[s.frame % BLADES.length];
  for (const x of [8, 40]) {
    part((l) => rect(l, x - 1, 9 + y, 2, 10, p.dark[3]));
    part((l) => rect(l, x - blade, 7 + y, blade * 2, 2, p.metal[3]));
    part((l) => ball(l, x, 8 + y, 2.2, p.dark));
    part((l) => ball(l, x, 20 + y, 4, p.dark));
    set(buffer, x - 1, 20 + y, p.accent);
  }
  part((l) => box(l, 9, 19 + y, 30, 4, 1, p.dark)); // arms
  part((l) => {
    rect(l, 18 + s.sway, 36 + y, 3, 6, p.dark[3]);
    rect(l, 28 + s.sway, 36 + y, 3, 6, p.dark[3]);
  });
  part((l) => {
    box(l, 16 + s.sway, 41 + y, 6, 3, 1, p.metal);
    box(l, 27 + s.sway, 41 + y, 6, 3, 1, p.metal);
  });
  part((l) => box(l, 12, 10 + y, 24, 28, 10, p.metal), p.rim); // body
  if (s.back) {
    // his back: a service hatch and two screws
    part((l) => box(l, 17, 17 + y, 14, 13, 3, p.dark));
    for (const v of [20, 23, 26]) rect(buffer, 20, v + y, 8, 1, p.metal[1]);
    set(buffer, 16, 33 + y, p.outline);
    set(buffer, 31, 33 + y, p.outline);
  } else {
    part((l) => box(l, 15, 14 + y, 18, 13, 5, p.dark));
    box(buffer, 16, 15 + y, 16, 11, 4, p.screen);
    if (s.shades) {
      rect(buffer, 16, 18 + y, 16, 1, p.outline);
      for (const x of [17, 25]) {
        rect(buffer, x, 18 + y, 6, 4, p.outline);
        rect(buffer, x + 1, 19 + y, 2, 1, p.glint);
      }
    } else {
      eye(19, 18 + y);
      eye(27, 18 + y);
    }
    if (s.talking) rect(buffer, 22, 24 + y - (s.frame % 2), 4, 1 + (s.frame % 2), p.accent);
    rect(buffer, 20, 30 + y, 8, 1, p.metal[1]);
    rect(buffer, 20, 33 + y, 8, 1, p.metal[1]);
  }
  rect(buffer, 23, 11 + y, 2, 2, p.accent);

  ctx.clearRect(0, 0, N, N);
  for (let i = 0; i < N * N; i++) {
    const c = buffer[i];
    if (!c) continue;
    ctx.fillStyle = c;
    ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
  }
}
