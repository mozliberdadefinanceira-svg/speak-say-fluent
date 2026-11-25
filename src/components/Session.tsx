import { useEffect, useRef, useState } from "react";
import { Mic, Volume2, Snail, HelpCircle, Check, X, Keyboard } from "lucide-react";
import { type Word, ptOf, ptAnswers, helpOptions, shuffle, ALL_WORDS } from "@/lib/content";
import { speak, listen, isMatch, recognitionSupported, speechLang, tone } from "@/lib/speech";
import { useProgress, recordAnswer, statusOf } from "@/lib/progress";

export type StepType = "intro" | "sayEn" | "sayPt" | "listen" | "inverted";
export type Step = { type: StepType; word: Word; key: number };
let k = 0;
export const step = (type: StepType, word: Word): Step => ({ type, word, key: k++ });

export function lessonSteps(words: Word[]): Step[] {
  const intro = words.flatMap((w) => [step("intro", w), step("sayEn", w), step("sayPt", w)]);
  const ex = shuffle(words.flatMap((w) => [step("listen", w), step("inverted", w)]));
  return [...intro, ...ex];
}
export const drillSteps = (words: Word[]) => shuffle(words.flatMap((w) => [step("listen", w), step("inverted", w)]));

export function MicButton({ lang, onResult, disabled }: { lang: string; onResult: (alts: string[]) => void; disabled?: boolean }) {
  const [on, setOn] = useState(false);
  const [typed, setTyped] = useState("");
  const [kb, setKb] = useState(false);
  const supported = typeof window !== "undefined" && recognitionSupported();
  const stopRef = useRef<() => void>(() => {});
  if (!supported || kb)
    return (
      <form className="flex w-full max-w-sm gap-2" onSubmit={(e) => { e.preventDefault(); if (typed) { onResult([typed]); setTyped(""); } }}>
        <input autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Escreve o que dirias…"
          className="flex-1 rounded-2xl border-2 border-border bg-card px-4 py-3 text-lg outline-none focus:border-primary" />
        <button className="rounded-2xl bg-primary px-5 font-bold text-primary-foreground">OK</button>
      </form>
    );
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        disabled={disabled}
        onClick={async () => {
          if (on) return stopRef.current();
          window.speechSynthesis?.cancel();
          setOn(true);
          const l = listen(lang); stopRef.current = l.stop;
          const r = await l.promise; setOn(false); onResult(r);
        }}
        className={`grid h-28 w-28 place-items-center rounded-full text-primary-foreground shadow-[var(--shadow-pop)] transition active:scale-95 disabled:opacity-40 ${on ? "animate-pulse bg-accent" : "bg-primary"}`}
        aria-label="Falar"
      >
        <Mic className="h-12 w-12" />
      </button>
      <span className="text-sm text-muted-foreground">{on ? "A ouvir… fala agora" : "Toca e fala"}</span>
      <button onClick={() => setKb(true)} className="flex items-center gap-1 text-xs text-muted-foreground underline"><Keyboard className="h-3 w-3" />Usar teclado</button>
    </div>
  );
}

function AudioBtns({ text }: { text: string }) {
  return (
    <div className="flex justify-center gap-3">
      <button onClick={() => speak(text)} className="flex items-center gap-2 rounded-2xl bg-secondary px-4 py-2 font-semibold text-secondary-foreground"><Volume2 className="h-5 w-5" />Ouvir</button>
      <button onClick={() => speak(text, { slow: true })} className="flex items-center gap-2 rounded-2xl bg-secondary px-4 py-2 font-semibold text-secondary-foreground"><Snail className="h-5 w-5" />Lento</button>
    </div>
  );
}

export type SessionResult = { wrongIds: string[]; correct: number; total: number };

export function Session({ initial, allowHelp = true, requeue = true, timer, onFinish }: {
  initial: Step[]; allowHelp?: boolean; requeue?: boolean; timer?: number; onFinish: (r: SessionResult) => void;
}) {
  const p = useProgress();
  const loc = p.locale;
  const [queue, setQueue] = useState(initial);
  const [i, setI] = useState(0);
  const [fb, setFb] = useState<null | { ok: boolean; heard?: string | undefined }>(null);
  const [help, setHelp] = useState<string[] | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const [correct, setCorrect] = useState(0);
  const [left, setLeft] = useState(timer ?? 0);
  const redThisSession = useRef(new Set<string>());
  const s = queue[i];

  useEffect(() => {
    setHelp(null); setPicked(null); setLeft(timer ?? 0);
    if (s && (s.type === "intro" || s.type === "sayPt" || s.type === "listen")) setTimeout(() => speak(s.word.en), 250);
  }, [i, s?.key]);

  useEffect(() => {
    if (!timer || fb || !s) return;
    if (left <= 0) { answer(false); return; }
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [left, fb, timer, s?.key]);

  if (!s) return null;
  const pt = ptOf(s.word, loc);
  const wantsPt = s.type === "sayPt" || s.type === "listen";
  const accepted = wantsPt ? ptAnswers(s.word) : [s.word.en];

  function answer(ok: boolean, heard?: string) {
    if (!s) return;
    const helped = !!help;
    tone(ok);
    if (s.type !== "intro") recordAnswer(s.word.id, ok, helped || s.type === "sayEn" || s.type === "sayPt");
    setFb({ ok, heard });
    if (ok) setCorrect((c) => c + 1);
    else setWrong((w) => (w.includes(s.word.id) ? w : [...w, s.word.id]));
    if (!requeue) return;
    setQueue((q) => {
      const n = [...q];
      if (!ok) {
        redThisSession.current.add(s.word.id);
        n.splice(Math.min(i + 3, n.length), 0, step(s.type, s.word));
      } else if (redThisSession.current.has(s.word.id) && s.type !== "intro") {
        redThisSession.current.delete(s.word.id);
        const mastered = shuffle(ALL_WORDS.filter((w) => w.id !== s.word.id && statusOf(p, w.id) === "green")).slice(0, 2);
        const mix = shuffle([...mastered.map((w) => step(Math.random() > 0.5 ? "listen" : "inverted", w)),
          step(s.type === "listen" ? "inverted" : "listen", s.word)]);
        n.splice(Math.min(i + 2, n.length), 0, ...mix);
      }
      return n;
    });
  }

  function next() {
    setFb(null);
    if (i + 1 >= queue.length) onFinish({ wrongIds: wrong, correct, total: queue.filter((x) => x.type !== "intro").length });
    else setI(i + 1);
  }

  const prompt = {
    intro: "Nova expressão",
    sayEn: "Diz em inglês",
    sayPt: "O que significa? Diz em português",
    listen: "Ouve e diz em português",
    inverted: "Como se diz em inglês?",
  }[s.type];

  return (
    <div className="flex flex-1 flex-col">
      <div className="mb-6 flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(i / queue.length) * 100}%` }} />
        </div>
        {timer ? <span className={`w-10 text-right font-display text-lg font-bold ${left <= 3 ? "text-destructive" : ""}`}>{left}s</span> : null}
      </div>

      <p className="text-center text-sm font-bold uppercase tracking-wider text-muted-foreground">{prompt}</p>
      <div className="my-8 flex flex-col items-center gap-3 text-center">
        {s.type === "listen" ? (
          <button onClick={() => speak(s.word.en)} className="grid h-24 w-24 place-items-center rounded-3xl bg-secondary"><Volume2 className="h-12 w-12 text-primary" /></button>
        ) : s.type === "inverted" ? (
          <h2 className="font-display text-4xl font-bold">{pt}</h2>
        ) : (
          <>
            <h2 className={`font-display font-bold leading-tight text-primary ${s.word.en.length > 34 ? "text-3xl" : "text-4xl"}`}>{s.word.en}</h2>
            {s.type !== "sayPt" && <p className="text-xl text-muted-foreground">{pt}</p>}
            {s.type === "intro" && s.word.note && <p className="max-w-sm rounded-2xl bg-secondary px-4 py-3 text-sm text-secondary-foreground">💡 {s.word.note}</p>}
          </>
        )}
        {(s.type === "intro" || s.type === "sayEn" || s.type === "sayPt") && <AudioBtns text={s.word.en} />}
        {s.type === "listen" && <button onClick={() => speak(s.word.en, { slow: true })} className="flex items-center gap-1 text-sm text-muted-foreground"><Snail className="h-4 w-4" />Mais lento</button>}
      </div>

      {help && !fb && (
        <div className="mb-4 grid grid-cols-2 gap-2">
          {help.map((o) => {
            const right = o === (wantsPt ? pt : s.word.en);
            return (
              <button key={o} onClick={() => setPicked(o)}
                className={`rounded-2xl border-2 p-3 font-semibold transition ${picked === o ? (right ? "border-success bg-success/10" : "border-destructive bg-destructive/10 animate-[shake_.3s]") : "border-border bg-card"}`}>
                {o}
              </button>
            );
          })}
          {picked && picked === (wantsPt ? pt : s.word.en) && (
            <p className="col-span-2 text-center text-sm font-semibold text-success">Isso! Agora diz no microfone para confirmar 🎙️</p>
          )}
        </div>
      )}

      <div className="mt-auto flex flex-col items-center gap-4 pb-4">
        {fb ? (
          <div className={`w-full rounded-3xl p-5 ${fb.ok ? "bg-success/15" : "bg-accent/15"}`}>
            <div className="flex items-center gap-2 font-display text-xl font-bold">
              {fb.ok ? <><Check className="text-success" /> Excelente!</> : <><X className="text-accent" /> Quase lá! Vamos repetir já já.</>}
            </div>
            {!fb.ok && <p className="mt-1 text-sm">Resposta: <b>{wantsPt ? pt : s.word.en}</b>{fb.heard ? <> · ouvi "{fb.heard}"</> : null}</p>}
            <button onClick={next} className="mt-4 w-full rounded-2xl bg-primary py-3 font-bold text-primary-foreground">Continuar</button>
          </div>
        ) : s.type === "intro" ? (
          <button onClick={next} className="w-full max-w-sm rounded-2xl bg-primary py-4 font-bold text-primary-foreground">Percebi, continuar</button>
        ) : (
          <>
            <MicButton
              key={s.key}
              disabled={!!help && picked !== (wantsPt ? pt : s.word.en)}
              lang={speechLang(wantsPt ? "pt" : "en", loc)}
              onResult={(alts) => (alts.length ? answer(isMatch(alts, accepted), alts[0]) : null)}
            />
            {allowHelp && (s.type === "listen" || s.type === "inverted") && !help && (
              <button onClick={() => setHelp(wantsPt ? helpOptions(s.word, loc) : shuffle([s.word.en, ...shuffle(ALL_WORDS.filter((w) => w.id !== s.word.id)).slice(0, 3).map((w) => w.en)]))}
                className="flex items-center gap-1 text-sm font-semibold text-muted-foreground"><HelpCircle className="h-4 w-4" />Ajuda</button>
            )}
            {(s.type === "sayEn" || s.type === "sayPt") && (
              <button onClick={() => answer(true)} className="text-xs text-muted-foreground underline">Não consigo falar agora — saltar</button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
