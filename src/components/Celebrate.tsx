import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { cheer } from "@/lib/warmth";
import { Mentor } from "@/components/Mentor";
import { mentorLine } from "@/lib/mentor";

/** End-of-win celebration with a warm invitation to take one more short step. */
export function Celebrate({ emoji = "🎉", title, stats, children, seed = 0 }: { emoji?: string; title: string; stats: { label: string; value: string }[]; children?: ReactNode; seed?: number }) {
  const line = mentorLine("win", seed);
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <Mentor crop="full" celebrating message={line.pt} say={line.en} />
      <span className="text-3xl" aria-hidden="true">{emoji}</span>
      <h2 className="font-display text-3xl font-bold">{title}</h2>
      <p className="font-semibold text-primary">{cheer(seed)}</p>
      <div className="grid w-full max-w-sm grid-cols-3 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-secondary p-3"><b className="block font-display text-2xl">{s.value}</b><span className="text-xs text-muted-foreground">{s.label}</span></div>
        ))}
      </div>
      {children}
      <Link to="/jogos" className="w-full max-w-sm rounded-2xl border-2 border-accent bg-accent/15 py-4 font-bold">
        ⚡ Você está voando! Que tal mais 60 segundos?
      </Link>
    </div>
  );
}
