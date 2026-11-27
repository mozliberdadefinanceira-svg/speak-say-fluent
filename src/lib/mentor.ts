import full from "@/assets/nanolingo-full.png.asset.json";
import half from "@/assets/nanolingo-half.png.asset.json";
import avatar from "@/assets/nanolingo-avatar.png.asset.json";
import { ALL_WORDS, type Word } from "./content";
import { getPersonalItems } from "./personal";
import type { Progress } from "./progress";

export const MASCOT_ASSETS = { full: full.url, half: half.url, avatar: avatar.url };
export const MENTOR_GREETING = "Hi! I'm NanoLingo. Let's learn together. You've got this!";

/** The notebook contains practiced and pinned vocabulary, plus personal objects. */
export function bookWords(p: Progress): Word[] {
  const ids = new Set([...Object.keys(p.words), ...(p.focus ?? [])]);
  const practiced = ALL_WORDS.filter((w) => ids.has(w.id));
  const base = practiced.length ? practiced : ALL_WORDS.slice(0, 6);
  return [...new Map([...base, ...getPersonalItems()].map((w) => [w.id, w])).values()];
}