import { useEffect, useRef, useState } from "react";
import { Snail, Volume2 } from "lucide-react";
import { pronunciationTokens } from "@/lib/pronunciation";
import { speakGuided, type PlaybackMode } from "@/lib/speech";

export function PronunciationGuide({ text }: { text: string }) {
  const tokens = pronunciationTokens(text);
  const [playing, setPlaying] = useState<PlaybackMode | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => () => stopRef.current(), []);

  function play(mode: PlaybackMode) {
    stopRef.current();
    setPlaying(mode);
    setActive(0);
    stopRef.current = speakGuided(text, {
      mode,
      onWord: setActive,
      onEnd: () => { setPlaying(null); setActive(null); },
    });
  }

  return (
    <section className="w-full rounded-3xl border-2 border-primary/20 bg-card p-4 text-left" aria-label="Guia de pronúncia em português">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-widest text-primary">Como ler · guia aproximado</p>
        <span className="text-xs font-semibold text-muted-foreground">🇺🇸 Áudio americano</span>
      </div>
      <div className="flex flex-wrap justify-center gap-2" aria-live="polite">
        {tokens.map((token, index) => (
          <span
            key={`${token.text}-${index}`}
            className={`rounded-2xl border-2 px-3 py-2 text-center transition-all duration-150 ${active === index ? "scale-105 border-accent bg-accent text-accent-foreground shadow-[var(--shadow-pop)]" : "border-border bg-background"}`}
            data-active={active === index ? "true" : "false"}
          >
            <span className="block font-display text-xl font-bold leading-none">{token.text}</span>
            <span className="mt-1 block text-sm font-bold">{token.guide}</span>
          </span>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => play("normal")}
          aria-pressed={playing === "normal"}
          className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-sm font-bold transition ${playing === "normal" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}
        >
          <Volume2 className="h-5 w-5 shrink-0" />Ritmo normal
        </button>
        <button
          type="button"
          onClick={() => play("paused")}
          aria-pressed={playing === "paused"}
          className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-sm font-bold transition ${playing === "paused" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}
        >
          <Snail className="h-5 w-5 shrink-0" />Palavra por palavra
        </button>
      </div>
    </section>
  );
}
