# DESIGN.md — NICK.ODE Portfolio (build spec for Claude Code)

This file is the build spec for the portfolio. The matching Figma file is the visual source of truth; this file explains behavior, motion, tokens and structure that stills cannot show.

- **Figma file key:** `lyivE8qd8BlzVDRmFzWD2m` (see section 14 for node IDs)
- **Precedence:** Figma for layout, spacing and copy. This file for motion, interaction, tokens and build decisions. Where they disagree, ask before guessing.
- **Figma shows desktop at 1440 wide.** Mobile (390) frames are specified in section 12.1 and are being added to Figma; until they exist, section 12 is the source for mobile. Tablet is by rules only.
- **Status:** build steps 1–12 are done; a third batch (steps 20–24, process section and `/process` page) was specified 2026-11-10. A second change batch (section 15, steps 13–19: hero fit, shorter intro, services section, mountain redraw + dust, mobile pass, two removals) is specified here and **not yet built**. Where the build departs from the spec below, the relevant section is edited in place and section 17 lists every departure, the batch, and what is still open (including which Figma frames are still stale).

---

## 1. Overview

A black-and-white editorial portfolio for **NICK.ODE**, set against a calm space backdrop. Condensed Oswald headlines, readable Source Serif 4 body, lots of negative space, and scroll-driven set pieces (a folder that deals out cards, a laptop that opens, a network that grows, a mountain that turns to dust).

**Personality:** professional, cinematic, precise, quiet confidence. Monochrome, except one tint per service card (7.3.1).
**Avoid:** color, neon, saturated gradients, playful illustration, clutter, heavy shadows, emoji.

**Experience order:**
2. Hero
3. About Me (photo and details)
4. Titles divider (two marquees)
5. What can I offer (services: full-screen cards that rise over each other)
6. How we could work (a line drawn left to right through six steps)
7. What I've done (looping project carousel)
9. What I have achieved (two-row marquee + modals)
10. Where I've been so far (swarm-built experience accordion)
11. Contact + footer

Plus a **Project Detail** page, a **How we could work** page (section 8.1) and two **achievement modals** (certificate, event). Dark and light themes both ship.

---

## 2. Recommended stack

These are recommendations, not requirements from the design. Change them if you prefer.

| Concern | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS with CSS variables for tokens (section 3) |
| Scroll scenes | GSAP + ScrollTrigger (pin + scrub) |
| Smooth scroll | Lenis, wired to ScrollTrigger |
| 3D | none; the network sphere is Canvas 2D |
| Starfield / network | Canvas 2D (dots), WebGL points only if performance needs it |
| Fonts | `next/font`: Oswald (500, 600, 400) and Source Serif 4 (400, 400 italic) |
| Content | Typed data files in `/content` (section 11), no CMS for now |

Suggested structure:

```
/app                 (routes: /, /projects/[slug])
/components
  hero/  about/  divider/  services/  work/  stack/  achievements/  experience/  contact/  project/  ui/
/content             projects.ts  achievements.ts  experience.ts  stack.ts  site.ts  about.ts  contact.ts  services.ts
                     mountain-tiles.json   (baked at build time; tiles go away with the dust effect, section 7.7)
/lib                 scroll.ts  motion.ts  theme.ts  canvas.ts  carousel.ts  contact.ts
                     mountain.ts  network.ts  useMarquee.ts  useModalDialog.ts
/app/api/contact     POST route (section 7.8)
/public/assets       hero/  mountain/  tech/  icons/  ui/  source/  (originals, untouched)
```

---

## 3. Design tokens

Defined as CSS variables on `:root` (dark) and overridden for light. Names match the Figma `Colors` variable collection (modes: **Dark**, **Light**).

| Token | Dark | Light |
|---|---|---|
| `--bg` (bg/black) | `#000000` | `#F6F6F6` |
| `--bg-raised` | `#0A0A0A` | `#EDEDED` |
| `--surface` | `#111111` | `#E6E6E6` |
| `--surface-hover` | `#1A1A1A` | `#DEDEDE` |
| `--text` (text/primary) | `#FFFFFF` | `#0A0A0A` |
| `--text-2` (text/secondary) | `#B3B3B3` | `#515151` |
| `--text-muted` | `#7A7A7A` | `#6B6B6B` (Figma shows `#858585`; darkened to pass AA on `#F6F6F6`) |
| `--text-inverse` | `#000000` | `#F6F6F6` |
| `--border` (subtle) | `rgba(255,255,255,.10)` | `rgba(10,10,10,.10)` |
| `--border-strong` | `rgba(255,255,255,.24)` | `rgba(10,10,10,.24)` |

Rules:
- **Light is "ink on paper."** Not pure white; every grey keeps its relative contrast. Primary buttons and active chips flip (white to black) and their text flips with them via `--text-inverse`.
- Never hard-code `#fff`/`#000` in components. Use tokens. The only exception is the certificate sheet (always a light sheet with dark ink).
- Theme switching: `data-theme="dark|light"` on `<html>`. Default follows `prefers-color-scheme`; a user choice is stored in `localStorage` and wins. Add a small theme toggle (sun/moon icon button, line icon) at the right end of the nav. **Not drawn in Figma; this is a proposal.** Avoid a flash of wrong theme with an inline script in `<head>`.
- Decorative colors in the light Figma frames were remapped by the formula `v' = 0.965 − 0.925·v` per channel (white becomes `#0A0A0A`, black becomes `#F6F6F6`). Apply the same inversion to decorative art (stars, laptop body, network lines) by driving them from tokens or `currentColor`.

Other tokens:
- **Added during the build** (all in `globals.css`, themed where they differ): `--outline-stroke` (0.5px dark, 1px light, for outlined type), `--blend-white` (the difference-blend title and orb), `--thumb-from/to` and `--media-from/to` (placeholder art), `--overlay-btn`, `--shadow-modal`, `--vignette`, the `--laptop-*` set (deck, edge, rim, hinge, notch, key, body) and the `--screen-*` set (the laptop screen UI, which stays dark in both themes), plus `--nav-h` (64px), `--container` and `--gutter`. Components must still use tokens only.
- Radius: 4px (buttons, tags), 8px (cards, panels), 16px (marquee cards).
- Easing: `--ease: cubic-bezier(0.22, 1, 0.36, 1)`.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Container: 1200px max, content column starts at x=120 in the 1440 frame; side padding 24px mobile, 48px tablet, 120px (or `calc((100vw - 1200px)/2)`) desktop.

---

## 4. Typography

Two families only. Oswald for short and structural text, Source Serif 4 for anything read as a sentence.

The root is `html { font-size: 86% }` (1rem = 13.76px) and sizes are written in `rem`. Use the tokens (`text-label`, `text-section`, and so on, in `app/globals.css`); don't enlarge them.

| Style | Font | Token (on screen) | Weight | Notes |
|---|---|---|---|---|
| Wordmark | Oswald | artwork, 24.8vw | 600 | Uppercase, `line-height: .95`. Exempt from the scale |
| Label, eyebrow, meta, button | Oswald / Source Serif 4 | `label` (12px) | 400–500 | Uppercase Oswald labels tracked `.12em`–`.18em` |
| Body | Source Serif 4 | `body` (15.5px) | 400 | `line-height: 1.7`, `--text-2` |
| Lead, small heading | both | `lead` (19px) | 400–500 | |
| Card title | Oswald | `card` (up to 26px) | 500 | |
| Feature name | Oswald | `feature` (up to 30px) | 500–600 | |
| Section title | Oswald | `section` (up to 45px) | 500 | Uppercase, `.04em` |
| Project page title | Oswald | `hero` (up to 45px) | 600 | |
| Closing headline | Oswald | `display` (up to 58px) | 600 | |

The certificate sheet and the giant backdrop words are artwork and keep their own sizes.

Paragraphs max about 65 characters wide.

---

## 5. Global systems

### 5.1 Space background ("Smooth Space")
Fixed, full-viewport, behind everything. Sections are transparent so stars show through; cards use translucent surfaces with backdrop blur.
- Base `--bg` with a faint radial vignette.
- Starfield: three layers of dots (small/medium/large) with slow parallax drift (60–120s loops) and different scroll speeds.
- One or two huge blurred haze clouds at 3–6% opacity.
- Optional rare thin shooting star every 15–25s.
- In light mode the stars become faint ink dust (dark specks at low opacity); do not remove them.
- `prefers-reduced-motion`: freeze the drift.

### 5.2 Navigation
**As built (replaces the original top bar at every width):** no bar. The `NICK.ODE` logo and a burger float over the page; the burger opens a right-side dialog drawer (GSAP: burger morphs to a close icon in place, scrim fades, panel slides, links stagger in; reversed a little faster to close). The page is **not** scroll-locked while the drawer is open. Links, in this order and wording:
`ABOUT` · `WHAT I OFFER` · `HOW WE COULD WORK` · `WHAT I'VE DONE` · `WHAT I HAVE ACHIEVED` · `WHERE I'VE BEEN SO FAR` · `CONTACT`
Active link uses `--text` with a 1px underline; others `--text-muted`. Active state follows scroll position (the last section whose top has crossed a probe line at 40% of the viewport); About is active until a later section takes over. On `/projects/[slug]` the `WHAT I'VE DONE` link is the active one. Links glide to their section (smooth scroll). The theme toggle lives in the drawer.

### 5.3 Section headers
Eyebrow with number, big Oswald title, 1px divider (`--border`) beneath, left-aligned.
- `02 — WHAT I OFFER` / WHAT CAN I OFFER
- `03 — PROCESS` / HOW WE COULD WORK
- `04 — SELECTED WORK` / WHAT I'VE DONE
- `05 — ACHIEVEMENTS` / WHAT I HAVE ACHIEVED
- `06 — EXPERIENCE` / WHERE I'VE BEEN SO FAR
- `07 — CONTACT` / LET'S WORK TOGETHER
About uses the eyebrow `DISCOVER` and no numeral (the giant faded `01` was removed). The old numbers 02–06 each moved down one when services became 02, and 03–07 moved down again when the process section became 03.

### 5.4 Components
- **Primary button:** solid `--text` background, `--text-inverse` text, Oswald uppercase, 4px radius. Hover: lift 2px and soft glow (dark) or soft shadow (light).
- **Secondary button:** transparent, 1px `--border-strong`, `--text`. Hover: border to full `--text`, 6% fill.
- **Text link:** animated 1px underline growing from the left. Arrow links slide the arrow 4px on hover.
- **Card:** translucent `--surface` (about 70%), 1px `--border`, 8px radius, 24–32px padding. Hover: border to `--border-strong`, rise 4px, 400ms.
- **Tag/chip:** rectangular (4px), 1px `--border`, Oswald 12px uppercase, muted. Active chip is solid `--text` with `--text-inverse`.
- **Round icon button:** 40px circle, 1px `--border-strong`, line icon 1.5px stroke.
- Icons: thin line icons, 20–24px.

### 5.5 Scroll architecture
All set pieces are **pinned and scrubbed** by scroll progress (0 to 1), never time-based, unless stated. Use one ScrollTrigger per scene with `pin: true`, `scrub: true`. Lenis drives scroll. Pin lengths: What I offer 400vh, What I've done 400vh, Experience 200vh (150vh on mobile).
`prefers-reduced-motion`: no pins and no scrubbing. Show each scene's final state, cross-fade between sections.

---

## 6. Page: Intro (removed)

Removed in the redesign: the site opens straight on the hero. No preloader or overlay. Later mentions of the intro in sections 15 and 17 are history.

---

## 7. Page: Home sections

### 7.1 Hero
A **1440×900 stage** (aspect-ratio 16/10) positioned in percentages so all layers stay locked together. **Fit, no partial scroll:** the hero section is exactly `100svh` tall, so the next section never peeks in at the bottom. The stage is scaled to **fit** (contain) the viewport (width `min(100vw, 160svh)`), so the whole composition is always visible with nothing cropped: centered horizontally (on a viewport wider than 16:10 the page background shows at the sides) and sitting on the hero's bottom edge (on a viewport taller than 16:10 the spare height goes above, under the nav, so the photo's cut-off never floats). The role label is anchored to the **viewport** edge (with the gutter as inset), not to the stage. Layer order, back to front:

1. **Solid wordmark** `NICK.ODE`, `--text`, 24.8vw. At 1440: left 50px, top 301px (3.47vw, 33.4%).
2. **Portrait cutout:** the sitting photo, grayscale, background removed. At 1440: left 18px, top 222px, width 1044px (1.25%, 24.7%, 72.5%). The face overlaps the middle letters (K and O); the body and hand sit in front of the letters.
3. **Outline wordmark** on top, 1.5px stroke, no fill, **clipped to the portrait silhouette**. So where a letter crosses the person it shows as an outline over them; elsewhere the solid wordmark shows. **As built:** no SVG path; the silhouette is the grayscale cutout's own alpha, used as a CSS `mask` (`.hero-silhouette`), so the mask can never drift from the photo. Geometry is CSS variables in container units (`cqw`) on `.hero-stage`, so wordmark, portrait and mask stay locked. Cutouts are cropped from the source to Figma's framing and exported as 2088×1530 WebP (`hero-gray.webp`, `hero-color.webp`); the originals are untouched in `assets/source/`.
4. **Role label** (Oswald, uppercase, tracked, small): top-left `[YOUR ROLE]` only. **Removed:** the top-right arrow, the bottom-left name, the bottom-right website and the scroll cue. The top-right corner and the whole bottom edge are empty (the burger floats top-right).

**Entrance (on load):** letters rise and fade in with a stagger, portrait fades in slowly.

**Hover color reveal (required):** the portrait is black and white by default. While the cursor is over the image, a **circle around the cursor shows the true color** of the photo.
- Two stacked copies of the cutout: grayscale on the bottom, full color on top.
- The color copy is revealed with a radial `mask-image` centered on the pointer: radius **about 140px** (100px on touch), soft feathered edge (about 40% falloff, no hard circle).
- The circle grows from 0 to full radius in about 250ms on enter and shrinks back on leave. The center follows the pointer with lerp about 0.18 so it has a slight weight.
- The color layer must stay **clipped to the silhouette**: color never spills onto the background or text, and the outline wordmark stays above it.
- Touch: tap or drag reveals color under the finger and fades out about 600ms after release.
- Reduced motion: show the circle immediately with no growth animation, no lerp.
- Needs the **full-resolution color cutout** and its matching grayscale (assets, section 10).
- Light mode: identical behavior; the cutout sits on paper.
- Figma storyboard: board `77:230` (idle, hover, at the edge, light mode). It uses a real color crop of the photo for illustration; the build needs the full-resolution color and grayscale cutouts.

### 7.2 About Me

A plain section right after the hero, no transition. Layout (1440): portrait left, content right. **No numeral.**

- **Left:** the normal grayscale cutout (`public/assets/about/portrait.webp`, made from `source/aboutme_nickode.png`), bottom-anchored in a bordered frame.
- **Right:** eyebrow `DISCOVER`, title `ABOUT ME`, short 32px underline, intro paragraph (4–5 lines, Source Serif 4, `--text-2`), then an info panel (1px `--border-strong`, 4px radius, 24px padding) with a two-column key/value grid: Name, Age, Phone, Address, Experience, Freelance (Available), Email, Socials. Keys Oswald small uppercase; values Source Serif 4. Then a primary `DOWNLOAD CV` button with a download icon.
- Elements rise in as they scroll into view (9).

### 7.3 Titles divider
Sits directly **below About Me**, a full-bleed band with two infinite marquees containing titles and achievements: top row scrolls **left** (solid text), bottom row scrolls **right** (outlined text), offset so items don't align, separated by small dot markers. Slow constant speed (measured 64 px/s top, 50 px/s bottom, CSS-animated loop), edges fade out. **Hover does not pause** (deliberate departure from the original spec). The outline row uses `--outline-stroke`. Reduced motion shows a compact wrapped list instead of the marquees. Items come from `/content/site.ts → titles[]` (e.g. "Associate SQL Developer for Data Engineer", "AWS Certified Cloud Practitioner", "Data Engineer Associate", "Azure Fundamentals", "…Manager"). Kept slim: 136px band (92px on phones), `card` type (`lead` on phones), 14px markers; these sizes override the Figma node.

### 7.3.1 What can I offer (services; full-screen stacking cards)
Sits directly **below the titles divider**. A full-screen **title card** (eyebrow `02 — WHAT I OFFER`, title `WHAT CAN I OFFER`, and the four services as color bars that jump to their card; the drawer link is `WHAT I OFFER`), then four cards, each the size of the screen, **rising one over another** as you scroll. Content in `content/services.ts`:

| Card | Project video | Tint token |
|---|---|---|
| Web Development | Casa Ámbar | `--tint-amber` |
| Software & System Development (includes workflow automation) | OrgaVents | `--tint-green` |
| Web Design & UI/UX | Mystique | `--tint-violet` |
| Game Development | Pencil Whiskers | `--tint-pink` |

```ts
type Service = { id: string; index: number; title: string; summary: string; tags: string[]; project: string; tint: "amber" | "green" | "violet" | "pink" };
```

- **Card:** solid tint fill in both themes, with the tint's very dark `-ink` token as the only other color; square corners. Copy (count `1 / 4`, title, summary, tags) on 5 of 12 columns, the project's demo video on 7, sides alternating; video above copy on phones. The video is 16:9 with a 2px ink frame and a hard offset shadow, links to the project page, and plays only while its card is on top.
- **Background:** soft out-of-focus pools of a paler and a deeper shade of the card's tint, a few star specks (the site's space backdrop) and film grain. No drawn decorations.
- **Cursor trail** (`GlitchTrail.tsx`): tiles snap to a grid behind the pointer, flicker, tear and die within a second. Symbols are per service (code; data and automation; design tools; game pieces), and each has one habit: web tears wide, software keeps tiles wired, UI/UX turns some into selection frames, game tiles drop in steps. Nothing spawns over links. Touch: a sideways drag or a tap. Off under reduced motion.
- **Motion:** CSS `position: sticky`; the card being covered stays static (no scale, no fade). Each card rests for 30svh before the next arrives. A card taller than the screen scrolls to its bottom before it sticks. Reduced motion: no stacking, the cards just scroll.
- Tints are the only hue in the site's own UI and are used nowhere else. The nav buttons are solid `--bg` so they read over the colored cards.

---

### 7.3.2 How we could work (process rail; pinned 200vh)
Sits directly **below What I offer**. Eyebrow `03 — PROCESS`, title `HOW WE COULD WORK` (the drawer link is `HOW WE COULD WORK`, id `process`). The gist of how a freelance engagement runs, with a button to the full page (8.1). **Not drawn in Figma**; this section is the spec.

- **Steps (six, from `content/process.ts`):** `01 Discuss`, `02 Quote`, `03 Sign`, `04 Kick off in MilePlan`, `05 Build & review`, `06 Deliver`. Each has a one-line gist (Source Serif, about two lines).
- **Rail:** one horizontal 1px `--border` line through six step nodes laid out left to right (about 300px per step, 260px on phones, so the row is wider than the screen). Each node: a circle marker on the line, the index (Oswald, muted), the title (Oswald) and the gist. A `--text` progress line sits over the border line.
- **Scroll map (pin 200vh, CSS sticky stage, progress from the track's position as in 7.5):**
  - 0–1: the progress line grows `scaleX 0 → 1`, and the row pans left (`translateX 0 → -(rowWidth - stageWidth)`, `--ease`) so the head of the line stays in view.
  - Step *n* lights as the line reaches its marker: the marker fills with `--text` (opacity), the title and gist go from `--text-muted` to `--text` / `--text-2` (a `--lit` variable, 0 to 1), 8px rise. The pan and the line use `transform` only. The header sits inside the pinned stage so it stays on screen.
  - Once complete it stays complete; when the page is at rest the scroll spacer is removed (`collapsePin`), so scrolling back up passes the section in one screen.
- **Free horizontal scroll:** the rail is a real horizontal scroller (no visible bar). Scroll drives its position until the visitor takes over: a swipe, a sideways wheel or trackpad gesture, a mouse drag (grab cursor), the keyboard (the rail is focusable; arrow keys) or the round prev/next buttons (one step per click, disabled at the ends, bottom right next to the button). From then on the pan is theirs while the line and the lit steps keep following vertical scroll; scrolling back above the scene hands the pan back to the scrub. `overscroll-behavior-x: contain` stops a sideways swipe from triggering browser back. The buttons are hidden under reduced motion (the grid has nothing to scroll).
- **Button:** below the rail, always visible and focusable (not tied to progress): primary `SEE THE FULL PROCESS →` linking to `/process`.
- Reduced motion: no pin and no line; the steps sit in a static grid, all lit (3×2 desktop, a vertical list under 768px).
- Mobile: same scene, `100svh` stage, 24px gutters.

### 7.4 What I've done (looping carousel)
Eyebrow `04 — SELECTED WORK`, title `WHAT I'VE DONE`, then an ordinary section (no laptop, no pin, no click to open). `ProjectCarousel`:

- **Loops** endlessly both ways. Current project large in the middle (16:9; 3:2 on phones), neighbours peeking under a dim veil. Square corners, 1px `--border-strong`.
- **Sharp transition:** cards slide 560ms on a hard in-out ease, each picture counter-slides inside its frame, then category, title, summary and `View project` rise from behind their own edges.
- **Background:** transparent over the space backdrop, with the current project's name as a slow outline-type marquee behind the top of the card (the hero/divider treatment), cut in from the left on each change.
- **Controls:** square arrows, `01 / 13` counter, one bar per project, arrow keys, swipe, clicking a neighbour. The current card plays its demo video.
- **Auto-advance:** every 7s; the current bar fills and its end moves on. Holds while hovered, keyboard-focused, off screen, or paused with the pause button. Off under reduced motion.
- Reduced motion: no transitions or marquee.

---

### 7.5 Tech stack (a slide inside About me)
No section of its own and no scroll growth. About me has a `View tech stack` button beside `Download CV`; it slides About out to the left and brings in, from the right, eyebrow `TECH STACK`, title `WHAT I USE`, a short description, `Back to about me`, and the **network globe already fully grown** (auto-rotates, drag to spin, expand button opens the larger view). Phones: text above, globe below. The globe mounts on first use. Data in `content/stack.ts`.

---

### 7.6 What I have achieved
Eyebrow `05 — ACHIEVEMENTS`, title `WHAT I HAVE ACHIEVED`. **Two infinite rows of cards:** top row scrolls **left**, bottom row scrolls **right**, offset so cards don't align; a faint third row below at low opacity and blurred for depth. No stat numbers (removed). Every card is a certificate or an event.
- **Card (16px radius, translucent surface, backdrop blur, 1px border):** small thumbnail left; meta line `CERTIFICATE · DATACAMP · 2026` (or `EVENT · HACKATHON · 2025`, `AWARD · CAPSTONE · 2024`); title (Oswald); `VIEW DETAILS →`.
- Hover pauses the row and brightens the card (border strong, lift 4px). Edges fade via gradient mask. Rows stop on keyboard focus.
- Clicking a card opens the matching modal (7.6.1 or 7.6.2).
- **SEE ALL (changed 2026-11-05):** the button sits centred above the rows (not sticky) and replaces SEE MORE and its list modal. It swaps the marquee for a grid of every achievement (3 columns, 2 under 1024px, 1 under 768px; newest first) with a suck-and-puke (`lib/vortex.ts`): the marquee pauses and every on-screen card spirals into the button (560ms, nearest first, accelerating, with a spin) while the button gulps (scale pulses and a ring); the layouts swap; the button burps and spits the grid cards back out into place one after another (720ms each, 34ms apart, one small overshoot). The label becomes SHOW LESS (chevron up) and the same thing runs in reverse: the grid is swallowed and the marquee's cards are spat out to their places, nearest first. Clicks during the animation are ignored. Under reduced motion the swap is instant. **How it is built (fixed 2026-11-05):** the real cards never animate. Each on-screen card gets a stand-in copy in a page-coordinate overlay (`.vortex-layer`, under the button), the real card is hidden while its copy flies and shown the moment it lands, and the marquee holds still during the swap. Animating the real cards left blank strips in the marquee: Chrome draws the moving track as one wide layer and sometimes never redrew a card into it after its own animation ended. Cards in the faint depth row are not flown. Each phase has a time cap and the end always restores every card, so nothing can stay hidden. Both layouts stay mounted; the hidden one is collapsed, `inert` and `aria-hidden`. Cards are buttons whose accessible name comes from their visible text; the marquee's duplicate copy is out of the tab order.
- Modals use a native `<dialog>` (focus trap, Esc, focus return) with counted page-scroll locking.

#### 7.6.1 Certificate modal
Centered modal (about 1120×680) over a scrim (`rgba(bg, .72)`), close `✕` top-right (round button). Two columns:
- **Left:** certificate image on a light sheet (placeholder: `CERTIFICATE OF COMPLETION`, title, signature line, seal), `CERTIFICATE IMAGE · CLICK TO ZOOM`, and a round expand button bottom-right for zoom. The sheet is always light with dark ink; in light mode add a hairline border.
- **Right:** tag chips (`CERTIFICATE`, `DATA ENGINEERING`, `SQL`, `2026`), title (Oswald, large), a 2×2 meta grid (Issuer, Issued, Credential ID, Expires), divider, description (Source Serif 4), `VERIFY CREDENTIAL ↗` link, then `SHARED ON` with a primary `LINKEDIN POST ↗` button and round icon buttons for Facebook, Instagram and copy link (the original LinkedIn/social post of the achievement).
- Esc and scrim click close; focus is trapped; return focus to the opener.

#### 7.6.2 Event modal (photo carousel)
Same shell. **Left:** photo carousel with `02 / 05` counter pill (top-left), prev/next round buttons, image placeholder, and a thumbnail strip of 5 (active thumbnail has a strong border). **Right:** tags (`EVENT`, `SPEAKER`, `TECH CONFERENCE`, `2025`), title, meta grid (Event, Date, Location, Role), description, then `SEE THE POST` with the same `LINKEDIN POST ↗` button and social icons. Arrow keys and swipe change photos.

### 7.7 Where I've been so far (swarm build, then accordion)
Eyebrow `06 — EXPERIENCE`, title `WHERE I'VE BEEN SO FAR`. **The mountain, dust and orb are removed.** The section is now built live by a swarm of multicolor cursors (`lib/swarm.ts`, `components/swarm/SwarmBuild.tsx`, shared with Contact, 7.8). It replaces the old mountain scene (user decision, 2026-11-04).
- **Targets:** every block marked `data-swarm-target` (the header and each role row; on Contact the eyebrow, headline, paragraph, the three detail blocks and the form). Each starts hidden and is built once, then stays built (no replay on scroll back or re-entry).
- **Agents:** five, named Layout, Type, Motion, Color and Copy, each a Figma-style arrow cursor with a name pill, in the `--agent-1..5` tokens (coral, amber, mint, blue, violet; the only multicolor in the site, by request). Each behaves like a separate person on a separate mouse, with its own speed (0.8–1.3×) and hand shake. Blocks are claimed by a random free agent, 90–420ms apart, up to five at once.
- **Arriving:** an agent with nothing on screen either flies in from a random screen edge (left, right, or top/bottom when that edge is inside the section) or, about one time in three, pops into existence 120–300px from where it is needed. Paths are curved and slightly shaky, never straight lines.
- **One build:** the agent grabs a corner of the block (the nearest one 60% of the time, otherwise any; blocks taller than 70% of the screen only by a top corner), presses (the arrow squeezes) and drags to the opposite corner along a slight arc, often slipping 5–16px past and correcting. The box is whatever the anchor and the cursor span: 1px outline in the agent's color with 8% fill, corner handles, a live `W × H` pill and guide lines through the anchor. When the drag ends the block fades in from a 6px blur (520ms), the box holds 420ms and fades, and the agent drifts off in a random direction.
- **Between jobs:** idle agents wander to random points; about one time in three one rubber-bands a selection in empty space (no block behind it) and lets go, at most two at a time. New agents also turn up with no job every 0.9–2.6s while the section is on screen, at most two loitering at once. An agent idle for 6.5s leaves.
- **Leaving:** once the section is built, each agent flies off past a random screen edge.
- **Motion is never scroll-driven:** cursors live in section coordinates and scroll with the content on the compositor; only x is kept in a safe band (room for the name pill). Vertical clamping to the screen was removed (2026-11-04): on phones it made cursors teleport, because scrolling runs on another thread and the address bar resizes the viewport. Corners are grabbed on screen where possible, an idle cursor that scrolls well off screen slips away and later re-enters from an edge, every move is capped at 2.6px/ms (drawn position), and phase time advances by frame time capped at 20ms, so a stalled frame slows a move instead of skipping it. Measured on mobile: no frame step over 55px in about 16,000 moving frames, 99th percentile 18px.
- **HUD:** a bottom-center pill (blurred surface, one dot per agent, `5 AGENTS · 3 / 7 LAYERS`) shows while the section is on screen and lingers 1.6s after the last layer. No toggles.
- **Skipping:** a block scrolled past before an agent reaches it is revealed instantly. Blocks that are `display: none` at start never build.
- **Mobile:** same effect at every width (user decision).
- **Layer:** `.swarm-layer` is absolute inside the section, `aria-hidden`, `pointer-events: none`, in section coordinates so scrolling never detaches a box from its block.
- Reduced motion: nothing is hidden and nothing runs; the final section is simply there.

### 7.8 Contact
Eyebrow `07 — CONTACT`. Oversized Oswald headline `LET'S WORK TOGETHER`, a short Source Serif 4 invitation. Two columns: left has **EMAIL**, **LOCATION**, **SOCIALS** (GitHub, LinkedIn, Instagram as text links with `↗`); right has a minimal form (Name, Email, Message) with underline inputs (1px bottom border at `--border-strong`, full `--text` on focus) and a primary `SEND MESSAGE →` button. Validate client-side. **Submit target decided:** `POST /api/contact` emails through Resend (honeypot field, fill-time check, rate limit, header-injection safe); `RESEND_API_KEY=dry-run` logs instead of sending; `.env.example` documents the variables. Contact details live in `content/contact.ts`.

**Swarm build (added 2026-11-04):** Contact is built live by the same cursor swarm as Experience (7.7); targets are the eyebrow, headline, invitation, the three detail blocks and the form.

### 7.9 Footer
`© 2026 NICK.ODE. ALL RIGHTS RESERVED.` left, `BACK TO TOP ↑` right, 1px top border.

---

## 8. Page: Project Detail (`/projects/[slug]`)

Same nav (Projects active), same background. Order of content:
1. **Back link** `← BACK TO PROJECTS`, then eyebrow `FEATURED · WEB APP`, giant Oswald title (`PROJECT FOUR`), one-line summary, and a 4-up meta row: **Role**, **Year**, **Timeline**, **Team** (Oswald label over Source Serif value). Buttons: primary `VIEW LIVE SITE ↗`, secondary `GITHUB REPO`.
2. **Video:** 16:9 player card with `PROJECT DEMO · 1:24` label, large round play button, progress bar (`0:28 / 1:24`), volume and fullscreen controls. Use a native `<video>` with custom controls (poster image, `preload="metadata"`); a short demo clip per project.
3. **About the project** (`01 — OVERVIEW`): two paragraphs left (problem, approach/result) and a bordered facts table right: Role, Client, Year, Duration, Status.
4. **Key features** (`02 — FEATURES`): 3×2 grid of cards, each with a number (`01`–`06`), title (Oswald) and a two-line description (e.g. Real-time updates, Secure login, Responsive design, Admin dashboard, Search & filters, Fast performance).
5. **Screenshots** (`03 — GALLERY`): masonry-ish grid: row one has one large (about 2/3) and one tall (1/3), row two has three equal. Each has a caption label (`SCREENSHOT 01 · HOME`). Click opens a lightbox.
6. **Built with** (`04 — TECH USED`): row of tag chips.
7. **GitHub repository** (`05 — SOURCE CODE`): wide card with the `github.com/username/project-four` path, short description, stars, forks, language dot, license, and a primary `VIEW ON GITHUB ↗` button. Optionally fetch stars/forks from the GitHub API at build time.
8. **Previous / Next project** links at the bottom (`← PREVIOUS PROJECT` / `NEXT PROJECT →`) with large titles. Then the footer.

### 8.1 Page: How we could work (`/process`)

Static page, same nav (How we could work active), same background, same conventions as Project Detail: sections 96px apart, `SectionHeader`, tokens only. **Not drawn in Figma.** Content lives in `content/process.ts`. No prices anywhere on the site: the quote is worked out per project.
1. **Header:** `← BACK TO HOME` (to `/#process`), eyebrow `FREELANCE · 2026`, giant Oswald title `HOW WE COULD WORK`, one-line summary. One primary button, `START A PROJECT →` (to `/#contact`).
2. **The process** (`01 — THE PROCESS`): the six steps as a numbered vertical list on the same rail motif (static), each with a detail paragraph and short `YOU DO` / `YOU GET` lists. Step 3 names the four documents (service contract, project agreement, SRS, milestone plan).
3. **MilePlan** (`02 — MILEPLAN`, title `WHERE YOUR PROJECT LIVES`): an intro, the walkthrough clip in the project `VideoPlayer`, a caption that the names and figures in the clip are made up (the clip shows a 50% downpayment; if it is ever re-cut with a different split, say so here), then a 3-up grid of what the client can do in the portal (follow the milestone route, approve or request changes, upload payment proof, acknowledge plan changes, message, keep the signed documents; the project becomes a read-only record at close-out).
4. **Closing call:** `HAVE A PROJECT IN MIND?` with a primary `LET'S TALK →` to `/#contact`. Footer as usual.
- Responsive: the step list and MilePlan grid collapse to one column under md; no horizontal scroll at 390.

---

## 9. Motion catalog (quick reference)

| Scene | Driver | Length | Section |
|---|---|---|---|
| Hero hover reveal | pointer | — | 7.1 |
| Titles marquees | time | continuous | 7.3 |
| Service cards stack | scroll, sticky | 4 screens | 7.3.1 |
| Project carousel | arrows, swipe, keys | 560ms | 7.4 |
| Network grows | scroll, pinned | 300vh | 7.5 |
| Achievements marquees | time | continuous | 7.6 |
| Mountain dust + orb | scroll, pinned + pointer | 200vh (150vh mobile) | 7.7 |
| Scroll reveals | scroll | — | fade up 24px, 700ms, 80ms stagger |

General rules: ease with `--ease`; hover transitions 300–400ms; no bouncing except where specified; honor `prefers-reduced-motion` everywhere (each scene above lists its fallback). Never animate layout properties in scrubbed scenes; use `transform` and `opacity`.

### 9.1 Inner-page motion (added 2026-11-10)

The pages other than home (`/process`, `/projects/[slug]`) get a light, scroll-aware layer so they feel alive without competing with the home set pieces. It is CSS plus three small client pieces; nothing is pinned or scrubbed. Home does not use it (`SectionHeader` only reveals when passed `reveal`).
- **Enter (`data-enter`):** the first screen (back link, eyebrow, title, summary, meta, buttons) rises 20px and fades in, 800ms `--ease`, staggered 90ms by `--i`. Pure CSS keyframes, so it plays on first paint without waiting for JS and does not hold back LCP.
- **Reveal (`data-reveal`, `components/ui/Reveal.tsx`):** everything below the fold fades and rises 24px (700ms, 90ms stagger, columns restart the stagger per row) as it enters the viewport, once. Variants: `zoom` (rises and settles from 97%), `pop` (step markers, from 60%), `grow-x` (section divider draws left to right) and `grow-y` (the connector between process steps draws downward). Elements already scrolled past on load are shown at once.
- **Section headers:** with `reveal`, the eyebrow and title rise in and the divider line draws across.
- **Reading progress (`ScrollProgress`):** a 2px `--text` line along the very top, filling with page scroll, under the nav.
- **Previous / next project:** the project page is keyed by slug, so moving between projects remounts it and the enter and reveal play again.
- **Safety:** under `prefers-reduced-motion` and with scripting off everything is simply shown (CSS, not JS), and the progress line is hidden. Only `transform` and `opacity` animate. Animate a wrapper, not an element that has its own hover transition (cards in a list sit in an `li` wrapper around the card).

---

## 10. Assets

| Asset | Notes |
|---|---|
| Hero cutout (color + grayscale) | Sitting photo, background removed, transparent PNG/WebP, about 2000px wide. **The Figma file embeds a low-res grayscale version (580×425 upscaled); replace with the full-res originals.**  The mask comes from the cutout's own alpha, so no SVG path is needed |
| About portrait | Standing photo, grayscale cutout. Pre-bake the 74×107 level grid to JSON |
| Mountain illustration | Original ink art made for this project (no third-party license), **redrawn in the second batch** (streaks fixed): `mountain-ink-white.png/.svg` and `mountain-ink-dark.png/.svg`, 2400×1500, transparent background. Replace the old files in `public/assets/mountain/`. The art feeds the dust effect (7.7); no tiles are baked any more. The earlier stock sketch and the Kranjska Gora Triglav photo are **not** used |
| Tech logos | Monochrome SVGs (SVG sprites, `currentColor`) |
| Project covers, videos, screenshots, certificate images, event photos | Placeholders until the user supplies real ones |
| Fonts | Oswald, Source Serif 4 via `next/font` |

Optimize everything: AVIF/WebP, explicit dimensions, lazy-load below the fold, preload only the hero cutout and the two fonts.

---

## 11. Content model

Placeholders in the Figma file are real structure, not final copy. Keep copy in `/content`.

```ts
type Project = { slug: string; index: number; title: string; category: string; summary: string;
  meta: { role: string; year: string; timeline: string; team: string; client?: string; status: string };
  video: { src: string; poster: string; duration: string };
  overview: string[]; features: { title: string; text: string }[];
  screenshots: { src: string; caption: string }[]; tech: string[];
  repo: { url: string; description: string; license?: string }; liveUrl?: string };

type Achievement = { id: string; kind: 'certificate' | 'event' | 'award'; title: string; issuer: string; year: string;
  tags: string[]; thumb: string; description: string; posts: { linkedin?: string; facebook?: string; instagram?: string };
  // certificate only
  credentialId?: string; expires?: string; verifyUrl?: string; image?: string;
  // event only
  event?: { name: string; date: string; location: string; role: string }; photos?: string[] };

type Role = { id: string; period: string; title: string; company: string; location: string; bullets: string[];
  related: { type: 'project' | 'event'; refId: string; date: string; title: string; text: string }[] };

type Tech = { name: string; logo: string; weight: 1 | 2 | 3 }; // weight sets node size
```

```ts
type ProcessStep = { id: string; index: number; title: string; gist: string; detail: string; youDo: string[]; youGet: string[] };
// content/process.ts also holds the MilePlan intro, its clip { src, poster, duration } and its feature cards.
```

Site-level: name `NICK.ODE`, role, full name, website, email, location, socials, CV file URL, `titles[]` for the divider, About info fields.

---

## 12. Responsive behavior

Figma shows 1440 desktop only. Rules for the rest:
- Breakpoints: 640, 1024, 1280.
- **Hero:** `100svh`, stage fits without cropping (7.1). Under 640px switch to the portrait composition (wordmark lower, photo below it filling to the hero's bottom); the role label stays in the viewport corner. The outline-over-silhouette trick only applies from 640px up (see 17).
- **About:** portrait above text; dot grid scales, pointer radius 140px on touch.
- **Network:** smaller (about 340px), touch-drag, labels on tap.
- **Marquees:** same two rows, smaller cards, slower speed.
- **Experience:** accordion unchanged; the two expanded columns stack; the dust scene runs shorter (150vh).
- **Modals:** full-screen sheets under 1024px (not just phones): image on top, details below, and the whole sheet scrolls as one (the close button stays fixed) so the details are never boxed into a small window; the certificate zooms upright or sideways, whichever fills the screen more.
- **Nav:** the burger drawer at every width. **Theme toggle:** in the drawer footer on desktop; under 768px a 44px round sun/moon button also sits beside the burger so it stays visible (this settles the earlier contradiction between this section and 5.2).
- Touch targets at least 44px. Pinned scenes use `100svh`.

### 12.1 Mobile frames (390 wide, dark and light)
These frames are added to Figma beside the desktop ones (dark row and light row). Status: **to be drawn**; the rules below are the source until then. Gutter 24px, content width 342px. Type at 390: H2 36px, wordmark 24.8vw, body 17px.
- **Hero:** portrait composition, `100svh`; role top-left, burger and theme toggle top-right.
- **About:** portrait frame full width (440:560), then eyebrow, title, paragraph, info panel as one column, full-width `DOWNLOAD CV`. 
- **Titles divider:** two marquees, slower, smaller type.
- **What can I offer:** one card per screen, video above the copy (7.3.1).
- **What I've done:** the carousel at 90vw, 3:2 pictures, three-line summary (7.4).
- **Tech stack:** globe about 340px, drag to spin, tap a logo for its label; the expand button stays.
- **Achievements:** two marquee rows with smaller cards (about 260px wide), slower than desktop; `SEE MORE` full width.
- **Experience:** the mountain and dust scene (150vh), then the accordion with stacked columns.
- **Contact and footer:** one column, full-width inputs and button; footer stacks.
- **Drawer:** full-width panel, links 28px Oswald stacked with the same stagger, theme toggle and close at the bottom and top.
- **Project detail:** one column; meta row 2×2; video full width; features one column; gallery one column with a lightbox; repo card stacked; previous/next stacked.
- **Certificate and event modals:** **full-screen sheets** (under 1024px; `100svh`, slide up from the bottom, sticky 44px close button top-right). Certificate: the sheet image on top (tap to zoom), then chips, title, meta grid (2×2), description, verify link, share row. Event: photo carousel on top (4:3, counter pill, swipe), thumbnail strip scrolling horizontally, then the same details block.

---

## 13. Accessibility, performance, open decisions

**Accessibility**
- WCAG AA contrast in both themes (this is why light `--text-muted` is `#6B6B6B`).
- Visible focus: 2px `--text` outline with 2px offset. Semantic headings in order, alt text on images, labeled form fields.
- Modals: focus trap, Esc to close, restore focus, `aria-modal`. Accordion uses buttons with `aria-expanded`/`aria-controls`.
- Achievement marquees pause on hover and focus; the titles divider keeps moving on hover (7.3). Both have a reduced-motion static alternative.
- Canvas and 3D scenes get a text equivalent (`aria-label` summarizing, plus the logo list as visually hidden text).

**Performance**
- Targets: LCP under 2.5s on the hero cutout, 60fps scenes on a mid laptop. Cap devicePixelRatio at 2 for canvas/WebGL. Pause offscreen canvases and the starfield when not visible. Dispose three.js resources on unmount.
- Lazy-mount heavy scenes (network) as they approach the viewport.

**Open decisions (ask the user before building each)**
1. ~~**Theme toggle:** placement and icon.~~ Built: sun/moon button in the nav drawer footer.
3. ~~**Contact form backend.**~~ Resend via `/api/contact` (section 7.8).
4. **Real content:** copy, project list, videos, certificates, photos, tech list. Still placeholders.
5. **Mobile layouts:** specified in section 12.1 (frames being added to Figma); the gaps from the audit are listed in section 17. Confirm the services copy and the theme-toggle placement before polishing.
6. **Prototype links** between frames in Figma are not wired; flows are described here instead.

---

## 14. Figma map

File key `lyivE8qd8BlzVDRmFzWD2m`. Use `get_design_context` on these node IDs when implementing.

| What | Node |
|---|---|
| Portfolio, dark, desktop 1440 | `3:22` (children: Space background `9:94`, Nav `3:23`, Hero `3:24`, About `3:25`, Titles divider `20:59`, What I've done `3:26`, What I use `3:27`, Achievements `3:28`, Experience `3:29`, Contact `3:30`, Footer `3:31`) |
| Portfolio, light | `59:173` |
| Project Detail, dark / light | `15:2` / `59:1255` |
| Certificate modal, dark / light | `18:2` / `59:1832` |
| Event modal, dark / light | `18:176` / `59:2006` |
| Experience Item component set | `19:80` |
| Hero portrait (masked) | `41:60` (inside Hero) |
| About dot field | `42:59` (inside About portrait frame `5:3`) |
| Storyboard: About wave transition | `31:59` |
| Storyboard: laptop opens | `34:115` |
| Storyboard: network grows | `37:203` |
| Board: About dot portrait motion | `43:124` |
| Board: Experience mountain disperse (dark states 01–04, light states 05–06) | `50:59` |
| Board: Hero hover color reveal (4 states, includes light) | `77:230` |
| Board: Intro NICK.ODE (cards 11–12 are light mode) | `54:173` |
| Light mode tokens and rules | `59:2182` |
| Colors variable collection | `VariableCollectionId:3:2` (modes Dark `3:0`, Light `59:0`) |
| Mountain template (white ink) / orb template | `47:59` / `47:62` |
| Mountain board states (dust, second batch) | `50:63` (01), `50:66` (02, dust out), `50:69` (03, content condensing), `50:72` (04), light `81:231` (05), `81:238` (06). **Image fills on the art and dust layers need re-applying** (see section 17) |
| Services section, dark / light | **Not yet drawn** (to go below the divider `20:59` in `3:22` and `59:173`) |
| Services storyboard (folder open, five card beats) | **Not yet drawn** |
| Mobile frames (390): site, drawer, project detail, certificate and event sheets | **Not yet drawn** (section 12.1) |

---

## 15. Build order and acceptance

Build in this order, checking each against Figma and the section above before moving on:
1. Project scaffold, tokens, fonts, theme switching (dark/light), nav, footer.
2. Space background.
3. Hero static (all layers, mask) then hover color reveal.
4. About static.
5. Titles divider.
6. Achievements marquees and both modals.
7. Experience accordion (static), then mountain disperse and orb.
8. What I've done: carousel first (flat), then the laptop scene.
9. What I use: static network first, then growth scene.
10. Project Detail page and routing from the carousel and Experience cards.
11. Contact form.
12. Intro sequence last (it depends on the final hero wordmark metrics), then reduced-motion and responsive passes.

Steps 1–12 are built and committed.

**Second batch (specified 2026-10-29, not yet built).** Do these in order; each is independent enough to commit on its own:
13. **Removals:** delete the top-right hero arrow and the giant `01` in About (7.1, 7.2). Quick, no risk.
14. **Hero fit:** `100svh` hero, cover-and-crop stage, labels and cue anchored to the viewport (7.1).
15. **Mountain art swap:** replace the four mountain files with the redrawn ones.
16. **Mountain dust:** replace the tile drift with the dust effect and the condense-in; delete `mountain-tiles.json` and its bake script; keep the orb (7.7).
17. **Services section (built):** `content/services.ts`, the folder and deck scene, nav link and renumbered eyebrows (5.2, 5.3, 7.3.1).
18. **Intro:** retime to the 3s timeline (6).
19. **Mobile pass (built):** the 390 frames, the modal sheets, slower marquees, 150vh mountain, visible theme toggle (12.1, 17).

**Third batch (specified and built 2026-11-10): process section and page, then inner-page motion (9.1).**
20. **Spec:** this file (5.2, 5.3, 7.3.2, 8.1, 11, 17).
21. **Content, assets, fonts:** `content/process.ts` and the MilePlan clip in `public`, `latin-ext` on both fonts so `₱` renders in Oswald and Source Serif.
22. **`/process` page** (8.1).
23. **Home process rail** (7.3.2), between Services and What I've done.
24. **Nav link and eyebrow renumbering** (5.2, 5.3).

**Acceptance checklist** (state after step 12; the unticked items need a person looking at a real browser)
- [ ] Dark and light both pass a visual diff against the Figma frames at 1440.
- [ ] Hero hover shows true color in a soft circle, clipped to the silhouette.
- [ ] Every pinned scene releases cleanly and scrubs backwards.
- [x] All motion has a `prefers-reduced-motion` fallback (every scene component checks it).
- [ ] Keyboard: nav, marquee cards, modals, accordion, carousels are reachable and operable.
- [x] Lighthouse accessibility 95+ (100 on mobile and desktop, 2026-10-29); no layout shift (CLS 0 mobile, 0.01 desktop).
- [ ] Performance: desktop LCP 0.9s passes; mobile (simulated slow 4G, 4x CPU) LCP is 4–5s against the 2.5s target, TBT about 740ms, score 63–69.

---

## 16. Do's and don'ts

**Do:** stay monochrome, use big confident Oswald headlines with breathing room, keep the starfield visible, keep motion slow and eased, drive scenes by scroll progress, use tokens for every color.

**Don't:** add accent colors beyond the service-card tints (7.3.1), use heavy shadows or tinted glassmorphism, add typefaces, crowd sections, hard-code `#fff`/`#000`, or colorize the mountain art (the hero's hover reveal is the one deliberate exception to "all images are grayscale").

---

## 17. As built: departures and open gaps (audited after step 12, 2026-10-29)

Sections above are already edited in place; this is the one-stop list.

**Departures from the original spec (deliberate)**
- **Nav:** floating logo + burger drawer at every width instead of a top bar (5.2). Theme toggle is in the drawer footer.
- **Titles divider:** marquees keep moving on hover (7.3).
- **Hero mask:** the cutout's alpha, not an SVG path (7.1).
- **Phone hero:** photo below the wordmark instead of behind it, so no outline-over-silhouette under 640px (7.1, 14).
- **Network sphere:** Canvas 2D, not three.js; stays complete once finished (7.5).
- **Achievements:** added `SEE MORE` filterable list (7.6).
- **Mountain:** built with 221 baked tiles; **being replaced by the dust effect and a redrawn art set** (7.7, batch step 15–16).
- **Contact:** Resend route decided and built (7.8).
- **Content files:** `stack.ts` instead of `tech.ts`; added `about.ts`, `contact.ts`, `about-dots.json`, `mountain-tiles.json`.
- **Breakpoints in use:** Tailwind `sm` 640, `md` 768, `lg` 1024, plus a custom 900 for the carousel. The spec's 1280 is not used.

**Mobile as built**
- Hero: under 640px a portrait composition: wordmark lower (top 55cqw), photo **below** it (top 82cqw), filling down to the hero's bottom (height `min(110cqw, max(60cqw, 100svh - 82cqw))`, centred). Nothing overlaps there, so the outline-over-silhouette trick only shows from 640px up (a departure from 7.1, asked for 2026-10-30).
- Experience accordion columns stack on narrow screens.
- Reduced motion verified static at 1440 and 390.

**Second batch (specified, not yet built):** see section 15, steps 13–19. New or changed in the spec: hero fit and crop (7.1), top-right arrow and About `01` removed, intro retimed to 3s (6), services section and eyebrow renumbering (5.3, 7.3.1), mountain redrawn with dust (7.7), mobile frames (12.1).

**Figma status (2026-10-29):** the Figma MCP call limit on the Starter plan was reached partway through this batch. Done in Figma: the redrawn mountain art on the template and the intro and light-intro stills, the tile frames deleted from states 02, 03 and 06, dust sprite layers added, and the experience eyebrow changed to `06`. **Still open in Figma:** the image fills on the art layers (`50:74`, `81:232`) and on the three dust layers came back empty and need re-applying; the services section and storyboard; the shorter intro board; the hero arrow and About `01` removals; the burger-drawer nav, the `SEE MORE` list and the laptop storyboard (stale before this batch); and all mobile frames. Until redrawn, this file wins over those frames.

**Spec items from section 12 not yet implemented (found in this audit; all are covered by section 12.1 and batch step 19)**
- ~~**Modals are not full-screen sheets on mobile.**~~ **Fixed (step 19):** under 1024px the certificate and event modals are full-screen sheets (slide up, 44px close top-right, media on top, details scroll; event carousel 4:3 with swipe on the photo only and a scrolling thumbnail strip; tap the certificate to zoom it sideways). The list and network modals are unchanged.
- ~~**Marquee speed is the same on mobile**~~ **Fixed:** every marquee runs at 60% speed under 768px (`useMarquee`). Achievement cards are about 260px wide and the divider type is 28px under 768px.
- ~~**Mountain scene stays 200vh on mobile**~~ **Fixed in step 16:** 150vh under 768px.
- ~~**Theme toggle is not visible on mobile**~~ **Fixed:** a 44px sun/moon chip sits beside the burger under 768px; the drawer keeps its own.
- ~~**Network size on phones, tap-for-label, touch-drag**~~ **Verified/fixed:** about 340px at 390 wide (the radius follows the canvas width), horizontal drag spins and vertical scrolls the page, a tap on a logo shows its label until the next tap; the hint adds `TAP A LOGO` on touch screens.
- **Audited at 390×844 (dark and light):** no horizontal scroll anywhere; every visible link and button is at least 44px (logo, footer back-to-top, contact email and socials were raised on mobile; the footer stacks under 640px).

**Figma status (2026-11-10):** the process section (7.3.2) and the `/process` page (8.1) are specified here only and not drawn in Figma; the eyebrow numbers on the Work, Stack, Achievements, Experience and Contact frames are stale by one (now 04–08). This file wins until the frames are redrawn.
