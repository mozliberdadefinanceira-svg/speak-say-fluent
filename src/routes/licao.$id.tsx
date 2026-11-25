import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { X } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Session, lessonSteps, type SessionResult } from "@/components/Session";
import { LEVELS } from "@/lib/content";
import { update, useProgress, topicUnlocked } from "@/lib/progress";

export const Route = createFileRoute("/licao/$id")({
  head: ({ params }) => ({ meta: [
    { title: `Lição ${params.id} — NanoLingo` },
    { name: "description", content: "Ouve, repete e diz o significado: uma lição curta de inglês por voz." },
    { property: "og:title", content: `Lição ${params.id} — NanoLingo` },
    { property: "og:description", content: "Uma lição curta de inglês americano por voz." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Lesson,
});

function Lesson() {
  const { id } = Route.useParams();
  const p = useProgress();
  const nav = useNavigate();
  const topic = LEVELS.flatMap((l) => l.topics).find((t) => t.id === id);
  const [steps] = useState(() => (topic ? lessonSteps(topic.words) : []));
  const [done, setDone] = useState<SessionResult | null>(null);
  if (!topic) return <Shell><p>Lição não encontrada.</p></Shell>;
  if (!topicUnlocked(p, id)) return <Shell><p>Esta lição ainda está fechada.</p><Link to="/" className="text-primary underline">Voltar</Link></Shell>;
  return (
    <Shell nav={false}>
      <div className="mb-4 flex items-center gap-3">
        <Link to="/" aria-label="Sair"><X /></Link>
        <h1 className="font-display text-lg font-bold">{topic.emoji} {topic.id} {topic.title}</h1>
      </div>
      {done ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <div className="text-7xl">🎉</div>
          <h2 className="font-display text-3xl font-bold">Bloco concluído!</h2>
          <p className="text-muted-foreground">{done.wrongIds.length ? `${done.wrongIds.length} expressão(ões) ficaram para rever — sem stress.` : "Sem erros. Estás a voar!"}</p>
          <button onClick={() => nav({ to: "/" })} className="w-full max-w-sm rounded-2xl bg-primary py-4 font-bold text-primary-foreground">Voltar ao início</button>
        </div>
      ) : (
        <Session initial={steps} onFinish={(r) => {
          update((q) => ({ ...q, topicsDone: q.topicsDone.includes(id) ? q.topicsDone : [...q.topicsDone, id] }));
          setDone(r);
        }} />
      )}
    </Shell>
  );
}
