import { Link } from "@tanstack/react-router";
import { Keyboard, Stethoscope, Volume2 } from "lucide-react";
import { speak } from "@/lib/speech";

/** Live feedback while the learner speaks (from recognition events, no second audio stream) and a way out when nothing was heard. */
export function VoiceLive({ on, speaking, interim, message, onKeyboard, answer }: {
  on: boolean; speaking: boolean; interim: string; message: string | null; onKeyboard?: (() => void) | undefined; answer?: string | undefined;
}) {
  if (!on && !message) return null;
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-2" aria-live="polite">
      {on && <>
        <div className="flex h-10 items-center gap-1" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <span key={i} className={`h-full w-1.5 origin-center rounded-full bg-accent ${speaking ? "voice-bar" : "scale-y-[0.25] opacity-60"}`} style={{ animationDelay: `${(i % 5) * 0.11}s` }} />
          ))}
        </div>
        <p className="min-h-6 text-center font-display text-lg font-bold">{interim || <span className="text-sm font-semibold text-muted-foreground">{speaking ? "A ouvir a tua voz…" : "Pronto! Fala agora."}</span>}</p>
      </>}
      {!on && message && (
        <div role="alert" className="w-full rounded-2xl bg-secondary px-4 py-3 text-center text-sm font-semibold text-secondary-foreground">
          <p>🎙️ {message}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {onKeyboard && <button onClick={onKeyboard} className="flex items-center gap-1 rounded-xl bg-primary px-3 py-2 font-bold text-primary-foreground"><Keyboard className="h-4 w-4" />Escrever no teclado</button>}
            {answer && <button onClick={() => speak(answer)} className="flex items-center gap-1 rounded-xl border-2 border-primary px-3 py-2 font-bold text-primary"><Volume2 className="h-4 w-4" />Ouvir a pronúncia</button>}
            <Link to="/definicoes" hash="microfone" className="flex items-center gap-1 rounded-xl px-3 py-2 underline"><Stethoscope className="h-4 w-4" />Testar microfone</Link>
          </div>
        </div>
      )}
    </div>
  );
}
