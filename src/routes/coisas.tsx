import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Volume2, ArrowLeft } from "lucide-react";
import { Shell, Dot } from "@/components/Shell";
import { Session, lessonSteps } from "@/components/Session";
import { THINGS, ptOf } from "@/lib/content";
import { speak } from "@/lib/speech";
import { useProgress, statusOf } from "@/lib/progress";

export const Route = createFileRoute("/coisas")({
  head: () => ({ meta: [
    { title: "Minhas Coisas — NanoLingo" },
    { name: "description", content: "Vocabulário do dia a dia em inglês: casa, rua, comida e transporte." },
    { property: "og:title", content: "Minhas Coisas — NanoLingo" },
    { property: "og:description", content: "Vocabulário do dia a dia em inglês." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Things,
});

function Things() {
  const p = useProgress();
  const [open, setOpen] = useState<string | null>(null);
  const [practice, setPractice] = useState(false);
  const cat = THINGS.find((c) => c.id === open);
  if (cat && practice)
    return <Shell nav={false}><button onClick={() => setPractice(false)} className="mb-4"><ArrowLeft /></button>
      <Session initial={lessonSteps(cat.words)} onFinish={() => setPractice(false)} /></Shell>;
  return (
    <Shell>
      {cat ? (
        <>
          <button onClick={() => setOpen(null)} className="mb-4 flex items-center gap-1 font-semibold"><ArrowLeft className="h-5 w-5" />Voltar</button>
          <h1 className="mb-4 font-display text-3xl font-bold">{cat.emoji} {cat.title}</h1>
          <div className="space-y-2">
            {cat.words.map((w) => (
              <button key={w.id} onClick={() => speak(w.en)} className="flex w-full items-center gap-3 rounded-2xl border-2 border-border bg-card p-4 text-left">
                <Dot s={statusOf(p, w.id)} />
                <span className="flex-1"><b className="block">{w.en}</b><span className="text-sm text-muted-foreground">{ptOf(w, p.locale)}</span></span>
                <Volume2 className="h-5 w-5 text-primary" />
              </button>
            ))}
          </div>
          <button onClick={() => setPractice(true)} className="mt-6 w-full rounded-2xl bg-primary py-4 font-bold text-primary-foreground">Praticar com a voz</button>
        </>
      ) : (
        <>
          <h1 className="mb-6 font-display text-3xl font-bold">Minhas Coisas</h1>
          <div className="grid grid-cols-2 gap-3">
            {THINGS.map((c) => (
              <button key={c.id} onClick={() => setOpen(c.id)} className="flex flex-col items-center gap-2 rounded-3xl border-2 border-border bg-card p-6">
                <span className="text-5xl">{c.emoji}</span><b className="font-display text-lg">{c.title}</b>
                <span className="text-xs text-muted-foreground">{c.words.length} palavras</span>
              </button>
            ))}
          </div>
        </>
      )}
    </Shell>
  );
}
