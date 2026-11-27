/** Live feedback while the learner speaks: audio bars and words appearing, plus a friendly hint when nothing was heard. */
export function VoiceLive({ on, level, interim, message }: { on: boolean; level: number; interim: string; message: string | null }) {
  if (!on && !message) return null;
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-2" aria-live="polite">
      {on && <>
        <div className="flex h-10 items-center gap-1" aria-hidden="true">
          {[0.5, 0.8, 1, 0.7, 0.9, 0.6, 1, 0.75, 0.55].map((k, i) => (
            <span key={i} className="w-1.5 rounded-full bg-accent transition-[height] duration-75" style={{ height: `${Math.max(12, Math.min(100, (0.15 + level * k) * 100))}%` }} />
          ))}
        </div>
        <p className="min-h-6 text-center font-display text-lg font-bold">{interim || <span className="text-sm font-semibold text-muted-foreground">Estou a ouvir… fala com calma, espero pela tua pausa.</span>}</p>
      </>}
      {!on && message && <p role="alert" className="rounded-2xl bg-secondary px-4 py-2 text-center text-sm font-semibold text-secondary-foreground">🎙️ {message}</p>}
    </div>
  );
}
