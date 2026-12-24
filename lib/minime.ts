/* The narrator's sprite (DESIGN.md 7.10): a 40x56 pixel drawing of CJ, one
   outfit and pose per section. Colors come from the --me-* tokens. */

export const ME_W = 40;
export const ME_H = 56;
const W = ME_W;
const H = ME_H;

export type Outfit = "jacket" | "blazer" | "hoodie" | "barong" | "uniform" | "polo";

const NAMES = [
  "outline", "rim", "skin", "skin-shade", "hair", "hair-light", "black", "black-deep", "black-light", "white", "white-shade",
  "navy", "navy-deep", "navy-light", "barong", "barong-shade", "barong-light", "uni", "uni-shade", "uni-light",
  "red", "red-shade", "red-light", "gold", "steel", "steel-shade", "frame", "lens", "glint", "lip", "blush", "screen", "paper", "ink",
] as const;
export type Palette = Record<(typeof NAMES)[number], string>;

export function readMePalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  return Object.fromEntries(NAMES.map((n) => [n, css.getPropertyValue(`--me-${n}`).trim()])) as Palette;
}

type Layer = (string | undefined)[];
type Pt = [number, number];

export function drawMe(ctx: CanvasRenderingContext2D, p: Palette, outfit: Outfit, t: number, talking: boolean) {
  const body: Layer = new Array(W * H);
  const top: Layer = new Array(W * H); // everything above the legs bobs

  const set = (l: Layer, x: number, y: number, c: string) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < W && y < H) l[y * W + x] = c;
  };
  const rc = (l: Layer, x: number, y: number, w: number, h: number, c: string) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(l, x + i, y + j, c);
  };
  // the same on the left and, mirrored, on the right
  const both = (l: Layer, x: number, y: number, w: number, h: number, c: string, right = c) => {
    rc(l, x, y, w, h, c);
    rc(l, W - x - w, y, w, h, right);
  };
  // a rounded box; three colors shade it from the left
  const box = (l: Layer, X: number, Y: number, w: number, h: number, r: number, c: string | string[]) => {
    for (let y = Y; y < Y + h; y++) {
      for (let x = X; x < X + w; x++) {
        const ax = Math.max(X + r - x - 0.5, x + 0.5 - (X + w - r), 0);
        const ay = Math.max(Y + r - y - 0.5, y + 0.5 - (Y + h - r), 0);
        if (ax * ax + ay * ay > r * r) continue;
        set(l, x, y, typeof c === "string" ? c : c[x < X + w * 0.28 ? 2 : x > X + w * 0.74 ? 0 : 1]);
      }
    }
  };
  const limb = (l: Layer, pts: Pt[], c: string, thick: number) => {
    for (let k = 0; k < pts.length - 1; k++) {
      const [a, b] = pts[k];
      const [d, e] = pts[k + 1];
      const n = Math.max(Math.abs(d - a), Math.abs(e - b)) || 1;
      for (let i = 0; i <= n; i++) rc(l, Math.round(a + ((d - a) * i) / n), Math.round(b + ((e - b) * i) / n), thick, thick, c);
    }
  };
  // one part on its own layer, outlined, then laid over what is there
  const part = (into: Layer, paint: (l: Layer) => void) => {
    const l: Layer = new Array(W * H);
    paint(l);
    for (let i = 0; i < W * H; i++) {
      if (l[i]) into[i] = l[i];
      else {
        const x = i % W;
        if ((x > 0 && l[i - 1]) || (x < W - 1 && l[i + 1]) || l[i - W] || l[i + W]) into[i] = p.outline;
      }
    }
  };
  const skin = [p["skin-shade"], p.skin, p.skin];
  const black = [p["black-deep"], p.black, p["black-light"]];
  const shoes = (c: string, xs: number[], y: number) => part(body, (l) => xs.forEach((x) => box(l, x, y, 8, 3, 1, c)));
  const hand = (x: number, y: number) => part(top, (l) => box(l, x, y, 4, 4, 2, skin));
  const sway = Math.round(Math.sin(t * 5));

  /* legs */
  if (outfit === "hoodie") {
    part(body, (l) => {
      box(l, 9, 42, 10, 6, 2, black);
      box(l, 21, 42, 10, 6, 2, black);
    });
    shoes(p.white, [7, 25], 47);
  } else if (outfit === "uniform") {
    part(body, (l) => {
      rc(l, 14, 40, 12, 3, p.black);
      both(l, 14, 43, 5, 9, p.black, p["black-deep"]);
    });
    part(body, (l) => both(l, 12, 52, 7, 3, p["black-deep"]));
  } else {
    part(body, (l) => {
      box(l, 13, 40, 6, 13, 1, black);
      box(l, 21, 40, 6, 13, 1, black);
    });
    shoes(p.white, [11, 21], 52);
  }

  /* torso */
  if (outfit === "uniform") {
    part(top, (l) => {
      rc(l, 13, 28, 14, 12, p.uni);
      rc(l, 15, 27, 10, 1, p.uni);
      both(l, 13, 30, 1, 9, p["uni-light"], p["uni-shade"]);
      rc(l, 14, 38, 12, 2, p.uni);
    });
  } else {
    const m = {
      jacket: black,
      blazer: black,
      hoodie: [p["navy-deep"], p.navy, p["navy-light"]],
      barong: [p["barong-shade"], p.barong, p["barong-light"]],
      polo: [p["red-shade"], p.red, p["red-light"]],
    }[outfit];
    part(top, (l) => box(l, 11, 26, 18, 16, 4, m));
  }
  if (outfit === "jacket") {
    part(top, (l) => box(l, 16, 27, 8, 15, 1, [p["white-shade"], p.white, p.white]));
    set(top, 22, 32, p["navy-light"]);
    rc(top, 15, 27, 1, 14, p["black-light"]);
    rc(top, 24, 27, 1, 14, p["black-light"]);
  } else if (outfit === "blazer") {
    for (let i = 0; i < 9; i++) {
      const w = Math.max(1, 8 - i);
      rc(top, 20 - Math.ceil(w / 2), 26 + i, w, 1, p.white);
    }
    rc(top, 19, 27, 2, 9, p.ink);
    rc(top, 18, 27, 4, 2, p.ink);
    for (let i = 0; i < 9; i++) {
      set(top, Math.floor(15 + i * 0.55), 26 + i, p["black-light"]);
      set(top, Math.floor(24 - i * 0.55), 26 + i, p["black-light"]);
    }
    set(top, 20, 38, p.steel);
    rc(top, 23, 32, 3, 1, p.white);
  } else if (outfit === "hoodie") {
    rc(top, 13, 26, 14, 2, p["navy-deep"]);
    rc(top, 18, 28, 1, 5, p.white);
    rc(top, 21, 28, 1, 5, p.white);
    rc(top, 15, 36, 10, 4, p["navy-deep"]);
  } else if (outfit === "barong") {
    rc(top, 19, 27, 2, 15, p["barong-shade"]);
    for (let y = 29; y < 40; y += 2) {
      set(top, 17, y, p.gold);
      set(top, 22, y, p.gold);
    }
    rc(top, 15, 26, 10, 2, p["barong-light"]);
  } else if (outfit === "uniform") {
    rc(top, 17, 26, 6, 2, p.skin);
    rc(top, 18, 28, 4, 1, p.skin);
    rc(top, 19, 29, 2, 1, p["skin-shade"]);
    both(top, 15, 26, 3, 1, p["uni-light"]);
    both(top, 15, 27, 4, 1, p["uni-light"]);
    both(top, 16, 28, 3, 1, p["uni-light"]);
    both(top, 17, 29, 2, 1, p["uni-light"]);
    both(top, 15, 28, 1, 1, p["uni-shade"]);
    both(top, 16, 29, 1, 1, p["uni-shade"]);
    both(top, 17, 30, 2, 1, p["uni-shade"]);
    rc(top, 19, 30, 2, 10, p["uni-shade"]);
    for (const y of [32, 35, 38]) rc(top, 19, y, 2, 1, p.paper);
    // chest pocket, then the belt
    rc(top, 22, 32, 4, 1, p["uni-shade"]);
    rc(top, 22, 33, 1, 3, p["uni-shade"]);
    rc(top, 25, 33, 1, 3, p["uni-shade"]);
    rc(top, 23, 35, 2, 1, p["uni-shade"]);
    rc(top, 13, 40, 14, 2, p["black-deep"]);
    rc(top, 18, 40, 4, 2, p["white-shade"]);
    rc(top, 19, 40, 2, 2, p.steel);
  } else {
    rc(top, 15, 26, 4, 3, p["red-light"]);
    rc(top, 21, 26, 4, 3, p["red-light"]);
    rc(top, 18, 26, 4, 3, p.skin);
    rc(top, 19, 29, 2, 6, p["red-shade"]);
    for (const [x, y] of [[19, 30], [19, 33], [24, 32]]) set(top, x, y, p.white);
  }

  /* head */
  part(top, (l) => both(l, 7, 14, 3, 5, p.skin, p["skin-shade"]));
  part(top, (l) => {
    rc(l, 10, 7, 20, 17, p.skin);
    rc(l, 9, 9, 22, 13, p.skin);
    rc(l, 12, 24, 16, 2, p.skin);
  });
  both(top, 9, 19, 1, 3, p["skin-shade"]);
  part(top, (l) => {
    rc(l, 10, 3, 20, 8, p.hair);
    rc(l, 8, 6, 24, 6, p.hair);
    rc(l, 8, 12, 3, 4, p.hair);
    rc(l, 29, 12, 3, 4, p.hair);
    rc(l, 14, 11, 10, 1, p.hair);
    rc(l, 13, 12, 4, 1, p.hair);
    rc(l, 19, 1, 10, 3, p.hair);
    rc(l, 25, 0, 5, 2, p.hair);
  });
  rc(top, 13, 5, 9, 1, p["hair-light"]);
  rc(top, 22, 3, 6, 1, p["hair-light"]);
  both(top, 10, 15, 9, 5, p.frame);
  rc(top, 19, 16, 2, 1, p.frame);
  both(top, 11, 16, 7, 3, p.lens);
  rc(top, 12, 16, 2, 1, p.glint);
  rc(top, 23, 16, 2, 1, p.glint);
  both(top, 8, 16, 2, 1, p.frame);
  rc(top, 19, 20, 2, 1, p["skin-shade"]);
  if (talking && Math.floor(t * 8) % 2) rc(top, 18, 22, 4, 3, p.lip);
  else {
    rc(top, 18, 23, 4, 1, p.lip);
    both(top, 17, 22, 1, 1, p.lip);
  }
  both(top, 12, 21, 2, 1, p.blush);

  /* arms and what they hold */
  const sleeves = { jacket: p.black, blazer: p.black, hoodie: p.navy, barong: p.barong, uniform: p.uni, polo: p.red }[outfit];
  const arm = (pts: Pt[]) => {
    if (outfit === "polo") {
      part(top, (l) => {
        limb(l, pts, p.skin, 3);
        limb(l, pts.slice(0, 2), sleeves, 4);
      });
    } else part(top, (l) => limb(l, pts, sleeves, 4));
  };
  if (outfit === "jacket") {
    arm([[9, 28], [7, 35], [9, 39]]);
    hand(9, 39);
    arm([[27, 28], [32, 25], [32 + sway, 18]]);
    hand(32 + sway, 14);
  } else if (outfit === "blazer") {
    arm([[9, 28], [7, 34], [11, 37]]);
    hand(12, 36);
    arm([[27, 28], [33, 31], [34, 27 + sway]]);
    hand(34, 23 + sway);
  } else if (outfit === "hoodie") {
    arm([[9, 28], [8, 35], [13, 39]]);
    arm([[27, 28], [28, 35], [23, 39]]);
    part(top, (l) => box(l, 9, 37, 22, 11, 1, p.steel));
    rc(top, 18, 41, 4, 3, p.screen);
    part(top, (l) => box(l, 7, 47, 26, 2, 1, p["steel-shade"]));
    hand(6, 41);
    hand(30, 41);
  } else if (outfit === "barong") {
    arm([[9, 28], [6, 35], [9, 37]]);
    arm([[27, 28], [30, 35], [27, 37]]);
    part(top, (l) => box(l, 9, 30, 22, 15, 1, p.paper));
    rc(top, 11, 32, 18, 1, p.gold);
    rc(top, 11, 42, 18, 1, p.gold);
    rc(top, 11, 32, 1, 11, p.gold);
    rc(top, 28, 32, 1, 11, p.gold);
    rc(top, 14, 34, 12, 2, p.ink);
    rc(top, 13, 37, 14, 1, p["steel-shade"]);
    rc(top, 15, 39, 8, 1, p["steel-shade"]);
    box(top, 23, 38, 4, 4, 2, p.red);
    hand(6, 35);
    hand(30, 35);
  } else if (outfit === "uniform") {
    // short sleeves: bare arms, a cuff over the shoulder
    part(top, (l) => both(l, 10, 34, 3, 6, p.skin, p["skin-shade"]));
    part(top, (l) => {
      both(l, 11, 28, 3, 1, p.uni, p["uni-shade"]);
      both(l, 10, 29, 4, 5, p.uni, p["uni-shade"]);
    });
    both(top, 10, 33, 4, 1, p["uni-shade"]);
    both(top, 11, 29, 2, 1, p["uni-light"]);
    part(top, (l) => both(l, 10, 39, 3, 3, p.skin, p["skin-shade"]));
  } else {
    arm([[9, 28], [7, 33], [13, 35]]);
    arm([[27, 28], [33, 31], [36, 30]]);
    hand(35, 29);
    rc(top, 38, 30, 2, 2, p.skin);
    part(top, (l) => box(l, 11, 31, 6, 9, 1, black));
    rc(top, 12, 32, 4, 6, p.screen);
    // wired earphones
    both(top, 8, 16, 2, 3, p.white);
    const wire: Pt[][] = [[[9, 19], [10, 25], [17, 30], [18, 36]], [[31, 19], [30, 25], [23, 30], [18, 36]], [[18, 36], [14, 39]]];
    for (const w of wire) limb(top, w, p.white, 1);
  }

  const bob = outfit === "hoodie" ? 0 : Math.round(Math.sin(t * 2.4) * 0.55);
  for (let i = 0; i < W * H; i++) {
    const j = i + bob * W;
    if (top[i] && j >= 0 && j < W * H) body[j] = top[i];
  }

  ctx.clearRect(0, 0, W, H);
  for (let i = 0; i < W * H; i++) {
    const x = i % W;
    let c = body[i];
    // a pale edge, so dark clothes still read on a dark page
    if (!c && ((x > 0 && body[i - 1]) || (x < W - 1 && body[i + 1]) || body[i - W] || body[i + W])) c = p.rim;
    if (!c) continue;
    ctx.fillStyle = c;
    ctx.fillRect(x, Math.floor(i / W), 1, 1);
  }
}
