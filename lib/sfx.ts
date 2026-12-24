/* Bidot's noises (DESIGN.md 7.1.3): little square and triangle wave tunes made on
   the spot, so there is nothing to download. Silent while sound is off or before
   the visitor's first click or key press. */
import { soundOn } from "./voice";

// [start in ms, from Hz, length in ms, slide to Hz]
type Note = [number, number, number, number?];
type Sound = { wave: OscillatorType; notes: Note[] };

const SOUNDS = {
  hello: { wave: "square", notes: [[0, 660, 70], [80, 880, 70], [160, 1320, 120]] },
  click: { wave: "square", notes: [[0, 520, 60], [60, 1040, 90]] },
  spam: { wave: "square", notes: [[0, 900, 90, 400], [100, 400, 90, 900], [200, 900, 90, 400], [300, 400, 220, 150]] },
  drag: { wave: "triangle", notes: [[0, 220, 260, 700]] },
  fling: { wave: "square", notes: [[0, 1400, 420, 180]] },
  shake: { wave: "square", notes: [[0, 300, 45], [60, 200, 45], [120, 340, 45], [180, 180, 45], [240, 260, 90]] },
  pet: { wave: "triangle", notes: [[0, 784, 90], [90, 988, 90], [180, 1175, 90], [270, 1568, 180]] },
  sleep: { wave: "triangle", notes: [[0, 180, 450, 110], [600, 160, 550, 90]] },
  wake: { wave: "square", notes: [[0, 400, 60], [70, 800, 60], [140, 1600, 90]] },
  back: { wave: "square", notes: [[0, 990, 70], [90, 1320, 140]] },
  light: { wave: "triangle", notes: [[0, 1568, 60], [70, 2093, 60], [140, 2637, 140]] },
  sulk: { wave: "square", notes: [[0, 330, 140], [160, 247, 140], [320, 165, 300, 120]] },
} satisfies Record<string, Sound>;

export type Sfx = keyof typeof SOUNDS;

let audio: AudioContext | null = null;

export function sfx(name: Sfx) {
  if (!soundOn() || document.hidden) return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const { wave, notes }: Sound = SOUNDS[name];
    for (const [at, from, length, to] of notes) {
      const start = audio.currentTime + at / 1000;
      const end = start + length / 1000;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(from, start);
      if (to) osc.frequency.exponentialRampToValueAtTime(to, end);
      // square waves are loud for their level
      gain.gain.setValueAtTime(wave === "square" ? 0.035 : 0.09, start);
      gain.gain.exponentialRampToValueAtTime(0.001, end);
      osc.connect(gain).connect(audio.destination);
      osc.start(start);
      osc.stop(end);
    }
  } catch {}
}
