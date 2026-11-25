import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { T, type Locale } from "@/lib/content";
import { useProgress, update, DEFAULT } from "@/lib/progress";

export const Route = createFileRoute("/definicoes")({
  head: () => ({ meta: [
    { title: "Definições — NanoLingo" },
    { name: "description", content: "Escolhe Português de Moçambique ou do Brasil e gere o teu progresso." },
    { property: "og:title", content: "Definições — NanoLingo" },
    { property: "og:description", content: "Definições do NanoLingo." },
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
      <p className="mt-8 text-sm text-muted-foreground">O teu progresso fica guardado só neste dispositivo.</p>
      <button onClick={() => confirm("Apagar todo o progresso?") && update(() => ({ ...DEFAULT, locale: p.locale }))}
        className="mt-3 rounded-2xl border-2 border-destructive px-4 py-3 font-bold text-destructive">Recomeçar do zero</button>
    </Shell>
  );
}
