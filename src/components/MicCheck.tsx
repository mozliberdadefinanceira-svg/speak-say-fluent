import { useState } from "react";
import { Mic } from "lucide-react";
import { listen, recognitionSupported, isMobileDevice, LISTEN_MESSAGES, type ListenError } from "@/lib/speech";

type Row = { label: string; ok: boolean | null; detail: string };

/** Quick microphone diagnosis: browser support, permission, connection and a 3-second voice test. */
export function MicCheck({ lang }: { lang: string }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [running, setRunning] = useState(false);

  async function run() {
    setRunning(true);
    const out: Row[] = [];
    const push = (r: Row) => { out.push(r); setRows([...out]); };
    const supported = recognitionSupported();
    push({ label: "Navegador", ok: supported, detail: supported ? "Suporta reconhecimento de voz." : "Este navegador não reconhece voz. Usa o Chrome (Android) ou Safari (iPhone), ou responde pelo teclado." });
    let perm = "desconhecida";
    try { perm = (await navigator.permissions.query({ name: "microphone" as PermissionName })).state; } catch { /* Safari: unknown until asked */ }
    push({ label: "Permissão do microfone", ok: perm === "denied" ? false : perm === "granted" ? true : null,
      detail: perm === "denied" ? "Bloqueada. Toca no cadeado 🔒 junto ao endereço e ativa o Microfone." : perm === "granted" ? "Permitida." : "Vai ser pedida no teste — toca em Permitir." });
    const online = navigator.onLine;
    push({ label: "Internet", ok: online, detail: online ? "Ligada. A voz usa o serviço do teu telemóvel." : "Sem ligação. A voz precisa de dados móveis ou Wi-Fi; o resto do app funciona offline." });
    if (supported && online && perm !== "denied") {
      push({ label: "Teste de voz (3 s)", ok: null, detail: "Diz agora: “Hello, how are you?”" });
      let err: ListenError | null = null;
      const l = listen(lang, { onError: (e) => { err = e; }, maxMs: isMobileDevice() ? 6000 : 3500, silenceMs: 1200 });
      const heard = await l.promise;
      out.pop();
      const e = err as ListenError | null;
      push({ label: "Teste de voz", ok: heard.length > 0, detail: heard.length ? `Ouvi: “${heard[0]}”. O microfone funciona!` : LISTEN_MESSAGES[e ?? "no-speech"] });
    }
    setRunning(false);
  }

  return (
    <section id="microfone" className="mt-8 scroll-mt-6">
      <h2 className="mb-2 font-bold">Diagnóstico do microfone</h2>
      <button onClick={run} disabled={running} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3 font-bold text-primary-foreground disabled:opacity-60">
        <Mic className="h-5 w-5" />{running ? "A testar…" : "Testar o microfone"}
      </button>
      {rows && <ul className="mt-3 space-y-2" aria-live="polite">
        {rows.map((r) => <li key={r.label} className="rounded-2xl bg-card p-3 text-sm"><b>{r.ok === null ? "⏳" : r.ok ? "✅" : "⚠️"} {r.label}</b><p className="text-muted-foreground">{r.detail}</p></li>)}
      </ul>}
    </section>
  );
}
