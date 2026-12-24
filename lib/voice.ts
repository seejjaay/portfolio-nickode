/* The site's one sound switch and the narrator's clips (DESIGN.md 7.10). Sound
   is on unless the visitor turns it off (remembered). Browsers only allow it
   after a click or key press, so a clip due before that waits for the first. */
const KEY = "sound";
const listeners = new Set<() => void>();
let on: boolean | null = null;
let clip: HTMLAudioElement | null = null;
let unwait: (() => void) | null = null;

export function soundOn() {
  if (typeof window === "undefined") return false;
  if (on === null) {
    try {
      on = localStorage.getItem(KEY) !== "0";
    } catch {
      on = true;
    }
  }
  return on;
}

export function subscribeSound(change: () => void) {
  listeners.add(change);
  return () => {
    listeners.delete(change);
  };
}

export function setSound(next: boolean) {
  on = next;
  try {
    localStorage.setItem(KEY, next ? "1" : "0");
  } catch {}
  if (!next) hush();
  listeners.forEach((l) => l());
}

export function hush() {
  unwait?.();
  clip?.pause();
  clip = null;
}

/** Plays a recording, cutting off the last one; null while sound is off. */
export function playClip(src: string) {
  hush();
  if (!soundOn() || document.hidden) return null;
  const audio = new Audio(src);
  clip = audio;
  audio.play().catch(() => {
    if (clip !== audio) return;
    const go = () => {
      unwait?.();
      if (clip === audio) audio.play().catch(() => {});
    };
    unwait = () => {
      window.removeEventListener("pointerdown", go);
      window.removeEventListener("keydown", go);
      unwait = null;
    };
    window.addEventListener("pointerdown", go);
    window.addEventListener("keydown", go);
  });
  return audio;
}
