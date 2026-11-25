import { type Locale } from "./content";

export function normalize(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

function lev(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)] as number[]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length]![b.length]!;
}

/** True when any heard alternative matches any accepted answer (tolerant to small slips). */
export function isMatch(heard: string[], accepted: string[]) {
  return heard.some((h) => {
    const nh = normalize(h);
    if (!nh) return false;
    return accepted.some((a) => {
      const na = normalize(a);
      if (nh === na || nh.includes(na)) return true;
      return 1 - lev(nh, na) / Math.max(nh.length, na.length) >= 0.75;
    });
  });
}

export function speak(text: string, opts: { slow?: boolean; lang?: string } = {}) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = opts.lang ?? "en-US";
  u.rate = opts.slow ? 0.55 : 0.95;
  const v = synth.getVoices().find((x) => x.lang.startsWith(u.lang.slice(0, 2)));
  if (v) u.voice = v;
  synth.speak(u);
}

export const recognitionSupported = () =>
  typeof window !== "undefined" && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

export const speechLang = (target: "en" | "pt", loc: Locale) =>
  target === "en" ? "en-US" : loc === "br" ? "pt-BR" : "pt-PT";

export function listen(lang: string): { promise: Promise<string[]>; stop: () => void } {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  const rec = new SR();
  rec.lang = lang;
  rec.interimResults = false;
  rec.maxAlternatives = 5;
  const promise = new Promise<string[]>((resolve) => {
    let done = false;
    rec.onresult = (e: any) => {
      done = true;
      resolve(Array.from(e.results[0] as ArrayLike<{ transcript: string }>).map((r) => r.transcript));
    };
    rec.onerror = () => { if (!done) { done = true; resolve([]); } };
    rec.onend = () => { if (!done) { done = true; resolve([]); } };
  });
  rec.start();
  return { promise, stop: () => rec.stop() };
}

let ctx: AudioContext | null = null;
export function tone(ok: boolean) {
  try {
    ctx ??= new AudioContext();
    const notes = ok ? [660, 880] : [330, 260];
    notes.forEach((f, i) => {
      const o = ctx!.createOscillator(); const g = ctx!.createGain();
      o.frequency.value = f; o.type = "sine";
      const t = ctx!.currentTime + i * 0.12;
      g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(g).connect(ctx!.destination); o.start(t); o.stop(t + 0.22);
    });
  } catch { /* ignore */ }
}
