import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { MicCheck } from "@/components/MicCheck";
import { T, type Locale } from "@/lib/content";
import { useProgress, update, DEFAULT } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { guidanceVoiceOn } from "@/lib/guidance";

export const Route = createFileRoute("/definicoes")({
  head: () => ({ meta: [
    { title: "Definições — NanoLingo" },
    { name: "description", content: "Escolhe Português de Moçambique ou do Brasil e gere o teu progresso." },
    { property: "og:title", content: "Definições — NanoLingo" },
    { property: "og:description", content: "Definições do NanoLingo." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Settings,
});

function Settings() {
  const p = useProgress();
  return (
    <Shell>
      <h1 className="mb-6 font-display text-3xl font-bold">Definições</h1>
      <h2 className="mb-2 font-bold">Idioma de apoio</h2>
      <div className="space-y-2">
        {(["mz", "br"] as Locale[]).map((l) => (
          <button key={l} onClick={() => update((q) => ({ ...q, locale: l }))}
            className={`flex w-full items-center gap-3 rounded-2xl border-2 p-4 font-semibold ${p.locale === l ? "border-primary bg-primary/10" : "border-border bg-card"}`}>
            {l === "mz" ? "🇲🇿" : "🇧🇷"} {T[l].settingsLang}
          </button>
        ))}
      </div>
      <h2 className="mb-2 mt-8 font-bold">Voz do NanoLingo</h2>
      <button role="switch" aria-checked={p.mentorVoice !== false} onClick={() => update((q) => ({ ...q, mentorVoice: q.mentorVoice === false }))}
        className={`flex w-full items-center justify-between rounded-2xl border-2 p-4 font-semibold ${p.mentorVoice !== false ? "border-primary bg-primary/10" : "border-border bg-card"}`}>
        <span>{p.mentorVoice !== false ? "🔊 O NanoLingo fala comigo" : "🔇 NanoLingo silenciado"}</span>
        <span className="text-sm text-muted-foreground">{p.mentorVoice !== false ? "Ativada" : "Silenciada"}</span>
      </button>
      <p className="mt-1 text-xs text-muted-foreground">Só afeta as falas do mascote; os áudios das lições continuam.</p>
      <h2 className="mb-2 mt-8 font-bold">Voz das instruções</h2>
      <Button variant="outline" role="switch" aria-label="Voz das instruções" aria-checked={guidanceVoiceOn(p)} className="h-auto w-full justify-between whitespace-normal py-4 text-left" onClick={() => update((q) => ({ ...q, guidanceVoice: !guidanceVoiceOn(q) }))}>
        <span>Orientação falada em português</span><span>{guidanceVoiceOn(p) ? "Ativada" : "Silenciada"}</span>
      </Button>
      <MicCheck lang="en-US" />
      <Link to="/voz" className="mt-6 block border-t border-border py-4 font-bold text-primary">🎙️ Cápsula da Minha Voz · antes e depois</Link>
      <div className="mt-8 rounded-2xl bg-secondary p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Inglês da trilha</p>
        <p className="mt-1 font-bold">🇺🇸 Inglês americano</p>
        <p className="text-sm text-muted-foreground">Áudios e expressões priorizam o inglês dos Estados Unidos.</p>
      </div>
      <p className="mt-6 text-sm text-muted-foreground">O teu progresso fica guardado só neste dispositivo.</p>
      <button onClick={() => confirm("Apagar todo o progresso?") && update(() => ({ ...DEFAULT, locale: p.locale }))}
        className="mt-3 rounded-2xl border-2 border-destructive px-4 py-3 font-bold text-destructive">Recomeçar do zero</button>
    </Shell>
  );
}
