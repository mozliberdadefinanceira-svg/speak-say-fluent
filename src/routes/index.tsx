import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, Lock, Play, Trophy } from "lucide-react";
import { Shell, Dot } from "@/components/Shell";
import { LEVELS, levelWords, ptOf, gradeName } from "@/lib/content";
import { useProgress, levelUnlocked, topicUnlocked, levelMastery, statusOf } from "@/lib/progress";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "NanoLingo — Do zero à conversa em inglês" },
    { name: "description", content: "Uma trilha completa de inglês americano: 10 etapas, 60 lições por voz, da primeira palavra aos filmes sem legendas." },
    { property: "og:title", content: "NanoLingo — Do zero à conversa em inglês" },
    { property: "og:description", content: "Aprende inglês americano com a tua voz e chega às conversas e aos filmes." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Home,
});

function Home() {
  const p = useProgress();
  const allTopics = LEVELS.flatMap((l) => l.topics);
  const current = allTopics.find((t) => topicUnlocked(p, t.id) && !p.topicsDone.includes(t.id));
  const nextExam = LEVELS.find((l) => levelUnlocked(p, l.n) && !p.examsPassed.includes(l.n))?.n;
  const activeLevel = current ? LEVELS.find((l) => l.topics.some((t) => t.id === current.id))!.n : nextExam;
  const review = Object.entries(p.words).filter(([, s]) => s.status === "red").length;
  const finished = !current && !nextExam;

  return (
    <Shell>
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary">NanoLingo</h1>
          <p className="text-xs font-semibold text-muted-foreground">Do zero à vida real · inglês americano</p>
        </div>
        <div className="flex gap-2 text-sm font-bold">
          <span className="rounded-full bg-accent/15 px-3 py-1">🔥 {p.streakDays}</span>
          <span className="rounded-full bg-secondary px-3 py-1">⭐ {p.xp} XP</span>
        </div>
      </header>

      <section className="mb-8 rounded-3xl bg-primary p-6 text-primary-foreground shadow-[var(--shadow-pop)]">
        <p className="text-sm font-semibold opacity-80">Hoje para você</p>
        <h2 className="mt-1 font-display text-2xl font-bold leading-tight">
          {current ? `${current.emoji} ${current.id} ${current.title}` : finished ? "Trilha concluída!" : "Hora do exame!"}
        </h2>
        <p className="mt-1 text-sm opacity-90">
          {current ? `${current.words.length} expressões · ~5 min` : finished ? "Já tens as ferramentas para continuar a praticar com o mundo real." : "Mostra o que aprendeste e abre a próxima etapa."}
          {review > 0 && ` · ${review} para rever`}
        </p>
        {current ? (
          <Link to="/licao/$id" params={{ id: current.id }} className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-card px-5 py-3 font-bold text-primary">
            <Play className="h-5 w-5" /> Continuar
          </Link>
        ) : finished ? (
          <Link to="/jogos" className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-card px-5 py-3 font-bold text-primary">
            <Play className="h-5 w-5" /> Praticar nos jogos
          </Link>
        ) : (
          <Link to="/exame/$level" params={{ level: String(nextExam) }} className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-card px-5 py-3 font-bold text-primary">
            <Trophy className="h-5 w-5" /> Ir ao exame
          </Link>
        )}
      </section>

      <div className="mb-5">
        <h2 className="font-display text-2xl font-bold">A tua trilha completa</h2>
        <p className="text-sm text-muted-foreground">10 etapas · 60 lições · 360 expressões úteis. Abre qualquer etapa para ver o que vais aprender.</p>
      </div>

      {LEVELS.map((l) => {
        const open = levelUnlocked(p, l.n);
        const mastery = levelMastery(p, l.n);
        return (
          <details key={l.n} open={l.n === activeLevel} className="group mb-4 overflow-hidden rounded-3xl border-2 border-border bg-card">
            <summary className="flex cursor-pointer list-none items-center gap-3 p-4">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl font-display text-lg font-bold ${open ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                {open ? l.n : <Lock className="h-4 w-4" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold uppercase tracking-wide text-primary">{gradeName(l.n, p.locale)} · {l.stage}</span>
                <span className="block font-display text-lg font-bold leading-tight">{l.title}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{l.topics.length} lições · {levelWords(l.n).length} expressões{open && mastery > 0 ? ` · ${Math.round(mastery * 100)}% dominado` : ""}</span>
              </span>
              <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <div className="border-t border-border px-3 pb-3 pt-3">
              <p className="mb-4 px-1 text-sm text-muted-foreground">{l.goal}</p>
              {!open && <p className="mb-3 rounded-2xl bg-muted px-3 py-2 text-xs font-semibold text-muted-foreground">Passa no exame da {gradeName(l.n - 1, p.locale)} para praticar estas lições.</p>}
              <div className="space-y-2">
                {l.topics.map((t) => {
                  const tOpen = topicUnlocked(p, t.id);
                  const inner = (
                    <div className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${tOpen ? "border-border bg-card" : "border-transparent bg-muted/60"}`}>
                      <span className="text-2xl">{t.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold">{t.id} {t.title}</p>
                        <p className="line-clamp-2 text-xs text-muted-foreground">{open ? t.words.map((word) => ptOf(word, p.locale)).join(" · ") : `${t.words.length} expressões para praticar`}</p>
                      </div>
                      {tOpen ? <span className="flex max-w-12 flex-wrap justify-end gap-0.5 text-xs">{t.words.map((word) => <Dot key={word.id} s={statusOf(p, word.id)} />)}</span> : <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />}
                    </div>
                  );
                  return tOpen ? <Link key={t.id} to="/licao/$id" params={{ id: t.id }}>{inner}</Link> : <div key={t.id}>{inner}</div>;
                })}
                {open ? (
                  <Link to="/exame/$level" params={{ level: String(l.n) }} className={`flex items-center gap-3 rounded-2xl border-2 border-dashed p-4 font-bold ${p.examsPassed.includes(l.n) ? "border-success text-success" : "border-primary text-primary"}`}>
                    <Trophy className="h-5 w-5" /> {p.examsPassed.includes(l.n) ? "Exame aprovado ✓" : `Exame da ${gradeName(l.n, p.locale)} · 12 perguntas`}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 p-3 text-sm font-semibold text-muted-foreground"><Trophy className="h-5 w-5" /> Exame de desbloqueio no fim da {gradeName(l.n, p.locale)}</div>
                )}
              </div>
            </div>
          </details>
        );
      })}
    </Shell>
  );
}
