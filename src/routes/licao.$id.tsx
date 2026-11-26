import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, ShieldCheck, X } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Session, drillSteps, lessonSteps, type SessionResult } from "@/components/Session";
import { LEVELS, topicLabel, type Word } from "@/lib/content";
import { confirmationPassed, update, useProgress, topicUnlocked } from "@/lib/progress";
import { getPersonalItems, selectPersonalItems } from "@/lib/personal";

const topicById = (id: string) => LEVELS.flatMap((level) => level.topics).find((topic) => topic.id === id);

export const Route = createFileRoute("/licao/$id")({
  head: ({ params }) => {
    const topic = topicById(params.id);
    const title = topic ? topicLabel(topic) : "Tema";
    return { meta: [
      { title: `${title} — NanoLingo` },
      { name: "description", content: "Ouve, repete e diz o significado: um tema curto de inglês americano por voz." },
      { property: "og:title", content: `${title} — NanoLingo` },
      { property: "og:description", content: "Um tema prático de inglês americano por voz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ] };
  },
  component: Lesson,
});

function Lesson() {
  const { id } = Route.useParams();
  const p = useProgress();
  const nav = useNavigate();
  const topic = topicById(id);
  const [steps] = useState(() => topic
    ? lessonSteps([...topic.words, ...selectPersonalItems(getPersonalItems(), 2)])
    : []);
  const [done, setDone] = useState<SessionResult | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [confirmWords, setConfirmWords] = useState<Word[]>([]);
  const [confirmationKey, setConfirmationKey] = useState(0);

  if (!topic) return <Shell><p>Tema não encontrado.</p></Shell>;
  if (!topicUnlocked(p, id)) return <Shell><p>Este tema ainda está fechado.</p><Link to="/" className="text-primary underline">Voltar</Link></Shell>;

  const allWords = [...topic.words, ...getPersonalItems()];
  const wordsFor = (ids: string[]) => ids.map((wordId) => allWords.find((word) => word.id === wordId)).filter((word): word is Word => !!word);
  const unlock = () => update((q) => ({ ...q, topicsDone: q.topicsDone.includes(id) ? q.topicsDone : [...q.topicsDone, id] }));
  const beginConfirmation = (words: Word[]) => {
    setConfirmWords(words);
    setConfirmationKey((key) => key + 1);
    setConfirming(true);
  };

  return (
    <Shell nav={false}>
      <div className="mb-4 flex items-center gap-3">
        <Link to="/" aria-label="Sair"><X /></Link>
        <h1 className="font-display text-lg font-bold">{topic.emoji} {topicLabel(topic)}</h1>
      </div>

      {confirming ? (
        <div className="flex flex-1 flex-col">
          <div className="mb-5 rounded-2xl border-2 border-primary/25 bg-secondary px-4 py-3 text-center">
            <p className="flex items-center justify-center gap-2 font-display text-xl font-bold text-secondary-foreground"><ShieldCheck className="h-6 w-6" />Confirmar Domínio</p>
            <p className="mt-1 text-xs font-semibold text-secondary-foreground">Sem ajuda e sem segunda tentativa: acerta todas para abrir o próximo tema.</p>
          </div>
          <Session key={confirmationKey} initial={drillSteps(confirmWords)} allowHelp={false} requeue={false} onFinish={(result) => {
            setDone(result);
            setConfirming(false);
            if (confirmationPassed(result)) {
              unlock();
              setConfirmed(true);
              setConfirmWords([]);
            } else {
              const remaining = result.struggledIds.length ? wordsFor(result.struggledIds) : confirmWords;
              setConfirmWords(remaining);
            }
          }} />
        </div>
      ) : done ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          {confirmed || done.struggledIds.length === 0 ? <CheckCircle2 className="h-20 w-20 text-success" /> : <div className="text-7xl">💪</div>}
          <h2 className="font-display text-3xl font-bold">{confirmed ? "Domínio confirmado!" : done.struggledIds.length === 0 ? "Tema concluído!" : "Estás quase lá!"}</h2>
          {confirmed || done.struggledIds.length === 0 ? (
            <p className="text-muted-foreground">Respostas seguras, sem dúvidas pendentes. O próximo tema está desbloqueado.</p>
          ) : (
            <>
              <p className="text-muted-foreground">Houve alguns tropeços — e faz parte. Confirma só estas expressões para desbloquear o próximo tema:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {(confirmWords.length ? confirmWords : wordsFor(done.struggledIds)).map((word) => <span key={word.id} className="rounded-full bg-secondary px-3 py-1 text-sm font-bold text-secondary-foreground">{word.en}</span>)}
              </div>
              <button onClick={() => beginConfirmation(confirmWords.length ? confirmWords : wordsFor(done.struggledIds))} className="flex w-full max-w-sm items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-bold text-primary-foreground">
                <ShieldCheck className="h-5 w-5" />Confirmar Domínio
              </button>
            </>
          )}
          <button onClick={() => nav({ to: "/" })} className="w-full max-w-sm rounded-2xl border-2 border-border bg-card py-3 font-bold">Voltar ao início</button>
        </div>
      ) : (
        <Session initial={steps} onFinish={(result) => {
          setDone(result);
          if (result.struggledIds.length === 0) unlock();
          else setConfirmWords(wordsFor(result.struggledIds));
        }} />
      )}
    </Shell>
  );
}
