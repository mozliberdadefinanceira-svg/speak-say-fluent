import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock, Play, Trophy } from "lucide-react";
import { Shell, Dot } from "@/components/Shell";
import { LEVELS, levelWords, ptOf } from "@/lib/content";
import { useProgress, levelUnlocked, topicUnlocked, levelMastery, statusOf } from "@/lib/progress";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "NanoLingo — Aprende inglês a falar" },
    { name: "description", content: "Aprende inglês do zero com a tua voz: ouve, fala e domina expressões do dia a dia." },
    { property: "og:title", content: "NanoLingo — Aprende inglês a falar" },
    { property: "og:description", content: "Aprende inglês do zero com a tua voz, em blocos curtos e divertidos." },
  ]}),
  component: Home,
});

function Home() {
  const p = useProgress();
  const allTopics = LEVELS.flatMap((l) => l.topics);
  const current = allTopics.find((t) => topicUnlocked(p, t.id) && !p.topicsDone.includes(t.id));
  const review = Object.entries(p.words).filter(([, s]) => s.status === "red").length;
  return (
    <Shell>
      <header className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold text-primary">NanoLingo</h1>
        <div className="flex gap-2 text-sm font-bold">
          <span className="rounded-full bg-accent/15 px-3 py-1">🔥 {p.streakDays}</span>
          <span className="rounded-full bg-secondary px-3 py-1">⭐ {p.xp} XP</span>
        </div>
      </header>

      <section className="mb-8 rounded-3xl bg-primary p-6 text-primary-foreground shadow-[var(--shadow-pop)]">
        <p className="text-sm font-semibold opacity-80">Hoje para você</p>
        <h2 className="mt-1 font-display text-2xl font-bold">
          {current ? `${current.emoji} ${current.id} ${current.title}` : "Hora do exame!"}
        </h2>
        <p className="mt-1 text-sm opacity-90">
          {current ? `${current.words.length} expressões · ~3 min` : "Mostra o que aprendeste e abre o próximo nível."}
          {review > 0 && ` · ${review} para rever`}
        </p>
        {current ? (
          <Link to="/licao/$id" params={{ id: current.id }} className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-card px-5 py-3 font-bold text-primary">
            <Play className="h-5 w-5" /> Continuar
          </Link>
        ) : (
          <Link to="/exame/$level" params={{ level: String(LEVELS.find((l) => levelUnlocked(p, l.n) && !p.examsPassed.includes(l.n))?.n ?? 1) }}
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-card px-5 py-3 font-bold text-primary"><Trophy className="h-5 w-5" /> Ir ao exame</Link>
        )}
      </section>

      {LEVELS.map((l) => {
        const open = levelUnlocked(p, l.n);
        const m = levelMastery(p, l.n);
        return (
          <section key={l.n} className={`mb-6 ${open ? "" : "opacity-50"}`}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">Nível {l.n} · {l.title}</h3>
              {open ? <span className="text-sm font-bold text-muted-foreground">{Math.round(m * 100)}%</span> : <Lock className="h-5 w-5" />}
            </div>
            {open && l.topics.length > 0 && (
              <div className="space-y-2">
                {l.topics.map((t) => {
                  const tOpen = topicUnlocked(p, t.id);
                  const inner = (
                    <div className="flex items-center gap-3 rounded-2xl border-2 border-border bg-card p-4">
                      <span className="text-2xl">{t.emoji}</span>
                      <div className="flex-1">
                        <p className="font-bold">{t.id} {t.title}</p>
                        <p className="text-xs text-muted-foreground">{t.words.map((w) => ptOf(w, p.locale)).join(" · ")}</p>
                      </div>
                      {tOpen ? <span className="flex gap-0.5 text-xs">{t.words.map((w) => <Dot key={w.id} s={statusOf(p, w.id)} />)}</span> : <Lock className="h-4 w-4 text-muted-foreground" />}
                    </div>
                  );
                  return tOpen ? <Link key={t.id} to="/licao/$id" params={{ id: t.id }}>{inner}</Link> : <div key={t.id}>{inner}</div>;
                })}
                <Link to="/exame/$level" params={{ level: String(l.n) }}
                  className={`flex items-center gap-3 rounded-2xl border-2 border-dashed p-4 font-bold ${p.examsPassed.includes(l.n) ? "border-success text-success" : "border-primary text-primary"}`}>
                  <Trophy className="h-5 w-5" /> {p.examsPassed.includes(l.n) ? "Exame aprovado ✓" : `Exame final · ${levelWords(l.n).length} expressões`}
                </Link>
              </div>
            )}
            {open && l.topics.length === 0 && <p className="text-sm text-muted-foreground">Em breve.</p>}
            {!open && <p className="text-sm text-muted-foreground">Passa no exame do Nível {l.n - 1} para abrir.</p>}
          </section>
        );
      })}
    </Shell>
  );
}
