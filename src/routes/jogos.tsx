import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { Shell } from "@/components/Shell";
import { MicButton } from "@/components/Session";
import { ALL_WORDS, SENTENCES, helpOptions, ptOf, ptAnswers, shuffle } from "@/lib/content";
import { isMatch, speak, speechLang, tone } from "@/lib/speech";
import { useProgress, update } from "@/lib/progress";
import { getPersonalItems, selectPersonalItems } from "@/lib/personal";

export const Route = createFileRoute("/jogos")({
  head: () => ({ meta: [
    { title: "Minijogos — NanoLingo" },
    { name: "description", content: "Quick Choice falado e Construtor de Frases para fixar o inglês." },
    { property: "og:title", content: "Minijogos — NanoLingo" },
    { property: "og:description", content: "Jogos rápidos de fixação por voz." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Games,
});

function Games() {
  const [g, setG] = useState<null | "qc" | "sb">(null);
  return (
    <Shell>
      <h1 className="mb-6 font-display text-3xl font-bold">Minijogos</h1>
      {!g && (
        <div className="space-y-3">
          <Card onClick={() => setG("qc")} emoji="⚡" title="Quick Choice falado" text="Ouve em inglês e diz a opção certa." />
          <Card onClick={() => setG("sb")} emoji="🧩" title="Construtor de Frases" text="Monta a frase e diz em voz alta." />
        </div>
      )}
      {g === "qc" && <QuickChoice onExit={() => setG(null)} />}
      {g === "sb" && <Builder onExit={() => setG(null)} />}
    </Shell>
  );
}
function Card(p: { onClick: () => void; emoji: string; title: string; text: string }) {
  return (
    <button onClick={p.onClick} className="flex w-full items-center gap-4 rounded-3xl border-2 border-border bg-card p-5 text-left">
      <span className="text-4xl">{p.emoji}</span>
      <span><b className="block font-display text-lg">{p.title}</b><span className="text-sm text-muted-foreground">{p.text}</span></span>
    </button>
  );
}

function QuickChoice({ onExit }: { onExit: () => void }) {
  const { locale } = useProgress();
  const [round, setRound] = useState(0);
  const [pts, setPts] = useState(0);
  const [words] = useState(() => shuffle([
    ...shuffle(ALL_WORDS).slice(0, 6),
    ...selectPersonalItems(getPersonalItems(), 2),
  ]));
  const [fb, setFb] = useState<boolean | null>(null);
  const w = words[round];
  const [opts, setOpts] = useState<string[]>([]);
  useEffect(() => { if (w) { setOpts(helpOptions(w, locale)); setTimeout(() => speak(w.en), 200); } }, [round]);
  if (!w) return <End pts={pts} total={words.length} onExit={onExit} />;
  const go = (ok: boolean) => { tone(ok); setFb(ok); if (ok) setPts(pts + 1); setTimeout(() => { setFb(null); setRound(round + 1); }, 900); };
  return (
    <div className="flex flex-1 flex-col items-center gap-6">
      <p className="text-sm font-bold text-muted-foreground">{round + 1}/{words.length} · {pts} pts</p>
      <button onClick={() => speak(w.en)} className="grid h-24 w-24 place-items-center rounded-3xl bg-secondary"><Volume2 className="h-12 w-12 text-primary" /></button>
      <div className="grid w-full grid-cols-2 gap-2">
        {opts.map((o) => <div key={o} className={`rounded-2xl border-2 p-3 text-center font-semibold ${fb !== null && o === ptOf(w, locale) ? "border-success bg-success/10" : "border-border bg-card"}`}>{o}</div>)}
      </div>
      {fb === null && <MicButton key={round} lang={speechLang("pt", locale)} onResult={(a) => a.length && go(isMatch(a, ptAnswers(w)))} />}
      {fb !== null && <p className="font-display text-2xl font-bold">{fb ? "✅ Certo!" : "💡 Era esta!"}</p>}
    </div>
  );
}

function Builder({ onExit }: { onExit: () => void }) {
  const [list] = useState(() => shuffle(SENTENCES).slice(0, 4));
  const [i, setI] = useState(0);
  const [pts, setPts] = useState(0);
  const s = list[i];
  const [pool, setPool] = useState<string[]>([]);
  const [built, setBuilt] = useState<string[]>([]);
  const [stage, setStage] = useState<"build" | "say">("build");
  useEffect(() => { if (s) { setPool(shuffle(s.split(" "))); setBuilt([]); setStage("build"); } }, [i]);
  if (!s) return <End pts={pts} total={list.length} onExit={onExit} />;
  const check = () => {
    const ok = built.join(" ") === s; tone(ok);
    if (ok) { setStage("say"); speak(s); } else { setPool(shuffle(s.split(" "))); setBuilt([]); }
  };
  return (
    <div className="flex flex-1 flex-col gap-5">
      <p className="text-center text-sm font-bold text-muted-foreground">{i + 1}/{list.length}</p>
      <div className="min-h-20 rounded-2xl border-2 border-dashed border-border p-3 text-lg font-semibold">{built.join(" ")}</div>
      {stage === "build" ? (
        <>
          <div className="flex flex-wrap gap-2">
            {pool.map((t, j) => <button key={j} onClick={() => { setBuilt([...built, t]); setPool(pool.filter((_, x) => x !== j)); }} className="rounded-xl bg-secondary px-3 py-2 font-semibold">{t}</button>)}
          </div>
          <div className="flex gap-2">
            <button onClick={() => { setPool(shuffle(s.split(" "))); setBuilt([]); }} className="flex-1 rounded-2xl bg-muted py-3 font-bold">Limpar</button>
            <button disabled={pool.length > 0} onClick={check} className="flex-1 rounded-2xl bg-primary py-3 font-bold text-primary-foreground disabled:opacity-40">Verificar</button>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <p className="font-semibold text-success">Boa! Agora diz a frase em voz alta.</p>
          <MicButton key={i} lang="en-US" onResult={(a) => {
            const ok = isMatch(a, [s]); tone(ok);
            if (ok) { setPts(pts + 1); update((q) => ({ ...q, xp: q.xp + 15 })); }
            setI(i + 1);
          }} />
        </div>
      )}
    </div>
  );
}

function End({ pts, total, onExit }: { pts: number; total: number; onExit: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <div className="text-6xl">🎯</div>
      <h2 className="font-display text-3xl font-bold">{pts}/{total}</h2>
      <button onClick={onExit} className="w-full rounded-2xl bg-primary py-4 font-bold text-primary-foreground">Voltar aos jogos</button>
    </div>
  );
}
