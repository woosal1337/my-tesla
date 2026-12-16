import type { RecapChapter } from "../src/lib/app/contract";

type Shot = RecapChapter["shot"];

export const chapterDuration = 7200;

const milestones: Record<Shot, string[]> = {
  travel: ["road", "days"],
  distance: ["summit", "weekend"],
  hour: ["dawn", "days"],
  destinations: ["compass", "city", "loop"],
  ascent: ["climb"],
  recovery: ["regen"],
  plugged: ["pulse", "plug"],
  network: ["network", "charger", "owl"],
  charge: ["range", "plug"],
  capacity: ["plug", "pulse"],
  cost: ["owl", "network"],
  software: ["update"],
  collection: ["year"],
};

export function chapterAward<T extends { id: string; earned: string | null }>(
  shot: Shot,
  badges: T[],
) {
  for (const key of milestones[shot]) {
    const result = badges.find((b) => b.id === key && b.earned);
    if (result) return result;
  }
}

export function swipeDirection(x: number, y: number) {
  if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y)) return x < 0 ? 1 : -1;
  if (Math.abs(y) > 64 && Math.abs(y) > Math.abs(x)) return y < 0 ? 1 : -1;
  return 0;
}

export type Playback = {
  index: number;
  paused: boolean;
  summary: boolean;
  held: boolean;
};
export type Action =
  | "previous"
  | "next"
  | "toggle"
  | "pause"
  | "summary"
  | "return"
  | "replay"
  | "hold"
  | "release";
export const initialPlayback: Playback = {
  index: 0,
  paused: false,
  summary: false,
  held: false,
};

export function storyAction(
  s: Playback,
  action: Action,
  count: number,
): Playback {
  switch (action) {
    case "next":
      return s.index + 1 >= count
        ? { ...s, held: false, summary: true }
        : { ...s, held: false, index: s.index + 1 };
    case "previous":
      return { ...s, held: false, index: Math.max(0, s.index - 1) };
    case "toggle":
      return { ...s, paused: !s.paused };
    case "pause":
      return { ...s, paused: true, held: false };
    case "summary":
      return { ...s, summary: true, held: false };
    case "return":
      return { ...s, summary: false };
    case "replay":
      return { ...initialPlayback };
    case "hold":
      return { ...s, held: true };
    case "release":
      return { ...s, held: false };
  }
}
